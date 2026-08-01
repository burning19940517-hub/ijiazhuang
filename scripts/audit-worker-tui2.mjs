import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildManifest, controlAnnotations, pageDefinitions } from "../src/data.js";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const renderer = await readFile(resolve(root, "src/tui2-pages.js"), "utf8");
const manifest = buildManifest();
const pageIds = ["T-04", "T-05", "T-06", "T-07", "T-08"];
const expectedScenarios = { "T-04": 5, "T-05": 6, "T-06": 6, "T-07": 6, "T-08": 6 };
const expectedControls = { "T-04": 13, "T-05": 17, "T-06": 16, "T-07": 15, "T-08": 14 };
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
    if (!renderer.includes(`"${control.id}"`)) failures.push(`${control.id}: not mounted in renderer source`);
  }
}

const workerPages = manifest.pages.filter((page) => page.platformId === "worker");
if (workerPages.length !== 16) failures.push(`worker page tree expected 16, got ${workerPages.length}`);
if (workerPages.filter((page) => page.uiStatus === "ui-complete").length !== 10) failures.push("worker ui-complete count mismatch");
if (workerPages.filter((page) => page.uiStatus === "not-started").length !== 6) failures.push("worker not-started count mismatch");
if (manifest.scenarios.filter((item) => pageIds.includes(item.pageId)).length !== 29) failures.push("T-UI-2 scenario total mismatch");
if (manifest.controls.filter((item) => pageIds.includes(item.pageId)).length !== 75) failures.push("T-UI-2 control total mismatch");
for (const type of ["InstallationServiceOrder", "ServiceWorkOrder", "WorkOrderItemScope", "Appointment", "ArrivalCheckIn", "SiteConditionChecklist", "WorkLog", "WorkEvidence", "AdditionalWorkRequest", "AdditionalWorkItem", "PlatformPriceSnapshot", "CompletionSubmission"]) {
  if (!manifest.entities.some((entity) => entity.type === type)) failures.push(`missing entity ${type}`);
}
if (manifest.pages.filter((page) => page.platformId === "customer" && page.uiStatus === "ui-complete").length !== 41) failures.push("C-stage ui baseline regressed");
if (manifest.scenarios.filter((scenario) => scenario.platformId === "customer").length !== 184) failures.push("C-stage scenario baseline regressed");
if (manifest.controls.filter((control) => control.pageId.startsWith("C-")).length !== 451) failures.push("C-stage control baseline regressed");
const tui1Ids = ["T-01-01", "T-01-02", "T-01-03", "T-02", "T-03"];
if (manifest.scenarios.filter((scenario) => tui1Ids.includes(scenario.pageId)).length !== 26) failures.push("T-UI-1 scenario baseline regressed");
if (manifest.controls.filter((control) => tui1Ids.includes(control.pageId)).length !== 65) failures.push("T-UI-1 control baseline regressed");
if (manifest.pages.some((page) => page.status === "implemented")) failures.push("implemented page claim detected");
if (manifest.runtimeTests.some((test) => test.status !== "not-run")) failures.push("runtime interaction test unexpectedly executed");

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log("T-UI-2 structural audit passed");
console.log("Worker tree: 16 persistent pages; 10 ui-complete; 6 not-started");
console.log("T-UI-2: 5 pages; 29 scenarios; 75 annotated controls");
console.log("C-stage preserved: 41 pages; 184 scenarios; 451 controls");
console.log("T-UI-1 preserved: 5 pages; 26 scenarios; 65 controls");
console.log("Implemented: 0; runtime product interactions: not-run");
