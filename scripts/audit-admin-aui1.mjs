import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { architectureTree, buildManifest, controlAnnotations, pageDefinitions } from "../src/data.js";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const renderer = await readFile(resolve(root, "src/aui1-pages.js"), "utf8");
const manifest = buildManifest();
const failures = [];
const pageIds = ["A-00-01", "A-01-01", "A-01-02", "A-01-05", "A-12-01", "A-12-06"];
const expectedScenarios = {"A-00-01":5,"A-01-01":5,"A-01-02":5,"A-01-05":7,"A-12-01":6,"A-12-06":6};
const expectedControls = {"A-00-01":12,"A-01-01":16,"A-01-02":16,"A-01-05":18,"A-12-01":18,"A-12-06":17};
const pageKeys = ["objective","entry","exits","role","objects","regions","rules","responsive","scenarios"];
const controlKeys = ["purpose","userAction","expectedResult","validation","dataObject","futureInterface","sideEffects","recovery","currentStatus"];
const requiredEntities = ["AdminIdentity","AdminSession","OrganizationUnit","AdminRole","PermissionGrant","ApprovalPolicy","ApprovalTask","ApprovalDecision","MetricDefinition","DashboardSnapshot","AuditLogEntry","RiskEvent","TemporaryGrant"];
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
if (admins.length < 85) fail(`admin persistent pages regressed below 85, got ${admins.length}`);
if (admins.filter((page) => page.uiStatus === "ui-complete").length < 6) fail("admin ui-complete regressed below 6");
if (manifest.scenarios.filter((scenario) => pageIds.includes(scenario.pageId)).length !== 34) fail("A-UI-1 scenario total expected 34");
if (manifest.controls.filter((control) => pageIds.includes(control.pageId)).length !== 97) fail("A-UI-1 control total expected 97");
if (adminTree?.modules.length !== 13) fail("admin module tree expected 13 modules including security entry");
if (manifest.pages.length < 143 || manifest.pages.filter((page) => page.uiStatus === "ui-complete").length < 64 || manifest.scenarios.length < 318 || manifest.controls.length < 801) fail("project regressed below A-UI-1 baseline");
if (manifest.runtimeTests.length !== manifest.controls.length || manifest.runtimeTests.some((test) => test.status !== "not-run")) fail("all product runtime tests must remain not-run");
if (manifest.pages.some((page) => page.status === "implemented" || page.interactionStatus !== "interaction-pending")) fail("implemented product interaction claim detected");
if (manifest.platforms.find((platform) => platform.id === "admin")?.defaultPageId !== "A-00-01") fail("admin default page mismatch");
for (const type of requiredEntities) if (!manifest.entities.some((entity) => entity.type === type)) fail(`missing admin entity ${type}`);

const cPages = manifest.pages.filter((page) => page.platformId === "customer");
const tPages = manifest.pages.filter((page) => page.platformId === "worker");
if (cPages.length !== 41 || cPages.some((page) => page.uiStatus !== "ui-complete") || manifest.scenarios.filter((s) => s.platformId === "customer").length !== 184 || manifest.controls.filter((c) => c.pageId.startsWith("C-")).length !== 451) fail("customer accepted baseline regressed");
if (tPages.length !== 17 || tPages.some((page) => page.uiStatus !== "ui-complete") || manifest.scenarios.filter((s) => s.platformId === "worker").length !== 100 || manifest.controls.filter((c) => c.pageId.startsWith("T-")).length !== 253) fail("worker accepted baseline regressed");

if (failures.length) { console.error(failures.join("\n")); process.exit(1); }
console.log("A-UI-1 package regression audit passed");
console.log(`Current project: ${manifest.pages.length} pages / ${manifest.pages.filter((page) => page.uiStatus === "ui-complete").length} ui-complete / ${manifest.scenarios.length} scenarios / ${manifest.controls.length} pending controls`);
console.log("A-UI-1 package preserved: 6 pages / 34 scenarios / 97 pending controls");
console.log("Customer 41/184/451 and Worker 17/100/253 accepted baselines preserved");
console.log(`Product interaction implementation: 0; formal runtime interaction tests: ${manifest.runtimeTests.length} not-run`);
