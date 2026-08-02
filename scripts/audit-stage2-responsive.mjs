import fs from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const baseUrl = "http://127.0.0.1:4173";
const output = path.resolve(root, "evidence/interaction-stage2-browser-qa.json");
const screenshotDir = path.resolve(root, "evidence/interaction-stage2-screenshots");
const manifest = JSON.parse(await fsp.readFile(path.resolve(root, "prototype-manifest.json"), "utf8"));
const defaultScenario = (pageId) => (manifest.scenarios.find((scenario) => scenario.pageId === pageId)?.id || `${pageId}:normal`).split(":").slice(1).join(":");

async function loadPlaywright() {
  const roots = [process.env.PROTOTYPE_NODE_MODULES, ...(process.env.NODE_PATH || "").split(path.delimiter), path.join(root, "node_modules"), path.join(os.homedir(), ".cache", "codex-runtimes", "codex-primary-runtime", "dependencies", "node", "node_modules")].filter(Boolean);
  for (const base of roots) {
    const entry = path.join(base, "playwright", "index.mjs");
    if (fs.existsSync(entry)) return import(pathToFileURL(entry).href);
  }
  throw new Error("Playwright unavailable");
}

async function ensureServer() {
  try { const response = await fetch(baseUrl); if (response.ok) return null; } catch {}
  const child = spawn(process.execPath, ["scripts/serve.mjs"], { cwd: root, stdio: "ignore", windowsHide: true });
  for (let attempt = 0; attempt < 40; attempt += 1) {
    await new Promise((resolve) => setTimeout(resolve, 150));
    try { const response = await fetch(baseUrl); if (response.ok) return child; } catch {}
  }
  child.kill();
  throw new Error("local server failed to start");
}

const server = await ensureServer();
const { chromium } = await loadPlaywright();
const executablePath = ["C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"].find(fs.existsSync);
const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
const context = await browser.newContext({ viewport: { width: 1440, height: 1100 }, deviceScaleFactor: 1 });
const page = await context.newPage();
page.setDefaultTimeout(3500);
const consoleErrors = [];
const pageErrors = [];
const httpFailures = [];
page.on("console", (message) => { if (message.type() === "error") consoleErrors.push({ text: message.text(), location: message.location() }); });
page.on("pageerror", (error) => pageErrors.push(error.message));
page.on("response", (response) => { if (response.status() >= 400) httpFailures.push({ status: response.status(), url: response.url() }); });
await fsp.mkdir(screenshotDir, { recursive: true });

const pages = ["C-01", "C-07-03", "C-10-01", "C-13", "C-14", "C-15", "C-16-02", "C-18", "C-20-05", "C-21-03"];
const viewports = ["375", "390", "430", "desktop"];
const checks = [];
const contains = (outer, inner) => inner.x >= outer.x - 1 && inner.y >= outer.y - 1 && inner.x + inner.width <= outer.x + outer.width + 1 && inner.y + inner.height <= outer.y + outer.height + 1;

for (const pageId of pages) {
  await page.goto(`${baseUrl}/#/page/${pageId}?scenario=${encodeURIComponent(defaultScenario(pageId))}&seed=stage2`, { waitUntil: "domcontentloaded" });
  await page.locator(`[data-page-id="${pageId}"]`).waitFor({ state: "visible" });
  for (const viewport of viewports) {
    console.log(`responsive-check ${pageId} ${viewport}`);
    const button = page.locator(`[data-control-id="REVIEW-VIEWPORT-${viewport}"]`);
    if (await button.count()) await button.click();
    const frame = page.locator(".phone-frame");
    const frameBox = await frame.boundingBox();
    const expectedWidth = viewport === "desktop" ? 780 : Number(viewport);
    const actualWidth = Math.round(frameBox?.width || 0);
    const horizontalOverflow = await frame.evaluate((node) => {
      const scroll = node.querySelector(".product-scroll") || node;
      return Math.max(0, scroll.scrollWidth - scroll.clientWidth);
    });
    const bars = frame.locator('[class*="bottom-nav"], [class*="input-bar"], [class*="composer"]');
    const barBoxes = [];
    for (let index = 0; index < await bars.count(); index += 1) {
      const item = bars.nth(index);
      if (await item.isVisible()) {
        const box = await item.boundingBox();
        if (box) barBoxes.push({ className: await item.getAttribute("class"), box, contained: contains(frameBox, box) });
      }
    }
    const pass = Math.abs(actualWidth - expectedWidth) <= 1 && horizontalOverflow <= 1 && barBoxes.every((item) => item.contained);
    checks.push({ pageId, viewport: viewport === "desktop" ? "780" : viewport, expectedWidth, actualWidth, horizontalOverflow, bars: barBoxes, status: pass ? "pass" : "fail" });
  }
}

