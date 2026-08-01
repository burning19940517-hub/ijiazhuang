const deferredEffects = ["product-interaction-deferred", "no-backend-write", "no-real-auth-location-dispatch"];

function controls(pageId, rows) {
  return rows.map(([id, label, purpose, userAction, expectedResult, validation, dataObject, futureInterface, recovery]) => ({
    id, pageId, label, type: "material-control", purpose, userAction, expectedResult, validation, dataObject,
    futureInterface, sideEffects: deferredEffects, recovery, currentStatus: "interaction-pending"
  }));
}

export const tui1PageDefinitions = {
  "T-01-01": {
    id: "T-01-01", name: "师傅登录与身份选择", prdMapping: "旧 T-01 登录职责", module: "身份与入驻", role: "待入驻师傅、已认证师傅、账号受限师傅", priority: "P0",
    objective: "让师傅明确进入服务者身份，以微信或手机号恢复会话，并在公开用户端与师傅端之间安全切换。",
    entry: "师傅端启动；用户端切换服务者身份；平台邀请链接", exits: ["T-01-02 入驻申请", "T-02 工作台", "切换 C-01 用户端", "平台客服（账号受限）"],
    objects: ["AuthSession", "WorkerIdentity", "ConsentRecord", "SecurityEvent"],
    regions: ["品牌与身份说明", "回流账号摘要", "微信/手机号登录", "协议与隐私", "用户端切换", "异常恢复"],
    rules: ["师傅身份与消费者身份可属于同一平台账号，但权限和工作数据隔离。", "登录不等于完成入驻，未认证账号只能进入申请或审核页。", "身份证、手机号、收款信息只脱敏展示。", "正式登录、授权、客服和身份切换均待串联。"],
    responsive: "375/390/430 使用单列登录卡；780 使用品牌说明与登录卡双栏；不显示师傅端一级 TabBar。",
    scenarios: [
      { id: "first-login", name: "首次登录", decision: "选择微信或手机号开始师傅入驻" },
      { id: "certified-return", name: "已认证回流", decision: "核对脱敏身份后进入工作台" },
      { id: "account-limited", name: "账号受限", decision: "查看可见原因并联系平台申诉" },
      { id: "login-failed", name: "登录失败", decision: "保留入口与账号线索后重试" }
    ]
  },
  "T-01-02": {
    id: "T-01-02", name: "入驻申请与实名认证/资质", prdMapping: "旧 T-01 入驻申请职责", module: "身份与入驻", role: "已登录待入驻师傅、补资料师傅", priority: "P0",
    objective: "分步收集最小必要实名、技能、资质、作品、服务能力和收款资料，支持草稿与可恢复校验。",
    entry: "T-01-01 首次登录；T-01-03 补充材料", exits: ["T-01-03 审核进度", "返回上一步", "保存草稿退出"],
    objects: ["WorkerApplication", "WorkerIdentity", "IdentityDocument", "WorkerSkill", "Qualification", "PortfolioItem", "ServiceArea", "AvailabilitySchedule", "WithdrawalAccount", "Draft"],
    regions: ["五步进度", "实名与证件", "技能/证书", "作品案例", "服务区域/时间", "收款账户与协议", "校验摘要"],
    rules: ["身份证、人脸核验与收款信息按需采集并仅脱敏回显。", "服务区域和时间用于平台派单，不生成公开精确轨迹。", "作品需隐去住址、人脸和联系方式。", "资料暂存、OCR、上传和提交均使用幂等与草稿恢复。", "提交申请不等于审核通过。"],
    responsive: "手机单列分步表单，关键摘要置顶；780 将步骤导航与当前表单并列；材料卡允许换行且无横向滚动。",
    scenarios: [
      { id: "new-application", name: "新申请", decision: "按步骤完成最小必要资料" },
      { id: "draft-saved", name: "资料暂存", decision: "从上次草稿继续且核对过期材料" },
      { id: "ocr-failed", name: "证件识别失败", decision: "重新拍摄或手动核对，不丢其他资料" },
      { id: "qualification-missing", name: "资质缺失", decision: "补充必需证书或移除对应工种" },
      { id: "area-conflict", name: "服务区冲突", decision: "调整半径或排班覆盖范围" },
      { id: "validation-blocked", name: "提交校验阻断", decision: "逐项修正实名、账户和协议问题" }
    ]
  },
  "T-01-03": {
    id: "T-01-03", name: "入驻审核进度与结果", prdMapping: "旧 T-01 审核结果职责", module: "身份与入驻", role: "已提交入驻申请的师傅", priority: "P0",
    objective: "持续呈现审核状态、材料缺口、结果原因和申诉恢复路径，避免把状态拆成独立页面。",
    entry: "T-01-02 提交申请；登录回流；平台审核通知", exits: ["T-01-02 补充材料", "T-02 工作台（通过后）", "平台客服/申诉"],
    objects: ["WorkerApplication", "ReviewDecision", "Qualification", "SecurityEvent", "AppealRequest"],
    regions: ["状态总览", "审核时间线", "材料清单", "原因与整改", "通过后能力", "客服申诉"],
    rules: ["审核中不可进入接单工作台。", "补件不覆盖已通过材料，保留每次版本与审核记录。", "拒绝和冻结展示可公开原因、申诉时限与材料要求。", "通过只开通已审核工种和服务区域。"],
    responsive: "手机以状态卡、时间线和材料清单纵向排列；780 将时间线与结果说明双栏展示。",
    scenarios: [
      { id: "reviewing", name: "审核中", decision: "查看预计时长并等待平台结果" },
      { id: "supplement-needed", name: "需补充材料", decision: "按缺口补件并保留已审材料" },
      { id: "approved", name: "已通过", decision: "核对开通工种与区域后进入工作台" },
      { id: "rejected", name: "被拒绝", decision: "查看原因后重新申请或申诉" },
      { id: "frozen", name: "账号冻结", decision: "停止接单并通过平台复核恢复" }
    ]
  },
  "T-02": {
    id: "T-02", name: "工作台", prdMapping: "PRD T-02", module: "工作台与派单", role: "已认证量房/安装师傅", priority: "P0",
    objective: "让师傅在户外快速看清在线状态、定向派单、今日行程、履约异常和经营摘要。",
    entry: "师傅端一级导航工作台；登录回流；派单/异常通知", exits: ["T-03 派单详情", "T-04 订单列表", "T-09-01 消息中心", "T-10 我的"],
    objects: ["WorkerOnlineStatus", "DispatchOffer", "AvailabilitySchedule", "ServiceOrderSummary", "ActionReminder", "WorkerRatingSummary", "IncomeSummary"],
    regions: ["身份与在线状态", "今日概览", "待接派单", "今日行程", "施工中", "整改/售后", "消息/收入/我的", "师傅端一级导航"],
    rules: ["只展示平台定向派单，不存在公开抢单大厅。", "在线、休息、暂停接单和定位授权分别表达。", "定位仅用于必要匹配与履约，用户端只见1公里模糊信息。", "工作台摘要不替代正式订单、收入和消息页面。", "全部业务动作待后续统一串联。"],
    responsive: "手机采用高对比任务卡与底部四栏导航；780 使用概览/任务双栏；导航严格包含在手机画布内。",
    scenarios: [
      { id: "busy-normal", name: "正常繁忙", decision: "优先处理临期派单与首个上门任务" },
      { id: "no-tasks", name: "暂无任务", decision: "保持在线或调整服务状态和排班" },
      { id: "location-off", name: "定位关闭", decision: "理解匹配影响并按需开启定位" },
      { id: "permission-limited", name: "接单权限受限", decision: "查看限制范围并完成平台要求" },
      { id: "timeout-risk", name: "存在超时任务", decision: "立即处理派单和履约异常" }
    ]
  },
  "T-03": {
    id: "T-03", name: "平台派单详情与接单确认", prdMapping: "PRD T-03（稳定 ID 保留）", module: "工作台与派单", role: "收到定向 DispatchOffer 的已认证师傅", priority: "P0",
    objective: "在截止前提供履约必要信息、冲突、平台统一价格与预计收入，支持可审计的接受或拒绝决定。",
    entry: "T-02 待接派单；平台推送通知", exits: ["返回 T-02", "已接受后的预约/履约任务（后续）", "拒绝/失效结果"],
    objects: ["DispatchOffer", "DispatchDecision", "ServiceRequest", "ServiceOrderSummary", "ApproximateLocation", "WorkerSkill", "AvailabilitySchedule", "IncomeEstimate", "PlatformFeeRuleSnapshot"],
    regions: ["派单状态与倒计时", "脱敏用户/订单", "距离与预约", "技能与现场信息", "平台统一价格", "收入与8%服务费", "责任/收费规则", "接受与拒绝"],
    rules: ["平台按服务类型、区域、技能、评分、档期和订单约束定向派单。", "接单前仅展示履约必要信息，联系方式在接单后按权限开放。", "师傅可接受或选择原因拒绝，不得私自转单。", "安装费由平台统一定价；禁止线下加价或额外收费，增项后续必须线上申请。", "平台服务费默认8%，以订单规则快照为准且后台可配置。"],
    responsive: "手机把倒计时、冲突和收入置于首屏决策区，底部决策栏位于手机容器内；780 双栏展示任务与费用规则。",
    scenarios: [
      { id: "pending", name: "待接单", decision: "核对时间、技能、价格后接受或拒绝" },
      { id: "near-timeout", name: "即将超时", decision: "在倒计时结束前做出决定" },
      { id: "schedule-conflict", name: "技能/时间冲突", decision: "拒绝并选择真实原因，不私自转单" },
      { id: "accepted", name: "已接受", decision: "查看平台允许的预约与后续入口" },
      { id: "rejected", name: "已拒绝", decision: "确认原因已记录并返回工作台" },
      { id: "withdrawn", name: "平台撤回/失效", decision: "停止操作并查看平台说明" }
    ]
  }
};

