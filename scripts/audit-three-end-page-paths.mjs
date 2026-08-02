import { readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const manifest = JSON.parse(await readFile(resolve(projectRoot, "prototype-manifest.json"), "utf8"));
const outputPath = resolve(projectRoot, "evidence", "三端页面路径回归结果.json");

const pageIds = new Set(manifest.pages.map((page) => page.id));
const pageById = new Map(manifest.pages.map((page) => [page.id, page]));
const pageNodes = manifest.nodes.filter((node) => node.kind === "page");
const aliasMap = new Map(
  manifest.idMigrations
    .filter((item) => item.legacyId && !item.legacyId.includes("#"))
    .map((item) => [item.legacyId, item.aliasTarget])
);
const pageIdPattern = /\b(?:C-LOGIN-\d{2}|[CTA]-\d{2}(?:-\d{2})?)\b/g;

const references = [];
for (const page of manifest.pages) {
  for (const [kind, values] of [["entry", page.entryPoints], ["exit", page.exitPoints]]) {
    for (const text of values || []) {
      for (const target of String(text).match(pageIdPattern) || []) {
        references.push({ from: page.id, kind, target, text });
      }
    }
  }
}
for (const control of manifest.controls) {
  const text = control.expectedResult?.documentedResult || "";
  for (const target of String(text).match(pageIdPattern) || []) {
    references.push({ from: control.pageId, kind: "control", controlId: control.id, target, text });
  }
}

const resolvedReferences = references.map((reference) => {
  const resolvedTarget = pageIds.has(reference.target)
    ? reference.target
    : aliasMap.get(reference.target) || null;
  return {
    ...reference,
    resolvedTarget,
    targetStatus: pageIds.has(reference.target)
      ? "page"
      : aliasMap.has(reference.target)
        ? "alias"
        : "missing"
  };
});

const incoming = new Map([...pageIds].map((id) => [id, []]));
for (const reference of resolvedReferences) {
  if (reference.resolvedTarget && incoming.has(reference.resolvedTarget)) {
    incoming.get(reference.resolvedTarget).push(reference);
  }
}

const stalePathCopy = manifest.pages.flatMap((page) =>
  [...(page.entryPoints || []), ...(page.exitPoints || [])]
    .filter((text) => /未开始|未绘制|后续模块|后续\)|后续）/.test(text))
    .map((text) => ({ pageId: page.id, text }))
);

const ambiguousTargetControls = manifest.controls.filter((control) => {
  const text = control.expectedResult?.documentedResult || "";
  const hasConcretePage = (text.match(pageIdPattern) || []).length > 0;
  return !hasConcretePage && /对应耐久路由|后续进入|后续打开|未来打开对应耐久路由/.test(text);
});

const ambiguousByPlatform = {};
for (const control of ambiguousTargetControls) {
  const platformId = pageById.get(control.pageId)?.platformId || "unknown";
  ambiguousByPlatform[platformId] = (ambiguousByPlatform[platformId] || 0) + 1;
}

const crossRoleReferences = resolvedReferences.filter((reference) => {
  if (!reference.resolvedTarget) return false;
  return pageById.get(reference.from)?.platformId !== pageById.get(reference.resolvedTarget)?.platformId;
});

