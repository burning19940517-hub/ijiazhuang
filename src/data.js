import { stage1ImplementedControlIdSet } from "./stage1-evidence.js";
import {
  ui2ControlAnnotations,
  ui2Entities,
  ui2IdMigrations,
  ui2PageDefinitions,
  ui2ScenarioSeeds
} from "./ui2-data.js";
import {
  ui3ControlAnnotations,
  ui3Entities,
  ui3IdMigrations,
  ui3PageDefinitions,
  ui3ScenarioSeeds
} from "./ui3-data.js";
import {
  ui4ControlAnnotations,
  ui4Entities,
  ui4IdMigrations,
  ui4PageDefinitions,
  ui4ScenarioSeeds
} from "./ui4-data.js";
import {
  ui5ControlAnnotations,
  ui5Entities,
  ui5PageDefinitions,
  ui5ScenarioSeeds
} from "./ui5-data.js";
import {
  ui6aControlAnnotations,
  ui6aEntities,
  ui6aIdMigrations,
  ui6aPageDefinitions,
  ui6aScenarioSeeds
} from "./ui6a-data.js";
import {
  ui6b1ControlAnnotations,
  ui6b1Entities,
  ui6b1IdMigrations,
  ui6b1PageDefinitions,
  ui6b1ScenarioSeeds
} from "./ui6b1-data.js";
import {
  ui6b2ControlAnnotations,
  ui6b2Entities,
  ui6b2IdMigrations,
  ui6b2PageDefinitions,
  ui6b2ScenarioSeeds
} from "./ui6b2-data.js";
import {
  ui6b3ControlAnnotations,
  ui6b3Entities,
  ui6b3IdMigrations,
  ui6b3PageDefinitions,
  ui6b3ScenarioSeeds
} from "./ui6b3-data.js";
import {
  tui1ControlAnnotations,
  tui1Entities,
  tui1IdMigrations,
  tui1PageDefinitions,
  tui1ScenarioSeeds
} from "./tui1-data.js";
import {
  tui2ControlAnnotations,
  tui2Entities,
  tui2IdMigrations,
  tui2PageDefinitions,
  tui2ScenarioSeeds
} from "./tui2-data.js";
import {
  tui3ControlAnnotations,
  tui3Entities,
  tui3IdMigrations,
  tui3PageDefinitions,
  tui3ScenarioSeeds
} from "./tui3-data.js";
import {
  aui1ControlAnnotations,
  aui1Entities,
  aui1IdMigrations,
  aui1PageDefinitions,
  aui1ScenarioSeeds
} from "./aui1-data.js";
import {
  aui2ControlAnnotations,
  aui2Entities,
  aui2IdMigrations,
  aui2PageDefinitions,
  aui2ScenarioSeeds
} from "./aui2-data.js";
import {
  aui3ControlAnnotations,
  aui3Entities,
  aui3IdMigrations,
  aui3PageDefinitions,
  aui3ScenarioSeeds
} from "./aui3-data.js";
import {
  aui4ControlAnnotations,
  aui4Entities,
  aui4IdMigrations,
  aui4PageDefinitions,
  aui4ScenarioSeeds
} from "./aui4-data.js";
import {
  aui5ControlAnnotations,
  aui5Entities,
  aui5IdMigrations,
  aui5PageDefinitions,
  aui5ScenarioSeeds
} from "./aui5-data.js";
import {
  aui6ControlAnnotations,
  aui6Entities,
  aui6IdMigrations,
  aui6PageDefinitions,
  aui6ScenarioSeeds
} from "./aui6-data.js";
import {
  aui7ControlAnnotations,
  aui7Entities,
  aui7IdMigrations,
  aui7PageDefinitions,
  aui7ScenarioSeeds
} from "./aui7-data.js";
import {
  aui8ControlAnnotations,
  aui8Entities,
  aui8IdMigrations,
  aui8PageDefinitions,
  aui8ScenarioSeeds
} from "./aui8-data.js";
import {
  aui9ControlAnnotations,
  aui9DeferredScopes,
  aui9Entities,
  aui9IdMigrations,
  aui9PageDefinitions,
  aui9ScenarioSeeds
} from "./aui9-data.js";
import {
  applyIaFixes,
  iaFixEntities,
  iaFixHandoffs,
  iaFixIdMigrations,
  iaFixPageDefinitions,
  iaFixScenarioSeeds
} from "./iafix-data.js";
import { stage1ControlAnnotations, stage1FlowDefinitions, stage1StateMachines } from "./stage1-data.js";

export const implementedPageIds = [
  "C-01", "C-02", "C-03", "C-04", "C-05",
  "C-06", "C-07-01", "C-07-02", "C-07-03", "C-07-04", "C-07-05", "C-08-01", "C-08-02", "C-08-03",
  "C-09-01", "C-09-02", "C-09-03", "C-10-01", "C-10-02",
  "C-11-01", "C-11-02", "C-11-03", "C-12",
  "C-13", "C-14",
  "C-15", "C-16-01", "C-16-02", "C-16-03", "C-16-04", "C-17",
  "C-18", "C-19-01", "C-19-02",
  "C-20-01", "C-20-02", "C-20-03", "C-20-04", "C-20-05",
  "C-LOGIN-01", "C-21-01", "C-21-02", "C-21-03", "C-21-04",
  "T-01-01", "T-01-02", "T-01-03", "T-02", "T-03",
  "T-04", "T-05", "T-06", "T-07", "T-08",
  "T-09-01", "T-09-02", "T-10", "T-11", "T-11-01", "T-12", "T-13", "T-14", "T-15-01", "T-15-02",
  "A-00-01", "A-01-01", "A-01-02", "A-01-05", "A-12-01", "A-12-06",
  "A-02-01", "A-02-02", "A-02-03", "A-02-04", "A-02-05",
  "A-04-01", "A-04-02", "A-04-03", "A-04-04", "A-04-05", "A-04-06",
  "A-03-01", "A-03-02", "A-03-03", "A-03-04", "A-03-05", "A-03-06", "A-03-07", "A-03-09", "A-03-10", "A-03-11", "A-03-12",
  "A-03-13", "A-03-14", "A-03-15", "A-03-16", "A-03-17", "A-03-18", "A-03-19",
  "A-05-01", "A-05-02", "A-05-03", "A-05-04", "A-05-06", "A-05-07", "A-05-08", "A-05-09", "A-05-10", "A-05-11", "A-05-12", "A-05-13", "A-12-03",
  "A-06-01", "A-06-02", "A-06-03", "A-06-04", "A-06-07", "A-06-08", "A-06-09", "A-06-10",
  "A-08-01", "A-08-02", "A-08-03", "A-08-04", "A-08-05", "A-08-10", "A-12-08",
  "A-06-05", "A-06-06", "A-06-11", "A-06-12", "A-06-13", "A-06-14", "A-06-15", "A-06-16", "A-06-17", "A-06-18",
  "A-07-01", "A-07-02", "A-07-03", "A-07-04", "A-07-05", "A-07-06", "A-07-07", "A-07-08", "A-12-09",
  "A-10-01", "A-10-02", "A-10-03", "A-10-05", "A-10-06", "A-10-08", "A-10-09", "A-10-10", "A-10-11", "A-10-12", "A-10-13", "A-10-14", "A-10-15", "A-10-16", "A-10-17", "A-11-05", "A-12-10",
  "A-03-08", "A-08-06", "A-08-07", "A-08-08", "A-08-09", "A-08-11", "A-08-12", "A-08-13", "A-08-14", "A-08-15", "A-08-16",
  "A-09-01", "A-09-02", "A-09-03", "A-09-04", "A-09-05", "A-09-06", "A-09-07", "A-09-08", "A-09-09", "A-09-10", "A-09-11", "A-09-12", "A-09-13", "A-09-14", "A-09-15", "A-12-11", "A-12-12"
  ,"A-01-03", "A-01-04", "A-05-05", "A-10-07", "A-11-01", "A-11-02", "A-11-03", "A-11-04", "A-12-02", "A-12-04", "A-12-05", "A-12-07"
];

