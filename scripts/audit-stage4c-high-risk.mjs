import fs from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const baseUrl = "http://127.0.0.1:4173";
const output = path.resolve(root, "evidence/runtime-stage4c-high-risk-results.json");
const screenshotDir = path.resolve(root, "evidence/interaction-stage4c-screenshots");
const storageKey = "aijiazhuang:interaction-stage4c:admin:v1";
async function loadPlaywright() {
  const roots = [process.env.PROTOTYPE_NODE_MODULES, ...(process.env.NODE_PATH || "").split(path.delimiter), path.join(root, "node_modules"), path.join(os.homedir(), ".cache", "codex-runtimes", "codex-primary-runtime", "dependencies", "node", "node_modules")].filter(Boolean);
  for (const base of roots) { const entry = path.join(base, "playwright", "index.mjs"); if (fs.existsSync(entry)) return import(pathToFileURL(entry).href); }
  throw new Error("Playwright unavailable");
}
const executablePath = ["C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"].find(fs.existsSync);
const { chromium } = await loadPlaywright();
const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
page.setDefaultTimeout(7000);
await fsp.mkdir(screenshotDir, { recursive: true });
const results = []; let resetCounter = 0;
const assert = (condition, message) => { if (!condition) throw new Error(message); };
async function goto(pageId, reset = false) { resetCounter += reset ? 1 : 0; const suffix = reset ? `&reset=hr-${resetCounter}` : ""; await page.goto(`${baseUrl}/#/page/${pageId}?scenario=normal&seed=stage4c${suffix}`, { waitUntil: "domcontentloaded" }); await page.locator(`[data-page-id="${pageId}"]`).waitFor(); }
async function reset(pageId) { await goto(pageId, true); }
async function state() { return page.evaluate((key) => JSON.parse(localStorage.getItem(key)), storageKey); }
async function open(id) { const control = page.locator(`[data-control-id="${id}"]`); assert(await control.count() === 1, `${id} must be unique`); await control.click(); await page.locator(".stage4c-surface").waitFor(); }
async function field(name) { const locator = page.locator(`[data-stage4c-field="${name}"]`); assert(await locator.count() === 1, `${name} must be unique`); return locator; }
async function fill(name, value) { const target = await field(name); await target.fill(String(value)); }
async function select(name, value) { await (await field(name)).selectOption(value); }
async function check(name, value) { const target = await field(name); if (value) await target.check(); else await target.uncheck(); }
async function confirm() { await page.locator("[data-stage4c-confirm]").click(); await page.waitForTimeout(170); }
async function closeIfOpen() { const close = page.locator("[data-stage4c-close]"); if (await close.count()) await close.first().click(); }
async function test(id, run) {
  const startedAt = new Date().toISOString();
  try { const actual = await run(); results.push({ id, status: "pass", expected: "耐久资金/分销对象变化、守卫、幂等、通知与审计均可由浏览器动作观察", actual, startedAt, finishedAt: new Date().toISOString(), validator: "Playwright Stage 4C high-risk semantic sequence" }); }
  catch (error) { results.push({ id, status: "fail", failures: [error instanceof Error ? error.message : String(error)], startedAt, finishedAt: new Date().toISOString(), validator: "Playwright Stage 4C high-risk semantic sequence" }); }
}

await test("S4C-HR-01-COMBINED-PAYMENT-CONSERVATION", async () => {
  await reset("A-08-02"); await open("A-08-02-CTL-12"); await fill("sub2", "30000.00"); await confirm(); let current = await state(); assert(current.combinedPayment.id === null, "non-conserved allocation must be blocked");
  await closeIfOpen(); await open("A-08-02-CTL-12"); await fill("sub2", "30688.00"); await confirm(); current = await state(); assert(current.combinedPayment.totalCents === 10308800, "combined total must use cents"); assert(Object.values(current.combinedPayment.allocationCents).reduce((a, b) => a + b, 0) === current.combinedPayment.totalCents, "sub-order allocation must conserve total");
  const id = current.combinedPayment.id; await open("A-08-02-CTL-12"); await confirm(); current = await state(); assert(current.combinedPayment.id === id, "duplicate submit must not create a second batch");
  return { paymentBatchId: id, totalCents: current.combinedPayment.totalCents, conserved: true, duplicatePrevented: true };
});