const chains = [
  {
    id: "C-CHAIN-01",
    role: "用户",
    name: "发现、收藏与选品",
    pages: ["C-01", "C-02", "C-03", "C-04", "C-05", "C-06"],
    status: "fail",
    findingIds: ["P0-01"]
  },
  {
    id: "C-CHAIN-02",
    role: "用户",
    name: "自测、方案与正式订单",
    pages: ["C-06", "C-07-01", "C-07-02", "C-07-03", "C-07-04", "C-07-05", "C-09-01", "C-09-02", "C-09-03"],
    status: "fail",
    findingIds: ["P0-02"]
  },
  {
    id: "C-CHAIN-03",
    role: "用户",
    name: "99元量房、报告与方案",
    pages: ["C-07-01", "C-08-01", "C-08-02", "C-09-01", "C-09-02", "C-09-03"],
    status: "fail",
    findingIds: ["P0-03", "P0-04", "P0-06"]
  },
  {
    id: "C-CHAIN-04",
    role: "用户",
    name: "主订单、阶段支付、物流安装、验收售后",
    pages: ["C-09-03", "C-10-01", "C-10-02", "C-16-02", "C-18", "C-19-01", "C-19-02"],
    status: "fail",
    findingIds: ["P0-05", "P0-06", "P2-01"]
  },
  {
    id: "C-CHAIN-05",
    role: "用户",
    name: "找工帮与平台派单",
    pages: ["C-11-01", "C-12", "C-11-02", "C-11-03"],
    status: "partial",
    findingIds: ["P1-08"]
  },
  {
    id: "C-CHAIN-06",
    role: "用户",
    name: "消息",
    pages: ["C-13", "C-14"],
    status: "pass",
    findingIds: []
  },
  {
    id: "C-CHAIN-07",
    role: "用户",
    name: "我的、订单与支付中心",
    pages: ["C-15", "C-16-01", "C-16-02", "C-17", "C-10-01", "C-10-02"],
    status: "pass",
    findingIds: []
  },
  {
    id: "C-CHAIN-08",
    role: "用户",
    name: "二级分销、佣金与提现",
    pages: ["C-15", "C-20-01", "C-20-02", "C-20-03", "C-20-04", "C-20-05"],
    status: "partial",
    findingIds: ["P1-09"]
  },
  {
    id: "C-CHAIN-09",
    role: "用户",
    name: "个人资料、地址与房屋资产",
    pages: ["C-15", "C-21-01", "C-21-02", "C-21-03", "C-21-04"],
    status: "partial",
    findingIds: ["P1-02"]
  },
  {
    id: "T-CHAIN-01",
    role: "师傅",
    name: "入驻与审核",
    pages: ["T-01-01", "T-01-02", "T-01-03", "T-02"],
    status: "partial",
    findingIds: ["P0-06"]
  },
  {
    id: "T-CHAIN-02",
    role: "师傅",
    name: "工作台与平台派单",
    pages: ["T-02", "T-03", "T-04", "T-05"],
    status: "partial",
    findingIds: ["P1-01"]
  },
  {
    id: "T-CHAIN-03",
    role: "师傅",
    name: "量房预约、到场与报告",
    pages: ["T-02", "T-03"],
    missingPages: ["量房任务详情", "量房数据与报告提交"],
    status: "fail",
    findingIds: ["P0-04", "P0-06"]
  },
  {
    id: "T-CHAIN-04",
    role: "师傅",
    name: "安装、增项、完工与用户验收",
    pages: ["T-04", "T-05", "T-06", "T-07", "T-08", "C-18"],
    status: "pass",
    findingIds: []
  },
  {
    id: "T-CHAIN-05",
    role: "师傅",
    name: "整改与再次验收",
    pages: ["T-02", "T-04", "T-05", "T-06", "T-08", "C-18"],
    status: "partial",
    findingIds: ["P1-01"]
  },
  {
    id: "T-CHAIN-06",
    role: "师傅",
    name: "消息",
    pages: ["T-09-01", "T-09-02"],
    status: "pass",
    findingIds: []
  },
  {
    id: "T-CHAIN-07",
    role: "师傅",
    name: "我的、资料设置、评分申诉与结算提现",
    pages: ["T-10", "T-11", "T-12", "T-13", "T-14"],
    status: "partial",
    findingIds: ["P1-07"]
  },
  {
    id: "A-CHAIN-01",
    role: "公司运营",
    name: "登录、工作台、审批、权限与审计",
    pages: ["A-00-01", "A-01-01", "A-01-02", "A-01-05", "A-12-01", "A-12-02", "A-12-06"],
    status: "pass",
    findingIds: []
  },
  {
    id: "A-CHAIN-02",
    role: "公司运营",
    name: "用户、师傅、商家账号生态",
    pages: ["A-02-01", "A-02-02", "A-02-03", "A-02-04", "A-02-05", "A-04-02", "A-04-03", "A-04-04", "A-04-05", "A-04-06", "A-03-09", "A-03-10", "A-03-01", "A-03-02", "A-03-11", "A-03-12"],
    status: "partial",
    findingIds: ["P1-03", "P0-06"]
  },
  {
    id: "A-CHAIN-03",
    role: "公司运营",
    name: "商品、案例、素材与首页运营",
    pages: ["A-03-13", "A-03-14", "A-03-05", "A-03-06", "A-03-07", "A-03-19", "A-03-15", "A-03-03", "A-03-16", "A-03-17", "A-03-18", "A-11-01", "A-11-02", "A-11-03", "A-11-04"],
    status: "pass",
    findingIds: []
  },
  {
    id: "A-CHAIN-04",
    role: "公司运营",
    name: "测量、方案、报价与商家确认",
    pages: ["A-05-07", "A-05-02", "A-05-08", "A-05-09", "A-05-10", "A-05-11", "A-05-12", "A-05-01", "A-05-03", "A-05-04", "A-05-13", "A-05-05", "A-05-06"],
    status: "partial",
    findingIds: ["P0-04", "P1-04"]
  },
  {
    id: "A-CHAIN-05",
    role: "公司运营",
    name: "订单、阶段款、支付、改价与退款",
    pages: ["A-06-01", "A-06-02", "A-06-10", "A-06-03", "A-06-04", "A-06-07", "A-06-08", "A-08-01", "A-08-10", "A-08-03", "A-08-04", "A-08-05"],
    status: "pass",
    findingIds: []
  },
  {
    id: "A-CHAIN-06",
    role: "公司运营",
    name: "物流、安装需求、派单与履约",
    pages: ["A-06-05", "A-06-11", "A-06-12", "A-06-13", "A-07-01", "A-07-02", "A-07-03", "A-07-04", "A-07-05", "A-06-06", "A-06-14", "A-06-15", "A-06-16", "A-06-17", "A-06-18"],
    status: "partial",
    findingIds: ["P0-05", "P0-06"]
  },
  {
    id: "A-CHAIN-07",
    role: "公司运营",
    name: "客服、售后、整改、质保与争议",
    pages: ["A-10-01", "A-10-09", "A-10-14", "A-10-15", "A-10-02", "A-10-10", "A-10-03", "A-10-11", "A-10-05", "A-10-12", "A-10-17", "A-10-08", "A-10-13", "A-10-06", "A-10-07"],
    status: "partial",
    findingIds: ["P1-04", "P0-06"]
  },
  {
    id: "A-CHAIN-08",
    role: "公司运营",
    name: "结算、分销、佣金与提现",
    pages: ["A-08-14", "A-08-06", "A-08-11", "A-08-07", "A-08-12", "A-08-13", "A-08-08", "A-08-15", "A-08-16", "A-09-01", "A-09-09", "A-09-02", "A-09-10", "A-09-03", "A-09-11", "A-09-05", "A-09-12", "A-09-13", "A-09-15", "A-09-06", "A-09-14", "A-09-07"],
    status: "partial",
    findingIds: ["P1-09"]
  },
  {
    id: "A-CHAIN-09",
    role: "公司运营",
    name: "协议、风控、城市、配置与审计",
    pages: ["A-12-04", "A-12-05", "A-12-07", "A-12-01", "A-12-02", "A-12-03", "A-12-08", "A-12-09", "A-12-10", "A-12-11", "A-12-12", "A-12-06"],
    status: "partial",
    findingIds: ["P1-03", "P1-05"]
  }
];