export const pageDefinitions = {
  "C-01": {
    id: "C-01",
    name: "首页 / 产品库",
    prdMapping: "PRD C-02",
    module: "发现与产品库",
    role: "游客、注册用户",
    priority: "P0",
    objective: "让用户在首屏看到真实案例与商品，并按整装、局改、散件快速开始决策。",
    entry: "微信小程序启动、底部导航“主页”、活动回流",
    exits: ["C-02 搜索/筛选/结果", "C-03 案例详情", "C-04 商品详情", "C-05 收藏/最近浏览"],
    objects: ["Case", "Product", "CityServiceScope", "Favorite"],
    regions: ["定位与搜索", "运营广告", "类型分类", "案例流", "商品推荐", "平台保障", "底部导航"],
    rules: [
      "首页与产品库融合，首屏出现真实案例或商品。",
      "整装、局改、散件同时存在，不能互相替代。",
      "C端底部导航固定为主页、找工帮、消息、我的。",
      "商品质量由平台先受理；安装费平台统一定价。"
    ],
    responsive: "390×844 为主画布；430 宽度增加卡片留白；桌面预览保持手机内容宽度，不拉伸商品卡。",
    scenarios: [
      { id: "normal", name: "成都正常供给", decision: "继续浏览案例或选品" },
      { id: "no-service-city", name: "定位城市暂未开通", decision: "切换成都或先收藏内容" }
    ]
  },
  "C-02": {
    id: "C-02",
    name: "搜索 / 筛选 / 结果",
    prdMapping: "PRD C-03",
    module: "发现与产品库",
    role: "游客、注册用户",
    priority: "P0",
    objective: "把含糊的装修意图转成可比较的案例与商品结果，并支持恢复无结果筛选。",
    entry: "首页搜索框、分类频道、案例或商品标签",
    exits: ["C-03 案例详情", "C-04 商品详情", "返回 C-01 首页"],
    objects: ["SearchQuery", "FilterSet", "Case", "Product"],
    regions: ["搜索词", "历史与建议", "多维筛选", "已选条件", "排序", "结果列表", "恢复型空状态"],
    rules: [
      "筛选覆盖品类、空间、风格、预算、面积、商品类型与排序。",
      "结果数与已选条件必须同步。",
      "无结果时保留关键词，提供可解释的条件放宽建议。",
      "案例和商品在结果中保持对象类型可辨识。"
    ],
    responsive: "手机端筛选为底部抽屉的未来交互；当前绘制展开后的最终视觉。桌面审查仍保持手机阅读节奏。",
    scenarios: [
      { id: "normal", name: "有 18 条匹配", decision: "比较案例与商品并进入详情" },
      { id: "no-results", name: "预算与面积组合无结果", decision: "移除单个条件或恢复推荐组合" }
    ]
  },
  "C-03": {
    id: "C-03",
    name: "案例详情",
    prdMapping: "PRD C-04",
    module: "发现与产品库",
    role: "游客、注册用户",
    priority: "P0",
    objective: "用可验证的前后对比、预算与用料信息帮助用户判断案例是否值得复刻。",
    entry: "首页案例卡、搜索结果案例、收藏案例",
    exits: ["C-04 关联商品详情", "C-05 收藏/最近浏览", "返回来源页"],
    objects: ["Case", "SpaceZone", "MaterialBill", "ProductRelation", "Review"],
    regions: ["沉浸式媒体", "项目事实", "前后对比", "空间分区", "用料清单", "关联商品", "真实评价", "下一步"],
    rules: [
      "案例是效果内容对象，不得与可交易商品合并。",
      "关联商品区分整装、局改、散件。",
      "预算、面积、周期和城市必须可见。",
      "收藏、分享和关联商品 CTA 本阶段只完成视觉，不声称已执行。"
    ],
    responsive: "首图保持 16:11 裁切；信息指标在 390 宽两列、430 宽四列紧凑布局；长清单纵向阅读。",
    scenarios: [
      { id: "normal", name: "案例与商品均可用", decision: "继续查看关联局改或散件" },
      { id: "related-offline", name: "主关联套装已下架", decision: "改看替代商品或保存案例" }
    ]
  },
  "C-04": {
    id: "C-04",
    name: "商品详情",
    prdMapping: "PRD C-05",
    module: "发现与产品库",
    role: "游客、注册用户",
    priority: "P0",
    objective: "让用户理解商品适用范围、SKU、费用、责任与交期，再决定采用自测还是平台量房。",
    entry: "首页商品卡、搜索结果商品、案例关联商品、收藏商品",
    exits: ["后续 C-07 测量方式（未开始）", "C-05 收藏/最近浏览", "返回来源页"],
    objects: ["Product", "SKU", "SelectionItem", "MeasurementTask", "PriceQuote", "ServicePolicy"],
    regions: ["商品媒体", "类型与价格", "SKU/尺寸", "价格组成", "包含/不含", "库存工期", "安装与测量责任", "评价保障", "底部决策栏"],
    rules: [
      "整装、局改、散件可分别建立独立 SelectionItem 与 MeasurementTask。",
      "商品 A 完成测量不能锁死商品 B；同 SKU 再次购买可形成新任务。",
      "自测错误由用户承担；99元平台量房由平台负责，抵扣按后台配置。",
      "安装费平台统一定价，禁止师傅线下加价；商品质量平台负责。"
    ],
    responsive: "价格与责任信息优先；底部决策栏固定在手机安全区上方；长规格采用横向可读标签而非缩小字号。",
    scenarios: [
      { id: "normal", name: "标准尺寸可下单", decision: "选择自测或 99 元平台量房" },
      { id: "measurement-risk", name: "烟道与非标转角需复核", decision: "优先选择平台量房，避免自测责任风险" }
    ]
  },
  "C-05": {
    id: "C-05",
    name: "收藏 / 最近浏览",
    prdMapping: "PRD C-21",
    module: "发现与产品库",
    role: "注册用户",
    priority: "P1（本轮正式指定）",
    objective: "帮助用户重新找回案例与商品，对失效内容做可理解的替代决策。",
    entry: "我的 > 收藏与浏览、首页收藏入口、案例/商品收藏反馈后",
    exits: ["C-03 案例详情", "C-04 商品详情", "返回“我的”"],
    objects: ["FavoriteCollection", "BrowsingRecord", "Case", "ProductAvailability"],
    regions: ["分组标签", "筛选", "收藏列表", "浏览时间", "失效说明", "替代推荐", "批量管理"],
    rules: [
      "案例与商品分组，最近浏览保留时间信息。",
      "下架或失效内容不允许继续购买，但保留用户决策上下文。",
      "批量管理只改变收藏关系，不影响 SelectionItem 或订单。",
      "失效商品提供同类型替代，不静默删除。"
    ],
    responsive: "商品卡在手机端保持图片、价格、状态三段式；批量管理栏不遮挡底部导航。",
    scenarios: [
      { id: "normal", name: "收藏内容均有效", decision: "继续比较或回到详情" },
      { id: "invalid-items", name: "含下架与价格变化", decision: "删除失效项或查看替代商品" }
    ]
  }
};

function pendingControl(id, label, pageId, purpose, userAction, expectedResult, validation, dataObject, futureInterface, recovery) {
  return {
    id,
    label,
    pageId,
    purpose,
    userAction,
    expectedResult,
    validation,
    dataObject,
    futureInterface,
    sideEffects: "本阶段不执行路由、数据变更、通知、审计或资金副作用。",
    recovery,
    currentStatus: "interaction-pending"
  };
}

