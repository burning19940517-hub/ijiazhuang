import { readFile, readdir, stat, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const manifest = JSON.parse(await readFile(resolve(root, "prototype-manifest.json"), "utf8"));
const contract = JSON.parse(await readFile(resolve(root, "runtime-contract-stage1.json"), "utf8"));
const runtime = JSON.parse(await readFile(resolve(root, "evidence/runtime-stage1-results.json"), "utf8"));
const findings = [];
const checks = [];
const assert = (id, condition, detail) => {
  checks.push({ id, status: condition ? "pass" : "fail", detail });
  if (!condition) findings.push({ id, detail });
};
const unique = (values) => new Set(values).size === values.length;

assert("S1-MANIFEST-PAGES", manifest.pages.length === 203 && manifest.pages.every((page) => page.uiStatus === "ui-complete"), `${manifest.pages.length} pages; ${manifest.pages.filter((p) => p.uiStatus === "ui-complete").length} ui-complete`);
assert("S1-CONTROL-STATUS", manifest.controls.filter((control) => control.currentStatus === "implemented-evidence-derived").length === 51, `${manifest.controls.filter((c) => c.currentStatus === "implemented-evidence-derived").length} implemented-evidence-derived`);
assert("S1-RUNTIME-PASS", runtime.passed === 59 && runtime.failed === 0 && contract.tests.length === 59, `${runtime.passed} pass / ${runtime.failed} fail / ${contract.tests.length} contract tests`);
assert("S1-MANIFEST-RUNTIME", manifest.runtimeTests.filter((test) => test.status === "pass").length === 59 && manifest.runtimeTests.filter((test) => test.status === "not-run").length === 4186, `${manifest.runtimeTests.filter((t) => t.status === "pass").length} pass; ${manifest.runtimeTests.filter((t) => t.status === "not-run").length} not-run`);
assert("S1-FLOWS", manifest.flows.length === 4 && manifest.flows.every((flow) => flow.status === "pass-evidence-derived"), manifest.flows.map((flow) => `${flow.id}:${flow.status}`).join(", "));
assert("S1-STATE-MACHINES", manifest.stateMachines.length === 5 && manifest.stateMachines.every((machine) => machine.runtimeStatus === "pass-evidence-derived"), manifest.stateMachines.map((machine) => `${machine.id}:${machine.runtimeStatus}`).join(", "));
assert("S1-IDS-UNIQUE", unique(manifest.pages.map((x) => x.id)) && unique(manifest.controls.map((x) => x.id)) && unique(manifest.runtimeTests.map((x) => x.id)), "page/control/runtime test IDs are unique");
assert("S1-EVIDENCE-COVERAGE", manifest.controls.filter((control) => control.currentStatus === "implemented-evidence-derived").every((control) => manifest.runtimeTests.some((test) => test.controlId === control.id && test.status === "pass")), "every implemented control has at least one passing browser test");
assert("S1-PENDING-HONESTY", manifest.controls.filter((control) => control.currentStatus === "interaction-pending").length === 4186, `${manifest.controls.filter((c) => c.currentStatus === "interaction-pending").length} controls remain pending`);
assert("S1-BASELINE-ARCHIVE", await stat(resolve(root, "evidence/baselines/1.8.1-ia-fix-page-gate-source.zip")).then(() => true).catch(() => false), "recoverable 1.8.1 source archive exists");

async function filesUnder(dir) {
  const output = [];
  for (const name of await readdir(dir)) {
    const path = resolve(dir, name);
    const info = await stat(path);
    if (info.isDirectory()) output.push(...await filesUnder(path)); else output.push(path);
  }
  return output;
}
const textFiles = (await filesUnder(resolve(root, "src"))).filter((path) => /\.(js|css|html|json)$/.test(path));
const suspicious = [];
for (const path of textFiles) {
  const text = await readFile(path, "utf8");
  if (text.includes("\uFFFD")) suspicious.push(path.replace(`${root}\\`, ""));
}
assert("S1-UTF8", suspicious.length === 0, suspicious.length ? suspicious.join(", ") : `${textFiles.length} source text files decode without replacement characters`);

const byFlow = Object.fromEntries(manifest.flows.map((flow) => [flow.id, manifest.runtimeTests.filter((test) => test.flowId === flow.id && test.status === "pass").length]));
const report = {
  schemaVersion: "1.0",
  candidate: manifest.project.version,
  generatedAt: new Date().toISOString(),
  status: findings.length ? "fail" : "pass",
  counts: {
    pages: manifest.pages.length,
    controls: manifest.controls.length,
    implementedControls: manifest.controls.filter((control) => control.currentStatus === "implemented-evidence-derived").length,
    pendingControls: manifest.controls.filter((control) => control.currentStatus === "interaction-pending").length,
    runtimeTests: manifest.runtimeTests.length,
    passedRuntimeTests: manifest.runtimeTests.filter((test) => test.status === "pass").length,
    failedRuntimeTests: manifest.runtimeTests.filter((test) => test.status === "fail").length,
    notRunRuntimeTests: manifest.runtimeTests.filter((test) => test.status === "not-run").length,
    partialPages: manifest.pages.filter((page) => page.interactionStatus === "partially-implemented-evidence-derived").length,
    flows: byFlow,
    stateMachines: manifest.stateMachines.length
  },
  checks,
  findings
};
await writeFile(resolve(root, "evidence/interaction-stage1-static-qa.json"), `${JSON.stringify(report, null, 2)}\n`, "utf8");
console.log(JSON.stringify(report, null, 2));
if (findings.length) process.exitCode = 1;
