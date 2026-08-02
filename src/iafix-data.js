const pendingSideEffects = "页面补齐阶段不执行路由、写入、上传、支付、派单、通知、审计、结算或资金副作用；所有正式动作保持 interaction-pending。";

function page(id, name, module, role, objective, entry, exits, objects, regions, rules, scenarios) {
  return {
    id,
    name,
    prdMapping: "IA-FIX 页面路径完整性治理",
    module,
    role,
    priority: "P0",
    objective,
    entry,
    exits,
    objects,
    regions,
    rules,
    responsive: "375/390/430 手机画布保持单列、44px 触控区和底部安全区；780 采用内容双栏但不改变对象层级；评审壳内不相对浏览器视口固定。",
    scenarios
  };
}

function control(id, pageId, label, purpose, userAction, expectedResult, validation, dataObject, futureInterface, recovery, target = {}) {
  return {
    id,
    pageId,
    label,
    purpose,
    userAction,
    expectedResult,
    validation,
    dataObject,
    futureInterface,
    sideEffects: pendingSideEffects,
    recovery,
    permission: "仅当前对象的授权角色可见；敏感地址、联系方式、账户与定位数据按最小必要范围脱敏。",
    notification: "未来按对象状态通知用户、师傅或运营；本阶段不发送。",
    audit: "未来记录对象 ID、版本、操作者、时间、幂等键与结果；本阶段只保留合同。",
    privacy: "手机号、门牌、收款账户与精确位置默认脱敏；查看原值需目的、权限与审计。",
    crossRoleImpact: "未来只传递同一耐久对象及其不可变快照；本阶段不产生跨端状态变化。",
    currentStatus: "interaction-pending",
    ...target
  };
}

export const iaFixPageDefinitions = {
  "C-08-03": page(
    "C-08-03",
    "量房报告详情",
    "选品与测量",
    "报告所属 SelectionItem 的已登录用户",
    "让用户在进入方案前独立核对平台量房报告、房间与多墙数据、证据、版本和责任快照。",
    "C-08-02 量房预约完成；C-09-01 测量快照入口；C-16-02 订单项测量引用",
    ["C-08-02 量房预约详情", "C-09-01 尺寸与方案确认", "C-14 平台客服会话"],
    ["SelectionItem", "MeasurementTask", "MeasurementOrder", "MeasurementReport", "MeasurementRevision", "MeasurementSnapshot", "House", "Room", "Wall", "Opening", "MeasurementEvidence", "ResponsibilitySnapshot"],
    ["报告状态与版本", "商品与任务上下文", "测量人及时间", "房屋/房间/墙面树", "门窗扣减与净面积", "照片证据", "异常与复核", "责任快照", "方案入口"],
    [
      "报告只属于当前 SelectionItem 对应的 MeasurementTask；同 SKU 再购创建新任务，不能复用本报告形成全屋锁。",
      "同一任务纠错或复测才形成 revisionNo+1；报告发布后生成只读 MeasurementSnapshot。",
      "平台上门量房错误由平台负责；商品质量由平台负责；安装质量由师傅负责。",
      "每个房间可包含多堵墙或待测面，每堵墙独立保存长、高、门窗/洞口扣减、照片与备注。"
    ],
    [
      { id: "published", name: "报告已发布", decision: "核对尺寸与责任后进入方案" },
      { id: "version-updated", name: "报告版本已更新", decision: "查看 R2 与 R3 差异后再使用" },
      { id: "evidence-missing", name: "证据待补齐", decision: "联系平台补充缺失墙面照片" },
      { id: "reviewing", name: "报告复核中", decision: "保留当前版本并等待平台确认" }
    ]
  ),
  "C-16-03": page(
    "C-16-03",
    "物流包裹详情",
    "我的与交易",
    "订单所属用户",
    "按商家子单与包裹持续查看承运节点、订单项、收货快照、异常与安装依赖，不串改其他子单。",
    "C-16-02 订单详情物流卡；C-14 物流消息引用卡片",
    ["C-16-02 订单详情", "C-16-04 安装服务详情", "C-14 平台客服会话", "C-19-01 售后申请"],
    ["MainOrder", "MerchantSubOrder", "OrderItem", "Shipment", "Package", "CarrierEvent", "DeliveryEvidence", "AddressSnapshot", "InstallationDemand"],
    ["包裹状态", "主单/子单归属", "承运信息", "节点时间线", "商品与数量", "收货地址快照", "签收证据", "异常恢复", "安装依赖"],
    [
      "每个 MerchantSubOrder 独立形成 Shipment/Package；某包裹异常不得改写其他商家子单状态。",
      "地址使用下单时 AddressSnapshot，用户之后修改地址不得静默改写历史包裹。",
      "破损、丢失、缺件只记录证据并进入平台处理；本页不承诺退款或赔付金额。",
      "包裹达到可确认配送状态仅满足安装需求闸门之一，不等于已创建安装工单。"
    ],
    [
      { id: "in-transit", name: "运输中", decision: "查看下一物流节点与预计送达" },
      { id: "partial-package", name: "同子单部分包裹到达", decision: "确认未到包裹不阻塞已到商品的独立判断" },
      { id: "delivery-exception", name: "配送异常", decision: "保留证据并联系平台处理" },
      { id: "signed", name: "已签收", decision: "核对签收证据与安装需求状态" },
      { id: "load-failed", name: "承运节点加载失败", decision: "保留本地摘要并重试" }
    ]
  ),
  "C-16-04": page(
    "C-16-04",
    "安装服务详情与施工进度",
    "我的与交易",
    "安装服务所属用户",
    "围绕单个 InstallationDemand/WorkOrder 查看闸门、平台派单、预约、到场、施工、增项、完工与验收下一步。",
    "C-16-02 订单详情安装卡；C-11-03 平台匹配结果；C-14 安装消息引用卡片",
    ["C-16-02 订单详情", "C-14 工单会话", "C-18 验收与评价", "C-19-01 售后申请", "C-12 师傅公开详情"],
    ["InstallationDemand", "DispatchTask", "WorkerAssignment", "InstallationWorkOrder", "Appointment", "WorkSession", "WorkEvidence", "ChangeOrder", "AcceptanceTask", "ResponsibilitySnapshot"],
    ["服务状态与下一步", "订单项/测量快照", "工单创建闸门", "匹配师傅", "预约与到场", "施工时间线", "证据", "增项", "收费与责任", "验收入口"],
    [
      "InstallationDemand 是安装需求壳，不等于可执行工单；满足配置化闸门后才创建 InstallationWorkOrder 并由平台派单。",
      "用户不能直接雇佣师傅；平台按城市、半径、技能、评分、档期、状态和接单上限匹配。",
      "安装费由平台统一定价，师傅不得线下加价；增项与付款必须在平台内完成。",
      "完工提交不等于订单完成；需用户验收或无争议条件下进入30天自动确认流程。"
    ],
    [
      { id: "gate-pending", name: "工单闸门待满足", decision: "补齐送达、预约或快照条件" },
      { id: "matched", name: "已匹配师傅", decision: "查看公开资料并确认预约" },
      { id: "en-route", name: "师傅上门途中", decision: "查看预计到达与联系入口" },
      { id: "in-progress", name: "施工中", decision: "查看日志、证据和增项状态" },
      { id: "completion-pending", name: "完工待验收", decision: "进入 C-18 核对验收清单" },
      { id: "remediation", name: "整改返场", decision: "查看整改范围、轮次与再次验收" }
    ]
  ),
  "T-15-01": page(
    "T-15-01",
    "平台量房任务详情",
    "量房服务",
    "已接受平台量房派单的认证师傅",
    "让量房师傅核对独立 MeasurementOrder 的预约、范围、地址、责任、工具、到场与报告下一步，避免复用安装工单。",
    "T-02 今日量房行程；T-03 接受量房派单；平台量房通知",
    ["T-15-02 现场量房数据与报告提交", "T-09-02 量房会话", "T-02 工作台"],
    ["MeasurementOrder", "MeasurementTask", "SelectionItem", "MeasurementScope", "Appointment", "AddressSnapshot", "WorkerAssignment", "MeasurementResponsibility", "CancellationRuleSnapshot"],
    ["量房单状态", "商品与任务", "用户脱敏", "预约与路线", "房屋/施工范围", "工具清单", "取消失约规则", "责任边界", "下一步"],
    [
      "量房任务绑定单个 SelectionItem/MeasurementTask；不得以房屋已测量阻止其他商品创建任务。",
      "平台量房收费99元，抵扣、有效期与退款按配置版本；师傅只履约，不处理支付。",
      "精确地址与联系方式只在已接受且临近履约时按权限显示；用户端不公开师傅手机号与精确轨迹。",
      "量房结果错误由平台负责；师傅提交原始数据、照片和责任确认供平台审核。"
    ],
    [
      { id: "assigned", name: "已接单待上门", decision: "核对预约、范围与工具" },
      { id: "appointment-changed", name: "用户改约", decision: "确认新时段与档期" },
      { id: "en-route", name: "上门途中", decision: "查看路线与到场要求" },
      { id: "customer-absent", name: "用户失约", decision: "保留到场证据等待平台判定" },
      { id: "cancelled", name: "任务已取消", decision: "查看配置化取消后果并停止履约" },
      { id: "report-returned", name: "报告被退回", decision: "进入报告页补充指定房间与墙面" }
    ]
  ),
  "T-15-02": page(
    "T-15-02",
    "现场量房数据与报告提交",
    "量房服务",
    "当前 MeasurementOrder 的执行师傅",
    "按 House→Room[]→Wall/Surface[] 录入原始测量、扣减、照片、备注和版本，形成可审核的 MeasurementReport 草稿。",
    "T-15-01 到场后开始量房；平台退回报告补充；离线草稿恢复",
    ["T-15-01 平台量房任务详情", "T-02 工作台", "T-09-02 量房会话"],
    ["MeasurementOrder", "MeasurementTask", "MeasurementReportDraft", "MeasurementRevision", "House", "Room", "Wall", "Surface", "Opening", "Deduction", "MeasurementEvidence", "UploadAttempt", "ResponsibilityConfirmation"],
    ["任务与草稿状态", "房间导航", "多墙面列表", "尺寸与扣减字段", "照片证据", "面积汇总", "备注", "版本历史", "责任确认", "提交检查"],
    [
      "一个房屋可有多个房间；每个房间可增删多堵墙或待测面，不得把一个房间简化成一堵墙。",
      "每堵墙独立记录长、高、门窗/洞口扣减、净面积、照片与备注；面积使用最小单位计算并显示到两位小数。",
      "离线或上传失败保留同一 taskId/revisionNo 的草稿与幂等键，不重复创建报告。",
      "仅同一 MeasurementTask 的纠错/复测形成 revisionNo+1；其他选品项必须创建新任务。"
    ],
    [
      { id: "draft", name: "现场草稿", decision: "继续完善当前房间与墙面" },
      { id: "multi-room", name: "多房间多墙面完整", decision: "核对全屋汇总与证据" },
      { id: "missing-required", name: "必填或必拍缺失", decision: "定位缺失项后再提交" },
      { id: "abnormal-value", name: "尺寸异常", decision: "复核单位或记录异常说明" },
      { id: "upload-failed", name: "照片上传失败", decision: "保留本地缩略图并重试" },
      { id: "submitted", name: "已提交待平台审核", decision: "只读查看提交版本" },
      { id: "returned", name: "审核退回补充", decision: "按退回项建立同任务新修订" }
    ]
  ),
  "T-11-01": page(
    "T-11-01",
    "师傅提现申请与记录",
    "我的与经营",
    "已完成平台结算且具备提现权限的师傅",
    "区分平台 SettlementBatch 与师傅 WorkerWithdrawalRequest，让师傅查看可提现余额、账户、申请、处理和失败恢复。",
    "T-11 收入与结算的可提现余额；T-10 我的结算提醒",
    ["T-11 收入与结算", "T-09-02 收入客服会话", "T-10 我的"],
    ["WorkerIncomeLedger", "SettlementBatch", "WorkerWallet", "WorkerWithdrawalRequest", "WithdrawalAccount", "RiskReview", "PayoutAttempt"],
    ["余额分层", "结算批次来源", "提现金额", "脱敏收款账户", "费用与到账时间", "风险/审批", "提现记录", "失败恢复"],
    [
      "SettlementBatch 是平台依据验收、保护期、售后与规则生成的结算对象；WorkerWithdrawalRequest 是师傅对已入钱包可用余额发起的提现对象。",
      "未验收、30天保护期内或售后/争议中的收入保持冻结，不得进入可提现余额。",
      "最低金额、手续费、税费、到账周期与失败策略为版本化演示配置，待业务确认。",
      "收款账户信息默认脱敏；账户修改、查看原值、提现申请与失败重试需权限、审批、幂等和审计。"
    ],
    [
      { id: "eligible", name: "可提现", decision: "核对批次来源与账户后申请" },
      { id: "below-minimum", name: "低于提现门槛", decision: "等待后续结算入账" },
      { id: "processing", name: "提现处理中", decision: "查看通道状态并避免重复申请" },
      { id: "failed", name: "到账失败可重试", decision: "核对失败原因与账户" },
      { id: "account-review", name: "收款账户审核中", decision: "等待平台审核或补充材料" },
      { id: "history", name: "历史记录", decision: "按批次追溯金额与到账结果" }
    ]
  )
};

