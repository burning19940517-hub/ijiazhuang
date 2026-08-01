import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildManifest, controlAnnotations, pageDefinitions } from "../src/data.js";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const renderer = await readFile(resolve(root, "src/tui3-pages.js"), "utf8");
const manifest = buildManifest();
const pageIds = ["T-09-01", "T-09-02", "T-10", "T-11", "T-12", "T-13", "T-14"];
const expectedScenarios = { "T-09-01":5, "T-09-02":8, "T-10":5, "T-11":7, "T-12":6, "T-13":7, "T-14":7 };
const expectedControls = { "T-09-01":13, "T-09-02":17, "T-10":14, "T-11":18, "T-12":17, "T-13":17, "T-14":17 };
const requiredEntities = ["Conversation", "Message", "MessageAttachment", "WorkerProfile", "WorkerPublicProfile", "WorkerQualification", "ServiceAreaRule", "WorkerSkillSetting", "AvailabilitySchedule", "WorkerIncomeLedger", "SettlementBatch", "PlatformFeeRuleSnapshot", "RatingRecord", "ComplaintCase", "ViolationRecord", "AppealRequest"];
const failures = [];

for (const pageId of pageIds) {
  const page = manifest.pages.find((item) => item.id === pageId);
  if (!page || page.uiStatus !== "ui-complete") failures.push(`${pageId}: not ui-complete`);
  if (pageDefinitions[pageId].scenarios.length !== expectedScenarios[pageId]) failures.push(`${pageId}: scenario mismatch`);
  if (controlAnnotations[pageId].length !== expectedControls[pageId]) failures.push(`${pageId}: control mismatch`);
  for (const control of controlAnnotations[pageId]) {
    for (const key of ["purpose", "userAction", "expectedResult", "validation", "dataObject", "futureInterface", "sideEffects", "recovery", "currentStatus"]) {
      if (!control[key]) failures.push(`${control.id}: missing ${key}`);
    }
    if (control.currentStatus !== "interaction-pending") failures.push(`${control.id}: status must be interaction-pending`);
    if (!renderer.includes(`"${control.id}"`)) failures.push(`${control.id}: not mounted in renderer source`);
  }
}

const workerPages = manifest.pages.filter((page) => page.platformId === "worker");
if (manifest.pages.length < 141) failures.push(`persistent page total regressed below 141, got ${manifest.pages.length}`);
if (workerPages.length !== 17) failures.push(`worker page tree expected 17, got ${workerPages.length}`);
if (workerPages.some((page) => page.uiStatus !== "ui-complete")) failures.push("worker page tree still contains not-started/placeholder pages");
if (manifest.scenarios.filter((item) => pageIds.includes(item.pageId)).length !== 45) failures.push("T-UI-3 scenario total mismatch");
if (manifest.controls.filter((item) => pageIds.includes(item.pageId)).length !== 113) failures.push("T-UI-3 control total mismatch");
if (manifest.scenarios.filter((item) => item.platformId === "worker").length !== 100) failures.push("worker scenario total mismatch");
if (manifest.controls.filter((item) => item.pageId.startsWith("T-")).length !== 253) failures.push("worker control total mismatch");
if (manifest.pages.some((page) => page.id === "T-09")) failures.push("legacy T-09 remains a real page");
if (!manifest.idMigrations.some((migration) => migration.legacyId === "T-09" && migration.aliasTarget === "T-09-01")) failures.push("T-09 migration missing");
for (const type of requiredEntities) if (!manifest.entities.some((entity) => entity.type === type)) failures.push(`missing entity ${type}`);

if (manifest.pages.filter((page) => page.platformId === "customer" && page.uiStatus === "ui-complete").length !== 41) failures.push("C-stage ui baseline regressed");
if (manifest.scenarios.filter((scenario) => scenario.platformId === "customer").length !== 184) failures.push("C-stage scenario baseline regressed");
if (manifest.controls.filter((control) => control.pageId.startsWith("C-")).length !== 451) failures.push("C-stage control baseline regressed");
const tui1Ids = ["T-01-01", "T-01-02", "T-01-03", "T-02", "T-03"];
const tui2Ids = ["T-04", "T-05", "T-06", "T-07", "T-08"];
if (manifest.scenarios.filter((scenario) => tui1Ids.includes(scenario.pageId)).length !== 26 || manifest.controls.filter((control) => tui1Ids.includes(control.pageId)).length !== 65) failures.push("T-UI-1 baseline regressed");
if (manifest.scenarios.filter((scenario) => tui2Ids.includes(scenario.pageId)).length !== 29 || manifest.controls.filter((control) => tui2Ids.includes(control.pageId)).length !== 75) failures.push("T-UI-2 baseline regressed");
if (manifest.pages.some((page) => page.status === "implemented")) failures.push("implemented page claim detected");
if (manifest.runtimeTests.some((test) => test.status !== "not-run")) failures.push("runtime product interaction unexpectedly executed");

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log("T-UI-3 structural audit passed");
console.log(`Persistent tree current: ${manifest.pages.length} pages; ${manifest.pages.filter((page) => page.uiStatus === "ui-complete").length} ui-complete; ${manifest.scenarios.length} scenarios; ${manifest.controls.length} pending controls`);
console.log("Worker tree: 17 persistent pages; 17 ui-complete; 0 not-started");
console.log("T-UI-3: 7 pages; 45 scenarios; 113 annotated controls");
console.log("Worker total: 100 scenarios; 253 pending controls");
console.log("C/T-UI-1/T-UI-2 baselines preserved; implemented: 0; product interactions: not-run");
