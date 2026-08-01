const deferredEffects = ["product-interaction-deferred", "no-backend-write", "no-real-location-upload-work-order-mutation"];

function controls(pageId, rows) {
  return rows.map(([id, label, purpose, userAction, expectedResult, validation, dataObject, futureInterface, recovery]) => ({
    id, pageId, label, type: "material-control", purpose, userAction, expectedResult, validation, dataObject,
    futureInterface, sideEffects: deferredEffects, recovery, currentStatus: "interaction-pending"
  }));
}

export const tui2PageDefinitions = {
  "T-04": {
    id: "T-04", name: "订单列表", prdMapping: "PRD T-04（稳定 ID 保留）", module: "工作台与派单", role: "已认证且具有履约权限的师傅", priority: "P0",
    objective: "按当前履约节点快速找到本人负责的安装服务单或找工工单，并看清时间、距离、范围、异常和预计收入。",
    entry: "师傅端一级导航订单；T-02 今日任务；平台履约通知", exits: ["T-05 订单详情/履约任务", "T-02 工作台", "T-09-01 消息中心", "T-10 我的"],
    objects: ["InstallationServiceOrder", "ServiceWorkOrder", "WorkOrderItemScope", "Appointment", "IncomeEstimate", "ApproximateLocation"],
    regions: ["订单搜索", "节点筛选", "日期与异常筛选", "履约任务卡", "权限/空态/失败恢复", "师傅端一级导航"],
    rules: ["列表只展示当前师傅有权限履约的服务单，不把 MainOrder 或多个 MerchantSubOrder 整体交给一个师傅。", "安装服务单绑定具体 OrderItem 与 MeasurementSnapshot；纯找工或维修需求匹配成功后可形成 ServiceWorkOrder。", "服务地址只显示履约所需的脱敏片区与距离区间，精确信息按任务节点授权。", "预计收入取平台价格与服务费规则快照，默认8%服务费为后台可配置。", "筛选、搜索、进入详情、消息与导航均待统一串联。"],
    responsive: "375/390/430 单列任务卡并把状态和时间前置；780 采用双列任务卡；底部导航严格包含在手机画布内。",
    scenarios: [
      { id: "multi-status", name: "多状态列表", decision: "按时间和节点选择下一项履约任务" },
      { id: "today-empty", name: "今日无任务", decision: "查看后续预约或返回工作台调整排班" },
      { id: "filter-empty", name: "筛选无结果", decision: "清除筛选并恢复全部本人任务" },
      { id: "permission-limited", name: "部分权限受限", decision: "处理资质或账号限制后再执行受影响任务" },
      { id: "load-failed", name: "加载失败", decision: "保留筛选条件并幂等重试" }
    ]
  },
  "T-05": {
    id: "T-05", name: "订单详情/履约任务", prdMapping: "PRD T-05（由过粗量房履约重定义）", module: "现场履约", role: "已分配到具体安装服务单或找工工单的师傅", priority: "P0",
    objective: "让师傅在上门前看清本次工单对象、预约、安装范围、测量快照、材料工具、定价责任和唯一正确的下一步。",
    entry: "T-04 工单卡；T-02 今日行程；履约提醒", exits: ["T-06 到场签到与施工记录", "T-07 增项申请", "T-09-02 工单会话", "平台异常上报"],
    objects: ["InstallationServiceOrder", "ServiceWorkOrder", "MainOrder", "MerchantSubOrder", "OrderItem", "WorkOrderItemScope", "MeasurementSnapshot", "Appointment", "PlatformPriceSnapshot", "IncomeEstimate"],
    regions: ["状态与下一步", "脱敏用户和地址", "预约与导航", "订单项安装范围", "测量快照", "材料工具", "平台定价和收入", "履约时间线", "异常与改约"],
    rules: ["安装类商品达到已送达或平台确认可安装、且用户预约确认后，平台才创建服务单；该节点为V1可配置演示基线。", "找工/维修需求匹配成功后可直接创建 ServiceWorkOrder，最终前置条件待业务确认。", "本工单只绑定 MainOrder 下指定 MerchantSubOrder、OrderItem 与 MeasurementSnapshot。", "平台统一定价，师傅不得线下加价；联系方式可在后续消息中发送，但付款和增项必须走平台。", "商品质量由平台负责；平台量房尺寸问题由平台负责；用户自测导致的尺寸错误由用户承担；安装质量由施工师傅负责。", "商品未到、地址错误、用户改约或取消只进入平台规则判断，不承诺补偿金额。"],
    responsive: "手机首屏突出状态、预约和下一步；长明细折叠为卡片；780 双栏展示任务范围与费用时间线。",
    scenarios: [
      { id: "appointment-pending", name: "待预约", decision: "与用户确认平台允许的上门时段" },
      { id: "arrival-pending", name: "待上门", decision: "核对物料、路线和预约后前往现场" },
      { id: "goods-not-ready", name: "商品未到/条件不足", decision: "暂停上门并上报平台处理" },
      { id: "rescheduled", name: "用户改约", decision: "核对新时段与本人档期冲突" },
      { id: "cancel-risk", name: "取消风险", decision: "保留证据并等待平台判定责任与后果" },
      { id: "remediation", name: "整改工单", decision: "按整改范围和时限返场，不扩大原任务" }
    ]
  },
  "T-06": {
    id: "T-06", name: "到场签到与施工记录", prdMapping: "PRD T-06（稳定 ID，扩展到场与施工日志）", module: "现场履约", role: "已到场或正在施工的履约师傅", priority: "P0",
    objective: "按需核验到场、现场条件、尺寸方案与施工过程，持续形成绑定工单和阶段的可追溯证据。",
    entry: "T-05 待上门任务；平台到场提醒；中断任务恢复", exits: ["T-07 增项申请", "T-08 完工提交", "平台异常上报", "返回 T-05"],
    objects: ["InstallationServiceOrder", "ServiceWorkOrder", "ArrivalCheckIn", "SiteConditionChecklist", "MeasurementSnapshot", "WorkLog", "WorkEvidence", "PermissionGrant", "UploadAttempt"],
    regions: ["到场状态", "定位用途说明", "人工申诉", "现场核验清单", "开工前证据", "尺寸方案复核", "开工确认", "施工日志", "阶段证据", "暂停与异常恢复"],
    rules: ["定位仅在签到和履约核验时按需申请，不公开精确实时轨迹。", "定位拒绝或距离异常不得伪造签到，允许提交人工核验材料。", "现场条件不具备或用户不在场时先暂停并上报，不默认开工。", "施工日志和证据绑定工单、阶段、上传者与时间；失败保留草稿并用幂等键重试。", "发现方案外必要工作必须进入 T-07，不得线下报价或先施工后补单。"],
    responsive: "手机按到场→核验→开工→日志纵向组织，当前阶段置顶；780 将核验与日志双栏展示；底部动作栏不越出画布。",
    scenarios: [
      { id: "checkin-ready", name: "正常签到", decision: "核对位置和预约后完成到场核验" },
      { id: "location-denied", name: "定位拒绝", decision: "授权或提交人工签到申诉" },
      { id: "distance-anomaly", name: "距离异常", decision: "补充门牌与现场证据等待平台核验" },
      { id: "customer-absent", name: "用户不在场", decision: "联系用户并记录等待，不擅自入户" },
      { id: "site-blocked", name: "现场条件不足", decision: "暂停开工并上报清场/水电等阻断" },
      { id: "work-interrupted", name: "施工中断/恢复", decision: "保留日志草稿并在条件恢复后续写" }
    ]
  },
  "T-07": {
    id: "T-07", name: "增项申请与确认进度", prdMapping: "PRD T-07（稳定 ID，补充确认进度）", module: "现场履约", role: "发现方案外工作且具备申请权限的履约师傅", priority: "P0",
    objective: "用现场证据和平台价目提交增项，并在用户确认、支付与平台审核完成前正确暂停或继续原方案。",
    entry: "T-06 现场核验或施工日志；T-05 异常上报", exits: ["返回 T-06 继续或暂停施工", "平台介入", "T-09-02 工单会话"],
    objects: ["AdditionalWorkRequest", "AdditionalWorkItem", "WorkEvidence", "PlatformPriceSnapshot", "InstallationServiceOrder", "PaymentRecord", "DisputeEscalation"],
    regions: ["增项状态", "原因与现场证据", "项目数量", "平台单价和金额", "工期影响", "用户确认/支付", "平台审核", "拒绝后的履约决策", "撤回与介入"],
    rules: ["师傅只能选择平台价目或申请平台核价，不能自由填写线下价格。", "增项须绑定工单、现场证据、项目、数量、价格快照和工期影响。", "用户拒绝必要增项时，原方案确实可履约才允许继续；否则必须暂停并提供替代方案、取消/售后或平台介入。", "未完成用户确认、所需支付及平台审核前不得施工增项。", "全部增项款在平台内处理，禁止线下加价或收费。"],
    responsive: "手机把金额、状态和是否可继续施工置顶；780 双栏对照证据与价格/确认链路；长项目不横向滚动。",
    scenarios: [
      { id: "user-pending", name: "待用户确认", decision: "等待用户确认金额和工期，增项不得开工" },
      { id: "agreed-unpaid", name: "已同意待支付", decision: "继续等待平台支付结果，不线下收款" },
      { id: "paid-ready", name: "已支付可施工", decision: "核对平台审核和范围后开始增项" },
      { id: "rejected-original-possible", name: "拒绝但原方案可继续", decision: "记录拒绝并仅履约原方案" },
      { id: "required-rejected", name: "必要增项拒绝需暂停", decision: "暂停施工并选择替代/取消售后/平台介入" },
      { id: "platform-blocked", name: "平台驳回/超时", decision: "修改证据或价目后重提，或撤回申请" }
    ]
  },
  "T-08": {
    id: "T-08", name: "完工提交", prdMapping: "PRD T-08（由过粗验收提交重定义）", module: "现场履约", role: "已完成本工单施工范围的履约师傅", priority: "P0",
    objective: "核对本次范围、证据、材料、清理和遗留事项后提交用户验收，明确完工提交不等于订单自动完成。",
    entry: "T-06 施工完成；T-07 增项完成；平台退回补充", exits: ["C-18 用户验收（跨角色后续）", "T-06 补施工记录", "T-09-02 工单会话", "整改任务"],
    objects: ["CompletionSubmission", "InstallationServiceOrder", "WorkOrderItemScope", "WorkEvidence", "MaterialUsageRecord", "AcceptanceTask", "AutoCompletionClock"],
    regions: ["提交资格", "完工清单", "完工证据", "材料使用", "现场清理", "遗留说明", "用户现场确认", "提交状态与退回补充"],
    rules: ["完工提交只覆盖本服务单绑定的订单项和安装范围，不合并其他商家或师傅任务。", "必拍证据、清单和遗留说明未齐全时阻断提交，失败保留草稿并幂等重试。", "用户现场确认是可选证据，用户不在场不等于无法提交，但必须记录并通知。", "提交后进入 C 端验收；用户验收或无争议情况下30天自动确认才进入完成，规则后台可配置。", "售后、整改或争议存在时自动确认倒计时暂停；完工提交不等于订单自动完成。", "安装质量由施工师傅负责；商品质量、平台量房尺寸与用户自测尺寸问题分别按平台、平台、用户责任边界进入验收或售后。"],
    responsive: "手机以提交资格和缺口为首屏，证据卡可换行；780 将清单和证据双栏；底部提交栏严格包含在手机画布内。",
    scenarios: [
      { id: "ready", name: "可提交", decision: "复核完整范围和证据后提交用户验收" },
      { id: "evidence-missing", name: "缺少必拍/清单", decision: "补齐阻断项后再提交" },
      { id: "customer-absent", name: "用户不在场", decision: "记录离场状态并通过平台通知验收" },
      { id: "submitting", name: "提交处理中", decision: "查询原请求结果，避免重复创建验收任务" },
      { id: "submitted", name: "已提交待验收", decision: "等待用户验收并查看30天规则提示" },
      { id: "returned", name: "被退回补充/整改", decision: "按退回原因补证据或进入整改" }
    ]
  }
};

