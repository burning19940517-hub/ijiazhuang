import { architectureTree, buildManifest, controlAnnotations, pageDefinitions } from "../src/data.js";
import { aui5Renderers } from "../src/aui5-pages.js";

const manifest = buildManifest();
const failures = [];
const fail = (message) => failures.push(message);
const ids = ["A-06-01","A-06-02","A-06-10","A-06-03","A-06-04","A-06-07","A-06-08","A-06-09","A-08-01","A-08-10","A-08-02","A-08-03","A-08-04","A-08-05","A-12-08"];
const expected = {
  "A-06-01":[7,20],"A-06-02":[9,28],"A-06-10":[7,20],"A-06-03":[8,24],"A-06-04":[8,24],
  "A-06-07":[7,21],"A-06-08":[8,25],"A-06-09":[7,20],"A-08-01":[8,21],"A-08-10":[9,26],
  "A-08-02":[8,24],"A-08-03":[8,23],"A-08-04":[8,22],"A-08-05":[10,28],"A-12-08":[9,31]
};
const pageKeys = ["objective","entry","exits","role","objects","regions","rules","responsive","privacy","audit","recovery","scenarios"];
const controlKeys = ["purpose","userAction","expectedResult","validation","dataObject","futureInterface","sideEffects","recovery","permission","notification","audit","privacy","crossRoleImpact","currentStatus"];

for (const id of ids) {
  const page = manifest.pages.find((item) => item.id === id);
  const definition = pageDefinitions[id];
  if (!page || page.platformId !== "admin" || page.uiStatus !== "ui-complete") fail(`${id}: ui-complete page missing`);
  if (typeof aui5Renderers[id] !== "function") fail(`${id}: renderer missing`);
  for (const key of pageKeys) if (!definition?.[key] || !definition[key].length) fail(`${id}: page annotation missing ${key}`);
  if (definition?.scenarios.length !== expected[id][0]) fail(`${id}: scenario mismatch`);
  if ((controlAnnotations[id] || []).length !== expected[id][1]) fail(`${id}: control mismatch`);
  for (const control of controlAnnotations[id] || []) {
    for (const key of controlKeys) if (!control[key] || !String(control[key]).length) fail(`${control.id}: contract missing ${key}`);
    if (control.currentStatus !== "interaction-pending") fail(`${control.id}: not interaction-pending`);
  }
}

const admins = manifest.pages.filter((page) => page.platformId === "admin");
const packageScenarios = manifest.scenarios.filter((scenario) => ids.includes(scenario.pageId));
const packageControls = manifest.controls.filter((control) => ids.includes(control.pageId));
if (manifest.pages.length < 164 || manifest.pages.filter((page) => page.uiStatus === "ui-complete").length < 121 || manifest.scenarios.length < 704 || manifest.controls.length < 1956) fail("project baseline regressed");
if (admins.length < 106 || admins.filter((page) => page.uiStatus === "ui-complete").length < 63) fail("admin baseline regressed");
if (packageScenarios.length !== 121 || packageControls.length !== 357) fail("A-UI-5 package totals mismatch");
if (manifest.runtimeTests.length !== manifest.controls.length || manifest.runtimeTests.some((test) => test.status !== "not-run")) fail("runtime tests must all remain not-run");
if (manifest.pages.some((page) => page.status === "implemented" || page.interactionStatus !== "interaction-pending")) fail("implemented claim detected");

const baselines = [
  ["customer",/^C-/,41,184,451],
  ["worker",/^T-/,17,100,253]
];
for (const [platform, matcher, pages, scenarios, controls] of baselines) {
  if (manifest.pages.filter((page) => page.platformId === platform).length !== pages || manifest.scenarios.filter((scenario) => scenario.platformId === platform).length !== scenarios || manifest.controls.filter((control) => matcher.test(control.pageId)).length !== controls) fail(`${platform} baseline regressed`);
}
const prior = {
  aui1:[["A-00-01","A-01-01","A-01-02","A-01-05","A-12-01","A-12-06"],34,97],
  aui2:[["A-02-01","A-02-02","A-02-03","A-02-04","A-02-05","A-04-01","A-04-02","A-04-03","A-04-04","A-04-05","A-04-06","A-03-01","A-03-02","A-03-09","A-03-10","A-03-11","A-03-12"],89,278],
  aui3:[["A-03-13","A-03-04","A-03-14","A-03-15","A-03-05","A-03-06","A-03-07","A-03-19","A-03-03","A-03-16","A-03-17","A-03-18"],79,237],
  aui4:[["A-05-01","A-05-02","A-05-03","A-05-04","A-05-06","A-05-07","A-05-08","A-05-09","A-05-10","A-05-11","A-05-12","A-05-13","A-12-03"],97,283]
};
for (const [name,[set,scenarios,controls]] of Object.entries(prior)) if (manifest.scenarios.filter((scenario) => set.includes(scenario.pageId)).length !== scenarios || manifest.controls.filter((control) => set.includes(control.pageId)).length !== controls) fail(`${name} baseline regressed`);

for (const [moduleId, minimum] of [["A-06",10],["A-08",10],["A-12",8]]) {
  const module = architectureTree.find((platform) => platform.id === "admin")?.modules.find((entry) => entry.id === moduleId);
  if (!module || module.pages.length < minimum) fail(`${moduleId}: persistent tree incomplete`);
}
for (const [legacyId, aliasTarget] of [["A-06-03#商家子订单列表","A-06-10"],["A-08-01#支付单详情","A-08-10"],["A-12-03#订单支付退款配置","A-12-08"]]) if (!manifest.idMigrations.some((entry) => entry.legacyId === legacyId && entry.aliasTarget === aliasTarget)) fail(`missing migration ${legacyId}`);
if (manifest.pages.find((page) => page.id === "A-12-03")?.name !== "业务参数配置" || pageDefinitions["A-12-03"]?.objects?.includes("StagePaymentPolicy")) fail("A-12-03 semantic boundary changed");

const semantic = JSON.stringify(ids.map((id) => pageDefinitions[id]));
for (const term of ["MainOrder","MerchantSubOrder","OrderItem","SelectionItem","MeasurementTask","正式订单生成后","30%","50%","20%","合计100%","最小货币单位","微信","结果未知","先重查","待发货及以后","授权客服","部分退款","其他子单","不得自审","示例可配置","待业务确认"]) if (!semantic.includes(term)) fail(`semantic assertion missing: ${term}`);
if (semantic.includes("待付款后确认尺寸")) fail("reversed formal-order state detected");

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log("A-UI-5 structural audit passed");
console.log("A-UI-5: 15 pages / 121 scenarios / 357 pending controls");
console.log(`Project: ${manifest.pages.length} pages / ${manifest.pages.filter((page)=>page.uiStatus==="ui-complete").length} ui-complete / ${manifest.scenarios.length} scenarios / ${manifest.controls.length} pending controls`);
console.log(`Admin: ${admins.length} persistent / ${admins.filter((page)=>page.uiStatus==="ui-complete").length} ui-complete / ${admins.filter((page)=>page.uiStatus==="not-started").length} not-started; implemented=0; runtime=${manifest.runtimeTests.length} not-run`);
