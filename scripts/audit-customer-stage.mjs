import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  architectureTree,
  buildManifest,
  controlAnnotations,
  implementedPageIds,
  pageDefinitions
} from "../src/data.js";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const expectedCustomerPageIds = [
  "C-LOGIN-01",
  "C-01", "C-02", "C-03", "C-04", "C-05", "C-06",
  "C-07-01", "C-07-02", "C-07-03", "C-07-04", "C-07-05",
  "C-08-01", "C-08-02",
  "C-09-01", "C-09-02", "C-09-03",
  "C-10-01", "C-10-02",
  "C-11-01", "C-11-02", "C-11-03", "C-12", "C-13", "C-14",
  "C-15", "C-16-01", "C-16-02", "C-17", "C-18", "C-19-01", "C-19-02",
  "C-20-01", "C-20-02", "C-20-03", "C-20-04", "C-20-05",
  "C-21-01", "C-21-02", "C-21-03", "C-21-04"
];
const legacyAliases = {
  "C-07": "C-07-01",
  "C-08": "C-08-01",
  "C-09": "C-09-01",
  "C-10": "C-10-01",
  "C-11": "C-11-01",
  "C-16": "C-16-01",
  "C-19": "C-19-01",
  "C-20": "C-20-01",
  "C-21": "C-21-01"
};
const manifest = buildManifest();
const failures = [];
const customerPlatform = architectureTree.find((platform) => platform.id === "customer");
const customerTreePages = customerPlatform.modules.flatMap((module) => module.pages.map((page) => ({ moduleId: module.id, moduleName: module.name, ...page })));
const customerPages = manifest.pages.filter((page) => page.platformId === "customer");
const customerPageIds = customerPages.map((page) => page.id);
const customerPageIdSet = new Set(customerPageIds);
const customerScenarios = manifest.scenarios.filter((scenario) => customerPageIdSet.has(scenario.pageId));
const customerControls = manifest.controls.filter((control) => customerPageIdSet.has(control.pageId));
const customerRuntimeTests = manifest.runtimeTests.filter((test) => customerPageIdSet.has(test.pageId));

function sameMembers(actual, expected) {
  return actual.length === expected.length && expected.every((value) => actual.includes(value));
}

if (!sameMembers(customerPageIds, expectedCustomerPageIds)) failures.push("C端持久页面清单与验收基线不一致");
if (!sameMembers(implementedPageIds.filter((pageId) => pageId.startsWith("C-")), expectedCustomerPageIds)) failures.push("implementedPageIds 中的 C端完成页与基线不一致");
if (new Set(customerPageIds).size !== customerPageIds.length) failures.push("C端存在重复页面 ID");
if (new Set(customerPages.map((page) => page.route)).size !== customerPages.length) failures.push("C端存在重复路由");
if (customerPages.some((page) => page.uiStatus !== "ui-complete" || page.interactionStatus !== "interaction-pending" || page.status !== "incomplete")) failures.push("C端页面阶段状态不诚实");
if (customerPages.some((page) => /placeholder|not-started/i.test(`${page.uiStatus} ${page.status} ${page.name}`))) failures.push("C端存在 placeholder 或 not-started 页面");
if (customerScenarios.length !== 184) failures.push(`C端场景应为184，实际${customerScenarios.length}`);
if (customerControls.length !== 451) failures.push(`C端控件应为451，实际${customerControls.length}`);
if (customerRuntimeTests.length !== 451 || customerRuntimeTests.some((test) => test.status !== "not-run" || test.action !== "not-run" || test.actualResult !== null)) failures.push("C端正式交互测试状态必须全部为 not-run");
if (manifest.pages.some((page) => page.status === "implemented")) failures.push("页面绘制阶段不能声称 implemented");

for (const [legacyId, aliasTarget] of Object.entries(legacyAliases)) {
  if (customerPageIdSet.has(legacyId)) failures.push(`旧 ID ${legacyId} 仍在 C端页面树中`);
  const migration = manifest.idMigrations.find((item) => item.legacyId === legacyId);
  if (!migration || migration.aliasTarget !== aliasTarget) failures.push(`旧 ID ${legacyId} 缺少到 ${aliasTarget} 的迁移映射`);
}

