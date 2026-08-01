const deferredEffects = ["product-interaction-deferred", "no-backend-write", "no-real-approval-or-export"];

function controls(pageId, labels) {
  return labels.map((label, index) => {
    const id = `${pageId}-CTL-${String(index + 1).padStart(2, "0")}`;
    return {
      id, pageId, label, type: "material-control",
      purpose: `用于${label}，帮助后台角色完成当前任务判断。`,
      userAction: `管理员查看或操作“${label}”。`,
      expectedResult: `后续串联后按权限、数据范围和业务状态返回“${label}”结果，并记录审计上下文。`,
      validation: "校验管理员会话、RBAC、组织/城市数据范围、对象版本；高风险动作校验双人复核与禁止自审。",
      dataObject: index < 5 ? "AdminSession / PermissionGrant" : "当前页面核心业务对象",
      futureInterface: `ADMIN_API_PENDING:${pageId}:${id}`,
      sideEffects: deferredEffects,
      recovery: "失败时保留筛选、草稿和当前对象版本，提示原因、traceId与安全重试入口；不重复提交。",
      currentStatus: "interaction-pending"
    };
  });
}

const shell = ["业务模块导航", "全局业务搜索", "组织与城市范围", "消息与风险提醒", "管理员账号菜单"];

const page = (id, name, module, role, objective, entry, exits, objects, regions, rules, responsive, scenarios) => ({
  id, name, prdMapping: "V1.1 PRD 后台端 + A-UI-1 页面树审计", module, role, priority: "P0",
  objective, entry, exits, objects, regions, rules, responsive, scenarios
});

