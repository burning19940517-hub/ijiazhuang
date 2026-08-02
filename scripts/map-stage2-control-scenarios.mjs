import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const manifest = JSON.parse(fs.readFileSync(path.resolve(root, "prototype-manifest.json"), "utf8"));
const contractPath = path.resolve(root, "runtime-contract-stage2-customer.json");
const contract = JSON.parse(fs.readFileSync(contractPath, "utf8"));
const customerPages = manifest.pages.filter((page) => page.platformId === "customer");

async function playwrightModule() {
  const roots = [process.env.PROTOTYPE_NODE_MODULES, ...(process.env.NODE_PATH || "").split(path.delimiter), path.join(root, "node_modules"), path.join(os.homedir(), ".cache", "codex-runtimes", "codex-primary-runtime", "dependencies", "node", "node_modules")].filter(Boolean);
  for (const base of roots) { const entry = path.join(base, "playwright", "index.mjs"); if (fs.existsSync(entry)) return import(pathToFileURL(entry).href); }
  throw new Error("Playwright unavailable");
}
const browserExecutable = ["C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"].find(fs.existsSync);
const { chromium } = await playwrightModule();
const browser = await chromium.launch({ headless: true, ...(browserExecutable ? { executablePath: browserExecutable } : {}) });
const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
const visibleByControl = new Map();
try {
  for (const [index, productPage] of customerPages.entries()) {
    const scenarios = manifest.scenarios.filter((scenario) => scenario.pageId === productPage.id).map((scenario) => scenario.id.split(":").slice(1).join(":"));
    if (!scenarios.includes("normal")) scenarios.unshift("normal");
    for (const scenario of scenarios) {
      await page.goto(`${contract.baseUrl}/#/page/${productPage.id}?scenario=${encodeURIComponent(scenario)}&seed=stage2`, { waitUntil: "domcontentloaded", timeout: 7000 });
      const ids = await page.locator("[data-page-id] [data-control-id]").evaluateAll((nodes) => nodes.filter((node) => {
        const style = getComputedStyle(node); const rect = node.getBoundingClientRect(); return style.display !== "none" && style.visibility !== "hidden" && rect.width > 0 && rect.height > 0;
      }).map((node) => node.getAttribute("data-control-id")));
      for (const id of ids) if (!visibleByControl.has(id)) visibleByControl.set(id, { pageId: productPage.id, scenario });
    }
    if ((index + 1) % 8 === 0) console.log(`mapped ${index + 1}/${customerPages.length} pages`);
  }
} finally { await browser.close(); }

const missing = [];
for (const test of contract.tests) {
  const mapped = visibleByControl.get(test.controlId);
  if (!mapped) { missing.push({ controlId: test.controlId, pageId: test.pageId }); continue; }
  test.scenario = mapped.scenario;
  test.startPath = `/#/page/${test.pageId}?scenario=${encodeURIComponent(mapped.scenario)}&seed=stage2`;
}
contract.scenarioCoverage = { mappedControls: contract.tests.length - missing.length, missingControls: missing.length, missing };
fs.writeFileSync(contractPath, `${JSON.stringify(contract, null, 2)}\n`, "utf8");
fs.writeFileSync(path.resolve(root, "evidence/stage2-control-scenario-map.json"), `${JSON.stringify({ generatedAt: new Date().toISOString(), mapped: Object.fromEntries(visibleByControl), missing }, null, 2)}\n`, "utf8");
console.log(JSON.stringify(contract.scenarioCoverage, null, 2));
