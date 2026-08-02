import fs from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd(); const baseUrl = "http://127.0.0.1:4173";
const output = path.resolve(root, "evidence/interaction-stage4b-browser-qa.json");
const screenshotDir = path.resolve(root, "evidence/interaction-stage4b-screenshots");
const manifest = JSON.parse(await fsp.readFile(path.resolve(root, "prototype-manifest.json"), "utf8"));
const inScope = (id) => /^A-05-(?:0[1-9]|1[0-3])$/.test(id) || /^A-06-(?:0[1-9]|1[0-8])$/.test(id) || /^A-07-0[1-8]$/.test(id);
const adminPages = manifest.pages.filter((item) => inScope(item.id)).map((item) => item.id);
const defaultScenario = (pageId) => (manifest.scenarios.find((scenario) => scenario.pageId === pageId)?.id || `${pageId}:normal`).split(":").slice(1).join(":");
async function loadPlaywright() { const roots = [process.env.PROTOTYPE_NODE_MODULES, ...(process.env.NODE_PATH || "").split(path.delimiter), path.join(root, "node_modules"), path.join(os.homedir(), ".cache", "codex-runtimes", "codex-primary-runtime", "dependencies", "node", "node_modules")].filter(Boolean); for (const base of roots) { const entry = path.join(base, "playwright", "index.mjs"); if (fs.existsSync(entry)) return import(pathToFileURL(entry).href); } throw new Error("Playwright unavailable"); }
const executablePath = ["C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"].find(fs.existsSync);
const { chromium } = await loadPlaywright(); const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
const context = await browser.newContext({ viewport: { width: 1440, height: 1100 } }); const page = await context.newPage(); page.setDefaultTimeout(5000);
const consoleErrors = []; const pageErrors = []; const httpFailures = [];
page.on("console", (message) => { if (message.type() === "error") consoleErrors.push({ text: message.text(), location: message.location() }); });
page.on("pageerror", (error) => pageErrors.push(error.message)); page.on("response", (response) => { if (response.status() >= 400) httpFailures.push({ status: response.status(), url: response.url() }); });
await fsp.mkdir(screenshotDir, { recursive: true });
const checks = []; const contains = (outer, inner) => outer && inner && inner.x >= outer.x - 1 && inner.y >= outer.y - 1 && inner.x + inner.width <= outer.x + outer.width + 1 && inner.y + inner.height <= outer.y + outer.height + 1; const noIntersection = (a, b) => !a || !b || a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y;

for (const pageId of adminPages) {
  await page.goto(`${baseUrl}/#/page/${pageId}?scenario=${encodeURIComponent(defaultScenario(pageId))}&seed=stage4b`, { waitUntil: "domcontentloaded" }); await page.locator(`[data-page-id="${pageId}"]`).waitFor();
  for (const viewport of ["1280", "1440", "1600", "1920"]) {
    await page.locator(`[data-control-id="REVIEW-VIEWPORT-${viewport}"]`).click();
    const frame = page.locator(".desktop-frame"); const frameBox = await frame.boundingBox(); const actualWidth = Math.round(frameBox?.width || 0); const product = frame.locator(`[data-page-id="${pageId}"]`); const productOverflow = await product.evaluate((node) => Math.max(0, node.scrollWidth - node.clientWidth)); const fixedEscape = await product.evaluate((node) => [...node.querySelectorAll("*")].filter((item) => getComputedStyle(item).position === "fixed").length); const pass = Math.abs(actualWidth - Number(viewport)) <= 1 && productOverflow <= 1 && fixedEscape === 0;
    checks.push({ pageId, viewport, expectedWidth: Number(viewport), actualWidth, productOverflow, fixedEscape, status: pass ? "pass" : "fail" });
  }
}