export const tui2ControlAnnotations = {
  "T-04": controls("T-04", [
    ["T-04-CTL-01","搜索工单","按工单号、商品或片区定位本人任务。","输入关键词搜索。","后续筛选本人有权限的服务单。","关键词长度和数据权限校验。","ServiceWorkOrder","GET /worker/work-orders?query=","失败保留关键词并可重试。"],
    ["T-04-CTL-02","状态筛选","按今日、待上门、施工中、待整改或已完成查看。","点击状态标签。","后续更新列表和数量。","状态必须属于工单状态机。","InstallationServiceOrder","GET /worker/work-orders?status=","失败恢复上次列表。"],
    ["T-04-CTL-03","日期与异常筛选","缩小预约日期和异常范围。","打开筛选条件。","后续应用日期、工种和异常标签。","日期区间和本人权限合法。","Appointment","GET /worker/work-orders/filters","失败保留筛选草稿。"],
    ["T-04-CTL-04","首个工单卡","查看即将上门的柜体安装任务。","点击工单卡。","后续进入 T-05 并携带工单上下文。","工单仍归属本人且未取消。","InstallationServiceOrder","GET /worker/work-orders/{id}","失效时刷新卡片并说明原因。"],
    ["T-04-CTL-05","异常工单卡","查看施工中或待整改任务。","点击异常卡。","后续进入对应 T-05 场景。","只开放当前工种与范围。","ServiceWorkOrder","GET /worker/work-orders/{id}","失败保留摘要与平台入口。"],
    ["T-04-CTL-06","权限限制说明","了解受限任务和恢复条件。","点击限制提示。","后续显示资质/账号限制明细。","不得暴露无权访问的用户信息。","WorkerIdentity","GET /worker/access/work-orders","失败保留限制编号。"],
    ["T-04-CTL-07","列表重试","从网络失败恢复任务列表。","点击重新加载。","后续复用筛选条件请求列表。","防止并发重复加载。","ServiceWorkOrder","GET /worker/work-orders:retry","继续失败时保留离线摘要。"],
    ["T-04-CTL-08","清除筛选","从空结果恢复全部任务。","点击清除筛选。","后续恢复默认状态范围。","不改变工单业务状态。","WorkOrderFilter","client filter reset","失败恢复默认标签。"],
    ["T-04-CTL-09","联系平台","处理无任务、权限或数据问题。","点击平台支持。","后续创建携带筛选和错误码的支持入口。","只披露最小任务信息。","SupportEntry","POST /support-conversations","失败展示客服编号。"],
    ["T-04-CTL-10","工作台导航","返回师傅工作台。","点击工作台。","后续进入 T-02。","保留订单筛选草稿。","WorkerNavigation","client route T-02","失败停留当前页。"],
    ["T-04-CTL-11","订单导航","确认当前位于订单一级入口。","点击订单。","后续保持 T-04 并恢复列表。","仅认证师傅可访问。","WorkerNavigation","client route T-04","失败保持当前状态。"],
    ["T-04-CTL-12","消息导航","查看任务相关会话。","点击消息。","后续进入 T-09-01。","保持师傅身份和工单未读上下文。","Conversation","client route T-09-01","路由失败保留当前订单筛选。"],
    ["T-04-CTL-13","我的导航","查看资料、排班与收入。","点击我的。","后续进入 T-10。","当前批次未绘制我的页。","WorkerIdentity","client route T-10","未完成页面保持 pending。"]
  ]),
  "T-05": controls("T-05", [
    ["T-05-CTL-01","返回订单列表","回到本人订单任务列表。","点击返回。","后续进入 T-04 并保留筛选。","当前工单草稿已保存。","ServiceWorkOrder","client route T-04","失败停留详情。"],
    ["T-05-CTL-02","状态与下一步","理解当前节点、等待方和截止时间。","点击状态卡。","后续展开状态机说明。","状态版本与服务单一致。","InstallationServiceOrder","GET /worker/work-orders/{id}/status","失败保留上次状态。"],
    ["T-05-CTL-03","地址与导航","在允许节点查看路线和任务地址。","点击导航。","后续按需授权并打开导航。","已接单、预约有效且最小披露。","Appointment","POST /worker/work-orders/{id}/navigation-session","失败保留片区与人工路线说明。"],
    ["T-05-CTL-04","预约信息","查看或申请变更上门时段。","点击预约卡。","后续展示预约详情或改约入口。","变更需用户和平台规则确认。","Appointment","GET /worker/work-orders/{id}/appointment","失败保留已确认时段。"],
    ["T-05-CTL-05","联系用户","通过平台允许的渠道联系脱敏用户。","点击联系。","后续进入授权会话或平台电话保护。","仅工单有效期和必要场景可用。","Conversation","POST /worker/work-orders/{id}/contact-session","失败保留平台客服入口。"],
    ["T-05-CTL-06","消息入口","查看关联工单会话。","点击消息。","后续进入 T-09-02 并携带工单引用。","参与者和信息可见性校验。","Conversation","GET /conversations?workOrderId=","路由失败保留工单上下文与消息草稿入口。"],
    ["T-05-CTL-07","订单项安装范围","核对本师傅负责的具体商品与空间。","展开范围。","后续展示 WorkOrderItemScope。","不得混入其他商家或师傅订单项。","WorkOrderItemScope","GET /worker/work-orders/{id}/scope","失败保留订单项摘要。"],
    ["T-05-CTL-08","测量快照","查看只读尺寸与方案版本。","点击快照摘要。","后续打开只读 MeasurementSnapshot。","必须是绑定订单项的已确认版本。","MeasurementSnapshot","GET /measurement-snapshots/{id}","失败显示版本号并联系平台。"],
    ["T-05-CTL-09","材料工具清单","核对到货材料与自备工具。","逐项查看清单。","后续标记核对结果草稿。","不得修改商家发货事实。","SiteConditionChecklist","GET /worker/work-orders/{id}/precheck","失败保留本地核对草稿。"],
    ["T-05-CTL-10","平台价格明细","查看统一安装费和可能的合规费用。","展开费用。","后续加载价格快照。","金额以工单规则快照为准。","PlatformPriceSnapshot","GET /worker/work-orders/{id}/price-snapshot","失败显示快照编号。"],
    ["T-05-CTL-11","预计收入","理解8%服务费扣减和预计到手。","点击收入计算。","后续展示 IncomeEstimate 明细。","默认8%仅为可配置规则快照。","IncomeEstimate","GET /worker/work-orders/{id}/income-estimate","失败不承诺最终结算。"],
    ["T-05-CTL-12","履约时间线","查看创建、派单、预约、到场与后续节点。","展开时间线。","后续加载不可篡改事件。","事件按本人权限脱敏。","WorkOrderEvent","GET /worker/work-orders/{id}/timeline","失败保留关键节点。"],
    ["T-05-CTL-13","异常上报","报告商品未到、地址或现场问题。","点击异常上报。","后续创建带工单上下文的异常草稿。","类型、证据和当前节点校验。","WorkOrderException","POST /worker/work-orders/{id}/exceptions","失败保留草稿和幂等键。"],
    ["T-05-CTL-14","申请改约","对用户改约或本人冲突发起处理。","点击改约。","后续创建 AppointmentChangeRequest。","新时段、原因和双方确认校验。","Appointment","POST /worker/work-orders/{id}/reschedule-requests","失败保留原预约。"],
    ["T-05-CTL-15","取消风险说明","查看取消、失约或条件不足的判定边界。","点击风险说明。","后续展示平台配置规则，不承诺补偿。","只显示当前工单适用版本。","CancellationRuleSnapshot","GET /worker/work-orders/{id}/cancellation-rules","失败保留规则版本。"],
    ["T-05-CTL-16","整改范围","查看退回的具体整改项和时限。","点击整改项。","后续加载 RemediationRound。","不得扩大原责任范围。","RemediationRound","GET /worker/work-orders/{id}/remediation","失败保留整改编号。"],
    ["T-05-CTL-17","主操作","按当前节点预约、出发、签到或处理异常。","点击主按钮。","后续进入当前状态允许的真实任务。","前置条件、版本和权限校验。","InstallationServiceOrder","POST /worker/work-orders/{id}/next-action","未知结果先查询状态，禁止重复推进。"]
  ]),
  "T-06": controls("T-06", [
    ["T-06-CTL-01","返回工单详情","返回当前服务单详情。","点击返回。","后续进入 T-05。","自动保存未提交日志草稿。","ServiceWorkOrder","client route T-05","失败保留现场页。"],
    ["T-06-CTL-02","定位授权","说明并请求本次签到所需定位。","点击定位状态。","后续按需请求一次定位。","目的限定为签到核验，不持续公开轨迹。","PermissionGrant","POST /worker/location-consents","拒绝时提供人工核验。"],
    ["T-06-CTL-03","到场签到","提交当前工单到场核验。","点击到场签到。","后续创建 ArrivalCheckIn。","预约有效、位置/人工证据和幂等键通过。","ArrivalCheckIn","POST /worker/work-orders/{id}/check-ins","未知结果先查询签到记录。"],
    ["T-06-CTL-04","人工签到申诉","在定位拒绝或异常时提交人工核验。","点击人工申诉。","后续上传门牌与现场证据。","需工单、时间、说明和最小证据。","ArrivalCheckIn","POST /worker/work-orders/{id}/manual-check-in","失败保留申诉草稿。"],
    ["T-06-CTL-05","距离异常说明","查看距离异常值和恢复方法。","点击异常提示。","后续展示平台核验要求。","不得向用户展示精确轨迹。","ArrivalCheckIn","GET /worker/work-orders/{id}/check-in-anomaly","失败保留模糊距离。"],
    ["T-06-CTL-06","现场条件清单","核对到货、清场、水电与保护条件。","逐项勾选。","后续保存 SiteConditionChecklist 草稿。","必填项完整且异常有说明。","SiteConditionChecklist","PUT /worker/work-orders/{id}/site-checklist","失败保留本地草稿。"],
    ["T-06-CTL-07","开工前证据","按对象上传现场照片或视频。","选择拍摄/上传。","后续创建带阶段和上传者的 WorkEvidence。","格式、大小、必拍对象与隐私校验。","WorkEvidence","POST /worker/work-orders/{id}/evidence","失败保留队列。"],
    ["T-06-CTL-08","上传重试","恢复失败的照片或视频上传。","点击重试。","后续复用文件哈希和幂等键。","避免重复附件。","UploadAttempt","POST /uploads/{id}:retry","继续失败保留本地预览。"],
    ["T-06-CTL-09","尺寸方案复核","对照只读快照核对关键尺寸。","展开快照。","后续记录核对结论，不修改原快照。","版本与订单项绑定一致。","MeasurementSnapshot","GET /measurement-snapshots/{id}","不一致时转异常或增项。"],
    ["T-06-CTL-10","开工确认","在条件具备后进入施工中。","点击确认开工。","后续记录状态和审计事件。","签到、清单、证据和方案复核通过。","InstallationServiceOrder","POST /worker/work-orders/{id}:start","未知结果先查询，禁止重复开工。"],
    ["T-06-CTL-11","施工日志","记录当日工序、进度和说明。","输入并保存日志。","后续创建版本化 WorkLog。","时间、阶段和内容完整。","WorkLog","PUT /worker/work-orders/{id}/logs/{date}","失败保留本地草稿。"],
    ["T-06-CTL-12","阶段照片","为当前工序补充过程证据。","上传阶段照片。","后续关联 WorkEvidence 到工序。","阶段、上传者、时间和对象必须存在。","WorkEvidence","POST /worker/work-orders/{id}/stage-evidence","失败可幂等重试。"],
    ["T-06-CTL-13","暂停施工","因现场或安全条件暂停。","点击暂停。","后续记录暂停原因与等待方。","原因、证据和安全状态校验。","ServiceWorkOrder","POST /worker/work-orders/{id}:pause","失败保留暂停草稿并联系平台。"],
    ["T-06-CTL-14","异常/增项上报","报告现场异常或方案外工作。","点击上报。","后续进入异常或 T-07 增项任务。","不得先施工或线下报价。","AdditionalWorkRequest","POST /worker/work-orders/{id}/exceptions","失败保留证据。"],
    ["T-06-CTL-15","保存离线草稿","在弱网时保存日志和清单。","点击保存草稿。","后续形成可恢复 Draft。","工单归属和草稿版本校验。","Draft","PUT /worker/work-orders/{id}/draft","恢复联网后提示幂等同步。"],
    ["T-06-CTL-16","恢复施工/下一步","条件恢复后继续施工或进入完工。","点击主操作。","后续按状态恢复或进入 T-08。","阻断已解除且增项确认完成。","ServiceWorkOrder","POST /worker/work-orders/{id}/resume-or-complete","未知结果先查询状态。"]
  ]),
  "T-07": controls("T-07", [
    ["T-07-CTL-01","返回施工记录","返回当前工单现场页。","点击返回。","后续进入 T-06 并保留增项草稿。","草稿版本有效。","AdditionalWorkRequest","client route T-06","失败停留当前页。"],
    ["T-07-CTL-02","增项原因","说明为何超出原方案范围。","选择原因并补充说明。","后续保存增项原因。","原因与现场事实一致。","AdditionalWorkRequest","PUT /additional-work-requests/{id}/reason","失败保留草稿。"],
    ["T-07-CTL-03","现场证据","提交能证明增项必要性的材料。","上传图片或视频。","后续绑定 WorkEvidence。","对象、时间、隐私和清晰度校验。","WorkEvidence","POST /additional-work-requests/{id}/evidence","失败保留上传队列。"],
    ["T-07-CTL-04","平台项目选择","从平台价目选择增项项目。","打开项目选择。","后续创建 AdditionalWorkItem。","只能选择当前工种和城市有效项目。","AdditionalWorkItem","GET /platform-price-items?workOrderId=","无匹配时申请平台核价。"],
    ["T-07-CTL-05","数量与单位","填写平台项目的实际数量。","调整数量。","后续重算金额。","数量范围、单位和证据一致。","AdditionalWorkItem","PATCH /additional-work-items/{id}/quantity","异常恢复原数量。"],
    ["T-07-CTL-06","平台价格快照","查看统一单价、金额和版本。","点击价格明细。","后续展示不可自行修改的快照。","价格版本在有效期内。","PlatformPriceSnapshot","GET /additional-work-requests/{id}/price-snapshot","失效时刷新并重新确认。"],
    ["T-07-CTL-07","工期影响","声明增项对时长和预约的影响。","选择预计增加时长。","后续更新影响摘要。","与项目数量和现场情况合理。","AdditionalWorkRequest","PATCH /additional-work-requests/{id}/schedule-impact","失败保留原工期。"],
    ["T-07-CTL-08","提交增项申请","提交平台和用户确认。","点击提交。","后续冻结当前版本并进入确认链路。","原因、证据、项目、价格和工期完整。","AdditionalWorkRequest","POST /additional-work-requests/{id}:submit","未知结果先查询，禁止重复提交。"],
    ["T-07-CTL-09","用户确认状态","查看用户是否同意增项。","展开确认记录。","后续加载用户确认版本与时间。","仅显示平台记录，不采信口头承诺。","AdditionalWorkRequest","GET /additional-work-requests/{id}/customer-decision","失败保留上次状态。"],
    ["T-07-CTL-10","支付状态","核对增项款是否在平台完成。","点击支付状态。","后续查询 PaymentRecord。","不得要求线下支付。","PaymentRecord","GET /additional-work-requests/{id}/payment","结果未知时保持不可施工。"],
    ["T-07-CTL-11","平台审核状态","查看平台核价与合规审核。","展开审核记录。","后续加载平台决定。","审核通过前不得开工增项。","AdditionalWorkRequest","GET /additional-work-requests/{id}/review","失败保留限制。"],
    ["T-07-CTL-12","撤回申请","在未确认前撤回错误增项。","点击撤回。","后续提交撤回原因。","未支付且未开始施工。","AdditionalWorkRequest","POST /additional-work-requests/{id}:withdraw","失败保持原状态。"],
    ["T-07-CTL-13","原方案/替代方案","在用户拒绝时判断可履约路径。","选择合规方案。","后续记录继续原方案或替代方案。","只有原方案可履约时才能继续。","WorkOrderItemScope","POST /additional-work-requests/{id}/alternatives","失败保持暂停。"],
    ["T-07-CTL-14","平台介入","处理必要增项拒绝、驳回或超时。","点击平台介入。","后续创建 DisputeEscalation。","工单、证据和阻断原因完整。","DisputeEscalation","POST /additional-work-requests/{id}/escalations","失败保留升级草稿。"],
    ["T-07-CTL-15","联系平台支持","咨询价目、确认或超时。","点击平台支持。","后续携带增项编号进入支持。","最小披露现场与金额信息。","SupportEntry","POST /support-conversations","失败展示支持编号。"]
  ]),
  "T-08": controls("T-08", [
    ["T-08-CTL-01","返回施工记录","返回当前工单施工日志。","点击返回。","后续进入 T-06。","完工草稿自动保存。","CompletionSubmission","client route T-06","失败停留完工页。"],
    ["T-08-CTL-02","完工清单","逐项核对本服务单交付范围。","勾选清单。","后续保存完工清单草稿。","所有必填项有结果。","CompletionSubmission","PUT /completion-submissions/{id}/checklist","失败保留本地选择。"],
    ["T-08-CTL-03","完工证据","按空间和订单项上传照片/视频。","拍摄或上传。","后续创建 WorkEvidence。","必拍对象、清晰度、时间与隐私校验。","WorkEvidence","POST /completion-submissions/{id}/evidence","失败保留队列和预览。"],
    ["T-08-CTL-04","缺失项定位","快速定位必拍或清单阻断。","点击缺失项。","后续聚焦对应证据/清单。","缺口与当前草稿版本一致。","CompletionSubmission","GET /completion-submissions/{id}/validation","失败保留缺口摘要。"],
    ["T-08-CTL-05","材料使用记录","记录实际使用和退回材料。","编辑材料清单。","后续形成 MaterialUsageRecord。","数量、批次和订单项一致。","MaterialUsageRecord","PUT /completion-submissions/{id}/materials","失败保留草稿。"],
    ["T-08-CTL-06","现场清理确认","证明包装、垃圾与成品保护已处理。","勾选并补证据。","后续记录清理结论。","必填项和照片完整。","CompletionSubmission","PATCH /completion-submissions/{id}/cleanup","失败保留现场说明。"],
    ["T-08-CTL-07","遗留事项","记录未完成、风险或需用户知晓事项。","填写说明。","后续随提交进入验收任务。","不得隐瞒已知问题。","CompletionSubmission","PATCH /completion-submissions/{id}/remaining-items","失败保留草稿。"],
    ["T-08-CTL-08","用户在场状态","记录用户是否现场。","选择在场/不在场。","后续决定现场确认与通知路径。","不伪造用户确认。","AcceptanceTask","PATCH /completion-submissions/{id}/customer-presence","失败保留实际状态。"],
    ["T-08-CTL-09","用户现场确认","可选记录用户现场核对意见。","请求用户在平台确认。","后续形成可选现场确认记录。","必须由用户身份完成，不由师傅代签。","AcceptanceTask","POST /completion-submissions/{id}/onsite-acknowledgements","用户不在场时跳过并通知。"],
    ["T-08-CTL-10","保存完工草稿","暂存清单、证据和说明。","点击保存草稿。","后续写入版本化 Draft。","工单归属和幂等键校验。","Draft","PUT /completion-submissions/{id}/draft","失败保留本地数据。"],
    ["T-08-CTL-11","提交用户验收","提交本服务单完工结果。","点击提交验收。","后续创建/更新 AcceptanceTask。","清单、证据、范围和遗留说明通过。","CompletionSubmission","POST /completion-submissions/{id}:submit","未知结果先查询，禁止重复提交。"],
    ["T-08-CTL-12","查询提交结果","在处理中确认原请求是否成功。","点击查询结果。","后续按幂等键查询提交状态。","不得重复创建验收任务。","CompletionSubmission","GET /completion-submissions/by-idempotency-key","失败保持处理中并可稍后重试。"],
    ["T-08-CTL-13","退回补充/整改","查看退回原因并进入对应修复。","点击退回项。","后续进入补证据或整改任务。","原因、范围和责任方明确。","RemediationRound","GET /completion-submissions/{id}/return-reason","失败保留退回摘要。"],
    ["T-08-CTL-14","联系平台支持","处理提交、验收或规则疑问。","点击平台支持。","后续携带服务单和提交编号进入支持。","最小披露订单与证据。","SupportEntry","POST /support-conversations","失败展示支持编号。"]
  ])
};

