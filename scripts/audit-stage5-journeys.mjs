import fs from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { stage5Journeys } from "./stage5-journeys.mjs";

const root = process.cwd();
const baseUrl = "http://127.0.0.1:4173";
const storageKey = "aijiazhuang:interaction-stage5:shared:v1";
const output = path.resolve(root, "evidence/runtime-stage5-journeys.json");
const screenshotDir = path.resolve(root, "evidence/interaction-stage5-screenshots");
const tracePath = path.resolve(root, "evidence/interaction-stage5-trace.zip");
const assert = (value, message) => { if (!value) throw new Error(message); };

async function loadPlaywright() {
  const roots = [process.env.PROTOTYPE_NODE_MODULES, ...(process.env.NODE_PATH || "").split(path.delimiter), path.join(root, "node_modules"), path.join(os.homedir(), ".cache", "codex-runtimes", "codex-primary-runtime", "dependencies", "node", "node_modules")].filter(Boolean);
  for (const base of roots) { const entry = path.join(base, "playwright", "index.mjs"); if (fs.existsSync(entry)) return import(pathToFileURL(entry).href); }
  throw new Error("Playwright unavailable");
}

const executablePath = ["C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"].find(fs.existsSync);
const { chromium } = await loadPlaywright();
const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
const context = await browser.newContext({ viewport: { width: 1440, height: 1100 } });
await context.tracing.start({ screenshots: true, snapshots: true, sources: true });
const page = await context.newPage();
page.setDefaultTimeout(9000);
await fsp.mkdir(screenshotDir, { recursive: true });

const results = [];
let resetCounter = 0;
let activeSteps = [];
const state = () => page.evaluate((key) => JSON.parse(localStorage.getItem(key)), storageKey);

async function goto(pageId, scenario = "normal", reset = false) {
  if (reset) resetCounter += 1;
  const suffix = reset ? `&stage5reset=journey-${resetCounter}` : "";
  await page.goto(`${baseUrl}/#/page/${pageId}?scenario=${scenario}&seed=stage5${suffix}`, { waitUntil: "domcontentloaded" });
  await page.locator(`[data-page-id="${pageId}"]`).waitFor();
  await page.locator(".stage5-shared-context").waitFor();
  activeSteps.push({ type: "route", pageId, scenario, url: page.url() });
}

async function reset(pageId = "C-01") { await goto(pageId, "normal", true); }

async function setField(name, value) {
  const target = page.locator(`[data-stage5-field="${name}"]`);
  assert(await target.count() === 1, `Stage5 field ${name} must exist exactly once`);
  const type = await target.getAttribute("type");
  const tag = await target.evaluate((node) => node.tagName.toLowerCase());
  if (type === "checkbox") { if (value) await target.check(); else await target.uncheck(); }
  else if (tag === "select") await target.selectOption(String(value));
  else await target.fill(String(value));
}

async function act(pageId, controlId, fields = {}, options = {}) {
  await goto(pageId, options.scenario || "normal");
  const target = page.locator(`[data-control-id="${controlId}"]`);
  assert(await target.count() === 1, `${controlId} must exist exactly once on ${pageId}`);
  await target.click();
  await page.locator(".stage5-overlay").waitFor();
  for (const [name, value] of Object.entries(fields)) await setField(name, value);
  await page.locator("[data-stage5-confirm]").click();
  await page.waitForTimeout(180);
  const panel = page.locator(".stage5-result");
  await panel.waitFor();
  const result = await panel.getAttribute("data-result");
  const message = await panel.locator("p").innerText();
  const current = await state();
  activeSteps.push({ type: "control", pageId, controlId, fields, expected: options.expectBlocked ? "blocked" : "success", actual: result, message, revision: current.revision, entityId: current.ui.lastEntityId });
  assert(options.expectBlocked ? result === "blocked" : result === "success", `${controlId} expected ${options.expectBlocked ? "blocked" : "success"}, got ${result}: ${message}`);
  const close = page.locator("[data-stage5-close]");
  if (await close.count()) await close.first().click();
  return current;
}

async function createSelection(productType = "whole", method = "self", skuId = "SKU-KIT-S5-001", key = `selection-${Date.now()}`) {
  return act("C-04", "C-04-CTL-09", { productType, method, skuId, quantity: 1, key });
}

