const deferredEffects = ["product-interaction-deferred", "no-backend-write", "no-real-message-settlement-profile-appeal"];

function controls(pageId, rows) {
  return rows.map(([id,label,purpose,userAction,expectedResult,validation,dataObject,futureInterface,recovery]) => ({
    id,pageId,label,type:"material-control",purpose,userAction,expectedResult,validation,dataObject,futureInterface,
    sideEffects:deferredEffects,recovery,currentStatus:"interaction-pending"
  }));
}

export const tui3PageDefinitions = {
  "T-09-01": {
    id:"T-09-01",name:"消息中心/会话列表",prdMapping:"旧 T-09 消息列表职责",module:"消息",role:"已登录师傅",priority:"P0",
    objective:"集中查看平台通知、用户、商家和客服会话，结合关联工单、未读与会话状态决定优先回复对象。",
    entry:"师傅端一级导航消息；工作台未读提醒；平台通知",exits:["T-09-02 会话详情","T-02 工作台","T-04 订单列表","T-10 我的"],
    objects:["Conversation","ConversationParticipant","UnreadCounter","MessageReference","ServiceWorkOrder"],
    regions:["标题与未读总数","搜索与全部已读","平台通知/客服固定入口","会话列表","置顶/免打扰","空态/失败恢复","师傅端一级导航"],
    rules:["会话列表按参与者权限与工单关系脱敏展示，不公开无关用户信息。","平台通知和平台客服固定可见；结束会话保留只读历史和恢复路径。","未读、置顶和免打扰是会话属性，不拆成页面。","消息业务交互与已读回执均待统一串联。"],
    responsive:"手机单列并突出未读和关联工单；780双列会话卡；底部导航严格位于手机画布内。",
    scenarios:[
      {id:"multi-unread",name:"多会话有未读",decision:"优先处理平台调度和临近工单消息"},{id:"all-read",name:"全部已读",decision:"按最近时间查看会话"},{id:"empty",name:"首次空态",decision:"保留平台客服和工作台入口"},{id:"load-failed",name:"加载失败",decision:"保留上次摘要并重试"},{id:"closed",name:"已结束会话",decision:"查看只读历史或联系平台客服"}
    ]
  },
  "T-09-02": {
    id:"T-09-02",name:"会话详情",prdMapping:"旧 T-09 会话详情职责",module:"消息",role:"工单参与师傅、商家协作人、平台客服",priority:"P0",
    objective:"围绕明确身份和工单安全沟通文字、媒体与业务卡片，允许发送联系方式并在失败时保留草稿。",
    entry:"T-09-01 会话列表；T-05/T-07/T-14关联消息入口",exits:["返回T-09-01","关联T-05工单详情","平台投诉/举报"],
    objects:["Conversation","ConversationParticipant","Message","MessageAttachment","MessageReference","Draft","SendAttempt","SafetyNotice","ComplaintCase"],
    regions:["会话对象与工单状态","消息历史","文字/图片/视频/工单卡片","联系方式安全提示","线下加价风险","输入与附件","失败重试","只读/历史失败"],
    rules:["允许发送手机号和微信号，不使用敏感词阻断；首次仅做非强制安全提示。","平台统一定价，付款和增项必须走平台；线下加价提示用户可投诉，但不伪造自动执法。","发送或上传失败保留草稿，按幂等键重试，断网恢复不得重复发送。","结束工单会话可只读，举报、投诉和长按菜单不拆页。"],
    responsive:"手机采用会话头、滚动消息区和画布内输入栏；780增加工单上下文侧栏；不显示一级TabBar。",
    scenarios:[
      {id:"customer-chat",name:"用户正常沟通",decision:"围绕已接工单确认到场与现场条件"},{id:"merchant-chat",name:"商家协调",decision:"核对到货和安装资料"},{id:"support-chat",name:"平台客服",decision:"使用工单/结算/投诉快捷入口"},{id:"contact-notice",name:"联系方式提示",decision:"知晓非强制风险提示后仍可发送"},{id:"upload-failed",name:"上传失败",decision:"保留媒体草稿并重试"},{id:"send-failed",name:"发送失败",decision:"保留文本和幂等键后重试"},{id:"read-only",name:"工单结束只读",decision:"查看历史或发起平台支持"},{id:"history-failed",name:"历史加载失败",decision:"保留当前草稿并重载历史"}
    ]
  },
  "T-10": {
    id:"T-10",name:"我的",prdMapping:"PRD T-10（稳定 ID）",module:"我的与经营",role:"已认证师傅",priority:"P0",
    objective:"聚合师傅公开身份、认证、接单状态、资料完整度、经营待办和账户入口。",
    entry:"师傅端一级导航我的；登录回流；资料/结算提醒",exits:["T-11 收入与结算","T-12 个人资料与资质","T-13 接单设置","T-14 评价与申诉","T-02/T-04/T-09-01"],
    objects:["WorkerProfile","WorkerPublicProfile","WorkerQualification","WorkerOnlineStatus","ActionReminder","WorkerRatingSummary"],
    regions:["身份与在线状态","资料完整度","待处理提醒","经营功能入口","客服与账号","师傅端一级导航"],
    rules:["公开名称、评分和认证可展示；实名、手机号、证件和收款信息仅脱敏。","暂停接单不影响已接工单履约。","受限状态明确影响范围与恢复入口，不隐藏已有整改/结算责任。","所有入口和状态修改仍待统一串联。"],
    responsive:"手机以身份卡和分组入口为主；780双栏展示经营待办与设置；底栏高亮我的且不越出画布。",
    scenarios:[
      {id:"normal",name:"正常",decision:"查看收入与经营设置"},{id:"profile-incomplete",name:"资料待完善",decision:"补充公开主页和到期资质"},{id:"account-limited",name:"接单权限受限",decision:"查看限制范围和恢复要求"},{id:"action-reminders",name:"整改/违规/结算提醒",decision:"按时限处理高风险待办"},{id:"resting",name:"离线休息",decision:"理解新派单暂停但已接工单仍需履约"}
    ]
  },
  "T-11": {
    id:"T-11",name:"收入与结算",prdMapping:"PRD T-11（稳定 ID）",module:"我的与经营",role:"已认证且有履约收入的师傅",priority:"P0",
    objective:"按工单解释平台定价收入、8%服务费、增项、扣减和结算状态，并提供脱敏收款账户与失败恢复。",
    entry:"T-10 收入入口；工作台收入摘要；结算通知",exits:["关联T-05工单","收款账户/对账单","平台客服"],
    objects:["WorkerIncomeLedger","SettlementBatch","PlatformFeeRuleSnapshot","PaymentRecord","RefundRequest","WithdrawalAccount","ServiceWorkOrder"],
    regions:["收入统计","结算规则","工单账本","金额拆分","结算状态","收款账户","对账与历史","失败/争议恢复"],
    rules:["本页只处理师傅履约收入，不混入C端推广佣金。","平台服务费默认8%为后台可配置规则快照；金额精确到分。","用户验收或30天自动确认且无争议后进入可结算；整改、售后和争议暂停。","退款/售后按平台责任与净额生成扣减，页面不擅自承诺最终金额。","真实结算、提现和账户变更均待串联。"],
    responsive:"手机突出可结算、冻结与扣减；账本纵向卡片化；780双栏展示统计与账本，不横向滚动。",
    scenarios:[
      {id:"balance",name:"正常有余额",decision:"核对可结算金额和工单明细"},{id:"all-frozen",name:"全部冻结",decision:"查看验收/争议阻断原因"},{id:"after-sale-deduction",name:"售后扣减",decision:"核对责任、净额和争议入口"},{id:"settling",name:"结算处理中",decision:"等待批次结果，避免重复申请"},{id:"arrival-failed",name:"到账失败",decision:"修正账户或重试结算"},{id:"account-abnormal",name:"账户异常",decision:"完成平台审核后恢复结算"},{id:"empty",name:"无收入空态",decision:"返回工作台查看履约任务"}
    ]
  },
  "T-12": {
    id:"T-12",name:"个人资料、公开主页与资质",prdMapping:"旧 T-14 资料/技能/案例职责迁入稳定 T-12",module:"我的与经营",role:"已认证师傅",priority:"P0",
    objective:"维护公开主页内容与平台审核资质，清楚区分用户可见字段和平台敏感材料。",
    entry:"T-10资料入口；证书到期提醒；审核通知",exits:["公开主页预览","T-13技能设置","T-10我的","平台客服"],
    objects:["WorkerProfile","WorkerPublicProfile","WorkerQualification","WorkerSkill","PortfolioItem","WorkerRatingSummary","IdentityDocument"],
    regions:["公开资料","敏感实名摘要","技能与年限","作品案例","证书新增/续期","评分与完成单量","公开主页预览","审核状态和恢复"],
    rules:["用户端不展示手机号、微信、身份证、证件原件或精确坐标。","头像、公开名称、介绍、作品和证书变更可进入平台审核，审核中展示影响范围。","资质过期只影响对应工种，不应无差别隐藏全部历史履约。","上传失败保留草稿与本地预览，正式保存和审核待串联。"],
    responsive:"手机分公开/平台审核两层卡片；780双栏展示主页预览和资质；媒体网格自适应。",
    scenarios:[
      {id:"complete",name:"资料完整",decision:"预览公开主页并维护作品"},{id:"incomplete",name:"待完善",decision:"补头像、介绍和作品提升完整度"},{id:"qualification-expiring",name:"证书即将过期",decision:"续期对应工种资质"},{id:"reviewing",name:"资料审核中",decision:"查看哪些公开字段沿用旧版本"},{id:"rejected",name:"审核驳回",decision:"按原因修正后重新提交"},{id:"upload-failed",name:"上传失败",decision:"保留媒体草稿并重试"}
    ]
  },
  "T-13": {
    id:"T-13",name:"服务区域、技能与接单设置",prdMapping:"旧 T-12 排班职责与旧 T-14 技能职责归并到稳定 T-13",module:"我的与经营",role:"已认证师傅",priority:"P0",
    objective:"配置平台派单所需的区域、技能、可承接类型、可约时间、并发上限、定位和偏好，并理解设置不保证有单。",
    entry:"T-10服务设置；T-02在线状态；平台冲突提醒",exits:["T-02工作台","T-12资质","T-10我的","平台客服"],
    objects:["ServiceAreaRule","WorkerSkillSetting","AvailabilitySchedule","WorkerOnlineStatus","PermissionGrant","DispatchPreference"],
    regions:["服务城市区域","1公里模糊说明","最大距离","技能与承接类型","每周排班","临时休息","并发上限","定位权限","派单偏好","冲突/保存恢复"],
    rules:["平台最终按区域、技能、评分、档期和订单约束定向派单；设置不等于保证有单。","1公里仅是用户端模糊供给展示，师傅实际服务距离取后台区域规则。","暂停接单不影响已接工单，不得私自转单。","技能待审核期间不参与对应派单；区域和时间冲突需修正后保存。"],
    responsive:"手机按服务范围、能力、时间和状态分组；780双栏；地图说明只表达范围，不展示精确轨迹。",
    scenarios:[
      {id:"normal",name:"正常接单",decision:"核对区域、技能与排班"},{id:"temporary-rest",name:"临时休息",decision:"暂停新派单但继续已接履约"},{id:"location-off",name:"定位关闭",decision:"理解匹配影响并按需开启"},{id:"area-conflict",name:"区域冲突",decision:"调整半径或跨区排班"},{id:"skill-reviewing",name:"技能待审核",decision:"等待通过后参与对应派单"},{id:"capacity-full",name:"并发已满",decision:"完成现有工单或降低排班"},{id:"save-failed",name:"保存失败",decision:"保留设置草稿并幂等重试"}
    ]
  },
  "T-14": {
    id:"T-14",name:"评价、投诉/违规与申诉",prdMapping:"旧 T-13 评分申诉职责扩展并迁入稳定 T-14",module:"我的与经营",role:"已认证师傅、被评价/投诉/处罚师傅",priority:"P0",
    objective:"查看真实评价和平台处理记录，对低分、投诉或违规提交解释与证据，并理解限制和解除状态。",
    entry:"T-10评价申诉；评价/投诉通知；违规限制提醒",exits:["关联T-05/T-08工单","T-09-02平台客服","申诉材料","T-10我的"],
    objects:["RatingRecord","WorkerRatingSummary","ComplaintCase","ViolationRecord","AppealRequest","WorkEvidence","RemediationRound"],
    regions:["综合与维度评分","评价列表","关联工单","公开解释/申诉","投诉证据与时间线","违规记录与处罚","解除结果","失败恢复"],
    rules:["用户评价不可由师傅编辑；师傅可提交公开解释或平台申诉。","投诉、线下加价、爽约和违规转单按证据与平台流程处理，不伪造自动判罚。","扣分、冻结和解除展示适用范围、生效时间、依据与申诉入口。","整改/售后只显示关联摘要，不复制履约详情。"],
    responsive:"手机先评分后案件；780双栏展示评价与投诉违规；证据和处理时间线可换行。",
    scenarios:[
      {id:"positive",name:"正常好评",decision:"查看优势维度和代表评价"},{id:"low-rating",name:"低分待改进",decision:"核对关联工单并解释或改进"},{id:"rating-appeal",name:"评价申诉中",decision:"补充证据并等待复核"},{id:"complaint-reviewing",name:"投诉处理中",decision:"核对线下加价指控和证据时限"},{id:"violation-confirmed",name:"违规成立受限",decision:"理解扣分/冻结范围并决定申诉"},{id:"appeal-success",name:"申诉成功解除",decision:"确认恢复时间和保留审计记录"},{id:"load-failed",name:"数据加载失败",decision:"保留摘要并重试案件数据"}
    ]
  }
};

