import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { architectureTree, buildManifest, controlAnnotations, pageDefinitions } from "../src/data.js";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const renderer = await readFile(resolve(root, "src/aui2-pages.js"), "utf8");
const manifest = buildManifest();
const failures = [];
const pageIds = [
  "A-02-01","A-02-02","A-02-03","A-02-04","A-02-05",
  "A-04-01","A-04-02","A-04-03","A-04-04","A-04-05","A-04-06",
  "A-03-01","A-03-02","A-03-09","A-03-10","A-03-11","A-03-12"
];
const expectedScenarios = {"A-02-01":5,"A-02-02":6,"A-02-03":4,"A-02-04":4,"A-02-05":6,"A-04-01":5,"A-04-02":6,"A-04-03":5,"A-04-04":5,"A-04-05":6,"A-04-06":5,"A-03-01":5,"A-03-02":5,"A-03-09":5,"A-03-10":6,"A-03-11":5,"A-03-12":6};
const expectedControls = {"A-02-01":16,"A-02-02":18,"A-02-03":14,"A-02-04":14,"A-02-05":17,"A-04-01":15,"A-04-02":18,"A-04-03":17,"A-04-04":16,"A-04-05":17,"A-04-06":16,"A-03-01":16,"A-03-02":18,"A-03-09":15,"A-03-10":18,"A-03-11":16,"A-03-12":17};
const pageKeys = ["objective","entry","exits","role","objects","regions","rules","responsive","privacy","audit","recovery","scenarios"];
const controlKeys = ["purpose","userAction","expectedResult","validation","dataObject","futureInterface","sideEffects","recovery","permission","notification","audit","privacy","crossRoleImpact","currentStatus"];
const requiredEntities = ["CustomerAccount","AccountRestriction","WorkerAccount","WorkerApplication","WorkerRestriction","MerchantAccount","MerchantApplication","Storefront","MerchantMember","MerchantRestriction","MerchantRole","SettlementHold","ServiceAreaRule"];
const fail = (message) => failures.push(message);

for (const id of pageIds) {
  const page = manifest.pages.find((item) => item.id === id);
  const definition = pageDefinitions[id];
  if (!page || page.platformId !== "admin" || page.uiStatus !== "ui-complete" || !page.route) fail(`${id}: admin ui-complete route missing`);
  if (!renderer.includes(`"${id}"`)) fail(`${id}: renderer mapping missing`);
  for (const key of pageKeys) if (!definition?.[key] || !definition[key].length) fail(`${id}: page annotation missing ${key}`);
  if (definition?.scenarios.length !== expectedScenarios[id]) fail(`${id}: expected ${expectedScenarios[id]} scenarios`);
  if ((controlAnnotations[id] || []).length !== expectedControls[id]) fail(`${id}: expected ${expectedControls[id]} controls`);
  for (const control of controlAnnotations[id] || []) {
    if (control.pageId !== id) fail(`${control.id}: wrong page ownership`);
    for (const key of controlKeys) if (!control[key] || !String(control[key]).length) fail(`${control.id}: contract missing ${key}`);
    if (control.currentStatus !== "interaction-pending") fail(`${control.id}: must remain pending`);
  }
}

const admins = manifest.pages.filter((page) => page.platformId === "admin");
const adminTree = architectureTree.find((platform) => platform.id === "admin");
if (admins.length < 89) fail(`admin persistent pages regressed below 89, got ${admins.length}`);
if (admins.filter((page) => page.uiStatus === "ui-complete").length < 23) fail("admin ui-complete regressed below 23");
if (adminTree?.modules.length !== 13) fail("admin module tree expected 13 modules");
if (manifest.scenarios.filter((scenario) => pageIds.includes(scenario.pageId)).length !== 89) fail("A-UI-2 scenario total expected 89");
if (manifest.controls.filter((control) => pageIds.includes(control.pageId)).length !== 278) fail("A-UI-2 control total expected 278");
if (manifest.pages.length < 147 || manifest.pages.filter((page) => page.uiStatus === "ui-complete").length < 81 || manifest.scenarios.length < 407 || manifest.controls.length < 1079) fail("project regressed below A-UI-2 baseline");
if (manifest.runtimeTests.length !== manifest.controls.length || manifest.runtimeTests.some((test) => test.status !== "not-run")) fail("all product runtime tests must remain not-run");
if (manifest.pages.some((page) => page.status === "implemented" || page.interactionStatus !== "interaction-pending")) fail("implemented product interaction claim detected");

const cPages = manifest.pages.filter((page) => page.platformId === "customer");
const tPages = manifest.pages.filter((page) => page.platformId === "worker");
const aui1Ids = ["A-00-01","A-01-01","A-01-02","A-01-05","A-12-01","A-12-06"];
if (cPages.length !== 41 || cPages.some((page) => page.uiStatus !== "ui-complete") || manifest.scenarios.filter((s) => s.platformId === "customer").length !== 184 || manifest.controls.filter((c) => c.pageId.startsWith("C-")).length !== 451) fail("customer accepted baseline regressed");
if (tPages.length !== 17 || tPages.some((page) => page.uiStatus !== "ui-complete") || manifest.scenarios.filter((s) => s.platformId === "worker").length !== 100 || manifest.controls.filter((c) => c.pageId.startsWith("T-")).length !== 253) fail("worker accepted baseline regressed");
if (manifest.scenarios.filter((s) => aui1Ids.includes(s.pageId)).length !== 34 || manifest.controls.filter((c) => aui1Ids.includes(c.pageId)).length !== 97) fail("A-UI-1 accepted package regressed");

for (const type of requiredEntities) if (!manifest.entities.some((entity) => entity.type === type)) fail(`missing A-UI-2 entity ${type}`);
for (const [legacyId, target] of [["A-03-01#入驻审核","A-03-09"],["A-03-01#入驻审核详情","A-03-10"]]) {
  if (!manifest.idMigrations?.some((migration) => migration.legacyId === legacyId && migration.aliasTarget === target)) fail(`missing migration ${legacyId} -> ${target}`);
}
const semantic = JSON.stringify(pageIds.map((id) => pageDefinitions[id]));
for (const term of ["HouseProfile","SelectionItem","MeasurementTask","同SKU","1公里","不公开手机号","平台定向派单","MerchantRole","AdminRole","平台统一定价","线下加价"]) if (!semantic.includes(term)) fail(`A-UI-2 business evidence missing “${term}”`);

if (failures.length) { console.error(failures.join("\n")); process.exit(1); }
console.log("A-UI-2 package regression audit passed");
console.log("A-UI-2: 17 pages / 89 scenarios / 278 pending controls");
console.log(`Current project: ${manifest.pages.length} pages / ${manifest.pages.filter((page) => page.uiStatus === "ui-complete").length} ui-complete / ${manifest.scenarios.length} scenarios / ${manifest.controls.length} pending controls`);
console.log("Customer 41/184/451, Worker 17/100/253, A-UI-1 6/34/97 preserved");
console.log(`Product interaction implementation: 0; formal runtime interaction tests: ${manifest.runtimeTests.length} not-run`);