for (const chain of chains) {
  chain.missingDeclaredPageIds = chain.pages.filter((id) => !pageIds.has(id));
}

const findings = [
  {
    id: "P0-01",
    priority: "P0",
    type: "Business/Page Path Gap",
    pages: ["C-04", "C-06"],
    issue: "商品详情没有进入购物车/选品清单的明确出口或控件目标。",
    evidence: "C-06 声明入口来自商品详情，但 C-04 的 exitPoints 与 8 个控件只覆盖收藏、自测和99元量房，没有 C-06。",
    impact: "发现链不能按‘商品详情→购物选择→多商品会话’进入 PurchaseSession/SelectionItem 管理。",
    recommendation: "在 C-04 增加指向 C-06 的选品入口；明确创建/复用 SelectionItem 后再进入独立 MeasurementTask。",
    fixPackage: "IA-FIX-01"
  },
  {
    id: "P0-02",
    priority: "P0",
    type: "Consistency Gap",
    pages: ["C-06", "C-09-03"],
    issue: "C-06 控件合同写成‘全部测量完成才进入 C-09’，形成 PurchaseSession 级全局锁。",
    evidence: "C-06-CTL-08 与 C-06 exitPoints 使用全量完成口径；C-09-03 则正确要求‘进入本单的选品项’满足条件。",
    impact: "商品 A 已就绪仍会被商品 B 阻断，违反 SelectionItem/MeasurementTask 独立与部分选品项可进入当前订单的规则。",
    recommendation: "把闸门改为按 SelectionItem 选择可下单项；未完成项留在 PurchaseSession，不锁死当前订单。",
    fixPackage: "IA-FIX-01"
  },
  {
    id: "P0-03",
    priority: "P0",
    type: "Business/Page Gap",
    pages: ["C-08-02", "C-09-01"],
    issue: "99元量房完成后缺少用户可深链的测量报告/版本详情页。",
    evidence: "C-08-02-CTL-08 只写‘后续展示报告’，没有目标页；C-09-01 仅承担方案确认和快照摘要。",
    impact: "用户无法在进入方案前独立查看报告、证据、测量人、版本与平台责任快照。",
    recommendation: "新增用户端‘量房报告与责任快照详情’耐久页，连接 C-08-02 与 C-09-01。",
    fixPackage: "IA-FIX-01"
  },
  {
    id: "P0-04",
    priority: "P0",
    type: "Business/Page Gap",
    pages: ["T-02", "T-03", "T-05", "A-05-10", "A-05-11"],
    issue: "师傅端缺少平台量房任务详情、到场测量数据和报告提交的耐久页面。",
    evidence: "T-02 只有‘金牛区量房上门’摘要；T-05 的目的与角色明确为安装服务单/找工工单，17 个 T 页无 MeasurementOrder/MeasurementReport 任务页。",
    impact: "99元量房无法形成用户→运营→师傅→报告→用户的页面闭环。",
    recommendation: "新增独立量房任务详情与报告提交页，建议使用未占用稳定编号，并由 T-03 接单结果、A-05-10 服务单和 A-05-11 报告对照互相承接。",
    fixPackage: "IA-FIX-02"
  },
  {
    id: "P0-05",
    priority: "P0",
    type: "Business/Page Gap",
    pages: ["C-16-02", "C-18", "A-06-11", "A-06-14"],
    issue: "用户端缺少物流包裹详情与安装服务单/预约进度的耐久页面。",
    evidence: "C-16-02-CTL-13/14 分别写‘查看承运商和节点’与‘进入安装履约模块’，但没有具体 C 端目标页；后台已有 A-06-11/A-06-14。",
    impact: "支付完成后到验收之间没有用户可持续查看的物流、安装预约、师傅、到场和施工状态页面。",
    recommendation: "在 C-16 订单域新增包裹详情与安装服务详情/预约进度页；验收入口从安装服务详情进入 C-18。",
    fixPackage: "IA-FIX-01"
  },
  {
    id: "P0-06",
    priority: "P0",
    type: "Cross-role Handoff Gap",
    pages: ["C-08-01", "A-05-09", "A-07-04", "T-03", "C-19-01", "A-10-02", "T-05"],
    issue: "关键跨角色对象虽各有页面，但入口/出口和控件合同很少显式指向接收端页面。",
    evidence: `856 个显式页面引用中只有 ${crossRoleReferences.length} 个跨端引用；MeasurementTask、InstallationDemand/WorkOrder、AfterSalesCase 等缺少完整 C↔A↔T 页面承接记录。`,
    impact: "无法仅凭 manifest 证明同一对象从发起端进入接收端队列、详情、结果查看页和异常恢复页。",
    recommendation: "为关键对象增加显式跨端 handoff 映射：来源页/控件、接收队列、详情页、结果回看页、失败归属与唯一对象 ID。",
    fixPackage: "IA-FIX-03"
  },
  {
    id: "P1-01",
    priority: "P1",
    type: "Target Gap",
    pages: ["T-03", "T-05", "T-08"],
    issue: "接单后的履约入口和整改任务回流没有明确目标页。",
    evidence: "T-03 写‘已接受后的预约/履约任务（后续）’，T-08 写‘整改任务’，但现有可复用目标应为 T-05 的对应场景。",
    impact: "师傅路径在接单和整改节点不能被静态追踪到唯一耐久任务页。",
    recommendation: "明确 T-03→T-05，T-08/T-14→T-05(remediation)；状态仍保留同页场景。",
    fixPackage: "IA-FIX-04"
  },
  {
    id: "P1-02",
    priority: "P1",
    type: "Target/Alias Gap",
    pages: ["C-15", "C-21-01", "C-21-02", "C-21-03", "C-21-04", "A-02-03"],
    issue: "‘C-21’粗别名统一落到 C-21-01，无法准确承接地址、房屋与安全设置。",
    evidence: "C-15 的地址/户型/个人资料入口只写 C-21；C-21-02 与 C-21-03 没有任何显式入边；A-02-03 的‘C-21地址/房屋资产’也解析到 C-21-01。",
    impact: "地址和房屋资产页在规划图中成为弱入口，后台跳转还会落错资料页。",
    recommendation: "把 C-15 入口拆成 C-21-01/02/03/04 的明确目标，并把 A-02-03 分别指向 C-21-02/03。",
    fixPackage: "IA-FIX-04"
  },
  {
    id: "P1-03",
    priority: "P1",
    type: "Invalid Target",
    pages: ["A-02-05", "A-12-07"],
    issue: "后台存在两个无法解析为持久页或 alias 的目标 ID。",
    evidence: "A-02-05 entryPoints 引用 A-01；A-12-07 exitPoints 引用 A-07。",
    impact: "账号处置待办和城市/地图隐私到派单中心的路径无法唯一落页。",
    recommendation: "分别改为 A-01-02/A-01-05 与 A-07-01（或明确的配置/任务详情页）。",
    fixPackage: "IA-FIX-04"
  },
  {
    id: "P1-04",
    priority: "P1",
    type: "Orphan/Weak Entry",
    pages: ["A-05-05", "A-06-09", "A-10-07"],
    issue: "三个独立运营页面声明了具体来源页，但来源页没有显式出口或控件目标指回它们。",
    evidence: "A-05-05、A-06-09、A-10-07 的 incoming 显式引用均为 0。",
    impact: "替代商家、订单全量时间线和赔付追偿只能从评审树直接打开，不能从业务上下文进入。",
    recommendation: "在其声明来源页补唯一目标；若已被其他真源完整承接，则退场并迁移，避免保留孤儿页。",
    fixPackage: "IA-FIX-04"
  },
  {
    id: "P1-05",
    priority: "P1",
    type: "Target Contract Gap",
    pages: ["全三端"],
    issue: "大量控件合同只写‘打开对应耐久路由/后续进入’，没有稳定目标页 ID。",
    evidence: `${ambiguousTargetControls.length} 个控件无法从 expectedResult 解析具体页面；按端为 ${JSON.stringify(ambiguousByPlatform)}。`,
    impact: "控件到页面的规划路径无法机器校验，容易掩盖孤儿页、错端目标和重复真源。",
    recommendation: "为导航/详情/提交后落页类控件补 expectedPageId/expectedRoute；同页抽屉或状态变更应显式标注 surface/state 而非泛称路由。",
    fixPackage: "IA-FIX-04"
  },
  {
    id: "P1-06",
    priority: "P1",
    type: "Consistency Gap",
    pages: [...new Set(stalePathCopy.map((item) => item.pageId))],
    issue: "已完成页面仍在 entry/exit 文案中标记‘未开始、未绘制、后续模块’。",
    evidence: `${stalePathCopy.length} 条陈旧路径文案，涉及 ${new Set(stalePathCopy.map((item) => item.pageId)).size} 页。`,
    impact: "评审者会误判完成状态，并把 alias 粗节点当作现行页面。",
    recommendation: "仅更新路径元数据为当前稳定页 ID；不改变 ui-complete/interaction-pending 状态。",
    fixPackage: "IA-FIX-04"
  },
  {
    id: "P1-07",
    priority: "P1",
    type: "Business/Page Boundary Gap",
    pages: ["T-11", "A-08-07", "A-08-12"],
    issue: "师傅端只有‘申请结算/SettlementBatch’，没有明确的提现对象、详情或到账失败耐久路径。",
    evidence: "T-11 控件创建 SettlementBatch；不存在 Worker WithdrawalRequest 页面或目标，当前‘结算’与‘提现’语义未统一。",
    impact: "师傅无法判断平台自动结算、主动提现、收款账户审核和失败恢复是否属于同一流程。",
    recommendation: "先确认业务语义；若为主动提现，新增或拆分师傅提现详情；若为平台批次结算，统一术语并明确 T-11→A-08-07/12 的跨端承接。",
    fixPackage: "IA-FIX-05"
  },
  {
    id: "P1-08",
    priority: "P1",
    type: "Target Gap",
    pages: ["C-11-03", "C-14", "C-16-02"],
    issue: "找工匹配后的消息/服务入口以及会话中的关联对象目标只写‘对应页面/后续允许入口’。",
    evidence: "C-11-03-CTL-09、C-14-CTL-03/05 没有稳定目标；现有可用页包括 C-14、C-11-03、C-16-02。",
    impact: "找工和消息上下文不能静态确认会回到需求、订单还是服务任务。",
    recommendation: "按 MessageReference/ServiceRequest 类型映射到 C-11-03、C-16-02 或新增的安装服务详情。",
    fixPackage: "IA-FIX-04"
  },
  {
    id: "P1-09",
    priority: "P1",
    type: "Cross-role Handoff Gap",
    pages: ["C-20-04", "C-20-05", "A-09-03", "A-09-05", "A-09-06", "A-09-14"],
    issue: "Referral/Commission/Withdrawal 的用户端与后台页面齐全，但没有显式跨端对象承接。",
    evidence: "C-20 与 A-09 之间无 explicit cross-role page reference；提现、归因争议和追偿只在各端静态存在。",
    impact: "无法证明同一 WithdrawalRequest、AttributionRecord、CommissionRecord 在两端的状态和下一步一致。",
    recommendation: "补 C-20-04/05→A-09 对应队列/详情，以及后台处理结果→C-20-04/05 回看映射。",
    fixPackage: "IA-FIX-03"
  },
  {
    id: "P2-01",
    priority: "P2",
    type: "Target/Page Boundary Gap",
    pages: ["C-16-02", "A-08-09"],
    issue: "用户订单详情的发票入口没有用户端目标页或明确同页承载方式。",
    evidence: "C-16-02-CTL-08 只写‘后续进入发票详情’，现有发票工作区仅为后台 A-08-09。",
    impact: "非核心交易闭环中的发票查看路径不完整。",
    recommendation: "明确为 C-16-02 同页抽屉，或新增用户发票详情耐久页并引用后台开票状态。",
    fixPackage: "IA-FIX-05"
  }
];

