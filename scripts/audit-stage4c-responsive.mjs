import fs from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd(); const baseUrl = "http://127.0.0.1:4173";
const output = path.resolve(root, "evidence/interaction-stage4c-browser-qa.json");
const screenshotDir = path.resolve(root, "evidence/interaction-stage4c-screenshots");
const manifest = JSON.parse(await fsp.readFile(path.resolve(root, "prototype-manifest.json"), "utf8"));
const inScope = (id) => /^A-08-(?:0[1-9]|1[0-6])$/.test(id) || /^A-09-(?:0[1-9]|1[0-5])$/.test(id);
const adminPages = manifest.pages.filter((item) => inScope(item.id)).map((item) => item.id);
const defaultScenario = (pageId) => (manifest.scenarios.find((scenario) => scenario.pageId === pageId)?.id || `${pageId}:normal`).split(":").slice(1).join(":");
async function loadPlaywright() { const roots = [process.env.PROTOTYPE_NODE_MODULES, ...(process.env.NODE_PATH || "").split(path.delimiter), path.join(root, "node_modules"), path.join(os.homedir(), ".cache", "codex-runtimes", "codex-primary-runtime", "dependencies", "node", "node_modules")].filter(Boolean); for (const base of roots) { const entry = path.join(base, "playwright", "index.mjs"); if (fs.existsSync(entry)) return import(pathToFileURL(entry).href); } throw new Error("Playwright unavailable"); }
const executablePath = ["C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"].find(fs.existsSync);
const { chromium } = await loadPlaywright(); const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
const context = await browser.newContext({ viewport: { width: 1440, height: 1100 } }); const page = await context.newPage(); page.setDefaultTimeout(7000);
const consoleErrors = []; const pageErrors = []; const httpFailures = [];
page.on("console", (message) => { if (message.type() === "error") consoleErrors.push({ text: message.text(), location: message.location() }); });
page.on("pageerror", (error) => pageErrors.push(error.message)); page.on("response", (response) => { if (response.status() >= 400 && !response.url().endsWith("/__stage4c_missing__")) httpFailures.push({ status: response.status(), url: response.url() }); });
await fsp.mkdir(screenshotDir, { recursive: true });
const checks = []; const contains = (outer, inner) => outer && inner && inner.x >= outer.x - 1 && inner.y >= outer.y - 1 && inner.x + inner.width <= outer.x + outer.width + 1 && inner.y + inner.height <= outer.y + outer.height + 1;

for (const pageId of adminPages) {
  await page.goto(`${baseUrl}/#/page/${pageId}?scenario=${encodeURIComponent(defaultScenario(pageId))}&seed=stage4c`, { waitUntil: "domcontentloaded" }); await page.locator(`[data-page-id="${pageId}"]`).waitFor();
  for (const viewport of ["1280", "1440", "1600", "1920"]) {
    await page.locator(`[data-control-id="REVIEW-VIEWPORT-${viewport}"]`).click();
    const frame = page.locator(".desktop-frame"); const frameBox = await frame.boundingBox(); const actualWidth = Math.round(frameBox?.width || 0); const product = frame.locator(`[data-page-id="${pageId}"]`); const productOverflow = await product.evaluate((node) => Math.max(0, node.scrollWidth - node.clientWidth)); const fixedEscape = await product.evaluate((node) => [...node.querySelectorAll("*")].filter((item) => getComputedStyle(item).position === "fixed").length); const bound = Number(await product.getAttribute("data-stage4c-bound-controls")); const expectedBound = manifest.controls.filter((control) => control.pageId === pageId && control.controlType === "material-control").length;
    const pass = Math.abs(actualWidth - Number(viewport)) <= 1 && productOverflow <= 1 && fixedEscape === 0 && bound === expectedBound;
    checks.push({ pageId, viewport, expectedWidth: Number(viewport), actualWidth, productOverflow, fixedEscape, boundControls: bound, expectedControls: expectedBound, status: pass ? "pass" : "fail" });
  }
}

await page.goto(`${baseUrl}/#/page/A-08-05?scenario=normal&seed=stage4c`, { waitUntil: "domcontentloaded" }); await page.locator('[data-page-id="A-08-05"]').waitFor(); await page.locator('[data-control-id="A-08-05-CTL-22"]').click(); const productBox = await page.locator('[data-page-id="A-08-05"]').boundingBox(); const surfaceBox = await page.locator('.stage4c-surface').boundingBox(); checks.push({ pageId: "A-08-05", viewport: "surface-containment", productBox, surfaceBox, status: contains(productBox, surfaceBox) ? "pass" : "fail" });
await page.locator('[data-stage4c-close]').first().click();
const shellReview = { tree: await page.locator('.tree-panel').isVisible(), scenario: await page.locator('.scenario-strip').isVisible(), annotation: await page.locator('.annotation-panel').isVisible() };
checks.push({ pageId: "A-08-05", viewport: "1440-review-shell", ...shellReview, status: shellReview.tree && shellReview.scenario && shellReview.annotation ? "pass" : "fail" });
await page.locator('[data-control-id="REVIEW-MODE-TOGGLE"]').click(); await page.waitForTimeout(100);
const experience = { treeHidden: !(await page.locator('.tree-panel').isVisible().catch(() => false)), scenarioHidden: !(await page.locator('.scenario-strip').isVisible().catch(() => false)), annotationHidden: !(await page.locator('.annotation-panel').isVisible().catch(() => false)) };
checks.push({ pageId: "A-08-05", viewport: "experience-mode", ...experience, status: experience.treeHidden && experience.scenarioHidden && experience.annotationHidden ? "pass" : "fail" });
const missingResponse = await page.request.get(`${baseUrl}/__stage4c_missing__`); checks.push({ pageId: "server", viewport: "404", statusCode: missingResponse.status(), status: missingResponse.status() === 404 ? "pass" : "fail" });
for (const [pageId, fileName] of [["A-08-14", "stage4c-finance-dashboard-1440.png"], ["A-09-02", "stage4c-referral-graph-1440.png"], ["A-09-15", "stage4c-wallet-ledger-1440.png"]]) { await page.goto(`${baseUrl}/#/page/${pageId}?scenario=${encodeURIComponent(defaultScenario(pageId))}&seed=stage4c`, { waitUntil: "domcontentloaded" }); await page.locator(`[data-page-id="${pageId}"]`).waitFor(); await page.screenshot({ path: path.join(screenshotDir, fileName), fullPage: true }); }
await browser.close();
const failedChecks = checks.filter((item) => item.status !== "pass"); const report = { schemaVersion: "1.0", stage: "interaction-stage-4c-admin-finance-referral", generatedAt: new Date().toISOString(), pageCount: adminPages.length, viewportChecks: adminPages.length * 4, checks, consoleErrors, pageErrors, httpFailures, passed: failedChecks.length === 0 && consoleErrors.length === 0 && pageErrors.length === 0 && httpFailures.length === 0, failedChecks };
await fsp.writeFile(output, `${JSON.stringify(report, null, 2)}\n`, "utf8"); console.log(JSON.stringify({ output, pageCount: report.pageCount, checks: checks.length, failedChecks: failedChecks.length, consoleErrors: consoleErrors.length, pageErrors: pageErrors.length, httpFailures: httpFailures.length, passed: report.passed }, null, 2)); if (!report.passed) process.exitCode = 1;