export const tui3ControlAnnotations = {
  "T-09-01": controls("T-09-01", [
    ["T-09-01-CTL-01","搜索会话","按对象、工单或消息内容找会话。","输入关键词。","后续筛选本人可见会话。","关键词和数据权限校验。","Conversation","GET /worker/conversations?query=","失败保留关键词。"],
    ["T-09-01-CTL-02","全部已读","清除当前可见会话未读。","点击全部已读。","后续更新UnreadCounter。","只处理本人会话且幂等。","UnreadCounter","POST /worker/conversations:read-all","失败保留未读数。"],
    ["T-09-01-CTL-03","平台通知","查看派单、履约和结算通知。","点击固定入口。","后续进入通知会话。","按本人权限脱敏。","Conversation","GET /worker/conversations/platform-notice","失败保留最新摘要。"],
    ["T-09-01-CTL-04","平台客服","进入工单、收入或申诉支持。","点击固定入口。","后续进入客服会话。","携带最小业务上下文。","Conversation","POST /support-conversations","失败展示客服编号。"],
    ["T-09-01-CTL-05","用户会话","查看关联安装工单沟通。","点击会话。","后续进入T-09-02。","工单参与者权限有效。","Conversation","GET /worker/conversations/{id}","关闭时进入只读场景。"],
    ["T-09-01-CTL-06","商家会话","协调到货与安装资料。","点击商家会话。","后续进入T-09-02商家场景。","只显示关联子单信息。","Conversation","GET /worker/conversations/{id}","失败保留摘要。"],
    ["T-09-01-CTL-07","置顶会话","调整会话优先级。","点击置顶。","后续更新会话偏好。","仅本人设置。","Conversation","PATCH /worker/conversations/{id}/pin","失败恢复原状态。"],
    ["T-09-01-CTL-08","免打扰","关闭非关键提醒。","点击免打扰。","后续更新通知偏好。","平台安全与履约关键通知不可屏蔽。","Conversation","PATCH /worker/conversations/{id}/mute","失败恢复原状态。"],
    ["T-09-01-CTL-09","重新加载","恢复会话列表失败。","点击重试。","后续复用查询条件。","避免并发重复加载。","Conversation","GET /worker/conversations:retry","继续失败保留离线摘要。"],
    ["T-09-01-CTL-10","工作台导航","返回工作台。","点击工作台。","后续进入T-02。","保留会话列表位置。","WorkerNavigation","client route T-02","失败停留当前页。"],
    ["T-09-01-CTL-11","订单导航","查看本人服务单。","点击订单。","后续进入T-04。","认证有效。","WorkerNavigation","client route T-04","失败停留当前页。"],
    ["T-09-01-CTL-12","消息导航","确认当前消息入口。","点击消息。","后续保持T-09-01。","会话权限有效。","WorkerNavigation","client route T-09-01","失败保持当前状态。"],
    ["T-09-01-CTL-13","我的导航","进入个人经营中心。","点击我的。","后续进入T-10。","认证有效。","WorkerNavigation","client route T-10","失败停留当前页。"]
  ]),
  "T-09-02": controls("T-09-02", [
    ["T-09-02-CTL-01","返回会话列表","返回消息中心。","点击返回。","后续进入T-09-01并保留列表位置。","草稿已保存。","Conversation","client route T-09-01","失败停留当前会话。"],
    ["T-09-02-CTL-02","会话对象信息","核对用户、商家或客服身份。","点击会话头。","后续展开参与者与可见范围。","敏感信息脱敏。","ConversationParticipant","GET /worker/conversations/{id}/participants","失败保留身份标签。"],
    ["T-09-02-CTL-03","关联工单卡","查看当前沟通对应服务单。","点击工单卡。","后续进入T-05。","工单归属和状态有效。","MessageReference","GET /worker/work-orders/{id}","失败保留工单摘要。"],
    ["T-09-02-CTL-04","历史消息重试","恢复历史分页失败。","点击重新加载。","后续从原游标加载。","游标和权限有效。","Message","GET /worker/conversations/{id}/messages","失败保留当前消息与草稿。"],
    ["T-09-02-CTL-05","文本输入","编辑文字或联系方式。","输入内容。","后续写入Draft。","长度和会话状态校验，不阻断手机号/微信号。","Draft","PUT /worker/conversations/{id}/draft","失败保留本地文本。"],
    ["T-09-02-CTL-06","表情","插入表情。","点击表情。","后续更新草稿。","会话可写。","Draft","client draft update","失败不改变文本。"],
    ["T-09-02-CTL-07","附件面板","打开媒体和业务卡片选择。","点击附件。","后续打开会话内附件面板。","会话可写且权限有效。","MessageAttachment","GET /worker/conversations/{id}/attachment-options","失败保留输入。"],
    ["T-09-02-CTL-08","图片/视频","上传现场媒体。","选择拍摄或上传。","后续创建MessageAttachment。","格式、大小、隐私和工单权限校验。","MessageAttachment","POST /message-attachments","失败保留预览和队列。"],
    ["T-09-02-CTL-09","发送工单卡片","引用当前服务单。","选择工单卡片。","后续创建MessageReference。","只能引用本人参与工单。","MessageReference","POST /messages/references","失败保留选择。"],
    ["T-09-02-CTL-10","发送消息","发送当前草稿。","点击发送。","后续创建Message和SendAttempt。","会话可写、防重复和幂等校验。","SendAttempt","POST /worker/conversations/{id}/messages","未知结果先查询。"],
    ["T-09-02-CTL-11","文本重试","重发失败文本。","点击重试。","后续复用原幂等键。","不得重复发送。","SendAttempt","POST /send-attempts/{id}:retry","继续失败保留草稿。"],
    ["T-09-02-CTL-12","媒体重试","恢复失败上传。","点击重试上传。","后续复用附件哈希。","避免重复附件。","MessageAttachment","POST /message-attachments/{id}:retry","继续失败保留预览。"],
    ["T-09-02-CTL-13","发送联系方式","发送手机号或微信号。","点击继续发送。","后续按普通文本发送。","首次提醒非强制，不作敏感词阻断。","SafetyNotice","POST /worker/conversations/{id}/messages","失败保留联系方式草稿。"],
    ["T-09-02-CTL-14","安全提示确认","知晓线下沟通与付款风险。","点击我知道了。","后续记录非强制提示已读。","不得阻止继续发送。","SafetyNotice","POST /safety-notices/{id}/ack","失败仍允许本次发送。"],
    ["T-09-02-CTL-15","额外收费投诉","处理线下加价风险。","点击投诉入口。","后续创建携带消息证据的ComplaintCase草稿。","工单、消息引用和本人权限校验。","ComplaintCase","POST /complaints","失败保留投诉草稿。"],
    ["T-09-02-CTL-16","举报/长按菜单","举报、删除本地记录或查看消息操作。","长按消息。","后续打开会话内菜单。","按消息归属和时限展示。","Message","GET /messages/{id}/actions","失败关闭菜单。"],
    ["T-09-02-CTL-17","平台支持","在只读或异常时联系平台。","点击平台支持。","后续创建携带会话和工单编号的支持入口。","最小披露信息。","Conversation","POST /support-conversations","失败显示支持编号。"]
  ]),
  "T-10": controls("T-10", [
    ["T-10-CTL-01","在线/接单状态","查看当前在线、休息或受限状态。","点击状态。","后续进入T-13对应设置。","已接工单不受暂停新派单影响。","WorkerOnlineStatus","GET /workers/me/online-status","失败保留上次状态。"],
    ["T-10-CTL-02","个人身份卡","查看公开名称、评分和认证。","点击身份卡。","后续进入T-12。","敏感字段脱敏。","WorkerProfile","GET /workers/me","失败保留摘要。"],
    ["T-10-CTL-03","资料完整度","查看缺失资料和影响。","点击完整度。","后续进入T-12缺口位置。","缺口版本最新。","WorkerProfile","GET /workers/me/completeness","失败保留进度。"],
    ["T-10-CTL-04","工作台导航","进入工作台。","点击工作台。","后续进入T-02。","认证有效。","WorkerNavigation","client route T-02","失败停留当前页。"],
    ["T-10-CTL-05","订单导航","进入订单列表。","点击订单。","后续进入T-04。","认证有效。","WorkerNavigation","client route T-04","失败停留当前页。"],
    ["T-10-CTL-06","消息导航","进入消息中心。","点击消息。","后续进入T-09-01。","会话权限有效。","WorkerNavigation","client route T-09-01","失败停留当前页。"],
    ["T-10-CTL-07","我的导航","确认当前我的入口。","点击我的。","后续保持T-10。","认证有效。","WorkerNavigation","client route T-10","失败保持当前页。"],
    ["T-10-CTL-08","收入结算","查看履约收入。","点击收入结算。","后续进入T-11。","收入权限有效。","WorkerIncomeLedger","client route T-11","失败保留摘要。"],
    ["T-10-CTL-09","资料与资质","维护公开主页和证书。","点击资料资质。","后续进入T-12。","认证有效。","WorkerProfile","client route T-12","失败停留当前页。"],
    ["T-10-CTL-10","服务区域与工种","维护派单能力设置。","点击服务设置。","后续进入T-13。","受限时只读对应字段。","WorkerSkillSetting","client route T-13","失败停留当前页。"],
    ["T-10-CTL-11","接单时间","维护排班与临时休息。","点击接单时间。","后续进入T-13排班区。","已接工单不可静默取消。","AvailabilitySchedule","client route T-13","失败停留当前页。"],
    ["T-10-CTL-12","评价与申诉","查看评价、投诉和违规。","点击评价申诉。","后续进入T-14。","只显示本人记录。","AppealRequest","client route T-14","失败保留提醒。"],
    ["T-10-CTL-13","客服帮助","获取平台支持。","点击客服帮助。","后续进入T-09-02客服场景。","最小披露上下文。","Conversation","POST /support-conversations","失败展示客服编号。"],
    ["T-10-CTL-14","账号设置/退出","管理登录与退出。","点击账号设置。","后续打开设置和退出确认。","有施工中任务时提示影响，不直接注销。","AuthSession","GET /worker/account-settings","失败保持会话。"]
  ]),
  "T-11": controls("T-11", [
    ["T-11-CTL-01","周期筛选","切换今日、本月和累计口径。","点击周期。","后续刷新统计与账本。","时区和权限校验。","WorkerIncomeLedger","GET /worker/income/summary?period=","失败保留原周期。"],
    ["T-11-CTL-02","收入统计","查看可结算、冻结和待扣款。","点击统计项。","后续筛选对应账本。","金额精确到分。","WorkerIncomeLedger","GET /worker/income/summary","失败保留上次快照。"],
    ["T-11-CTL-03","可结算金额","理解当前可申请结算余额。","点击可结算。","后续展示资格和批次。","无争议且达到规则节点。","SettlementBatch","GET /worker/settlements/eligibility","失败不承诺到账。"],
    ["T-11-CTL-04","冻结金额","查看验收、售后或争议冻结原因。","点击冻结。","后续筛选冻结条目。","冻结原因和版本可追溯。","WorkerIncomeLedger","GET /worker/income/ledger?status=frozen","失败保留金额。"],
    ["T-11-CTL-05","账本筛选","按状态、工单和日期筛选。","打开筛选。","后续更新账本。","日期和状态合法。","IncomeLedgerFilter","GET /worker/income/ledger","失败保留条件。"],
    ["T-11-CTL-06","工单收入条目","查看具体服务单收入。","点击账本行。","后续展开金额组成并关联T-05。","本人参与工单。","WorkerIncomeLedger","GET /worker/income/ledger/{id}","失败保留摘要。"],
    ["T-11-CTL-07","平台服务费快照","查看默认8%扣费版本。","点击服务费。","后续展示规则快照。","比例以工单快照为准且可配置。","PlatformFeeRuleSnapshot","GET /fee-rule-snapshots/{id}","失败显示快照编号。"],
    ["T-11-CTL-08","增项收入","核对平台内增项收入。","点击增项明细。","后续显示已确认增项。","仅计平台支付成功项目。","WorkerIncomeLedger","GET /worker/income/ledger/{id}/additions","失败保留总额。"],
    ["T-11-CTL-09","退款/售后扣减","查看净额冲减责任。","点击扣减。","后续显示责任和净额试算。","不可擅自承诺最终金额。","RefundRequest","GET /worker/income/deductions/{id}","争议时保留申诉入口。"],
    ["T-11-CTL-10","结算状态","查看预计、冻结、可结算、结算中或到账。","点击状态。","后续展示状态机与时间。","状态版本一致。","SettlementBatch","GET /worker/settlements/{id}","失败保留上次状态。"],
    ["T-11-CTL-11","收款账户","查看脱敏银行卡/微信零钱。","点击账户。","后续进入账户审核界面。","实名同主体且敏感字段脱敏。","WithdrawalAccount","GET /worker/payout-accounts","失败不回显完整账号。"],
    ["T-11-CTL-12","对账单","下载或查看结算账单。","点击对账单。","后续生成当前周期账单。","金额、条目和权限校验。","SettlementBatch","GET /worker/settlement-statements","失败保留筛选。"],
    ["T-11-CTL-13","结算历史","查看历史批次与到账结果。","点击历史。","后续加载批次列表。","分页和权限校验。","SettlementBatch","GET /worker/settlements","失败保留当前摘要。"],
    ["T-11-CTL-14","申请结算","提交可结算余额。","点击申请结算。","后续创建SettlementBatch。","资格、金额、账户和幂等校验。","SettlementBatch","POST /worker/settlements","未知结果先查询。"],
    ["T-11-CTL-15","到账失败重试","修正账户后重试。","点击重试。","后续复用结算批次。","账户已恢复且防重复。","SettlementBatch","POST /worker/settlements/{id}:retry","失败保留原因。"],
    ["T-11-CTL-16","账户异常审核","处理账户风控或实名问题。","点击去审核。","后续提交账户复核材料。","本人和最小材料校验。","WithdrawalAccount","POST /worker/payout-accounts/{id}/review","失败保留材料草稿。"],
    ["T-11-CTL-17","收入客服","处理金额或结算争议。","点击平台客服。","后续创建带账本条目的会话。","最小披露金额数据。","Conversation","POST /support-conversations","失败显示支持编号。"]
  ]),
  "T-12": controls("T-12", [
    ["T-12-CTL-01","头像","设置公开头像。","点击头像上传。","后续创建待审核媒体。","格式、人脸/隐私和大小校验。","WorkerPublicProfile","POST /worker/profile/avatar","失败保留本地预览。"],
    ["T-12-CTL-02","公开名称","维护用户端展示名称。","编辑名称。","后续提交审核。","长度、违规词和身份一致性校验。","WorkerPublicProfile","PATCH /worker/public-profile","失败保留草稿。"],
    ["T-12-CTL-03","个人介绍","展示工艺经验与服务风格。","编辑介绍。","后续更新公开资料草稿。","长度和隐私校验。","WorkerPublicProfile","PATCH /worker/public-profile","失败保留草稿。"],
    ["T-12-CTL-04","手机号摘要","查看平台绑定的脱敏手机号。","点击手机号。","后续进入安全验证。","用户端永不公开。","WorkerProfile","GET /worker/profile/phone","失败仅显示脱敏值。"],
    ["T-12-CTL-05","实名状态","查看平台审核实名。","点击实名摘要。","后续展示认证状态，不显示证件原件。","仅本人可见。","WorkerProfile","GET /worker/identity/status","失败保留状态。"],
    ["T-12-CTL-06","技能标签","展示已审核公开技能。","编辑标签。","后续引用T-13技能设置。","仅通过技能可公开。","WorkerSkill","GET /worker/skills","失败保留现有标签。"],
    ["T-12-CTL-07","从业年限","维护公开经验年限。","选择年限。","后续提交资料审核。","范围0—50年且合理。","WorkerProfile","PATCH /worker/profile/experience","失败恢复原值。"],
    ["T-12-CTL-08","作品案例","新增、排序或下架作品。","点击作品。","后续管理PortfolioItem。","隐去住址、人脸和联系方式。","PortfolioItem","POST /worker/portfolio-items","失败保留上传队列。"],
    ["T-12-CTL-09","新增证书","添加工种资格材料。","点击新增证书。","后续创建WorkerQualification。","类型、有效期、清晰度和主体校验。","WorkerQualification","POST /worker/qualifications","失败保留草稿。"],
    ["T-12-CTL-10","证书续期","续期即将过期证书。","点击续期。","后续创建新版本。","旧证书与新材料关联。","WorkerQualification","POST /worker/qualifications/{id}:renew","失败保留旧状态。"],
    ["T-12-CTL-11","证书状态","查看审核中、通过或驳回。","点击证书。","后续展示版本和原因。","敏感原件仅本人可见。","WorkerQualification","GET /worker/qualifications/{id}","失败保留标签。"],
    ["T-12-CTL-12","评分摘要","查看公开评分和完成单量。","点击评分。","后续进入T-14。","聚合口径一致。","WorkerRatingSummary","GET /workers/me/ratings/summary","失败保留快照。"],
    ["T-12-CTL-13","公开主页预览","查看用户端实际可见字段。","点击预览。","后续打开脱敏主页预览。","不得包含手机号、微信、证件或精确坐标。","WorkerPublicProfile","GET /workers/me/public-preview","失败保留字段清单。"],
    ["T-12-CTL-14","保存资料","提交当前资料版本。","点击保存。","后续创建审核版本或直接保存允许字段。","字段、权限和幂等校验。","WorkerProfile","POST /worker/profile:submit","未知结果先查询。"],
    ["T-12-CTL-15","上传重试","恢复头像、作品或证书上传。","点击重试。","后续复用文件哈希。","避免重复材料。","UploadAttempt","POST /uploads/{id}:retry","继续失败保留本地预览。"],
    ["T-12-CTL-16","驳回原因","定位审核驳回字段。","点击原因。","后续聚焦待修正资料。","原因与当前版本一致。","WorkerQualification","GET /worker/profile/review-result","失败保留原因摘要。"]
  ]),
  "T-13": controls("T-13", [
    ["T-13-CTL-01","服务城市与区域","设置平台派单覆盖片区。","选择城市和片区。","后续更新ServiceAreaRule草稿。","平台开通范围和冲突校验。","ServiceAreaRule","PUT /worker/service-areas","失败保留草稿。"],
    ["T-13-CTL-02","1公里模糊说明","理解用户端供给展示边界。","点击说明。","后续展示隐私规则。","不公开精确位置或轨迹。","ServiceAreaRule","GET /worker/location-visibility-policy","失败保留本地说明。"],
    ["T-13-CTL-03","最大服务距离","设置本人可达距离。","调整距离。","后续更新派单半径。","不超过平台区域上限。","ServiceAreaRule","PATCH /worker/service-radius","失败恢复原值。"],
    ["T-13-CTL-04","工种技能","启用已审核技能或申请新增。","选择工种。","后续更新WorkerSkillSetting。","未审核技能不可参与派单。","WorkerSkillSetting","PUT /worker/skill-settings","失败保留选择。"],
    ["T-13-CTL-05","可承接类型","设置商品安装、量房或维修类型。","选择类型。","后续更新能力标签。","与技能和资质匹配。","WorkerSkillSetting","PATCH /worker/skill-settings/service-types","失败恢复原设置。"],
    ["T-13-CTL-06","每周可约时间","设置常规排班。","编辑时段。","后续更新AvailabilitySchedule。","时段合法且不冲突。","AvailabilitySchedule","PUT /worker/availability","失败保留草稿。"],
    ["T-13-CTL-07","临时休息","暂停新派单。","设置休息时间。","后续更新WorkerOnlineStatus。","不得影响已接工单履约。","WorkerOnlineStatus","POST /worker/rest-periods","失败恢复原状态。"],
    ["T-13-CTL-08","并发工单上限","控制同时履约数量。","调整上限。","后续更新接单容量。","范围与评分/工种规则匹配。","DispatchPreference","PATCH /worker/dispatch-preferences/capacity","失败恢复原值。"],
    ["T-13-CTL-09","定位权限","管理匹配与签到定位。","点击定位状态。","后续按需请求或打开系统设置。","说明用途，不持续采集。","PermissionGrant","POST /worker/location-consents","拒绝时保留手动恢复。"],
    ["T-13-CTL-10","派单偏好","声明可接受时段和任务偏好。","选择偏好。","后续更新DispatchPreference。","偏好不等于保证派单。","DispatchPreference","PUT /worker/dispatch-preferences","失败保留草稿。"],
    ["T-13-CTL-11","保存设置","提交区域、技能和排班。","点击保存。","后续写入版本化设置。","冲突、权限和幂等校验。","WorkerSkillSetting","POST /worker/settings:save","未知结果先查询。"],
    ["T-13-CTL-12","保存重试","恢复网络失败。","点击重试。","后续复用原幂等键。","不得重复创建排班。","WorkerSkillSetting","POST /worker/settings:retry","继续失败保留草稿。"],
    ["T-13-CTL-13","区域冲突定位","定位跨区时段冲突。","点击冲突。","后续聚焦区域或排班。","冲突与当前草稿一致。","ServiceAreaRule","GET /worker/settings/conflicts","失败保留摘要。"],
    ["T-13-CTL-14","技能审核状态","查看新增技能审核。","点击待审核技能。","后续进入T-12资质状态。","仅显示本人申请。","WorkerSkillSetting","GET /worker/skills/reviews","失败保留标签。"],
    ["T-13-CTL-15","在线状态","切换在线、休息或暂停接单。","点击状态。","后续更新WorkerOnlineStatus。","暂停不影响已接工单。","WorkerOnlineStatus","PUT /workers/me/online-status","失败恢复原状态。"],
    ["T-13-CTL-16","平台支持","处理区域、技能或派单问题。","点击平台支持。","后续创建带设置版本的会话。","最小披露设置数据。","Conversation","POST /support-conversations","失败显示支持编号。"]
  ]),
  "T-14": controls("T-14", [
    ["T-14-CTL-01","综合评分","查看总分和趋势。","点击综合评分。","后续展开计算口径。","按有效评价聚合。","WorkerRatingSummary","GET /workers/me/ratings/summary","失败保留快照。"],
    ["T-14-CTL-02","维度分","查看准时、工艺、沟通和规范。","点击维度。","后续筛选相关评价。","维度口径一致。","WorkerRatingSummary","GET /workers/me/ratings/dimensions","失败保留分数。"],
    ["T-14-CTL-03","评价筛选","按星级、工种和时间查看。","打开筛选。","后续更新评价列表。","筛选范围合法。","RatingFilter","GET /workers/me/ratings","失败保留条件。"],
    ["T-14-CTL-04","评价记录","查看用户评价与平台标签。","点击评价。","后续展开完整RatingRecord。","用户评价不可编辑。","RatingRecord","GET /ratings/{id}","失败保留摘要。"],
    ["T-14-CTL-05","关联工单","核对评价对应履约任务。","点击工单。","后续进入T-05或T-08摘要。","本人参与且权限有效。","ServiceWorkOrder","GET /worker/work-orders/{id}","失败保留编号。"],
    ["T-14-CTL-06","公开解释","对评价提交一次公开说明。","点击解释。","后续创建解释草稿。","内容合规且不泄露用户信息。","RatingRecord","POST /ratings/{id}/worker-replies","失败保留草稿。"],
    ["T-14-CTL-07","评价申诉","对事实错误评价申请复核。","点击申诉。","后续创建AppealRequest。","时限、原因和证据校验。","AppealRequest","POST /rating-appeals","失败保留申诉草稿。"],
    ["T-14-CTL-08","投诉案件","查看线下加价、爽约等投诉。","点击案件。","后续展开ComplaintCase。","仅本人相关案件。","ComplaintCase","GET /worker/complaints/{id}","失败保留状态。"],
    ["T-14-CTL-09","投诉证据","查看消息、照片与平台记录。","点击证据。","后续展示脱敏证据链。","权限和隐私校验。","WorkEvidence","GET /worker/complaints/{id}/evidence","失败保留证据清单。"],
    ["T-14-CTL-10","处理时间线","查看受理、调查、决定和申诉。","展开时间线。","后续加载审计事件。","事件不可篡改且按权限脱敏。","ComplaintCase","GET /worker/complaints/{id}/timeline","失败保留关键节点。"],
    ["T-14-CTL-11","违规记录","查看违规类型、依据和状态。","点击违规记录。","后续展开ViolationRecord。","只显示本人记录。","ViolationRecord","GET /worker/violations/{id}","失败保留摘要。"],
    ["T-14-CTL-12","扣分/冻结说明","理解影响范围与生效时间。","点击处罚说明。","后续展示平台决定。","必须有依据、范围和时限。","ViolationRecord","GET /worker/violations/{id}/decision","失败保留决定编号。"],
    ["T-14-CTL-13","违规申诉","提交解释和反证。","点击申诉。","后续创建AppealRequest。","时限、身份、原因和证据校验。","AppealRequest","POST /violation-appeals","失败保留草稿。"],
    ["T-14-CTL-14","重新加载","恢复评价/案件数据失败。","点击重试。","后续复用筛选和游标。","避免并发重复请求。","RatingRecord","GET /workers/me/reputation:retry","继续失败保留摘要。"],
    ["T-14-CTL-15","平台客服","咨询评价、投诉或处罚。","点击客服。","后续进入T-09-02客服会话。","最小披露案件信息。","Conversation","POST /support-conversations","失败显示支持编号。"],
    ["T-14-CTL-16","整改/售后摘要","查看关联整改或售后任务。","点击关联摘要。","后续进入对应T-05/T-08任务。","不复制履约详情。","RemediationRound","GET /worker/remediations/{id}","失败保留摘要。"]
  ])
};