export const tui2ScenarioSeeds = Object.fromEntries(Object.entries(tui2PageDefinitions).map(([pageId, page]) => [pageId,
  Object.fromEntries(page.scenarios.map((scenario) => [scenario.id, { workerId: "WK-CD-0236", workOrderId: "ISO-260801-0418", reviewState: scenario.id }]))
]));

export const tui2Entities = [
  { id: "ISO-260801-0418", type: "InstallationServiceOrder", status: "arrival-pending", mainOrderId: "MO-240731-016", merchantSubOrderId: "MSO-240731-A" },
  { id: "SWO-260801-0721", type: "ServiceWorkOrder", status: "in-progress", source: "service-request" },
  { id: "WOIS-0418-01", type: "WorkOrderItemScope", orderItemId: "OI-KT-001", space: "厨房" },
  { id: "APT-0418-0802", type: "Appointment", startAt: "2026-08-02T09:00:00+08:00", status: "confirmed" },
  { id: "ACI-0418-01", type: "ArrivalCheckIn", status: "not-submitted" },
  { id: "SCC-0418-01", type: "SiteConditionChecklist", status: "draft" },
  { id: "WL-0418-0802", type: "WorkLog", status: "draft" },
  { id: "WE-0418-001", type: "WorkEvidence", stage: "pre-work", status: "visual-only" },
  { id: "AWR-0418-01", type: "AdditionalWorkRequest", status: "customer-pending" },
  { id: "AWI-0418-01", type: "AdditionalWorkItem", name: "柜体背板开孔", quantity: 2 },
  { id: "PPS-CD-202608-V3", type: "PlatformPriceSnapshot", currency: "CNY", configurable: true },
  { id: "CS-0418-01", type: "CompletionSubmission", status: "draft" },
  { id: "MUR-0418-01", type: "MaterialUsageRecord", status: "draft" },
  { id: "WEX-0418-01", type: "WorkOrderException", status: "draft" },
  { id: "CRS-0418-01", type: "CancellationRuleSnapshot", configurable: true },
  { id: "WOE-0418-01", type: "WorkOrderEvent", status: "visual-only" }
];

export const tui2IdMigrations = [];