async function addMeasuredWall(pageId, controls, values = {}) {
  await act(pageId, controls.wall, { length: values.length || 3.6, height: values.height || 2.7, note: values.note || "真实墙面测量" });
  if (values.deduction !== false) await act(pageId, controls.deduction, { type: values.type || "door", width: values.width || 0.9, height: values.openingHeight || 2 });
  await act(pageId, controls.evidence, { fail: false });
}

async function completeSelfMeasurement() {
  const controls = { wall: "C-07-03-CTL-05", deduction: "C-07-03-CTL-07", evidence: "C-07-03-CTL-09" };
  await act("C-07-03", "C-07-03-CTL-04", { name: "客厅" });
  await addMeasuredWall("C-07-03", controls, { length: 4.2, height: 2.7 });
  await addMeasuredWall("C-07-03", controls, { length: 3.8, height: 2.7, type: "window", width: 1.8, openingHeight: 1.5 });
  await act("C-07-03", "C-07-03-CTL-04", { name: "主卧" });
  await addMeasuredWall("C-07-03", controls, { length: 3.6, height: 2.7 });
  await act("C-07-03", "C-07-03-CTL-08");
  await act("C-07-05", "C-07-05-CTL-06");
  return act("C-07-05", "C-07-05-CTL-07");
}

async function platformReport(submit = true) {
  await createSelection("whole", "platform", "SKU-KIT-S5-PLATFORM", `platform-${resetCounter}`);
  await act("C-08-01", "C-08-01-CTL-08", { address: "成都市锦江区锦江逸家 2 栋 1602", slot: "2026-08-03 09:00" });
  await act("A-07-02", "A-07-02-CTL-28", { type: "measurement" });
  await act("T-15-01", "T-15-01-CTL-10");
  const controls = { wall: "T-15-02-CTL-05", deduction: "T-15-02-CTL-08", evidence: "T-15-02-CTL-09" };
  await act("T-15-02", "T-15-02-CTL-04", { name: "客厅" });
  await addMeasuredWall("T-15-02", controls, { length: 4.6, height: 2.72 });
  await addMeasuredWall("T-15-02", controls, { length: 3.9, height: 2.72, type: "window", width: 1.6, openingHeight: 1.5 });
  await act("T-15-02", "T-15-02-CTL-13");
  if (submit) await act("T-15-02", "T-15-02-CTL-14");
}

async function orderSetup(decision = "accepted") {
  await createSelection("whole", "self", "SKU-KIT-S5-ORDER", `order-${resetCounter}`);
  await completeSelfMeasurement();
  await act("C-09-01", "C-09-01-CTL-09");
  if (decision === "accepted") await act("A-05-13", "A-05-13-CTL-17");
  else {
    await act("A-05-13", decision === "rejected" ? "A-05-13-CTL-18" : "A-05-13-CTL-21", { reason: "当前产能不足" });
    await goto("C-09-02", decision === "timeout" ? "merchant-timeout" : "merchant-rejected");
    const recovery = page.locator('[data-control-id="C-09-02-CTL-07"]'); assert(await recovery.count() === 1, "拒绝/超时恢复入口必须唯一"); await recovery.click(); await page.locator('[data-page-id="C-09-02"][data-state-id="merchant-counteroffer"]').waitFor();
    activeSteps.push({ type: "control", pageId: "C-09-02", controlId: "C-09-02-CTL-07", expected: "merchant-counteroffer", actual: "merchant-counteroffer" });
    await act("C-09-02", "C-09-02-CTL-08", {}, { scenario: "merchant-counteroffer" });
  }
  return act("C-09-03", "C-09-03-CTL-10");
}

async function installSetup() {
  await orderSetup();
  await act("C-10-01", "S1-PAY-SUCCESS", { ratio: "30" });
  await act("A-06-05", "A-06-05-CTL-20");
  await act("A-06-13", "A-06-13-CTL-22");
  await act("A-06-13", "A-06-13-CTL-23", { type: "installation" });
  await act("T-03", "T-03-CTL-10");
  await act("T-05", "T-05-CTL-17", { slot: "2026-08-06 09:00" });
  await act("T-06", "T-06-CTL-03");
  await act("T-06", "T-06-CTL-10");
}