export const iaFixControlAnnotations = {
  "C-08-03": [
    control("C-08-03-CTL-01", "C-08-03", "返回量房预约", "返回当前 MeasurementOrder 的预约与进度。", "点击返回。", "进入 C-08-02。", "保持 taskId 与 bookingId。", "MeasurementOrder", "GET /measurement-orders/{id}", "失败留在报告并显示预约编号。", { expectedPageId: "C-08-02" }),
    control("C-08-03-CTL-02", "C-08-03", "任务与商品上下文", "核对报告只属于当前选品项。", "点击上下文卡。", "在 C-08-03 同页打开 selection-context 抽屉。", "SelectionItem 与 taskId 必须匹配。", "SelectionItem", "GET /measurement-tasks/{id}/context", "失败保留商品与任务摘要。", { surface: "selection-context" }),
    control("C-08-03-CTL-03", "C-08-03", "切换报告版本", "查看同任务修订版本。", "选择 R2/R3。", "在 C-08-03 同页切换 report-version 对照。", "只允许当前 taskId 的 revision。", "MeasurementRevision", "GET /measurement-reports/{id}/versions", "加载失败保持当前只读版本。", { state: "report-version" }),
    control("C-08-03-CTL-04", "C-08-03", "房间与墙面树", "浏览完整 House/Room/Wall 层级。", "展开房间或墙面。", "在 C-08-03 同页展开 room-wall-tree。", "墙面归属 roomId 且编号唯一。", "Room / Wall", "GET /measurement-reports/{id}/geometry", "失败保留已加载的面积汇总。", { surface: "room-wall-tree" }),
    control("C-08-03-CTL-05", "C-08-03", "门窗扣减明细", "核对开口和净面积。", "展开扣减项。", "在 C-08-03 同页打开 deductions 表。", "扣减项必须绑定 wallId。", "Opening / Deduction", "GET /measurement-reports/{id}/deductions", "失败显示原始墙面面积与待核验标记。", { surface: "deductions" }),
    control("C-08-03-CTL-06", "C-08-03", "照片证据", "按房间和墙面查看证据。", "点击缩略图。", "在 C-08-03 同页打开 evidence-gallery。", "只展示当前报告版本附件。", "MeasurementEvidence", "GET /measurement-reports/{id}/evidence", "破图时显示文件名、拍摄时间和重试。", { surface: "evidence-gallery" }),
    control("C-08-03-CTL-07", "C-08-03", "测量人与资质", "查看平台指派测量人公开摘要。", "点击测量人。", "在 C-08-03 同页打开 surveyor-summary。", "不展示手机号、微信或证件原图。", "WorkerPublicProfile", "GET /workers/{id}/public-summary", "失败保留认证与平台责任说明。", { surface: "surveyor-summary" }),
    control("C-08-03-CTL-08", "C-08-03", "责任快照", "确认报告版本对应的责任边界。", "展开责任。", "在 C-08-03 同页打开 responsibility-snapshot。", "平台量房来源不可被改为用户自测。", "ResponsibilitySnapshot", "GET /measurement-reports/{id}/responsibility", "失败保留不可变摘要并联系客服。", { surface: "responsibility-snapshot" }),
    control("C-08-03-CTL-09", "C-08-03", "查看版本差异", "比较 revision 的尺寸、照片与原因。", "点击版本差异。", "在 C-08-03 同页打开 revision-compare。", "版本必须属于同一 taskId。", "MeasurementRevision", "GET /measurement-reports/{id}/diff", "失败保留两个版本号与更新时间。", { surface: "revision-compare" }),
    control("C-08-03-CTL-10", "C-08-03", "报告问题联系平台", "对缺证据或异常提出问题。", "点击联系平台。", "进入 C-14，并携带 MeasurementReport 引用。", "只携带脱敏报告摘要。", "MessageReference", "POST /conversation-intents", "失败显示报告号供客服检索。", { expectedPageId: "C-14" }),
    control("C-08-03-CTL-11", "C-08-03", "返回方案确认", "使用当前已发布快照进入方案。", "点击进入方案。", "进入 C-09-01，并携带 MeasurementSnapshot MS-HOME-006-R3。", "报告已发布且无阻断项。", "MeasurementSnapshot", "GET /solution-proposals?measurementSnapshotId={id}", "未就绪时停留并显示等待方。", { expectedPageId: "C-09-01" }),
    control("C-08-03-CTL-12", "C-08-03", "下载报告说明", "预览未来可下载内容与隐私范围。", "点击下载。", "在 C-08-03 同页打开 export-preview。", "敏感门牌与联系人默认隐藏。", "MeasurementReport", "POST /measurement-reports/{id}/export-preview", "失败保留在线查看。", { surface: "export-preview" })
  ],
  "C-16-03": [
    control("C-16-03-CTL-01", "C-16-03", "返回订单详情", "返回主订单聚合视图。", "点击返回。", "进入 C-16-02。", "保留主单和子单上下文。", "MainOrder", "GET /orders/{id}", "失败留在包裹详情。", { expectedPageId: "C-16-02" }),
    control("C-16-03-CTL-02", "C-16-03", "切换包裹", "查看同一子单的其他包裹。", "选择包裹。", "在 C-16-03 同页切换 package-context。", "不得切换到无权限子单。", "Package", "GET /shipments/{id}/packages", "失败保持当前包裹。", { state: "package-context" }),
    control("C-16-03-CTL-03", "C-16-03", "物流节点时间线", "查看承运节点、时间与城市。", "展开节点。", "在 C-16-03 同页展开 carrier-timeline。", "节点顺序与承运事件版本一致。", "CarrierEvent", "GET /packages/{id}/events", "失败显示上次同步时间并重试。", { surface: "carrier-timeline" }),
    control("C-16-03-CTL-04", "C-16-03", "包裹商品清单", "核对包裹绑定的订单项和数量。", "展开清单。", "在 C-16-03 同页打开 package-items。", "订单项属于当前 MerchantSubOrder。", "OrderItem", "GET /packages/{id}/items", "失败保留商品缩略图与件数。", { surface: "package-items" }),
    control("C-16-03-CTL-05", "C-16-03", "收货地址快照", "查看下单时的脱敏地址。", "点击地址。", "在 C-16-03 同页打开 address-snapshot。", "禁止静默使用用户后来修改的地址。", "AddressSnapshot", "GET /packages/{id}/address-snapshot", "失败显示片区与客服入口。", { surface: "address-snapshot" }),
    control("C-16-03-CTL-06", "C-16-03", "签收证据", "核对签收照片、时间和签收人。", "点击证据。", "在 C-16-03 同页打开 delivery-evidence。", "敏感签名和门牌脱敏。", "DeliveryEvidence", "GET /packages/{id}/delivery-evidence", "破图时显示证据元数据。", { surface: "delivery-evidence" }),
    control("C-16-03-CTL-07", "C-16-03", "报告配送异常", "对破损、丢失或地址问题发起平台处理入口。", "点击报告异常。", "进入 C-19-01，并携带 Package PKG-CD-260802-01。", "异常类型与证据必选；不承诺退款。", "AfterSalesCase", "POST /after-sales/drafts", "失败保留证据草稿。", { expectedPageId: "C-19-01" }),
    control("C-16-03-CTL-08", "C-16-03", "联系平台客服", "带包裹上下文咨询。", "点击客服。", "进入 C-14，并携带 Package MessageReference。", "只传脱敏地址和包裹号。", "MessageReference", "POST /conversation-intents", "失败显示包裹号。", { expectedPageId: "C-14" }),
    control("C-16-03-CTL-09", "C-16-03", "查看安装依赖", "查看签收对安装闸门的影响。", "点击安装依赖。", "进入 C-16-04，并携带 InstallationDemand ID-CD-260802-09。", "需求已存在；包裹签收不等于工单已创建。", "InstallationDemand", "GET /installation-demands/{id}", "闸门未满足时展示阻断项。", { expectedPageId: "C-16-04" }),
    control("C-16-03-CTL-10", "C-16-03", "重新加载物流", "恢复承运数据失败。", "点击重试。", "在 C-16-03 同页刷新 carrier-timeline 状态。", "复用包裹号和游标。", "CarrierEvent", "GET /packages/{id}/events", "再次失败保留上次摘要。", { state: "carrier-timeline-reload" })
  ],
  "C-16-04": [
    control("C-16-04-CTL-01", "C-16-04", "返回订单详情", "返回主订单详情。", "点击返回。", "进入 C-16-02。", "保留安装需求和子单引用。", "MainOrder", "GET /orders/{id}", "失败留在服务详情。", { expectedPageId: "C-16-02" }),
    control("C-16-04-CTL-02", "C-16-04", "查看订单项与测量快照", "核对安装范围与尺寸来源。", "点击快照。", "进入 C-08-03，并携带 MeasurementSnapshot。", "订单项必须绑定对应快照。", "MeasurementSnapshot", "GET /measurement-reports/{id}", "失败保留版本号与责任来源。", { expectedPageId: "C-08-03" }),
    control("C-16-04-CTL-03", "C-16-04", "工单创建闸门", "查看需求何时可转为工单。", "展开阻断项。", "在 C-16-04 同页打开 workorder-gate。", "配送、预约、地址、技能与价目快照按版本校验。", "InstallationDemand", "GET /installation-demands/{id}/gate", "失败保留当前阻断摘要。", { surface: "workorder-gate" }),
    control("C-16-04-CTL-04", "C-16-04", "师傅公开资料", "查看匹配师傅公开信息。", "点击师傅卡。", "进入 C-12。", "不得展示手机号、微信、证件或精确轨迹。", "WorkerPublicProfile", "GET /workers/{id}/public-profile", "失败保留姓名、评分和认证摘要。", { expectedPageId: "C-12" }),
    control("C-16-04-CTL-05", "C-16-04", "预约时间", "查看或进入预约确认面。", "点击预约。", "在 C-16-04 同页打开 appointment-sheet。", "工单已创建且时段仍可用。", "Appointment", "GET /work-orders/{id}/appointment", "冲突时保留原时段并显示替代。", { surface: "appointment-sheet" }),
    control("C-16-04-CTL-06", "C-16-04", "施工时间线", "查看到场、开工、日志和完工节点。", "展开时间线。", "在 C-16-04 同页打开 work-timeline。", "事件只属于当前 WorkOrder。", "WorkSession", "GET /work-orders/{id}/timeline", "失败显示上次同步与客服入口。", { surface: "work-timeline" }),
    control("C-16-04-CTL-07", "C-16-04", "现场证据", "查看前中后照片与备注。", "点击证据。", "在 C-16-04 同页打开 work-evidence。", "证据绑定工单、阶段、上传者与时间。", "WorkEvidence", "GET /work-orders/{id}/evidence", "破图时显示元数据。", { surface: "work-evidence" }),
    control("C-16-04-CTL-08", "C-16-04", "增项进度", "核对必要性、平台价目、用户确认和支付。", "点击增项。", "在 C-16-04 同页打开 change-order-summary。", "禁止线下报价和收款。", "ChangeOrder", "GET /work-orders/{id}/change-orders", "拒绝必要增项时显示暂停与平台复核。", { surface: "change-order-summary" }),
    control("C-16-04-CTL-09", "C-16-04", "联系师傅", "进入当前工单会话。", "点击联系。", "进入 C-14，并携带 WorkOrder MessageReference。", "已匹配且会话可见。", "MessageReference", "POST /conversation-intents", "失败显示工单号供客服检索。", { expectedPageId: "C-14" }),
    control("C-16-04-CTL-10", "C-16-04", "线下收费投诉", "对线下加价保留证据并进入投诉。", "点击投诉。", "进入 C-19-01，并预选增项/线下收费。", "需选择工单与证据，不自动执法。", "AfterSalesCase", "POST /after-sales/drafts", "失败保留聊天与支付凭证引用。", { expectedPageId: "C-19-01" }),
    control("C-16-04-CTL-11", "C-16-04", "进入验收", "对完工提交创建验收入口。", "点击验收。", "进入 C-18，并携带 AcceptanceTask ACPT-CD-260802-18。", "完工证据完整且未有阻断争议。", "AcceptanceTask", "GET /acceptance-tasks/{id}", "未满足时显示缺失证据与等待方。", { expectedPageId: "C-18" }),
    control("C-16-04-CTL-12", "C-16-04", "查看整改轮次", "查看售后形成的返场整改。", "点击整改。", "进入 C-19-02，并携带 RemediationRound RR-CD-260802-02。", "整改必须关联 AfterSalesCase。", "RemediationRound", "GET /after-sales/{id}", "失败保留整改编号和截止时间。", { expectedPageId: "C-19-02" })
  ],
  "T-15-01": [
    control("T-15-01-CTL-01", "T-15-01", "返回工作台", "返回今日任务。", "点击返回。", "进入 T-02。", "保留量房任务提醒。", "MeasurementOrder", "GET /worker/dashboard", "失败留在任务详情。", { expectedPageId: "T-02" }),
    control("T-15-01-CTL-02", "T-15-01", "商品与任务上下文", "核对 SelectionItem 与 taskId。", "展开上下文。", "在 T-15-01 同页打开 measurement-context。", "不得替换为房屋全局状态。", "SelectionItem / MeasurementTask", "GET /worker/measurement-orders/{id}/context", "失败保留任务号与商品摘要。", { surface: "measurement-context" }),
    control("T-15-01-CTL-03", "T-15-01", "预约与改约", "查看时段和改约记录。", "点击预约。", "在 T-15-01 同页打开 appointment-sheet。", "任务有效且时段属于当前预约。", "Appointment", "GET /measurement-orders/{id}/appointment", "冲突时保留原预约。", { surface: "appointment-sheet" }),
    control("T-15-01-CTL-04", "T-15-01", "地址与路线", "按履约节点查看必要地址。", "点击路线。", "在 T-15-01 同页打开 route-preview。", "仅已接单且临近上门展示必要门牌。", "AddressSnapshot", "POST /measurement-orders/{id}/route-preview", "定位关闭时显示片区和人工导航。", { surface: "route-preview" }),
    control("T-15-01-CTL-05", "T-15-01", "房屋与测量范围", "核对整装、局改或散件模板范围。", "展开范围。", "在 T-15-01 同页打开 measurement-scope。", "范围必须来自当前 taskId。", "MeasurementScope", "GET /measurement-orders/{id}/scope", "缺失时请求平台补充，不擅自扩大。", { surface: "measurement-scope" }),
    control("T-15-01-CTL-06", "T-15-01", "工具与必拍清单", "准备现场工具和证据要求。", "展开清单。", "在 T-15-01 同页打开 tool-evidence-checklist。", "必拍项按房间/墙面动态生成。", "MeasurementTemplate", "GET /measurement-orders/{id}/checklist", "加载失败使用已冻结模板版本。", { surface: "tool-evidence-checklist" }),
    control("T-15-01-CTL-07", "T-15-01", "取消与失约规则", "查看当前节点的配置化后果。", "点击规则。", "在 T-15-01 同页打开 cancellation-rule-snapshot。", "不承诺补偿金额。", "CancellationRuleSnapshot", "GET /measurement-orders/{id}/cancellation-rule", "失败显示规则版本号并联系平台。", { surface: "cancellation-rule-snapshot" }),
    control("T-15-01-CTL-08", "T-15-01", "联系用户", "进入量房业务会话。", "点击联系。", "进入 T-09-02，并携带 MeasurementOrder 引用。", "仅任务相关会话可见。", "MessageReference", "POST /worker/conversation-intents", "失败显示任务号与平台客服。", { expectedPageId: "T-09-02" }),
    control("T-15-01-CTL-09", "T-15-01", "到场状态", "查看签到与人工核验语义。", "点击到场。", "在 T-15-01 同页打开 arrival-checkin-sheet。", "定位按需授权；异常不可伪造到场。", "ArrivalCheckIn", "POST /measurement-orders/{id}/checkin-preview", "拒绝定位可提交人工核验材料。", { surface: "arrival-checkin-sheet" }),
    control("T-15-01-CTL-10", "T-15-01", "开始现场量房", "进入独立测量数据任务。", "点击开始。", "进入 T-15-02，并携带 MT-HOME-006 / revision R3。", "已到场或具备平台允许的人工核验状态。", "MeasurementReportDraft", "GET /worker/measurement-reports/draft?taskId={id}", "失败保留任务详情并允许恢复草稿。", { expectedPageId: "T-15-02" }),
    control("T-15-01-CTL-11", "T-15-01", "查看退回原因", "查看平台要求补充的具体对象。", "点击退回原因。", "在 T-15-01 同页打开 report-return-reasons。", "原因必须定位 roomId/wallId/fieldId。", "MeasurementReview", "GET /measurement-reports/{id}/review", "失败保留退回摘要。", { surface: "report-return-reasons" }),
    control("T-15-01-CTL-12", "T-15-01", "平台支持", "处理价格、范围或取消争议。", "点击平台支持。", "进入 T-09-02 平台客服会话。", "携带脱敏任务号和问题类型。", "SupportTicket", "POST /worker/support-intents", "失败显示量房单号。", { expectedPageId: "T-09-02" })
  ],
  "T-15-02": [
    control("T-15-02-CTL-01", "T-15-02", "返回量房任务", "返回任务详情而不丢草稿。", "点击返回。", "进入 T-15-01。", "未保存草稿需提示保留。", "MeasurementReportDraft", "GET /worker/measurement-orders/{id}", "失败留在数据页。", { expectedPageId: "T-15-01" }),
    control("T-15-02-CTL-02", "T-15-02", "任务与版本", "核对 taskId 和 revisionNo。", "点击版本。", "在 T-15-02 同页打开 revision-history。", "只展示同任务修订。", "MeasurementRevision", "GET /measurement-tasks/{id}/revisions", "失败保留当前草稿。", { surface: "revision-history" }),
    control("T-15-02-CTL-03", "T-15-02", "切换房间", "切换当前录入房间。", "点击房间标签。", "在 T-15-02 同页切换 room-editor。", "切换前保存当前房间草稿。", "Room", "PATCH /measurement-report-drafts/{id}/rooms", "失败保持当前房间。", { state: "room-editor" }),
    control("T-15-02-CTL-04", "T-15-02", "新增房间", "给当前房屋新增房间。", "点击新增房间。", "在 T-15-02 同页打开 room-form。", "房间名唯一且不形成全局测量锁。", "Room", "POST /measurement-report-drafts/{id}/rooms", "失败保留未提交房间。", { surface: "room-form" }),
    control("T-15-02-CTL-05", "T-15-02", "新增墙面", "在当前房间添加多堵墙或待测面。", "点击新增墙面。", "在 T-15-02 同页打开 wall-form。", "wallId 唯一并绑定当前 roomId。", "Wall", "POST /measurement-report-drafts/{id}/walls", "失败保留已填长高。", { surface: "wall-form" }),
    control("T-15-02-CTL-06", "T-15-02", "删除墙面", "移除误建墙面。", "点击删除。", "在 T-15-02 同页打开 wall-delete-confirm。", "已有证据或被引用时需二次确认。", "Wall", "DELETE /measurement-report-drafts/{id}/walls/{wallId}", "失败恢复墙面与附件。", { surface: "wall-delete-confirm" }),
    control("T-15-02-CTL-07", "T-15-02", "墙面尺寸字段", "录入长、高和单位。", "编辑字段。", "在 T-15-02 同页更新 wall-dimensions 草稿。", "必填、正数、单位与异常阈值校验。", "Wall", "PATCH /measurement-report-drafts/{id}/walls/{wallId}", "失败保留本地值与错误提示。", { state: "wall-dimensions" }),
    control("T-15-02-CTL-08", "T-15-02", "门窗与洞口扣减", "为墙面添加开口和扣减。", "点击添加扣减。", "在 T-15-02 同页打开 opening-deduction-form。", "扣减不超过墙面原始面积。", "Opening / Deduction", "POST /measurement-report-drafts/{id}/deductions", "失败保留尺寸与归属。", { surface: "opening-deduction-form" }),
    control("T-15-02-CTL-09", "T-15-02", "墙面照片", "上传当前墙面全景、细节和尺读。", "点击照片位。", "在 T-15-02 同页打开 evidence-uploader。", "附件绑定 roomId/wallId、阶段、时间与上传者。", "MeasurementEvidence", "POST /uploads/measurement-evidence", "失败保留本地缩略图与重试队列。", { surface: "evidence-uploader" }),
    control("T-15-02-CTL-10", "T-15-02", "房间与全屋汇总", "查看原始/扣减/净面积。", "展开汇总。", "在 T-15-02 同页打开 area-summary。", "使用最小单位计算并显示到两位小数。", "MeasurementReportDraft", "GET /measurement-report-drafts/{id}/summary", "失败显示待计算并保留原始值。", { surface: "area-summary" }),
    control("T-15-02-CTL-11", "T-15-02", "现场备注", "记录非标角、障碍物与施工风险。", "编辑备注。", "在 T-15-02 同页更新 field-notes 草稿。", "禁止写入无关敏感信息。", "MeasurementNote", "PATCH /measurement-report-drafts/{id}/notes", "失败保留文本草稿。", { state: "field-notes" }),
    control("T-15-02-CTL-12", "T-15-02", "保存草稿", "保存当前任务的同一报告草稿。", "点击保存。", "在 T-15-02 同页更新 draft-saved 状态。", "使用 taskId+revisionNo 幂等键。", "MeasurementReportDraft", "PUT /measurement-report-drafts/{id}", "失败保留离线草稿。", { state: "draft-saved" }),
    control("T-15-02-CTL-13", "T-15-02", "责任确认", "确认原始数据真实且理解平台责任。", "勾选确认。", "在 T-15-02 同页更新 responsibility-confirmation。", "提交前必选；不得改变责任来源快照。", "ResponsibilityConfirmation", "PATCH /measurement-report-drafts/{id}/responsibility", "失败保留选择并重试。", { state: "responsibility-confirmation" }),
    control("T-15-02-CTL-14", "T-15-02", "提交平台审核", "提交完整报告版本。", "点击提交。", "进入 T-15-01，并以 report-submitted 场景回看当前任务。", "房间、墙面、必填、必拍、异常说明与责任确认完整。", "MeasurementReport", "POST /measurement-reports", "失败保留草稿与幂等提交结果查询。", { expectedPageId: "T-15-01", expectedState: "report-submitted" })
  ],
  "T-11-01": [
    control("T-11-01-CTL-01", "T-11-01", "返回收入与结算", "返回收入账本和批次。", "点击返回。", "进入 T-11。", "保留当前结算周期。", "SettlementBatch", "GET /worker/income", "失败留在提现页。", { expectedPageId: "T-11" }),
    control("T-11-01-CTL-02", "T-11-01", "可提现余额", "查看由已完成结算批次进入钱包的金额。", "点击余额。", "在 T-11-01 同页打开 available-ledger。", "仅可用余额，不含冻结和待结算。", "WorkerWallet", "GET /worker/wallet/available", "失败隐藏敏感金额并重试。", { surface: "available-ledger" }),
    control("T-11-01-CTL-03", "T-11-01", "结算批次来源", "追溯余额来自哪些 SettlementBatch。", "展开来源。", "在 T-11-01 同页打开 settlement-sources。", "批次必须已入钱包且无冲正。", "SettlementBatch", "GET /worker/wallet/settlement-sources", "失败保留批次号。", { surface: "settlement-sources" }),
    control("T-11-01-CTL-04", "T-11-01", "提现金额", "输入本次申请金额。", "编辑金额。", "在 T-11-01 同页更新 withdrawal-amount 草稿。", "不超过可用余额且满足配置门槛。", "WorkerWithdrawalRequest", "PATCH /worker/withdrawal-drafts/{id}", "失败保留输入。", { state: "withdrawal-amount" }),
    control("T-11-01-CTL-05", "T-11-01", "收款账户", "选择脱敏微信或银行卡账户。", "点击账户。", "在 T-11-01 同页打开 payout-account-sheet。", "账户已审核且实名一致。", "WithdrawalAccount", "GET /worker/withdrawal-accounts", "异常时进入平台审核，不允许直接提现。", { surface: "payout-account-sheet" }),
    control("T-11-01-CTL-06", "T-11-01", "费用税费与到账说明", "查看版本化费用口径。", "展开说明。", "在 T-11-01 同页打开 withdrawal-rule-snapshot。", "规则版本、适用范围和生效时间可追溯。", "WithdrawalRuleSnapshot", "GET /worker/withdrawal-rules/current", "失败显示版本号并禁止承诺到账。", { surface: "withdrawal-rule-snapshot" }),
    control("T-11-01-CTL-07", "T-11-01", "提交提现申请", "创建 WorkerWithdrawalRequest。", "点击提交。", "在 T-11-01 同页进入 withdrawal-confirmation 确认面。", "余额、账户、规则、风控和幂等校验通过。", "WorkerWithdrawalRequest", "POST /worker/withdrawals", "未知结果先查询，禁止重复申请。", { surface: "withdrawal-confirmation" }),
    control("T-11-01-CTL-08", "T-11-01", "提现记录", "查看处理中、成功、失败与退回。", "点击记录。", "在 T-11-01 同页打开 withdrawal-history。", "只能访问本人记录。", "WorkerWithdrawalRequest", "GET /worker/withdrawals", "失败保留本地摘要。", { surface: "withdrawal-history" }),
    control("T-11-01-CTL-09", "T-11-01", "到账失败重试", "在核对账户后重试失败申请。", "点击重试。", "在 T-11-01 同页打开 payout-retry-confirm。", "原请求可重试且通道结果明确失败。", "PayoutAttempt", "POST /worker/withdrawals/{id}/retry", "未知结果先重查。", { surface: "payout-retry-confirm" }),
    control("T-11-01-CTL-10", "T-11-01", "账户审核", "处理收款账户异常。", "点击账户审核。", "在 T-11-01 同页打开 account-review-sheet。", "敏感材料按需上传并脱敏。", "RiskReview", "POST /worker/withdrawal-accounts/review-drafts", "失败保留材料草稿。", { surface: "account-review-sheet" }),
    control("T-11-01-CTL-11", "T-11-01", "联系收入客服", "带提现或批次上下文咨询。", "点击客服。", "进入 T-09-02，并携带 WorkerWithdrawalRequest 引用。", "不在会话正文暴露完整账户。", "MessageReference", "POST /worker/conversation-intents", "失败显示请求号。", { expectedPageId: "T-09-02" })
  ]
};

