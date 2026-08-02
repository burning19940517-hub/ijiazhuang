import fs from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd(); const baseUrl = "http://127.0.0.1:4173"; const output = path.resolve(root, "evidence/interaction-stage5-browser-qa.json");
const manifest = JSON.parse(await fsp.readFile(path.resolve(root, "prototype-manifest.json"), "utf8"));
async function loadPlaywright() { const roots = [process.env.PROTOTYPE_NODE_MODULES, ...(process.env.NODE_PATH || "").split(path.delimiter), path.join(root, "node_modules"), path.join(os.homedir(), ".cache", "codex-runtimes", "codex-primary-runtime", "dependencies", "node", "node_modules")].filter(Boolean); for (const base of roots) { const entry = path.join(base, "playwright", "index.mjs"); if (fs.existsSync(entry)) return import(pathToFileURL(entry).href); } throw new Error("Playwright unavailable"); }
const executablePath = ["C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"].find(fs.existsSync); const { chromium } = await loadPlaywright(); const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) }); const context = await browser.newContext({ viewport: { width: 1440, height: 1100 } }); const page = await context.newPage(); page.setDefaultTimeout(8000);
const consoleErrors = [], pageErrors = [], httpFailures = [], checks = []; page.on("console", (message) => { if (message.type() === "error") consoleErrors.push({ text: message.text(), location: message.location() }); }); page.on("pageerror", (error) => pageErrors.push(error.message)); page.on("response", (response) => { if (response.status() >= 400 && !response.url().includes("__stage5_missing__")) httpFailures.push({ status: response.status(), url: response.url() }); });
const scenario = (pageId) => manifest.scenarios.find((item) => item.pageId === pageId)?.id?.split(":").slice(1).join(":") || "normal";
const contains = (outer, inner) => !inner || (outer && inner.x >= outer.x - 1 && inner.y >= outer.y - 1 && inner.x + inner.width <= outer.x + outer.width + 1 && inner.y + inner.height <= outer.y + outer.height + 1);
async function open(pageId) { const chosen = scenario(pageId); await page.goto(`${baseUrl}/#/page/${pageId}?scenario=${encodeURIComponent(chosen)}&seed=stage5`, { waitUntil: "domcontentloaded" }); await page.locator(`[data-page-id="${pageId}"]`).waitFor(); }

for (const item of manifest.pages) {
  try { await open(item.id); const roots = await page.locator(`[data-page-id="${item.id}"]`).count(); const stage = await page.locator(`[data-page-id="${item.id}"]`).getAttribute("data-stage5-runtime"); checks.push({ id: `PAGE-${item.id}`, pageId: item.id, kind: "all-page-load", roots, stage, status: roots === 1 && stage === "cross-role-connected" ? "pass" : "fail" }); }
  catch (error) { checks.push({ id: `PAGE-${item.id}`, pageId: item.id, kind: "all-page-load", status: "fail", error: error.message }); }
}

const mobilePages = ["C-01", "C-07-03", "C-08-03", "C-09-03", "C-14", "C-16-04", "C-18", "C-20-05", "T-02", "T-05", "T-07", "T-09-02", "T-11-01", "T-15-02"];
for (const pageId of mobilePages) {
  await open(pageId);
  for (const viewport of ["375", "390", "430", "desktop"]) {
    await page.locator(`[data-control-id="REVIEW-VIEWPORT-${viewport}"]`).click(); await page.waitForTimeout(60);
    const frame = page.locator(".phone-frame"); const product = page.locator(`[data-page-id="${pageId}"]`); const frameBox = await frame.boundingBox(); const metrics = await product.evaluate((node) => ({ clientWidth: node.clientWidth, scrollWidth: node.scrollWidth }));
    const bars = []; for (const selector of [".bottom-nav", ".chat-composer", ".stage5-overlay"]) for (const box of await page.locator(selector).evaluateAll((nodes) => nodes.filter((node) => getComputedStyle(node).display !== "none").map((node) => { const r = node.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; }))) bars.push({ selector, box, contained: contains(frameBox, box) });
    const expected = viewport === "desktop" ? 780 : Number(viewport); const pass = Math.abs(frameBox.width - expected) <= 3 && metrics.scrollWidth <= metrics.clientWidth + 2 && bars.every((item) => item.contained);
    checks.push({ id: `RESP-${pageId}-${viewport}`, pageId, kind: "mobile-responsive", viewport: viewport === "desktop" ? 780 : Number(viewport), frameWidth: frameBox.width, overflow: metrics.scrollWidth - metrics.clientWidth, bars, status: pass ? "pass" : "fail" });
  }
}