export const controlAnnotations = {
  "C-01": [
    pendingControl("C-01-CTL-01", "成都市 · 锦江区", "C-01", "选择当前服务城市并确认服务范围。", "点击定位区。", "打开城市选择；确认后刷新案例、商品和服务范围。", "定位拒绝时保留手动选城。", "CityServiceScope", "GET /cities、GET /service-scopes", "保留原城市并允许重试定位。"),
    pendingControl("C-01-CTL-02", "搜案例、厨房套装、墙板", "C-01", "进入搜索并携带当前城市。", "点击搜索框并输入关键词。", "进入 C-02，展示联想、历史和结果。", "空关键词进入发现态；超长关键词限制 40 字。", "SearchQuery", "GET /search/suggestions、GET /search", "网络失败保留关键词并提供重试。"),
    pendingControl("C-01-CTL-03", "全屋整装", "C-01", "按商品类型进入整装频道。", "点击分类。", "进入 C-02，预置商品类型=整装。", "服务城市不可用时仅浏览，不进入购买。", "FilterSet", "GET /catalog?type=whole", "清除预置条件返回首页推荐。"),
    pendingControl("C-01-CTL-04", "厨房局改", "C-01", "按空间与类型进入局改频道。", "点击分类。", "进入 C-02，预置空间=厨房、类型=局改。", "无供给时展示恢复型空状态。", "FilterSet", "GET /catalog?space=kitchen&type=partial", "移除预算或切换城市。"),
    pendingControl("C-01-CTL-05", "案例卡：89㎡原木奶油家", "C-01", "查看真实装修效果、成本和同款。", "点击案例卡。", "进入 C-03，并携带 CASE-CD-0089。", "案例不可用时保留摘要并推荐同城案例。", "Case", "GET /cases/CASE-CD-0089", "返回首页时恢复浏览位置。"),
    pendingControl("C-01-CTL-06", "商品卡：L型模块化厨房", "C-01", "查看局改商品详情与测量责任。", "点击商品卡。", "进入 C-04，并携带 SKU-KT-L-NA-20。", "库存、城市与尺寸规则需在详情再次校验。", "Product", "GET /products/SKU-KT-L-NA-20", "缺货时显示到货提醒或替代。"),
    pendingControl("C-01-CTL-07", "收藏", "C-01", "保存案例到个人收藏。", "点击心形按钮。", "登录后写入收藏并在 C-05 可见。", "游客需要登录；重复收藏幂等。", "FavoriteCollection", "POST /favorites", "失败保留页面并可重试。"),
    pendingControl("C-01-CTL-08", "主页 / 找工帮 / 消息 / 我的", "C-01", "切换 C 端一级导航。", "点击底部导航项。", "切换到对应根页面并保留当前浏览上下文。", "未登录访问消息或我的时触发授权。", "NavigationState", "客户端路由", "返回主页恢复上次滚动位置。")
  ],
  "C-02": [
    pendingControl("C-02-CTL-01", "原木厨房", "C-02", "编辑当前搜索关键词。", "点击输入框修改文字。", "刷新联想与结果，保留已选筛选。", "最多 40 字；过滤不可见控制字符。", "SearchQuery", "GET /search/suggestions", "请求失败保留旧结果与输入。"),
    pendingControl("C-02-CTL-02", "厨房", "C-02", "限定空间范围。", "点击筛选标签。", "结果数、条件条和列表同步更新。", "筛选值必须属于可用枚举。", "FilterSet", "GET /search?space=kitchen", "可单独移除该条件。"),
    pendingControl("C-02-CTL-03", "奶油风", "C-02", "限定风格。", "点击筛选标签。", "结果按风格重新计算。", "与商品类型兼容；无结果时说明冲突。", "FilterSet", "GET /search?style=cream", "一键恢复平台推荐组合。"),
    pendingControl("C-02-CTL-04", "8–15万", "C-02", "限定预算区间。", "点击预算标签。", "结果仅保留估价或价格范围相交内容。", "最低值不得高于最高值。", "FilterSet", "GET /search?budget=80000-150000", "移除预算恢复更广结果。"),
    pendingControl("C-02-CTL-05", "局改", "C-02", "筛选商品类型。", "点击商品类型标签。", "案例与商品结果继续区分对象类型。", "类型可多选但必须至少保留一个。", "FilterSet", "GET /search?productType=partial", "恢复整装/局改/散件全选。"),
    pendingControl("C-02-CTL-06", "综合排序", "C-02", "改变结果排序依据。", "点击排序菜单。", "按综合、热度、价格或评分重排。", "无价格的案例不参与价格排序。", "SortOption", "GET /search?sort=relevance", "排序请求失败恢复原顺序。"),
    pendingControl("C-02-CTL-07", "结果卡：暖木L型厨房局改", "C-02", "查看商品或案例详情。", "点击结果卡。", "按对象类型进入 C-03 或 C-04。", "对象 ID 与类型必须一致。", "SearchResult", "GET /products/{id} 或 /cases/{id}", "返回时保留筛选、排序和滚动。"),
    pendingControl("C-02-CTL-08", "恢复推荐条件", "C-02", "从无结果组合恢复可用条件。", "点击恢复按钮。", "保留关键词，移除冲突条件并展示推荐结果。", "仅移除被标记冲突的条件。", "FilterSet", "客户端筛选重置 + GET /search", "失败时逐项提示可移除条件。")
  ],
  "C-03": [
    pendingControl("C-03-CTL-01", "返回", "C-03", "返回真实来源页。", "点击返回。", "回到首页、搜索或收藏中的原位置。", "来源丢失时回到 C-01。", "NavigationState", "客户端路由", "回到首页推荐。"),
    pendingControl("C-03-CTL-02", "收藏案例", "C-03", "保存当前案例。", "点击收藏。", "收藏关系写入 C-05。", "游客先登录；重复操作幂等。", "FavoriteCollection", "POST /favorites", "失败时允许重试且不改变视觉状态。"),
    pendingControl("C-03-CTL-03", "分享", "C-03", "生成案例分享卡。", "点击分享。", "打开微信分享面板并携带案例归因参数。", "分享素材不可用时回退基础卡片。", "ShareAsset", "POST /share-assets", "关闭面板返回详情。"),
    pendingControl("C-03-CTL-04", "前 / 后对比", "C-03", "比较改造前后效果。", "拖动对比滑杆或切换标签。", "同一视角媒体可连续比较。", "前后媒体必须同空间、同视角标记。", "CaseMedia", "GET /cases/{id}/media", "加载失败显示单张完成图。"),
    pendingControl("C-03-CTL-05", "展开用料清单", "C-03", "查看空间对应主材、辅材和数量。", "点击清单标题。", "展开材料规格、用量与关联商品。", "仅展示公开价格与可购买项。", "MaterialBill", "GET /cases/{id}/materials", "加载失败保留空间摘要。"),
    pendingControl("C-03-CTL-06", "查看同款厨房局改", "C-03", "进入可交易的关联商品。", "点击关联商品。", "进入 C-04 并携带 SKU-KT-L-NA-20。", "下架时禁止进入购买态，展示替代。", "ProductRelation", "GET /products/{id}", "跳转替代商品或保留案例。"),
    pendingControl("C-03-CTL-07", "查看替代商品", "C-03", "在主关联商品下架时继续决策。", "点击替代卡。", "进入同类型、同空间的可售商品详情。", "替代必须明确价格与范围差异。", "ProductRelation", "GET /recommendations/alternatives", "无替代时保留收藏与客服入口。"),
    pendingControl("C-03-CTL-08", "咨询复刻方案", "C-03", "带案例上下文发起咨询。", "点击底部 CTA。", "进入聊天或量房方式选择并携带案例 ID。", "需要登录；服务城市校验。", "ConsultationIntent", "POST /consultations", "超出范围时允许收藏并切换城市。")
  ],
  "C-04": [
    pendingControl("C-04-CTL-01", "返回", "C-04", "返回真实来源页。", "点击返回。", "回到案例、搜索、首页或收藏的原位置。", "来源丢失时回到 C-01。", "NavigationState", "客户端路由", "回到首页产品流。"),
    pendingControl("C-04-CTL-02", "收藏商品", "C-04", "保存当前商品与 SKU 上下文。", "点击收藏。", "写入 C-05 商品收藏。", "重复收藏幂等；失效 SKU 记录 SPU。", "FavoriteCollection", "POST /favorites", "失败保留当前详情。"),
    pendingControl("C-04-CTL-03", "奶咖哑光", "C-04", "选择门板色。", "点击 SKU 选项。", "更新 SKU、价格、库存和交期快照。", "必须与台面和尺寸规则兼容。", "SelectionItem", "POST /selection-items/preview", "无库存时保持选择并提示替代。"),
    pendingControl("C-04-CTL-04", "20mm 石英石", "C-04", "选择台面材质。", "点击材质选项。", "更新价格组成和交期。", "高低柜跨度超过规则时需平台复核。", "SelectionItem", "POST /selection-items/preview", "恢复默认材质。"),
    pendingControl("C-04-CTL-05", "平台统一安装", "C-04", "选择平台安装服务。", "点击服务选项。", "增加 ¥9,800 安装费并写入选品快照。", "服务城市、商品属性和安装工种必须可用。", "SelectionItem", "POST /selection-items/preview", "不可服务时改为仅购商品或切换城市。"),
    pendingControl("C-04-CTL-06", "查看套装组成", "C-04", "核对主材、配件、辅材与不含项。", "点击展开。", "展开逐项清单和损耗说明。", "数量与 SKU 版本一致。", "BundleComposition", "GET /products/{id}/composition", "加载失败保留总项数和客服入口。"),
    pendingControl("C-04-CTL-07", "自行测量", "C-04", "为当前 SelectionItem 创建独立自测任务。", "点击测量方式。", "后续进入 C-07，自测责任由用户承担。", "必须确认尺寸提示；不自动修改用户值。", "MeasurementTask", "POST /measurement-tasks?subject=user", "草稿失败时保留当前 SKU 选择。"),
    pendingControl("C-04-CTL-08", "99元平台量房", "C-04", "为当前 SelectionItem 创建独立平台量房任务。", "点击主要 CTA。", "后续进入 C-08；测量错误责任由平台承担，抵扣按配置。", "地址与服务范围校验；同 SKU 再购生成新任务。", "MeasurementTask", "POST /measurement-tasks?subject=platform", "超范围时允许改地址、收藏或咨询。")
  ],
  "C-05": [
    pendingControl("C-05-CTL-01", "案例", "C-05", "切换收藏对象分组。", "点击分组标签。", "展示案例收藏并保留筛选。", "仅展示当前账户数据。", "FavoriteCollection", "GET /favorites?type=case", "加载失败保留标签和重试。"),
    pendingControl("C-05-CTL-02", "商品", "C-05", "切换到商品收藏。", "点击分组标签。", "展示商品价格、状态与选择上下文。", "下架项不能进入购买。", "FavoriteCollection", "GET /favorites?type=product", "展示替代商品。"),
    pendingControl("C-05-CTL-03", "最近浏览", "C-05", "查看最近浏览轨迹。", "点击分组标签。", "按日期分组展示浏览记录。", "遵循隐私设置和保留周期。", "BrowsingRecord", "GET /browsing-records", "无记录时推荐回首页浏览。"),
    pendingControl("C-05-CTL-04", "仅看可购买", "C-05", "过滤失效商品。", "点击筛选。", "列表只保留可售商品，失效数量仍可见。", "仅对商品分组生效。", "FavoriteFilter", "客户端过滤", "关闭筛选恢复全部记录。"),
    pendingControl("C-05-CTL-05", "卡片：89㎡原木奶油家", "C-05", "返回案例详情继续决策。", "点击案例卡。", "进入 C-03 并携带收藏来源。", "案例删除时进入解释与替代状态。", "Case", "GET /cases/{id}", "返回后保留列表位置。"),
    pendingControl("C-05-CTL-06", "卡片：L型模块化厨房", "C-05", "返回商品详情。", "点击商品卡。", "进入 C-04 并重新校验价格与库存。", "价格变化需明确展示，不沿用旧快照。", "Product", "GET /products/{id}", "缺货时展示到货提醒或替代。"),
    pendingControl("C-05-CTL-07", "查看同类替代", "C-05", "从下架商品恢复选品。", "点击替代按钮。", "进入同空间、同类型的替代商品列表。", "不得把替代默认为原商品或原任务。", "ProductRecommendation", "GET /recommendations/alternatives", "无替代时保留咨询与删除。"),
    pendingControl("C-05-CTL-08", "批量管理", "C-05", "选择并删除收藏关系。", "点击管理并勾选项目。", "打开批量操作栏，确认后仅删除收藏。", "失效与有效项目均可选；重复提交幂等。", "FavoriteCollection", "DELETE /favorites", "失败项目保留并逐项说明。")
  ]
};

controlAnnotations["C-01"].push(
  pendingControl("C-01-CAT-03", "卫浴焕新", "C-01", "进入卫生间局改与整装供给。", "点击分类。", "进入 C-02，预置空间=卫生间。", "服务范围与防水工种供给需可用。", "FilterSet", "GET /catalog?space=bathroom", "无供给时切换城市或保留收藏。"),
  pendingControl("C-01-CAT-04", "墙板散件", "C-01", "进入可单独购买的墙板散件。", "点击分类。", "进入 C-02，预置类型=散件、品类=墙板。", "价格按片或平方米明确，安装属性单独校验。", "FilterSet", "GET /catalog?category=wall-panel", "恢复全部品类。"),
  pendingControl("C-01-CAT-05", "收纳系统", "C-01", "发现玄关、客厅和卧室收纳商品。", "点击分类。", "进入 C-02，预置品类=收纳。", "定制商品必须进入测量路径。", "FilterSet", "GET /catalog?category=storage", "无结果时推荐同空间案例。"),
  pendingControl("C-01-CAT-06", "阳台改造", "C-01", "发现阳台局改案例与商品。", "点击分类。", "进入 C-02，预置空间=阳台。", "服务城市与物业限制需在详情说明。", "FilterSet", "GET /catalog?space=balcony", "保留关键词并放宽商品类型。"),
  pendingControl("C-01-CAT-07", "同城案例", "C-01", "查看当前城市真实完工案例。", "点击分类。", "进入 C-02 案例结果，预置城市=成都。", "案例城市必须与公开地址范围一致。", "CaseSearch", "GET /cases?city=chengdu", "无同城案例时推荐邻近城市并明确差异。"),
  pendingControl("C-01-CAT-08", "99元量房", "C-01", "了解并预约平台量房服务。", "点击分类。", "后续进入 C-08 预约量房。", "地址、时段和服务范围校验；抵扣以配置为准。", "MeasurementTask", "POST /measurement-tasks?subject=platform", "超范围时可改地址或咨询客服。"),
  pendingControl("C-01-MORE-01", "查看更多案例", "C-01", "进入完整案例列表。", "点击查看更多。", "进入 C-02 并预置对象类型=案例。", "保留当前城市和频道。", "SearchQuery", "GET /cases", "返回时恢复首页浏览位置。"),
  pendingControl("C-01-PROD-02", "轻法式卫浴整装", "C-01", "查看卫浴整装商品。", "点击商品卡。", "进入 C-04 并携带卫浴 SKU。", "重新校验成都服务范围和防水质保。", "Product", "GET /products/SKU-BR-FR-12", "不可售时显示替代。"),
  pendingControl("C-01-PROD-03", "橡木纹快装墙板", "C-01", "查看标准散件商品。", "点击商品卡。", "进入 C-04 并携带墙板 SKU。", "库存、单位价和安装属性需重新校验。", "Product", "GET /products/SKU-WP-OAK-60", "缺货时订阅到货或选择替代。"),
  pendingControl("C-01-PROD-04", "玄关通顶收纳系统", "C-01", "查看定制收纳商品。", "点击商品卡。", "进入 C-04 并携带收纳 SKU。", "定制商品必须创建独立测量任务。", "Product", "GET /products/SKU-ST-HALL-01", "超范围时保留收藏与咨询。")
);

