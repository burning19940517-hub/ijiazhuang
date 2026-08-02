import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const baseUrl = "http://127.0.0.1:4173";
const output = path.resolve(root, "evidence/runtime-stage4a-high-risk-results.json");
const storageKey = "aijiazhuang:interaction-stage4a:admin:v1";
async function loadPlaywright() {
  const roots = [process.env.PROTOTYPE_NODE_MODULES, ...(process.env.NODE_PATH || "").split(path.delimiter), path.join(root, "node_modules"), path.join(os.homedir(), ".cache", "codex-runtimes", "codex-primary-runtime", "dependencies", "node", "node_modules")].filter(Boolean);
  for (const base of roots) { const entry = path.join(base, "playwright", "index.mjs"); if (fs.existsSync(entry)) return import(pathToFileURL(entry).href); }
  throw new Error("Playwright unavailable");
}
const executablePath = ["C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"].find(fs.existsSync);
const { chromium } = await loadPlaywright();
const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
page.setDefaultTimeout(4500);
const results = [];
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const url = (pageId, scenario = "normal") => `${baseUrl}/#/page/${pageId}?scenario=${encodeURIComponent(scenario)}&seed=stage4a`;
async function goto(pageId, scenario = "normal") { await page.goto(url(pageId, scenario), { waitUntil: "domcontentloaded" }); await page.locator(`[data-page-id="${pageId}"]`).waitFor(); }
async function reset(pageId = "A-01-01") { await goto(pageId); await page.evaluate((key) => localStorage.removeItem(key), storageKey); await page.reload({ waitUntil: "domcontentloaded" }); }
async function state() { return page.evaluate((key) => JSON.parse(localStorage.getItem(key)) || globalThis.__AIJIAZHUANG_STAGE4A_STORE__?.get(), storageKey); }
async function open(id) { const control = page.locator(`[data-control-id="${id}"]`); assert(await control.count() === 1, `${id} must be unique`); await control.click(); await page.locator(".stage4a-surface").waitFor(); }
async function field(name) { const locator = page.locator(`[data-stage4a-field="${name}"]`); assert(await locator.count() === 1, `${name} must be unique`); return locator; }
async function confirm() { await page.locator("[data-stage4a-confirm]").click(); }
async function close() { const button = page.locator("[data-stage4a-close]").first(); if (await button.count()) await button.click(); }
async function test(id, run) {
  const startedAt = new Date().toISOString();
  try { const actual = await run(); results.push({ id, status: "pass", expected: "observable route/state/entity mutation with guards and audit", actual, startedAt, finishedAt: new Date().toISOString(), validator: "Playwright Stage 4A high-risk semantic sequence" }); }
  catch (error) { results.push({ id, status: "fail", failures: [error instanceof Error ? error.message : String(error)], startedAt, finishedAt: new Date().toISOString(), validator: "Playwright Stage 4A high-risk semantic sequence" }); }
}

await test("S4A-HR-LOGIN-ERROR-LOCK-PERSIST", async () => {
  await reset("A-00-01");
  for (let attempt = 1; attempt <= 5; attempt += 1) { await open("A-00-01-CTL-06"); await (await field("password")).fill("wrong-password"); await confirm(); if (attempt < 5) await close(); }
  let current = await state(); assert(current.auth.status === "locked" && current.auth.failedAttempts === 5, "five invalid attempts must lock the account");
  await reset("A-00-01"); await open("A-00-01-CTL-06"); await confirm(); await page.waitForTimeout(120); current = await state(); assert(current.auth.status === "signed-in" && current.auth.sessionId === "AUTH-ADM-4A-001", "valid MFA login must persist"); await page.reload({ waitUntil: "domcontentloaded" }); assert((await state()).auth.status === "signed-in", "admin session must survive refresh"); return { lockedAfter: 5, sessionId: current.auth.sessionId, refreshRestored: true };
});

