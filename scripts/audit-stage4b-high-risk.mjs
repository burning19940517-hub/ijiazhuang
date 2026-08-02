import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const baseUrl = "http://127.0.0.1:4173";
const output = path.resolve(root, "evidence/runtime-stage4b-high-risk-results.json");
const storageKey = "aijiazhuang:interaction-stage4b:admin:v1";
async function loadPlaywright() {
  const roots = [process.env.PROTOTYPE_NODE_MODULES, ...(process.env.NODE_PATH || "").split(path.delimiter), path.join(root, "node_modules"), path.join(os.homedir(), ".cache", "codex-runtimes", "codex-primary-runtime", "dependencies", "node", "node_modules")].filter(Boolean);
  for (const base of roots) { const entry = path.join(base, "playwright", "index.mjs"); if (fs.existsSync(entry)) return import(pathToFileURL(entry).href); }
  throw new Error("Playwright unavailable");
}
const executablePath = ["C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"].find(fs.existsSync);
const { chromium } = await loadPlaywright();
const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
page.setDefaultTimeout(5000);
const results = []; let resetCounter = 0;
const assert = (condition, message) => { if (!condition) throw new Error(message); };
async function goto(pageId, scenario = "normal", reset = false) { resetCounter += reset ? 1 : 0; const suffix = reset ? `&reset=hr-${resetCounter}` : ""; await page.goto(`${baseUrl}/#/page/${pageId}?scenario=${encodeURIComponent(scenario)}&seed=stage4b${suffix}`, { waitUntil: "domcontentloaded" }); await page.locator(`[data-page-id="${pageId}"]`).waitFor(); }
async function reset(pageId) { await goto(pageId, "normal", true); }
async function state() { return page.evaluate((key) => JSON.parse(localStorage.getItem(key)), storageKey); }
async function open(id) { const control = page.locator(`[data-control-id="${id}"]`); assert(await control.count() === 1, `${id} must be unique`); await control.click(); await page.locator(".stage4b-surface").waitFor(); }
async function field(name) { const locator = page.locator(`[data-stage4b-field="${name}"]`); assert(await locator.count() === 1, `${name} must be unique`); return locator; }
async function confirm() { await page.locator("[data-stage4b-confirm]").click(); await page.waitForTimeout(140); }
async function closeIfOpen() { const close = page.locator("[data-stage4b-close]"); if (await close.count()) await close.first().click(); }
async function test(id, run) { const startedAt = new Date().toISOString(); try { const actual = await run(); results.push({ id, status: "pass", expected: "耐久实体变化、守卫、幂等、通知与审计均可由浏览器动作观察", actual, startedAt, finishedAt: new Date().toISOString(), validator: "Playwright Stage 4B high-risk semantic sequence" }); } catch (error) { results.push({ id, status: "fail", failures: [error instanceof Error ? error.message : String(error)], startedAt, finishedAt: new Date().toISOString(), validator: "Playwright Stage 4B high-risk semantic sequence" }); } }

await test("S4B-HR-01-MEASUREMENT-REVISION-ISOLATION", async () => {
  await reset("A-05-02"); const before = await state(); await open("A-05-02-CTL-22"); await confirm(); const current = await state();
  assert(current.measurementTasks["MT-PLATFORM-0001"].revisionNo === before.measurementTasks["MT-PLATFORM-0001"].revisionNo + 1, "same measurement task must advance revision");
  assert(current.measurementTasks["MT-SKU-0002"].revisionNo === before.measurementTasks["MT-SKU-0002"].revisionNo, "other selection item task must remain unchanged");
  return { taskId: "MT-PLATFORM-0001", revisionNo: current.measurementTasks["MT-PLATFORM-0001"].revisionNo, otherTaskUnchanged: true, responsibility: current.measurementTasks["MT-PLATFORM-0001"].responsibility };
});

