import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const baseUrl = "http://127.0.0.1:4173";
const output = path.resolve(root, "evidence/runtime-stage2-high-risk-results.json");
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
page.setDefaultTimeout(2500);
const results = [];

async function test(id, run) {
  const startedAt = new Date().toISOString();
  try { const actual = await run(); results.push({ id, status: "pass", actual, startedAt, finishedAt: new Date().toISOString(), validator: "Playwright high-risk semantic sequence" }); }
  catch (error) { results.push({ id, status: "fail", failures: [error instanceof Error ? error.message : String(error)], startedAt, finishedAt: new Date().toISOString(), validator: "Playwright high-risk semantic sequence" }); }
}
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const url = (pageId, scenario = "normal") => `${baseUrl}/#/page/${pageId}?scenario=${encodeURIComponent(scenario)}&seed=stage2`;
async function goto(pageId, scenario = "normal") { await page.goto(url(pageId, scenario), { waitUntil: "domcontentloaded" }); }
async function clickControl(id) { const locator = page.locator(`[data-control-id="${id}"]`); assert(await locator.count() === 1, `${id} must be unique`); await locator.click(); }
async function confirm() { const button = page.locator("[data-stage2-confirm]"); assert(await button.count() === 1, "surface confirm must be unique"); await button.click(); }
async function field(name) { const locator = page.locator(`[data-stage2-field="${name}"]`); assert(await locator.count() === 1, `${name} field must be unique`); return locator; }
async function stage2State() { return page.evaluate(() => JSON.parse(localStorage.getItem("aijiazhuang:interaction-stage2:customer:v1"))); }
async function visibleText(text) { return page.getByText(text, { exact: false }).isVisible(); }

await goto("C-01");
await page.evaluate(() => localStorage.removeItem("aijiazhuang:interaction-stage2:customer:v1"));
await page.reload({ waitUntil: "domcontentloaded" });

await test("S2-HR-LOGIN-INVALID-AGREEMENT", async () => {
  await goto("C-LOGIN-01", "first-login"); await clickControl("C-LOGIN-01-CTL-02"); const agreement = await field("agreement"); await agreement.uncheck(); await confirm();
  assert(await visibleText("请先同意服务协议与隐私政策"), "invalid agreement must not advance"); return { pageId: await page.locator("[data-page-id]").getAttribute("data-page-id"), validation: "visible" };
});
await test("S2-HR-LOGIN-SUCCESS-REFRESH", async () => {
  const agreement = await field("agreement"); await agreement.check(); await confirm(); const before = (await stage2State()).auth.status; await page.reload({ waitUntil: "domcontentloaded" }); const after = (await stage2State()).auth.status; assert(before === "signed-in" && after === "signed-in", "login identity must persist through refresh"); return { before, after };
});

for (const [label, target] of [["主页","C-01"],["找工帮","C-11-01"],["消息","C-13"],["我的","C-15"]]) {
  await test(`S2-HR-NAV-${target}`, async () => { await goto("C-01"); const nav = page.locator(`[data-stage2-nav-target="${target}"]`); assert(await nav.count() === 1, `${label} nav unique`); await nav.click(); const pageId = await page.locator("[data-page-id]").getAttribute("data-page-id"); assert(pageId === target, `${label} expected ${target}, got ${pageId}`); return { label, pageId }; });
}

await test("S2-HR-SEARCH-FILTER-MUTATION", async () => {
  await goto("C-02"); await clickControl("C-02-CTL-04"); const keyword = await field("keyword"); await keyword.fill("奶油厨房"); const budget = await field("budget"); await budget.selectOption({ label: "10万元以上" }); await confirm(); const state = await stage2State(); assert(state.search.keyword === "奶油厨房" && state.search.resultCount === 6, "search result set must mutate"); return { keyword: state.search.keyword, resultCount: state.search.resultCount };
});

await test("S2-HR-PROFILE-INVALID-PRESERVES", async () => {
  await goto("C-21-01", "complete"); await clickControl("C-21-01-CTL-04"); const nickname = await field("nickname"); await nickname.fill(""); await confirm(); assert(await visibleText("请完整填写必填信息"), "blank nickname must not save"); return { validation: "visible" };
});
await test("S2-HR-PROFILE-SAVE-REFRESH", async () => {
  const nickname = await field("nickname"); await nickname.fill("顾念安·成都"); await confirm(); await page.reload({ waitUntil: "domcontentloaded" }); const state = await stage2State(); assert(state.profile.nickname === "顾念安·成都", "profile must persist"); return { nickname: state.profile.nickname };
});