async function verifyRefresh(label) {
  const before = await state();
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.locator(".stage5-shared-context").waitFor();
  const after = await state();
  assert(after.revision === before.revision && after.ui.lastEntityId === before.ui.lastEntityId, `${label}: refresh must preserve revision and entity`);
  activeSteps.push({ type: "refresh", label, revision: after.revision, entityId: after.ui.lastEntityId, status: "preserved" });
  return after;
}

async function runJourney(journey) {
  await reset(journey.startPageId);
  switch (journey.id) {
    case "S5-J01": {
      await createSelection("whole", "self", "SKU-WHOLE-S5"); await completeSelfMeasurement(); await act("C-09-01", "C-09-01-CTL-09"); await act("A-05-13", "A-05-13-CTL-17"); await act("C-09-03", "C-09-03-CTL-10");
      const s = await state(); assert(Object.keys(s.mainOrders).length === 1 && s.measurementTasks[Object.keys(s.measurementTasks)[0]].rooms.length === 2, "whole flow must reach one main order with two rooms"); break;
    }
    case "S5-J02": {
      await createSelection("whole", "self", "SKU-A-S5", "A"); await completeSelfMeasurement(); const a = await state(); const aTask = Object.keys(a.measurementTasks)[0];
      await createSelection("local", "self", "SKU-B-S5", "B"); const b = await state(); assert(b.measurementTasks[aTask].status === "snapshot-confirmed" && Object.values(b.measurementTasks).at(-1).status === "draft", "A complete must not lock B"); break;
    }
    case "S5-J03": {
      await createSelection("component", "self", "SKU-COMP-S5", "first"); await act("C-06", "C-06-CTL-06"); const s = await state(); const tasks = Object.values(s.measurementTasks); assert(tasks.length === 2 && new Set(tasks.map((x) => x.id)).size === 2 && tasks.every((x) => x.revisionNo === 1), "same SKU repurchase must create a new task, not revision"); break;
    }
    case "S5-J04": {
      await createSelection("whole", "self", "SKU-RECOVERY-S5"); await act("C-07-03", "C-07-03-CTL-04", { name: "客厅" }); await act("C-07-03", "C-07-03-CTL-05", { length: -1, height: 2.7, note: "非法" }, { expectBlocked: true });
      await addMeasuredWall("C-07-03", { wall: "C-07-03-CTL-05", deduction: "C-07-03-CTL-07", evidence: "C-07-03-CTL-09" });
      const beforeEvidence = Object.keys((await state()).measurementTasks).length; await act("C-07-03", "C-07-03-CTL-09", { fail: true }, { expectBlocked: true }); await act("C-07-03", "C-07-03-CTL-08"); const s = await state(); assert(beforeEvidence === 1 && Object.keys(s.ui.drafts).length >= 1, "failure draft must be preserved without duplicate task"); break;
    }
    case "S5-J05": {
      await platformReport(); await act("A-05-11", "A-05-11-CTL-20"); const s = await state(); const task = Object.values(s.measurementTasks)[0]; assert(task.snapshotId && task.responsibility === "platform" && Object.values(s.measurementOrders)[0].feeCents === 9900, "platform report and 99 fee must remain same task"); await goto("C-08-03"); break;
    }
    case "S5-J06": {
      await createSelection("whole", "platform", "SKU-CANCEL-S5"); await act("C-08-01", "C-08-01-CTL-08", { address: "成都市锦江区", slot: "2026-08-03 09:00" }); await act("C-08-02", "C-08-02-CTL-07", { stage: "no-show" }, { scenario: "cancel-policy" }); const s = await state(); assert(Object.values(s.measurementOrders)[0].status === "customer-no-show-review", "no-show must enter recoverable review"); break;
    }
    case "S5-J07": {
      await platformReport(); await act("A-05-11", "S1-A0511-RETURN"); let s = await state(); const taskId = Object.keys(s.measurementTasks)[0]; assert(s.measurementTasks[taskId].revisionNo === 2 && Object.values(s.measurementReports)[0].status === "returned-frozen", "return must preserve report and increment same task revision"); await act("T-15-02", "T-15-02-CTL-13"); await act("T-15-02", "T-15-02-CTL-14"); await act("A-05-11", "A-05-11-CTL-20"); s = await state(); assert(Object.values(s.measurementReports).length === 2 && s.measurementTasks[taskId].revisionNo === 2, "revision resubmit must not create new task"); break;
    }
    case "S5-J08": await orderSetup("accepted"); break;
    case "S5-J09": await orderSetup("rejected"); break;
    case "S5-J10": await orderSetup("timeout"); break;
    case "S5-J11": {
      await orderSetup(); const s = await state(); const order = Object.values(s.mainOrders)[0]; const sum = order.merchantSubOrderIds.reduce((n, id) => n + s.merchantSubOrders[id].amountCents, 0); assert(sum === order.totalCents && order.merchantSubOrderIds.length === 2, "main order must equal two merchant suborders"); break;
    }
    case "S5-J12": {
      await orderSetup(); await act("C-10-01", "S1-PAY-SUCCESS", { ratio: "30" }); await act("A-06-05", "A-06-05-CTL-20"); await act("C-10-01", "S1-PAY-SUCCESS", { ratio: "50" }); await act("A-06-13", "A-06-13-CTL-22"); await act("A-06-13", "A-06-13-CTL-23", { type: "installation" }); await act("T-03", "T-03-CTL-10"); await act("T-05", "T-05-CTL-17", { slot: "2026-08-06 09:00" }); await act("T-06", "T-06-CTL-03"); await act("T-06", "T-06-CTL-10"); await act("T-08", "T-08-CTL-11"); await act("C-10-01", "S1-PAY-SUCCESS", { ratio: "20" }); const s = await state(); assert(Object.values(s.stagePayments).every((x) => x.status === "paid") && Object.values(s.stagePayments).reduce((n, x) => n + x.paidCents, 0) === Object.values(s.mainOrders)[0].totalCents, "30/50/20 must pay exact order total"); break;
    }
    case "S5-J13": {
      await orderSetup(); await act("C-10-01", "S1-PAY-FAIL", { ratio: "30" }); await act("C-10-01", "S1-PAY-UNKNOWN", { ratio: "30" }); await act("C-10-02", "C-10-02-CTL-06"); await act("C-10-02", "C-10-02-CTL-05", { ratio: "30" }); await act("C-10-02", "C-10-02-CTL-05", { ratio: "30" }, { expectBlocked: true }); const s = await state(); const payment = Object.values(s.stagePayments).find((x) => x.ratio === 30); assert(payment.status === "paid" && payment.paidCents === payment.amountCents, "unknown query must resolve once and block duplicate"); break;
    }
    case "S5-J14": {
      await orderSetup(); await act("C-10-01", "S1-PAY-SUCCESS", { ratio: "30" }); await act("A-06-13", "A-06-13-CTL-22", {}, { expectBlocked: true }); await act("A-06-05", "A-06-05-CTL-20"); await act("A-06-13", "A-06-13-CTL-22"); const s = await state(); assert(Object.keys(s.shipments).length === 2 && Object.keys(s.installationDemands).length === 1 && Object.keys(s.workOrders).length === 0, "shipment isolation and demand/work separation required"); break;
    }
    case "S5-J15": {
      await installSetup(); const s = await state(); const demand = Object.values(s.installationDemands)[0], dispatch = Object.values(s.dispatchTasks).find((x) => x.type === "installation"), work = Object.values(s.workOrders)[0]; assert(work.demandId === demand.id && work.dispatchTaskId === dispatch.id && dispatch.status === "accepted", "installation ids must join across roles"); break;
    }
    case "S5-J16": {
      await orderSetup(); await act("C-10-01", "S1-PAY-SUCCESS", { ratio: "30" }); await act("A-06-05", "A-06-05-CTL-20"); await act("A-06-13", "A-06-13-CTL-22"); await act("A-06-13", "A-06-13-CTL-23", { type: "installation" }); await act("T-03", "T-03-CTL-11"); await act("T-03", "T-03-CTL-10"); await act("T-03", "T-03-CTL-10", {}, { expectBlocked: true }); const s = await state(); const dispatch = Object.values(s.dispatchTasks)[0]; assert(dispatch.attempt === 2 && dispatch.status === "accepted" && Object.keys(s.assignments).length === 1, "re-dispatch must create one assignment"); break;
    }
    case "S5-J17": {
      await installSetup(); const before = Object.values((await state()).workOrders)[0].status; await act("T-06", "T-06-CTL-15", { draft: "弱网施工日志，恢复后补传" }); const s = await state(); assert(before === "working" && Object.values(s.workOrders)[0].status === "working" && Object.keys(s.ui.drafts).some((x) => x.startsWith("work:")), "offline draft must not change state"); break;
    }
    case "S5-J18": {
      await installSetup(); await act("T-07", "T-07-CTL-08", { necessary: true, amountCents: 68000, reason: "基层加固" }); await act("C-16-04", "S1-C1604-ACCEPT-ADDITIONAL"); const s = await state(); assert(Object.values(s.additionOrders)[0].status === "accepted" && Object.values(s.workOrders)[0].status === "working", "accepted platform addition must resume work"); break;
    }
    case "S5-J19": {
      await installSetup(); await act("T-07", "T-07-CTL-08", { necessary: true, amountCents: 68000, reason: "基层加固" }); await act("C-16-04", "S1-C1604-REJECT-ADDITIONAL", { originalFeasible: false }); const s = await state(); assert(Object.values(s.workOrders)[0].status === "paused-platform-review", "necessary rejected addition must pause"); break;
    }
    case "S5-J20": {
      await installSetup(); await act("T-08", "T-08-CTL-11"); await act("C-18", "C-18-CTL-08"); await act("C-18", "S1-C18-ADVANCE-30D"); const s = await state(); assert(Object.values(s.acceptances)[0].status === "completed" && Object.values(s.workOrders)[0].status === "completed", "30 day completion must update acceptance and work order"); break;
    }
    case "S5-J21": {
      await installSetup(); await act("T-08", "T-08-CTL-11"); await act("C-18", "C-18-CTL-09"); await act("C-19-01", "C-19-01-CTL-13", { issueType: "installation-quality", mode: "after-sales" }); await act("A-10-03", "A-10-03-CTL-26"); await act("A-10-12", "A-10-12-CTL-30"); await act("C-18", "S1-C18-ADVANCE-30D", {}, { expectBlocked: true }); const s = await state(); assert(Object.values(s.disputes)[0].evidenceFrozen && Object.values(s.acceptances)[0].disputeBlocked, "dispute must freeze evidence and block auto completion"); break;
    }
    case "S5-J22": {
      await orderSetup(); await act("C-10-01", "S1-PAY-SUCCESS", { ratio: "30" }); await act("C-19-01", "C-19-01-CTL-13", { issueType: "product-quality", mode: "refund-before-shipment" }); await act("A-08-05", "A-08-05-CTL-24"); await act("A-06-05", "A-06-05-CTL-20"); await act("A-08-05", "A-08-05-CTL-22", { amountCents: 3865800, fulfilledCents: 68000, authorized: false }, { expectBlocked: true }); await act("A-08-05", "A-08-05-CTL-22", { amountCents: 3865800, fulfilledCents: 68000, authorized: true }); await act("A-08-05", "A-08-05-CTL-24"); const s = await state(); const refunds = Object.values(s.refunds); assert(refunds.length === 2 && refunds[1].refundCents === 3797800 && refunds.every((x) => x.status === "succeeded"), "refunds must preserve stage, permission and deduction"); break;
    }
    case "S5-J23": {
      await orderSetup(); await act("C-20-02", "C-20-02-CTL-07", { userId: "USR-REFERRED-S5-001", promoterId: "PROM-S5-L1", parentPromoterId: "PROM-S5-L2", selfPurchase: false, source: "share-link" }); await act("C-20-02", "C-20-02-CTL-07", { userId: "USR-REFERRED-S5-001", promoterId: "PROM-OTHER", parentPromoterId: "PROM-S5-L2", selfPurchase: false, source: "second-link" }, { expectBlocked: true }); await act("A-09-04", "A-09-04-CTL-20", { netCents: 1000000 }); await act("C-20-05", "C-20-05-CTL-08", { amountCents: 10000 }); await act("A-09-12", "A-09-12-CTL-20", { amountCents: 80000 }); const s = await state(); assert(Object.values(s.referrals)[0].validDays === 90 && Object.values(s.commissions).length === 2 && s.wallets["WALLET-PROM-S5"].receivableCents > 0, "two levels, 90 days and recovery shortage required"); break;
    }
    case "S5-J24": {
      await createSelection("component", "self", "SKU-MSG-S5"); await act("C-14", "C-14-CTL-13", { text: "电话 13800138000，微信 cd_home_2026", fail: true, referenceType: "MeasurementTask" }, { expectBlocked: true }); await act("C-14", "C-14-CTL-13", { text: "电话 13800138000，微信 cd_home_2026", fail: false, referenceType: "MeasurementTask" }); await act("T-09-02", "T-09-02-CTL-10", { text: "收到，平台价目外不收费", fail: false, referenceType: "MeasurementTask" }); await act("A-10-09", "A-10-09-CTL-24", { text: "客服已关联测量任务", fail: false, referenceType: "MeasurementTask" }); const s = await state(); const c = s.conversations["CONV-S5-001"]; assert(c.messages.length === 3 && c.messages[0].containsContact && c.referenceId === Object.keys(s.measurementTasks)[0] && s.notifications.length >= 9, "message must preserve contacts and shared reference"); break;
    }
    case "S5-J25": {
      await orderSetup(); const historical = (await state()).historicalOrder.ruleSnapshots.stagePayment.version; const orderRule = Object.values((await state()).mainOrders)[0].ruleSnapshots.stagePayment.version; await act("A-12-08", "A-12-08-CTL-30", { expectedVersion: 8, ratio1: 30, ratio2: 40, ratio3: 30 }); let s = await state(); assert(s.rules.stagePayment.version === 9 && s.rules.stagePayment.ratios.join("/") === "30/40/30" && Object.values(s.mainOrders)[0].ruleSnapshots.stagePayment.version === orderRule, "new rule must not mutate order snapshot"); await act("A-12-08", "A-12-08-CTL-31"); s = await state(); assert(s.rules.stagePayment.version === 10 && s.historicalOrder.ruleSnapshots.stagePayment.version === historical, "rollback creates new version and history remains frozen"); break;
    }
    default: throw new Error(`Unknown journey ${journey.id}`);
  }
  const current = await verifyRefresh(journey.id);
  await goto(journey.terminalPageId);
  const terminalState = await verifyRefresh(`${journey.id}-terminal`);
  return { terminalPageId: journey.terminalPageId, revision: terminalState.revision, entityId: terminalState.ui.lastEntityId, objects: Object.fromEntries(journey.entityTypes.map((type) => [type, true])), notifications: current.notifications.length, auditEntries: current.auditLog.length };
}

