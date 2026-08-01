import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildManifest } from "../src/data.js";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const sourceDir = resolve(projectRoot, "src");
const distDir = resolve(projectRoot, "dist");
const manifestPath = resolve(projectRoot, "prototype-manifest.json");

await rm(distDir, { recursive: true, force: true });
await mkdir(distDir, { recursive: true });
await cp(sourceDir, distDir, { recursive: true });

const manifest = buildManifest();
const manifestText = `${JSON.stringify(manifest, null, 2)}\n`;
await writeFile(manifestPath, manifestText, "utf8");
await writeFile(resolve(distDir, "prototype-manifest.json"), manifestText, "utf8");

const html = await readFile(resolve(distDir, "index.html"), "utf8");
if (!html.includes('charset="UTF-8"')) {
  throw new Error("index.html 必须声明 UTF-8。");
}

console.log(`Build complete: ${distDir}`);
console.log(`Manifest: ${manifestPath}`);
console.log(`Pages: ${manifest.pages.length}; UI complete: ${manifest.pages.filter((page) => page.uiStatus === "ui-complete").length}`);