const pageAnnotationKeys = ["objective", "entry", "exits", "role", "objects", "rules", "regions", "responsive", "scenarios"];
const controlAnnotationKeys = ["purpose", "userAction", "expectedResult", "validation", "dataObject", "futureInterface", "recovery", "currentStatus"];
for (const pageId of expectedCustomerPageIds) {
  const definition = pageDefinitions[pageId];
  if (!definition) {
    failures.push(`${pageId} 缺少页面级注释`);
    continue;
  }
  for (const key of pageAnnotationKeys) {
    const value = definition[key];
    if (value == null || value === "" || (Array.isArray(value) && value.length === 0)) failures.push(`${pageId} 页面注释缺少 ${key}`);
  }
  const scenarioIds = definition.scenarios.map((scenario) => scenario.id);
  if (scenarioIds.length < 2 || new Set(scenarioIds).size !== scenarioIds.length) failures.push(`${pageId} 场景数量不足或 ID 重复`);
  const controls = controlAnnotations[pageId] || [];
  if (!controls.length) failures.push(`${pageId} 缺少关键控件注释`);
  if (new Set(controls.map((control) => control.id)).size !== controls.length) failures.push(`${pageId} 控件注释 ID 重复`);
  for (const control of controls) {
    for (const key of controlAnnotationKeys) if (!control[key]) failures.push(`${control.id} 控件注释缺少 ${key}`);
    if (control.currentStatus !== "interaction-pending") failures.push(`${control.id} 未保持 interaction-pending`);
  }
}

const sourceFileByPage = new Map();
for (const id of ["C-01", "C-02", "C-03", "C-04", "C-05"]) sourceFileByPage.set(id, "app.js");
for (const id of ["C-06", "C-07-01", "C-07-02", "C-07-03", "C-07-04", "C-07-05", "C-08-01", "C-08-02"]) sourceFileByPage.set(id, "ui2-pages.js");
for (const id of ["C-09-01", "C-09-02", "C-09-03", "C-10-01", "C-10-02"]) sourceFileByPage.set(id, "ui3-pages.js");
for (const id of ["C-11-01", "C-11-02", "C-11-03", "C-12"]) sourceFileByPage.set(id, "ui4-pages.js");
for (const id of ["C-13", "C-14"]) sourceFileByPage.set(id, "ui5-pages.js");
for (const id of ["C-15", "C-16-01", "C-16-02", "C-17"]) sourceFileByPage.set(id, "ui6a-pages.js");
for (const id of ["C-18", "C-19-01", "C-19-02"]) sourceFileByPage.set(id, "ui6b1-pages.js");
for (const id of ["C-20-01", "C-20-02", "C-20-03", "C-20-04", "C-20-05"]) sourceFileByPage.set(id, "ui6b2-pages.js");
for (const id of ["C-LOGIN-01", "C-21-01", "C-21-02", "C-21-03", "C-21-04"]) sourceFileByPage.set(id, "ui6b3-pages.js");
const sourceTexts = Object.fromEntries(await Promise.all([...new Set(sourceFileByPage.values())].map(async (file) => [file, await readFile(resolve(root, "src", file), "utf8")])));
for (const pageId of expectedCustomerPageIds) {
  const file = sourceFileByPage.get(pageId);
  if (!file || !sourceTexts[file].includes(`"${pageId}"`)) failures.push(`${pageId} 缺少稳定页面渲染证据`);
  for (const control of controlAnnotations[pageId] || []) {
    const hasLiteral = sourceTexts[file]?.includes(`"${control.id}"`);
    const hasAuditedDynamicPattern = file === "app.js" && ["C-01-PROD-", "C-02-RES-", "C-05-CASE-"].some((prefix) => control.id.startsWith(prefix) && sourceTexts[file].includes(`\`${prefix}0\${`));
    if (!hasLiteral && !hasAuditedDynamicPattern) failures.push(`${control.id} 缺少渲染源证据`);
  }
}

