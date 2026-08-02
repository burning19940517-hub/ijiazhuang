import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const manifest = JSON.parse(fs.readFileSync(path.resolve(root, "prototype-manifest.json"), "utf8"));
const contractPath = path.resolve(root, "runtime-contract-stage4b-admin.json");
const contract = JSON.parse(fs.readFileSync(contractPath, "utf8"));
const scope = /^A-(05-(0[1-9]|1[0-3])|06-(0[1-9]|1[0-8])|07-0[1-8])$/;
const pages = manifest.pages.filter((page) => scope.test(page.id));
const pageIds = new Set(pages.map((page) => page.id));
const scopeControls = manifest.controls.filter((control) => pageIds.has(control.pageId));
async function playwrightModule() { const roots = [process.env.PROTOTYPE_NODE_MODULES, ...(process.env.NODE_PATH || "").split(path.delimiter), path.join(root, "node_modules"), path.join(os.homedir(), ".cache", "codex-runtimes", "codex-primary-runtime", "dependencies", "node", "node_modules")].filter(Boolean); for (const base of roots) { const entry = path.join(base, "playwright", "index.mjs"); if (fs.existsSync(entry)) return import(pathToFileURL(entry).href); } throw new Error("Playwright unavailable"); }
const executablePath = ["C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"].find(fs.existsSync);
const { chromium } = await playwrightModule(); const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) }); const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
const visibleByControl = new Map(); const duplicates = [];
try { for (const productPage of pages) { const scenarios = manifest.scenarios.filter((scenario) => scenario.pageId === productPage.id).map((scenario) => scenario.id.split(":").slice(1).join(":")); for (const scenario of scenarios) { await page.goto(`${contract.baseUrl}/#/page/${productPage.id}?scenario=${encodeURIComponent(scenario)}&seed=stage4b`, { waitUntil: "domcontentloaded", timeout: 7000 }); await page.locator(`[data-page-id="${productPage.id}"]`).waitFor({ state: "visible", timeout: 3500 }); const records = await page.locator("[data-page-id] [data-control-id]").evaluateAll((nodes) => nodes.filter((node) => { const style = getComputedStyle(node); const rect = node.getBoundingClientRect(); return style.display !== "none" && style.visibility !== "hidden" && rect.width > 0 && rect.height > 0; }).map((node) => node.getAttribute("data-control-id"))); const counts = records.reduce((map, id) => ({ ...map, [id]: (map[id] || 0) + 1 }), {}); for (const [id, count] of Object.entries(counts)) { if (count > 1) duplicates.push({ pageId: productPage.id, scenario, controlId: id, count }); if (!visibleByControl.has(id)) visibleByControl.set(id, { pageId: productPage.id, scenario }); } } } } finally { await browser.close(); }
const missing = scopeControls.filter((control) => !visibleByControl.has(control.id)).map((control) => ({ controlId: control.id, pageId: control.pageId }));
for (const test of contract.tests) { const mapped = visibleByControl.get(test.controlId); if (!mapped) continue; test.scenario = mapped.scenario; test.startPath = `/#/page/${test.pageId}?scenario=${encodeURIComponent(mapped.scenario)}&seed=stage4b`; }
contract.scenarioCoverage = { mappedMaterialControls: visibleByControl.size, mappedCandidateControls: contract.tests.filter((test) => visibleByControl.has(test.controlId)).length, missingControls: missing.length, duplicateVisibleControls: duplicates.length, missing, duplicates };
fs.writeFileSync(contractPath, `${JSON.stringify(contract, null, 2)}\n`, "utf8");
fs.writeFileSync(path.resolve(root, "evidence/stage4b-control-scenario-map.json"), `${JSON.stringify({ generatedAt: new Date().toISOString(), mapped: Object.fromEntries(visibleByControl), missing, duplicates }, null, 2)}\n`, "utf8");
console.log(JSON.stringify(contract.scenarioCoverage, null, 2)); if (missing.length || duplicates.length) process.exitCode = 1;