controlAnnotations["C-02"].push(
  pendingControl("C-02-CTL-09", "面积筛选", "C-02", "按案例面积或商品适用面积收敛结果。", "选择面积区间。", "更新条件条、结果数和列表。", "面积区间与预算冲突时提示原因。", "FilterSet", "GET /search?area={range}", "可单独移除面积条件。"),
  pendingControl("C-02-RES-02", "结果卡：89㎡原木奶油家", "C-02", "从搜索结果查看案例详情。", "点击案例结果。", "进入 C-03 并携带案例 ID。", "对象类型必须为 Case。", "SearchResult", "GET /cases/CASE-CD-0089", "返回后恢复筛选和位置。"),
  pendingControl("C-02-RES-03", "结果卡：原木吊柜模块", "C-02", "从搜索结果查看散件商品。", "点击商品结果。", "进入 C-04 并携带散件 SKU。", "重新校验库存、城市和安装属性。", "SearchResult", "GET /products/{id}", "缺货时显示替代。")
);

controlAnnotations["C-03"].push(
  pendingControl("C-03-CTL-09", "底部收藏", "C-03", "在拇指区保存当前案例。", "点击底部收藏。", "写入收藏并与顶部收藏状态同步。", "游客先登录；重复收藏幂等。", "FavoriteCollection", "POST /favorites", "失败保留详情并可重试。"),
  pendingControl("C-03-CTL-10", "底部查看替代商品", "C-03", "在主关联商品下架时进入替代结果。", "点击底部主要 CTA。", "进入 C-02，预置同空间、同类型、近似预算。", "替代必须明确差异并创建新 SelectionItem。", "ProductRecommendation", "GET /recommendations/alternatives", "无替代时保留案例与客服入口。")
);

controlAnnotations["C-05"].push(
  pendingControl("C-05-CASE-02", "收藏案例：68㎡中古绿小家", "C-05", "打开第二个收藏案例。", "点击案例卡。", "进入 C-03 并携带对应案例 ID。", "案例删除时展示解释与替代。", "Case", "GET /cases/{id}", "返回时恢复收藏位置。"),
  pendingControl("C-05-CASE-03", "收藏案例：适老卫浴", "C-05", "打开第三个收藏案例。", "点击案例卡。", "进入 C-03 并携带对应案例 ID。", "公开信息与服务城市重新校验。", "Case", "GET /cases/{id}", "不可用时推荐同类案例。"),
  pendingControl("C-05-PROD-03", "收藏商品：轻法式卫浴整装", "C-05", "重新查看有效卫浴商品。", "点击商品卡。", "进入 C-04 并重新校验价格与库存。", "不得沿用旧价格快照。", "Product", "GET /products/{id}", "不可售时显示替代。"),
  pendingControl("C-05-CTL-09", "我的页底部导航", "C-05", "切换 C 端一级导航。", "点击底部导航项。", "切换到主页、找工帮、消息或我的。", "未登录访问消息或我的时触发授权。", "NavigationState", "客户端路由", "返回收藏页恢复分组和位置。")
);

Object.assign(pageDefinitions, ui2PageDefinitions);
Object.assign(controlAnnotations, ui2ControlAnnotations);
Object.assign(pageDefinitions, ui3PageDefinitions);
Object.assign(controlAnnotations, ui3ControlAnnotations);
Object.assign(pageDefinitions, ui4PageDefinitions);
Object.assign(controlAnnotations, ui4ControlAnnotations);
Object.assign(pageDefinitions, ui5PageDefinitions);
Object.assign(controlAnnotations, ui5ControlAnnotations);
Object.assign(pageDefinitions, ui6aPageDefinitions);
Object.assign(controlAnnotations, ui6aControlAnnotations);
Object.assign(pageDefinitions, ui6b1PageDefinitions);
Object.assign(controlAnnotations, ui6b1ControlAnnotations);
Object.assign(pageDefinitions, ui6b2PageDefinitions);
Object.assign(controlAnnotations, ui6b2ControlAnnotations);
Object.assign(pageDefinitions, ui6b3PageDefinitions);
Object.assign(controlAnnotations, ui6b3ControlAnnotations);
Object.assign(pageDefinitions, tui1PageDefinitions);
Object.assign(controlAnnotations, tui1ControlAnnotations);
Object.assign(pageDefinitions, tui2PageDefinitions);
Object.assign(controlAnnotations, tui2ControlAnnotations);
Object.assign(pageDefinitions, tui3PageDefinitions);
Object.assign(controlAnnotations, tui3ControlAnnotations);
Object.assign(pageDefinitions, aui1PageDefinitions);
Object.assign(controlAnnotations, aui1ControlAnnotations);
Object.assign(pageDefinitions, aui2PageDefinitions);
Object.assign(controlAnnotations, aui2ControlAnnotations);
Object.assign(pageDefinitions, aui3PageDefinitions);
Object.assign(controlAnnotations, aui3ControlAnnotations);
Object.assign(pageDefinitions, aui4PageDefinitions);
Object.assign(controlAnnotations, aui4ControlAnnotations);
Object.assign(pageDefinitions, aui5PageDefinitions);
Object.assign(controlAnnotations, aui5ControlAnnotations);
Object.assign(pageDefinitions, aui6PageDefinitions);
Object.assign(controlAnnotations, aui6ControlAnnotations);
Object.assign(pageDefinitions, aui7PageDefinitions);
Object.assign(controlAnnotations, aui7ControlAnnotations);
Object.assign(pageDefinitions, aui8PageDefinitions);
Object.assign(controlAnnotations, aui8ControlAnnotations);
Object.assign(pageDefinitions, aui9PageDefinitions);
Object.assign(controlAnnotations, aui9ControlAnnotations);
applyIaFixes(pageDefinitions, controlAnnotations);
Object.entries(stage1ControlAnnotations).forEach(([pageId, controls]) => {
  controlAnnotations[pageId] = [...(controlAnnotations[pageId] || []), ...controls];
});

const customerModules = [
  ["启动与授权", [["C-LOGIN-01", "启动、登录与微信授权"]]],
  ["发现与产品库", [["C-01", "首页/产品库"], ["C-02", "搜索/筛选/结果"], ["C-03", "案例详情"], ["C-04", "商品详情"], ["C-05", "收藏/最近浏览"]]],
  ["选品与测量", [
    ["C-06", "购物车/选品清单"],
    ["C-07-01", "测量方式选择"],
    ["C-07-02", "自测说明与测量范围"],
    ["C-07-03", "自测数据录入"],
    ["C-07-04", "测量照片与佐证"],
    ["C-07-05", "测量汇总、责任确认与快照"],
    ["C-08-01", "99元量房预约"],
    ["C-08-02", "量房预约详情、进度与取消规则"],
    ["C-09-01", "尺寸与方案确认"],
    ["C-09-02", "最终报价与商家确认进度"],
    ["C-09-03", "主订单确认与提交"],
    ["C-10-01", "阶段款支付单/微信支付确认"],
    ["C-10-02", "支付结果与下一步"]
  ]],
  ["找工帮", [
    ["C-11-01", "1公里师傅地图与列表"],
    ["C-11-02", "找工需求填写与确认"],
    ["C-11-03", "平台派单进度与匹配结果"],
    ["C-12", "师傅公开详情"]
  ]],
  ["消息", [["C-13", "消息中心/会话列表"], ["C-14", "会话详情"]]],
  ["我的与交易", [["C-15", "我的"], ["C-16-01", "订单列表"], ["C-16-02", "订单详情"], ["C-17", "支付中心"], ["C-18", "验收与评价"], ["C-19-01", "售后申请"], ["C-19-02", "售后详情与处理进度"], ["C-20-01", "推广中心首页"], ["C-20-02", "推广素材与邀请"], ["C-20-03", "我的团队与二级关系"], ["C-20-04", "推广订单与佣金明细"], ["C-20-05", "佣金账户与提现"], ["C-21-01", "个人资料编辑"], ["C-21-02", "收货与服务地址管理"], ["C-21-03", "房屋/户型档案管理"], ["C-21-04", "账户、安全与通用设置"]]]
];

const workerModules = [
  ["身份与入驻", [["T-01-01", "师傅登录与身份选择"], ["T-01-02", "入驻申请与实名认证/资质"], ["T-01-03", "入驻审核进度与结果"]]],
  ["工作台与派单", [["T-02", "工作台"], ["T-03", "平台派单详情与接单确认"], ["T-04", "订单列表"]]],
  ["现场履约", [["T-05", "订单详情/履约任务"], ["T-06", "到场签到与施工记录"], ["T-07", "增项申请与确认进度"], ["T-08", "完工提交"]]],
  ["消息", [["T-09-01", "消息中心/会话列表"], ["T-09-02", "会话详情"]]],
  ["我的与经营", [["T-10", "我的"], ["T-11", "收入与结算"], ["T-12", "个人资料、公开主页与资质"], ["T-13", "服务区域、技能与接单设置"], ["T-14", "评价、投诉/违规与申诉"]]]
];

const insertAfterStablePage = (modules, afterPageId, pageTuple) => {
  const module = modules.find(([, pages]) => pages.some(([id]) => id === afterPageId));
  if (!module || module[1].some(([id]) => id === pageTuple[0])) return;
  const index = module[1].findIndex(([id]) => id === afterPageId);
  module[1].splice(index + 1, 0, pageTuple);
};

