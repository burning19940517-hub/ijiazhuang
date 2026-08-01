import { aui1ControlAnnotations } from "./aui1-data.js";

const el = (tag, className = "", text = "") => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
};
const append = (parent, ...children) => { children.filter(Boolean).forEach((child) => parent.append(child)); return parent; };
const material = (tag, className, id, text = "") => {
  const node = el(tag, className, text);
  node.dataset.controlId = id;
  node.dataset.interactionStatus = "interaction-pending";
  if (["BUTTON", "INPUT", "SELECT", "TEXTAREA"].includes(node.tagName)) node.setAttribute("aria-disabled", "true");
  return node;
};
const pill = (text, tone = "") => el("span", `aui-pill ${tone}`, text);
const card = (title, kicker = "") => {
  const node = el("section", "aui-card");
  const head = el("div", "aui-card-head");
  append(head, el("div", "", title), kicker ? el("span", "", kicker) : null);
  node.append(head);
  return node;
};

const navItems = [
  ["A-01", "运营工作台", "⌂"], ["A-02", "用户中心", "人"], ["A-03", "产品与商家", "品"],
  ["A-04", "师傅中心", "匠"], ["A-05", "预订单中心", "预"], ["A-06", "正式订单中心", "单"],
  ["A-07", "调度中心", "派"], ["A-08", "支付与财务", "¥"], ["A-09", "推广分销", "推"],
  ["A-10", "客服与售后", "服"], ["A-11", "运营内容", "内"], ["A-12", "风控与系统", "盾"]
];

function adminShell(pageId, title, subtitle, scenarioId) {
  const page = el("article", "aui1-page");
  page.dataset.pageId = pageId;
  page.dataset.scenario = scenarioId;
  const side = material("aside", "aui-sidebar", `${pageId}-CTL-01`);
  append(side, el("div", "aui-brand", "爱家装"), el("small", "aui-brand-sub", "装配式装修运营中台"));
  const nav = el("nav", "aui-nav");
  const activeModule = pageId.startsWith("A-12") ? "A-12" : "A-01";
  navItems.forEach(([id, label, icon]) => {
    const item = el("div", `aui-nav-item${id === activeModule ? " is-active" : ""}`);
    append(item, el("i", "", icon), el("span", "", label), id === "A-01" ? pill("12") : null);
    nav.append(item);
  });
  append(side, nav, el("div", "aui-side-foot", "v1.0 · 本地评审候选"));

  const body = el("div", "aui-body");
  const top = el("header", "aui-topbar");
  const search = material("div", "aui-global-search", `${pageId}-CTL-02`, "⌕  搜索订单、用户、师傅、审批单…");
  const scope = material("div", "aui-scope", `${pageId}-CTL-03`, "成都运营中心 · 全城 ▾");
  const notify = material("button", "aui-icon-button", `${pageId}-CTL-04`, "🔔 8");
  const account = material("button", "aui-account", `${pageId}-CTL-05`, "林雪 · 运营主管 ▾");
  append(top, search, scope, notify, account);
  const workspace = el("main", "aui-workspace");
  const hero = el("div", "aui-page-head");
  const heroCopy = el("div");
  append(heroCopy, el("div", "aui-breadcrumb", pageId.startsWith("A-12") ? "风控与系统 / 当前任务" : "运营工作台 / 当前任务"), el("h1", "", title), el("p", "", subtitle));
  append(hero, heroCopy, pill("页面绘制完成 · 交互待串联", "is-warm"));
  workspace.append(hero);
  append(body, top, workspace);
  append(page, side, body);
  return { page, workspace };
}

function scenarioBanner(pageId, scenarioId, configs) {
  const config = configs[scenarioId];
  if (!config) return document.createDocumentFragment();
  const banner = el("div", `aui-scenario-banner ${config.tone || ""}`);
  append(banner, el("b", "", config.title), el("span", "", config.body));
  return banner;
}

function metric(label, value, delta, tone = "") {
  const node = el("div", `aui-metric ${tone}`);
  append(node, el("span", "", label), el("strong", "", value), el("small", "", delta));
  return node;
}

