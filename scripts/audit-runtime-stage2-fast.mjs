import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const contractPath = path.resolve(root, "runtime-contract-stage2-customer.json");
const outputPath = path.resolve(root, "evidence/runtime-stage2-customer-results.json");
const contract = JSON.parse(fs.readFileSync(contractPath, "utf8"));

async function loadPlaywright() {
  const roots = [
    process.env.PROTOTYPE_NODE_MODULES,
    ...(process.env.NODE_PATH || "").split(path.delimiter),
    path.join(root, "node_modules"),
    path.join(os.homedir(), ".cache", "codex-runtimes", "codex-primary-runtime", "dependencies", "node", "node_modules")
  ].filter(Boolean);
  for (const base of roots) {
    const entry = path.join(base, "playwright", "index.mjs");
    if (fs.existsSync(entry)) return import(pathToFileURL(entry).href);
  }
  throw new Error("Playwright runtime unavailable");
}

const browserCandidates = [
  process.env.PROTOTYPE_BROWSER_EXECUTABLE,
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"
].filter(Boolean);
const executablePath = browserCandidates.find((candidate) => fs.existsSync(candidate));
const playwright = await loadPlaywright();
const browser = await playwright.chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
const context = await browser.newContext({ viewport: { width: 1440, height: 1100 } });
const page = await context.newPage();
page.setDefaultTimeout(1800);
const results = [];

const attrSelector = (name, value) => `[${name}="${String(value).replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"]`;
async function activeAttr(attribute) {
  const candidates = page.locator(`[${attribute}]`);
  for (let index = 0; index < await candidates.count(); index += 1) if (await candidates.nth(index).isVisible()) return candidates.nth(index).getAttribute(attribute);
  return null;
}
async function visibleText(text) {
  const candidates = page.getByText(String(text), { exact: false });
  for (let index = 0; index < await candidates.count(); index += 1) if (await candidates.nth(index).isVisible()) return true;
  return false;
}
function absoluteStart(startPath) { return new URL(startPath.replace(/^\//, ""), contract.baseUrl.endsWith("/") ? contract.baseUrl : `${contract.baseUrl}/`).href; }
function save() {
  const report = { schemaVersion: "1.0", contract: contractPath, generatedAt: new Date().toISOString(), passed: results.filter((r) => r.status === "pass").length, failed: results.filter((r) => r.status === "fail").length, results };
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, `${JSON.stringify(report, null, 2)}\n`, "utf8");
}

try {
  for (let index = 0; index < contract.tests.length; index += 1) {
    const test = contract.tests[index];
    const failures = [];
    const startedAt = new Date().toISOString();
    let before = {}, after = {};
    try {
      await page.goto(absoluteStart(test.startPath), { waitUntil: "domcontentloaded", timeout: 5000 });
      before = { url: page.url(), pageId: await activeAttr("data-page-id"), stateId: await activeAttr("data-state-id") };
      const control = page.locator(attrSelector("data-control-id", test.controlId));
      const count = await control.count();
      if (count !== 1) failures.push(`control locator matched ${count}, expected 1`);
      else await control.click({ timeout: 1800 });
      await page.waitForTimeout(80);
      after = { url: page.url(), pageId: await activeAttr("data-page-id"), stateId: await activeAttr("data-state-id") };
      const expected = test.expect || {};
      if (expected.urlContains && !after.url.includes(expected.urlContains)) failures.push(`url does not contain ${expected.urlContains}`);
      if (expected.pageId && after.pageId !== expected.pageId) failures.push(`pageId is ${after.pageId || "<missing>"}, expected ${expected.pageId}`);
      if (expected.stateId && after.stateId !== expected.stateId) failures.push(`stateId is ${after.stateId || "<missing>"}, expected ${expected.stateId}`);
      if (expected.visibleText && !(await visibleText(expected.visibleText))) failures.push(`visible text missing: ${expected.visibleText}`);
      if (expected.dialogText) {
        const dialog = page.getByRole("dialog");
        if (await dialog.count() !== 1 || !(await dialog.getByText(expected.dialogText, { exact: false }).isVisible())) failures.push(`dialog text missing: ${expected.dialogText}`);
      }
      if (expected.entityMutationText && !(await visibleText(expected.entityMutationText))) failures.push(`entity mutation evidence missing: ${expected.entityMutationText}`);
    } catch (error) { failures.push(error instanceof Error ? error.message : String(error)); }
    results.push({ id: test.id, pageId: test.pageId, controlId: test.controlId, startPath: test.startPath, expected: test.expect, expectedContract: test.expectedContract, actual: after, before, status: failures.length ? "fail" : "pass", failures, startedAt, finishedAt: new Date().toISOString(), validator: "Playwright semantic runtime contract (short-timeout, continuous evidence)" });
    if ((index + 1) % 20 === 0 || index + 1 === contract.tests.length) { save(); console.log(`${index + 1}/${contract.tests.length} pass=${results.filter((r) => r.status === "pass").length} fail=${results.filter((r) => r.status === "fail").length}`); }
  }
} finally { save(); await browser.close(); }
if (results.some((result) => result.status === "fail")) process.exitCode = 1;
