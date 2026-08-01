const page = (id, name, objective, entry, exits, objects, regions, rules, scenarios) => ({
  id,
  name,
  prdMapping: "本轮 UI-4 找工帮与平台派单",
  module: "找工帮",
  role: "已登录消费者",
  priority: "P0",
  objective,
  entry,
  exits,
  objects,
  regions,
  rules,
  responsive: "以 390px 手机画布为主；375px 保持地图、状态与主操作可读，430px 增加卡片留白；780px 采用双栏信息区但不扩大公开定位精度。",
  scenarios
});

export const ui4PageDefinitions = {
  "C-11-01": page(
    "C-11-01",
    "1公里师傅地图与列表",
    "在隐私安全的 1 公里范围内查看附近师傅供给，并通过平台需求入口发起匹配，而不是直接雇佣。",
    "底部导航“找工帮”、首页服务入口、服务地址切换",
    ["C-12 师傅公开详情", "C-11-02 找工需求填写与确认", "返回 C-01 首页"],
    ["WorkerPublicProfile", "WorkerSkill", "RatingSummary", "ApproximateLocation", "ServiceAvailability", "ServiceArea"],
    ["城市与定位", "1km 隐私范围", "模糊数量气泡", "地图/列表切换", "工种筛选", "可约时间", "评分排序", "公开师傅卡", "隐私说明", "需求主入口", "底部一级导航"],
    [
      "只纳入当前服务地址方圆 1 公里内的师傅；不展示手机号、微信号、精确实时坐标或可推断家庭住址的轨迹。",
      "地图标记只使用模糊聚合和数量气泡；公开列表可展示名称、工种、距离区间、评分、服务次数和忙闲状态。",
      "用户不能在地图页直接雇佣或议价；正确下一步是提交 ServiceRequest，由平台派单。",
      "安装费由平台统一定价，师傅不得线下加价或另行收费。",
      "C端底部一级导航固定为主页、找工帮、消息、我的；本页高亮找工帮。"
    ],
    [
      { id: "nearby-normal", name: "1km 内正常有师傅", decision: "比较公开信息后提交平台找工需求" },
      { id: "location-denied", name: "定位权限拒绝", decision: "手选服务地址恢复附近供给" },
      { id: "no-workers", name: "1km 内暂无师傅", decision: "调整期望时间或提交需求等待平台匹配" },
      { id: "map-failed", name: "定位或地图加载失败", decision: "重试定位或改用地址与列表模式" },
      { id: "filtered-empty", name: "筛选后无匹配", decision: "清除部分条件并保留 1km 边界" }
    ]
  ),
  "C-11-02": page(
    "C-11-02",
    "找工需求填写与确认",
    "采集可派单的服务范围、问题、媒体、时段和联系人，并在同页复核后生成平台派单需求。",
    "C-11-01 提交找工需求、C-12 提交需求由平台匹配、已购商品服务入口",
    ["C-11-03 平台派单进度与匹配结果", "返回附近师傅", "返回关联商品或订单"],
    ["ServiceRequest", "ServiceCategory", "OrderReference", "ApproximateLocation", "ServiceScope", "ServiceMedia", "PriceEstimate", "ContactProfile", "AgreementAcceptance"],
    ["服务类别", "可选关联商品/订单", "服务地址", "房屋与空间", "问题描述", "照片/视频", "期望时间", "紧急程度", "平台预估价", "联系人", "协议与隐私", "确认复核"],
    [
      "本页创建 ServiceRequest，不创建正式安装服务单；安装单创建节点属于后续交易与履约规则。",
      "服务费或安装费由平台统一报价，不提供用户与师傅自由议价字段；禁止师傅线下加价。",
      "地址只用于服务范围校验与派单；公开侧不得泄露门牌、联系人或精确定位。",
      "媒体按文件类型、数量、大小和隐私内容校验，失败时保留文字与已成功上传材料。"
    ],
    [
      { id: "standard-install", name: "普通安装需求", decision: "复核标准安装范围与平台预估价" },
      { id: "urgent-repair", name: "紧急维修需求", decision: "确认紧急程度、可约时间与价格波动说明" },
      { id: "linked-product", name: "关联已购商品", decision: "核对商品、订单项与服务范围的对应关系" },
      { id: "validation-blocked", name: "必填/地址/图片校验阻断", decision: "逐项修正并保留已填草稿" },
      { id: "out-of-area", name: "服务区域不可用", decision: "更换服务地址或联系平台客服" }
    ]
  ),
  "C-11-03": page(
    "C-11-03",
    "平台派单进度与匹配结果",
    "让用户理解平台按规则筛选、联系和改派师傅的过程，并在匹配后进入平台允许的后续入口。",
    "C-11-02 需求提交后、派单状态通知、我的服务需求",
    ["后续服务/消息链路（本包不绘制）", "平台客服", "取消或补充当前需求"],
    ["ServiceRequest", "DispatchAttempt", "MatchResult", "WorkerPublicProfile", "WorkerSkill", "RatingSummary", "ApproximateLocation", "DispatchPolicy"],
    ["需求编号与范围", "派单条件", "当前状态", "派单时间线", "候选/匹配摘要", "隐私边界", "补充资料", "客服", "取消与后续入口"],
    [
      "平台按服务类型、区域、技能、评分、档期和订单约束派单，本页不是抢单市场。",
      "候选和匹配摘要只展示公开资料；联系方式仅在未来平台允许的消息链路中提供，本页不展示。",
      "师傅拒单或超时后创建新的 DispatchAttempt，不删除前次记录；其他需求不受影响。",
      "本页 ServiceRequest/MatchResult 不是正式安装服务单，后续创建规则待交易与履约模块确认。"
    ],
    [
      { id: "dispatching", name: "平台派单中", decision: "查看匹配条件与预计响应时间" },
      { id: "matched", name: "已匹配师傅", decision: "核对公开匹配结果并等待后续服务入口" },
      { id: "no-match", name: "暂未匹配到", decision: "扩大可约时段或等待平台继续匹配" },
      { id: "worker-rejected", name: "师傅拒单后继续派单", decision: "查看新一轮派单与原尝试记录" },
      { id: "user-cancelled", name: "用户已取消", decision: "查看取消结果并按需再次创建新需求" },
      { id: "platform-paused", name: "平台暂停/需补充资料", decision: "补充施工范围或材料后恢复派单" }
    ]
  ),
  "C-12": page(
    "C-12",
    "师傅公开详情",
    "用脱敏的认证、技能、作品和评价帮助用户判断服务匹配度，再由平台接收需求并完成派单。",
    "C-11-01 附近师傅公开卡、C-11-03 匹配结果摘要",
    ["C-11-02 提交需求由平台匹配", "返回 C-11-01", "平台投诉与保障说明"],
    ["WorkerPublicProfile", "WorkerSkill", "RatingSummary", "WorkerPortfolio", "ServiceAvailability", "ServiceArea", "PlatformGuarantee"],
    ["头像与认证", "公开名称", "评分维度", "服务次数", "擅长工种", "服务范围", "近期可约", "案例作品", "评价", "平台保障", "投诉", "平台匹配 CTA"],
    [
      "公开详情不展示手机号、微信号、精确坐标或轨迹；后续聊天允许发送电话和微信号，但不在本包串联。",
      "主操作必须是“提交需求由平台匹配”，不得出现立即雇佣、直接联系或自由议价。",
      "实名和技能认证仅表达平台校验状态，不公开身份证号、证书原件敏感字段。",
      "安装费平台统一定价，师傅不得线下加价；额外收费可通过平台投诉。"
    ],
    [
      { id: "available", name: "正常可约", decision: "核对技能、作品与档期后提交需求" },
      { id: "schedule-full", name: "近期档期已满", decision: "调整期望时间或由平台匹配其他师傅" },
      { id: "profile-partial-failed", name: "认证/评价加载失败", decision: "保留可验证摘要并重试缺失信息" }
    ]
  )
};