await page.goto(`${baseUrl}/#/page/C-13?scenario=normal&seed=stage2`, { waitUntil: "domcontentloaded" });
const treeBox = await page.locator(".tree-panel").boundingBox();
const annotationBox = await page.locator(".annotation-panel").boundingBox();
const c13FrameBox = await page.locator(".phone-frame").boundingBox();
const c13NavBox = await page.locator(".ui5-bottom-nav").boundingBox();
const noIntersection = (a, b) => !a || !b || a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y;
checks.push({ pageId: "C-13", viewport: "1440-review-shell", navInPhone: contains(c13FrameBox, c13NavBox), navVsTree: noIntersection(c13NavBox, treeBox), navVsAnnotation: noIntersection(c13NavBox, annotationBox), status: contains(c13FrameBox, c13NavBox) && noIntersection(c13NavBox, treeBox) && noIntersection(c13NavBox, annotationBox) ? "pass" : "fail" });

await page.goto(`${baseUrl}/#/page/C-14?scenario=worker-normal&seed=stage2`, { waitUntil: "domcontentloaded" });
const c14FrameBox = await page.locator(".phone-frame").boundingBox();
const composerBox = await page.locator(".ui5-input-bar").boundingBox();
const c14TabCount = await page.locator(".ui5-bottom-nav").count();
checks.push({ pageId: "C-14", viewport: "1440-review-shell", globalTabBarCount: c14TabCount, composerInPhone: contains(c14FrameBox, composerBox), status: c14TabCount === 0 && contains(c14FrameBox, composerBox) ? "pass" : "fail" });

await page.goto(`${baseUrl}/#/page/C-01?scenario=normal&seed=stage2`, { waitUntil: "domcontentloaded" });
await page.locator('[data-control-id="REVIEW-MODE-TOGGLE"]').click();
const experience = {
  treeHidden: !(await page.locator(".tree-panel").isVisible()),
  annotationHidden: !(await page.locator(".annotation-panel").isVisible()),
  scenarioHidden: !(await page.locator(".scenario-strip").isVisible())
};
checks.push({ pageId: "C-01", viewport: "experience-mode", ...experience, status: Object.values(experience).every(Boolean) ? "pass" : "fail" });
await page.locator('[data-control-id="REVIEW-MODE-TOGGLE"]').click();

const screenshotPages = [
  ["C-01", "normal", "C-01-home-390.png"],
  ["C-07-03", "whole-complex", "C-07-03-measurement.png"],
  ["C-14", "contact-notice", "C-14-contact-message.png"],
  ["C-16-02", "await-first-payment", "C-16-02-order-refund.png"],
  ["C-18", "reacceptance", "C-18-reacceptance.png"],
  ["C-20-05", "withdrawable", "C-20-05-withdrawal.png"],
  ["C-21-01", "complete", "C-21-01-profile.png"]
];
for (const [pageId, scenario, filename] of screenshotPages) {
  await page.goto(`${baseUrl}/#/page/${pageId}?scenario=${scenario}&seed=stage2`, { waitUntil: "domcontentloaded" });
  await page.locator('[data-control-id="REVIEW-VIEWPORT-390"]').click();
  await page.locator(".phone-frame").screenshot({ path: path.join(screenshotDir, filename) });
}

const failed = checks.filter((item) => item.status === "fail");
const report = {
  schemaVersion: "1.0",
  stage: "interaction-stage-2-customer-responsive-browser",
  generatedAt: new Date().toISOString(),
  checkedPages: pages.length,
  viewportChecks: pages.length * viewports.length,
  passed: checks.length - failed.length,
  failed: failed.length,
  consoleErrors,
  pageErrors,
  httpFailures,
  screenshots: screenshotPages.map(([, , filename]) => `evidence/interaction-stage2-screenshots/${filename}`),
  checks
};
await fsp.writeFile(output, `${JSON.stringify(report, null, 2)}\n`, "utf8");
await browser.close();
if (server) server.kill();
console.log(JSON.stringify({ passed: report.passed, failed: report.failed, consoleErrors: consoleErrors.length, pageErrors: pageErrors.length, httpFailures, screenshots: report.screenshots.length }, null, 2));
if (failed.length || consoleErrors.length || pageErrors.length || httpFailures.length) process.exitCode = 1;