function actionControl(pageId, index, label, kind = "") {
  return material("button", `aui-action ${kind}`, `${pageId}-CTL-${String(index).padStart(2, "0")}`, label);
}

function loginPage(scenarioId) {
  const pageId = "A-00-01";
  const page = el("article", "aui1-page aui-login");
  page.dataset.pageId = pageId;
  page.dataset.scenario = scenarioId;
  const visual = el("section", "aui-login-visual");
  append(visual, el("div", "aui-login-brand", "爱家装"), el("h1", "", "把每一次装修履约，管理得更清楚"), el("p", "", "统一管理整装、局改、散件交易，从量房、派单到验收与结算，全链路可追踪。"));
  const stat = el("div", "aui-login-stats");
  append(stat, metric("今日履约节点", "1,284", "跨C端 / 师傅端"), metric("高风险待办", "8", "需双人复核", "danger"), metric("审计留痕", "100%", "关键操作"));
  visual.append(stat);
  const panel = el("section", "aui-login-panel");
  append(panel, el("div", "aui-login-kicker", "爱家装运营管理后台"), el("h2", "", "管理员安全登录"), el("p", "aui-muted", "请使用获授权的管理员账号。权限将按角色、组织与城市范围加载。"));
  const banners = {
    "secondary-check": {title:"新设备需要二次验证",body:"验证码已发送至 138****2068，本次验证不会扩大账号权限。",tone:"warning"},
    "login-failed": {title:"登录未完成",body:"网络连接中断，账号已保留；请检查网络后安全重试。",tone:"danger"},
    "account-limited": {title:"账号暂时受限",body:"检测到连续异常登录，当前仅可联系安全管理员。",tone:"danger"},
    "device-risk": {title:"发现可疑设备",body:"Windows · 成都 · 10分钟前。如非本人操作，请立即终止登录。",tone:"warning"}
  };
  panel.append(scenarioBanner(pageId, scenarioId, banners));
  const form = el("div", "aui-login-form");
  const account = material("label", "aui-field", `${pageId}-CTL-01`); append(account, el("span", "", "管理员账号 / 手机号"), el("div", "aui-input", "admin.lin / 138****2068"));
  const password = material("label", "aui-field", `${pageId}-CTL-02`); append(password, el("span", "", "登录密码"), el("div", "aui-input", "••••••••••••"));
  const captcha = material("label", "aui-field", `${pageId}-CTL-03`); append(captcha, el("span", "", "图形验证码"), el("div", "aui-input", "6K9P     换一张"));
  const otp = material("label", "aui-field", `${pageId}-CTL-04`); append(otp, el("span", "", "二次验证码（风险触发）"), el("div", "aui-input", scenarioId === "secondary-check" ? "输入6位验证码" : "当前无需验证"));
  append(form, account, password, captcha, otp);
  const trust = material("div", "aui-checkline", `${pageId}-CTL-05`, "□ 仅在本人受信设备上记住30天");
  const login = actionControl(pageId, 6, "安全登录", "primary");
  const forgot = actionControl(pageId, 7, "忘记密码");
  append(form, trust, login, forgot);
  const links = el("div", "aui-login-links");
  ["服务协议与隐私政策", "安全登录说明", "安全客服", "切换用户端", "失败后重试"].forEach((label, offset) => links.append(actionControl(pageId, 8 + offset, label, "link")));
  append(panel, form, links, el("small", "aui-login-foot", "登录设备、IP与安全事件将脱敏留痕 · 本原型不建立真实会话"));
  append(page, visual, panel);
  return page;
}

