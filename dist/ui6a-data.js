const pendingSideEffects = "当前页面绘制阶段不执行路由、订单查询、支付、退款、客服、通知、审计、资金或履约副作用。";

function pending(id, label, pageId, purpose, userAction, expectedResult, validation, dataObject, futureInterface, recovery) {
  return {
    id, label, pageId, purpose, userAction, expectedResult, validation, dataObject, futureInterface,
    sideEffects: pendingSideEffects,
    recovery,
    currentStatus: "interaction-pending"
  };
}

export const ui6aPageDefinitions = {
  "C-15": {
    id: "C-15",
    name: "我的",
    prdMapping: "UI-6A 账户与任务入口",
    module: "我的与交易",
    role: "已登录消费者",
    priority: "P0",
    objective: "集中呈现用户身份、待处理事项、订单状态与个人服务入口，让用户快速回到当前最紧迫的家装任务。",
    entry: "底部导航“我的”；订单、支付或客服完成后的返回入口",
    exits: ["C-16-01 订单列表", "C-17 支付中心", "C-05 收藏/最近浏览", "C-07/C-08 测量任务", "C-11-03 找工需求", "C-20 推广中心（后续）", "C-21 资料与地址（后续）"],
    objects: ["UserProfile", "ActionReminder", "MainOrder", "StagePayment", "MeasurementTask", "ServiceRequest"],
    regions: ["身份与会员", "待处理提醒", "订单状态快捷入口", "资产与内容", "房屋与服务", "推广与帮助", "底部导航"],
    rules: [
      "未登录态由 C-LOGIN-01 承担，本页只渲染已登录账户及其权限状态。",
      "支付中心是“我的”内页，底部一级导航固定为主页、找工帮、消息、我的。",
      "订单提醒按 MainOrder、MerchantSubOrder 与 StagePayment 聚合，但不得用全局状态覆盖各子单差异。",
      "推广中心属于二级分销入口，与支付中心资金记录分离。"
    ],
    responsive: "390px 手机画布优先；375px 保持提醒与订单状态完整可读，430px 增加入口留白；780px 将身份/提醒与功能入口分栏，底部导航仍保持 C 端结构。",
    scenarios: [
      { id: "signed-in", name: "正常登录账户", decision: "从订单、测量或找工入口继续当前任务" },
      { id: "profile-incomplete", name: "资料未完善", decision: "先补充实名认证、地址与户型以减少后续阻断" },
      { id: "overdue-actions", name: "存在逾期阶段款与待处理事项", decision: "优先处理将关闭订单或暂停发货的事项" },
      { id: "account-limited", name: "账户部分功能受限", decision: "查看限制原因并通过客服或资料补充恢复" }
    ]
  },
  "C-16-01": {
    id: "C-16-01",
    name: "订单列表",
    prdMapping: "旧 C-16 列表职责",
    module: "我的与交易",
    role: "已登录消费者",
    priority: "P0",
    objective: "按状态和业务对象查找主订单，识别多商家子单差异、当前阶段款和下一履约动作。",
    entry: "C-15 我的订单状态入口；支付中心或订单详情返回",
    exits: ["C-16-02 订单详情", "C-10-01 阶段款支付单", "C-14 客服/商家会话", "返回 C-15"],
    objects: ["MainOrder", "MerchantSubOrder", "OrderItem", "StagePayment", "RefundRequest"],
    regions: ["搜索", "状态筛选", "订单总数", "主订单卡", "多商家拆分摘要", "阶段款与履约节点", "空态与错误恢复"],
    rules: [
      "订单卡以 MainOrder 聚合展示，同时明确 MerchantSubOrder 数量及各子单履约差异。",
      "同 SKU 二次购买通过 selectionItemId 与 OrderItem 区分，不按 SKU 合并。",
      "状态筛选不改变订单状态；退款和售后标记必须保留原订单上下文。",
      "待付款 CTA 进入具体 C-10-01 支付单，不新增支付一级导航。"
    ],
    responsive: "手机端单列订单卡，主状态、当前期次、金额和下一动作优先；780px 改为双列卡片但不压缩子单差异。",
    scenarios: [
      { id: "multi-status", name: "多状态订单", decision: "按下一动作处理待付款、生产中或待验收订单" },
      { id: "filter-empty", name: "筛选无结果", decision: "清除筛选或查看全部订单" },
      { id: "load-failed", name: "订单加载失败", decision: "保留筛选条件并重新加载" },
      { id: "multi-merchant-partial", name: "多商家部分履约", decision: "进入详情分别查看已发货与生产中子单" },
      { id: "refund-after-sale", name: "存在退款/售后标记", decision: "查看平台审核或售后处理进度" }
    ]
  },
  "C-16-02": {
    id: "C-16-02",
    name: "订单详情",
    prdMapping: "旧 C-16 详情职责",
    module: "我的与交易",
    role: "已登录消费者",
    priority: "P0",
    objective: "在一个主订单视图中理解分商家履约、订单项测量快照、阶段款、费用、时间线与当前可执行动作。",
    entry: "C-16-01 主订单卡；C-10-02 支付结果；C-14 订单引用卡",
    exits: ["C-10-01 阶段款支付单", "C-14 商家/客服会话", "物流或安装详情（后续模块）", "返回 C-16-01"],
    objects: ["MainOrder", "MerchantSubOrder", "OrderItem", "MeasurementSnapshot", "FulfillmentTimeline", "StagePayment", "RefundRequest"],
    regions: ["订单状态与下一动作", "商家子单", "订单项与测量快照", "阶段款计划", "费用明细", "履约时间线", "收货/发票/协议", "责任与退款边界", "客服与消息"],
    rules: [
      "MainOrder 只做聚合，物流、安装、阶段款和退款需追踪到 MerchantSubOrder 或 OrderItem。",
      "30%/50%/20% 的比例、触发、截止与逾期结果均为后台可配置演示基线。",
      "用户端待发货前仅提供“申请退款（平台审核）”；待发货及之后不提供直接退款按钮，改由客服后台处理。",
      "安装费平台统一定价，师傅不得线下加价；商品质量平台负责，安装质量师傅负责，测量责任按快照来源判断。",
      "安装完成后 30 天自动确认完工属于可配置规则，争议或整改中暂停。"
    ],
    responsive: "手机端按状态、子单、金额、时间线纵向阅读；780px 将订单主体与费用/责任侧栏分列，任何场景均不隐藏当前下一动作。",
    scenarios: [
      { id: "await-first-payment", name: "待首款", decision: "在 24 小时内支付 30% 或接受订单关闭后果" },
      { id: "merchant-confirming", name: "商家确认中", decision: "等待各商家确认履约能力" },
      { id: "production", name: "生产/备货", decision: "查看子单生产节点与中期款触发条件" },
      { id: "partial-shipped", name: "部分子单已发货", decision: "分别追踪已发货与仍生产中的子单" },
      { id: "await-install", name: "待安装", decision: "核对平台统一安装价并确认预约" },
      { id: "await-acceptance", name: "待验收", decision: "验收并支付尾款，或在问题存在时发起整改" },
      { id: "dispute", name: "整改/争议中", decision: "保持自动确认暂停并通过客服补充证据" },
      { id: "completed", name: "已完成", decision: "查看协议快照、评价或售后保障" },
      { id: "after-sale", name: "售后中", decision: "追踪平台责任判定和处理进度" }
    ]
  },
  "C-17": {
    id: "C-17",
    name: "支付中心",
    prdMapping: "C端我的内页支付汇总",
    module: "我的与交易",
    role: "已登录消费者",
    priority: "P0",
    objective: "汇总当前待支付阶段款、截止风险、微信支付与退款/量房抵扣记录，并进入具体支付单。",
    entry: "C-15 支付中心；订单列表或详情支付提醒",
    exits: ["C-10-01 阶段款支付单", "C-10-02 支付结果", "C-16-02 订单详情", "返回 C-15"],
    objects: ["StagePayment", "PaymentRecord", "RefundRequest", "MeasurementCredit", "MainOrder", "MerchantSubOrder"],
    regions: ["待支付统计", "风险统计", "当前阶段款", "支付记录", "退款记录", "量房费与抵扣", "加载失败恢复"],
    rules: [
      "支付中心位于“我的”，不进入底部一级导航。",
      "30%/50%/20% 仅为后台可配置演示基线；每笔支付显示触发、截止和逾期后果。",
      "退款统一表述为提交申请并进入平台审核，不承诺自动到账。",
      "推广佣金与提现属于 C-20 推广中心，不混入消费者支付中心。"
    ],
    responsive: "手机端统计与付款卡纵向排列；430px 增加金额留白；780px 将待付款与支付/退款记录双栏展示。",
    scenarios: [
      { id: "multiple-due", name: "多笔待支付", decision: "按截止时间和逾期后果安排付款" },
      { id: "deadline-near", name: "支付临期", decision: "优先进入即将截止的具体支付单" },
      { id: "overdue", name: "已逾期", decision: "确认订单关闭或暂停发货结果并联系平台" },
      { id: "nothing-due", name: "暂无待支付", decision: "查看已支付记录或返回订单中心" },
      { id: "refund-processing", name: "退款处理中/记录加载失败", decision: "保留退款摘要并重试加载支付记录" }
    ]
  }
};