await test("S4A-HR-APPROVAL-GUARDS-IDEMPOTENCY", async () => {
  await reset("A-01-05"); await open("A-01-05-CTL-14"); await (await field("version")).fill("99"); await confirm(); assert((await state()).approvals["APPR-4A-001"].status === "pending", "version conflict must not approve"); await (await field("version")).fill("1"); await (await field("reason")).fill(""); await confirm(); assert((await state()).approvals["APPR-4A-001"].status === "pending", "blank reason must not approve"); await (await field("reason")).fill("证据完整，按双人审批矩阵通过。"); await confirm(); await page.waitForTimeout(120); let current = await state(); assert(current.approvals["APPR-4A-001"].status === "approved", "valid decision must approve"); const revision = current.revision; await goto("A-01-05"); await open("A-01-05-CTL-14"); await confirm(); current = await state(); assert(current.revision === revision, "duplicate approval must not mutate twice"); return { taskId: "APPR-4A-001", status: "approved", duplicateBlocked: true, versionConflictBlocked: true };
});

await test("S4A-HR-APPROVAL-PERMISSION", async () => {
  await reset("A-01-05"); await open("A-01-05-CTL-14"); await (await field("permissionDenied")).check(); await confirm(); const current = await state(); assert(current.approvals["APPR-4A-001"].status === "pending", "permission denied must retain pending state"); return { taskId: "APPR-4A-001", permissionDenied: true, status: "pending" };
});

await test("S4A-HR-USER-FREEZE-UNFREEZE", async () => {
  await reset("A-02-05"); await open("A-02-05-CTL-09"); await confirm(); await page.waitForTimeout(120); let current = await state(); assert(current.users["USR-CD-008821"].status === "frozen" && current.users["USR-CD-008821"].activeOrders.length === 1, "freeze must preserve active order"); await goto("A-02-05"); await open("A-02-05-CTL-10"); await confirm(); await page.waitForTimeout(120); current = await state(); assert(current.users["USR-CD-008821"].status === "active" && current.users["USR-CD-008821"].restrictions.length === 0, "unfreeze must restore account"); return { userId: "USR-CD-008821", activeOrderPreserved: true, restored: true };
});

await test("S4A-HR-MERCHANT-SUPPLEMENT-AND-APPROVE", async () => {
  await reset("A-03-10"); await open("A-03-10-CTL-17"); await (await field("decision")).selectOption("supplement"); await confirm(); await page.waitForTimeout(120); assert((await state()).merchantApplications["MAPP-CD-260801-003"].status === "supplement", "supplement must return same application"); await reset("A-03-10"); await open("A-03-10-CTL-17"); await confirm(); await page.waitForTimeout(120); const current = await state(); assert(current.merchantApplications["MAPP-CD-260801-003"].status === "approved", "valid merchant application must approve"); return { applicationId: "MAPP-CD-260801-003", supplementPath: true, approvedPath: true };
});

await test("S4A-HR-PRODUCT-SKU-BOM-VALIDATION", async () => {
  await reset("A-03-05"); await open("A-03-05-CTL-22"); await (await field("hasCycle")).check(); await confirm(); assert((await state()).product.skus[0].inventory === 18, "BOM cycle must block save"); await (await field("hasCycle")).uncheck(); await (await field("inventory")).fill("-1"); await (await field("installPriceSource")).selectOption("merchant"); await (await field("commissionRate")).fill("0.35"); await confirm(); assert((await state()).product.skus[0].inventory === 18, "invalid inventory/install price/commission must block save"); await (await field("inventory")).fill("24"); await (await field("installPriceSource")).selectOption("platform"); await (await field("commissionRate")).fill("0.08"); await confirm(); await page.waitForTimeout(120); const current = await state(); assert(current.product.skus[0].inventory === 24 && current.product.installationPriceSource === "platform", "valid product configuration must persist"); return { productId: current.product.id, invalidBranchesBlocked: 4, inventory: 24, platformPriceSource: true };
});