function dashboardPage(scenarioId) {
  const pageId = "A-01-01";
  const {page, workspace} = adminShell(pageId, "经营总览", "2026年8月1日 · 数据更新至 14:32:18 · 成都运营中心", scenarioId);
  workspace.append(scenarioBanner(pageId, scenarioId, {
    "data-delayed":{title:"订单与支付数据延迟 18 分钟",body:"最后成功同步 14:14；量房、派单与施工数据仍为实时。",tone:"warning"},
    "anomaly-surge":{title:"退款与阶段款逾期异常上升",body:"退款申请较昨日同期 +86%，6笔阶段款已逾期。",tone:"danger"},
    "finance-denied":{title:"财务数据已按权限隐藏",body:"GMV、退款额与结算风险不显示为0；可申请财务只读权限。",tone:"neutral"},
    "partial-failed":{title:"商家履约数据源暂不可用",body:"其余9个数据源正常，已保留13:58的商家履约快照。",tone:"warning"}
  }));
  const toolbar = el("div", "aui-toolbar");
  append(toolbar, actionControl(pageId,6,"今日 / 本月 ▾"), actionControl(pageId,7,"刷新数据"), actionControl(pageId,15,"导出经营快照"), actionControl(pageId,16,"指标口径")); workspace.append(toolbar);
  const metrics = material("section", "aui-metrics", `${pageId}-CTL-08`);
  const financeDenied = scenarioId === "finance-denied";
  [
    ["今日净支付GMV", financeDenied?"无权限":"¥1,286,430", financeDenied?"申请财务只读权限":"较昨日 +12.8%"],
    ["本月净支付GMV", financeDenied?"无权限":"¥28.46m", "含整装/局改/散件"], ["今日订单", "186", "较昨日 +9.4%"],
    ["待量房", "24", "99元任务 18"], ["待商家确认", "17", "2单临近SLA"], ["待派单", "38", "安装26 · 找工12"],
    ["施工中", "46", "暂停增项 4"], ["待验收", "29", "自动确认临近 3"], ["售后/退款", "12 / 8", "争议中 4"],
    ["在线师傅", "286", "成都全城"], ["商家按时履约", scenarioId==="partial-failed"?"--":"94.7%", "目标 ≥96%"], ["资金风险", financeDenied?"无权限":"10", "逾期6 · 结算4"]
  ].forEach(([l,v,d],i) => metrics.append(metric(l,v,d,i===11?"danger":""))); workspace.append(metrics);
  const grid = el("div", "aui-dashboard-grid");
  const trend = material("section", "aui-card aui-chart-card", `${pageId}-CTL-10`); trend.append(el("div","aui-card-head","近14天GMV与订单趋势")); const chart=el("div","aui-chart"); [42,48,43,55,62,58,71,69,78,73,84,89,82,96].forEach((h)=>{const b=el("i");b.style.height=`${h}%`;chart.append(b)}); append(trend,chart,el("div","aui-chart-legend","净支付GMV  ——    订单量  ···    口径：支付成功扣除已退款"));
  const types = material("section", "aui-card", `${pageId}-CTL-11`); types.append(el("div","aui-card-head","商品类型分布")); [["整装","52%","¥669万"],["局改","31%","¥399万"],["散件","17%","¥218万"]].forEach(r=>{const row=el("div","aui-progress-row");append(row,el("span","",r[0]),el("i",""),el("b","",r[1]),el("small","",r[2]));types.append(row)});
  const alerts = material("section", "aui-card", `${pageId}-CTL-09`); alerts.append(el("div","aui-card-head","经营预警 · 6")); [["阶段款逾期","6笔","高"],["派单超时","3单","中"],["线下加价投诉","2起","高"],["商家确认超时","4单","中"]].forEach(r=>{const row=el("div","aui-list-row");append(row,pill(r[2],r[2]==="高"?"is-danger":"is-warning"),el("strong","",r[0]),el("span","",r[1]));alerts.append(row)});
  const cities = material("section", "aui-card", `${pageId}-CTL-12`); cities.append(el("div","aui-card-head","城市经营贡献")); [["成都主城","¥886万","68.9%"],["温江/双流","¥244万","19.0%"],["郫都/新都","¥156万","12.1%"]].forEach(r=>cities.append(listRow(r)));
  const merchants = material("section", "aui-card", `${pageId}-CTL-13`); merchants.append(el("div","aui-card-head","商家履约排行")); [["木里整装","97.8%","准时"],["方寸卫浴","95.2%","正常"],["屿木家居","88.6%","需关注"]].forEach(r=>merchants.append(listRow(r)));
  const todos = material("section", "aui-card", `${pageId}-CTL-14`); todos.append(el("div","aui-card-head","关键待办 · 12")); [["退款复核 RF-260801-0049","¥12,860","剩 38分钟"],["师傅入驻 WRK-APP-018","高空作业证","剩 2小时"],["派单 SR-260801-0341","武侯区","已超12分钟"]].forEach(r=>todos.append(listRow(r)));
  append(grid,trend,types,alerts,cities,merchants,todos); workspace.append(grid);
  return page;
}