export const aui1PageDefinitions = {
  "A-00-01": page(
    "A-00-01", "后台登录与安全验证", "安全入口", "后台管理员、受邀协作人员",
    "以最小权限建立可信后台会话，并在新设备、异常账号或高风险登录时完成二次验证。",
    "后台独立入口、会话过期、受邀管理员激活", ["A-01-01 经营总览", "找回密码", "安全客服"],
    ["AdminIdentity", "AdminSession", "AdminDevice", "PermissionGrant", "SecurityEvent"],
    ["品牌与安全说明", "账号密码", "图形验证码", "二次验证", "协议", "设备与风险提示", "失败恢复"],
    ["验证码和二次验证按风险触发，不在登录首屏收集无关信息。", "账号、设备、IP与失败次数进入安全审计；界面仅展示脱敏值。", "登录成功只建立与角色、组织和数据范围匹配的会话，不默认授予全局权限。", "本轮登录、找回、验证码和会话创建均为 interaction-pending。"],
    "后台独立桌面登录页；1280—1920 宽度保持表单可读，评审工作台中不使用手机画布。",
    [
      {id:"first-login",name:"首次安全登录",decision:"核对协议并完成必要验证"},
      {id:"secondary-check",name:"新设备二次验证",decision:"完成短信或认证器复核"},
      {id:"login-failed",name:"登录失败/网络异常",decision:"保留账号并安全重试"},
      {id:"account-limited",name:"账号受限",decision:"查看限制原因并联系安全管理员"},
      {id:"device-risk",name:"设备风险提醒",decision:"终止可疑登录或验证本人设备"}
    ]
  ),
  "A-01-01": page(
    "A-01-01", "经营总览 / 仪表盘", "运营工作台", "超级管理员、运营、客服、调度、财务、风控（按权限）",
    "在明确口径、更新时间和范围的前提下，扫描平台经营、履约、资金和风险健康度并进入真实待办。",
    "后台登录成功、顶部工作台、异常提醒", ["A-01-02 全局待办", "A-01-05 审批详情", "后续业务模块"],
    ["MetricDefinition", "DashboardSnapshot", "ApprovalTask", "RiskEvent", "OrganizationUnit"],
    ["指标口径栏", "GMV与订单指标", "量房/确认/派单/施工/验收", "售后/退款/资金风险", "趋势", "类型/城市/商家分布", "异常预警", "待办入口"],
    ["GMV、订单和阶段款按所选时间、组织、城市和已授权数据范围统计。", "整装、局改、散件必须分开呈现，不用总量掩盖供给差异。", "财务指标无权限时只显示权限说明，不以0替代。", "指标延迟与部分数据源失败须显示数据新鲜度和恢复路径。"],
    "1440 为主桌面画布；1280 保留关键指标与表格扫描，1600/1920 增加列宽，不让宽画布覆盖评审栏。",
    [
      {id:"normal",name:"正常经营",decision:"扫描趋势、风险与待办"},
      {id:"data-delayed",name:"数据延迟",decision:"按更新时间判断是否等待或查看明细"},
      {id:"anomaly-surge",name:"异常激增",decision:"优先进入退款、派单与阶段款风险"},
      {id:"finance-denied",name:"财务指标无权限",decision:"继续查看非财务指标或申请权限"},
      {id:"partial-failed",name:"部分数据源失败",decision:"使用成功数据并重试失败模块"}
    ]
  ),
  "A-01-02": page(
    "A-01-02", "全局待办与审批中心", "运营工作台", "运营、商品、客服、调度、财务、风控/审计",
    "汇总跨业务待办，按优先级、SLA、角色可见性和处理人分流，不将审批结果拆成页面。",
    "经营总览待办入口、顶部提醒、业务异常", ["A-01-05 审批任务详情", "关联业务对象"],
    ["ApprovalTask", "ApprovalPolicy", "OrganizationUnit", "AdminRole", "RiskEvent"],
    ["待办统计", "搜索筛选", "优先级与SLA", "待办表格", "处理人", "批量边界", "权限/空/失败恢复"],
    ["入驻、商品案例、退款改价、阶段款、派单、售后、推广关系、佣金提现和风控任务统一编排但各自保留业务对象。", "批量操作只适用于同类型、同策略、无高风险复核要求的任务。", "退款、改价、结算和推广关系按类型、金额/风险阈值进入可配置审批链。", "任务领取与处理使用并发锁，冲突时刷新对象版本而不是覆盖他人决定。"],
    "桌面数据表优先；1280 收拢次要列，筛选器可换行，宽度在产品画布内部滚动。",
    [
      {id:"normal",name:"正常待办",decision:"按SLA和风险选择任务"},
      {id:"sla-risk",name:"临近/已超SLA",decision:"优先处理红色任务并记录升级"},
      {id:"permission-limited",name:"角色可见性受限",decision:"只处理授权任务或申请权限"},
      {id:"source-failed",name:"部分来源失败",decision:"保留成功队列并重试失败来源"},
      {id:"empty-assigned",name:"我的待办为空",decision:"切换团队队列或返回总览"}
    ]
  ),
  "A-01-05": page(
    "A-01-05", "审批任务详情", "运营工作台", "有对应业务审批权限且非事项发起人的管理员",
    "在同一上下文查看业务对象、证据、规则命中、版本、历史与审批链，作出可追溯决定。",
    "A-01-02 待办列表、风险事件、关联业务详情", ["返回A-01-02", "关联对象详情", "审批日志"],
    ["ApprovalTask", "ApprovalDecision", "ApprovalPolicy", "ApprovalLock", "AuditLogEntry", "RiskEvent"],
    ["任务与SLA", "对象摘要", "证据", "版本对比", "规则命中", "审批链", "处理意见", "并发锁", "历史日志"],
    ["关键审批至少双人复核，禁止审批本人发起事项；审批矩阵是后台可配置演示基线。", "示例退款金额阈值仅用于演示，最终金额、风险与角色路由待业务最终确认。", "批准、驳回、退回补充都必须记录理由、证据版本、管理员、时间与traceId。", "并发冲突时禁止静默覆盖；成功/驳回/撤回作为本页Scenario，不膨胀页面树。"],
    "桌面双栏详情，右侧审批栏在后台画布内部粘附；1280 改为主内容+窄审批栏。",
    [
      {id:"review",name:"正常审核",decision:"核验证据、规则与审批链"},
      {id:"evidence-missing",name:"证据不足",decision:"退回补充且保留意见"},
      {id:"locked",name:"多人冲突锁定",decision:"查看占用人并刷新最新版本"},
      {id:"approved",name:"审批成功",decision:"查看只读决定和后续处理"},
      {id:"rejected",name:"审批驳回",decision:"查看驳回理由与申诉路径"},
      {id:"withdrawn",name:"发起人撤回",decision:"只读查看历史版本"},
      {id:"permission-denied",name:"无审批权限",decision:"返回队列或申请对应权限"}
    ]
  ),
  "A-12-01": page(
    "A-12-01", "组织、角色与权限矩阵", "风控与系统", "超级管理员、安全管理员、权限审计员",
    "按最小权限维护用户、角色、组织/数据范围、操作与金额阈值，并保护高风险权限与最后一个超级管理员。",
    "风控与系统导航、账号申请、权限异常", ["A-12-06 审计日志", "A-01-05 权限审批详情"],
    ["AdminIdentity", "OrganizationUnit", "AdminRole", "PermissionGrant", "TemporaryGrant", "ApprovalPolicy"],
    ["组织树", "角色列表", "权限矩阵", "数据范围", "金额阈值", "审批链", "临时授权", "用户状态", "冲突与保护"],
    ["查看、创建、编辑、审批、导出、配置分粒度授权；财务、退款、结算、推广关系权限独立。", "角色权限与组织/城市数据范围同时生效，角色名称不代表全局可见。", "权限升级与临时授权进入审批，授权到期自动失效并留痕。", "最后一个超级管理员不可禁用或移除关键权限。"],
    "桌面矩阵横向可扫描，首列与表头在后台画布内部粘附；不逃逸到评审工作台。",
    [
      {id:"normal",name:"正常权限矩阵",decision:"核对角色与最小权限"},
      {id:"role-conflict",name:"角色冲突",decision:"移除互斥权限或提交例外审批"},
      {id:"upgrade-pending",name:"权限升级待审批",decision:"等待双人复核"},
      {id:"temporary-expired",name:"临时授权到期",decision:"保持失效或重新申请"},
      {id:"last-superadmin",name:"最后超级管理员保护",decision:"先新增有效超级管理员"},
      {id:"account-frozen",name:"账号冻结",decision:"查看风险事件与解冻审批"}
    ]
  ),
  "A-12-06": page(
    "A-12-06", "操作日志、审批日志与风险事件", "风控与系统", "安全管理员、风控/审计、获授权业务负责人",
    "只读追踪登录、操作、审批、配置、导出、敏感访问和风险事件，形成可调查的证据链。",
    "风控与系统导航、审批详情、异常告警", ["关联业务对象", "A-01-05 审批详情", "风险调查"],
    ["AuditLogEntry", "RiskEvent", "AdminIdentity", "ApprovalDecision", "SecurityEvent"],
    ["日志类型", "多维筛选", "日志表格", "前后值摘要", "敏感访问", "风险事件", "调查证据链", "导出审计"],
    ["日志只读不可篡改，记录操作者、角色、对象、前后值摘要、脱敏IP/设备、结果与traceId。", "敏感详情和导出分别受权限控制，导出本身也生成审计事件。", "风险事件可关联退款、改价、佣金追偿、线下收费投诉、账户异常和批量导出。", "加载失败保留筛选与已加载摘要；调查、导出和查看敏感字段全部待串联。"],
    "桌面表格与右侧风险抽屉并列；1280 隐藏非关键设备列，完整内容在画布内部查看。",
    [
      {id:"normal",name:"正常日志",decision:"按对象或traceId追踪操作"},
      {id:"risk-pending",name:"风险事件待处理",decision:"关联证据并分派调查"},
      {id:"redacted",name:"敏感字段脱敏",decision:"按权限申请查看详情"},
      {id:"permission-denied",name:"无权限",decision:"返回可见日志或申请权限"},
      {id:"load-failed",name:"日志加载失败",decision:"保留筛选和摘要后重试"},
      {id:"export-auditing",name:"导出审计中",decision:"等待审批与水印文件生成"}
    ]
  )
};

