import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = process.cwd();
const manifest = JSON.parse(await readFile(resolve(root, "prototype-manifest.json"), "utf8"));
const scope = /^A-(05-(0[1-9]|1[0-3])|06-(0[1-9]|1[0-8])|07-0[1-8])$/;
const pages = manifest.pages.filter((page) => scope.test(page.id));
const pageIds = new Set(pages.map((page) => page.id));
const materialControls = manifest.controls.filter((control) => pageIds.has(control.pageId) && control.controlType === "material-control");
const existing = materialControls.filter((control) => control.currentStatus === "implemented-evidence-derived");
const pending = materialControls.filter((control) => control.currentStatus === "interaction-pending");
const tests = pending.map((control) => {
  const destination = control.expectedResult?.expectedPageId || control.expectedPageId || null;
  return {
    id: `S4B-${control.id}`, stage: "interaction-stage-4b-admin-measurement-order-dispatch", pageId: control.pageId, scenario: "normal",
    startPath: `/#/page/${control.pageId}?scenario=normal&seed=stage4b`, controlId: control.id, action: "click",
    expectedContract: control.expectedResult?.documentedResult,
    expect: destination ? { pageId: destination } : { pageId: control.pageId, dialogText: `操作：${control.label}` },
    forbid: { genericSuccessToastOnly: true }
  };
});
const classification = { scopedPages: pages.length, scopedScenarios: pages.reduce((sum, page) => sum + page.scenarioIds.length, 0), materialControls: materialControls.length, existingEvidenceDerived: existing.length, stage4bCandidateControls: pending.length, displayRecordsReclassified: 0, rule: "保留 A-05～A-07 全部 material-control；不删除、合并或降级控件。" };
const contract = { schemaVersion: "1.0", stage: "interaction-stage-4b-admin-measurement-order-dispatch", baseUrl: "http://127.0.0.1:4173", resetPath: "/#/page/A-05-07?seed=stage4b&reset=1", classification, tests };
const rows = pages.map((page) => { const controls = materialControls.filter((control) => control.pageId === page.id); return `| ${page.id} | ${page.name} | ${page.scenarioIds.length} | ${controls.length} | ${controls.filter((control) => control.currentStatus === "implemented-evidence-derived").length} | ${controls.filter((control) => control.currentStatus === "interaction-pending").length} |`; });
const md = `# 交互阶段 4B｜后台测量、订单履约与派单控件母集\n\n- 持久页面：${classification.scopedPages}\n- 同页场景：${classification.scopedScenarios}\n- 材料控件：${classification.materialControls}\n- 既有证据：${classification.existingEvidenceDerived}\n- 本轮新增合同：${classification.stage4bCandidateControls}\n- 降数：0\n\n| 页面 | 名称 | 场景 | 控件 | 既有证据 | 本轮候选 |\n|---|---|---:|---:|---:|---:|\n${rows.join("\n")}\n`;
await writeFile(resolve(root, "runtime-contract-stage4b-admin.json"), `${JSON.stringify(contract, null, 2)}\n`, "utf8");
await writeFile(resolve(root, "docs/交互阶段4B后台控件母集与合同索引.md"), md, "utf8");
console.log(JSON.stringify(classification, null, 2));

