import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildManifest } from "../src/data.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const manifest = buildManifest();
const pageById = new Map(manifest.pages.map((page) => [page.id, page]));
const controlById = new Map(manifest.controls.map((control) => [control.id, control]));
const pageIds = new Set(pageById.keys());

const chains = [
  ["C-CHAIN-01", "发现、收藏与选品", ["C-01","C-02","C-03","C-04","C-05","C-06"]],
  ["C-CHAIN-02", "自测、方案与正式订单", ["C-06","C-07-01","C-07-02","C-07-03","C-07-04","C-07-05","C-09-01","C-09-02","C-09-03"]],
  ["C-CHAIN-03", "99元量房、报告与方案", ["C-07-01","C-08-01","C-08-02","C-08-03","C-09-01","C-09-02","C-09-03"]],
  ["C-CHAIN-04", "主订单、阶段支付、物流安装、验收售后", ["C-09-03","C-10-01","C-10-02","C-16-02","C-16-03","C-16-04","C-18","C-19-01","C-19-02"]],
  ["C-CHAIN-05", "找工帮与平台派单", ["C-11-01","C-12","C-11-02","C-11-03","C-14"]],
  ["C-CHAIN-06", "消息与业务引用", ["C-13","C-14","C-11-03","C-16-02","C-16-03","C-16-04"]],
  ["C-CHAIN-07", "我的、订单与支付中心", ["C-15","C-16-01","C-16-02","C-17","C-10-01","C-10-02"]],
  ["C-CHAIN-08", "二级分销、佣金与提现", ["C-15","C-20-01","C-20-02","C-20-03","C-20-04","C-20-05"]],
  ["C-CHAIN-09", "个人资料、地址与房屋资产", ["C-15","C-21-01","C-21-02","C-21-03","C-21-04"]],
  ["T-CHAIN-01", "入驻与审核", ["T-01-01","T-01-02","T-01-03","T-02"]],
  ["T-CHAIN-02", "工作台与平台派单", ["T-02","T-03","T-04","T-05"]],
  ["T-CHAIN-03", "量房预约、到场与报告", ["T-02","T-03","T-15-01","T-15-02","C-08-03"]],
  ["T-CHAIN-04", "安装、增项、完工与用户验收", ["T-04","T-05","T-06","T-07","T-08","C-18"]],
  ["T-CHAIN-05", "整改与再次验收", ["T-02","T-04","T-05","T-06","T-08","C-18"]],
  ["T-CHAIN-06", "消息", ["T-09-01","T-09-02"]],
  ["T-CHAIN-07", "我的、资料设置、评分申诉与结算提现", ["T-10","T-11","T-11-01","T-12","T-13","T-14"]],
  ["A-CHAIN-01", "登录、工作台、审批、权限与审计", ["A-00-01","A-01-01","A-01-02","A-01-05","A-12-01","A-12-02","A-12-06"]],
  ["A-CHAIN-02", "用户、师傅、商家账号生态", ["A-02-01","A-02-02","A-02-03","A-02-04","A-02-05","A-04-02","A-04-03","A-04-04","A-04-05","A-04-06","A-03-09","A-03-10","A-03-01","A-03-02","A-03-11","A-03-12"]],
  ["A-CHAIN-03", "商品、案例、素材与首页运营", ["A-03-13","A-03-14","A-03-05","A-03-06","A-03-07","A-03-19","A-03-15","A-03-03","A-03-16","A-03-17","A-03-18","A-11-01","A-11-02","A-11-03","A-11-04"]],
  ["A-CHAIN-04", "测量、方案、报价与商家确认", ["A-05-07","A-05-02","A-05-08","A-05-09","A-05-10","A-05-11","A-05-12","A-05-01","A-05-03","A-05-04","A-05-13","A-05-05","A-05-06"]],
  ["A-CHAIN-05", "订单、阶段款、支付、改价与退款", ["A-06-01","A-06-02","A-06-09","A-06-10","A-06-03","A-06-04","A-06-07","A-06-08","A-08-01","A-08-10","A-08-03","A-08-04","A-08-05"]],
  ["A-CHAIN-06", "物流、安装需求、派单与履约", ["A-06-05","A-06-11","A-06-12","A-06-13","A-07-01","A-07-02","A-07-03","A-07-04","A-07-05","A-06-06","A-06-14","A-06-15","A-06-16","A-06-17","A-06-18"]],
  ["A-CHAIN-07", "客服、售后、整改、质保与争议", ["A-10-01","A-10-09","A-10-14","A-10-15","A-10-02","A-10-10","A-10-03","A-10-11","A-10-07","A-10-05","A-10-12","A-10-17","A-10-08","A-10-13","A-10-06"]],
  ["A-CHAIN-08", "结算、分销、佣金与提现", ["A-08-14","A-08-06","A-08-11","A-08-07","A-08-12","A-08-13","A-08-08","A-08-15","A-08-16","A-09-01","A-09-09","A-09-02","A-09-10","A-09-03","A-09-11","A-09-05","A-09-12","A-09-13","A-09-15","A-09-06","A-09-14","A-09-07"]],
  ["A-CHAIN-09", "协议、风控、城市、配置与审计", ["A-12-04","A-12-05","A-12-07","A-07-01","A-12-01","A-12-02","A-12-03","A-12-08","A-12-09","A-12-10","A-12-11","A-12-12","A-12-06"]]
].map(([id, name, pages]) => ({ id, name, pages, missingPages: pages.filter((pageId) => !pageIds.has(pageId)), status: pages.every((pageId) => pageIds.has(pageId)) ? "pass" : "fail" }));