export const tui1ControlAnnotations = {
  "T-01-01": controls("T-01-01", [
    ["T-01-01-CTL-01","微信登录","建立或恢复师傅身份会话。","点击微信登录。","后续发起按需授权并创建 AuthSession。","已同意协议；防止消费者身份误合并。","AuthSession","POST /worker/auth/wechat-sessions","拒绝或失败时保留手机号入口。"],
    ["T-01-01-CTL-02","手机号登录","通过验证码建立师傅会话。","点击手机号登录。","后续进入验证码步骤。","手机号格式、验证码和风控通过。","WorkerIdentity","POST /worker/auth/phone-sessions","失败保留脱敏号码和重试。"],
    ["T-01-01-CTL-03","服务者身份说明","理解师傅端权限与公开范围。","点击身份说明。","后续展开服务者身份和隐私边界。","不得泄露风控和敏感字段。","WorkerIdentity","GET /worker/identity-guide","失败保留本地说明。"],
    ["T-01-01-CTL-04","协议同意","记录师傅协议与隐私政策版本。","勾选同意。","后续形成 ConsentRecord。","必须主动同意有效版本。","ConsentRecord","POST /worker/consents","失败保留选择并重新加载协议。"],
    ["T-01-01-CTL-05","师傅协议","查看权责、收费和违规规则。","点击师傅协议。","后续打开协议详情。","显示版本与生效日期。","ConsentRecord","GET /agreements/worker","失败保留规则摘要。"],
    ["T-01-01-CTL-06","隐私政策","查看身份、位置和材料用途。","点击隐私政策。","后续展示最小收集范围。","用途与撤回路径清晰。","ConsentRecord","GET /agreements/privacy","失败保留摘要和客服入口。"],
    ["T-01-01-CTL-07","切换用户端","切换为消费者公开浏览身份。","点击切换用户端。","后续进入 C-01，不携带师傅工作权限。","身份上下文隔离。","AuthSession","POST /auth/context-switch","失败保留当前端。"],
    ["T-01-01-CTL-08","回流身份卡","核对已认证师傅的脱敏身份。","点击继续工作。","后续恢复授权范围并进入 T-02。","身份有效且未受限。","WorkerIdentity","GET /worker/me","失败返回登录并保留错误码。"],
    ["T-01-01-CTL-09","登录重试","恢复网络或服务失败。","点击重试。","后续使用原幂等键再次登录。","不得重复创建身份。","AuthSession","POST /worker/auth/sessions:retry","继续失败时保留入口。"],
    ["T-01-01-CTL-10","账号申诉","处理账号受限。","点击联系客服申诉。","后续创建携带限制编号的客服请求。","本人身份与最小材料校验。","SecurityEvent","POST /worker/account-appeals","失败展示工单编号与重试。"]
  ]),
  "T-01-02": controls("T-01-02", [
    ["T-01-02-CTL-01","步骤导航","查看并切换允许返回的入驻步骤。","点击步骤。","后续载入对应草稿区。","未完成前置校验时禁止越级提交。","WorkerApplication","GET /worker-applications/{id}","失败保留当前步骤。"],
    ["T-01-02-CTL-02","真实姓名与人脸核验","建立实名主体。","填写姓名并发起核验。","后续写入脱敏 WorkerIdentity。","姓名、证件主体和本人活体一致。","WorkerIdentity","POST /worker/identity-verifications","失败保留非敏感字段。"],
    ["T-01-02-CTL-03","身份证正反面","采集实名审核材料。","拍摄或上传证件。","后续生成加密 IdentityDocument。","清晰度、有效期、四角完整和权限通过。","IdentityDocument","POST /worker/identity-documents","识别失败允许重拍或手动核对。"],
    ["T-01-02-CTL-04","证件识别重试","恢复 OCR 失败。","点击重新识别。","后续复用原上传件或重新拍摄。","文件未过期且不重复建档。","IdentityDocument","POST /worker/identity-documents:retry-ocr","再次失败转人工核验。"],
    ["T-01-02-CTL-05","工种选择","声明量房、柜体、墙板、水电等工种。","选择工种。","后续创建 WorkerSkill 草稿。","与资质、服务经验和平台目录匹配。","WorkerSkill","PUT /worker-applications/{id}/skills","失败保留上次选择。"],
    ["T-01-02-CTL-06","技能证书","上传工种必要证书。","上传或删除证书。","后续形成 Qualification 版本。","类型、有效期、真实性和工种要求。","Qualification","POST /worker/qualifications","失败保留上传队列和缺口。"],
    ["T-01-02-CTL-07","从业年限","补充技能经验信息。","选择年限。","后续更新技能档案草稿。","范围0—50年且与实名年龄合理。","WorkerSkill","PATCH /worker-applications/{id}/skills","异常时定位字段。"],
    ["T-01-02-CTL-08","作品案例","证明真实施工能力。","上传作品与说明。","后续创建待审核 PortfolioItem。","隐去住址、人脸、电话和微信。","PortfolioItem","POST /worker/portfolio-items","失败保留本地草稿和上传进度。"],
    ["T-01-02-CTL-09","服务城市与区域","声明可接单区域。","选择城市和片区。","后续保存 ServiceArea。","在平台开通城市内且不重叠冲突。","ServiceArea","PUT /worker-applications/{id}/service-areas","冲突时展示调整建议。"],
    ["T-01-02-CTL-10","服务半径","设置平台匹配半径。","调整半径。","后续更新服务能力范围。","不生成用户可见精确住址或轨迹。","ServiceArea","PATCH /worker-applications/{id}/service-radius","失败恢复原半径。"],
    ["T-01-02-CTL-11","可服务时间","设置常规可约时间段。","选择日期和时段。","后续写入 AvailabilitySchedule。","时段合法且与服务区可达性一致。","AvailabilitySchedule","PUT /worker/availability-drafts","冲突时保留其他时段。"],
    ["T-01-02-CTL-12","收款账户","绑定脱敏银行卡或微信零钱。","填写并验证账户。","后续形成待审核 WithdrawalAccount。","实名同主体、格式和风控通过。","WithdrawalAccount","POST /worker/payout-accounts","失败不回显完整账号。"],
    ["T-01-02-CTL-13","保存草稿","暂存当前入驻进度。","点击保存草稿。","后续写入版本化 Draft。","使用幂等键并校验草稿归属。","Draft","PUT /worker-applications/{id}/draft","失败保留本地输入。"],
    ["T-01-02-CTL-14","提交入驻申请","提交完整资料进入审核。","点击提交。","后续冻结本版本并进入 T-01-03。","实名、必需资质、区域、账户和协议均通过。","WorkerApplication","POST /worker-applications/{id}:submit","未知结果先查询，禁止重复提交。"],
    ["T-01-02-CTL-15","校验问题定位","快速找到阻断字段。","点击问题项。","后续滚动并聚焦对应表单区。","问题与当前草稿版本一致。","WorkerApplication","GET /worker-applications/{id}/validation","失败保留问题摘要。"]
  ]),
  "T-01-03": controls("T-01-03", [
    ["T-01-03-CTL-01","审核状态总览","查看当前结果和下一步。","点击状态卡。","后续展开审核决定摘要。","只展示本人申请。","WorkerApplication","GET /worker-applications/{id}/status","失败保留上次状态与刷新入口。"],
    ["T-01-03-CTL-02","审核时间线","核对提交、初审、复核和结果。","展开时间线。","后续加载不可篡改审核事件。","事件按权限脱敏。","ReviewDecision","GET /worker-applications/{id}/timeline","失败保留关键节点。"],
    ["T-01-03-CTL-03","材料清单","查看各材料审核结论。","点击材料项。","后续展示版本、结论和公开原因。","敏感原件仅本人可见。","Qualification","GET /worker-applications/{id}/materials","失败保留状态标签。"],
    ["T-01-03-CTL-04","补充材料","按缺口创建新材料版本。","点击去补充。","后续进入 T-01-02 对应步骤。","只修改缺口，不覆盖已通过材料。","WorkerApplication","POST /worker-applications/{id}/supplements","失败保留缺口和截止时间。"],
    ["T-01-03-CTL-05","进入工作台","审核通过后开始工作。","点击进入工作台。","后续进入 T-02。","申请已通过且账号未冻结。","WorkerIdentity","GET /worker/access","失败返回审核页并说明限制。"],
    ["T-01-03-CTL-06","重新申请","针对可修正拒绝原因重新提交。","点击重新申请。","后续创建引用原申请的新草稿。","在允许窗口且原因可整改。","WorkerApplication","POST /worker-applications/{id}:reapply","失败保留拒绝结论。"],
    ["T-01-03-CTL-07","发起申诉","对拒绝或冻结提交复核。","点击申诉。","后续创建 AppealRequest。","申诉时限、身份和材料校验。","AppealRequest","POST /worker/appeals","失败保留申诉草稿。"],
    ["T-01-03-CTL-08","联系平台客服","咨询审核或冻结原因。","点击联系客服。","后续创建带申请编号的会话。","最小披露申请数据。","Conversation","POST /support-conversations","失败展示申请编号与热线。"],
    ["T-01-03-CTL-09","刷新审核结果","获取最新审核状态。","点击刷新。","后续拉取最新版本。","防频繁请求和并发覆盖。","WorkerApplication","GET /worker-applications/{id}","失败保留旧状态并标注更新时间。"]
  ]),
  "T-02": controls("T-02", [
    ["T-02-CTL-01","在线状态","设置在线、休息或暂停接单。","点击状态开关。","后续更新 WorkerOnlineStatus。","认证有效且说明定位/排班影响。","WorkerOnlineStatus","PUT /workers/me/online-status","失败恢复原状态。"],
    ["T-02-CTL-02","定位授权","管理匹配与履约所需定位。","点击定位状态。","后续按需请求或打开系统权限。","说明用途，不采集无关轨迹。","PermissionGrant","POST /workers/me/location-consent","拒绝时允许查看任务但影响新派单。"],
    ["T-02-CTL-03","今日概览","查看待接、上门、施工和异常数量。","点击指标。","后续筛选对应任务。","只统计本人可见任务。","ActionReminder","GET /worker/dashboard/summary","失败保留上次更新时间。"],
    ["T-02-CTL-04","待接派单卡","查看平台定向 DispatchOffer。","点击派单卡。","后续进入 T-03。","派单仍有效且属于当前师傅。","DispatchOffer","GET /dispatch-offers/{id}","失效时回工作台刷新。"],
    ["T-02-CTL-05","今日行程","查看预约时间与模糊区域。","点击行程。","后续进入对应服务任务。","已接单且仅展示履约必要信息。","AvailabilitySchedule","GET /worker/itinerary/today","失败保留时间与联系客服。"],
    ["T-02-CTL-06","施工中任务","查看当前施工节点。","点击施工卡。","后续进入 T-06 履约页。","任务已分配且权限有效。","ServiceOrderSummary","GET /service-orders/{id}","失败保留摘要。"],
    ["T-02-CTL-07","整改/售后提醒","处理需响应的整改与售后。","点击提醒。","后续进入关联任务。","按截止时间和责任范围排序。","ActionReminder","GET /worker/remediation-reminders","失败保留红点和客服入口。"],
    ["T-02-CTL-08","消息摘要","查看未读平台、用户和客服消息。","点击消息。","后续进入 T-09-01。","按会话权限脱敏。","UnreadCounter","GET /worker/conversations/unread","失败保留未读估算。"],
    ["T-02-CTL-09","收入摘要","查看今日预计与待结算金额。","点击收入。","后续进入 T-11。","只作摘要，不替代账本。","IncomeSummary","GET /worker/income/summary","失败隐藏敏感金额并重试。"],
    ["T-02-CTL-10","我的入口","进入师傅个人中心。","点击我的。","后续进入 T-10。","保持师傅身份上下文。","WorkerIdentity","客户端路由","失败保留工作台。"],
    ["T-02-CTL-11","工作台导航","保持工作台一级入口。","点击工作台。","后续回到 T-02 默认视图。","导航属于师傅端且不混入 C 端。","AuthSession","客户端路由","失败保留当前页。"],
    ["T-02-CTL-12","订单导航","查看本人服务订单。","点击订单。","后续进入 T-04。","仅已认证师傅可见。","ServiceOrderSummary","客户端路由","未完成页面保持 pending。"],
    ["T-02-CTL-13","异常处理入口","处理超时或权限限制。","点击立即处理。","后续进入关联任务或平台说明。","风险任务优先且不可跨权限。","ActionReminder","GET /worker/action-reminders/{id}","失败保留异常标记。"],
    ["T-02-CTL-14","消息一级导航","从任意根页进入消息。","点击底部消息。","后续进入 T-09-01。","保持师傅身份和未读上下文。","UnreadCounter","客户端路由 T-09-01","路由失败保留当前页与未读摘要。"],
    ["T-02-CTL-15","我的一级导航","从任意根页进入师傅个人中心。","点击底部我的。","后续进入 T-10。","不得切换到 C 端我的。","WorkerIdentity","客户端路由","未完成页面保持 pending。"]
  ]),
  "T-03": controls("T-03", [
    ["T-03-CTL-01","返回工作台","返回待办总览。","点击返回。","后续返回 T-02。","保留派单剩余时间。","DispatchOffer","客户端路由","失败留在详情。"],
    ["T-03-CTL-02","派单倒计时","确认接受/拒绝截止。","点击倒计时说明。","后续展示超时自动改派规则。","以服务端截止时间为准。","DispatchOffer","GET /dispatch-offers/{id}/deadline","失败标记时间待校准并禁止误接。"],
    ["T-03-CTL-03","用户与订单摘要","查看履约必要的脱敏上下文。","点击摘要。","后续展开商品、空间和服务要求。","接单前不显示电话、微信和精确门牌。","ServiceRequest","GET /dispatch-offers/{id}/context","失败保留必要摘要。"],
    ["T-03-CTL-04","地址距离区间","核对模糊区域和预计路程。","点击距离。","后续展示路线估算。","接单前只显示片区与距离区间。","ApproximateLocation","POST /dispatch-offers/{id}/route-estimate","定位关闭时使用片区估算。"],
    ["T-03-CTL-05","预约时间","核对服务时段和预计耗时。","点击时间。","后续与排班冲突校验。","截止、交通和已有任务无冲突。","AvailabilitySchedule","POST /dispatch-offers/{id}/schedule-check","冲突时提示拒绝原因。"],
    ["T-03-CTL-06","技能要求","核对工种、认证技能和现场条件。","展开技能。","后续展示匹配证据。","师傅技能与商品安装要求一致。","WorkerSkill","GET /dispatch-offers/{id}/skill-match","不足时禁止接受。"],
    ["T-03-CTL-07","现场信息","查看楼层、电梯、停车和材料提示。","点击现场信息。","后续展开用户已提交证据。","仅展示履约必要内容。","ServiceRequest","GET /dispatch-offers/{id}/site-context","缺失时允许拒绝或请求平台补充。"],
    ["T-03-CTL-08","平台统一价格","查看用户侧统一安装费和收费边界。","点击价格明细。","后续展示价目规则快照。","不得允许师傅录入任意金额。","PlatformFeeRuleSnapshot","GET /dispatch-offers/{id}/pricing","失败时禁止接受并联系客服。"],
    ["T-03-CTL-09","预计收入","查看服务收入、8%服务费和预计到账。","展开收入。","后续展示 IncomeEstimate 计算。","费率默认8%但以订单快照为准。","IncomeEstimate","GET /dispatch-offers/{id}/income-estimate","失败不承诺金额。"],
    ["T-03-CTL-10","接受派单","在截止前接受定向派单。","点击接受。","后续创建 DispatchDecision=accepted。","派单有效、无技能/时间冲突且防重复。","DispatchDecision","POST /dispatch-offers/{id}:accept","未知结果先查询，禁止重复接单。"],
    ["T-03-CTL-11","拒绝派单","拒绝并选择真实原因。","点击拒绝。","后续打开同页原因面板并提交决定。","原因必选且不得私自转单。","DispatchDecision","POST /dispatch-offers/{id}:reject","失败保留原因与剩余时间。"],
    ["T-03-CTL-12","拒绝原因","记录时间、技能、距离或个人原因。","选择原因。","后续写入 DispatchDecision。","原因来自平台枚举；必要时补充说明。","DispatchDecision","GET /dispatch-decision-reasons","失败保留已选原因。"],
    ["T-03-CTL-13","联系平台","处理价格、信息或失效问题。","点击联系平台。","后续创建携带派单号的客服入口。","不得直接联系用户绕过平台。","DispatchOffer","POST /worker/support-intents","失败显示派单编号和热线。"],
    ["T-03-CTL-14","结果返回工作台","在已接受、拒绝或失效后返回待办。","点击返回工作台。","后续进入 T-02 并刷新摘要。","决定结果已持久确认。","DispatchDecision","客户端路由","失败保留结果页。"],
    ["T-03-CTL-15","查看决定记录","查看已拒绝或撤回的审计摘要。","点击查看记录。","后续展示决定时间、原因和平台事件。","只展示本人派单记录。","DispatchDecision","GET /dispatch-decisions/{id}","失败保留结果摘要。"],
    ["T-03-CTL-16","查看后续安排","已接受后查看平台允许的预约任务。","点击查看后续安排。","后续进入预约/履约任务。","接受决定已确认且任务已创建。","ServiceOrderSummary","GET /worker/service-orders?dispatchOfferId={id}","任务未创建时保留已接受状态并联系平台。"]
  ])
};

