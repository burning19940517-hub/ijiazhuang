import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const manifest = JSON.parse(await readFile(resolve(root, "prototype-manifest.json"), "utf8"));
const customerPages = manifest.pages.filter((page) => page.platformId === "customer");
const pageIds = new Set(customerPages.map((page) => page.id));
const materialControls = manifest.controls.filter((control) => pageIds.has(control.pageId) && control.controlType === "material-control");
const pendingControls = materialControls.filter((control) => control.currentStatus === "interaction-pending");

function resolverTarget(control) {
  const resolver = control.expectedResult?.resolver || {};
  if (resolver.defaultPageId) return resolver.defaultPageId;
  for (const value of Object.values(resolver)) {
    if (value && typeof value === "object") return Object.values(value)[0] || null;
  }
  return null;
}

function expectation(control) {
  const expected = control.expectedResult || {};
  const result = {};
  if (expected.surface) {
    result.pageId = control.pageId;
    result.dialogText = `操作：${control.label}`;
    return result;
  }
  if (expected.targetKind === "state" || (expected.expectedState && expected.expectedPageId === control.pageId)) {
    result.pageId = control.pageId;
    result.stateId = expected.expectedState || `state-${control.id.toLowerCase()}`;
    result.entityMutationText = control.label;
    return result;
  }
  const target = expected.expectedPageId || resolverTarget(control);
  if (target) {
    result.urlContains = `/page/${target}`;
    result.pageId = target;
    if (expected.expectedState) result.stateId = expected.expectedState;
    return result;
  }
  result.pageId = control.pageId;
  result.entityMutationText = control.label;
  return result;
}

const tests = pendingControls.map((control) => ({
  id: `S2-${control.id}`,
  stage: "interaction-stage-2-customer",
  pageId: control.pageId,
  scenario: "normal",
  startPath: `/#/page/${control.pageId}?scenario=normal&seed=stage2`,
  controlId: control.id,
  action: "click",
  expectedContract: control.expectedResult?.documentedResult,
  expect: expectation(control),
  forbid: { genericSuccessToastOnly: true }
}));

const contract = {
  schemaVersion: "1.0",
  stage: "interaction-stage-2-customer-all-pages",
  baseUrl: "http://127.0.0.1:4173",
  resetPath: "/#/page/C-01?seed=stage2&reset=1",
  classification: {
    customerPages: customerPages.length,
    registeredControls: manifest.controls.filter((control) => pageIds.has(control.pageId)).length,
    materialControls: materialControls.length,
    runtimeKernelControls: manifest.controls.filter((control) => pageIds.has(control.pageId) && control.controlType === "runtime-kernel-control").length,
    stage1EvidenceDerivedMaterialControls: materialControls.filter((control) => control.currentStatus === "implemented-evidence-derived").length,
    stage2CandidateControls: pendingControls.length,
    displayRecordsReclassified: 0,
    rule: "保留 manifest 中全部 material-control；纯展示内容未被新建为控件。本阶段没有通过删除或降级控件减少母集。"
  },
  tests
};

const rows = customerPages.map((page) => {
  const controls = materialControls.filter((control) => control.pageId === page.id);
  return `| ${page.id} | ${page.name} | ${controls.length} | ${controls.filter((control) => control.currentStatus === "implemented-evidence-derived").length} | ${controls.filter((control) => control.currentStatus === "interaction-pending").length} |`;
});
const markdown = `# 交互阶段 2｜用户端材料控件分类与运行合同索引\n\n- 用户端持久页：${customerPages.length}\n- manifest 已登记控件：${manifest.controls.filter((control) => pageIds.has(control.pageId)).length}\n- 材料/业务控件：${materialControls.length}\n- 运行内核控件：${manifest.controls.filter((control) => pageIds.has(control.pageId) && control.controlType === "runtime-kernel-control").length}\n- Stage 1 已验证材料控件：${materialControls.filter((control) => control.currentStatus === "implemented-evidence-derived").length}\n- Stage 2 待验证材料控件：${pendingControls.length}\n- 纯展示降数：0\n\n分类规则：保留 manifest 中全部 \`material-control\`；没有为提高通过率删除、降级或合并任何控件。页面中的标题、数值、说明、状态标签和静态媒体仍是展示材料，不额外制造控件。每个 Stage 2 候选控件均有独立 test ID、startPath、controlId、expected 与 forbidden result。\n\n| 页面 | 名称 | 材料控件 | Stage 1 已通过 | Stage 2 候选 |\n|---|---|---:|---:|---:|\n${rows.join("\n")}\n`;

await writeFile(resolve(root, "runtime-contract-stage2-customer.json"), `${JSON.stringify(contract, null, 2)}\n`, "utf8");
await writeFile(resolve(root, "docs/交互阶段2用户端控件分类与合同索引.md"), markdown, "utf8");
console.log(JSON.stringify(contract.classification, null, 2));