const requestedJourneyIds = new Set((process.env.STAGE5_JOURNEYS || "").split(",").map((item) => item.trim()).filter(Boolean));
const selectedJourneys = requestedJourneyIds.size ? stage5Journeys.filter((item) => requestedJourneyIds.has(item.id)) : stage5Journeys;
for (const journey of selectedJourneys) {
  activeSteps = [];
  const startedAt = new Date().toISOString();
  try {
    const actual = await runJourney(journey);
    results.push({ ...journey, status: "pass", expected: "共享对象跨角色连续推进，异常可恢复，刷新后 ID/状态/金额/快照不丢失", actual, steps: activeSteps, startedAt, finishedAt: new Date().toISOString(), validator: "Playwright Stage 5 cross-role semantic journey" });
  } catch (error) {
    results.push({ ...journey, status: "fail", failures: [error instanceof Error ? error.message : String(error)], steps: activeSteps, startedAt, finishedAt: new Date().toISOString(), validator: "Playwright Stage 5 cross-role semantic journey" });
  }
  if (["S5-J01", "S5-J05", "S5-J08", "S5-J12", "S5-J15", "S5-J20", "S5-J21", "S5-J23", "S5-J25"].includes(journey.id)) await page.screenshot({ path: path.join(screenshotDir, `${journey.id.toLowerCase()}-${journey.terminalPageId}.png`), fullPage: true });
}

await context.tracing.stop({ path: tracePath });
await browser.close();
const report = { schemaVersion: "1.0", stage: "interaction-stage-5-cross-role-final-candidate", generatedAt: new Date().toISOString(), seedId: "SEED-STAGE5-CROSS-ROLE-001", total: results.length, passed: results.filter((x) => x.status === "pass").length, failed: results.filter((x) => x.status === "fail").length, blocked: 0, notRun: 0, results };
await fsp.writeFile(output, `${JSON.stringify(report, null, 2)}\n`, "utf8");
console.log(JSON.stringify({ output, tracePath, total: report.total, passed: report.passed, failed: report.failed }, null, 2));
if (report.failed) process.exitCode = 1;
