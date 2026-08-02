import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const baseUrl = "http://127.0.0.1:4173";
const output = path.resolve(root, "evidence/runtime-stage3-high-risk-results.json");
async function loadPlaywright() {
  const roots = [process.env.PROTOTYPE_NODE_MODULES, ...(process.env.NODE_PATH || "").split(path.delimiter), path.join(root, "node_modules"), path.join(os.homedir(), ".cache", "codex-runtimes", "codex-primary-runtime", "dependencies", "node", "node_modules")].filter(Boolean);
  for (const base of roots) { const entry = path.join(base, "playwright", "index.mjs"); if (fs.existsSync(entry)) return import(pathToFileURL(entry).href); }
  throw new Error("Playwright unavailable");
}
const executablePath = ["C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"].find(fs.existsSync);
const { chromium } = await loadPlaywright();
const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
const context = await browser.newContext({ viewport: { width: 1440, height: 1100 } });
const page = await context.newPage();
page.setDefaultTimeout(3500);
const results = [];

async function test(id, run) {
  const startedAt = new Date().toISOString();
  try { const actual = await run(); results.push({ id, status: "pass", actual, startedAt, finishedAt: new Date().toISOString(), validator: "Playwright Stage 3 high-risk semantic sequence" }); }
  catch (error) { results.push({ id, status: "fail", failures: [error instanceof Error ? error.message : String(error)], startedAt, finishedAt: new Date().toISOString(), validator: "Playwright Stage 3 high-risk semantic sequence" }); }
}
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const url = (pageId, scenario = "normal") => `${baseUrl}/#/page/${pageId}?scenario=${encodeURIComponent(scenario)}&seed=stage3`;
async function goto(pageId, scenario = "normal") { await page.goto(url(pageId, scenario), { waitUntil: "domcontentloaded" }); }
async function clickControl(id) { const locator = page.locator(`[data-control-id="${id}"]`); assert(await locator.count() === 1, `${id} must be unique and visible in its mapped scenario`); await locator.click(); }
async function confirm() { const button = page.locator("[data-stage3-confirm]"); assert(await button.count() === 1, "Stage 3 action surface confirm must be unique"); await button.click(); }
async function field(name) { const locator = page.locator(`[data-stage3-field="${name}"]`); assert(await locator.count() === 1, `${name} field must be unique`); return locator; }
async function state() { return page.evaluate(() => JSON.parse(localStorage.getItem("aijiazhuang:interaction-stage3:worker:v1"))); }
async function reset() { await goto("T-02"); await page.evaluate(() => localStorage.removeItem("aijiazhuang:interaction-stage3:worker:v1")); await page.reload({ waitUntil: "domcontentloaded" }); }
async function validationVisible() { return page.locator("[data-stage3-validation]:visible").count(); }

await reset();

await test("S3-HR-LOGIN-AGREEMENT-AND-REFRESH", async () => {
  await goto("T-01-01", "first-login"); await clickControl("T-01-01-CTL-01"); const agreement = await field("agreement"); await agreement.uncheck(); await confirm(); assert(await validationVisible() === 1, "agreement guard must block login"); await agreement.check(); await confirm(); const before = (await state()).auth.status; await page.reload({ waitUntil: "domcontentloaded" }); const after = (await state()).auth.status; assert(before === "signed-in" && after === "signed-in", "worker session must persist across refresh"); return { before, after, sessionId: (await state()).auth.sessionId };
});