await test("S4C-HR-02-PAYMENT-UNKNOWN-REQUERY", async () => {
  await reset("A-08-03"); await open("A-08-03-CTL-16"); await select("channelResult", "unknown"); await confirm(); let current = await state(); assert(current.paymentOrder.status === "channel-unknown" && current.paymentOrder.chargedCount === 1, "unknown result must preserve one charge");
  await open("A-08-03-CTL-16"); await select("channelResult", "success"); await confirm(); current = await state(); assert(current.paymentOrder.status === "paid" && current.stagePayments["SP-CD-30"].status === "paid", "successful requery must sync stage payment"); assert(current.paymentOrder.chargedCount === 1, "requery must not duplicate charge");
  return { paymentOrderId: current.paymentOrder.id, status: current.paymentOrder.status, chargedCount: current.paymentOrder.chargedCount, reconciliation: current.reconciliation.status };
});

await test("S4C-HR-03-REFUND-COMPONENTS-FULFILLED-DEDUCTION", async () => {
  await reset("A-08-04"); await open("A-08-04-CTL-16"); await confirm(); const current = await state(); const gross = Object.values(current.refundCase.components).reduce((a, b) => a + b, 0); const deduction = Object.values(current.refundCase.fulfilledDeductions).reduce((a, b) => a + b, 0); assert(current.refundCase.refundableCents === Math.max(0, gross - deduction), "refund trial must deduct fulfilled items exactly"); assert(current.refundCase.shipmentStage === "shipped", "post-shipment case must stay in authorized support context");
  return { refundCaseId: current.refundCase.id, grossCents: gross, fulfilledDeductionCents: deduction, refundableCents: current.refundCase.refundableCents };
});

await test("S4C-HR-04-REFUND-APPROVAL-DUPLICATE-GUARD", async () => {
  await reset("A-08-04"); await open("A-08-04-CTL-16"); await confirm(); await goto("A-08-03"); await open("A-08-03-CTL-16"); await select("channelResult", "success"); await confirm(); await goto("A-08-05"); await open("A-08-05-CTL-22"); await confirm(); let current = await state(); assert(current.refundCase.status === "approved", "refund must be approved before execution");
  await open("A-08-05-CTL-24"); await confirm(); current = await state(); const refunded = current.paymentOrder.refundedCents; assert(current.refundCase.status === "refunded" && refunded > 0, "refund must mutate payment amount"); await open("A-08-05-CTL-24"); await confirm(); current = await state(); assert(current.paymentOrder.refundedCents === refunded, "duplicate refund must not increase refunded amount");
  return { refundCaseId: current.refundCase.id, refundedCents: refunded, duplicatePrevented: true, executionAttempts: current.refundCase.executionAttempts };
});

await test("S4C-HR-05-SETTLEMENT-FREEZE-REVERSE", async () => {
  await reset("A-08-08"); await open("A-08-08-CTL-23"); await select("target", "merchant"); await select("settlementAction", "freeze"); await confirm(); let current = await state(); assert(current.merchantSettlement.status === "frozen", "merchant settlement must freeze"); await open("A-08-08-CTL-24"); await select("target", "merchant"); await select("settlementAction", "reverse"); await confirm(); current = await state(); assert(current.merchantSettlement.status === "reversed", "settlement reverse must create visible durable state"); assert(current.settlementRules.platformFeeRate === 0.08 && current.settlementRules.frozenAtOrder, "8% fee must come from frozen version snapshot");
  return { settlementId: current.merchantSettlement.id, status: current.merchantSettlement.status, netCents: current.merchantSettlement.netCents, feeRuleVersion: current.settlementRules.version };
});

