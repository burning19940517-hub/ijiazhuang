import fs from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const baseUrl = "http://127.0.0.1:4173";
const output = path.resolve(root, "evidence/runtime-stage4d-high-risk-results.json");
const screenshotDir = path.resolve(root, "evidence/interaction-stage4d-screenshots");
const storageKey = "aijiazhuang:interaction-stage4d:admin:v1";
async function loadPlaywright() {
  const roots = [process.env.PROTOTYPE_NODE_MODULES, ...(process.env.NODE_PATH || "").split(path.delimiter), path.join(root, "node_modules"), path.join(os.homedir(), ".cache", "codex-runtimes", "codex-primary-runtime", "dependencies", "node", "node_modules")].filter(Boolean);
  for (const base of roots) { const entry = path.join(base, "playwright", "index.mjs"); if (fs.existsSync(entry)) return import(pathToFileURL(entry).href); }
  throw new Error("Playwright unavailable");
}
const executablePath = ["C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"].find(fs.existsSync);
const { chromium } = await loadPlaywright();
const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
page.setDefaultTimeout(7000); await fsp.mkdir(screenshotDir, { recursive: true });
const results = []; let resetCounter = 0;
const assert = (condition, message) => { if (!condition) throw new Error(message); };
async function goto(pageId, reset = false, scenario = "normal") { resetCounter += reset ? 1 : 0; const suffix = reset ? `&reset=hr-${resetCounter}` : ""; await page.goto(`${baseUrl}/#/page/${pageId}?scenario=${scenario}&seed=stage4d${suffix}`, { waitUntil: "domcontentloaded" }); await page.locator(`[data-page-id="${pageId}"]`).waitFor(); }
async function reset(pageId, scenario = "normal") { await goto(pageId, true, scenario); }
async function state() { return page.evaluate((key) => JSON.parse(localStorage.getItem(key)), storageKey); }
async function open(id) { const control = page.locator(`[data-control-id="${id}"]`); assert(await control.count() === 1, `${id} must be unique`); await control.click(); await page.locator(".stage4d-surface").waitFor(); }
async function field(name) { const locator = page.locator(`[data-stage4d-field="${name}"]`); assert(await locator.count() === 1, `${name} must be unique`); return locator; }
async function fill(name, value) { await (await field(name)).fill(String(value)); }
async function select(name, value) { await (await field(name)).selectOption(value); }
async function check(name, value) { const target = await field(name); if (value) await target.check(); else await target.uncheck(); }
async function confirm() { await page.locator("[data-stage4d-confirm]").click(); await page.waitForTimeout(170); }
async function closeIfOpen() { const close = page.locator("[data-stage4d-close]"); if (await close.count()) await close.first().click(); }
async function test(id, run) {
  const startedAt = new Date().toISOString();
  try { const actual = await run(); results.push({ id, status: "pass", expected: "客服/售后耐久对象、守卫、通知与审计均可由浏览器动作观察。", actual, startedAt, finishedAt: new Date().toISOString(), validator: "Playwright Stage 4D high-risk semantic sequence" }); }
  catch (error) { results.push({ id, status: "fail", failures: [error instanceof Error ? error.message : String(error)], startedAt, finishedAt: new Date().toISOString(), validator: "Playwright Stage 4D high-risk semantic sequence" }); }
}

await test("S4D-HR-01-MESSAGE-FAIL-RETRY-IDEMPOTENCY", async () => {
  await reset("A-10-09"); await open("A-10-09-CTL-20"); await fill("text", "电话 13800136721，微信 ajz_worker_207"); await select("result", "failed"); await confirm(); let current = await state();
  assert(current.conversation.draft.includes("13800136721") && current.conversation.sendAttempts.at(-1).status === "failed-retryable", "failed send must retain draft and attempt");
  await open("A-10-09-CTL-24"); await fill("text", current.conversation.draft); await select("result", "success"); await fill("idempotencyKey", "MSG-HR-01"); await confirm(); current = await state(); const count = current.conversation.messages.length;
  assert(current.conversation.messages.at(-1).text.includes("微信") && current.conversation.draft === "", "retry must append allowed contact message and clear draft");
  await open("A-10-09-CTL-24"); await fill("text", "电话 13800136721，微信 ajz_worker_207"); await fill("idempotencyKey", "MSG-HR-01"); await confirm(); current = await state(); assert(current.conversation.messages.length === count, "duplicate send must not append message");
  return { conversationId: current.conversation.id, messageCount: count, contactAllowed: true, duplicatePrevented: true };
});