await test("S4B-HR-02-MERCHANT-REJECT-REPLACEMENT", async () => {
  await reset("A-05-13"); await open("A-05-13-CTL-18"); await confirm(); let current = await state(); assert(current.merchantConfirmation.status === "rejected" && current.replacement.required, "merchant rejection must create replacement requirement");
  await goto("A-05-05"); await open("A-05-05-CTL-08"); await confirm(); current = await state(); assert(current.replacement.status === "awaiting-user-reconfirmation" && current.replacement.userReconfirmationRequired, "replacement must require user reconfirmation"); assert(!current.mainOrder.formal, "replacement must not silently create or mutate formal order");
  return { confirmationId: current.merchantConfirmation.id, replacementId: current.replacement.id, userReconfirmationRequired: true, formalOrderUntouched: true };
});

await test("S4B-HR-03-PREORDER-GUARD-IDEMPOTENCY", async () => {
  await reset("A-05-06"); await open("A-05-06-CTL-17"); await (await field("merchant")).uncheck(); await confirm(); let current = await state(); assert(!current.mainOrder.formal, "missing merchant confirmation must block formal order");
  await (await field("merchant")).check(); await confirm(); current = await state(); assert(current.mainOrder.formal && current.mainOrder.subOrderIds.length === 2, "all guards must create formal order"); const revision = current.revision;
  await goto("A-05-06"); await open("A-05-06-CTL-17"); await confirm(); current = await state(); assert(current.revision === revision, "duplicate main order generation must not mutate twice");
  return { mainOrderId: current.mainOrder.id, subOrders: current.mainOrder.subOrderIds, duplicateBlocked: true };
});

await test("S4B-HR-04-MULTI-MERCHANT-AMOUNT-CONSERVATION", async () => {
  await reset("A-06-07"); await open("A-06-07-CTL-17"); await (await field("sub2")).fill("38359.99"); await confirm(); let current = await state(); assert(current.mainOrder.amountCents === 12886000, "invalid split must not mutate totals"); await (await field("sub2")).fill("38360.00"); await confirm(); current = await state(); const split = Object.values(current.subOrders).reduce((sum, item) => sum + item.amountCents, 0); assert(split === current.mainOrder.amountCents, "suborders must conserve main order amount to cents"); return { mainOrderCents: current.mainOrder.amountCents, subOrderCents: Object.values(current.subOrders).map((item) => item.amountCents), conserved: true };
});

await test("S4B-HR-05-STAGE-PAYMENT-OVERDUE-EXTENSION", async () => {
  await reset("A-06-04"); await open("A-06-04-CTL-22"); await (await field("paymentAction")).selectOption("overdue"); await confirm(); let current = await state(); assert(current.stagePayments["SP-CD-30"].status === "overdue", "overdue action must persist"); await goto("A-06-04"); await open("A-06-04-CTL-20"); await (await field("paymentAction")).selectOption("extend"); await confirm(); current = await state(); assert(current.stagePayments["SP-CD-30"].status === "pending-extended" && current.stagePayments["SP-CD-30"].deadline === "2026-08-05 16:20", "authorized extension must change deadline"); return { stagePaymentId: "SP-CD-30", overdueThenExtended: true, deadline: current.stagePayments["SP-CD-30"].deadline };
});

await test("S4B-HR-06-SHIPPED-REFUND-BACKEND-PERMISSION", async () => {
  await reset("A-06-11"); await open("A-06-11-CTL-20"); await confirm(); await goto("A-06-02");
  await open("A-06-02-CTL-22"); await (await field("authorizedSupport")).uncheck(); await confirm(); let current = await state(); assert(Object.keys(current.refunds).length === 0, "unauthorized user-side refund after shipment must be blocked"); await (await field("authorizedSupport")).check(); await confirm(); current = await state(); assert(Object.keys(current.refunds).length === 1 && Object.values(current.refunds)[0].status === "pending-approval", "authorized support must create reviewed backend refund case"); return { shipmentStatus: current.shipment.status, userDirectBlocked: true, refundCaseId: Object.values(current.refunds)[0].id };
});

