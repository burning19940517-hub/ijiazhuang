import fs from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const baseUrl = "http://127.0.0.1:4173";
const output = path.resolve(root, "evidence/interaction-stage3-browser-qa.json");
const screenshotDir = path.resolve(root, "evidence/interaction-stage3-screenshots");
const manifest = JSON.parse(await fsp.readFile(path.resolve(root, "prototype-manifest.json"), "utf8"));
const workerPages = manifest.pages.filter((item) => /^T-/.test(item.id) && item.status !== "alias" && item.status !== "deferred").map((item) => item.id);
const defaultScenario = (pageId) => (manifest.scenarios.find((scenario) => scenario.pageId === pageId)?.id || `${pageId}:normal`).split(":").slice(1).join(":");

async function loadPlaywright() {
  const roots = [process.env.PROTOTYPE_NODE_MODULES, ...(process.env.NODE_PATH || "").split(path.delimiter), path.join(root, "node_modules"), path.join(os.homedir(), ".cache", "codex-runtimes", "codex-primary-runtime", "dependencies", "node", "node_modules")].filter(Boolean);
  for (const base of roots) { const entry = path.join(base, "playwright", "index.mjs"); if (fs.existsSync(entry)) return import(pathToFileURL(entry).href); }
  throw new Error("Playwright unavailable");
}
async function ensureServer() {
  try { const response = await fetch(baseUrl); if (response.ok) return null; } catch {}
  const child = spawn(process.execPath, ["scripts/serve.mjs"], { cwd: root, stdio: "ignore", windowsHide: true });
  for (let attempt = 0; attempt < 40; attempt += 1) { await new Promise((resolve) => setTimeout(resolve, 150)); try { const response = await fetch(baseUrl); if (response.ok) return child; } catch {} }
  child.kill(); throw new Error("local server failed to start");
}
const server = await ensureServer();
const { chromium } = await loadPlaywright();
const executablePath = ["C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"].find(fs.existsSync);
const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
const context = await browser.newContext({ viewport: { width: 1440, height: 1100 }, deviceScaleFactor: 1 });
const page = await context.newPage();
page.setDefaultTimeout(4000);
const consoleErrors = []; const pageErrors = []; const httpFailures = [];
page.on("console", (message) => { if (message.type() === "error") consoleErrors.push({ text: message.text(), location: message.location() }); });
page.on("pageerror", (error) => pageErrors.push(error.message));
page.on("response", (response) => { if (response.status() >= 400) httpFailures.push({ status: response.status(), url: response.url() }); });
await fsp.mkdir(screenshotDir, { recursive: true });

const viewports = ["375", "390", "430", "desktop"];
const checks = [];
const contains = (outer, inner) => !inner || (inner.x >= outer.x - 1 && inner.y >= outer.y - 1 && inner.x + inner.width <= outer.x + outer.width + 1 && inner.y + inner.height <= outer.y + outer.height + 1);
const noIntersection = (a, b) => !a || !b || a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y;

for (const pageId of workerPages) {
  await page.goto(`${baseUrl}/#/page/${pageId}?scenario=${encodeURIComponent(defaultScenario(pageId))}&seed=stage3`, { waitUntil: "domcontentloaded" });
  await page.locator(`[data-page-id="${pageId}"]`).waitFor({ state: "visible" });
  for (const viewport of viewports) {
    const button = page.locator(`[data-control-id="REVIEW-VIEWPORT-${viewport}"]`);
    if (await button.count()) await button.click();
    const frame = page.locator(".phone-frame"); const frameBox = await frame.boundingBox();
    const expectedWidth = viewport === "desktop" ? 780 : Number(viewport); const actualWidth = Math.round(frameBox?.width || 0);
    const horizontalOverflow = await frame.evaluate((node) => { const scroll = node.querySelector(".product-scroll") || node; return Math.max(0, scroll.scrollWidth - scroll.clientWidth); });
    const bars = frame.locator('[class*="bottom-nav"], [class*="input-bar"], [class*="composer"], [class*="action-bar"]');
    const barBoxes = [];
    for (let index = 0; index < await bars.count(); index += 1) { const item = bars.nth(index); if (await item.isVisible()) { const box = await item.boundingBox(); if (box) barBoxes.push({ className: await item.getAttribute("class"), contained: contains(frameBox, box) }); } }
    const pass = Math.abs(actualWidth - expectedWidth) <= 1 && horizontalOverflow <= 1 && barBoxes.every((item) => item.contained);
    checks.push({ pageId, viewport: viewport === "desktop" ? "780" : viewport, expectedWidth, actualWidth, horizontalOverflow, bars: barBoxes, status: pass ? "pass" : "fail" });
  }
}