export const iaFixScenarioSeeds = Object.fromEntries(
  Object.entries(iaFixPageDefinitions).map(([pageId, definition]) => [
    pageId,
    Object.fromEntries(definition.scenarios.map((scenario) => [scenario.id, { entityId: `${pageId}-DEMO-01`, state: scenario.id }]))
  ])
);

export const iaFixEntities = [
  { id: "MR-CD-260802-R3", type: "MeasurementReport", taskId: "MT-HOME-006", revisionNo: 3, status: "published" },
  { id: "PKG-CD-260802-01", type: "Package", merchantSubOrderId: "MSO-240731-016-A", status: "in-transit" },
  { id: "IWO-CD-260802-09", type: "InstallationWorkOrder", installationDemandId: "ID-CD-260802-09", status: "appointment-confirmed" },
  { id: "MO-CD-260802-09", type: "MeasurementOrder", taskId: "MT-HOME-006", status: "assigned" },
  { id: "MRD-CD-260802-R3", type: "MeasurementReportDraft", taskId: "MT-HOME-006", revisionNo: 3, status: "draft" },
  { id: "WWR-CD-260802-02", type: "WorkerWithdrawalRequest", settlementBatchIds: ["SB-CD-260731-08"], status: "draft" }
];

export const iaFixIdMigrations = [
  { legacyId: "T-11#提现详情", aliasTarget: "T-11-01", reason: "从收入与结算中拆出 WorkerWithdrawalRequest 耐久任务页；T-11 继续承载 SettlementBatch 与账本。" }
];