await test("S3-HR-APPLICATION-VALIDATION-IDEMPOTENCY", async () => {
  await goto("T-01-02", "new-application"); await clickControl("T-01-02-CTL-14"); const name = await field("realName"); await name.fill(""); await confirm(); assert(await validationVisible() === 1, "blank application must not submit"); await name.fill("周明远"); const expiry = await field("certificateExpiry"); await expiry.fill("2025-01-01"); await confirm(); assert(await validationVisible() === 1, "expired qualification must not submit"); await expiry.fill("2027-06-30"); await confirm(); let current = await state(); assert(current.application.status === "reviewing", "valid application must enter reviewing"); const firstSubmittedAt = current.application.submittedAt; await goto("T-01-02", "new-application"); await clickControl("T-01-02-CTL-14"); await confirm(); current = await state(); assert(current.application.id === "WAPP-CD-260802-001" && current.application.submittedAt === firstSubmittedAt, "duplicate submit must not create a second application"); return { applicationId: current.application.id, status: current.application.status, submittedAt: firstSubmittedAt };
});

await test("S3-HR-DISPATCH-REJECT-DUPLICATE-BLOCK", async () => {
  await goto("T-03", "pending"); await clickControl("T-03-CTL-11"); await confirm(); let current = await state(); assert(current.dispatchOffers["DO-CD-260802-01"].status === "rejected", "dispatch rejection must persist"); const acceptedBy = current.dispatchOffers["DO-CD-260802-01"].acceptedBy; await goto("T-03", "pending"); await clickControl("T-03-CTL-11"); await confirm(); current = await state(); assert(current.dispatchOffers["DO-CD-260802-01"].status === "rejected" && current.dispatchOffers["DO-CD-260802-01"].acceptedBy === acceptedBy, "duplicate dispatch decision must not mutate the durable offer again"); return { offerId: "DO-CD-260802-01", status: current.dispatchOffers["DO-CD-260802-01"].status, duplicateBlocked: true };
});

await test("S3-HR-WORKLOG-UPLOAD-RECOVERY", async () => {
  await goto("T-06", "work-interrupted"); await clickControl("T-06-CTL-08"); const evidence = await field("evidenceUploaded"); await evidence.uncheck(); await confirm(); let current = await state(); assert(current.workLogs.length === 1 && current.workLogs[0].evidenceUploaded === false, "offline work log must persist without claiming upload success"); await goto("T-06", "work-interrupted"); await clickControl("T-06-CTL-08"); await confirm(); current = await state(); assert(current.workLogs.length === 1, "retrying identical offline draft must be idempotent"); return { logId: current.workLogs[0].id, offlineDraft: true, duplicateBlocked: true };
});

await test("S3-HR-REQUIRED-VARIATION-REFUSAL-PAUSES", async () => {
  await goto("T-07", "paid-ready"); await clickControl("T-07-CTL-13"); await confirm(); const current = await state(); assert(current.variationRequests["VAR-CD-0001"].status === "paused-platform-review", "required variation refusal must escalate"); assert(current.workOrders["WO-0001"].status === "paused-variation", "work must remain paused, never silently continue"); return { variationId: "VAR-CD-0001", status: current.variationRequests["VAR-CD-0001"].status, workOrderStatus: current.workOrders["WO-0001"].status };
});

await test("S3-HR-MEASUREMENT-INVALID-DRAFT-REPORT-REVISION", async () => {
  await goto("T-15-02", "draft"); await clickControl("T-15-02-CTL-07"); const length = await field("length"); await length.fill("0"); await confirm(); assert(await validationVisible() === 1, "zero wall length must not save"); await length.fill("3.8"); await confirm(); let current = await state(); assert(current.measurementDraft.rooms[0].walls[0].length === 3.8, "valid wall dimension must persist"); await goto("T-15-01", "report-returned"); await clickControl("T-15-01-CTL-11"); await confirm(); current = await state(); assert(current.measurementTasks["MT-PLATFORM-0001"].revisionNo === 2 && current.measurementDraft.taskId === "MT-PLATFORM-0001", "return must create revisionNo+1 on same task"); const revisionNo = current.measurementTasks["MT-PLATFORM-0001"].revisionNo; await goto("T-15-01", "report-returned"); await clickControl("T-15-01-CTL-11"); await confirm(); current = await state(); assert(current.measurementTasks["MT-PLATFORM-0001"].revisionNo === revisionNo, "duplicate revision creation must be blocked"); return { taskId: "MT-PLATFORM-0001", revisionNo, sameTask: true };
});