export const aui1ControlAnnotations = {
  "A-00-01": controls("A-00-01", ["管理员账号", "登录密码", "图形验证码", "二次验证码", "记住受信设备", "安全登录", "忘记密码", "服务协议与隐私政策", "安全登录说明", "安全客服", "切换用户端", "失败后重试"]),
  "A-01-01": controls("A-01-01", [...shell, "时间范围", "手动刷新数据", "指标卡下钻", "异常预警入口", "趋势对比", "商品类型分布", "城市筛选", "商家履约排行", "关键待办", "导出经营快照", "指标口径说明"]),
  "A-01-02": controls("A-01-02", [...shell, "待办关键词搜索", "业务类型筛选", "优先级筛选", "SLA筛选", "处理人筛选", "保存队列视图", "选择待办", "批量处理", "打开审批详情", "领取或转派", "导出待办清单"]),
  "A-01-05": controls("A-01-05", [...shell, "任务并发锁", "关联业务对象", "证据查看器", "版本对比", "规则命中说明", "审批链查看", "处理意见", "退回补充", "批准事项", "驳回事项", "撤回审批", "审批日志", "相关对象跳转"]),
  "A-12-01": controls("A-12-01", [...shell, "选择角色", "组织数据范围", "权限矩阵单元格", "行级数据范围", "金额审批阈值", "审批链配置", "临时授权", "添加管理员", "创建角色", "禁用账号", "解决角色冲突", "提交权限升级", "导出权限快照"]),
  "A-12-06": controls("A-12-06", [...shell, "日志类型筛选", "操作者筛选", "业务对象筛选", "操作结果筛选", "时间范围筛选", "查看日志详情", "前后值对比", "敏感访问记录", "风险状态筛选", "发起风险调查", "关联业务对象", "申请导出日志"])
};