await page.goto(`${baseUrl}/#/page/A-05-02?scenario=normal&seed=stage4b`, { waitUntil: "domcontentloaded" }); await page.locator('[data-control-id="REVIEW-VIEWPORT-1440"]').click(); await page.locator('[data-control-id="A-05-02-CTL-22"]').click();
const frameBox = await page.locator(".desktop-frame").boundingBox(); const surfaceBox = await page.locator(".stage4b-surface").boundingBox(); const focusedInDialog = await page.evaluate(() => document.activeElement?.closest?.(".stage4b-surface") !== null); checks.push({ pageId: "A-05-02", viewport: "1440-dialog", contained: contains(frameBox, surfaceBox), focusedInDialog, status: contains(frameBox, surfaceBox) && focusedInDialog ? "pass" : "fail" }); await page.locator("[data-stage4b-close]").first().click();
const treeBox = await page.locator(".tree-panel").boundingBox(); const annotationBox = await page.locator(".annotation-panel").boundingBox(); const stageBox = await page.locator(".canvas-stage").boundingBox(); checks.push({ pageId: "A-05-02", viewport: "1440-review-shell", canvasVsTree: noIntersection(stageBox, treeBox), canvasVsAnnotation: noIntersection(stageBox, annotationBox), status: noIntersection(stageBox, treeBox) && noIntersection(stageBox, annotationBox) ? "pass" : "fail" });
await page.locator('[data-control-id="REVIEW-MODE-TOGGLE"]').click(); const experience = { treeHidden: !(await page.locator(".tree-panel").isVisible()), annotationHidden: !(await page.locator(".annotation-panel").isVisible()), scenarioHidden: !(await page.locator(".scenario-strip").isVisible()) }; checks.push({ pageId: "A-05-02", viewport: "experience-mode", ...experience, status: Object.values(experience).every(Boolean) ? "pass" : "fail" }); await page.locator('[data-control-id="REVIEW-MODE-TOGGLE"]').click();

const screenshots = [
  ["A-05-02", "normal", "A-05-02-report-return.png", "A-05-02-CTL-22"], ["A-05-05", "merchant-rejected", "A-05-05-replacement.png", "A-05-05-CTL-08"], ["A-05-06", "normal", "A-05-06-preorder.png", "A-05-06-CTL-17"],
  ["A-06-02", "normal", "A-06-02-order.png", "A-06-02-CTL-22"], ["A-06-07", "normal", "A-06-07-split.png", "A-06-07-CTL-17"], ["A-06-13", "normal", "A-06-13-gate.png", "A-06-13-CTL-22"],
  ["A-06-17", "normal", "A-06-17-variation.png", "A-06-17-CTL-21"], ["A-06-18", "normal", "A-06-18-remediation.png", "A-06-18-CTL-13"], ["A-07-04", "normal", "A-07-04-dispatch.png", "A-07-04-CTL-22"]
];
for (const [pageId, scenario, filename, controlId] of screenshots) { await page.goto(`${baseUrl}/#/page/${pageId}?scenario=${scenario}&seed=stage4b`, { waitUntil: "domcontentloaded" }); await page.locator('[data-control-id="REVIEW-VIEWPORT-1440"]').click(); await page.locator(`[data-control-id="${controlId}"]`).click(); await page.locator(".desktop-frame").screenshot({ path: path.join(screenshotDir, filename) }); }

const failed = checks.filter((item) => item.status === "fail"); const report = { schemaVersion: "1.0", stage: "interaction-stage-4b-admin-responsive-browser", generatedAt: new Date().toISOString(), checkedPages: adminPages.length, viewportChecks: adminPages.length * 4, passed: checks.length - failed.length, failed: failed.length, consoleErrors, pageErrors, httpFailures, screenshots: screenshots.map(([, , filename]) => `evidence/interaction-stage4b-screenshots/${filename}`), checks };
await fsp.writeFile(output, `${JSON.stringify(report, null, 2)}\n`, "utf8"); console.log(JSON.stringify({ pages: report.checkedPages, viewportChecks: report.viewportChecks, passed: report.passed, failed: report.failed, consoleErrors: consoleErrors.length, pageErrors: pageErrors.length, httpFailures: httpFailures.length, screenshots: report.screenshots.length }, null, 2)); await browser.close(); if (failed.length || consoleErrors.length || pageErrors.length || httpFailures.length) process.exitCode = 1;