export const tui1ScenarioSeeds = Object.fromEntries(Object.entries(tui1PageDefinitions).map(([pageId, page]) => [pageId,
  Object.fromEntries(page.scenarios.map((scenario) => [scenario.id, { workerId: "WK-CD-0236", reviewState: scenario.id }]))
]));

export const tui1Entities = [
  { id: "AUTH-WK-0236", type: "AuthSession", status: "visual-only" },
  { id: "WK-CD-0236", type: "WorkerIdentity", publicName: "周明远", verifiedNameMasked: "周*远" },
  { id: "WAPP-260801-0236", type: "WorkerApplication", status: "reviewing" },
  { id: "IDDOC-0236-ID", type: "IdentityDocument", status: "masked" },
  { id: "WSKILL-0236-CABINET", type: "WorkerSkill", name: "柜体安装", level: "senior" },
  { id: "QUAL-0236-LOWV", type: "Qualification", name: "低压电工作业证", status: "verified" },
  { id: "PORT-0236-018", type: "PortfolioItem", name: "锦江区模块厨房安装" },
  { id: "AREA-0236-CD", type: "ServiceArea", city: "成都", radiusKm: 8 },
  { id: "AVAIL-0236-W31", type: "AvailabilitySchedule", status: "available" },
  { id: "WOS-0236", type: "WorkerOnlineStatus", status: "online" },
  { id: "DO-260801-0908", type: "DispatchOffer", status: "pending", serviceType: "橱柜标准安装" },
  { id: "DD-260801-0908", type: "DispatchDecision", status: "not-submitted" },
  { id: "WRS-0236", type: "WorkerRatingSummary", score: 4.9, completedServices: 326 },
  { id: "IE-260801-0908", type: "IncomeEstimate", gross: 680, platformFeeRate: 0.08, net: 625.6 },
  { id: "PFRS-260801-V4", type: "PlatformFeeRuleSnapshot", defaultRate: 0.08, configurable: true }
];

export const tui1IdMigrations = [{
  legacyId: "T-01",
  replacements: ["T-01-01", "T-01-02", "T-01-03"],
  strategy: "alias-to-first-persistent-page",
  aliasTarget: "T-01-01",
  note: "旧注册与入驻认证拆为登录、申请、审核三个持久任务页；登录失败、补件、拒绝和冻结继续作为同页场景。"
}];