export const aui1ScenarioSeeds = Object.fromEntries(Object.entries(aui1PageDefinitions).map(([id, def]) => [id, Object.fromEntries(def.scenarios.map((s) => [s.id, { scenario: s.name, decision: s.decision, reviewOnly: true }]))]));

export const aui1Entities = [
  {id:"ADMIN-OPS-018",type:"AdminIdentity",name:"运营主管 · 林雪"},
  {id:"ADMIN-SESSION-260801",type:"AdminSession",name:"成都组织范围受限会话"},
  {id:"ORG-CD",type:"OrganizationUnit",name:"成都城市运营中心"},
  {id:"ROLE-FIN-REVIEW",type:"AdminRole",name:"财务复核员"},
  {id:"PERM-REFUND-L2",type:"PermissionGrant",name:"退款二级复核权限"},
  {id:"APPROVAL-POLICY-DEMO",type:"ApprovalPolicy",name:"A-UI-1可配置演示审批矩阵"},
  {id:"APPROVAL-RF-260801-0049",type:"ApprovalTask",name:"退款审批 RF-260801-0049"},
  {id:"DECISION-PENDING",type:"ApprovalDecision",name:"待双人复核"},
  {id:"METRIC-GMV-NET",type:"MetricDefinition",name:"净支付GMV口径"},
  {id:"DASHBOARD-260801",type:"DashboardSnapshot",name:"经营总览 2026-08-01"},
  {id:"AUDIT-TRACE-9F31",type:"AuditLogEntry",name:"敏感导出审计"},
  {id:"RISK-OFFLINE-SURCHARGE",type:"RiskEvent",name:"师傅线下收费投诉聚集"},
  {id:"TEMP-GRANT-082",type:"TemporaryGrant",name:"临时财务只读权限"}
];

export const aui1IdMigrations = [];