export const iaFixHandoffs = [
  {
    id: "HO-MEASUREMENT-LIFECYCLE",
    objects: ["SelectionItem", "MeasurementTask", "MeasurementReport"],
    source: [{ pageId: "C-04", controlId: "C-04-CTL-09" }, { pageId: "C-08-01", controlId: "C-08-01-CTL-08" }],
    receiveQueue: [{ pageId: "A-05-09", role: "admin" }, { pageId: "T-03", role: "worker" }],
    detailProcessing: [{ pageId: "T-15-01" }, { pageId: "T-15-02" }, { pageId: "A-05-10" }, { pageId: "A-05-11" }],
    resultReview: [{ pageId: "C-08-03" }, { pageId: "C-09-01" }],
    failureOwner: [{ pageId: "A-05-10", states: ["cancelled", "no-show"] }, { pageId: "A-05-11", states: ["returned", "version-conflict"] }]
  },
  {
    id: "HO-ORDER-PAYMENT",
    objects: ["MainOrder", "MerchantSubOrder", "StagePayment"],
    source: [{ pageId: "C-09-03", controlId: "C-09-03-CTL-10" }],
    receiveQueue: [{ pageId: "A-06-01", role: "admin" }, { pageId: "A-08-01", role: "admin" }],
    detailProcessing: [{ pageId: "A-06-02" }, { pageId: "A-06-03" }, { pageId: "A-06-04" }, { pageId: "A-08-10" }],
    resultReview: [{ pageId: "C-16-02" }, { pageId: "C-10-02" }, { pageId: "C-17" }],
    failureOwner: [{ pageId: "A-08-03", states: ["unknown", "amount-mismatch"] }, { pageId: "A-08-05", states: ["refund-failed"] }]
  },
  {
    id: "HO-INSTALLATION-ACCEPTANCE",
    objects: ["InstallationDemand", "DispatchTask", "WorkOrder", "Acceptance"],
    source: [{ pageId: "A-06-13", controlId: "A-06-13-CTL-22" }, { pageId: "C-16-04", controlId: "C-16-04-CTL-05" }],
    receiveQueue: [{ pageId: "A-07-01", role: "admin" }, { pageId: "T-03", role: "worker" }],
    detailProcessing: [{ pageId: "A-07-04" }, { pageId: "T-05" }, { pageId: "T-06" }, { pageId: "T-08" }],
    resultReview: [{ pageId: "C-16-04" }, { pageId: "C-18" }, { pageId: "A-06-18" }],
    failureOwner: [{ pageId: "A-07-05", states: ["rejected", "timeout", "redispatch"] }, { pageId: "A-06-17", states: ["change-order-rejected"] }]
  },
  {
    id: "HO-AFTERSALES-REMEDIATION",
    objects: ["AfterSalesCase", "RemediationRound"],
    source: [{ pageId: "C-19-01", controlId: "C-19-01-CTL-13" }],
    receiveQueue: [{ pageId: "A-10-02", role: "admin" }, { pageId: "T-02", role: "worker" }],
    detailProcessing: [{ pageId: "A-10-10" }, { pageId: "A-10-12" }, { pageId: "T-05", expectedState: "remediation" }],
    resultReview: [{ pageId: "C-19-02" }, { pageId: "C-18" }, { pageId: "A-10-17" }],
    failureOwner: [{ pageId: "A-10-13", states: ["dispute-escalated"] }, { pageId: "A-10-16", states: ["high-risk"] }]
  },
  {
    id: "HO-REFERRAL-COMMISSION-WITHDRAWAL",
    objects: ["ReferralBinding", "Attribution", "Commission", "Withdrawal"],
    source: [{ pageId: "C-20-02", controlId: "C-20-02-CTL-08" }, { pageId: "C-20-05", controlId: "C-20-05-CTL-10" }],
    receiveQueue: [{ pageId: "A-09-03", role: "admin" }, { pageId: "A-09-06", role: "admin" }],
    detailProcessing: [{ pageId: "A-09-11" }, { pageId: "A-09-12" }, { pageId: "A-09-14" }],
    resultReview: [{ pageId: "C-20-04" }, { pageId: "C-20-05" }],
    failureOwner: [{ pageId: "A-09-07", states: ["clawback-shortfall"] }, { pageId: "A-09-08", states: ["self-purchase-risk"] }]
  }
];

