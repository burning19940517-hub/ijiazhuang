import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const readJson = (relative) => JSON.parse(fs.readFileSync(path.resolve(root, relative), "utf8"));
const manifest = readJson("prototype-manifest.json");
const stage1 = readJson("evidence/runtime-stage1-results.json");
const stage2 = readJson("evidence/runtime-stage2-customer-results.json");
const highRisk = readJson("evidence/runtime-stage2-high-risk-results.json");
const browser = readJson("evidence/interaction-stage2-browser-qa.json");
const contract = readJson("runtime-contract-stage2-customer.json");

const checks = [];
const check = (id, actual, expected) => checks.push({ id, actual, expected, status: JSON.stringify(actual) === JSON.stringify(expected) ? "pass" : "fail" });
const customerPage = (pageId) => pageId === "C-LOGIN-01" || /^C-/.test(pageId);
const customerPages = manifest.pages.filter((page) => customerPage(page.id));
const customerControls = manifest.controls.filter((control) => customerPage(control.pageId));
const materialCustomerControls = customerControls.filter((control) => control.id !== "RUNTIME-RESET");
const statusCounts = manifest.controls.reduce((result, control) => ({ ...result, [control.currentStatus]: (result[control.currentStatus] || 0) + 1 }), {});
const testCounts = manifest.runtimeTests.reduce((result, test) => ({ ...result, [test.status]: (result[test.status] || 0) + 1 }), {});
const implementedControlIds = new Set(manifest.controls.filter((control) => control.currentStatus === "implemented-evidence-derived").map((control) => control.id));
const passedControlIds = new Set(manifest.runtimeTests.filter((test) => test.status === "pass").map((test) => test.controlId));
const implementedWithoutPass = [...implementedControlIds].filter((controlId) => !passedControlIds.has(controlId));

check("candidate-version", manifest.project.version, "2.0.0-interaction-stage2-customer-candidate");
check("customer-pages", customerPages.length, 44);
check("customer-material-controls", materialCustomerControls.length, 506);
check("customer-runtime-kernel-controls", customerControls.length - materialCustomerControls.length, 1);
check("stage2-contract-controls", contract.tests.length, 470);
check("stage2-main-pass", [stage2.passed, stage2.failed], [470, 0]);
check("stage2-high-risk-pass", [highRisk.passed, highRisk.failed], [18, 0]);
check("stage1-regression", [stage1.passed, stage1.failed], [59, 0]);
check("browser-responsive", [browser.passed, browser.failed, browser.consoleErrors.length, browser.pageErrors.length, browser.httpFailures.length], [43, 0, 0, 0, 0]);
check("customer-fully-implemented-pages", customerPages.filter((page) => page.status === "implemented" && page.interactionStatus === "fully-implemented-evidence-derived").length, 44);
check("customer-implemented-controls", customerControls.filter((control) => control.currentStatus === "implemented-evidence-derived").length, 507);
check("full-product-control-status", statusCounts, { "implemented-evidence-derived": 521, "interaction-pending": 3716 });
check("full-product-runtime-status", testCounts, { "not-run": 3716, "pass": 529 });
check("non-c-implemented-scope", manifest.controls.filter((control) => !customerPage(control.pageId) && control.currentStatus === "implemented-evidence-derived").length, 14);
check("implemented-control-evidence-closure", implementedWithoutPass, []);
check("control-id-unique", new Set(manifest.controls.map((control) => control.id)).size, manifest.controls.length);
check("runtime-test-id-unique", new Set(manifest.runtimeTests.map((test) => test.id)).size, manifest.runtimeTests.length);
check("stage2-flows", manifest.flows.filter((flow) => flow.id.startsWith("S2-") && flow.status === "pass-evidence-derived").length, 6);
check("stage2-state-machines", manifest.stateMachines.filter((machine) => machine.id.endsWith("-S2") && machine.runtimeStatus === "pass-evidence-derived").length, 5);
check("stage2-acceptance-suite", manifest.acceptanceSuites.filter((suite) => suite.id === "AC-INTERACTION-STAGE-2-CUSTOMER" && suite.runtimeStatus === "pass-evidence-derived").length, 1);
check("stage1-recovery-archive", fs.existsSync(path.resolve(root, "evidence/baselines/1.9.0-interaction-stage1-candidate-source.zip")), true);

const utf8Files = [
  "src/stage2-store.js", "src/stage2-runtime.js", "src/app.js", "src/index.html", "scripts/build.mjs",
  "scripts/generate-stage2-contract.mjs", "scripts/audit-runtime-stage2-fast.mjs", "scripts/audit-stage2-high-risk.mjs",
  "scripts/audit-stage2-responsive.mjs", "runtime-contract-stage2-customer.json", "prototype-manifest.json"
];
const replacementFiles = utf8Files.filter((relative) => fs.readFileSync(path.resolve(root, relative), "utf8").includes("\uFFFD"));
check("utf8-replacement-character-scan", replacementFiles, []);

const failed = checks.filter((item) => item.status === "fail");
const report = {
  schemaVersion: "1.0",
  stage: "interaction-stage-2-customer-static-qa",
  generatedAt: new Date().toISOString(),
  summary: { passed: checks.length - failed.length, failed: failed.length },
  counts: {
    productPages: manifest.pages.length,
    customerPages: customerPages.length,
    customerMaterialControls: materialCustomerControls.length,
    stage1CustomerMaterialControls: 36,
    stage2NewPassControls: contract.tests.length,
    customerRuntimeKernelControls: 1,
    implementedControls: statusCounts["implemented-evidence-derived"],
    pendingControls: statusCounts["interaction-pending"],
    runtimePass: testCounts.pass,
    runtimeNotRun: testCounts["not-run"]
  },
  checks
};
fs.writeFileSync(path.resolve(root, "evidence/interaction-stage2-static-qa.json"), `${JSON.stringify(report, null, 2)}\n`, "utf8");
console.log(JSON.stringify(report.summary, null, 2));
if (failed.length) {
  console.error(JSON.stringify(failed, null, 2));
  process.exitCode = 1;
}