export const ui6aControlAnnotations = {
  "C-15": [
    pending("C-15-CTL-01", "账户设置", "C-15", "管理通知、隐私、安全和账户设置。", "点击右上角设置。", "后续进入 C-21 设置页。", "仅本人可见；账户受限时仍可访问安全设置。", "UserProfile", "GET /me/settings", "失败保留当前账户摘要并可重试。"),
    pending("C-15-CTL-02", "完善个人资料", "C-15", "补齐实名、常用地址和户型信息。", "点击资料完整度。", "后续进入 C-21 并定位缺失项。", "手机号已登录；身份证明和地址字段按用途授权。", "UserProfile", "PATCH /me/profile", "失败保留已填内容和缺失清单。"),
    pending("C-15-CTL-03", "待处理事项", "C-15", "汇总逾期阶段款、方案确认和验收待办。", "点击提醒卡。", "后续进入对应订单、支付单或验收任务。", "提醒对象属于本人；按截止时间排序。", "ActionReminder", "GET /me/action-reminders", "加载失败保留数量快照并可刷新。"),
    pending("C-15-CTL-04", "我的订单", "C-15", "查看全部订单及状态快捷入口。", "点击订单区或任一状态。", "后续进入 C-16-01 并携带状态筛选。", "状态枚举有效；子单差异不被聚合状态覆盖。", "MainOrder", "GET /main-orders?status={status}", "无结果时可恢复全部订单。"),
    pending("C-15-CTL-05", "支付中心", "C-15", "查看当前阶段款、支付与退款记录。", "点击支付中心。", "后续进入 C-17。", "仅展示本人订单资金记录；不包含推广佣金。", "StagePayment", "GET /payment-center/summary", "失败保留逾期提醒并提供客服入口。"),
    pending("C-15-CTL-06", "收藏与最近浏览", "C-15", "回到收藏案例、商品和浏览记录。", "点击收藏或最近浏览。", "后续进入 C-05 对应分组。", "仅本人数据；失效内容保留解释。", "FavoriteCollection", "GET /favorites", "加载失败允许返回我的。"),
    pending("C-15-CTL-07", "量房与测量任务", "C-15", "按 SelectionItem 查找自测或平台量房任务。", "点击任务入口。", "后续进入对应 C-07/C-08 页面。", "必须携带 selectionItemId 与 taskId，禁止全屋全局完成锁。", "MeasurementTask", "GET /measurement-tasks", "任务失效时保留快照摘要并联系平台。"),
    pending("C-15-CTL-08", "找工需求", "C-15", "查看已提交的 ServiceRequest 与派单状态。", "点击找工需求。", "后续进入 C-11-03。", "只展示本人需求；公开师傅信息继续脱敏。", "ServiceRequest", "GET /service-requests", "失败保留最近需求编号。"),
    pending("C-15-CTL-09", "推广中心（二级分销）", "C-15", "进入推广关系、佣金和提现独立模块。", "点击推广中心。", "后续进入 C-20，不混入支付中心。", "需满足推广员资格与账户权限。", "PromotionAccount", "GET /promotion-account", "受限时说明原因并提供申诉。"),
    pending("C-15-CTL-10", "客服与帮助", "C-15", "获取订单、退款、量房与收费问题支持。", "点击客服帮助。", "后续进入 C-14 平台客服会话。", "登录有效；客服会话防重复创建。", "Conversation", "POST /support-conversations", "失败保留帮助中心与投诉说明。"),
    pending("C-15-CTL-11", "地址、户型与个人资料", "C-15", "维护后续订单和上门服务所需资料。", "点击资料管理入口。", "后续进入 C-21。", "敏感字段按角色和用途最小可见。", "UserProfile", "GET /me/profile-assets", "失败不影响浏览订单。"),
    pending("C-15-CTL-12", "C端底部导航", "C-15", "切换主页、找工帮、消息、我的。", "点击底部导航。", "后续进入对应一级入口并高亮我的。", "不得新增支付一级入口。", "NavigationState", "客户端路由", "返回我的时恢复滚动位置。")
  ],
  "C-16-01": [
    pending("C-16-01-CTL-01", "返回我的", "C-16-01", "返回 C-15 并保留订单提醒。", "点击返回。", "后续回到我的。", "保留列表筛选和滚动位置。", "NavigationState", "客户端路由", "来源缺失时回 C-15。"),
    pending("C-16-01-CTL-02", "搜索订单", "C-16-01", "按订单号、商品或商家查找订单。", "输入关键词。", "后续刷新本人可见订单列表。", "关键词长度与分页游标有效。", "MainOrder", "GET /main-orders?query={keyword}", "失败保留关键词与当前列表。"),
    pending("C-16-01-CTL-03", "订单状态筛选", "C-16-01", "按全部、待付款、履约中、待验收、已完成或售后筛选。", "选择状态标签。", "后续更新数量与列表。", "筛选不修改订单状态。", "OrderFilter", "GET /main-orders?status={status}", "无结果时可一键查看全部。"),
    pending("C-16-01-CTL-04", "主订单卡", "C-16-01", "查看主单聚合金额、阶段款与履约摘要。", "点击订单卡。", "后续进入 C-16-02。", "MainOrder 属于本人且未被删除。", "MainOrder", "GET /main-orders/{id}", "失败保留卡片快照。"),
    pending("C-16-01-CTL-05", "多商家子单摘要", "C-16-01", "比较各 MerchantSubOrder 当前状态。", "点击子单摘要。", "后续进入详情并定位对应商家。", "子单必须属于当前 MainOrder。", "MerchantSubOrder", "GET /main-orders/{id}/sub-orders", "失败保留商家名称和最后状态。"),
    pending("C-16-01-CTL-06", "支付当前阶段款", "C-16-01", "进入订单当前可支付的具体阶段款。", "点击去支付。", "后续进入 C-10-01。", "StagePayment 可支付、未过期且防重复提交。", "StagePayment", "GET /stage-payments/{id}", "未知结果先查询，不创建重复支付。"),
    pending("C-16-01-CTL-07", "查看订单详情", "C-16-01", "查看完整子单、费用和时间线。", "点击查看详情。", "后续进入 C-16-02。", "订单权限有效。", "MainOrder", "GET /main-orders/{id}", "失败回列表并保留位置。"),
    pending("C-16-01-CTL-08", "退款/售后进度", "C-16-01", "查看平台审核或售后标记。", "点击退款或售后标签。", "后续进入订单详情对应进度区。", "只展示本人请求且状态不可伪造。", "RefundRequest", "GET /refund-requests/{id}", "加载失败保留状态摘要与客服入口。"),
    pending("C-16-01-CTL-09", "重新加载订单", "C-16-01", "从加载失败恢复列表。", "点击重新加载。", "后续使用原筛选和分页游标重试。", "请求幂等且不修改订单。", "OrderQuery", "GET /main-orders", "再次失败保留搜索与筛选。"),
    pending("C-16-01-CTL-10", "清除筛选", "C-16-01", "从筛选空态恢复全部订单。", "点击查看全部订单。", "后续清除筛选并重新查询。", "只重置列表条件。", "OrderFilter", "客户端筛选重置 + GET /main-orders", "失败保留空态原因。")
  ],
  "C-16-02": [
    pending("C-16-02-CTL-01", "返回订单列表", "C-16-02", "返回 C-16-01 并恢复筛选位置。", "点击返回。", "后续回订单列表。", "保留当前 MainOrder 上下文。", "NavigationState", "客户端路由", "来源缺失时回全部订单。"),
    pending("C-16-02-CTL-02", "切换商家子单", "C-16-02", "分别查看各 MerchantSubOrder 履约。", "点击商家子单。", "后续定位该子单费用、物流和状态。", "子单属于当前 MainOrder。", "MerchantSubOrder", "GET /merchant-sub-orders/{id}", "失败保留其他子单并提示重试。"),
    pending("C-16-02-CTL-03", "订单项与测量快照", "C-16-02", "核对 OrderItem 绑定的 SelectionItem 与 MeasurementSnapshot。", "点击商品项。", "后续查看只读快照和方案版本。", "快照版本与订单项绑定不可变。", "OrderItem", "GET /order-items/{id}/measurement-snapshot", "失效时展示签约快照摘要。"),
    pending("C-16-02-CTL-04", "阶段款计划", "C-16-02", "理解 30/50/20 当前期次、触发和截止。", "点击阶段款节点。", "后续进入对应支付单或结果。", "比例与节点取后台配置；已支付不可重复。", "StagePayment", "GET /main-orders/{id}/stage-payments", "失败保留金额快照与客服入口。"),
    pending("C-16-02-CTL-05", "费用明细", "C-16-02", "查看商品、定制、配送、安装、优惠与量房抵扣。", "点击展开费用。", "后续展示可追溯金额组成。", "各项合计与主单应付一致。", "OrderAmount", "GET /main-orders/{id}/amount-breakdown", "不一致时禁止支付并联系平台。"),
    pending("C-16-02-CTL-06", "履约时间线", "C-16-02", "查看确认、生产、物流、安装、验收与自动确认节点。", "点击时间线节点。", "后续查看节点证据与责任方。", "节点按子单和时间排序。", "FulfillmentTimeline", "GET /main-orders/{id}/timeline", "加载失败保留当前状态。"),
    pending("C-16-02-CTL-07", "收货地址", "C-16-02", "核对配送和上门地址快照。", "点击地址。", "后续查看订单地址快照。", "发货后不可直接修改；敏感字段脱敏。", "AddressSnapshot", "GET /main-orders/{id}/address", "需要变更时联系平台。"),
    pending("C-16-02-CTL-08", "发票信息", "C-16-02", "查看发票类型、抬头与开票状态。", "点击发票。", "后续进入发票详情。", "抬头与税号格式有效。", "InvoiceRequest", "GET /main-orders/{id}/invoice", "失败保留申请状态。"),
    pending("C-16-02-CTL-09", "协议与快照", "C-16-02", "查看订单协议、方案和责任确认版本。", "点击协议。", "后续展示签署时只读版本。", "版本、签署人和时间不可篡改。", "AgreementSnapshot", "GET /main-orders/{id}/agreements", "文件失败保留版本号并可重试。"),
    pending("C-16-02-CTL-10", "联系商家/平台客服", "C-16-02", "围绕订单进入商家或客服会话。", "点击消息或客服。", "后续进入 C-14 并携带订单引用。", "参与者与订单权限有效。", "Conversation", "POST /order-conversations", "失败保留订单并提供客服规则。"),
    pending("C-16-02-CTL-11", "申请退款（平台审核）", "C-16-02", "在待发货前提交退款申请。", "点击申请退款。", "后续创建 RefundRequest 草稿并进入平台审核。", "仅待发货前开放；不承诺自动到账。", "RefundRequest", "POST /refund-requests", "失败保留原因和凭证草稿。"),
    pending("C-16-02-CTL-12", "发货后联系客服处理退款", "C-16-02", "在待发货及以后说明后台退款路径。", "点击联系客服。", "后续进入 C-14 客服会话。", "前台不得出现直接退款提交按钮。", "RefundRequest", "POST /support-conversations?topic=refund", "失败保留规则与订单号。"),
    pending("C-16-02-CTL-13", "物流追踪", "C-16-02", "按子单追踪配送批次。", "点击物流。", "后续查看承运商和节点。", "只展示当前 MerchantSubOrder 物流。", "Shipment", "GET /merchant-sub-orders/{id}/shipments", "失败保留运单号和最后节点。"),
    pending("C-16-02-CTL-14", "安装预约", "C-16-02", "核对平台统一安装价和预约时段。", "点击安装预约。", "后续进入安装履约模块。", "商品已到货、地址与师傅档期有效。", "InstallationAppointment", "GET /installation-appointments/{id}", "无时段时保留候补和客服入口。"),
    pending("C-16-02-CTL-15", "验收/整改/售后入口", "C-16-02", "处理验收、整改、争议或售后进度。", "点击当前处理入口。", "后续进入对应后续模块。", "按订单状态开放；争议中暂停自动确认。", "FulfillmentTimeline", "GET /main-orders/{id}/resolution", "失败保留证据与客服入口。"),
    pending("C-16-02-CTL-16", "收费与责任规则", "C-16-02", "查看安装费、质量和测量责任边界。", "点击规则摘要。", "后续展示协议快照或投诉入口。", "不得允许师傅线下加价。", "ServicePolicy", "GET /orders/{id}/service-policy", "规则加载失败保留签约版本号。")
  ],
  "C-17": [
    pending("C-17-CTL-01", "返回我的", "C-17", "返回 C-15 并保留支付提醒。", "点击返回。", "后续回我的。", "不改变任何支付状态。", "NavigationState", "客户端路由", "来源缺失时回 C-15。"),
    pending("C-17-CTL-02", "支付统计", "C-17", "查看待付、临期、逾期与已支付金额。", "点击统计卡。", "后续按状态筛选支付记录。", "统计仅含本人 StagePayment。", "PaymentSummary", "GET /payment-center/summary", "失败保留最近成功快照。"),
    pending("C-17-CTL-03", "支付状态筛选", "C-17", "按待支付、已支付、退款和量房记录筛选。", "选择筛选标签。", "后续更新列表与金额。", "筛选不改变支付状态。", "PaymentFilter", "GET /payment-center/records?status={status}", "无结果时可恢复全部。"),
    pending("C-17-CTL-04", "首款支付单", "C-17", "进入 30% 首款具体支付单。", "点击支付卡。", "后续进入 C-10-01。", "支付单未过期且未支付。", "StagePayment", "GET /stage-payments/SPAY-240731-016-01", "未知结果先查询。"),
    pending("C-17-CTL-05", "中期款支付单", "C-17", "进入 50% 中期款具体支付单。", "点击支付卡。", "后续进入 C-10-01。", "平台审核可发货后才可支付。", "StagePayment", "GET /stage-payments/SPAY-240725-011-02", "状态冲突时刷新订单。"),
    pending("C-17-CTL-06", "查看具体支付单", "C-17", "从当前期次进入支付确认。", "点击去支付或查看详情。", "后续进入 C-10-01/C-10-02。", "防重复支付；逾期按配置处理。", "StagePayment", "客户端路由 + GET /stage-payments/{id}", "失败留在支付中心并显示订单影响。"),
    pending("C-17-CTL-07", "微信支付记录", "C-17", "查看渠道流水、金额和平台确认状态。", "点击支付记录。", "后续进入 C-10-02 结果详情。", "只展示脱敏渠道流水。", "PaymentRecord", "GET /payment-records/{id}", "加载失败保留金额和时间。"),
    pending("C-17-CTL-08", "退款记录", "C-17", "查看退款审核、处理中或已退款状态。", "点击退款记录。", "后续查看 RefundRequest 状态。", "不得承诺自动到账；金额与原支付可追溯。", "RefundRequest", "GET /refund-requests/{id}", "失败保留审核编号和客服入口。"),
    pending("C-17-CTL-09", "量房费与抵扣记录", "C-17", "查看 99 元量房费、资格与抵扣去向。", "点击抵扣记录。", "后续展示配置规则和关联订单。", "最低消费、有效期和退款规则取后台配置。", "MeasurementCredit", "GET /measurement-credits/{id}", "资格变化时解释原因并保留历史。"),
    pending("C-17-CTL-10", "重新加载支付记录", "C-17", "从记录加载失败恢复。", "点击重新加载。", "后续按原筛选重试。", "请求幂等，不触发支付。", "PaymentQuery", "GET /payment-center/records", "再次失败保留统计与退款摘要。"),
    pending("C-17-CTL-11", "支付与退款帮助", "C-17", "就逾期、重复扣款或退款联系平台。", "点击帮助。", "后续进入 C-14 平台客服。", "携带支付单或退款编号；不暴露完整流水。", "Conversation", "POST /support-conversations?topic=payment", "失败保留常见规则。"),
    pending("C-17-CTL-12", "暂无待支付时返回订单中心", "C-17", "从支付空态回到全部订单。", "点击返回订单中心。", "后续进入 C-16-01。", "不创建支付单、不修改订单状态。", "NavigationState", "客户端路由", "失败留在支付中心并保留已支付记录。")
  ]
};