const explicitTargets = {
  "C-04-CTL-01": { expectedPageIdBySource: { case: "C-03", search: "C-02", home: "C-01", favorite: "C-05" }, defaultPageId: "C-01" },
  "C-04-CTL-02": { expectedPageId: "C-05" },
  "C-04-CTL-07": { expectedPageId: "C-07-01" },
  "C-04-CTL-08": { expectedPageId: "C-08-01" },
  "C-04-CTL-09": { expectedPageId: "C-06" },
  "C-06-CTL-04": { expectedPageId: "C-04" },
  "C-06-CTL-05": { expectedPageId: "C-07-01" },
  "C-06-CTL-08": { expectedPageId: "C-09-01", expectedState: "eligible-selection-items" },
  "C-08-02-CTL-08": { expectedPageId: "C-08-03" },
  "C-09-03-CTL-10": { expectedPageId: "C-16-02" },
  "C-11-03-CTL-05": { expectedPageIdByObjectType: { WorkerPublicProfile: "C-12", InstallationWorkOrder: "C-16-04" } },
  "C-11-03-CTL-07": { expectedPageId: "C-14" },
  "C-11-03-CTL-09": { expectedPageId: "C-14", expectedReferenceType: "ServiceRequest" },
  "C-14-CTL-01": { expectedPageId: "C-13" },
  "C-14-CTL-03": { expectedPageIdByReferenceType: { ServiceRequest: "C-11-03", MainOrder: "C-16-02", Package: "C-16-03", InstallationWorkOrder: "C-16-04", MeasurementReport: "C-08-03" } },
  "C-14-CTL-05": { expectedPageIdByReferenceType: { ServiceRequest: "C-11-03", MainOrder: "C-16-02", Package: "C-16-03", InstallationWorkOrder: "C-16-04", MeasurementReport: "C-08-03" } },
  "C-15-CTL-01": { expectedPageId: "C-21-04" },
  "C-15-CTL-02": { expectedPageId: "C-21-01" },
  "C-15-CTL-07": { expectedPageIdByTaskType: { self: "C-07-03", platform: "C-08-02", report: "C-08-03" } },
  "C-15-CTL-09": { expectedPageId: "C-20-01" },
  "C-15-CTL-11": { surface: "account-assets-group" },
  "C-15-CTL-13": { expectedPageId: "C-21-01" },
  "C-15-CTL-14": { expectedPageId: "C-21-02" },
  "C-15-CTL-15": { expectedPageId: "C-21-03" },
  "C-15-CTL-16": { expectedPageId: "C-21-04" },
  "C-16-02-CTL-03": { expectedPageId: "C-08-03" },
  "C-16-02-CTL-04": { expectedPageIdByPaymentState: { pending: "C-10-01", completed: "C-10-02" } },
  "C-16-02-CTL-08": { surface: "invoice-drawer" },
  "C-16-02-CTL-13": { expectedPageId: "C-16-03" },
  "C-16-02-CTL-14": { expectedPageId: "C-16-04" },
  "C-16-02-CTL-15": { expectedPageIdByState: { acceptance: "C-18", remediation: "C-19-02", afterSale: "C-19-02" } },
  "T-02-CTL-05": { expectedPageId: "T-15-01" },
  "T-02-CTL-07": { expectedPageId: "T-05", expectedState: "remediation" },
  "T-03-CTL-16": { expectedPageIdByDispatchType: { installation: "T-05", measurement: "T-15-01" }, defaultPageId: "T-05" },
  "T-08-CTL-13": { expectedPageId: "T-05", expectedState: "remediation" },
  "T-11-CTL-03": { expectedPageId: "T-11-01" },
  "T-11-CTL-11": { expectedPageId: "T-11-01", expectedSurface: "payout-account-sheet" },
  "T-11-CTL-14": { expectedPageId: "T-11-01" },
  "T-11-CTL-15": { expectedPageId: "T-11-01", expectedState: "failed" },
  "T-14-CTL-05": { expectedPageId: "T-05" },
  "T-14-CTL-16": { expectedPageId: "T-05", expectedState: "remediation" },
  "A-02-03-CTL-07": { expectedPageId: "C-21-02" },
  "A-02-03-CTL-09": { expectedPageId: "C-21-03" },
  "A-02-05-CTL-15": { expectedPageId: "A-01-05" },
  "A-05-13-CTL-21": { expectedPageId: "A-05-05" },
  "A-06-02-CTL-24": { expectedPageId: "A-06-09" },
  "A-10-11-CTL-16": { expectedPageId: "A-10-07" },
  "A-12-07-CTL-16": { expectedPageId: "A-07-01" }
};