const pending = (id, label, pageId, purpose, userAction, expectedResult, validation, dataObject, futureInterface, recovery) => ({
  id,
  label,
  pageId,
  purpose,
  userAction,
  expectedResult,
  validation,
  dataObject,
  futureInterface,
  sideEffects: "当前页面绘制阶段不执行路由、定位、地图查询、上传、需求创建、派单、消息、客服、通知、审计或任何履约副作用。",
  recovery,
  currentStatus: "interaction-pending"
});

export const ui4ControlAnnotations = {
  "C-11-01": [
    pending("C-11-01-CTL-01", "主页/找工帮/消息/我的", "C-11-01", "在 C 端四个一级入口间切换并保持当前服务地址上下文。", "点击底部导航项。", "后续进入对应根页面，本页高亮找工帮。", "未登录进入消息或我的时触发授权；不得泄露定位历史。", "NavigationState", "客户端路由", "返回找工帮时恢复筛选、地址与滚动位置。"),
    pending("C-11-01-CTL-02", "城市与服务地址", "C-11-01", "确定附近供给检索的服务位置。", "点击定位或地址。", "后续授权定位或手选地址并生成脱敏坐标。", "需服务城市、地址可解析且用户授权。", "ApproximateLocation", "定位 SDK + GET /service-areas", "拒绝或失败时切换手选地址。"),
    pending("C-11-01-CTL-03", "地图/列表切换", "C-11-01", "在模糊空间分布和公开列表间切换。", "点击视图开关。", "后续保持同一筛选和 1km 结果集切换视图。", "视图不得改变数据范围或暴露坐标。", "NearbyWorkerQuery", "本地视图状态", "地图失败时默认列表。"),
    pending("C-11-01-CTL-04", "工种筛选", "C-11-01", "按本次服务需要筛选技能。", "选择安装、维修、水电或墙板等。", "后续刷新聚合数量和公开列表。", "工种必须映射 WorkerSkill。", "WorkerSkill", "GET /workers/nearby?skill={id}", "无结果时单独清除此条件。"),
    pending("C-11-01-CTL-05", "可约时间", "C-11-01", "筛选期望日期内有档期的师傅。", "选择日期或时间段。", "后续按 ServiceAvailability 更新结果。", "时间不得早于当前时间。", "ServiceAvailability", "GET /workers/nearby?availableAt={time}", "无匹配时放宽时间。"),
    pending("C-11-01-CTL-06", "评分排序", "C-11-01", "按综合评分或距离区间排序。", "切换排序。", "后续重排公开列表但不改变 1km 边界。", "评分口径来自 RatingSummary。", "RatingSummary", "GET /workers/nearby?sort={key}", "排序失败保留默认推荐。"),
    pending("C-11-01-CTL-07", "地图数量气泡", "C-11-01", "查看模糊区域内可服务师傅数量。", "点击聚合气泡。", "后续高亮对应公开列表分组。", "只允许模糊聚合，不返回精确点位。", "ApproximateLocation", "地图聚合查询", "地图不可用时转为文字范围。"),
    pending("C-11-01-CTL-08", "师傅公开卡片", "C-11-01", "查看脱敏的技能、评分、服务次数和档期。", "点击公开卡片。", "后续进入 C-12。", "卡片不得含联系方式或精确位置。", "WorkerPublicProfile", "GET /workers/{id}/public-profile", "加载失败保留摘要并可重试。"),
    pending("C-11-01-CTL-09", "定位隐私说明", "C-11-01", "解释位置用途、保留范围与公开边界。", "展开隐私说明。", "后续展示授权、撤回和删除规则。", "内容与当前隐私协议版本一致。", "LocationConsent", "GET /privacy/location-policy", "加载失败显示本地摘要。"),
    pending("C-11-01-CTL-10", "提交找工需求", "C-11-01", "进入平台派单前的需求采集。", "点击主按钮。", "后续进入 C-11-02 并携带地址、工种和时间筛选。", "不直接雇佣、不生成安装单、不议价。", "ServiceRequestDraft", "客户端路由 + POST /service-request-drafts", "失败保留筛选并可稍后重试。")
  ],
  "C-11-02": [
    pending("C-11-02-CTL-01", "返回附近师傅", "C-11-02", "返回来源并保留需求草稿。", "点击返回。", "后续回 C-11-01 或 C-12。", "草稿按当前用户隔离。", "NavigationState", "客户端路由", "保存失败时保留本地草稿。"),
    pending("C-11-02-CTL-02", "服务类别", "C-11-02", "确定派单需要的工种和服务标准。", "选择服务类别。", "后续加载所需技能、估价口径和表单字段。", "类别必须在当前城市开放。", "ServiceCategory", "GET /service-categories", "不可用时推荐可服务类别。"),
    pending("C-11-02-CTL-03", "关联商品/订单", "C-11-02", "可选绑定已购商品或订单项，减少重复描述。", "选择关联对象。", "后续读取 SKU、安装属性与服务范围。", "只能关联本人有效 OrderItem。", "OrderReference", "GET /users/me/order-items", "读取失败可不关联继续填写。"),
    pending("C-11-02-CTL-04", "服务地址", "C-11-02", "校验平台可服务区域并供派单使用。", "选择或编辑地址。", "后续解析服务范围与脱敏位置。", "地址完整、可解析、位于服务区域。", "ApproximateLocation", "地址服务 + GET /service-areas", "不可用时更换地址或联系客服。"),
    pending("C-11-02-CTL-05", "房屋/空间范围", "C-11-02", "明确师傅需要进入和处理的具体空间。", "选择房屋类型与空间。", "后续生成 ServiceScope。", "不得超出关联订单项的安装范围。", "ServiceScope", "PATCH /service-request-drafts/{id}/scope", "校验失败保留已选空间。"),
    pending("C-11-02-CTL-06", "问题描述", "C-11-02", "记录现象、施工条件和期望结果。", "输入描述。", "后续用于技能匹配和师傅预判。", "不少于 10 字且不包含公开联系方式。", "ServiceRequestDraft", "PATCH /service-request-drafts/{id}", "弱网时本地保存草稿。"),
    pending("C-11-02-CTL-07", "照片/视频", "C-11-02", "补充现场环境和问题证据。", "上传或重拍媒体。", "后续按对象归属保存并展示进度。", "格式、大小、数量和隐私内容合规。", "ServiceMedia", "POST /service-media", "单文件失败可重试，不清空其他材料。"),
    pending("C-11-02-CTL-08", "期望时间", "C-11-02", "提供平台派单的可约时间窗口。", "选择日期与时段。", "后续校验供给并写入请求。", "不得早于当前时间；紧急需求允许最近可约。", "ServiceAvailability", "GET /dispatch/availability", "无时段时允许扩大窗口。"),
    pending("C-11-02-CTL-09", "紧急程度", "C-11-02", "标记普通或紧急服务并解释影响。", "选择紧急程度。", "后续调整响应 SLA 与估价提示。", "紧急标签不得绕过服务安全规则。", "ServiceUrgency", "GET /service-urgency-policy", "规则加载失败按普通需求保存。"),
    pending("C-11-02-CTL-10", "平台预估价", "C-11-02", "展示统一价格口径、包含项和可能调整原因。", "展开估价明细。", "后续读取城市、工种、范围和紧急度配置。", "只作预估，正式金额由平台规则生成；禁止线下加价。", "PriceEstimate", "POST /service-price-estimates", "估价失败仍可提交并标待平台确认。"),
    pending("C-11-02-CTL-11", "联系人与协议", "C-11-02", "确认平台联系所需信息及隐私授权。", "核对联系人并勾选协议。", "后续保存协议版本与联系偏好。", "手机号格式正确、协议已确认；公开侧不可见。", "ContactProfile", "PATCH /service-request-drafts/{id}/contact", "版本更新时重新确认。"),
    pending("C-11-02-CTL-12", "确认并提交需求", "C-11-02", "复核全部字段后创建平台派单需求。", "点击主按钮。", "后续创建 ServiceRequest 并进入 C-11-03。", "必填、地址、媒体、协议校验通过且防重复提交。", "ServiceRequest", "POST /service-requests", "失败保留草稿并定位错误项。")
  ],
  "C-11-03": [
    pending("C-11-03-CTL-01", "返回找工帮", "C-11-03", "返回找工帮入口并保留当前需求。", "点击返回。", "后续回 C-11-01。", "不得取消或重建当前派单。", "NavigationState", "客户端路由", "来源缺失时回找工帮主页。"),
    pending("C-11-03-CTL-02", "需求编号与范围", "C-11-03", "核对平台正在处理的服务对象。", "展开需求摘要。", "后续展示脱敏地址、空间和服务类别。", "只能访问本人 ServiceRequest。", "ServiceRequest", "GET /service-requests/{id}", "失败保留编号并可刷新。"),
    pending("C-11-03-CTL-03", "派单条件", "C-11-03", "解释平台匹配当前师傅的规则。", "展开匹配条件。", "后续展示服务类型、区域、技能、评分、档期和订单约束。", "不公开内部风控权重或师傅精确位置。", "DispatchPolicy", "GET /dispatch/policies/{id}/public", "加载失败显示规则摘要。"),
    pending("C-11-03-CTL-04", "派单时间线", "C-11-03", "追踪每次派单、响应和改派。", "点击时间线节点。", "后续展示 DispatchAttempt 公开事件。", "保留历史尝试；不暴露内部备注。", "DispatchAttempt", "GET /service-requests/{id}/dispatch-timeline", "状态冲突时刷新最新事件。"),
    pending("C-11-03-CTL-05", "候选/匹配摘要", "C-11-03", "查看平台允许公开的候选或最终匹配信息。", "点击师傅摘要。", "后续进入 C-12 或后续允许的服务入口。", "仅公开资料，不显示联系方式和精确位置。", "MatchResult", "GET /service-requests/{id}/match-result", "加载失败不改变匹配状态。"),
    pending("C-11-03-CTL-06", "补充资料/扩大时段", "C-11-03", "解决未匹配或资料不足。", "点击补充或调整。", "后续编辑需求并创建新派单尝试。", "已取消需求需创建新 ServiceRequest。", "ServiceRequestRevision", "POST /service-requests/{id}/revisions", "失败保留原派单与修改草稿。"),
    pending("C-11-03-CTL-07", "平台客服", "C-11-03", "咨询派单、收费或异常处理。", "点击客服入口。", "后续进入平台客服，本包不串消息。", "携带需求编号但不暴露师傅联系方式。", "SupportCase", "POST /support-cases", "失败展示客服电话规则摘要。"),
    pending("C-11-03-CTL-08", "取消需求", "C-11-03", "在允许阶段取消当前 ServiceRequest。", "点击取消并选择原因。", "后续更新需求并停止未完成派单。", "匹配后取消后果需按平台规则确认；防重复取消。", "ServiceRequest", "POST /service-requests/{id}/cancel", "失败保留当前状态并联系平台。"),
    pending("C-11-03-CTL-09", "平台允许的下一步", "C-11-03", "匹配成功后进入后续服务或消息链路。", "点击主按钮。", "后续按平台权限进入对应页面。", "MatchResult 有效；本页不创建正式安装服务单。", "MatchResult", "客户端路由 + GET /service-requests/{id}/next-action", "后续模块未开放时保留结果并提示等待。")
  ],
  "C-12": [
    pending("C-12-CTL-01", "返回附近师傅", "C-12", "返回当前 1km 结果集。", "点击返回。", "后续回 C-11-01。", "恢复筛选、列表位置和服务地址。", "NavigationState", "客户端路由", "来源缺失时回找工帮默认视图。"),
    pending("C-12-CTL-02", "认证摘要", "C-12", "查看实名、技能和平台校验状态。", "点击认证标识。", "后续展示认证类型、时间与脱敏说明。", "不得显示证件号或原件敏感字段。", "WorkerPublicProfile", "GET /workers/{id}/certifications/public", "失败保留认证状态并可重试。"),
    pending("C-12-CTL-03", "评分维度", "C-12", "理解综合评分的服务、准时、质量和沟通构成。", "展开评分。", "后续展示 RatingSummary 与样本数。", "低样本量需标注；评价需脱敏。", "RatingSummary", "GET /workers/{id}/ratings", "失败保留综合评分摘要。"),
    pending("C-12-CTL-04", "技能与服务范围", "C-12", "核对师傅能否覆盖当前需求。", "点击技能或范围。", "后续展示认证技能和公开服务半径。", "不展示居住地址或实时轨迹。", "WorkerSkill", "GET /workers/{id}/skills", "加载失败由平台重新匹配。"),
    pending("C-12-CTL-05", "近期可约", "C-12", "查看未来 7 天公开档期。", "选择日期。", "后续展示可约区间而非精确行程。", "档期随派单实时校验。", "ServiceAvailability", "GET /workers/{id}/availability", "已满时调整时间或匹配其他师傅。"),
    pending("C-12-CTL-06", "案例/作品", "C-12", "用真实施工成果判断技能匹配度。", "浏览作品。", "后续打开公开作品详情。", "作品经平台审核且隐去住址、人脸和联系方式。", "WorkerPortfolio", "GET /workers/{id}/portfolio", "媒体失败显示项目事实与重试。"),
    pending("C-12-CTL-07", "用户评价", "C-12", "查看已完成服务的脱敏评价。", "展开评价。", "后续分页加载评价与标签。", "只展示已核验服务评价并保护用户隐私。", "RatingSummary", "GET /workers/{id}/reviews", "失败保留评分分布。"),
    pending("C-12-CTL-08", "平台保障与投诉", "C-12", "了解统一收费、责任与额外收费投诉路径。", "展开保障或点击投诉。", "后续展示规则或创建投诉工单。", "投诉需关联 ServiceRequest/订单并保留证据。", "PlatformGuarantee", "GET /guarantees + POST /complaints", "提交失败保留证据草稿。"),
    pending("C-12-CTL-09", "提交需求由平台匹配", "C-12", "以当前师傅技能为参考创建平台派单需求。", "点击主按钮。", "后续进入 C-11-02，不锁定当前师傅、不直接雇佣。", "不得展示联系方式或绕过平台定价。", "ServiceRequestDraft", "POST /service-request-drafts", "失败保留当前公开详情。")
  ]
};