await test("S4D-HR-02-CONVERSATION-TRANSFER-CONFLICT", async () => {
  await reset("A-10-09"); await open("A-10-09-CTL-28"); await fill("expectedVersion", "2"); await confirm(); let current = await state(); assert(current.conversation.assignedTo === "ADM-CS-013", "stale version must not transfer conversation");
  await closeIfOpen(); await open("A-10-09-CTL-28"); await fill("expectedVersion", "3"); await fill("assignee", "ADM-CS-026"); await confirm(); current = await state(); assert(current.conversation.assignedTo === "ADM-CS-026" && current.conversation.version === 4, "fresh version must transfer and increment version");
  return { conversationId: current.conversation.id, assignee: current.conversation.assignedTo, version: current.conversation.version, staleVersionBlocked: true };
});

await test("S4D-HR-03-AFTER-SALES-DUPLICATE-CREATE", async () => {
  await reset("A-10-15"); await open("A-10-15-CTL-23"); await select("issueType", "installation-quality"); await confirm(); let current = await state(); const revision = current.revision;
  assert(current.afterSalesCase.id === "AF-CD-0001" && current.afterSalesCase.protectionClock.status === "blocked-by-after-sales", "case must block 30-day clock");
  await open("A-10-15-CTL-23"); await select("issueType", "installation-quality"); await confirm(); current = await state(); assert(current.revision === revision, "duplicate case creation must not mutate state");
  return { caseId: current.afterSalesCase.id, protectionClock: current.afterSalesCase.protectionClock.status, duplicatePrevented: true, refundSourcePageId: "A-08-05" };
});

await test("S4D-HR-04-RESPONSIBILITY-EVIDENCE-GUARD", async () => {
  await reset("A-10-03"); await open("A-10-03-CTL-26"); await select("issueType", "installation-quality"); await check("evidenceComplete", false); await confirm(); let current = await state(); assert(current.responsibilityAssessment.status === "draft", "insufficient evidence must keep draft");
  await closeIfOpen(); await open("A-10-03-CTL-26"); await select("issueType", "installation-quality"); await check("evidenceComplete", true); await check("finalize", true); await confirm(); current = await state(); assert(current.responsibilityAssessment.allocations.worker === 100 && current.responsibilityAssessment.status === "approved", "installation quality must map to worker after evidence review");
  return { assessmentId: current.responsibilityAssessment.id, issueType: current.responsibilityAssessment.issueType, allocations: current.responsibilityAssessment.allocations, evidenceGuarded: true };
});

await test("S4D-HR-05-RESPONSIBILITY-SOURCE-MATRIX", async () => {
  const expected = { "product-quality": "platform", "platform-measurement": "platform", "user-self-measurement": "customer", "installation-quality": "worker" }; const actual = {};
  for (const [issueType, party] of Object.entries(expected)) { await reset("A-10-03"); await open("A-10-03-CTL-25"); await select("issueType", issueType); await check("evidenceComplete", true); await confirm(); const current = await state(); assert(current.responsibilityAssessment.allocations[party] === 100, `${issueType} must map to ${party}`); actual[issueType] = party; }
  return actual;
});

await test("S4D-HR-06-REMEDY-AMOUNT-CONSERVATION", async () => {
  await reset("A-10-11"); await open("A-10-11-CTL-23"); await select("remedyType", "compensation"); await fill("sourceAmount", "680.00"); await fill("compensation", "300.00"); await fill("repair", "500.00"); await confirm(); let current = await state(); assert(current.remedy.status === "draft", "over-allocation must be blocked");
  await closeIfOpen(); await open("A-10-11-CTL-23"); await select("remedyType", "compensation"); await fill("sourceAmount", "680.00"); await fill("compensation", "300.00"); await fill("repair", "380.00"); await confirm(); current = await state(); assert(current.remedy.totalImpactCents === 68000 && current.remedy.status === "pending-approval", "conserved remedy must persist");
  return { remedyId: current.remedy.id, sourceCents: 68000, impactCents: current.remedy.totalImpactCents, conserved: true, refundSourcePageId: current.remedy.refundSourcePageId };
});