insertAfterStablePage(customerModules, "C-08-02", ["C-08-03", "量房报告详情"]);
insertAfterStablePage(customerModules, "C-16-02", ["C-16-03", "物流包裹详情"]);
insertAfterStablePage(customerModules, "C-16-03", ["C-16-04", "安装服务详情与施工进度"]);
insertAfterStablePage(workerModules, "T-11", ["T-11-01", "师傅提现申请与记录"]);
workerModules.push(["量房服务", [["T-15-01", "平台量房任务详情"], ["T-15-02", "现场量房数据与报告提交"]]]);

const adminModules = [
  ["A-00", "安全入口", ["后台登录与安全验证"]],
  ["A-01", "运营工作台", ["经营总览/仪表盘", "全局待办与审批中心", "异常预警", "跨端履约监控", "审批任务详情"]],
  ["A-02", "用户中心", ["用户列表", "用户详情", "地址、房屋与测量引用", "交易、售后与推广关系", "用户账号限制与处置"]],
  ["A-03", "产品与商家", ["商家与店铺列表", "商家与店铺详情", "案例列表与运营排序", "商品列表", "SKU、套装BOM与测量规则", "价格、库存、城市与配送可售能力", "商品安装属性、测量要求与平台价目引用", "分销属性/佣金预算", "商家入驻申请列表", "商家入驻审核详情", "商家成员账号与角色", "商家风险处置", "类目、属性与前台导航配置", "商品创建与编辑", "商品详情与版本档案", "案例编辑与详情", "案例发布审核", "商品与案例素材库", "商品发布与变更审核"]],
  ["A-04", "师傅中心", ["师傅列表", "师傅入驻申请与审核工作区", "师傅详情与公开档案", "师傅能力、服务范围与排班", "师傅评分、违规与申诉", "师傅账号限制、清退与结算阻断"]],
  ["A-05", "预订单中心", ["方案与报价列表", "测量任务详情与尺寸版本", "报价、商品清单与费用工作区", "商家确认队列", "替代商家/商品推荐", "方案尺寸确认与正式订单前检查", "测量任务列表", "自测数据审核工作区", "99元上门量房服务单列表", "上门量房服务单详情", "测量报告与版本对照", "方案详情与编辑工作区", "商家确认详情"]],
  ["A-06", "正式订单中心", ["主订单列表", "主订单聚合详情", "商家子订单详情", "订单阶段款详情、截止与逾期", "子订单生产、发货与物流列表", "安装工单列表", "拆单、合单与金额归属规则", "订单改价、人工调整与取消工作区", "订单全量操作时间线", "商家子订单列表", "物流包裹详情", "安装需求列表", "安装需求详情与工单闸门", "安装工单详情", "预约与到场管理", "施工日志与证据工作区", "增项审核与确认工作区", "完工与验收管理"]],
  ["A-07", "调度中心", ["平台派单任务池", "地图与候选师傅对照", "候选推荐因子与排序解释", "派单任务详情与确认", "拒单、超时与改派队列", "量房派单策略版本", "安装派单策略版本", "履约异常监控"]],
  ["A-08", "支付与财务", ["支付单列表", "阶段款支付合同、合并支付与分摊", "微信流水、回调与人工对账队列", "退款申请列表与金额试算", "退款审核、执行与失败重试详情", "商家结算单列表", "师傅结算单列表", "结算调整、冻结与冲正", "发票、开票与红冲工作区", "微信支付单详情", "商家结算单详情", "师傅结算单详情", "结算批次、审核与打款工作区", "财务运营工作台", "对账差异详情与调账草案", "平台收入与服务费明细"]],
  ["A-09", "推广分销", ["推广员列表与审核", "一级/二级关系图", "90天归因记录与覆盖", "商品佣金规则与快照", "佣金账本与退款扣减", "提现申请列表", "负佣金、应收候选与追偿不足", "自购、刷佣与关联账户风险", "推广员详情", "二级关系变更审核", "归因冲突处理详情", "佣金记录详情与试算", "佣金冻结、冲正与结算队列", "提现审核与失败恢复详情", "推广钱包与账本"]],
  ["A-10", "客服与售后", ["客服会话列表", "售后与投诉列表", "责任判定与证据", null, "整改任务列表", "质保规则与版本", "赔付与责任方追偿", "争议与平台复核列表", "客服会话详情", "售后详情工作区", "售后处理方案工作区", "整改任务详情", "争议案卷与平台复核详情", "客服工单队列", "客服工单详情", "售后异常与高风险队列", "再次验收工作区"]],
  ["A-11", "运营内容", ["首页装修", "广告/专题/频道", "热词/推荐排序", "城市差异化", "客服消息模板、快捷回复与通知配置"]],
  ["A-12", "风控与系统", ["角色/权限/数据权限", "审批矩阵", "业务参数配置", "协议与版本", "风控规则/命中记录", "敏感操作日志", "城市/服务范围/地图隐私", "订单阶段款、分摊与退款规则版本", "安装工单、增项与验收规则版本", "整改、再次验收与争议升级规则版本", "平台服务费与商家/师傅结算规则版本", "推广归因、佣金、提现与追偿规则版本"]]
];

function normalizeModules(platformId, modules) {
  return modules.map(([name, pages], moduleIndex) => ({
    id: `${platformId}-M${String(moduleIndex + 1).padStart(2, "0")}`,
    name,
    pages: pages.map(([id, pageName]) => ({ id, name: pageName }))
  }));
}

export const architectureTree = [
  { id: "customer", name: "C端小程序", formFactor: "phone", modules: normalizeModules("C", customerModules) },
  { id: "worker", name: "师傅端", formFactor: "phone", modules: normalizeModules("T", workerModules) },
  {
    id: "admin",
    name: "平台运营后台",
    formFactor: "desktop",
    modules: adminModules.map(([id, name, pages]) => ({
      id,
      name,
      pages: pages.map((pageName, index) => ({
        id: `${id}-${String(index + 1).padStart(2, "0")}`,
        name: pageName
      })).filter((page) => page.name)
    }))
  }
];

const scenarioSeeds = {
  "C-01": {
    normal: { city: "成都", serviceAvailable: true, campaign: "盛夏装配焕新季" },
    "no-service-city": { city: "眉山", serviceAvailable: false, campaign: "内容可浏览，服务暂未开通" }
  },
  "C-02": {
    normal: { keyword: "原木厨房", resultCount: 18, filters: ["厨房", "奶油风", "8–15万", "局改"] },
    "no-results": { keyword: "原木厨房", resultCount: 0, filters: ["厨房", "奶油风", "5万以内", "120㎡以上", "局改"] }
  },
  "C-03": {
    normal: { caseId: "CASE-CD-0089", relatedProductAvailable: true },
    "related-offline": { caseId: "CASE-CD-0089", relatedProductAvailable: false }
  },
  "C-04": {
    normal: { skuId: "SKU-KT-L-NA-20", measurementRisk: false, serviceAvailable: true },
    "measurement-risk": { skuId: "SKU-KT-L-NA-20", measurementRisk: true, serviceAvailable: true }
  },
  "C-05": {
    normal: { group: "案例", invalidCount: 0 },
    "invalid-items": { group: "商品", invalidCount: 2 }
  },
  ...ui2ScenarioSeeds,
  ...ui3ScenarioSeeds,
  ...ui4ScenarioSeeds,
  ...ui5ScenarioSeeds,
  ...ui6aScenarioSeeds,
  ...ui6b1ScenarioSeeds,
  ...ui6b2ScenarioSeeds,
  ...ui6b3ScenarioSeeds,
  ...tui1ScenarioSeeds,
  ...tui2ScenarioSeeds,
  ...tui3ScenarioSeeds,
  ...aui1ScenarioSeeds,
  ...aui2ScenarioSeeds
  ,...aui3ScenarioSeeds
  ,...aui4ScenarioSeeds
  ,...aui5ScenarioSeeds
  ,...aui6ScenarioSeeds
  ,...aui7ScenarioSeeds
  ,...aui8ScenarioSeeds
  ,...aui9ScenarioSeeds
  ,...iaFixScenarioSeeds
};