export const ui4ScenarioSeeds = Object.fromEntries(
  Object.entries(ui4PageDefinitions).map(([pageId, definition]) => [
    pageId,
    Object.fromEntries(definition.scenarios.map((scenario) => [scenario.id, { reviewState: scenario.id }]))
  ])
);

export const ui4Entities = [
  { id: "WPP-CD-0186", type: "WorkerPublicProfile", publicName: "周明远", status: "available", exactLocationStored: false },
  { id: "WS-CD-0186-INSTALL", type: "WorkerSkill", parentId: "WPP-CD-0186", name: "柜体与墙板安装", certified: true },
  { id: "RS-CD-0186", type: "RatingSummary", parentId: "WPP-CD-0186", score: 4.9, reviewCount: 286 },
  { id: "AL-CD-JJ-01", type: "ApproximateLocation", label: "成都·锦江区·东大街片区", radiusMeters: 1000, precision: "fuzzy-cluster" },
  { id: "SR-260731-0826", type: "ServiceRequest", category: "橱柜标准安装", status: "dispatching", exactAddressVisibility: "platform-only" },
  { id: "DA-260731-0826-01", type: "DispatchAttempt", parentId: "SR-260731-0826", status: "worker-rejected" },
  { id: "DA-260731-0826-02", type: "DispatchAttempt", parentId: "SR-260731-0826", status: "pending" },
  { id: "MR-260731-0826", type: "MatchResult", parentId: "SR-260731-0826", workerId: "WPP-CD-0186", status: "matched" }
];

export const ui4IdMigrations = [
  {
    legacyId: "C-11",
    replacements: ["C-11-01", "C-11-02", "C-11-03"],
    strategy: "alias-to-first-persistent-page",
    aliasTarget: "C-11-01",
    note: "旧粗粒度“1公里师傅地图/列表”拆为附近供给、需求填写、平台派单三个持久任务页；状态保留为同页场景。"
  },
  {
    legacyId: "C-12",
    replacements: ["C-12"],
    strategy: "identity-preserved-and-redefined",
    aliasTarget: "C-12",
    note: "C-12 保留稳定 ID，并按脱敏公开资料与平台匹配边界重新定义。"
  }
];
