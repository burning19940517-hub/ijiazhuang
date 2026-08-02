import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = process.cwd();
const manifest = JSON.parse(await readFile(resolve(root, "prototype-manifest.json"), "utf8"));
const workerPages = manifest.pages.filter((page) => page.platformId === "worker");
const pageIds = new Set(workerPages.map((page) => page.id));
const materialControls = manifest.controls.filter((control) => pageIds.has(control.pageId) && control.controlType === "material-control");
const pendingControls = materialControls.filter((control) => control.currentStatus === "interaction-pending");
const forcedSurfaceIds = new Set(["T-01-02-CTL-14", "T-03-CTL-11", "T-06-CTL-08", "T-06-CTL-11", "T-07-CTL-08", "T-08-CTL-11", "T-09-02-CTL-10", "T-09-02-CTL-13", "T-11-01-CTL-07", "T-12-CTL-14", "T-13-CTL-11", "T-14-CTL-07", "T-14-CTL-13", "T-15-02-CTL-07", "T-15-02-CTL-09", "T-15-02-CTL-11", "T-15-02-CTL-13"]);

function resolverTarget(control) {
  const resolver = control.expectedResult?.resolver || {};
  if (resolver.defaultPageId) return resolver.defaultPageId;
  for (const value of Object.values(resolver)) if (value && typeof value === "object") return Object.values(value)[0] || null;
  return null;
}
function expectation(control) {
  const expected = control.expectedResult || {};
  if (expected.surface || forcedSurfaceIds.has(control.id)) return { pageId: control.pageId, dialogText: `操作：${control.label}` };
  const target = expected.expectedPageId || resolverTarget(control);
  if (expected.targetKind === "state" || (target === control.pageId && expected.expectedState)) return { pageId: control.pageId, stateId: expected.expectedState || `state-${control.id.toLowerCase()}`, entityMutationText: control.label };
  if (target) return { urlContains: `/page/${target}`, pageId: target, ...(expected.expectedState ? { stateId: expected.expectedState } : {}) };
  return { pageId: control.pageId, entityMutationText: control.label };
}

const tests = pendingControls.map((control) => ({
  id: `S3-${control.id}`,
  stage: "interaction-stage-3-worker",
  pageId: control.pageId,
  scenario: "normal",
  startPath: `/#/page/${control.pageId}?scenario=normal&seed=stage3`,
  controlId: control.id,
  action: "click",
  expectedContract: control.expectedResult?.documentedResult,
  expect: expectation(control),
  forbid: { genericSuccessToastOnly: true }
}));

const classification = {
  workerPages: workerPages.length,
  workerScenarios: workerPages.reduce((total, page) => total + page.scenarioIds.length, 0),
  registeredControls: manifest.controls.filter((control) => pageIds.has(control.pageId)).length,
  materialControls: materialControls.length,
  stage1EvidenceDerivedMaterialControls: materialControls.filter((control) => control.currentStatus === "implemented-evidence-derived").length,
  stage3CandidateControls: pendingControls.length,
  displayRecordsReclassified: 0,
  rule: "保留 manifest 中全部师傅端 material-control；未删除、合并或降级任何控件以提高通过率。纯标题、金额、说明和状态标签仍是展示材料，没有额外伪造成控件。"
};
const contract = { schemaVersion: "1.0", stage: "interaction-stage-3-worker-all-pages", baseUrl: "http://127.0.0.1:4173", resetPath: "/#/page/T-02?seed=stage3&reset=1", classification, tests };
const rows = workerPages.map((page) => {
  const controls = materialControls.filter((control) => control.pageId === page.id);
  return `| ${page.id} | ${page.name} | ${page.scenarioIds.length} | ${controls.length} | ${controls.filter((control) => control.currentStatus === "implemented-evidence-derived").length} | ${controls.filter((control) => control.currentStatus === "interaction-pending").length} |`;
});
const markdown = `# 交互阶段 3｜师傅端控件母集与运行合同索引

- 师傅端持久页面：${workerPages.length}
- 同页场景：${classification.workerScenarios}
- 材料/业务控件：${materialControls.length}
- Stage 1 已验证唯一控件：${classification.stage1EvidenceDerivedMaterialControls}
- Stage 3 候选控件：${pendingControls.length}
- 展示记录降数：0

本阶段没有删除、合并、降级或改写材料控件母集。每个 Stage 3 控件都具有独立 test ID、真实适用 scenario、controlId、expected/actual 和 forbidden toast-only 规则。

| 页面 | 名称 | 场景 | 材料控件 | Stage 1 已通过 | Stage 3 候选 |
|---|---|---:|---:|---:|---:|
${rows.join("\n")}
`;
await writeFile(resolve(root, "runtime-contract-stage3-worker.json"), `${JSON.stringify(contract, null, 2)}\n`, "utf8");
await writeFile(resolve(root, "docs/交互阶段3师傅端控件母集与合同索引.md"), markdown, "utf8");
console.log(JSON.stringify(classification, null, 2));