const listRow = (items) => { const row=el("div","aui-list-row"); items.forEach((x,i)=>row.append(el(i===0?"strong":"span","",x))); return row; };

const todoRows = [
  ["退款审批","RF-260801-0049","¥12,860 · 待发货前申请","高","00:38","财务复核"],
  ["师傅入驻","WRK-APP-260801-018","泥瓦/防水 · 武侯区","中","02:14","资质审核"],
  ["报价改价","QV-260801-0092","厨房局改 · +¥8,400","高","01:06","商品运营"],
  ["推广关系","PR-260731-021","90天绑定申诉","中","04:28","推广运营"],
  ["平台派单","SR-260801-0341","散件安装 · 已超时","高","超时12m","调度组"],
  ["售后仲裁","AS-260730-0088","平台量房尺寸争议","高","00:52","客服风控"]
];

function todoPage(scenarioId) {
  const pageId="A-01-02"; const {page,workspace}=adminShell(pageId,"全局待办与审批中心","12项待我处理 · 3项临近SLA · 1项已超时",scenarioId);
  workspace.append(scenarioBanner(pageId,scenarioId,{
    "sla-risk":{title:"1项已超时，3项将在1小时内到期",body:"系统仅展示升级建议；实际转派与催办仍需授权处理。",tone:"danger"},
    "permission-limited":{title:"当前仅显示运营与商品任务",body:"退款、结算和敏感关系变更已按角色隐藏。",tone:"neutral"},
    "source-failed":{title:"推广分销队列暂不可用",body:"其余待办正常；推广队列保留最后同步时间 14:08。",tone:"warning"},
    "empty-assigned":{title:"“分配给我”暂无任务",body:"可切换到团队队列或返回经营总览。",tone:"success"}
  }));
  const summary=el("div","aui-summary-strip"); [["待我处理","12"],["临近SLA","3"],["已超时","1"],["待双人复核","4"],["今日已完成","37"]].forEach(r=>summary.append(metric(r[0],r[1],"实时"))); workspace.append(summary);
  const filters=el("div","aui-filterbar"); [6,7,8,9,10,11].forEach((n,i)=>filters.append(actionControl(pageId,n,["搜索编号/对象","业务类型：全部","优先级：全部","SLA：全部","处理人：我","保存当前视图"][i]))); workspace.append(filters);
  const table=card("待办队列","按SLA升序 · 更新于14:32"); table.classList.add("aui-table-card");
  const head=el("div","aui-table-row is-head"); ["", "业务 / 编号","对象摘要","优先级","剩余SLA","当前处理组","操作"].forEach(x=>head.append(el("span","",x))); table.append(head);
  const rows = scenarioId==="empty-assigned" ? [] : todoRows;
  rows.forEach((r,idx)=>{const row=el("div","aui-table-row"); const check= idx===0 ? material("span","aui-checkbox",`${pageId}-CTL-12`,"□") : el("span","aui-checkbox","□"); row.append(check); row.append(el("strong","",`${r[0]}\n${r[1]}`),el("span","",r[2]),pill(r[3],r[3]==="高"?"is-danger":"is-warning"),el("b",r[4].includes("超时")?"aui-danger-text":"",r[4]),el("span","",r[5])); const op=idx===0?material("button","aui-row-action",`${pageId}-CTL-14`,"查看详情"):el("button","aui-row-action","查看详情"); row.append(op); table.append(row)});
  if(!rows.length){const empty=el("div","aui-empty","当前队列暂无任务 · 切换团队队列或返回经营总览");append(empty,actionControl(pageId,12,"选择待办（当前无可选项）","disabled"),actionControl(pageId,14,"打开审批详情（等待任务）","disabled"));table.append(empty)} workspace.append(table);
  const actions=el("div","aui-footer-actions"); append(actions,actionControl(pageId,13,"批量处理边界说明"),actionControl(pageId,15,"领取 / 转派"),actionControl(pageId,16,"导出待办清单")); workspace.append(actions); return page;
}