const aliasTargets = { "C-07": "C-07-01", "C-08": "C-08-01", "C-09": "C-09-01", "C-10": "C-10-01", "C-11": "C-11-01", "C-16": "C-16-01", "C-19": "C-19-01", "C-20": "C-20-01", "C-21": "C-21-01", "T-01": "T-01-01", "T-09": "T-09-01", "A-10-04": "A-08-05" };

function pageTargetFromLabel(label, pageId) {
  const isAdmin = pageId.startsWith("A-");
  const isWorker = pageId.startsWith("T-");
  if (/返回主订单列表/.test(label)) return "A-06-01";
  if (/返回订单详情/.test(label)) return isAdmin ? "A-06-02" : "C-16-02";
  if (/返回售后详情/.test(label)) return isAdmin ? "A-10-10" : "C-19-02";
  if (/返回会话列表|返回消息中心/.test(label)) return isAdmin ? "A-10-01" : isWorker ? "T-09-01" : "C-13";
  if (/返回工单详情/.test(label)) return isAdmin ? "A-06-14" : "T-05";
  if (/工作台导航/.test(label)) return isAdmin ? "A-01-01" : "T-02";
  if (/订单导航/.test(label)) return isWorker ? "T-04" : "C-16-01";
  if (/消息导航/.test(label)) return isWorker ? "T-09-01" : "C-13";
  if (/我的导航/.test(label)) return isWorker ? "T-10" : "C-15";
  if (/进入再次验收/.test(label)) return isAdmin ? "A-10-17" : "C-18";
  if (/查看.*微信支付单|查看.*支付单/.test(label)) return isAdmin ? "A-08-10" : "C-10-01";
  if (/查看.*退款/.test(label)) return isAdmin ? "A-08-05" : "C-19-02";
  if (/查看.*物流|查看物流包裹/.test(label)) return isAdmin ? "A-06-11" : "C-16-03";
  if (/查看.*安装工单|查看安装摘要/.test(label)) return isAdmin ? "A-06-14" : "C-16-04";
  if (/查看.*测量报告|查看测量任务报告/.test(label)) return isAdmin ? "A-05-11" : isWorker ? "T-15-01" : "C-08-03";
  if (/查看.*方案版本/.test(label)) return isAdmin ? "A-05-12" : "C-09-01";
  if (/查看.*报价版本/.test(label)) return isAdmin ? "A-05-03" : "C-09-02";
  if (/进入责任判定/.test(label)) return "A-10-03";
  if (/进入处理方案/.test(label)) return "A-10-11";
  if (/进入争议案卷|转争议案卷/.test(label)) return "A-10-13";
  if (/查看整改任务/.test(label)) return isAdmin ? "A-10-12" : "T-05";
  return null;
}