await page.goto(`${baseUrl}/#/page/T-10?scenario=normal&seed=stage3`, { waitUntil: "domcontentloaded" });
const treeBox = await page.locator(".tree-panel").boundingBox(); const annotationBox = await page.locator(".annotation-panel").boundingBox(); const frameBox = await page.locator(".phone-frame").boundingBox();
const nav = page.locator('[class*="bottom-nav"]:visible').last(); const navBox = await nav.count() ? await nav.boundingBox() : null;
checks.push({ pageId: "T-10", viewport: "1440-review-shell", navInPhone: contains(frameBox, navBox), navVsTree: noIntersection(navBox, treeBox), navVsAnnotation: noIntersection(navBox, annotationBox), status: contains(frameBox, navBox) && noIntersection(navBox, treeBox) && noIntersection(navBox, annotationBox) ? "pass" : "fail" });

await page.goto(`${baseUrl}/#/page/T-09-02?scenario=customer-normal&seed=stage3`, { waitUntil: "domcontentloaded" });
const messageFrame = await page.locator(".phone-frame").boundingBox(); const composer = page.locator('[class*="composer"], [class*="input-bar"]').last(); const composerBox = await composer.count() ? await composer.boundingBox() : null;
checks.push({ pageId: "T-09-02", viewport: "1440-review-shell", composerInPhone: contains(messageFrame, composerBox), status: contains(messageFrame, composerBox) ? "pass" : "fail" });

await page.goto(`${baseUrl}/#/page/T-02?scenario=busy&seed=stage3`, { waitUntil: "domcontentloaded" });
await page.locator('[data-control-id="REVIEW-MODE-TOGGLE"]').click();
const experience = { treeHidden: !(await page.locator(".tree-panel").isVisible()), annotationHidden: !(await page.locator(".annotation-panel").isVisible()), scenarioHidden: !(await page.locator(".scenario-strip").isVisible()) };
checks.push({ pageId: "T-02", viewport: "experience-mode", ...experience, status: Object.values(experience).every(Boolean) ? "pass" : "fail" });
await page.locator('[data-control-id="REVIEW-MODE-TOGGLE"]').click();

const screenshots = [
  ["T-01-02", "new-application", "T-01-02-onboarding.png"], ["T-03", "pending", "T-03-dispatch.png"], ["T-06", "work-interrupted", "T-06-work-log.png"],
  ["T-07", "paid-ready", "T-07-variation.png"], ["T-15-02", "draft", "T-15-02-measurement.png"], ["T-09-02", "contact-notice", "T-09-02-contact.png"],
  ["T-11-01", "eligible", "T-11-01-withdrawal.png"], ["T-14", "positive", "T-14-appeal.png"]
];
for (const [pageId, scenario, filename] of screenshots) { await page.goto(`${baseUrl}/#/page/${pageId}?scenario=${scenario}&seed=stage3`, { waitUntil: "domcontentloaded" }); await page.locator('[data-control-id="REVIEW-VIEWPORT-390"]').click(); await page.locator(".phone-frame").screenshot({ path: path.join(screenshotDir, filename) }); }

const failedChecks = checks.filter((item) => item.status === "fail");
const report = { schemaVersion: "1.0", stage: "interaction-stage-3-worker-responsive-browser", generatedAt: new Date().toISOString(), checkedPages: workerPages.length, viewportChecks: workerPages.length * viewports.length, passed: checks.length - failedChecks.length, failed: failedChecks.length, consoleErrors, pageErrors, httpFailures, screenshots: screenshots.map(([, , filename]) => `evidence/interaction-stage3-screenshots/${filename}`), checks };
await fsp.writeFile(output, `${JSON.stringify(report, null, 2)}\n`, "utf8");
await browser.close(); if (server) server.kill();
console.log(JSON.stringify({ pages: report.checkedPages, passed: report.passed, failed: report.failed, consoleErrors: consoleErrors.length, pageErrors: pageErrors.length, httpFailures: httpFailures.length, screenshots: report.screenshots.length }, null, 2));
if (failedChecks.length || consoleErrors.length || pageErrors.length || httpFailures.length) process.exitCode = 1;