function approvalPage(scenarioId) {
  const pageId="A-01-05"; const {page,workspace}=adminShell(pageId,"审批任务详情","退款审批 RF-260801-0049 · 成都运营中心 · 剩余SLA 00:38:24",scenarioId);
  workspace.append(scenarioBanner(pageId,scenarioId,{
    "evidence-missing":{title:"证据不足，暂不可作出最终决定",body:"缺少商品未发货凭证与商家响应记录。",tone:"warning"},
    "locked":{title:"任务由财务复核员 周岚 占用",body:"版本 v7 · 14:31:06 锁定；请刷新后再处理。",tone:"danger"},
    "approved":{title:"审批已通过",body:"双人复核完成，退款进入执行队列；本页只读。",tone:"success"},
    "rejected":{title:"审批已驳回",body:"原因：不满足待发货前退款边界；用户可由客服补充材料。",tone:"danger"},
    "withdrawn":{title:"发起人已撤回",body:"保留任务、证据与版本历史，不再允许决定。",tone:"neutral"},
    "permission-denied":{title:"无退款二级复核权限",body:"可查看脱敏摘要，不能查看完整资金信息或作出决定。",tone:"neutral"}
  }));
  const layout=el("div","aui-detail-layout"); const main=el("div","aui-detail-main"); const side=el("aside","aui-approval-side");
  const overview=material("section","aui-card",`${pageId}-CTL-07`); overview.append(el("div","aui-card-head","关联业务对象")); append(overview,listRow(["主订单","MO-260728-0186","成都锦江区整装"]),listRow(["商家子单","MSO-0186-02","木里整装"]),listRow(["退款金额","¥12,860.00","待发货前申请"]),listRow(["申请人","用户 赵**","138****3621"]));
  const evidence=material("section","aui-card",`${pageId}-CTL-08`); evidence.append(el("div","aui-card-head","证据与责任边界")); [["订单状态快照","商家确认中 · 未发货","已核验"],["用户申请说明","方案版本更新后不再购买","已核验"],["商家响应","同意取消定制","已核验"],["支付流水","首款 ¥12,860","财务可见"]].forEach(r=>evidence.append(listRow(r)));
  const versions=material("section","aui-card",`${pageId}-CTL-09`); versions.append(el("div","aui-card-head","对象版本对比")); const diff=el("div","aui-diff"); append(diff,el("div","","v6 · 14:08\n退款金额 ¥12,860\n商家状态：待响应"),el("div","","v7 · 14:26\n退款金额 ¥12,860\n商家状态：同意取消")); versions.append(diff);
  const rule=material("section","aui-card",`${pageId}-CTL-10`); rule.append(el("div","aui-card-head","规则命中")); append(rule,pill("待发货前退款","is-success"),el("p","aui-copy","用户端仅提交退款申请并进入平台审核；是否自动退款未定，本页不承诺自动到账。"),el("div","aui-config-note","演示审批基线：退款/改价/结算按业务类型 + 金额/风险阈值路由；关键操作双人复核。阈值待业务最终确认。"));
  const logs=material("section","aui-card",`${pageId}-CTL-17`); logs.append(el("div","aui-card-head","审批历史")); [["14:02","客服 唐莉","提交申请 · trace 9F31"],["14:18","商家 木里整装","确认未生产"],["14:26","财务初审 王珂","通过 · 等待二级复核"]].forEach(r=>logs.append(listRow(r)));
  append(main,overview,evidence,versions,rule,logs);
  const lock=material("div","aui-lock",`${pageId}-CTL-06`,scenarioId==="locked"?"🔒 周岚处理中 · v7":"🔓 已取得处理锁 · v7"); side.append(lock);
  const chain=material("section","aui-card",`${pageId}-CTL-11`); chain.append(el("div","aui-card-head","审批链")); append(chain,listRow(["1","客服初审","已通过"]),listRow(["2","财务初审","已通过"]),listRow(["3","财务二审","当前节点"])); side.append(chain);
  const opinion=material("div","aui-opinion",`${pageId}-CTL-12`,"处理意见：请说明规则依据、证据版本与风险判断…"); side.append(opinion);
  const disabled=["approved","rejected","withdrawn","permission-denied","locked"].includes(scenarioId); const actions=el("div","aui-decision-actions"); append(actions,actionControl(pageId,13,"退回补充",disabled?"disabled":""),actionControl(pageId,14,"批准",disabled?"disabled":"primary"),actionControl(pageId,15,"驳回",disabled?"disabled":"danger"),actionControl(pageId,16,"撤回审批","link"),actionControl(pageId,18,"查看相关对象","link")); side.append(actions);
  append(layout,main,side); workspace.append(layout); return page;
}