function targetText(target, pageId, label) {
  if (target.expectedPageId) return `进入 ${target.expectedPageId}（/#/page/${target.expectedPageId}），并保持当前业务对象 ID 与来源上下文。`;
  if (target.expectedPageIdByReferenceType) return `按 MessageReference.type 唯一映射：${Object.entries(target.expectedPageIdByReferenceType).map(([type, id]) => `${type}→${id}`).join("；")}。`;
  if (target.expectedPageIdByObjectType) return `按对象类型唯一映射：${Object.entries(target.expectedPageIdByObjectType).map(([type, id]) => `${type}→${id}`).join("；")}。`;
  if (target.expectedPageIdByDispatchType) return `按 DispatchOffer.type 唯一映射：${Object.entries(target.expectedPageIdByDispatchType).map(([type, id]) => `${type}→${id}`).join("；")}。`;
  if (target.expectedPageIdByTaskType) return `按任务类型唯一映射：${Object.entries(target.expectedPageIdByTaskType).map(([type, id]) => `${type}→${id}`).join("；")}。`;
  if (target.expectedPageIdByPaymentState) return `按阶段款状态唯一映射：${Object.entries(target.expectedPageIdByPaymentState).map(([state, id]) => `${state}→${id}`).join("；")}。`;
  if (target.expectedPageIdByState) return `按对象状态唯一映射：${Object.entries(target.expectedPageIdByState).map(([state, id]) => `${state}→${id}`).join("；")}。`;
  if (target.expectedPageIdBySource) return `按真实来源唯一返回：${Object.entries(target.expectedPageIdBySource).map(([source, id]) => `${source}→${id}`).join("；")}；来源丢失进入 ${target.defaultPageId}。`;
  if (target.surface) return `在 ${pageId} 同页打开“${target.surface}”工作面，不新增页面树节点。`;
  if (target.state) return `在 ${pageId} 同页切换“${target.state}”可见状态，不新增页面树节点。`;
  return `在 ${pageId} 同页打开“${label}”工作面，不新增页面树节点。`;
}