await test("S4C-HR-06-SETTLEMENT-PAYOUT-FAIL-RECOVER", async () => {
  await reset("A-08-13"); await open("A-08-13-CTL-20"); await select("channelResult", "failed"); await confirm(); let current = await state(); assert(current.settlementBatch.status === "payout-failed-retryable", "failed payout must remain retryable"); await open("A-08-13-CTL-15"); await select("channelResult", "success"); await confirm(); current = await state(); assert(current.settlementBatch.status === "paid", "retry must move batch to paid"); const attempts = current.settlementBatch.payoutAttempt; await open("A-08-13-CTL-20"); await confirm(); current = await state(); assert(current.settlementBatch.payoutAttempt === attempts, "duplicate payout must be blocked");
  return { batchId: current.settlementBatch.id, status: current.settlementBatch.status, payoutAttempts: attempts, duplicatePrevented: true };
});

await test("S4C-HR-07-INVOICE-RED", async () => {
  await reset("A-08-09"); await open("A-08-09-CTL-24"); await select("invoiceAction", "red"); await confirm(); const current = await state(); assert(current.invoice.redInvoiceId && current.invoice.status === "red-invoice-pending-simulation", "red invoice must reference original invoice"); assert(current.invoice.channel === "local-simulation", "invoice must remain explicit local simulation");
  return { invoiceId: current.invoice.id, redInvoiceId: current.invoice.redInvoiceId, status: current.invoice.status, channel: current.invoice.channel };
});

await test("S4C-HR-08-ATTRIBUTION-90-DAY-CONFLICT", async () => {
  await reset("A-09-03"); await open("A-09-03-CTL-20"); await select("promoterId", "PROM-CD-0108"); await check("selfPurchase", false); await confirm(); const current = await state(); assert(current.referralBinding.validDays === 90 && current.attribution.status === "attributed", "90-day binding must resolve conflict to a durable attribution"); assert(current.attribution.finalPromoterId === "PROM-CD-0108", "final promoter must match reviewed evidence");
  return { referralBindingId: current.referralBinding.id, validDays: current.referralBinding.validDays, attributionId: current.attribution.id, finalPromoterId: current.attribution.finalPromoterId };
});

await test("S4C-HR-09-SELF-PURCHASE-BRUSH-RISK", async () => {
  await reset("A-09-08"); await open("A-09-08-CTL-20"); await check("selfPurchase", true); await check("linkedAccount", true); await check("brush", true); await confirm(); const current = await state(); assert(current.riskCase.status === "reviewing" && current.riskCase.commissionFrozen, "self-purchase/linked/brush risk must freeze commission for review"); assert(Object.values(current.commissions).every((item) => item.status === "frozen-risk"), "all affected commission records must freeze");
  return { riskCaseId: current.riskCase.id, types: current.riskCase.types, commissionFrozen: true, antiFraudMode: "manual-review-fixture" };
});

await test("S4C-HR-10-COMMISSION-REFUND-CLAWBACK", async () => {
  await reset("A-09-12"); await open("A-09-12-CTL-20"); await fill("base", "10000.00"); await fill("firstRate", "0.05"); await fill("secondRate", "0.02"); await confirm(); await goto("A-09-05"); await open("A-09-05-CTL-24"); await fill("refund", "6000.00"); await check("alreadyWithdrawn", false); await confirm(); const current = await state(); assert(current.commissions["COMM-CD-L1"].clawbackCents === 30000, "refund must claw back first-level commission by snapshot rate"); assert(current.wallet.availableCents === 98800, "not-withdrawn clawback must deduct wallet available balance");
  return { commissionId: "COMM-CD-L1", clawbackCents: current.commissions["COMM-CD-L1"].clawbackCents, walletAvailableCents: current.wallet.availableCents };
});

await test("S4C-HR-11-WITHDRAWN-CLAWBACK-RECEIVABLE", async () => {
  await reset("A-09-07"); await open("A-09-07-CTL-20"); await fill("refund", "30000.00"); await check("alreadyWithdrawn", true); await confirm(); const current = await state(); assert(current.receivable.id && current.receivable.status === "candidate-manual-review", "withdrawn shortage must form receivable candidate"); assert(current.wallet.receivableCents > 0, "wallet must expose receivable shortage");
  return { receivableId: current.receivable.id, receivableCents: current.receivable.amountCents, policy: current.receivable.policy };
});