function targetPage(controlId) {
  return controlById.get(controlId)?.expectedResult?.expectedPageId || null;
}

function resolverTargets(controlId) {
  const resolver = controlById.get(controlId)?.expectedResult?.resolver || {};
  return Object.entries(resolver).flatMap(([key, value]) => key === "defaultPageId" ? [value] : Object.values(value || {}));
}

function hasText(pageId, pattern) {
  const page = pageById.get(pageId);
  return pattern.test(JSON.stringify(page || {}));
}

const allControlsHaveTargetContract = manifest.controls.every((control) => {
  const expected = control.expectedResult;
  return Boolean(expected.expectedPageId || Object.keys(expected.resolver || {}).length || expected.surface || expected.expectedState);
});

const stalePathCopy = manifest.pages.flatMap((page) => [
  ...(page.entryPoints || []).map((text) => ({ pageId: page.id, kind: "entry", text })),
  ...(page.exitPoints || []).map((text) => ({ pageId: page.id, kind: "exit", text }))
]).filter((item) => /未开始|未绘制|后续模块/.test(item.text || ""));

const closure = [
  ["P0-01", targetPage("C-04-CTL-09") === "C-06", "C-04 已有 SelectionItem 入口到 C-06"],
  ["P0-02", targetPage("C-06-CTL-08") === "C-09-01" && manifest.rules.some((rule) => rule.pageId === "C-06" && /按本次提交|其他未完成商品继续保留/.test(rule.text)), "C-06 已按 SelectionItem 独立放行"],
  ["P0-03", pageIds.has("C-08-03") && targetPage("C-08-02-CTL-08") === "C-08-03" && targetPage("C-08-03-CTL-11") === "C-09-01", "量房报告耐久页连接预约与方案"],
  ["P0-04", pageIds.has("T-15-01") && pageIds.has("T-15-02") && targetPage("T-02-CTL-05") === "T-15-01" && targetPage("T-15-01-CTL-10") === "T-15-02", "师傅量房任务与报告提交闭环"],
  ["P0-05", pageIds.has("C-16-03") && pageIds.has("C-16-04") && targetPage("C-16-02-CTL-13") === "C-16-03" && targetPage("C-16-02-CTL-14") === "C-16-04", "订单详情进入物流与安装服务"],
  ["P0-06", manifest.handoffs?.length === 5, "五组结构化跨端 handoff 已建立"],
  ["P1-01", resolverTargets("T-03-CTL-16").includes("T-05") && resolverTargets("T-03-CTL-16").includes("T-15-01") && targetPage("T-08-CTL-13") === "T-05" && targetPage("T-14-CTL-16") === "T-05", "接单和整改回流目标唯一"],
  ["P1-02", ["C-15-CTL-13","C-15-CTL-14","C-15-CTL-15","C-15-CTL-16"].every((id, i) => targetPage(id) === ["C-21-01","C-21-02","C-21-03","C-21-04"][i]), "C-21 四类资产入口拆清"],
  ["P1-03", hasText("A-02-05", /A-01-02|A-01-05/) && hasText("A-12-07", /A-07-01/), "后台粗目标替换为稳定页面"],
  ["P1-04", targetPage("A-05-13-CTL-21") === "A-05-05" && targetPage("A-06-02-CTL-24") === "A-06-09" && targetPage("A-10-11-CTL-16") === "A-10-07", "三个弱入口页面已有唯一来源控件"],
  ["P1-05", allControlsHaveTargetContract, "全部控件具有 page/resolver/surface/state 合同"],
  ["P1-06", stalePathCopy.length === 0, "陈旧未开始/未绘制/后续模块路径文案清零"],
  ["P1-07", pageIds.has("T-11-01") && hasText("T-11-01", /WorkerWithdrawalRequest|SettlementBatch/), "师傅结算批次与提现请求页面边界明确"],
  ["P1-08", resolverTargets("C-14-CTL-03").includes("C-11-03") && resolverTargets("C-14-CTL-03").includes("C-16-04") && targetPage("C-11-03-CTL-09") === "C-14", "消息引用与找工服务按类型落页"],
  ["P1-09", manifest.handoffs?.some((handoff) => handoff.id === "HO-REFERRAL-COMMISSION-WITHDRAWAL"), "分销归因佣金提现跨端承接已结构化"],
  ["P2-01", controlById.get("C-16-02-CTL-08")?.expectedResult?.surface === "invoice-drawer", "发票由 C-16-02 同页抽屉承载" ]
].map(([id, closed, evidence]) => ({ id, status: closed ? "closed" : "open", evidence }));