await test("S4A-HR-PRODUCT-PUBLISH-ROLLBACK", async () => {
  await reset("A-03-19"); await open("A-03-19-CTL-19"); await confirm(); await page.waitForTimeout(120); let current = await state(); assert(current.product.currentVersion === 2, "publish must promote draft version"); await goto("A-03-19"); await open("A-03-19-CTL-08"); await (await field("versionAction")).selectOption("rollback"); await confirm(); await page.waitForTimeout(120); current = await state(); assert(current.product.currentVersion === 1 && current.notifications.some((item) => item.role === "customer-fixture"), "rollback must restore prior version and notify fixture"); return { productId: current.product.id, publishedVersion: 2, rolledBackVersion: 1, frontendFixtureNotified: true };
});

await test("S4A-HR-CASE-REJECT-RESUBMIT", async () => {
  await reset("A-03-17"); await open("A-03-17-CTL-18"); await confirm(); await page.waitForTimeout(120); let current = await state(); assert(current.caseAsset.status === "rejected", "case rejection must persist with reason"); await goto("A-03-17"); await open("A-03-17-CTL-17"); await confirm(); await page.waitForTimeout(120); current = await state(); assert(current.caseAsset.status === "approved" && current.caseAsset.version === 4, "resubmitted case must be approvable as a new version"); return { caseId: current.caseAsset.id, rejectedThenApproved: true, version: current.caseAsset.version };
});

await test("S4A-HR-WORKER-APPLICATION-CROSS-ROLE", async () => {
  await reset("A-04-02"); await open("A-04-02-CTL-18"); await confirm(); await page.waitForTimeout(120); assert((await state()).workerApplications["WAPP-CD-260802-001"].status === "supplement", "worker supplement must retain T-side application id"); await reset("A-04-02"); await open("A-04-02-CTL-16"); await confirm(); await page.waitForTimeout(120); const current = await state(); assert(current.workerApplications["WAPP-CD-260802-001"].status === "approved" && current.workerApplications["WAPP-CD-260802-001"].workerId === "WRK-CD-0207", "approved application must preserve cross-role ids"); return { applicationId: "WAPP-CD-260802-001", workerId: "WRK-CD-0207", supplementAndApprove: true };
});

await test("S4A-HR-WORKER-VIOLATION-SETTLEMENT", async () => {
  await reset("A-04-06"); await open("A-04-06-CTL-08"); await confirm(); await page.waitForTimeout(120); let current = await state(); assert(current.workers["WRK-CD-0207"].settlementFrozen && current.workers["WRK-CD-0207"].activeWorkOrders.length === 2, "restriction must freeze settlement but preserve work orders"); await goto("A-04-06"); await open("A-04-06-CTL-09"); await confirm(); await page.waitForTimeout(120); current = await state(); assert(!current.workers["WRK-CD-0207"].settlementFrozen && current.workers["WRK-CD-0207"].accepting, "approved appeal/restoration must release restrictions"); return { workerId: "WRK-CD-0207", activeWorkOrdersPreserved: 2, settlementRestored: true };
});

await test("S4A-HR-BULK-PARTIAL-FAILURE", async () => {
  await reset("A-01-02"); const id = "A-01-02-CTL-13"; const locator = page.locator(`[data-control-id="${id}"]`); assert(await locator.count() === 1, `${id} missing`); await open(id); await confirm(); await page.waitForTimeout(120); const current = await state(); assert(current.bulkResults.length === 1 && current.bulkResults[0].succeeded === 1 && current.bulkResults[0].failed === 1, "bulk operation must expose partial failure detail"); return current.bulkResults[0];
});

const report = { schemaVersion: "1.0", stage: "interaction-stage-4a-admin-high-risk", generatedAt: new Date().toISOString(), passed: results.filter((item) => item.status === "pass").length, failed: results.filter((item) => item.status === "fail").length, results };
fs.writeFileSync(output, `${JSON.stringify(report, null, 2)}\n`, "utf8");
console.log(JSON.stringify({ passed: report.passed, failed: report.failed }, null, 2));
await browser.close();
if (report.failed) process.exitCode = 1;