export const ui6aScenarioSeeds = Object.fromEntries(
  Object.entries(ui6aPageDefinitions).map(([pageId, definition]) => [
    pageId,
    Object.fromEntries(definition.scenarios.map((scenario) => [scenario.id, { reviewState: scenario.id }]))
  ])
);

export const ui6aEntities = [
  { id: "USER-CD-0068", type: "UserProfile", nickname: "林知夏", profileCompletion: 86, status: "active" },
  { id: "REMINDER-SPAY-016", type: "ActionReminder", parentId: "SPAY-240731-016-01", deadline: "2026-08-01T18:00:00+08:00", severity: "high" },
  { id: "MO-240731-016", type: "MainOrder", userId: "USER-CD-0068", totalAmount: 105860, status: "fulfilling" },
  { id: "MSO-240731-016-A", type: "MerchantSubOrder", parentId: "MO-240731-016", merchantName: "成都整家严选", status: "shipped" },
  { id: "MSO-240731-016-B", type: "MerchantSubOrder", parentId: "MO-240731-016", merchantName: "蜀居卫浴工厂店", status: "production" },
  { id: "OI-240731-016-01", type: "OrderItem", parentId: "MSO-240731-016-A", selectionItemId: "SEL-KIT-001", snapshotId: "MS-KIT-001-V1" },
  { id: "FTL-240731-016", type: "FulfillmentTimeline", parentId: "MO-240731-016", currentNode: "partial-shipped" },
  { id: "SPAY-240731-016-01", type: "StagePayment", parentId: "MO-240731-016", ratio: 0.3, amount: 31758, status: "due" },
  { id: "PAY-WX-240725-003", type: "PaymentRecord", parentId: "SPAY-240725-011-01", channel: "wechat", amount: 10860, status: "paid" },
  { id: "RF-260730-019", type: "RefundRequest", parentId: "MO-240620-008", amount: 2499, status: "platform-review" },
  { id: "MC-99-240716-006", type: "MeasurementCredit", measurementTaskId: "MT-KIT-001", amount: 99, status: "eligible" }
];

export const ui6aIdMigrations = [
  {
    legacyId: "C-16",
    replacements: ["C-16-01", "C-16-02"],
    strategy: "alias-to-first-persistent-page",
    aliasTarget: "C-16-01",
    note: "旧‘订单列表/详情’拆为订单列表与订单详情两个持久任务页；筛选、空态、加载失败和订单生命周期状态继续作为同页场景。"
  }
];
