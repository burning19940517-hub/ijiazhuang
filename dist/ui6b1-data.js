const pendingSideEffects = "当前页面绘制阶段不执行路由、验收确认、评价提交、证据上传、售后创建、退款、整改、仲裁、客服、通知、审计或资金副作用。";

function pending(id, label, pageId, purpose, userAction, expectedResult, validation, dataObject, futureInterface, recovery) {
  return {
    id, label, pageId, purpose, userAction, expectedResult, validation, dataObject, futureInterface,
    sideEffects: pendingSideEffects,
    recovery,
    currentStatus: "interaction-pending"
  };
}

export const ui6b1PageDefinitions = {
  "C-18": {
    id: "C-18",
    name: "验收与评价",
    prdMapping: "C端履约闭环验收任务",
    module: "我的与交易",
    role: "已登录消费者、订单收货/服务联系人",
    priority: "P0",
    objective: "按商品、尺寸方案、安装工艺和现场交付逐项验收，在问题存在时进入整改/售后，并将商品平台评价与师傅安装评价分开提交。",
    entry: "C-16-02 待验收订单；C-19-02 整改完成后的再次验收；消息提醒",
    exits: ["C-19-01 售后申请", "C-19-02 整改进度", "C-16-02 订单详情", "返回订单列表"],
    objects: ["AcceptanceTask", "AcceptanceChecklistItem", "AcceptanceEvidence", "AutoCompletionClock", "RatingSubmission", "OrderItem", "InstallationServiceOrder"],
    regions: ["订单与服务对象", "验收截止与自动确认", "五类验收清单", "证据与备注", "责任边界", "验收决策", "商品/平台评价", "师傅安装评价"],
    rules: [
      "验收绑定当前 MainOrder、MerchantSubOrder、OrderItem 与 InstallationServiceOrder，不得用主单全局状态覆盖其他未完成子单。",
      "商品质量平台负责；平台量房尺寸问题平台负责；用户自测导致尺寸错误由用户承担；安装质量由施工工人负责。",
      "验收通过与发现问题是互斥决策；存在不合格项时不得直接完成验收。",
      "商品/平台服务与师傅安装分别形成 RatingSubmission，不得将一次评分同时归给商品与师傅。",
      "安装完成 30 天未处理进入自动确认完工；售后、整改或争议中暂停。天数与暂停条件均为后台可配置。"
    ],
    responsive: "390px 以任务状态、清单和底部决策区纵向阅读；375px 保持清单结果和责任可见；430px 增加证据留白；780px 将清单与责任/评价侧栏分列。",
    scenarios: [
      { id: "await-acceptance", name: "待验收", decision: "完成清单后通过验收，或发现问题进入整改/售后" },
      { id: "partial-failed", name: "部分项目不合格", decision: "补充证据并选择整改/售后，不得直接完成" },
      { id: "reinspection", name: "整改后再次验收", decision: "核对第二轮整改结果并决定通过或升级平台" },
      { id: "dispute-paused", name: "争议处理中", decision: "自动确认倒计时暂停，等待平台责任判定" },
      { id: "auto-near", name: "自动确认临近", decision: "在剩余 18 小时内验收或提交问题" },
      { id: "completed-rated", name: "已确认并评价", decision: "查看两类独立评价与质保快照" }
    ]
  },
  "C-19-01": {
    id: "C-19-01",
    name: "售后申请",
    prdMapping: "旧 C-19 售后发起职责",
    module: "我的与交易",
    role: "已登录消费者、订单收货/服务联系人",
    priority: "P0",
    objective: "选择准确的订单与责任对象，提交问题、证据和期望方案，并理解退款入口与责任边界。",
    entry: "C-18 发现问题；C-16-02 订单详情；C-14 平台客服建议发起",
    exits: ["C-19-02 售后详情与进度", "C-14 平台客服", "返回 C-18/C-16-02"],
    objects: ["AfterSaleCase", "AfterSaleClaim", "ResponsibilityAssessment", "AcceptanceEvidence", "WarrantyPolicySnapshot", "RefundRequest"],
    regions: ["关联订单与服务对象", "问题类型", "责任提示", "可申请方案", "证据上传", "问题描述", "期望方案", "联系人/上门时间", "退款边界", "草稿与提交"],
    rules: [
      "问题必须关联 MainOrder、MerchantSubOrder、OrderItem 或 InstallationServiceOrder；同 SKU 以 OrderItem/selectionItemId 区分。",
      "责任提示随问题类型变化，但最终责任由平台审核和证据判定，页面不提前承诺结果。",
      "补发、维修、整改、退换、退款申请和平台介入需按订单状态、质保快照与责任类型校验。",
      "待发货前可提交退款申请进入平台审核；待发货及之后由客服后台处理，不提供自动退款承诺。",
      "证据不足时保留草稿和已上传文件，不清空问题描述。"
    ],
    responsive: "手机端按对象→问题→责任→证据→诉求顺序呈现；780px 左侧填写、右侧持续显示订单和责任/退款规则。",
    scenarios: [
      { id: "product-quality", name: "商品质量问题", decision: "选择补发、退换、维修或平台介入并提交证据" },
      { id: "platform-measurement", name: "平台量房尺寸问题", decision: "由平台承担测量责任并审核整改/重制方案" },
      { id: "user-self-measure", name: "用户自测尺寸问题", decision: "理解自测责任后决定付费调整、取消申请或平台介入" },
      { id: "installation-quality", name: "安装质量问题", decision: "向师傅责任链路申请整改或平台介入" },
      { id: "evidence-insufficient", name: "证据不足", decision: "按缺失清单补充远景、细节或尺寸佐证" },
      { id: "out-of-window", name: "超期/方案不可用", decision: "查看质保快照并联系平台申请人工复核" }
    ]
  },
  "C-19-02": {
    id: "C-19-02",
    name: "售后详情与处理进度",
    prdMapping: "旧 C-19 售后跟踪职责",
    module: "我的与交易",
    role: "售后申请人、订单收货/服务联系人",
    priority: "P0",
    objective: "围绕一张售后单持续追踪责任审核、举证、响应、整改、再次验收、仲裁与结案，并在必要增项被拒绝时提供安全决策。",
    entry: "C-19-01 申请提交后的持久详情；订单详情售后标记；客服会话引用卡",
    exits: ["C-18 再次验收", "C-14 平台客服/投诉", "C-16-02 订单详情", "售后结案"],
    objects: ["AfterSaleCase", "AfterSaleClaim", "ResponsibilityAssessment", "RemediationRound", "DisputeEscalation", "WarrantyPolicySnapshot", "AcceptanceEvidence"],
    regions: ["售后单摘要", "关联对象与诉求", "责任初判", "证据", "当前处理人", "处理时间线", "补证/响应/上门", "整改轮次", "再次验收", "争议与平台介入", "质保快照"],
    rules: [
      "演示基线为责任方 24 小时内响应、72 小时内提交整改结果、最多 2 次整改；逾期或两次仍不通过升级平台介入，均为后台配置与待业务最终确认。",
      "用户拒绝必要增项时不得默认继续施工；仅在可履约时保留原方案，否则可暂停、申请取消/售后或平台介入。",
      "责任初判不等于最终裁决；平台审核、商家/师傅响应、用户证据和仲裁记录均需保留审计时间线。",
      "售后与质保以订单质保卡和品类配置快照为准，不以页面示例文案替代最终政策。",
      "再次验收绑定当前 RemediationRound，失败后按轮次和规则升级，不覆盖历史证据。"
    ],
    responsive: "手机端先状态和下一步，再展示责任、时间线和证据；780px 将案件主线与 SLA/质保/操作侧栏分列。",
    scenarios: [
      { id: "platform-review", name: "待平台审核", decision: "等待责任初判或补充主动说明" },
      { id: "responsible-pending", name: "待责任方响应", decision: "关注 24 小时响应时限与逾期升级" },
      { id: "evidence-needed", name: "需补充证据", decision: "按清单补充材料，保留原证据版本" },
      { id: "remediation", name: "整改中", decision: "查看第 1/2 轮计划、上门时间与 72 小时结果期限" },
      { id: "reinspection", name: "再次验收", decision: "进入 C-18 核对整改结果或拒绝通过" },
      { id: "dispute-escalated", name: "争议升级", decision: "由平台介入并选择暂停、取消/售后或可履约的原方案" },
      { id: "solution-complete", name: "方案完成待确认", decision: "确认整改/补发结果，或提出仍未解决的问题" },
      { id: "closed", name: "已结案/超时关闭", decision: "查看结案原因、质保快照与人工复核入口" }
    ]
  }
};