await test("S4D-HR-07-REMEDIATION-ROUND-LIMIT-TIMEOUT", async () => {
  await reset("A-10-12"); await open("A-10-12-CTL-23"); await select("remediationAction", "new-round"); await confirm(); let current = await state(); assert(current.remediation.roundNo === 2, "second remediation round must be created");
  await open("A-10-12-CTL-23"); await select("remediationAction", "new-round"); await confirm(); current = await state(); assert(current.remediation.roundNo === 2, "third remediation round must be blocked");
  await closeIfOpen(); await open("A-10-12-CTL-22"); await select("remediationAction", "timeout"); await confirm(); current = await state(); assert(current.remediation.status === "escalated-dispute" && current.dispute.status === "evidence-collection", "timeout must escalate dispute");
  return { remediationId: current.remediation.id, roundNo: current.remediation.roundNo, maxRounds: current.remediation.maxRounds, timeoutEscalated: true };
});

await test("S4D-HR-08-REACCEPTANCE-FAIL-REFLOW", async () => {
  await reset("A-10-17"); await open("A-10-17-CTL-21"); await select("decision", "fail"); await check("evidenceComplete", true); await confirm(); let current = await state(); assert(current.reacceptance.status === "failed-next-round" && current.remediation.status === "needs-next-round", "first failed reacceptance must return to remediation");
  await goto("A-10-12"); await open("A-10-12-CTL-23"); await select("remediationAction", "new-round"); await confirm(); await goto("A-10-17"); await open("A-10-17-CTL-21"); await select("decision", "fail"); await check("evidenceComplete", true); await confirm(); current = await state(); assert(current.reacceptance.status === "escalated-dispute" && current.dispute.status === "evidence-collection", "second failed reacceptance must escalate dispute");
  return { acceptanceId: current.reacceptance.id, status: current.reacceptance.status, remediationRound: current.remediation.roundNo, disputeId: current.dispute.id };
});

await test("S4D-HR-09-DISPUTE-EVIDENCE-FREEZE-NO-SELF-APPROVAL", async () => {
  await reset("A-10-13"); await open("A-10-13-CTL-24"); await select("disputeAction", "decide"); await confirm(); let current = await state(); assert(current.dispute.status === "draft", "decision before evidence freeze must be blocked");
  await closeIfOpen(); await open("A-10-13-CTL-21"); await select("disputeAction", "freeze"); await confirm(); current = await state(); assert(current.dispute.evidenceFrozen && current.dispute.frozenEvidenceIds.length === current.afterSalesCase.evidence.length, "all current evidence must freeze");
  await open("A-10-13-CTL-27"); await select("disputeAction", "decide"); await check("selfApprove", true); await confirm(); current = await state(); assert(current.dispute.status === "reviewing", "self approval must be blocked");
  await closeIfOpen(); await open("A-10-13-CTL-24"); await select("disputeAction", "decide"); await check("selfApprove", false); await confirm(); current = await state(); assert(current.dispute.status === "pending-dual-approval", "frozen evidence may enter dual review");
  return { disputeId: current.dispute.id, frozenEvidenceIds: current.dispute.frozenEvidenceIds, status: current.dispute.status, selfApprovalPrevented: true };
});

await test("S4D-HR-10-COMPENSATION-RECOVERY-SHORTAGE", async () => {
  await reset("A-10-07"); await open("A-10-07-CTL-21"); await fill("sourceAmount", "680.00"); await fill("compensation", "300.00"); await fill("repair", "500.00"); await confirm(); let current = await state(); assert(current.compensation.status === "draft", "non-conserved compensation must be blocked");
  await closeIfOpen(); await open("A-10-07-CTL-21"); await fill("sourceAmount", "680.00"); await fill("compensation", "300.00"); await fill("repair", "380.00"); await fill("collected", "0.00"); await confirm(); current = await state(); assert(current.recovery.receivableCents === 30000 && current.recovery.status === "receivable-manual-review", "recovery shortage must be explicit receivable"); const revision = current.revision;
  await open("A-10-07-CTL-21"); await confirm(); current = await state(); assert(current.revision === revision, "duplicate compensation must be blocked");
  return { compensationId: current.compensation.id, recoveryId: current.recovery.id, receivableCents: current.recovery.receivableCents, conserved: true, duplicatePrevented: true };
});