export function buildManifest() {
  const nodes = [];
  const pages = [];
  let platformOrder = 0;

  nodes.push({ id: "NODE-PROJECT", parentId: null, kind: "project", name: "爱家装", order: 1 });
  for (const platform of architectureTree) {
    platformOrder += 1;
    const platformNodeId = `NODE-${platform.id.toUpperCase()}`;
    nodes.push({ id: platformNodeId, parentId: "NODE-PROJECT", kind: "platform", name: platform.name, order: platformOrder });
    platform.modules.forEach((module, moduleIndex) => {
      const moduleNodeId = `NODE-${module.id}`;
      nodes.push({ id: moduleNodeId, parentId: platformNodeId, kind: "module", name: module.name, order: moduleIndex + 1 });
      module.pages.forEach((page, pageIndex) => {
        const complete = implementedPageIds.includes(page.id);
        const definition = pageDefinitions[page.id];
        nodes.push({ id: `NODE-${page.id}`, parentId: moduleNodeId, kind: "page", name: page.name, pageId: page.id, order: pageIndex + 1 });
        pages.push({
          id: page.id,
          platformId: platform.id,
          moduleId: module.id,
          name: page.name,
          route: complete ? `/#/page/${page.id}` : null,
          priority: definition?.priority || (platform.id === "customer" && /^C-(0[1-9]|1[0-9]|20)$/.test(page.id) ? "P0" : "P1"),
          status: "incomplete",
          uiStatus: complete ? "ui-complete" : "not-started",
          interactionStatus: "interaction-pending",
          purpose: definition?.objective || "后续模块按真实任务边界绘制。",
          roles: definition ? definition.role.split("、") : [],
          entryPoints: definition ? [definition.entry] : [],
          exitPoints: definition?.exits || [],
          preconditions: [],
          regions: definition?.regions || [],
          data: definition?.objects || [],
          controlIds: (controlAnnotations[page.id] || []).map((control) => control.id),
          scenarioIds: (definition?.scenarios || []).map((scenario) => `${page.id}:${scenario.id}`),
          validationIds: [],
          ruleIds: (definition?.rules || []).map((_, index) => `RULE-${page.id}-${index + 1}`),
          permissionIds: [],
          crossSystemEffects: [],
          handoffIds: iaFixHandoffs.filter((handoff) =>
            [
              ...handoff.source.map((item) => item.pageId),
              ...handoff.receiveQueue.map((item) => item.pageId),
              ...handoff.detailProcessing.map((item) => item.pageId),
              ...handoff.resultReview.map((item) => item.pageId)
            ].includes(page.id)
          ).map((handoff) => handoff.id),
          runtimeTestIds: (controlAnnotations[page.id] || []).map((control) => `RT-${control.id}`),
          acceptanceIds: [],
          limitations: complete ? ["页面与材料业务控件已完成分阶段真实浏览器验收；外部渠道仍为本地模拟。"] : ["尚未进入页面绘制阶段。"]
        });
      });
    });
  }

  const controls = Object.values(controlAnnotations).flat().map((control) => {
    const stage1Implemented = stage1ImplementedControlIdSet.has(control.id);
    return ({
    id: control.id,
    pageId: control.pageId,
    label: control.label,
    controlType: "material-control",
    trigger: control.userAction,
    guard: control.validation,
    disabledReason: stage1Implemented ? null : "尚未进入对应交互实现批次。",
    feedback: stage1Implemented ? "已由 Stage 1 runtime contract 在真实浏览器中验证。" : "仅提供视觉按压、焦点与禁用语义。",
    expectedResult: {
      documentedResult: control.expectedResult,
      runtimeStatus: stage1Implemented ? "implemented-evidence-derived" : "interaction-pending",
      targetKind: control.expectedPageId
        ? "page"
        : Object.keys(control).some((key) => key.startsWith("expectedPageIdBy"))
          ? "page-resolver"
          : control.surface
            ? "surface"
            : "state",
      expectedPageId: control.expectedPageId || null,
      expectedRoute: control.expectedRoute || (control.expectedPageId ? `/#/page/${control.expectedPageId}` : null),
      expectedState: control.expectedState || control.state || null,
      surface: control.surface || null,
      resolver: Object.fromEntries(Object.entries(control).filter(([key]) => key.startsWith("expectedPageIdBy") || key === "defaultPageId"))
    },
    failure: control.recovery,
    recovery: control.recovery,
    futureInterface: control.futureInterface,
    currentStatus: stage1Implemented ? "implemented-evidence-derived" : control.currentStatus
  });
  });

  const scenarios = Object.entries(scenarioSeeds).flatMap(([pageId, seeds]) => {
    const platformId = pageId.startsWith("A-") ? "admin" : pageId.startsWith("T-") ? "worker" : "customer";
    return Object.entries(seeds).map(([id, seed]) => ({
      id: `${pageId}:${id}`,
      platformId,
      pageId,
      actor: platformId,
      seed,
      permissions: ["browse"],
      integrationOutcomes: {},
      entryRoute: `/#/page/${pageId}?scenario=${id}`,
      expectedActivePage: pageId,
      expectedState: id,
      resetMethod: "评审工作台场景选择器",
      reviewPurpose: pageDefinitions[pageId].scenarios.find((scenario) => scenario.id === id)?.decision || ""
    }));
  });

  const rules = implementedPageIds.flatMap((pageId) =>
    pageDefinitions[pageId].rules.map((text, index) => ({
      id: `RULE-${pageId}-${index + 1}`,
      pageId,
      text,
      configurable: /配置|范围|抵扣|费/.test(text)
    }))
  );

  const runtimeTests = controls.map((control) => {
    const defaultScenarioId = pageDefinitions[control.pageId]?.scenarios?.[0]?.id || "normal";
    return {
      id: `RT-${control.id}`,
      startPath: `/#/page/${control.pageId}?scenario=${defaultScenarioId}`,
      scenarioId: `${control.pageId}:${defaultScenarioId}`,
      pageId: control.pageId,
      controlId: control.id,
      action: "not-run",
      expect: { documentedResult: control.expectedResult },
      forbid: { genericSuccessToastOnly: true },
      risk: "deferred-by-stage",
      actualResult: null,
      status: "not-run",
      evidence: "C端、师傅端与后台 A-UI-1～A-UI-9 页面绘制阶段按正式阶段规则不运行产品交互测试。",
      validator: null,
      timestamp: null
    };
  });

  return {
    schemaVersion: "2.0",
    project: {
      name: "爱家装",
      version: "1.9.0-interaction-stage1-candidate",
      projectType: "multi-role marketplace + field service",
      sourceOfTruth: "爱家装 V1.1 PRD + 本轮已确定业务基线",
      simulationBoundary: "Stage 1 仅对公共运行内核与 GS-01～GS-04 使用显式本地模拟实体；不调用真实支付、地图、上传、消息或后端服务。",
      updatedTime: "2026-08-02T23:00:00+08:00",
      activeStage: "交互阶段 1：公共运行内核与四条跨角色黄金链；其余页面与控件保持 interaction-pending/not-run",
      lastAcceptedProductionVersion: "Version 12（只读参考，不修改）",
      deploymentPolicy: "local-only; no Sites; no deployment"
    },
    referenceContract: {
      source: "旧原型代表图片与 V1.2 审查报告",
      parityStatus: "ui-stage-only",
      transferableMechanics: ["三栏审查工作台", "页面树", "同页场景", "逐控件注释"],
      nonTransferable: ["旧业务结论", "旧完成率", "旧导航错误", "旧乱码界面"]
    },
    assumptions: [
      "本轮用户指定的 C-01 至 C-05 编号优先于旧 PRD 编号，prdMapping 保留映射。",
      "产品交互统一留到第二阶段，当前 runtimeTests 均为 not-run。",
      "收藏/最近浏览虽为 PRD P1，但因本轮正式点名，纳入 UI-1。",
      "UI-2 将旧 C-07/C-08 拆成持久任务页面，旧 ID 仅作 alias/migration，不再作为页面树节点。",
      "UI-3 将旧 C-09/C-10 拆成五个方案确认与交易起点持久页面，旧 ID 仅作 alias/migration。",
      "UI-4 将旧 C-11 拆成附近供给、需求填写、平台派单三个持久页面；C-12 保留稳定 ID 并按公开脱敏边界重定义。",
      "找工帮只展示 1km 内模糊聚合与公开资料；需求由平台匹配，不直接雇佣、不自由议价、不公开联系方式。",
      "UI-5 保持 C-13/C-14 稳定页面边界；平台通知、会话类型、附件、安全提示、发送失败和只读状态均作为同页场景或组件。",
      "聊天允许发送电话号码和微信号，首次只展示非强制安全提示；付款与加价必须在平台内完成。",
      "UI-6A 将旧 C-16 拆为订单列表 C-16-01 与订单详情 C-16-02；状态、空态、逾期和履约差异继续作为同页场景。",
      "支付中心保持为‘我的’内页，推广佣金和提现继续属于独立推广中心。",
      "30%/50%/20% 与触发、截止、逾期结果是 V1 可配置演示基线，不代表最终不可调整业务政策。",
      "UI-6B1 保留 C-18 稳定 ID，并将旧 C-19 拆为售后申请 C-19-01 与处理详情 C-19-02；所有状态继续作为同页场景。",
      "自动确认 30 天、责任方 24 小时响应、72 小时整改结果与最多 2 次整改均为后台可配置演示基线。",
      "验收与售后页面只绘制 UI 与注释，不提交验收、评价、售后、证据、退款、整改、仲裁或客服副作用。",
      "UI-6B2 将旧 C-20 拆为推广首页、素材邀请、两级团队、推广订单佣金、佣金账户提现五个持久页，旧 ID 仅作 alias/migration。",
      "首次有效绑定90天为已确定规则；90天内不覆盖、自购不计佣、一级5%/二级2%、净商品实付口径、结算观察期、最低提现100元、手续费0元、1—7个工作日到账及追偿处理均为后台可配置的V1演示基线。",
      "推广与提现页面只绘制 UI 与注释，不执行分享、绑定、归因、佣金、提现、申诉或客服副作用。",
      "UI-6B3 保留 C-LOGIN-01 稳定 ID，并将旧 C-21 拆为个人资料、地址、房屋资产、账户安全四个持久任务页，旧 C-21 仅作 alias/migration。",
      "头像昵称、手机号、定位、相机和相册权限按实际使用时机申请；游客可浏览首页、案例和商品，受保护动作再触发登录。",
      "HouseProfile 只是用户资产容器，不替代 SelectionItem 对应的独立 MeasurementTask；同 SKU 二次购买仍可新建任务。",
      "登录、授权、上传、资料、地址、房屋、退出和注销页面只绘制 UI 与注释，不执行真实副作用。",
      "T-UI-1 将旧 T-01 拆为登录、入驻申请和审核进度三个持久页面；旧 ID 仅作 alias/migration。",
      "师傅端采用平台定向派单，不建设公开抢单大厅；T-03 保留稳定 ID并重定义为可审计的接受/拒绝任务页。",
      "T-UI-3 将旧 T-09 拆为 T-09-01 会话列表与 T-09-02 会话详情；T-10 至 T-14 校准为真实经营任务页，师傅端不再存在未开始页面。",
      "平台服务费默认8%是后台可配置规则，页面展示订单规则快照；正式登录、认证、定位、派单和决策全部待串联。",
      "T-UI-2 保持 T-04 至 T-08 稳定 ID，并将 T-05/T-06/T-07/T-08 的过粗名称修订为真实履约任务边界；所有状态继续作为同页 Scenario。",
      "安装商品达到已送达或平台确认可安装且预约确认后创建 InstallationServiceOrder；找工/维修匹配成功后可创建 ServiceWorkOrder，均为V1可配置演示基线、待业务最终确认。",
      "安装费由平台统一定价，师傅不得线下加价；施工证据绑定工单与阶段，增项必须平台定价并在线确认；完工提交不等于订单完成。"
      ,"A-UI-1 沿用现有 A-* 稳定编号：新增 A-00-01 安全入口与 A-01-05 审批详情，不移除或重编号既有后台业务页。"
      ,"审批矩阵中的类型、金额和风险阈值仅为后台可配置演示基线；关键操作双人复核、禁止自审并全量留痕。"
      ,"A-UI-2 完成用户、师傅、商家账号生态；原 A-03-01 保留商家列表职责，入驻队列/审核详情拆至 A-03-09/A-03-10。"
      ,"商家成员角色 MerchantRole 只作用于商家及其店铺数据范围，不等同平台 AdminRole。"
      ,"A-UI-3 保留 A-03-07 原始安装属性/平台价目语义；商品发布审核使用新稳定编号 A-03-19。"
      ,"A-03-04 保留商品列表职责，编辑/详情拆至 A-03-14/A-03-15；A-03-03 保留案例列表与排序，编辑/审核拆至 A-03-16/A-03-17。"
      ,"A-UI-4 保留 A-05-01 方案报价列表、A-05-02 测量任务详情、A-05-03 报价、A-05-04 商家确认队列、A-05-06 主订单前检查和 A-12-03 业务参数的稳定语义；独立测量运营、审核、量房单、报告对照、方案编辑与确认详情使用 A-05-07 至 A-05-13。"
      ,"每个 SelectionItem 独立创建 MeasurementTask；同 SKU 二次购买创建新任务；revision 仅属于同任务纠错/复测；HouseProfile 不构成 house/global 完成锁，legacy 任务禁止静默挂到全屋。"
      ,"99元抵扣与量房取消/失约/师傅补偿均为版本化可配置演示规则；方案与报价、商家履约确认完成后才进入正式 MainOrder 生成前检查。"
      ,"A-UI-5 保留 A-06-01/A-06-02/A-06-03/A-06-04/A-06-07/A-06-08/A-06-09、A-08-01～A-08-05 的原始任务语义；商家子订单列表、微信支付详情和订单资金规则版本分别使用新稳定编号 A-06-10、A-08-10、A-12-08。"
      ,"正式 MainOrder 只在方案、尺寸、责任、报价与商家履约快照确认后生成；正式订单生成后直接进入待首阶段款，禁止出现待付款后再确认尺寸的倒序。"
      ,"30%/50%/20% 阶段比例为当前基线，触发、截止、逾期、多商家分摊尾差、退款窗口与审核策略均以版本化可配置示例展示；支付未知先重查，部分退款保持子单/订单项隔离，退款发起人不得自审。"
      ,"A-UI-6 保留 A-06-05 物流列表、A-06-06 安装工单列表与 A-07-01 至 A-07-08 的稳定任务语义；包裹、安装需求、工单详情、预约到场、施工证据、增项、完工验收分别使用 A-06-11 至 A-06-18，履约规则使用 A-12-09。"
      ,"InstallationDemand 是订单项形成的安装需求壳，不等于可执行 InstallationWorkOrder；工单创建与开放派单必须通过版本化闸门，当前候选条件为配送可确认、预约意向、地址/技能/平台价目快照完整，均为示例可配置、待业务确认。"
      ,"平台派单校验城市、半径、技能、档期、账号状态与接单上限；前台不公开联系方式或精确轨迹。安装费只引用 A-03-07 平台价目，禁止线下收费；必要增项被拒默认暂停并平台复核、30天保护期及售后争议阻断均为可配置演示规则。"
      ,"A-UI-7 保留 A-10-01 会话列表、A-10-02 售后列表、A-10-03 责任判定、A-10-05 整改列表、A-10-06 质保和 A-10-08 争议列表语义；详情、客服工单、高风险、再次验收与规则版本使用新稳定编号。"
      ,"A-UI-8 保留 A-03-08、A-08-06至09、A-09-01至08 原始任务语义；财务详情、批次、归因冲突、佣金试算、提现详情、钱包与规则版本使用新稳定编号。"
      ,"A-UI-9 将12个V1独立剩余任务完成绘制；A-10-04待发货后退款作为重复真源退场并迁移到A-08-05，稳定编号不发生跨业务串义。"
      ,"完整知识视频/图文信息流属于后续范围，仅记录deferred scope，不进入V1持久页面树、ui-complete或完成数。"
      ,"首页内容运营引用A-UI-3商品案例真源；退款引用A-UI-5，履约引用A-UI-6，售后引用A-UI-7，财务分销引用A-UI-8，不重复创建状态或资金真源。"
      ,"Conversation、SupportTicket 与 AfterSalesCase 是相互引用但状态独立的耐久对象；退款引用 A-UI-5，派单/整改证据引用 A-UI-6，安装价目引用 A-03-07，不另造真源。"
      ,"整改24小时响应、72小时完成、最多2次、再次验收期限、责任比例和争议升级均为版本化演示配置并待业务确认。"
    ],
    actors: [
      { id: "customer", name: "消费者/游客/注册用户" },
      { id: "worker", name: "量房与安装师傅" },
      { id: "admin", name: "运营、客服、调度、财务与系统管理员" }
    ],
    platforms: [
      { id: "customer", name: "C端小程序", actorScope: ["customer"], formFactor: "phone", rootNavigation: ["主页", "找工帮", "消息", "我的"], defaultPageId: "C-01", viewport: "390×844", productKernelEntry: "/#/page/C-01", scenarioInjectionMethod: "review-state", resetMethod: "场景重置" },
      { id: "worker", name: "师傅端", actorScope: ["worker"], formFactor: "phone", rootNavigation: ["工作台", "订单", "消息", "我的"], defaultPageId: "T-02", viewport: "390×844", productKernelEntry: "/#/page/T-02", scenarioInjectionMethod: "review-state", resetMethod: "场景重置" },
      { id: "admin", name: "平台运营后台", actorScope: ["admin"], formFactor: "desktop", rootNavigation: adminModules.map((module) => module[1]), defaultPageId: "A-00-01", viewport: "1440×900", productKernelEntry: "/#/page/A-00-01", scenarioInjectionMethod: "review-state", resetMethod: "场景重置" }
    ],
    nodes,
    pages,
    scenarios,
    statePatterns: [
      { id: "decision-empty", kind: "empty", requiredOverrides: ["reason", "recoveryControlId"] },
      { id: "business-warning", kind: "warning", requiredOverrides: ["responsibility", "nextAction"] },
      { id: "invalid-availability", kind: "disabled", requiredOverrides: ["affectedObject", "alternativeAction"] }
    ],
    controls,
    flows: stage1FlowDefinitions.map((flow) => ({ ...flow, status: "candidate-pending-runtime-evidence", stepIds: [] })),
    stateMachines: stage1StateMachines,
    entities: [
      { id: "CASE-CD-0089", type: "Case", name: "成都锦江区89㎡原木奶油家" },
      { id: "SKU-KT-L-NA-20", type: "ProductSKU", name: "L型模块化厨房套装" },
      ...ui2Entities,
      ...ui3Entities,
      ...ui4Entities,
      ...ui5Entities,
      ...ui6aEntities,
      ...ui6b1Entities,
      ...ui6b2Entities,
      ...ui6b3Entities,
      ...tui1Entities,
      ...tui2Entities,
      ...tui3Entities,
      ...aui1Entities,
      ...aui2Entities
      ,...aui3Entities
      ,...aui4Entities
      ,...aui5Entities
      ,...aui6Entities
      ,...aui7Entities
      ,...aui8Entities
      ,...aui9Entities
      ,...iaFixEntities
    ],
    idMigrations: [...ui2IdMigrations, ...ui3IdMigrations, ...ui4IdMigrations, ...ui6aIdMigrations, ...ui6b1IdMigrations, ...ui6b2IdMigrations, ...ui6b3IdMigrations, ...tui1IdMigrations, ...tui2IdMigrations, ...tui3IdMigrations, ...aui1IdMigrations, ...aui2IdMigrations, ...aui3IdMigrations, ...aui4IdMigrations, ...aui5IdMigrations, ...aui6IdMigrations, ...aui7IdMigrations, ...aui8IdMigrations, ...aui9IdMigrations, ...iaFixIdMigrations],
    handoffs: iaFixHandoffs,
    deferredScopes: aui9DeferredScopes,
    integrations: [
      { id: "wechat-payment", status: "deferred", note: "本轮不开发真实或模拟支付" },
      { id: "map-location", status: "deferred", note: "UI-4 仅绘制 1km 模糊聚合、定位拒绝与失败恢复，不调用真实地图或定位" },
      { id: "service-media-upload", status: "deferred", note: "UI-4 仅绘制上传进度、失败与恢复，不传输真实文件" },
      { id: "platform-dispatch", status: "deferred", note: "UI-4 仅绘制 DispatchAttempt 与 MatchResult 场景，不执行真实或模拟派单" },
      { id: "platform-support", status: "deferred", note: "UI-4 仅绘制客服与投诉入口，不创建工单或会话" },
      { id: "chat", status: "deferred", note: "UI-5 仅绘制会话、草稿、发送与恢复场景，不接入 WebSocket 或真实消息发送" },
      { id: "message-upload", status: "deferred", note: "UI-5 仅绘制图片/短视频上传与失败重试，不传输真实文件" },
      { id: "message-read-receipt", status: "deferred", note: "UI-5 仅展示未读与已读状态，不写入真实已读回执" }
      ,{ id: "order-center", status: "deferred", note: "UI-6A 仅绘制主单、子单、订单项和履约时间线，不查询或修改真实订单" }
      ,{ id: "payment-center", status: "deferred", note: "UI-6A 仅绘制阶段款与微信支付记录，不发起真实或模拟扣款" }
      ,{ id: "refund-request", status: "deferred", note: "UI-6A 仅绘制平台审核入口与记录，不创建或审批真实退款申请" }
      ,{ id: "acceptance-rating", status: "deferred", note: "UI-6B1 仅绘制验收清单、自动确认和两类评价，不提交确认或评价" }
      ,{ id: "after-sale-remediation", status: "deferred", note: "UI-6B1 仅绘制售后、证据、整改、仲裁与质保场景，不创建或变更真实案件" }
      ,{ id: "promotion-attribution", status: "deferred", note: "UI-6B2 仅绘制90天绑定、二级关系与归因快照，不创建或覆盖真实推广关系" }
      ,{ id: "promotion-material", status: "deferred", note: "UI-6B2 仅绘制合规素材生成、预览与分享渠道，不生成或发送真实素材" }
      ,{ id: "commission-ledger", status: "deferred", note: "UI-6B2 仅绘制预计、冻结、可结算、退款冲减及追偿账本，不计算或入账真实佣金" }
      ,{ id: "commission-withdrawal", status: "deferred", note: "UI-6B2 仅绘制脱敏账户、提现申请和失败恢复，不执行真实提现或转账" }
      ,{ id: "identity-auth", status: "deferred", note: "UI-6B3 仅绘制微信/手机号登录、绑定、冲突与受限场景，不建立真实会话或合并身份" }
      ,{ id: "profile-media", status: "deferred", note: "UI-6B3 仅绘制头像选择、审核与上传失败恢复，不传输真实文件" }
      ,{ id: "address-house-assets", status: "deferred", note: "UI-6B3 仅绘制地址、快照、房屋和测量任务引用，不创建或修改真实资产" }
      ,{ id: "account-closure", status: "deferred", note: "UI-6B3 仅绘制注销预检查和阻断项，不提交真实注销或清理账号数据" }
      ,{ id: "worker-identity-onboarding", status: "deferred", note: "T-UI-1 仅绘制师傅登录、实名、证件、资质、作品、服务能力和审核场景，不建立真实身份或上传材料" }
      ,{ id: "worker-location-status", status: "deferred", note: "T-UI-1 仅绘制在线状态、定位授权和隐私边界，不采集真实位置或轨迹" }
      ,{ id: "worker-dispatch-decision", status: "deferred", note: "T-UI-1 仅绘制定向派单、冲突、收入估算、接受与拒绝场景，不执行派单决定或联系用户" }
      ,{ id: "worker-work-order", status: "deferred", note: "T-UI-2 仅绘制服务单列表、详情、状态与异常，不创建、预约、导航或推进真实工单" }
      ,{ id: "worker-site-operation", status: "deferred", note: "T-UI-2 仅绘制到场、定位说明、现场清单、施工日志和证据，不采集位置、不上传文件、不变更履约状态" }
      ,{ id: "worker-additional-work", status: "deferred", note: "T-UI-2 仅绘制平台价目增项、用户确认、支付与审核状态，不报价、不收款、不提交真实增项" }
      ,{ id: "worker-completion", status: "deferred", note: "T-UI-2 仅绘制完工清单、证据、用户在场与验收提交状态，不创建真实验收任务或触发订单完成" }
      ,{ id: "worker-messaging", status: "deferred", note: "T-UI-3 仅绘制师傅消息、附件、联系方式提示、草稿与失败恢复，不发送真实消息或上传文件" }
      ,{ id: "worker-income-settlement", status: "deferred", note: "T-UI-3 仅绘制履约收入、8%可配置服务费、冻结扣减与结算状态，不计算、入账或提现" }
      ,{ id: "worker-profile-settings", status: "deferred", note: "T-UI-3 仅绘制公开资料、资质、区域、技能、排班、定位与接单偏好，不保存真实配置或采集位置" }
      ,{ id: "worker-reputation-appeal", status: "deferred", note: "T-UI-3 仅绘制评价、投诉、违规、证据与申诉状态，不修改评价、处罚或提交真实申诉" }
    ],
    rules,
    runtimeTests,
    acceptanceSuites: [
      { id: "AC-UI-0", objective: "架构、设计系统、页面清单与 manifest 骨架", stage: "UI-0", runtimeTestIds: [] },
      { id: "AC-UI-1", objective: "五个发现与产品库页面达到 ui-complete", stage: "UI-1", runtimeTestIds: runtimeTests.filter((test) => /^RT-C-0[1-5]-/.test(test.id)).map((test) => test.id), runtimeStatus: "not-run-by-stage" },
      { id: "AC-UI-2", objective: "八个选品与测量持久页面达到 ui-complete，正式交互保持待串联", stage: "UI-2", runtimeTestIds: runtimeTests.filter((test) => /^RT-C-(06|07|08)/.test(test.id)).map((test) => test.id), runtimeStatus: "not-run-by-stage" },
      { id: "AC-UI-3", objective: "五个方案确认与交易起点页面达到 ui-complete，正式订单与支付交互保持待串联", stage: "UI-3", runtimeTestIds: runtimeTests.filter((test) => /^RT-C-(09|10)/.test(test.id)).map((test) => test.id), runtimeStatus: "not-run-by-stage" }
      ,{ id: "AC-UI-4", objective: "四个找工帮与平台派单页面达到 ui-complete，定位、地图、需求、派单与消息交互保持待串联", stage: "UI-4", runtimeTestIds: runtimeTests.filter((test) => /^RT-C-(11|12)/.test(test.id)).map((test) => test.id), runtimeStatus: "not-run-by-stage" },
      { id: "AC-UI-5", objective: "两个消息与会话页面达到 ui-complete，会话、发送、上传、客服与投诉交互保持待串联", stage: "UI-5", runtimeTestIds: runtimeTests.filter((test) => /^RT-C-(13|14)/.test(test.id)).map((test) => test.id), runtimeStatus: "not-run-by-stage" },
      { id: "AC-UI-6A", objective: "我的、订单列表、订单详情与支付中心四页达到 ui-complete，订单、支付、退款与客服交互保持待串联", stage: "UI-6A", runtimeTestIds: runtimeTests.filter((test) => /^RT-C-(15|16-01|16-02|17)/.test(test.id)).map((test) => test.id), runtimeStatus: "not-run-by-stage" },
      { id: "AC-UI-6B1", objective: "验收评价、售后申请与售后处理详情三页达到 ui-complete，验收、评价、证据、售后、整改、仲裁与客服交互保持待串联", stage: "UI-6B1", runtimeTestIds: runtimeTests.filter((test) => /^RT-C-(18|19-01|19-02)/.test(test.id)).map((test) => test.id), runtimeStatus: "not-run-by-stage" },
      { id: "AC-UI-6B2", objective: "推广首页、素材邀请、二级团队、推广订单佣金和佣金账户提现五页达到 ui-complete，分享、绑定、归因、佣金、提现与申诉保持待串联", stage: "UI-6B2", runtimeTestIds: runtimeTests.filter((test) => /^RT-C-20-/.test(test.id)).map((test) => test.id), runtimeStatus: "not-run-by-stage" },
      { id: "AC-UI-6B3", objective: "启动登录、个人资料、地址、房屋档案和账户安全五页达到 ui-complete，登录、授权、上传、资产与注销交互保持待串联", stage: "UI-6B3", runtimeTestIds: runtimeTests.filter((test) => /^RT-C-(LOGIN-01|21-)/.test(test.id)).map((test) => test.id), runtimeStatus: "not-run-by-stage" },
      { id: "AC-C-STAGE-GATE", objective: "C端41个持久页面、184个同页场景与451个控件合同通过页面绘制阶段总验收", stage: "C端页面绘制总验收", runtimeTestIds: runtimeTests.filter((test) => test.pageId.startsWith("C-")).map((test) => test.id), runtimeStatus: "not-run-by-stage", evidence: ["evidence/C端页面绘制阶段验收报告.md", "evidence/C端页面绘制阶段验收报告.json"] },
      { id: "AC-T-UI-1", objective: "师傅端登录、入驻申请、审核进度、工作台和平台派单五页达到 ui-complete，正式交互保持待串联", stage: "T-UI-1", runtimeTestIds: runtimeTests.filter((test) => ["T-01-01","T-01-02","T-01-03","T-02","T-03"].includes(test.pageId)).map((test) => test.id), runtimeStatus: "not-run-by-stage", evidence: ["evidence/T-UI-1验收报告.md", "evidence/T-UI-1-static-qa.json"] },
      { id: "AC-T-UI-2", objective: "师傅端订单列表、履约详情、到场施工、增项与完工五页达到 ui-complete，正式交互保持待串联", stage: "T-UI-2", runtimeTestIds: runtimeTests.filter((test) => ["T-04","T-05","T-06","T-07","T-08"].includes(test.pageId)).map((test) => test.id), runtimeStatus: "not-run-by-stage", evidence: ["evidence/T-UI-2验收报告.md", "evidence/T-UI-2-static-qa.json"] },
      { id: "AC-T-UI-3", objective: "师傅端消息、我的、收入、资料、接单设置与评价申诉七页达到 ui-complete，全部 T 端持久页面完成绘制，正式交互保持待串联", stage: "T-UI-3", runtimeTestIds: runtimeTests.filter((test) => ["T-09-01","T-09-02","T-10","T-11","T-12","T-13","T-14"].includes(test.pageId)).map((test) => test.id), runtimeStatus: "not-run-by-stage", evidence: ["evidence/T-UI-3验收报告.md", "evidence/T-UI-3-static-qa.json"] },
      { id: "AC-T-STAGE-GATE", objective: "师傅端17个持久页面、100个同页场景与253个控件合同通过页面绘制阶段总验收，并与C端关键业务口径一致", stage: "师傅端页面绘制总验收", runtimeTestIds: runtimeTests.filter((test) => test.pageId.startsWith("T-")).map((test) => test.id), runtimeStatus: "not-run-by-stage", evidence: ["evidence/师傅端页面绘制阶段验收报告.md", "evidence/师傅端页面绘制阶段验收报告.json", "docs/师傅端跨角色覆盖矩阵.md"] }
      ,{ id: "AC-A-UI-9", objective: "后台剩余V1任务、内容运营与系统配置12页达到ui-complete，重复退款页退场，正式交互保持待串联", stage: "A-UI-9", runtimeTestIds: runtimeTests.filter((test) => Object.keys(aui9PageDefinitions).includes(test.pageId)).map((test) => test.id), runtimeStatus: "not-run-by-stage", evidence: ["evidence/A-UI-9验收报告.md", "evidence/A-UI-9-static-qa.json"] }
      ,{ id: "AC-A-STAGE-GATE", objective: "后台139个V1持久页面全部完成绘制，重复真源退场、未来知识内容明确延期，业务控件保持待串联", stage: "后台页面绘制总验收", runtimeTestIds: runtimeTests.filter((test) => test.pageId.startsWith("A-")).map((test) => test.id), runtimeStatus: "not-run-by-stage", evidence: ["evidence/后台页面绘制阶段验收报告.md", "evidence/后台页面绘制阶段验收报告.json", "docs/后台全模块覆盖矩阵.md"] }
      ,{
        id: "AC-IA-FIX",
        objective: "补齐用户量房报告、物流、安装服务及师傅量房、提现耐久页面，并关闭三端 P0/P1/P2 页面路径治理项",
        stage: "IA-FIX",
        runtimeTestIds: runtimeTests.filter((test) => Object.keys(iaFixPageDefinitions).includes(test.pageId)).map((test) => test.id),
        runtimeStatus: "not-run-by-stage",
        evidence: ["evidence/IA-FIX页面补齐验收报告.md", "evidence/IA-FIX-static-qa.json", "docs/IA-FIX页面路径治理矩阵.md"]
      }
    ],
    releases: []
  };
}