function permissionPage(scenarioId) {
  const pageId="A-12-01"; const {page,workspace}=adminShell(pageId,"组织、角色与权限矩阵","8个角色 · 46名管理员 · 3项临时授权将在7天内到期",scenarioId);
  workspace.append(scenarioBanner(pageId,scenarioId,{
    "role-conflict":{title:"检测到互斥权限",body:"“财务退款执行”与“退款二级复核”不能由同一账号同时持有。",tone:"danger"},
    "upgrade-pending":{title:"权限升级等待双人复核",body:"申请单 PA-260801-018 · 财务只读 → 退款复核。",tone:"warning"},
    "temporary-expired":{title:"临时授权已到期",body:"账号 林珊 的成都财务只读权限已自动失效并留痕。",tone:"neutral"},
    "last-superadmin":{title:"最后一个超级管理员保护",body:"必须先添加另一名有效超级管理员，才能禁用当前账号。",tone:"danger"},
    "account-frozen":{title:"账号因风险事件冻结",body:"需查看关联登录风险并经安全审批后解除。",tone:"danger"}
  }));
  const toolbar=el("div","aui-toolbar"); append(toolbar,actionControl(pageId,6,"角色：订单客服 ▾"),actionControl(pageId,7,"组织范围：成都 ▾"),actionControl(pageId,13,"添加管理员"),actionControl(pageId,14,"创建角色"),actionControl(pageId,18,"导出权限快照")); workspace.append(toolbar);
  const split=el("div","aui-permission-layout"); const roles=card("角色与成员","最小权限"); [["超级管理员","2人"],["运营","8人"],["商品","5人"],["订单客服","12人"],["派单调度","7人"],["财务","5人"],["风控/审计","4人"],["内容运营","3人"]].forEach((r,i)=>{const row=listRow(r);if(i===3)row.classList.add("is-selected");roles.append(row)});
  const matrix=material("section","aui-card aui-matrix-card",`${pageId}-CTL-08`); matrix.append(el("div","aui-card-head","订单客服 · 权限矩阵")); const mh=el("div","aui-matrix-row is-head"); ["业务资源","查看","创建","编辑","审批","导出","配置"].forEach(x=>mh.append(el("span","",x)));matrix.append(mh); [["用户资料","✓","—","受限","—","—","—"],["主订单","范围内","—","备注","—","水印","—"],["退款申请","✓","创建","补证","≤¥5k","—","—"],["售后仲裁","✓","创建","✓","初审","水印","—"],["推广关系","脱敏","—","—","—","—","—"],["敏感日志","摘要","—","—","—","—","—"]].forEach(r=>{const row=el("div","aui-matrix-row");r.forEach(x=>row.append(el("span",x==="—"?"is-off":"",x)));matrix.append(row)});
  const policy=card("数据范围与高风险控制","RBAC + 数据范围"); const controlMap=[[9,"行级数据范围","仅成都组织 · 已关联订单"],[10,"金额审批阈值","退款初审 ≤ ¥5,000（演示，待配置）"],[11,"审批链配置","客服初审 → 财务复核 → 风控抽检"],[12,"临时授权","3项将在7天内到期"],[15,"禁用账号","高风险 · 需安全审批"],[16,"解决角色冲突","互斥权限不可保存"],[17,"提交权限升级","双人复核 · 禁止自审"]];controlMap.forEach(([n,l,d])=>{const row=material("div","aui-policy-row",`${pageId}-CTL-${String(n).padStart(2,"0")}`);append(row,el("strong","",l),el("span","",d),el("i","","›"));policy.append(row)});
  append(split,roles,matrix,policy); workspace.append(split); return page;
}