const result = {
  reportType: "three-role-page-path-completeness-regression",
  candidateVersion: manifest.project.version,
  generatedAt: new Date().toISOString(),
  scope: {
    included: ["page tree", "page IDs", "entryPoints", "exitPoints", "control documented targets", "alias/migration", "cross-role page handoff"],
    excluded: ["interaction executability", "input validation", "duplicate submission", "runtime action", "Flow/StateMachine implementation", "deployment"]
  },
  baseline: {
    pages: manifest.pages.length,
    scenarios: manifest.scenarios.length,
    controls: manifest.controls.length,
    uiCompletePages: manifest.pages.filter((page) => page.uiStatus === "ui-complete").length,
    byPlatform: Object.fromEntries(manifest.platforms.map((platform) => {
      const pages = manifest.pages.filter((page) => page.platformId === platform.id);
      const scenarios = manifest.scenarios.filter((scenario) => scenario.platformId === platform.id);
      const controls = manifest.controls.filter((control) => pages.some((page) => page.id === control.pageId));
      return [platform.id, { pages: pages.length, scenarios: scenarios.length, controls: controls.length }];
    }))
  },
  structuralAudit: {
    pageNodeCount: pageNodes.length,
    pagesMissingTreeNode: manifest.pages.filter((page) => !pageNodes.some((node) => (node.pageId || node.refId || node.id) === page.id)).map((page) => page.id),
    treeNodesMissingPage: pageNodes.filter((node) => !pageIds.has(node.pageId || node.refId || node.id)).map((node) => node.id),
    duplicateRoutes: Object.entries(manifest.pages.reduce((acc, page) => {
      acc[page.route] = [...(acc[page.route] || []), page.id];
      return acc;
    }, {})).filter(([, ids]) => ids.length > 1),
    pagesWithoutExitPoints: manifest.pages.filter((page) => !(page.exitPoints || []).length).map((page) => page.id),
    scenarioTreeNodes: manifest.nodes.filter((node) => node.kind === "scenario").map((node) => node.id),
    idMigrationCount: manifest.idMigrations.length,
    migrationTargetsMissing: manifest.idMigrations.filter((item) => !pageIds.has(item.aliasTarget)).map((item) => item.legacyId),
    explicitPageReferenceCount: resolvedReferences.length,
    unresolvedPageReferences: resolvedReferences.filter((reference) => reference.targetStatus === "missing"),
    explicitCrossRoleReferenceCount: crossRoleReferences.length,
    explicitCrossRoleReferences: crossRoleReferences,
    ambiguousTargetControlCount: ambiguousTargetControls.length,
    ambiguousTargetControlsByPlatform: ambiguousByPlatform,
    stalePathCopy,
    weakIncomingPages: [...incoming.entries()].filter(([, values]) => values.length === 0).map(([id]) => id)
  },
  chains,
  findings,
  findingsSummary: {
    P0: findings.filter((item) => item.priority === "P0").length,
    P1: findings.filter((item) => item.priority === "P1").length,
    P2: findings.filter((item) => item.priority === "P2").length
  },
  crossRoleObjectSummary: [
    { object: "MeasurementTask/MeasurementOrder/MeasurementReport", status: "fail", issue: "C/A 页面存在，T 端执行与报告页缺失，跨端承接未显式。", findingIds: ["P0-03", "P0-04", "P0-06"] },
    { object: "MainOrder/MerchantSubOrder", status: "partial", issue: "正式订单前后顺序正确；用户侧物流与安装耐久详情缺失。", findingIds: ["P0-05"] },
    { object: "InstallationDemand/InstallationWorkOrder", status: "partial", issue: "A/T 页面齐全，C 端仅订单摘要与验收页，缺安装服务详情，handoff 不完整。", findingIds: ["P0-05", "P0-06"] },
    { object: "AfterSalesCase/RemediationRound", status: "partial", issue: "C/A 页面齐全，T 端复用工单场景但目标未显式。", findingIds: ["P1-01", "P0-06"] },
    { object: "ReferralBinding/Attribution/Commission/Withdrawal", status: "partial", issue: "C/A 页面齐全，但同一对象跨端映射缺失。", findingIds: ["P1-09"] }
  ],
  nextFixPackages: [
    { id: "IA-FIX-01", priority: 1, name: "用户黄金交易路径补页与闸门纠正", scope: ["C-04→C-06", "C端量房报告", "C端物流/安装详情", "SelectionItem级订单闸门"] },
    { id: "IA-FIX-02", priority: 2, name: "师傅端量房履约任务面", scope: ["量房任务详情", "到场测量数据", "报告提交与版本"] },
    { id: "IA-FIX-03", priority: 3, name: "跨端对象承接登记", scope: ["MeasurementTask", "InstallationDemand/WorkOrder", "AfterSalesCase", "Referral/Withdrawal"] },
    { id: "IA-FIX-04", priority: 4, name: "目标 ID、孤儿页与陈旧元数据治理", scope: ["invalid targets", "weak entries", "stale copy", "generic expected target"] },
    { id: "IA-FIX-05", priority: 5, name: "次级边界澄清", scope: ["师傅结算/提现语义", "用户发票承载"] },
    { id: "INTERACTION-SEPARATE", priority: 6, name: "交互串联另立任务", scope: ["本报告不评价、不实施"] }
  ]
};

await writeFile(outputPath, `${JSON.stringify(result, null, 2)}\n`, "utf8");
console.log(`Page path audit written: ${outputPath}`);
console.log(`Findings: P0=${result.findingsSummary.P0}, P1=${result.findingsSummary.P1}, P2=${result.findingsSummary.P2}`);
console.log(`Chains: ${chains.length}; unresolved refs: ${result.structuralAudit.unresolvedPageReferences.length}`);