await test("S4D-HR-11-WARRANTY-VERSION-EFFECTIVE", async () => {
  await reset("A-10-06"); await open("A-10-06-CTL-27"); await select("warrantyAction", "publish"); await fill("effectiveAt", "2026-07-01T00:00:00+08:00"); await confirm(); let current = await state(); assert(current.warrantyPolicy.version === 3, "past effective date must be blocked");
  await closeIfOpen(); await open("A-10-06-CTL-27"); await select("warrantyAction", "publish"); await fill("effectiveAt", "2026-09-01T00:00:00+08:00"); await confirm(); current = await state(); assert(current.warrantyPolicy.version === 4 && current.warrantyPolicy.history.some((v) => v.version === 3), "published V4 must preserve V3 history");
  return { warrantyPolicyId: current.warrantyPolicy.id, version: current.warrantyPolicy.version, effectiveAt: current.warrantyPolicy.effectiveAt, historicalSnapshotPreserved: true };
});

await test("S4D-HR-12-PERMISSION-GUARD", async () => {
  await reset("A-10-07"); await open("A-10-07-CTL-21"); await check("permission", false); await confirm(); const current = await state(); assert(current.compensation.status === "draft" && current.recovery.status === "draft", "permission failure must not change compensation/recovery");
  return { compensationId: current.compensation.id, status: current.compensation.status, recoveryStatus: current.recovery.status, permissionBlocked: true };
});

await test("S4D-HR-13-BULK-PARTIAL-FAILURE", async () => {
  await reset("A-10-02"); await open("A-10-02-CTL-19"); await confirm(); const current = await state(); const record = current.bulkResults.at(-1); assert(record.selected === 4 && record.succeeded === 2 && record.failed === 2 && record.failures.length === 2, "bulk result must expose eligible and failed items");
  return record;
});

await test("S4D-HR-14-REFUND-WINDOW-AND-NECESSARY-VARIATION", async () => {
  await reset("A-10-11"); await open("A-10-11-CTL-09"); await select("remedyType", "refund"); await fill("sourceAmount", "680.00"); await fill("refund", "300.00"); await fill("compensation", "0.00"); await fill("repair", "380.00"); await confirm(); const current = await state();
  assert(current.remedy.refundSourcePageId === "A-08-05", "refund must reference A-08-05 unique source"); assert(current.remedy.necessaryVariationDecision === "paused-platform-review", "necessary variation rejection must pause and enter platform review");
  return { remedyId: current.remedy.id, refundSourcePageId: current.remedy.refundSourcePageId, necessaryVariationDecision: current.remedy.necessaryVariationDecision, userRefundBoundary: "pre-shipment-request / post-shipment-authorized-admin" };
});

for (const [pageId, fileName, scenario] of [["A-10-09", "stage4d-conversation-detail.png", "customer-contact"], ["A-10-03", "stage4d-responsibility-evidence.png", "responsibility-conflict"], ["A-10-12", "stage4d-remediation-detail.png", "remediation-timeout"], ["A-10-13", "stage4d-dispute-dossier.png", "evidence-frozen"], ["A-10-07", "stage4d-compensation-recovery.png", "recovery-shortage"]]) { await goto(pageId, false, scenario); await page.screenshot({ path: path.join(screenshotDir, fileName), fullPage: true }); }
await browser.close();
const report = { schemaVersion: "1.0", stage: "interaction-stage-4d-admin-support-after-sales", generatedAt: new Date().toISOString(), total: results.length, passed: results.filter((item) => item.status === "pass").length, failed: results.filter((item) => item.status === "fail").length, results };
await fsp.writeFile(output, `${JSON.stringify(report, null, 2)}\n`, "utf8"); console.log(JSON.stringify({ output, total: report.total, passed: report.passed, failed: report.failed }, null, 2)); if (report.failed) process.exitCode = 1;