function logPage(scenarioId) {
  const pageId="A-12-06"; const {page,workspace}=adminShell(pageId,"操作日志、审批日志与风险事件","只读不可篡改 · 记录保留策略按平台安全配置",scenarioId);
  workspace.append(scenarioBanner(pageId,scenarioId,{
    "risk-pending":{title:"4个高风险事件待调查",body:"线下收费投诉2起、异常退款1起、批量导出1起。",tone:"danger"},
    "redacted":{title:"敏感字段已脱敏",body:"IP、设备、手机号和前后值按当前审计权限展示摘要。",tone:"neutral"},
    "permission-denied":{title:"无敏感日志权限",body:"仅可查看本人操作日志和公开审批结论。",tone:"neutral"},
    "load-failed":{title:"日志分片加载失败",body:"已加载摘要仍可查看；筛选条件已保留，可按traceId重试。",tone:"warning"},
    "export-auditing":{title:"导出申请审计中",body:"申请 EX-260801-006 等待风控复核，文件将带管理员水印。",tone:"warning"}
  }));
  const filters=el("div","aui-filterbar"); [6,7,8,9,10].forEach((n,i)=>filters.append(actionControl(pageId,n,["类型：全部","操作者：全部","对象/traceId","结果：全部","时间：今日"][i])));workspace.append(filters);
  const tabs=el("div","aui-tabs"); ["操作日志 1,286","审批日志 74","登录日志 92","风险事件 8","数据导出 6"].forEach((x,i)=>tabs.append(el("span",i===(scenarioId==="risk-pending"?3:0)?"is-active":"",x)));workspace.append(tabs);
  const layout=el("div","aui-log-layout"); const table=card("审计记录","更新于14:32:22"); table.classList.add("aui-table-card"); const head=el("div","aui-log-row is-head");["时间","操作者 / 角色","对象","动作与结果","设备 / IP","traceId","详情"].forEach(x=>head.append(el("span","",x)));table.append(head);
  const data=[
    ["14:31:48","王珂 · 财务","RF-260801-0049","退款初审 · 成功","Chrome · 10.24.*.18","9F31-A8"],
    ["14:28:03","林雪 · 运营","QV-260801-0092","查看报价版本 · 成功","Edge · 10.24.*.06","C22D-19"],
    ["14:24:17","周岚 · 风控","EX-260801-006","申请批量导出 · 审计中","Chrome · 10.24.*.31","E771-02"],
    ["14:16:52","唐莉 · 客服","CMP-260801-011","访问敏感会话 · 已授权","设备已脱敏","B914-77"],
    ["14:09:20","系统任务","PR-260731-021","推广关系风控命中","server-job","SYS-40"]
  ]; data.forEach((r,idx)=>{const row=el("div","aui-log-row");r.forEach(x=>row.append(el("span","",x)));const d=idx===0?material("button","aui-row-action",`${pageId}-CTL-11`,"查看"):el("button","aui-row-action","查看");row.append(d);table.append(row)});
  const risk=card("风险事件","4项待处理"); const riskRows=[["线下加价投诉聚集","CMP-260801-011","高"],["异常退款频次","RISK-260801-08","高"],["佣金追偿余额不足","CLB-260730-14","中"],["批量导出申请","EX-260801-006","中"]];riskRows.forEach(r=>risk.append(listRow([r[0],r[1],r[2]])));
  const controls=el("div","aui-risk-actions"); [[12,"前后值对比"],[13,"敏感访问记录"],[14,"风险状态筛选"],[15,"发起风险调查"],[16,"关联业务对象"],[17,"申请导出日志"]].forEach(([n,l])=>controls.append(actionControl(pageId,n,l,n===15?"primary":"")));risk.append(controls); append(layout,table,risk);workspace.append(layout);return page;
}

const renderMap={"A-00-01":loginPage,"A-01-01":dashboardPage,"A-01-02":todoPage,"A-01-05":approvalPage,"A-12-01":permissionPage,"A-12-06":logPage};
export const aui1Renderers=Object.fromEntries(Object.entries(renderMap).map(([id,renderer])=>[id,(scenarioId)=>renderer(scenarioId)]));