export function applyIaFixes(pageDefinitions, controlAnnotations) {
  Object.assign(pageDefinitions, iaFixPageDefinitions);
  Object.assign(controlAnnotations, iaFixControlAnnotations);

  pageDefinitions["C-04"].exits = ["C-06 购物车/选品清单", "C-07-01 测量方式选择", "C-08-01 99元量房预约", "C-05 收藏/最近浏览", "返回来源页"];
  pageDefinitions["C-04"].objective = "让用户理解商品适用范围、SKU、费用、责任与交期，并创建或复用当前 SelectionItem 进入 C-06，再为该选品项选择测量方式。";
  pageDefinitions["C-06"].exits = ["C-07-01 当前选品项测量方式选择", "C-09-01 已满足条件选品项的方案确认", "C-04 商品详情"];
  pageDefinitions["C-06"].rules = pageDefinitions["C-06"].rules.filter((rule) => !/全部测量完成|全局锁/.test(rule));
  pageDefinitions["C-06"].rules.push("只提交本次勾选且条件满足的 SelectionItem 进入 C-09-01；同一 PurchaseSession 中其他未完成商品继续保留，不阻塞当前项。");
  pageDefinitions["C-08-02"].exits = ["C-08-03 量房报告详情", "C-09-01 尺寸与方案确认", "返回 C-08-01 调整预约", "C-14 平台客服会话"];
  pageDefinitions["C-11-03"].exits = ["C-12 师傅公开详情", "C-14 携带 ServiceRequest 的会话", "C-11-02 补充需求", "C-11-01 找工帮"];
  pageDefinitions["C-14"].exits = ["C-13 消息中心", "按 MessageReference.type 进入 C-11-03/C-16-02/C-16-03/C-16-04/C-08-03", "C-19-01 线下收费投诉"];
  pageDefinitions["C-15"].exits = ["C-16-01 订单列表", "C-17 支付中心", "C-05 收藏/最近浏览", "C-07-01/C-08-02/C-08-03 测量任务", "C-11-03 找工需求", "C-20-01 推广中心", "C-21-01 个人资料", "C-21-02 地址", "C-21-03 房屋档案", "C-21-04 账户安全"];
  pageDefinitions["C-16-02"].exits = ["C-10-01/C-10-02 阶段款支付", "C-08-03 测量报告详情", "C-16-03 物流包裹详情", "C-16-04 安装服务详情", "C-18 验收", "C-19-01/C-19-02 售后", "C-14 订单会话"];
  pageDefinitions["T-02"].exits = ["T-03 平台派单详情", "T-15-01 平台量房任务详情", "T-05 安装/找工履约详情", "T-09-01 消息", "T-11 收入与结算", "T-10 我的"];
  pageDefinitions["T-03"].exits = ["T-05 已接受安装/找工任务", "T-15-01 已接受量房任务", "T-02 工作台"];
  pageDefinitions["T-08"].exits = ["T-06 施工记录", "T-05(remediation) 整改工单", "T-09-02 工单会话"];
  pageDefinitions["T-11"].objective = "查看按工单形成的收入账本与平台 SettlementBatch；已结算入钱包的可用余额通过 T-11-01 创建独立 WorkerWithdrawalRequest。";
  pageDefinitions["T-11"].exits = ["T-11-01 师傅提现申请与记录", "T-05 工单详情", "T-09-02 收入客服", "T-10 我的"];
  pageDefinitions["T-14"].exits = ["T-05 工单详情（含 remediation 场景）", "T-09-02 平台客服会话", "T-10 我的"];
  pageDefinitions["A-02-05"].entry = "A-01-02 全局待办与审批中心；A-01-05 审批任务详情；A-02-02 用户详情风险操作区";
  pageDefinitions["A-12-07"].exits = ["A-07-01 平台派单任务池", "A-07-06 量房派单策略版本", "A-07-07 安装派单策略版本", "A-12-06 敏感操作日志"];
  pageDefinitions["A-05-05"].entry = "A-05-13 商家拒绝/超时处理；A-05-04 商家确认队列异常筛选";
  pageDefinitions["A-05-13"].exits = [...new Set([...(pageDefinitions["A-05-13"].exits || []), "A-05-05 替代商家/商品推荐"] )];
  pageDefinitions["A-06-09"].entry = "A-06-02 主订单聚合详情的全量时间线入口";
  pageDefinitions["A-06-02"].exits = [...new Set([...(pageDefinitions["A-06-02"].exits || []), "A-06-09 订单全量操作时间线"] )];
  pageDefinitions["A-10-07"].entry = "A-10-11 售后处理方案工作区的补偿/追偿入口；A-10-03 责任判定费用影响";
  pageDefinitions["A-10-11"].exits = [...new Set([...(pageDefinitions["A-10-11"].exits || []), "A-10-07 赔付与责任方追偿"] )];

  controlAnnotations["C-04"].push(control("C-04-CTL-09", "C-04", "加入选品清单", "创建或复用当前 SKU 的 SelectionItem，并进入购买会话管理。", "点击加入选品清单。", "进入 C-06，并携带当前 PurchaseSession 与 SelectionItem。", "SKU、城市、库存和用户身份有效；同 SKU 再购由用户明确创建新项。", "SelectionItem", "POST /selection-items:ensure", "失败保留 SKU 选择并允许重试。", { expectedPageId: "C-06" }));
  controlAnnotations["C-15"].push(
    control("C-15-CTL-13", "C-15", "个人资料", "进入头像、昵称与签名编辑。", "点击个人资料。", "进入 C-21-01。", "已登录。", "UserProfile", "GET /profile", "失败保留我的页。", { expectedPageId: "C-21-01" }),
    control("C-15-CTL-14", "C-15", "地址管理", "进入收货与服务地址管理。", "点击地址管理。", "进入 C-21-02。", "已登录。", "Address", "GET /addresses", "失败保留我的页。", { expectedPageId: "C-21-02" }),
    control("C-15-CTL-15", "C-15", "房屋档案", "进入房屋、户型与测量引用。", "点击房屋档案。", "进入 C-21-03。", "已登录。", "HouseProfile", "GET /houses", "失败保留我的页。", { expectedPageId: "C-21-03" }),
    control("C-15-CTL-16", "C-15", "账户与安全", "进入登录、权限、通知和注销设置。", "点击账户与安全。", "进入 C-21-04。", "已登录。", "SecurityEvent", "GET /account/settings", "失败保留我的页。", { expectedPageId: "C-21-04" })
  );

  for (const controls of Object.values(controlAnnotations)) {
    for (const item of controls) {
      const explicit = explicitTargets[item.id];
      const pageRefs = String(item.expectedResult || "").match(/\b(?:C-LOGIN-\d{2}|[CTA]-\d{2}(?:-\d{2})?)\b/g) || [];
      const resolvedRef = pageRefs.map((id) => aliasTargets[id] || id).find((id) => pageDefinitions[id]);
      const inferred = pageTargetFromLabel(item.label, item.pageId);
      const target = explicit || (resolvedRef ? { expectedPageId: resolvedRef } : inferred ? { expectedPageId: inferred } : { surface: `control-${item.id.toLowerCase()}` });
      Object.assign(item, target);
      if (/对应耐久路由|后续进入|后续打开|未来打开对应耐久路由|后续串联后/.test(item.expectedResult || "") || explicit) {
        item.expectedResult = targetText(target, item.pageId, item.label);
      }
      item.expectedRoute = target.expectedPageId ? `/#/page/${target.expectedPageId}` : null;
    }
  }
}