await test("S4B-HR-07-INSTALLATION-DEMAND-WORKORDER-GATE", async () => {
  await reset("A-06-13"); await open("A-06-13-CTL-22"); await (await field("delivery")).uncheck(); await confirm(); let current = await state(); assert(current.installationDemand.workOrderId === null && current.workOrders["WO-0001"].status === "not-created", "unmet demand gate must not create work order"); await (await field("delivery")).check(); await confirm(); current = await state(); assert(current.installationDemand.id !== current.workOrders["WO-0001"].id && current.installationDemand.workOrderId === "WO-0001" && current.workOrders["WO-0001"].status === "pending-dispatch", "demand and work order must remain distinct after gate pass"); return { demandId: current.installationDemand.id, workOrderId: current.installationDemand.workOrderId, distinct: true };
});

await test("S4B-HR-08-NECESSARY-VARIATION-REJECT-PAUSE", async () => {
  await reset("A-06-17"); await open("A-06-17-CTL-21"); await confirm(); const current = await state(); assert(current.variation.userDecision === "rejected" && current.workOrders["WO-0001"].status === "paused-platform-review", "necessary variation rejection with infeasible original plan must pause"); return { variationId: current.variation.id, workOrderStatus: current.workOrders["WO-0001"].status, platformReview: true };
});

await test("S4B-HR-09-COMPLETION-REJECT-REMEDIATION", async () => {
  await reset("A-06-18"); await open("A-06-18-CTL-13"); await confirm(); let current = await state(); assert(current.acceptance.status === "remediation-required" && current.acceptance.remediationRound === 1, "completion rejection must create remediation round"); await goto("A-06-18"); await open("A-06-18-CTL-13"); await confirm(); current = await state(); assert(current.acceptance.remediationRound === 2, "next rejection must create the next remediation round, not overwrite prior evidence"); return { acceptanceId: current.acceptance.id, remediationRound: current.acceptance.remediationRound, autoCompletionBlocked: true };
});

await test("S4B-HR-10-DISPATCH-CANDIDATE-PRIVACY-QUALIFICATION", async () => {
  await reset("A-07-02"); await open("A-07-02-CTL-16"); await confirm(); const current = await state(); const resultText = await page.locator(".stage4b-action-result").innerText(); assert(!resultText.includes("13800002621"), "candidate visible result must not contain phone"); const eligible = current.candidates.filter((candidate) => candidate.city === "成都" && candidate.distanceKm <= 1 && candidate.skills.includes("柜体安装") && candidate.available && candidate.capacity > 0 && candidate.active); assert(eligible.length === 1 && eligible[0].id === "WRK-CD-0207", "candidate qualification must combine city/radius/skill/schedule/capacity/status"); return { eligibleWorkerIds: eligible.map((item) => item.id), publicResultContainsPhone: false };
});

await test("S4B-HR-11-DISPATCH-CONCURRENCY-DUPLICATE", async () => {
  await reset("A-07-04"); await open("A-07-04-CTL-22"); await confirm(); let current = await state(); assert(current.dispatchTasks["DT-INSTALL-001"].assignmentId && Object.keys(current.assignments).length === 1, "first qualified dispatch must create one assignment"); const revision = current.revision; await goto("A-07-04"); await open("A-07-04-CTL-22"); await confirm(); current = await state(); assert(current.revision === revision && Object.keys(current.assignments).length === 1, "duplicate dispatch must not create a second assignment"); return { dispatchTaskId: "DT-INSTALL-001", assignmentId: current.dispatchTasks["DT-INSTALL-001"].assignmentId, duplicateBlocked: true };
});

await test("S4B-HR-12-BULK-PARTIAL-PERMISSION", async () => {
  await reset("A-07-01"); await open("A-07-01-CTL-19"); await confirm();
  const current = await state(); const record = current.bulkResults[0]; assert(record && record.succeeded === 1 && record.failed === 2 && record.failures.length === 2, "batch must expose eligible count and partial failure detail"); return record;
});

const report = { schemaVersion: "1.0", stage: "interaction-stage-4b-admin-high-risk", generatedAt: new Date().toISOString(), passed: results.filter((item) => item.status === "pass").length, failed: results.filter((item) => item.status === "fail").length, results };
fs.writeFileSync(output, `${JSON.stringify(report, null, 2)}\n`, "utf8");
console.log(JSON.stringify({ passed: report.passed, failed: report.failed }, null, 2));
await browser.close();
if (report.failed) process.exitCode = 1;