const pageDuplicates = manifest.pages.map((page) => page.id).filter((id, index, all) => all.indexOf(id) !== index);
const controlDuplicates = manifest.controls.map((control) => control.id).filter((id, index, all) => all.indexOf(id) !== index);
const scenarioDuplicates = manifest.scenarios.map((scenario) => scenario.id).filter((id, index, all) => all.indexOf(id) !== index);
const invalidTargetPages = manifest.controls.flatMap((control) => {
  const expected = control.expectedResult;
  const targets = [expected.expectedPageId, ...resolverTargets(control.id)].filter(Boolean);
  return targets.filter((pageId) => !pageIds.has(pageId)).map((pageId) => ({ controlId: control.id, pageId }));
});
const invalidHandoffs = (manifest.handoffs || []).flatMap((handoff) => {
  const issues = [];
  for (const source of handoff.source) {
    if (!pageIds.has(source.pageId) || !controlById.has(source.controlId)) issues.push({ handoffId: handoff.id, kind: "source", source });
  }
  for (const key of ["receiveQueue","detailProcessing","resultReview","failureOwner"]) {
    for (const target of handoff[key]) if (!pageIds.has(target.pageId)) issues.push({ handoffId: handoff.id, kind: key, target });
  }
  return issues;
});

const sourceFiles = fs.readdirSync(path.join(root, "src")).filter((name) => name.endsWith(".js")).map((name) => fs.readFileSync(path.join(root, "src", name), "utf8")).join("\n");
const iaFixPageIds = ["C-08-03","C-16-03","C-16-04","T-11-01","T-15-01","T-15-02"];
const missingRenderedControls = manifest.controls.filter((control) => iaFixPageIds.includes(control.pageId) && !sourceFiles.includes(control.id)).map((control) => control.id);
const encodingFiles = ["src/iafix-data.js","src/iafix-pages.js","src/data.js","src/app.js","src/styles.css","package.json"];
const encodingFailures = encodingFiles.filter((file) => fs.readFileSync(path.join(root, file), "utf8").includes("\uFFFD"));

const result = {
  reportType: "IA-FIX page-and-path gate",
  candidateVersion: manifest.project.version,
  generatedAt: new Date().toISOString(),
  baseline: { previousPages: 197, previousScenarios: 1336, previousControls: 4140, previousImplemented: 0 },
  current: {
    pages: manifest.pages.length,
    uiComplete: manifest.pages.filter((page) => page.uiStatus === "ui-complete").length,
    scenarios: manifest.scenarios.length,
    controls: manifest.controls.length,
    implemented: manifest.controls.filter((control) => control.currentStatus === "implemented").length,
    runtimeNotRun: manifest.runtimeTests.filter((test) => test.status === "not-run").length,
    addedPages: iaFixPageIds,
    handoffs: manifest.handoffs?.length || 0
  },
  chains,
  closure,
  structure: {
    pageDuplicates,
    controlDuplicates,
    scenarioDuplicates,
    invalidTargetPages,
    invalidHandoffs,
    controlsWithoutStructuredTarget: allControlsHaveTargetContract ? [] : manifest.controls.filter((control) => {
      const expected = control.expectedResult;
      return !(expected.expectedPageId || Object.keys(expected.resolver || {}).length || expected.surface || expected.expectedState);
    }).map((control) => control.id),
    stalePathCopy,
    missingRenderedControls,
    encodingFailures
  },
  assertions: {
    all25ChainsResolve: chains.every((chain) => chain.status === "pass"),
    allPriorFindingsClosed: closure.every((finding) => finding.status === "closed"),
    allPagesUiComplete: manifest.pages.every((page) => page.uiStatus === "ui-complete"),
    noBusinessInteractionsImplemented: manifest.controls.every((control) => control.currentStatus === "interaction-pending"),
    runtimeTestsRemainNotRun: manifest.runtimeTests.every((test) => test.status === "not-run"),
    structuredHandoffsComplete: invalidHandoffs.length === 0,
    noStructuralErrors: [pageDuplicates, controlDuplicates, scenarioDuplicates, invalidTargetPages, stalePathCopy, missingRenderedControls, encodingFailures].every((items) => items.length === 0)
  },
  interactionStageBoundary: "本次不执行导航、表单、支付、派单、上传、消息、结算或提现；所有正式交互继续 interaction-pending，runtimeTests 继续 not-run。"
};

result.status = Object.values(result.assertions).every(Boolean) ? "pass" : "fail";
fs.mkdirSync(path.join(root, "evidence"), { recursive: true });
fs.writeFileSync(path.join(root, "evidence", "IA-FIX-static-qa.json"), `${JSON.stringify(result, null, 2)}\n`, "utf8");
console.log(JSON.stringify({ status: result.status, current: result.current, assertions: result.assertions }, null, 2));
if (result.status !== "pass") process.exitCode = 1;