tui3ControlAnnotations["T-11"].push(...controls("T-11", [["T-11-CTL-18","返回我的","返回师傅端个人经营聚合页。","点击页面头部返回。","后续返回 T-10 并保持经营提醒上下文。","确认来源页面与会话状态。","WorkerProfile","客户端路由 T-10","路由失败保留当前收入筛选与滚动位置。"]]));
tui3ControlAnnotations["T-12"].push(...controls("T-12", [["T-12-CTL-17","返回我的","返回师傅端个人经营聚合页。","点击页面头部返回。","后续返回 T-10 并保持资料审核提示。","确认来源页面与未保存草稿。","WorkerProfile","客户端路由 T-10","路由失败保留资料草稿与当前页。"]]));
tui3ControlAnnotations["T-13"].push(...controls("T-13", [["T-13-CTL-17","返回我的","返回师傅端个人经营聚合页。","点击页面头部返回。","后续返回 T-10 并保持接单状态摘要。","确认来源页面与未保存设置。","WorkerOnlineStatus","客户端路由 T-10","路由失败保留设置草稿与当前页。"]]));
tui3ControlAnnotations["T-14"].push(...controls("T-14", [["T-14-CTL-17","返回我的","返回师傅端个人经营聚合页。","点击页面头部返回。","后续返回 T-10 并保持案件提醒。","确认来源页面与申诉草稿。","WorkerProfile","客户端路由 T-10","路由失败保留案件上下文与当前页。"]]));

