import { buildManifest, controlAnnotations, pageDefinitions, architectureTree } from "../src/data.js";

const manifest = buildManifest();
const failures = [];
const workerModules = {
  "T-M01": ["T-01-01", "T-01-02", "T-01-03"],
  "T-M02": ["T-02", "T-03", "T-04"],
  "T-M03": ["T-05", "T-06", "T-07", "T-08"],
  "T-M04": ["T-09-01", "T-09-02"],
  "T-M05": ["T-10", "T-11", "T-12", "T-13", "T-14"]
};
const workerIds = Object.values(workerModules).flat();
const pageAnnotationKeys = ["objective", "entry", "exits", "role", "objects", "regions", "rules", "responsive", "scenarios"];
const controlKeys = ["purpose", "userAction", "expectedResult", "validation", "dataObject", "futureInterface", "sideEffects", "recovery", "currentStatus"];

const fail = (message) => failures.push(message);
const pageText = (...ids) => ids.map((id) => JSON.stringify(pageDefinitions[id] || {})).join("\n");
const expectText = (label, ids, terms) => {
  const text = pageText(...ids);
  for (const term of terms) if (!text.includes(term)) fail(`${label}: missing business term “${term}”`);
};

// Locked inventory and delivery honesty.
const customers = manifest.pages.filter((page) => page.platformId === "customer");
const workers = manifest.pages.filter((page) => page.platformId === "worker");
const workerScenarios = manifest.scenarios.filter((item) => workerIds.includes(item.pageId));
const workerControls = manifest.controls.filter((item) => workerIds.includes(item.pageId));
if (manifest.pages.length < 141) fail(`project page total regressed below 141, got ${manifest.pages.length}`);
if (manifest.pages.filter((page) => page.uiStatus === "ui-complete").length < 58) fail("ui-complete total regressed below 58");
if (manifest.scenarios.length < 284) fail(`scenario total regressed below 284, got ${manifest.scenarios.length}`);
if (manifest.controls.length < 704) fail(`control total regressed below 704, got ${manifest.controls.length}`);
if (manifest.runtimeTests.length < 704) fail(`runtime test total regressed below 704, got ${manifest.runtimeTests.length}`);
if (manifest.pages.some((page) => page.status === "implemented" || page.interactionStatus !== "interaction-pending")) fail("implemented interaction claim detected");
if (manifest.controls.some((control) => control.currentStatus !== "interaction-pending")) fail("non-pending product control detected");
if (manifest.runtimeTests.some((test) => test.status !== "not-run")) fail("formal product interaction test was marked as run");
if (customers.length !== 41 || customers.some((page) => page.uiStatus !== "ui-complete")) fail("C-stage 41-page baseline regressed");
if (manifest.scenarios.filter((item) => item.platformId === "customer").length !== 184) fail("C-stage 184-scenario baseline regressed");
if (manifest.controls.filter((item) => item.pageId.startsWith("C-")).length !== 451) fail("C-stage 451-control baseline regressed");
if (workers.length !== 17 || workers.some((page) => page.uiStatus !== "ui-complete")) fail("worker tree must contain 17 ui-complete pages");
if (workerScenarios.length !== 100) fail(`worker scenario total expected 100, got ${workerScenarios.length}`);
if (workerControls.length !== 253) fail(`worker control total expected 253, got ${workerControls.length}`);

// Persistent tree, route ownership and migrations.
const workerTree = architectureTree.find((platform) => platform.id === "worker");
if (!workerTree || workerTree.modules.length !== 5) fail("worker tree must contain 5 modules");
for (const [moduleId, expectedIds] of Object.entries(workerModules)) {
  const module = workerTree?.modules.find((item) => item.id === moduleId);
  const actualIds = module?.pages.map((page) => page.id) || [];
  if (JSON.stringify(actualIds) !== JSON.stringify(expectedIds)) fail(`${moduleId}: persistent page order/ownership mismatch`);
}
for (const legacyId of ["T-01", "T-09"]) {
  if (manifest.pages.some((page) => page.id === legacyId)) fail(`${legacyId}: legacy coarse node remains in tree`);
  if (!manifest.idMigrations.some((migration) => migration.legacyId === legacyId)) fail(`${legacyId}: migration missing`);
}
if (!manifest.idMigrations.some((migration) => migration.legacyId === "T-01" && migration.aliasTarget === "T-01-01")) fail("T-01 alias target mismatch");
if (!manifest.idMigrations.some((migration) => migration.legacyId === "T-09" && migration.aliasTarget === "T-09-01")) fail("T-09 alias target mismatch");