const allSourceText = Object.values(sourceTexts).join("\n") + JSON.stringify(pageDefinitions) + JSON.stringify(controlAnnotations);
const businessRules = [
  { id: "BR-01", label: "首页、广告与三类产品", terms: ["首页", "广告", "产品库", "整装", "局改", "散件"] },
  { id: "BR-02", label: "选品项与测量任务隔离", terms: ["PurchaseSession", "SelectionItem", "MeasurementTask", "同 SKU", "HouseProfile", "全局"] },
  { id: "BR-03", label: "99元量房与四方责任", terms: ["99元", "后台配置", "用户自测", "平台量房", "商品质量", "安装质量"] },
  { id: "BR-04", label: "方案报价履约确认后生成主订单", terms: ["SolutionProposal", "QuoteVersion", "商家履约", "MainOrder", "正式主订单"] },
  { id: "BR-05", label: "30/50/20可配置阶段款且支付在我的", terms: ["30%", "50%", "20%", "可配置", "支付中心", "我的"] },
  { id: "BR-06", label: "1公里脱敏供给与平台派单", terms: ["1km", "模糊", "公开名称", "评分", "不展示手机号", "平台派单"] },
  { id: "BR-07", label: "消息允许联系方式且禁止线下加价", terms: ["手机号", "微信号", "允许", "线下加价", "投诉"] },
  { id: "BR-08", label: "退款按发货节点进入审核或客服", terms: ["待发货前", "退款申请", "平台审核", "联系客服", "后台处理"] },
  { id: "BR-09", label: "30天自动确认与争议暂停", terms: ["30天", "自动确认", "整改", "争议", "暂停", "商品质量", "安装质量"] },
  { id: "BR-10", label: "二级分销与90天确定规则边界", terms: ["二级", "90天", "已确定", "后台可配置", "待追偿"] },
  { id: "BR-11", label: "资料地址房屋与注销阻断", terms: ["头像", "签名", "AddressSnapshot", "HouseProfile", "注销", "阻断"] }
].map((rule) => ({ ...rule, missingTerms: rule.terms.filter((term) => !allSourceText.includes(term)) }));
for (const rule of businessRules) if (rule.missingTerms.length) failures.push(`${rule.id} ${rule.label} 缺少证据：${rule.missingTerms.join("、")}`);

const pageInventory = customerTreePages.map((page) => {
  const record = customerPages.find((item) => item.id === page.id);
  return {
    moduleId: page.moduleId,
    moduleName: page.moduleName,
    pageId: page.id,
    name: record.name,
    route: record.route,
    uiStatus: record.uiStatus,
    interactionStatus: record.interactionStatus,
    scenarioCount: record.scenarioIds.length,
    controlCount: record.controlIds.length
  };
});
const summary = {
  persistentPagesOverall: manifest.pages.length,
  customerPersistentPages: customerPages.length,
  customerUiCompletePages: customerPages.filter((page) => page.uiStatus === "ui-complete").length,
  customerScenarios: customerScenarios.length,
  customerPendingControls: customerControls.filter((control) => control.currentStatus === "interaction-pending").length,
  implementedPages: manifest.pages.filter((page) => page.status === "implemented").length,
  interactionTestsNotRun: customerRuntimeTests.filter((test) => test.status === "not-run").length
};
const result = {
  auditId: "CUSTOMER-PAGE-DRAWING-STAGE-GATE",
  generatedAt: new Date().toISOString(),
  status: failures.length ? "failed" : "passed",
  summary,
  pageInventory,
  migrations: Object.entries(legacyAliases).map(([legacyId, expectedTarget]) => {
    const migration = manifest.idMigrations.find((item) => item.legacyId === legacyId);
    return { legacyId, expectedTarget, actualTarget: migration?.aliasTarget ?? null, legacyInTree: customerPageIdSet.has(legacyId) };
  }),
  businessRules: businessRules.map(({ id, label, terms, missingTerms }) => ({ id, label, requiredEvidenceTerms: terms, missingTerms, status: missingTerms.length ? "failed" : "passed" })),
  structuralContract: {
    pageAnnotationKeys,
    controlAnnotationKeys,
    scenarioModel: "same-page",
    productInteractionStatus: "interaction-pending",
    productInteractionRuntimeTests: "not-run"
  },
  failures
};

console.log(JSON.stringify(result, null, 2));
if (failures.length) process.exitCode = 1;
