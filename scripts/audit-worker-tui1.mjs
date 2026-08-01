import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildManifest, controlAnnotations, pageDefinitions } from "../src/data.js";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const renderer = await readFile(resolve(root, "src/tui1-pages.js"), "utf8");
const manifest = buildManifest();
const pageIds = ["T-01-01", "T-01-02", "T-01-03", "T-02", "T-03"];
const expectedScenarios = { "T-01-01": 4, "T-01-02": 6, "T-01-03": 5, "T-02": 5, "T-03": 6 };
const expectedControls = { "T-01-01": 10, "T-01-02": 15, "T-01-03": 9, "T-02": 15, "T-03": 16 };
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

const workerTreeIds = manifest.pages.filter((page) => page.platformId === "worker").map((page) => page.id);
if (workerTreeIds.length !== 16 || workerTreeIds.includes("T-01")) failures.push("worker page tree mismatch");
if (!workerTreeIds.includes("T-10")) failures.push("worker My root page missing");
const migration = manifest.idMigrations.find((item) => item.legacyId === "T-01");
if (!migration || migration.aliasTarget !== "T-01-01") failures.push("T-01 migration mismatch");
if (manifest.scenarios.filter((item) => pageIds.includes(item.pageId)).length !== 26) failures.push("T-UI-1 total scenario mismatch");
if (manifest.controls.filter((item) => pageIds.includes(item.pageId)).length !== 65) failures.push("T-UI-1 total control mismatch");
if (manifest.pages.filter((page) => page.platformId === "customer" && page.uiStatus === "ui-complete").length !== 41) failures.push("C-stage ui baseline regressed");
if (manifest.scenarios.filter((scenario) => scenario.platformId === "customer").length !== 184) failures.push("C-stage scenario baseline regressed");
if (manifest.controls.filter((control) => control.pageId.startsWith("C-")).length !== 451) failures.push("C-stage control baseline regressed");
if (manifest.pages.some((page) => page.status === "implemented")) failures.push("implemented page claim detected");
if (manifest.runtimeTests.some((test) => test.status !== "not-run")) failures.push("runtime interaction test unexpectedly executed");

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log("T-UI-1 structural audit passed");
console.log("Worker tree preserved: 16 persistent pages; T-UI-1 pages remain ui-complete");
console.log("T-UI-1: 5 pages; 26 scenarios; 65 annotated controls");
console.log("C-stage preserved: 41 pages; 184 scenarios; 451 controls");
console.log("Implemented: 0; runtime product interactions: not-run");