export const tui3ScenarioSeeds = Object.fromEntries(Object.entries(tui3PageDefinitions).map(([pageId,page]) => [pageId,
  Object.fromEntries(page.scenarios.map((scenario) => [scenario.id,{workerId:"WK-CD-0236",reviewState:scenario.id}]))
]));

export const tui3Entities = [
  {id:"CONV-WK-0418",type:"Conversation",status:"active"},{id:"MSG-WK-0418-18",type:"Message",status:"visual-only"},{id:"MATT-WK-0418-03",type:"MessageAttachment",status:"draft"},
  {id:"WPROF-0236",type:"WorkerProfile",completeness:92},{id:"WPUB-0236",type:"WorkerPublicProfile",publicName:"周明远师傅"},{id:"WQUAL-0236-CAB",type:"WorkerQualification",status:"verified"},
  {id:"SAR-0236-CD",type:"ServiceAreaRule",city:"成都"},{id:"WSS-0236",type:"WorkerSkillSetting",status:"active"},{id:"DPREF-0236",type:"DispatchPreference",capacity:3},
  {id:"WIL-0236-0801",type:"WorkerIncomeLedger",currency:"CNY"},{id:"SB-260801-0236",type:"SettlementBatch",status:"eligible"},
  {id:"RATING-0418-01",type:"RatingRecord",score:5},{id:"CC-260801-018",type:"ComplaintCase",status:"reviewing"},{id:"VR-260729-006",type:"ViolationRecord",status:"appealable"},
  {id:"APPEAL-260801-09",type:"AppealRequest",status:"reviewing"},{id:"UC-0236",type:"UnreadCounter",count:6},{id:"SN-WK-CONTACT-01",type:"SafetyNotice",status:"visual-only"}
];

export const tui3IdMigrations = [{
  legacyId:"T-09",replacements:["T-09-01","T-09-02"],strategy:"alias-to-first-persistent-page",aliasTarget:"T-09-01",
  note:"旧消息节点拆为会话列表和会话详情两个持久任务页；未读、空态、发送失败、只读和历史失败继续作为同页场景。"
}];