export const ui6b1ControlAnnotations = {
  "C-18": [
    pending("C-18-CTL-01", "返回订单详情", "C-18", "回到当前验收对象所属订单。", "点击返回。", "后续回 C-16-02 并保留验收状态。", "订单与验收任务属于本人。", "AcceptanceTask", "客户端路由 + GET /acceptance-tasks/{id}", "来源缺失时进入订单列表并保留任务编号。"),
    pending("C-18-CTL-02", "订单与安装对象", "C-18", "核对主单、子单、订单项、空间和安装服务单。", "点击对象摘要。", "后续展示不可混淆的履约对象详情。", "对象链路完整且 selectionItemId/snapshotId 匹配。", "AcceptanceTask", "GET /acceptance-tasks/{id}/context", "加载失败保留编号和签约快照摘要。"),
    pending("C-18-CTL-03", "商品质量清单", "C-18", "判断板材、五金、表面和部件是否存在商品质量问题。", "逐项选择通过或不合格。", "后续写入独立清单结果。", "不合格项必须有备注或证据。", "AcceptanceChecklistItem", "PATCH /acceptance-tasks/{id}/items/{itemId}", "失败保留本地选择并标记未同步。"),
    pending("C-18-CTL-04", "尺寸与方案符合度", "C-18", "核对安装结果与 MeasurementSnapshot/方案版本。", "逐项核对尺寸和方案。", "后续记录责任来源与差异。", "必须展示测量来源，禁止模糊责任。", "AcceptanceChecklistItem", "PATCH /acceptance-tasks/{id}/items/{itemId}", "快照不可用时显示签约版本号并联系平台。"),
    pending("C-18-CTL-05", "安装与现场清单", "C-18", "核对安装工艺、成品保护和现场清理。", "逐项选择结果。", "后续形成师傅安装验收依据。", "不合格项需定位空间/部位。", "AcceptanceChecklistItem", "PATCH /acceptance-tasks/{id}/items/{itemId}", "失败不清空其他清单结果。"),
    pending("C-18-CTL-06", "上传验收证据", "C-18", "按清单项上传图片或短视频证据。", "选择拍照、相册或视频。", "后续创建带 itemId 的 AcceptanceEvidence。", "格式、大小、数量与隐私校验。", "AcceptanceEvidence", "POST /acceptance-evidence/uploads", "上传失败保留文件、归属和重试状态。"),
    pending("C-18-CTL-07", "验收备注", "C-18", "记录不易从图片判断的现场情况。", "输入备注。", "后续保存到当前验收任务草稿。", "限制长度并过滤无意泄露的敏感信息。", "AcceptanceTask", "PATCH /acceptance-tasks/{id}/draft", "失败保留草稿。"),
    pending("C-18-CTL-08", "验收通过", "C-18", "确认所有适用项目合格。", "点击验收通过。", "后续生成验收确认并进入尾款/评价下一步。", "全部必检项合格；无进行中售后/整改/争议；幂等提交。", "AcceptanceTask", "POST /acceptance-tasks/{id}/approve", "未知结果先查询任务状态，禁止重复确认。"),
    pending("C-18-CTL-09", "发现问题申请整改/售后", "C-18", "将不合格项带入售后申请。", "点击发现问题。", "后续进入 C-19-01 并携带对象、清单和证据草稿。", "至少一项不合格或明确问题说明。", "AfterSaleClaim", "POST /after-sales/drafts", "失败保留验收清单和证据。"),
    pending("C-18-CTL-10", "商品与平台服务评价", "C-18", "评价商品品质、方案符合度和平台服务。", "选择星级与标签。", "后续形成商品/平台 RatingSubmission。", "验收已确认；不得包含师傅安装评分。", "RatingSubmission", "POST /ratings/product-platform", "失败保留未提交评价。"),
    pending("C-18-CTL-11", "师傅安装评价", "C-18", "独立评价安装工艺、守时、保护和清理。", "选择星级与标签。", "后续形成师傅 RatingSubmission。", "绑定 InstallationServiceOrder；不得回写商品评分。", "RatingSubmission", "POST /ratings/worker-installation", "失败保留草稿且不影响商品评价。"),
    pending("C-18-CTL-12", "自动确认时钟", "C-18", "解释自动确认剩余时间与暂停原因。", "点击规则摘要。", "后续查看后台配置版本和暂停记录。", "争议/整改/售后时 clock 必须暂停。", "AutoCompletionClock", "GET /acceptance-tasks/{id}/auto-completion", "计时异常时以服务端时间为准并联系平台。"),
    pending("C-18-CTL-13", "查看整改轮次", "C-18", "查看本次再次验收对应的整改证据。", "点击整改记录。", "后续进入 C-19-02 并定位当前 RemediationRound。", "验收任务与整改轮次关联有效。", "RemediationRound", "GET /remediation-rounds/{id}", "失败保留轮次与完成时间摘要。"),
    pending("C-18-CTL-14", "联系平台处理争议", "C-18", "在倒计时暂停或责任争议时进入平台支持。", "点击平台介入。", "后续进入带验收任务引用的客服/争议入口。", "当前用户有案件可见权限；防重复创建。", "DisputeEscalation", "POST /disputes or POST /support-conversations", "失败保留证据和任务状态。")
  ],
  "C-19-01": [
    pending("C-19-01-CTL-01", "返回验收/订单", "C-19-01", "返回售后来源页面并保留草稿。", "点击返回。", "后续回 C-18 或 C-16-02。", "草稿未提交时需保留。", "AfterSaleClaim", "客户端路由", "来源缺失时回订单详情。"),
    pending("C-19-01-CTL-02", "选择关联对象", "C-19-01", "选择主单、子单、订单项或安装服务单。", "点击关联对象。", "后续加载可售后对象与状态。", "对象属于本人；同 SKU 以 orderItemId 区分。", "AfterSaleClaim", "GET /orders/{id}/after-sale-eligible-objects", "失败保留当前选择并可重试。"),
    pending("C-19-01-CTL-03", "选择问题类型", "C-19-01", "声明商品、尺寸、安装、配送、缺件或其他问题。", "点击问题类型。", "后续刷新责任提示和可申请方案。", "类型必须与关联对象适配。", "AfterSaleClaim", "客户端规则 + GET /after-sale-options", "无适用项时转人工客服。"),
    pending("C-19-01-CTL-04", "责任提示", "C-19-01", "在提交前解释当前问题的责任初始边界。", "点击查看责任依据。", "后续展示快照来源与待审核说明。", "提示不得等同最终责任认定。", "ResponsibilityAssessment", "GET /responsibility-policies/preview", "规则加载失败时仅展示通用边界并标记待确认。"),
    pending("C-19-01-CTL-05", "选择可申请方案", "C-19-01", "选择补发、维修、整改、退换、退款申请或平台介入。", "点击期望方案。", "后续写入 AfterSaleClaim 诉求。", "按订单状态、质保和问题类型校验；不承诺自动退款。", "AfterSaleClaim", "GET /after-sale-options + PATCH /after-sale-drafts/{id}", "方案不可用时说明原因并保留其他选择。"),
    pending("C-19-01-CTL-06", "上传售后证据", "C-19-01", "上传全景、细节、尺寸或开箱证据。", "选择图片/视频。", "后续创建带对象归属的证据。", "格式、大小、数量和必拍项校验。", "AcceptanceEvidence", "POST /after-sale-evidence/uploads", "失败保留文件与重试入口。"),
    pending("C-19-01-CTL-07", "问题描述", "C-19-01", "说明发生时间、位置、现象和影响。", "输入描述。", "后续保存售后草稿。", "必填且达到最小有效长度。", "AfterSaleClaim", "PATCH /after-sale-drafts/{id}", "失败保留文本草稿。"),
    pending("C-19-01-CTL-08", "期望处理方案", "C-19-01", "补充用户希望的具体处理方式。", "输入或选择诉求。", "后续供平台审核与责任方响应。", "不得要求平台外付款或线下加价。", "AfterSaleClaim", "PATCH /after-sale-drafts/{id}", "失败不清空已选方案。"),
    pending("C-19-01-CTL-09", "联系人", "C-19-01", "确认后续联系与上门联系人。", "编辑联系人和脱敏号码。", "后续保存联系快照。", "姓名、电话格式与本人授权有效。", "AfterSaleClaim", "PATCH /after-sale-drafts/{id}/contact", "失败保留原订单联系人。"),
    pending("C-19-01-CTL-10", "期望上门时间", "C-19-01", "提供可安排勘查或整改的时间。", "选择日期和时段。", "后续写入预约偏好，不等于已预约。", "服务区域和时段有效。", "AfterSaleClaim", "GET /service-slots + PATCH /after-sale-drafts/{id}", "无时段时保留诉求并由平台协调。"),
    pending("C-19-01-CTL-11", "退款入口边界", "C-19-01", "解释当前订单状态下的退款处理路径。", "点击查看退款规则。", "后续展示平台审核或客服后台处理说明。", "待发货前与发货后入口严格区分。", "RefundRequest", "GET /orders/{id}/refund-policy", "规则失败时禁止承诺自动退款并转客服。"),
    pending("C-19-01-CTL-12", "保存售后草稿", "C-19-01", "保存对象、问题、证据和诉求。", "点击保存草稿。", "后续持久化当前 Draft。", "同一草稿使用幂等键，上传中可单独恢复。", "AfterSaleClaim", "PUT /after-sale-drafts/{id}", "失败保留本地草稿并提示稍后重试。"),
    pending("C-19-01-CTL-13", "提交售后申请", "C-19-01", "提交完整售后材料进入平台审核。", "点击提交申请。", "后续创建 AfterSaleCase 并进入 C-19-02。", "对象、问题、描述、方案、联系人和必需证据通过；防重复提交。", "AfterSaleCase", "POST /after-sales", "未知结果先按幂等键查询，禁止重复建单。")
  ],
  "C-19-02": [
    pending("C-19-02-CTL-01", "返回订单/售后列表", "C-19-02", "离开详情并保留案件上下文。", "点击返回。", "后续回订单详情或售后入口。", "案件属于本人。", "AfterSaleCase", "客户端路由", "来源缺失时回 C-16-02。"),
    pending("C-19-02-CTL-02", "售后单摘要", "C-19-02", "查看售后单号、关联对象、当前状态和诉求。", "点击摘要。", "后续展开不可变申请快照。", "申请快照不可被后续响应覆盖。", "AfterSaleCase", "GET /after-sales/{id}", "加载失败保留编号和最后状态。"),
    pending("C-19-02-CTL-03", "责任初判", "C-19-02", "查看平台当前责任判断及依据。", "点击责任卡。", "后续展示规则、证据和待确认事项。", "初判需明确非最终裁决。", "ResponsibilityAssessment", "GET /after-sales/{id}/responsibility", "失败保留上次判断与更新时间。"),
    pending("C-19-02-CTL-04", "案件证据", "C-19-02", "查看用户、商家/师傅和平台证据版本。", "点击证据区。", "后续按来源和时间展示材料。", "仅授权角色可见，敏感信息脱敏。", "AcceptanceEvidence", "GET /after-sales/{id}/evidence", "单项失败保留其他证据和重试。"),
    pending("C-19-02-CTL-05", "处理时间线", "C-19-02", "追踪审核、响应、上门、整改、验收、仲裁和结案。", "点击时间线节点。", "后续展示责任人、时间和审计记录。", "节点不可被覆盖或倒序。", "AfterSaleCase", "GET /after-sales/{id}/timeline", "失败保留当前节点和 SLA。"),
    pending("C-19-02-CTL-06", "联系当前处理人", "C-19-02", "联系平台客服、商家或师傅处理人。", "点击联系处理人。", "后续进入 C-14 并携带售后引用。", "仅开放平台允许的参与者。", "Conversation", "POST /after-sale-conversations", "失败保留案件与平台客服电话说明。"),
    pending("C-19-02-CTL-07", "补充证据", "C-19-02", "按平台缺失清单补充材料。", "点击补充证据。", "后续上传新版本并保留历史。", "必拍类型与截止时间有效。", "AcceptanceEvidence", "POST /after-sales/{id}/evidence", "失败保留文件、说明和重试状态。"),
    pending("C-19-02-CTL-08", "查看责任方响应", "C-19-02", "阅读商家/师傅响应和方案。", "点击响应卡。", "后续展示原文、时间与承诺节点。", "响应不得覆盖平台责任初判。", "AfterSaleCase", "GET /after-sales/{id}/responses", "失败保留响应状态和 24 小时 SLA。"),
    pending("C-19-02-CTL-09", "确认上门安排", "C-19-02", "核对整改或勘查上门时间。", "点击上门安排。", "后续确认或申请改期。", "地址、联系人、服务范围和时段有效。", "RemediationRound", "PATCH /remediation-rounds/{id}/appointment", "失败保留原预约和用户选择。"),
    pending("C-19-02-CTL-10", "查看整改结果", "C-19-02", "查看当前轮次方案、现场证据和 72 小时结果。", "点击整改结果。", "后续展示 RemediationRound 只读记录。", "轮次不超过配置上限，历史不可覆盖。", "RemediationRound", "GET /remediation-rounds/{id}", "失败保留轮次、截止和状态。"),
    pending("C-19-02-CTL-11", "进入再次验收", "C-19-02", "对已完成整改进行独立验收。", "点击再次验收。", "后续进入 C-18 并绑定当前轮次。", "整改结果已提交且用户有验收权限。", "AcceptanceTask", "POST /remediation-rounds/{id}/acceptance-task", "重复创建时返回既有任务。"),
    pending("C-19-02-CTL-12", "升级平台介入", "C-19-02", "在逾期、两次未通过或争议时请求平台仲裁。", "点击平台介入。", "后续创建 DisputeEscalation。", "满足升级条件或由用户提交充分理由；防重复。", "DisputeEscalation", "POST /after-sales/{id}/escalations", "失败保留理由和证据草稿。"),
    pending("C-19-02-CTL-13", "必要增项决策", "C-19-02", "在拒绝必要增项时安全选择原方案、暂停、取消/售后或平台介入。", "选择决策。", "后续仅在可履约时继续原方案，否则保持暂停。", "禁止默认继续施工；原方案需通过可履约校验。", "AfterSaleClaim", "POST /after-sales/{id}/variation-decisions", "失败保持施工暂停并保留选择。"),
    pending("C-19-02-CTL-14", "质保卡与人工复核", "C-19-02", "查看品类与安装服务质保配置，或对结案申请人工复核。", "点击质保/复核入口。", "后续展示 WarrantyPolicySnapshot 或创建复核请求。", "以订单签约时配置快照为准。", "WarrantyPolicySnapshot", "GET /orders/{id}/warranty-snapshot or POST /after-sales/{id}/review", "失败保留质保项与结案原因。")
  ]
};

