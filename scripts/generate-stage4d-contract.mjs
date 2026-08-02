import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = process.cwd();
const manifest = JSON.parse(await readFile(resolve(root, "prototype-manifest.json"), "utf8"));
const scope = /^A-10-(?:0[1-3]|0[5-9]|1[0-7])$/;
const pages = manifest.pages.filter((page) => scope.test(page.id));
const pageIds = new Set(pages.map((page) => page.id));
const materialControls = manifest.controls.filter((control) => pageIds.has(control.pageId) && control.controlType === "material-control");
const existing = materialControls.filter((control) => control.currentStatus === "implemented-evidence-derived");
const pending = materialControls.filter((control) => control.currentStatus === "interaction-pending");
// Stage 4D is a durable regression contract: after evidence promotion it must
// continue to enumerate the same 509 material controls rather than collapse
// to an empty "pending only" contract.
const tests = materialControls.map((control) => {
  const destination = control.expectedResult?.expectedPageId || control.expectedPageId || null;
  return {
    id: `S4D-${control.id}`, stage: "interaction-stage-4d-admin-support-after-sales", pageId: control.pageId, scenario: "normal",
    startPath: `/#/page/${control.pageId}?scenario=normal&seed=stage4d`, controlId: control.id, action: "click", controlLabel: control.label,
    expectedContract: control.expectedResult?.documentedResult,
    expect: destination ? { pageId: destination } : { pageId: control.pageId, dialogText: `操作：${control.label}` },
    forbid: { genericSuccessToastOnly: true }
  };
});
const classification = { scopedPages: pages.length, scopedScenarios: pages.reduce((sum, page) => sum + page.scenarioIds.length, 0), materialControls: materialControls.length, existingEvidenceDerived: existing.length, stage4dCandidateControls: pending.length, displayRecordsReclassified: 0, retiredPageIds: ["A-10-04"], rule: "保留 A-10 的全部 509 个 material-control；A-10-04 继续迁移至 A-08-05，不新增页面、不降数。" };
const contract = { schemaVersion: "1.0", stage: "interaction-stage-4d-admin-support-after-sales", baseUrl: "http://127.0.0.1:4173", resetPath: "/#/page/A-10-01?seed=stage4d&reset=1", classification, tests };
const rows = pages.map((page) => { const controls = materialControls.filter((control) => control.pageId === page.id); return `| ${page.id} | ${page.name} | ${page.scenarioIds.length} | ${controls.length} | ${controls.filter((control) => control.currentStatus === "implemented-evidence-derived").length} | ${controls.filter((control) => control.currentStatus === "interaction-pending").length} |`; });
const md = `# 交互阶段 4D｜后台客服、售后、整改与争议控件母集\n\n- 持久页面：${classification.scopedPages}\n- 同页场景：${classification.scopedScenarios}\n- 材料控件：${classification.materialControls}\n- 既有证据：${classification.existingEvidenceDerived}\n- 本轮新增合同：${classification.stage4dCandidateControls}\n- 降数：0\n- A-10-04：退场迁移到 A-08-05，不属于本包页面树。\n\n| 页面 | 名称 | 场景 | 控件 | 既有证据 | 本轮候选 |\n|---|---|---:|---:|---:|---:|\n${rows.join("\n")}\n`;
await writeFile(resolve(root, "runtime-contract-stage4d-admin.json"), `${JSON.stringify(contract, null, 2)}\n`, "utf8");
await writeFile(resolve(root, "docs/交互阶段4D后台控件母集与合同索引.md"), md, "utf8");
console.log(JSON.stringify(classification, null, 2));