await test("S3-HR-CONTACT-MESSAGE-ALLOWED-IDEMPOTENT", async () => {
  await goto("T-09-02", "contact-notice"); await clickControl("T-09-02-CTL-13"); const message = await field("message"); const text = "电话 13888662621，微信 worker-zhou"; await message.fill(text); await confirm(); let current = await state(); const first = current.conversations["CONV-WRK-001"].messages.length; await goto("T-09-02", "contact-notice"); await clickControl("T-09-02-CTL-13"); await (await field("message")).fill(text); await confirm(); current = await state(); const second = current.conversations["CONV-WRK-001"].messages.length; assert(first === 1 && second === 1 && current.conversations["CONV-WRK-001"].messages[0].contactAllowed, "phone/wechat message must be allowed exactly once"); return { first, second, contactAllowed: true };
});

await test("S3-HR-WITHDRAWAL-MINIMUM-IDEMPOTENCY", async () => {
  await goto("T-11-01", "eligible"); await clickControl("T-11-01-CTL-07"); const amount = await field("withdrawal"); await amount.fill("50"); await confirm(); assert(await validationVisible() === 1 && (await state()).withdrawalRequests.length === 0, "below minimum must not create withdrawal"); await amount.fill("100"); await confirm(); let current = await state(); const availableAfterFirst = current.wallet.availableCents; assert(current.withdrawalRequests.length === 1, "valid withdrawal must create one request"); await goto("T-11-01", "eligible"); await clickControl("T-11-01-CTL-07"); await (await field("withdrawal")).fill("100"); await confirm(); current = await state(); assert(current.withdrawalRequests.length === 1 && current.wallet.availableCents === availableAfterFirst, "duplicate withdrawal must not freeze money twice"); return { requestId: current.withdrawalRequests[0].id, count: 1, availableCents: current.wallet.availableCents };
});

await test("S3-HR-APPEAL-EVIDENCE-IDEMPOTENCY", async () => {
  await goto("T-14", "positive"); await clickControl("T-14-CTL-07"); const appeal = await field("appealEvidence"); await appeal.fill(""); await confirm(); assert(await validationVisible() === 1, "blank appeal evidence must not submit"); await appeal.fill("签到、聊天与现场照片共同证明按约到场，请平台复核。"); await confirm(); let current = await state(); assert(current.appeals.length === 1, "valid appeal must create one durable request"); await goto("T-14", "positive"); await clickControl("T-14-CTL-07"); await (await field("appealEvidence")).fill("签到、聊天与现场照片共同证明按约到场，请平台复核。"); await confirm(); current = await state(); assert(current.appeals.length === 1, "duplicate appeal must not create another request"); return { appealId: current.appeals[0].id, count: 1 };
});

await test("S3-HR-BROWSER-BACK-FORWARD-STATE", async () => {
  await goto("T-02", "busy"); const start = await page.locator("[data-page-id]").getAttribute("data-page-id"); await page.goto(url("T-04", "multi-status"), { waitUntil: "domcontentloaded" }); await page.goBack(); const back = await page.locator("[data-page-id]").getAttribute("data-page-id"); await page.goForward(); const forward = await page.locator("[data-page-id]").getAttribute("data-page-id"); assert(start === "T-02" && back === "T-02" && forward === "T-04", "browser history must restore worker pages"); return { start, back, forward };
});

const report = { schemaVersion: "1.0", stage: "interaction-stage-3-worker-high-risk", generatedAt: new Date().toISOString(), passed: results.filter((item) => item.status === "pass").length, failed: results.filter((item) => item.status === "fail").length, results };
fs.writeFileSync(output, `${JSON.stringify(report, null, 2)}\n`, "utf8");
console.log(JSON.stringify({ passed: report.passed, failed: report.failed }, null, 2));
await browser.close();
if (report.failed) process.exitCode = 1;