await test("S2-HR-ADDRESS-INVALID", async () => {
  await goto("C-21-02", "empty"); await clickControl("C-21-02-CTL-05"); const contact = await field("contact"); const address = await field("address"); await contact.fill(""); await address.fill(""); await confirm(); assert(await visibleText("请完整填写必填信息"), "blank address must not advance"); return { validation: "visible" };
});
await test("S2-HR-ADDRESS-IDEMPOTENT", async () => {
  const contact = await field("contact"); const address = await field("address"); await contact.fill("顾女士"); await address.fill("成都市锦江区锦江逸家 2 栋 1602"); const before = (await stage2State()).addresses.length; await confirm(); const afterFirst = (await stage2State()).addresses.length; await clickControl("C-21-02-CTL-05"); await confirm(); const afterSecond = (await stage2State()).addresses.length; assert(afterFirst === before + 1 && afterSecond === afterFirst, "duplicate address must be blocked"); return { before, afterFirst, afterSecond };
});

await test("S2-HR-MESSAGE-CONTACT-ALLOWED-IDEMPOTENT", async () => {
  await goto("C-14", "worker-normal"); await clickControl("C-14-CTL-13"); const message = await field("message"); await message.fill("电话 13888662621，微信 cd-home-2026"); await confirm(); const first = (await stage2State()).conversations["CONV-CD-001"].messages.length; await clickControl("C-14-CTL-13"); const secondMessage = await field("message"); await secondMessage.fill("电话 13888662621，微信 cd-home-2026"); await confirm(); const second = (await stage2State()).conversations["CONV-CD-001"].messages.length; assert(first === 1 && second === 1, "contact message allowed once and duplicate blocked"); return { first, second, contactAllowed: true };
});

await test("S2-HR-REFUND-BEFORE-SHIP-IDEMPOTENT", async () => {
  await goto("C-16-02", "await-first-payment"); await clickControl("C-16-02-CTL-11"); await confirm(); const first = Object.keys((await stage2State()).refunds).length; await clickControl("C-16-02-CTL-11"); await confirm(); const second = Object.keys((await stage2State()).refunds).length; assert(first === 1 && second === 1, "refund request must be idempotent"); return { first, second, status: (await stage2State()).refunds["REF-CD-260802-01"].status };
});
await test("S2-HR-REFUND-AFTER-SHIP-ROUTES-SUPPORT", async () => {
  await goto("C-16-02", "partial-shipped"); await clickControl("C-16-02-CTL-12"); const pageId = await page.locator("[data-page-id]").getAttribute("data-page-id"); assert(pageId === "C-14", "after-shipment refund must route to support conversation"); return { pageId, directRefundButton: 0 };
});

await test("S2-HR-WITHDRAWAL-MINIMUM", async () => {
  await goto("C-20-05", "withdrawable"); await clickControl("C-20-05-CTL-08"); const amount = await field("withdrawal"); await amount.fill("50"); await confirm(); const state = await stage2State(); assert(state.promotion.withdrawals.length === 0, "below minimum must not create withdrawal"); return { withdrawals: 0, availableCents: state.promotion.wallet.availableCents };
});
await test("S2-HR-WITHDRAWAL-IDEMPOTENT", async () => {
  await clickControl("C-20-05-CTL-08"); const amount = await field("withdrawal"); await amount.fill("100"); const before = (await stage2State()).promotion.wallet.availableCents; await confirm(); await clickControl("C-20-05-CTL-08"); const again = await field("withdrawal"); await again.fill("100"); await confirm(); const state = await stage2State(); assert(state.promotion.withdrawals.length === 1 && state.promotion.wallet.availableCents === before - 10000, "duplicate withdrawal must not double-freeze"); return { withdrawals: state.promotion.withdrawals.length, availableCents: state.promotion.wallet.availableCents };
});

await test("S2-HR-AFTERSALE-CREATE-IDEMPOTENT", async () => {
  await goto("C-19-01", "product-quality"); await clickControl("C-19-01-CTL-13"); let state = await stage2State(); assert(Object.keys(state.afterSales).length === 1, "after-sale case must be created before route"); await goto("C-19-01", "product-quality"); await clickControl("C-19-01-CTL-13"); state = await stage2State(); assert(Object.keys(state.afterSales).length === 1, "duplicate after-sale must be blocked"); return { count: 1, status: state.afterSales["AS-CD-260802-01"].status };
});

await test("S2-HR-BROWSER-BACK-FORWARD", async () => {
  await goto("C-01"); await clickControl("C-01-CTL-03"); await page.goBack(); let pageId = await page.locator("[data-page-id]").getAttribute("data-page-id"); assert(pageId === "C-01", "back must return home"); await page.goForward(); pageId = await page.locator("[data-page-id]").getAttribute("data-page-id"); assert(pageId === "C-02", "forward must restore search"); return { pageId };
});

const report = { schemaVersion: "1.0", stage: "interaction-stage-2-customer-high-risk", generatedAt: new Date().toISOString(), passed: results.filter((r) => r.status === "pass").length, failed: results.filter((r) => r.status === "fail").length, results };
fs.writeFileSync(output, `${JSON.stringify(report, null, 2)}\n`, "utf8");
console.log(JSON.stringify({ passed: report.passed, failed: report.failed }, null, 2));
await browser.close();
if (report.failed) process.exitCode = 1;