const adminPages = ["A-05-11", "A-06-02", "A-07-02", "A-08-05", "A-09-04", "A-10-03", "A-12-08"];
for (const pageId of adminPages) {
  await open(pageId);
  for (const viewport of ["1280", "1440", "1600", "1920"]) {
    await page.locator(`[data-control-id="REVIEW-VIEWPORT-${viewport}"]`).click(); await page.waitForTimeout(60);
    const frame = page.locator(".desktop-frame"); const product = page.locator(`[data-page-id="${pageId}"]`); const frameBox = await frame.boundingBox(); const metrics = await product.evaluate((node) => ({ clientWidth: node.clientWidth, scrollWidth: node.scrollWidth })); const pass = Math.abs(frameBox.width - Number(viewport)) <= 3 && metrics.scrollWidth <= metrics.clientWidth + 2;
    checks.push({ id: `RESP-${pageId}-${viewport}`, pageId, kind: "admin-responsive", viewport: Number(viewport), frameWidth: frameBox.width, overflow: metrics.scrollWidth - metrics.clientWidth, status: pass ? "pass" : "fail" });
  }
}

await open("C-14"); const review = { tree: await page.locator(".tree-panel").isVisible(), scenario: await page.locator(".scenario-strip").isVisible(), annotation: await page.locator(".annotation-panel").isVisible() }; checks.push({ id: "SHELL-REVIEW", kind: "review-shell", ...review, status: Object.values(review).every(Boolean) ? "pass" : "fail" }); await page.locator('[data-control-id="REVIEW-MODE-TOGGLE"]').click(); await page.waitForTimeout(80); const experience = { treeHidden: !(await page.locator(".tree-panel").isVisible().catch(() => false)), scenarioHidden: !(await page.locator(".scenario-strip").isVisible().catch(() => false)), annotationHidden: !(await page.locator(".annotation-panel").isVisible().catch(() => false)) }; checks.push({ id: "SHELL-EXPERIENCE", kind: "experience-shell", ...experience, status: Object.values(experience).every(Boolean) ? "pass" : "fail" });
const missing = await page.request.get(`${baseUrl}/__stage5_missing__`); checks.push({ id: "HTTP-404", kind: "http", actual: missing.status(), status: missing.status() === 404 ? "pass" : "fail" });
await browser.close(); const failedChecks = checks.filter((item) => item.status !== "pass"); const report = { schemaVersion: "1.0", stage: "interaction-stage-5-browser-responsive", generatedAt: new Date().toISOString(), counts: { pages: manifest.pages.length, allPageLoads: manifest.pages.length, mobileResponsive: mobilePages.length * 4, adminResponsive: adminPages.length * 4, shell: 2, http: 1 }, checks, failedChecks, consoleErrors, pageErrors, httpFailures, passed: failedChecks.length === 0 && consoleErrors.length === 0 && pageErrors.length === 0 && httpFailures.length === 0 };
await fsp.writeFile(output, `${JSON.stringify(report, null, 2)}\n`, "utf8"); console.log(JSON.stringify({ output, checks: checks.length, failed: failedChecks.length, consoleErrors: consoleErrors.length, pageErrors: pageErrors.length, httpFailures: httpFailures.length, passed: report.passed }, null, 2)); if (!report.passed) process.exitCode = 1;