const allPageIds = new Set(manifest.pages.map((page) => page.id));
const allScenarioIds = new Set(manifest.scenarios.map((scenario) => scenario.id));
const allControlIds = new Set(manifest.controls.map((control) => control.id));
if (allPageIds.size !== manifest.pages.length) fail("duplicate page ID detected");
if (allScenarioIds.size !== manifest.scenarios.length) fail("duplicate scenario ID detected");
if (allControlIds.size !== manifest.controls.length) fail("duplicate control ID detected");

for (const id of workerIds) {
  const page = manifest.pages.find((item) => item.id === id);
  const definition = pageDefinitions[id];
  if (!page?.route || page.route.includes("placeholder")) fail(`${id}: missing/placeholder route`);
  if (!definition) fail(`${id}: missing page definition`);
  for (const key of pageAnnotationKeys) if (!definition?.[key] || !definition[key].length) fail(`${id}: page annotation missing ${key}`);
  if ((definition?.scenarios || []).length < 2) fail(`${id}: decision scenarios missing`);
  if ((page?.scenarioIds || []).length !== definition?.scenarios.length) fail(`${id}: scenario manifest mismatch`);
  if (!(controlAnnotations[id] || []).length) fail(`${id}: material-control annotation missing`);
  if ((page?.controlIds || []).length !== controlAnnotations[id].length) fail(`${id}: control manifest mismatch`);
  for (const control of controlAnnotations[id] || []) {
    if (control.pageId !== id) fail(`${control.id}: wrong page ownership`);
    for (const key of controlKeys) if (!control[key] || !control[key].length) fail(`${control.id}: contract missing ${key}`);
    if (control.currentStatus !== "interaction-pending") fail(`${control.id}: must remain interaction-pending`);
  }
}

// Cross-role contract gates. These are semantic evidence, not interaction implementation claims.
expectText("directed dispatch", ["C-11-01", "C-11-03", "T-02", "T-03"], ["平台", "派单", "不", "抢单"]);
expectText("public-location privacy", ["C-11-01", "T-12", "T-13"], ["1公里", "模糊", "手机号", "微信", "精确"]);
expectText("service-order creation", ["T-05"], ["已送达或平台确认可安装", "预约确认", "可配置演示基线", "ServiceWorkOrder"]);
expectText("work-order item binding", ["T-05"], ["MerchantSubOrder", "OrderItem", "MeasurementSnapshot"]);
expectText("platform pricing", ["T-03", "T-05", "T-07", "T-11"], ["平台", "统一定价", "8%", "可配置", "线下加价"]);
expectText("contact-safe chat", ["C-14", "T-09-02"], ["手机号", "微信号", "非强制", "草稿", "幂等"]);
expectText("completion and settlement", ["T-08", "T-11", "C-18", "C-19-02"], ["30天", "整改", "争议", "暂停", "验收"]);
expectText("rejected additional work", ["T-07"], ["原方案确实可履约", "暂停", "替代方案", "平台介入"]);
expectText("four-party responsibility", ["T-05", "T-08", "C-18", "C-19-01"], ["商品质量", "平台量房", "用户自测", "安装质量"]);
expectText("rating governance", ["T-12", "T-14"], ["公开", "手机号", "用户评价不可由师傅编辑", "申诉"]);
expectText("worker income ledger", ["T-11", "C-20-05"], ["工单", "平台服务费", "售后", "推广"]);

// Old IDs may exist only as declared migration/alias metadata, never as active exits or control targets.
for (const id of workerIds) {
  const activeContractText = JSON.stringify({
    entry: pageDefinitions[id].entry,
    exits: pageDefinitions[id].exits,
    controls: controlAnnotations[id].map(({ expectedResult, futureInterface, recovery }) => ({ expectedResult, futureInterface, recovery }))
  });
  if (/T-09(?!-)/u.test(activeContractText)) fail(`${id}: active contract still points to legacy T-09`);
  if (/T-01(?!-)/u.test(activeContractText)) fail(`${id}: active contract still points to legacy T-01`);
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log("Worker stage structural and cross-role audit passed");
console.log(`Project current: ${manifest.pages.length} pages / ${manifest.pages.filter((page) => page.uiStatus === "ui-complete").length} ui-complete / ${manifest.scenarios.length} scenarios / ${manifest.controls.length} pending controls`);
console.log("Customer: 41 pages / 184 scenarios / 451 controls");
console.log("Worker: 17 pages / 5 modules / 100 scenarios / 253 controls / not-started 0");
console.log(`Product interaction implementation: 0; formal runtime interaction tests: ${manifest.runtimeTests.length} not-run`);
