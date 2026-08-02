import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = process.cwd();
const manifest = JSON.parse(await readFile(resolve(root, "prototype-manifest.json"), "utf8"));
const scopePages = manifest.pages.filter((page) => /^A-0[0-4]-/.test(page.id));
const pageIds = new Set(scopePages.map((page) => page.id));
const materialControls = manifest.controls.filter((control) => pageIds.has(control.pageId) && control.controlType === "material-control");
const implemented = materialControls.filter((control) => control.currentStatus === "implemented-evidence-derived");
const pending = materialControls.filter((control) => control.currentStatus === "interaction-pending");
const tests = pending.map((control) => {
  const destination = control.expectedResult?.expectedPageId || control.expectedPageId || null;
  return {
    id: `S4A-${control.id}`,
    stage: "interaction-stage-4a-admin-foundation-governance",
    pageId: control.pageId,
    scenario: "normal",
    startPath: `/#/page/${control.pageId}?scenario=normal&seed=stage4a`,
    controlId: control.id,
    action: "click",
    expectedContract: control.expectedResult?.documentedResult,
    expect: destination ? { pageId: destination } : { pageId: control.pageId, dialogText: `操作：${control.label}` },
    forbid: { genericSuccessToastOnly: true }
  };
});
const classification = {
  scopedPages: scopePages.length,
  scopedScenarios: scopePages.reduce((total, page) => total + page.scenarioIds.length, 0),
  registeredControls: manifest.controls.filter((control) => pageIds.has(control.pageId)).length,
  materialControls: materialControls.length,
  stage1EvidenceDerivedMaterialControls: implemented.length,
  stage4aCandidateControls: pending.length,
  displayRecordsReclassified: 0,
  rule: "保留 A-00～A-04 全部 material-control；未删除、合并或降级任何控件以提高通过率。"
};
const contract = { schemaVersion: "1.0", stage: "interaction-stage-4a-admin-foundation-governance", baseUrl: "http://127.0.0.1:4173", resetPath: "/#/page/A-01-01?seed=stage4a&reset=1", classification, tests };
const rows = scopePages.map((page) => { const controls = materialControls.filter((control) => control.pageId === page.id); return `| ${page.id} | ${page.name} | ${page.scenarioIds.length} | ${controls.length} | ${controls.filter((control) => control.currentStatus === "implemented-evidence-derived").length} | ${controls.filter((control) => control.currentStatus === "interaction-pending").length} |`; });
const markdown = `# 交互阶段 4A｜后台 A-00～A-04 控件母集与运行合同索引

- 持久页面：${scopePages.length}
- 同页场景：${classification.scopedScenarios}
- 材料/业务控件：${materialControls.length}
- Stage 1 已验证控件：${implemented.length}
- Stage 4A 候选控件：${pending.length}
- 展示记录降数：0

每个控件都有独立 test ID、真实适用 Scenario、controlId、expected/actual 与禁止 toast-only 规则。

| 页面 | 名称 | 场景 | 材料控件 | 既有通过 | Stage 4A 候选 |
|---|---|---:|---:|---:|---:|
${rows.join("\n")}
`;
await writeFile(resolve(root, "runtime-contract-stage4a-admin.json"), `${JSON.stringify(contract, null, 2)}\n`, "utf8");
await writeFile(resolve(root, "docs/交互阶段4A后台控件母集与合同索引.md"), markdown, "utf8");
console.log(JSON.stringify(classification, null, 2));