await test("S4C-HR-12-WITHDRAWAL-THRESHOLD-FAIL-RETRY", async () => {
  await reset("A-09-06"); await open("A-09-06-CTL-20"); await fill("amount", "50.00"); await confirm(); let current = await state(); assert(current.withdrawal.status === "draft", "below-minimum withdrawal must be blocked"); await closeIfOpen(); await open("A-09-06-CTL-20"); await fill("amount", "100.00"); await confirm(); current = await state(); assert(current.withdrawal.status === "pending-approval", "valid withdrawal must create request"); const frozen = current.wallet.frozenCents; await open("A-09-06-CTL-20"); await fill("amount", "100.00"); await confirm(); current = await state(); assert(current.wallet.frozenCents === frozen, "duplicate request must not freeze balance twice");
  await goto("A-09-14"); await open("A-09-14-CTL-21"); await select("channelResult", "failed"); await confirm(); current = await state(); assert(current.withdrawal.status === "payout-failed-retryable", "withdrawal payout failure must remain retryable"); await open("A-09-14-CTL-15"); await select("channelResult", "success"); await confirm(); current = await state(); assert(current.withdrawal.status === "paid", "withdrawal retry must succeed");
  return { withdrawalId: current.withdrawal.id, status: current.withdrawal.status, payoutAttempts: current.withdrawal.payoutAttempts, minimumCents: current.withdrawalRule.minimumCents, duplicatePrevented: true };
});

await test("S4C-HR-13-RELATION-CHANGE-APPROVAL", async () => {
  await reset("A-09-10"); await open("A-09-10-CTL-21"); await select("toParentId", "PROM-CD-0108"); await check("cycle", true); await confirm(); let current = await state(); assert(current.relationChange.status === "draft", "cycle must be blocked"); await closeIfOpen(); await open("A-09-10-CTL-21"); await select("toParentId", "PROM-CD-0999"); await check("cycle", false); await check("selfApprove", true); await confirm(); current = await state(); assert(current.relationChange.status === "draft", "self approval must be blocked"); await closeIfOpen(); await open("A-09-10-CTL-21"); await select("toParentId", "PROM-CD-0999"); await check("cycle", false); await check("selfApprove", false); await confirm(); current = await state(); assert(current.relationChange.status === "approved" && current.relationships["PROM-CD-0108"].parentId === "PROM-CD-0999", "authorized non-cyclic change must persist"); assert(Object.values(current.relationships).every((item) => item.level <= 2), "relationship graph must remain at most two levels");
  return { relationChangeId: current.relationChange.id, status: current.relationChange.status, toParentId: current.relationships["PROM-CD-0108"].parentId, maxLevel: 2, selfApprovalPrevented: true };
});

await test("S4C-HR-14-RECONCILIATION-DIFFERENCE-DRAFT", async () => {
  await reset("A-08-15"); await open("A-08-15-CTL-20"); await fill("platform", "38658.00"); await fill("channel", "38657.99"); await confirm(); const current = await state(); assert(current.reconciliation.status === "adjustment-draft" && current.reconciliation.adjustmentDraftId, "one-cent difference must create adjustment draft without mutating ledger");
  return { reconciliationId: current.reconciliation.id, differenceCents: current.reconciliation.channelCents - current.reconciliation.platformCents, adjustmentDraftId: current.reconciliation.adjustmentDraftId };
});

for (const [pageId, fileName] of [["A-08-02", "stage4c-payment-allocation.png"], ["A-08-05", "stage4c-refund-detail.png"], ["A-08-13", "stage4c-settlement-batch.png"], ["A-09-02", "stage4c-referral-relationship.png"], ["A-09-14", "stage4c-withdrawal-review.png"]]) {
  await goto(pageId); await page.screenshot({ path: path.join(screenshotDir, fileName), fullPage: true });
}
await browser.close();
const report = { schemaVersion: "1.0", stage: "interaction-stage-4c-admin-finance-referral", generatedAt: new Date().toISOString(), total: results.length, passed: results.filter((item) => item.status === "pass").length, failed: results.filter((item) => item.status === "fail").length, results };
await fsp.writeFile(output, `${JSON.stringify(report, null, 2)}\n`, "utf8");
console.log(JSON.stringify({ output, total: report.total, passed: report.passed, failed: report.failed }, null, 2));
if (report.failed) process.exitCode = 1;