export const ui6b1ScenarioSeeds = Object.fromEntries(
  Object.entries(ui6b1PageDefinitions).map(([pageId, page]) => [pageId, Object.fromEntries(page.scenarios.map((scenario) => [scenario.id, { pageId, scenarioId: scenario.id, reviewDecision: scenario.decision }]))])
);

export const ui6b1Entities = [
  { id: "AT-260731-008", type: "AcceptanceTask", name: "客厅墙板安装验收任务" },
  { id: "ACI-260731-008-01", type: "AcceptanceChecklistItem", name: "墙板拼缝与收口检查" },
  { id: "AE-260731-008-01", type: "AcceptanceEvidence", name: "电视墙右侧拼缝现场证据" },
  { id: "ACCLOCK-260731-008", type: "AutoCompletionClock", name: "安装完成30天自动确认时钟" },
  { id: "RATE-260731-008-P", type: "RatingSubmission", name: "商品与平台服务评价草稿" },
  { id: "AS-260801-021", type: "AfterSaleCase", name: "客厅墙板安装质量售后单" },
  { id: "ASC-260801-021-01", type: "AfterSaleClaim", name: "电视墙拼缝整改诉求" },
  { id: "RA-260801-021", type: "ResponsibilityAssessment", name: "安装质量责任初判" },
  { id: "RR-260801-021-01", type: "RemediationRound", name: "第1轮整改" },
  { id: "DE-260801-021", type: "DisputeEscalation", name: "售后争议平台介入记录" },
  { id: "WPS-260620-008", type: "WarrantyPolicySnapshot", name: "墙板商品与安装质保快照" }
];

export const ui6b1IdMigrations = [{
  legacyId: "C-19",
  replacements: ["C-19-01", "C-19-02"],
  strategy: "alias-to-first-persistent-page",
  aliasTarget: "C-19-01",
  note: "旧‘售后申请/进度’拆为售后申请与售后详情两个持久任务页；审核、举证、整改、争议与结案继续作为同页场景。"
}];
