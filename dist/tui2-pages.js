const image = {
  kitchen: "./assets/images/product-kitchen.png",
  living: "./assets/images/case-living-room.png",
  bathroom: "./assets/images/case-bathroom.png"
};

function el(tag, className = "", text = null) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== null) node.textContent = text;
  return node;
}

function append(parent, ...children) { parent.append(...children.filter(Boolean)); return parent; }

function material(tag, className, id, entityId = "") {
  const node = el(tag, className);
  node.dataset.controlId = id;
  node.dataset.interactionStatus = "interaction-pending";
  if (entityId) node.dataset.entityId = entityId;
  return node;
}

function button(label, id, className = "tui2-button") {
  const node = material("button", className, id);
  node.type = "button";
  node.setAttribute("aria-disabled", "true");
  node.textContent = label;
  return node;
}

function tag(text, tone = "soft") { return el("span", `tui-tag is-${tone}`, text); }

function statusBar() {
  const bar = el("div", "phone-status tui-status");
  append(bar, el("span", "", "09:41"), el("span", "status-icons", "▮▮ ᯤ ▰"));
  return bar;
}

function root(pageId, scenarioId, entityId, title, subtitle, backId = "") {
  const page = el("main", "tui-page tui2-page");
  page.dataset.pageId = pageId;
  page.dataset.stateId = scenarioId;
  page.dataset.entityId = entityId;
  page.append(statusBar());
  const header = el("header", "mini-header tui-header");
  const copy = el("div", "header-title");
  append(copy, el("strong", "", title), el("span", "", subtitle));
  append(header, backId ? button("‹", backId, "icon-button") : el("span", "icon-button tui-spacer", ""), copy, el("b", "tui-brand", "师傅端"));
  page.append(header);
  const scroll = el("div", "tui-scroll tui2-scroll");
  page.append(scroll);
  return { page, scroll };
}

function section(title, eyebrow = "") {
  const node = el("section", "tui-card tui2-card");
  const head = el("div", "tui-section-head");
  append(head, el("h2", "", title), eyebrow ? el("span", "", eyebrow) : null);
  node.append(head);
  return node;
}

function notice(title, copy, tone = "info") {
  const node = el("div", `tui-notice is-${tone}`);
  append(node, el("b", "", tone === "success" ? "✓" : tone === "info" ? "i" : "!"));
  const body = el("div"); append(body, el("strong", "", title), el("p", "", copy)); append(node, body);
  return node;
}

function row(label, value, helper = "") {
  const node = el("div", "tui-kv tui2-kv");
  const copy = el("div"); append(copy, el("span", "", label), helper ? el("small", "", helper) : null);
  append(node, copy, el("strong", "", value)); return node;
}

function pendingRow(id, label, value, helper = "", entityId = "") {
  const node = material("div", "tui-kv tui2-kv is-action", id, entityId);
  const copy = el("div"); append(copy, el("span", "", label), helper ? el("small", "", helper) : null);
  append(node, copy, el("strong", "", `${value}　›`)); return node;
}

function taskStatus(label, tone, title, copy, meta = "") {
  const hero = el("section", `tui2-status-hero is-${tone}`);
  append(hero, tag(label, tone), meta ? el("b", "tui2-status-meta", meta) : null, el("h1", "", title), el("p", "", copy));
  return hero;
}

function bottom(primary, primaryId, secondary = "", secondaryId = "") {
  const bar = el("div", "tui-bottom-action tui2-bottom-action");
  if (secondary) bar.append(button(secondary, secondaryId, "tui-secondary"));
  bar.append(button(primary, primaryId, "tui-primary"));
  return bar;
}

function workerNav(active) {
  const nav = el("nav", "tui-worker-nav");
  nav.setAttribute("aria-label", "师傅端一级导航");
  const items = [
    ["▦", "工作台", "T-04-CTL-10"], ["▤", "订单", "T-04-CTL-11"],
    ["◫", "消息", "T-04-CTL-12"], ["◉", "我的", "T-04-CTL-13"]
  ];
  items.forEach(([icon, label, id]) => {
    const item = material("div", `tui-nav-item${label === active ? " is-active" : ""}`, id);
    append(item, el("b", "", icon), el("span", "", label)); nav.append(item);
  });
  return nav;
}

function timelineItem(time, title, copy, tone = "done") {
  const item = el("div", `tui2-timeline-item is-${tone}`);
  append(item, el("i", "", tone === "done" ? "✓" : tone === "current" ? "●" : "○"), el("div", "", null), el("time", "", time));
  append(item.children[1], el("strong", "", title), el("span", "", copy)); return item;
}

function checkItem(label, detail, state = "done") {
  const item = el("div", `tui2-check-item is-${state}`);
  append(item, el("i", "", state === "done" ? "✓" : state === "blocked" ? "!" : "○"), el("div", "", null), tag(state === "done" ? "已核对" : state === "blocked" ? "需处理" : "待核对", state === "done" ? "success" : state === "blocked" ? "danger" : "warning"));
  append(item.children[1], el("strong", "", label), el("span", "", detail)); return item;
}

function evidenceTile(src, title, meta, tone = "") {
  const item = el("figure", `tui2-evidence${tone ? ` is-${tone}` : ""}`);
  const img = document.createElement("img"); img.src = src; img.alt = title;
  append(item, img, el("figcaption", "", null));
  append(item.lastChild, el("strong", "", title), el("span", "", meta)); return item;
}

const orderStates = {
  "multi-status": { title: "5项履约任务", copy: "今天 3 项 · 1 项需要优先处理", tone: "success", tabs: "今日" },
  "today-empty": { title: "今天没有上门任务", copy: "后续预约 2 项，保持在线不会影响已接工单", tone: "neutral", tabs: "今日" },
  "filter-empty": { title: "当前筛选没有结果", copy: "“待整改 · 本周”暂无本人任务", tone: "neutral", tabs: "待整改" },
  "permission-limited": { title: "1项任务暂不可操作", copy: "低压电工资质将在3天后到期，水电类任务只读", tone: "danger", tabs: "全部" },
  "load-failed": { title: "订单列表加载失败", copy: "网络响应超时，筛选和上次任务摘要已保留", tone: "warning", tabs: "全部" }
};

function orderCard(id, icon, title, meta, scope, amount, status, tone = "soft") {
  const card = material("article", "tui2-order-card", id);
  append(card, el("div", `tui2-order-time is-${tone}`, icon), el("div", "tui2-order-copy", null), tag(status, tone), el("b", "tui2-chevron", "›"));
  append(card.children[1], el("strong", "", title), el("span", "", meta), el("small", "", scope), el("em", "", amount)); return card;
}

function orderListPage(scenarioId) {
  const state = orderStates[scenarioId] || orderStates["multi-status"];
  const { page, scroll } = root("T-04", scenarioId, "WK-CD-0236", "订单", "只显示本人负责的履约范围");
  page.classList.add("tui-with-nav");
  const summary = el("section", "tui2-list-summary");
  append(summary, el("div", "", null), tag(state.tone === "danger" ? "权限提醒" : state.tone === "warning" ? "弱网" : "今日任务", state.tone));
  append(summary.firstChild, el("h1", "", state.title), el("p", "", state.copy)); scroll.append(summary);
  const search = material("div", "tui2-search", "T-04-CTL-01"); search.innerHTML = "<b>⌕</b><span>搜索工单号、商品或片区</span>"; scroll.append(search);
  const filters = material("div", "tui2-tabs", "T-04-CTL-02");
  [["今日","3"],["待上门","2"],["施工中","1"],["待整改","1"],["已完成",""]].forEach(([label,count]) => { const item = el("span", label === state.tabs ? "is-active" : ""); item.innerHTML = `${label}${count ? `<b>${count}</b>` : ""}`; filters.append(item); });
  const more = material("button", "tui2-filter-button", "T-04-CTL-03"); more.type = "button"; more.textContent = "筛选⌄";
  const filterRow = el("div", "tui2-filter-row"); append(filterRow, filters, more); scroll.append(filterRow);

  if (scenarioId === "load-failed") {
    scroll.append(notice("暂时无法同步最新任务", "上次同步 08:56 · 不要据此前往现场，请重新加载确认状态。", "warning"));
    const recovery = el("section", "tui-card tui2-empty-state");
    append(recovery, el("b", "", "⌁"), el("h2", "", "连接中断"), el("p", "", "关键词与筛选条件已保留，重试不会重复变更工单。"), button("重新加载", "T-04-CTL-07", "tui-primary"), button("联系平台", "T-04-CTL-09", "tui-secondary")); scroll.append(recovery);
  } else if (scenarioId === "today-empty" || scenarioId === "filter-empty") {
    const empty = el("section", "tui-card tui2-empty-state");
    append(empty, el("b", "", scenarioId === "today-empty" ? "☀" : "⌕"), el("h2", "", state.title), el("p", "", scenarioId === "today-empty" ? "8月3日有2项已预约任务，可提前核对材料与路线。" : "清除状态与日期条件即可恢复全部本人服务单。"));
    if (scenarioId === "filter-empty") empty.append(button("清除筛选", "T-04-CTL-08", "tui-primary"));
    else empty.append(button("联系平台", "T-04-CTL-09", "tui-secondary"));
    scroll.append(empty);
  } else {
    if (scenarioId === "permission-limited") {
      const limit = material("div", "tui-dashboard-alert is-danger", "T-04-CTL-06");
      append(limit, el("b", "", "!"), el("span", "", "水电维修任务暂为只读；柜体与墙板安装不受影响。"), el("i", "", "查看恢复条件 ›")); scroll.append(limit);
    }
    const list = el("section", "tui2-order-list");
    append(list,
      orderCard("T-04-CTL-04", "09", "锦江区 · 模块厨房安装", "明日 09:00–12:00 · 约3–4km · 王**", "子单A / 厨房 / L型柜体安装", "预计到手 ¥625.60", "待上门", "warning"),
      orderCard("T-04-CTL-05", "14", scenarioId === "permission-limited" ? "成华区 · 水电点位整改" : "武侯区 · 墙板收口施工", "今天 14:00–17:00 · 约5–6km · 李**", scenarioId === "permission-limited" ? "整改单 / 水电点位 / 只读" : "服务工单 / 客厅背景墙", scenarioId === "permission-limited" ? "权限受限" : "预计到手 ¥386.40", scenarioId === "permission-limited" ? "待恢复" : "施工中", scenarioId === "permission-limited" ? "danger" : "success")
    );
    scroll.append(list, el("p", "tui-footnote", "安装服务单按具体订单项履约；多商家主单不会整体交给一个师傅。"));
  }
  page.append(workerNav("订单")); return page;
}

const detailStates = {
  "appointment-pending": { label: "待预约", tone: "warning", title: "等待确认上门时间", copy: "用户已选 8月2日上午，需在今天18:00前完成确认", meta: "等待双方确认", primary: "确认预约", secondary: "申请其他时段" },
  "arrival-pending": { label: "待上门", tone: "success", title: "明日 09:00 前往锦江区", copy: "商品已送达 · 用户已确认 · 材料工具待最后核对", meta: "距离约3–4km", primary: "到场签到", secondary: "打开导航" },
  "goods-not-ready": { label: "条件未满足", tone: "danger", title: "台面尚未确认到货", copy: "平台已暂停上门，等待商家补充可安装确认", meta: "请勿提前前往", primary: "上报异常", secondary: "联系平台" },
  rescheduled: { label: "用户已改约", tone: "warning", title: "新时段与既有任务冲突", copy: "用户申请改至 8月3日 14:00–17:00，需确认本人档期", meta: "原预约已保留", primary: "处理改约", secondary: "查看原预约" },
  "cancel-risk": { label: "取消风险", tone: "danger", title: "用户提出临时取消", copy: "平台正在按预约、到货和通知时间判断后果，不承诺补偿金额", meta: "规则快照 CRS-0418-01", primary: "提交现场/沟通证据", secondary: "查看规则" },
  remediation: { label: "整改工单", tone: "danger", title: "墙板阴角收口需返场", copy: "整改范围仅限2处阴角，须在8月4日18:00前响应", meta: "第1次整改", primary: "确认返场安排", secondary: "查看整改范围" }
};

function orderDetailPage(scenarioId) {
  const state = detailStates[scenarioId] || detailStates["arrival-pending"];
  const { page, scroll } = root("T-05", scenarioId, "ISO-260801-0418", "履约任务", "工单 ISO-260801-0418", "T-05-CTL-01");
  page.classList.add("tui-with-bottom");
  const hero = material("div", "", "T-05-CTL-02", "ISO-260801-0418"); hero.append(taskStatus(state.label, state.tone, state.title, state.copy, state.meta)); scroll.append(hero);
  if (scenarioId === "goods-not-ready") scroll.append(notice("创建前置条件未满足", "V1演示：商品已送达或平台确认可安装，且用户预约确认后才创建安装服务单；具体节点后台可配置、待业务确认。", "danger"));
  if (scenarioId === "cancel-risk") scroll.append(notice("不要私下承诺补偿", "到场前取消、失约、商品未到和地址错误均交由平台规则判断。", "warning"));

  const appointment = section("上门与联系", scenarioId === "rescheduled" ? "新时段待确认" : "预约已确认");
  append(appointment,
    pendingRow("T-05-CTL-03", "服务地址 / 导航", "成都·锦江区东大街片区", "门牌在允许节点按需展示", "APT-0418-0802"),
    pendingRow("T-05-CTL-04", "预约时间", scenarioId === "rescheduled" ? "8月3日 14:00–17:00" : "8月2日 09:00–12:00", scenarioId === "rescheduled" ? "与金牛区量房任务冲突" : "用户已确认", "APT-0418-0802")
  );
  const contactActions = el("div", "tui2-mini-actions"); append(contactActions, button("联系用户", "T-05-CTL-05", "tui-secondary"), button("工单消息", "T-05-CTL-06", "tui-secondary")); appointment.append(contactActions); scroll.append(appointment);

  const scope = section("本次履约范围", "绑定具体订单项，不含其他子单");
  const product = material("article", "tui2-product-scope", "T-05-CTL-07", "WOIS-0418-01");
  const img = document.createElement("img"); img.src = image.kitchen; img.alt = "L型模块厨房安装商品";
  append(product, img, el("div", "", null), tag("整装子项", "selected"));
  append(product.children[1], el("strong", "", "L型模块化厨房套装"), el("span", "", "OrderItem OI-KT-001 · 子单A"), el("small", "", "范围：地柜6组、吊柜4组、五金调试、基础收口")); scope.append(product);
  scope.append(pendingRow("T-05-CTL-08", "测量快照", "MS-SEL-1008-R2 · 已确认", "L墙3280mm / 短墙1860mm · 只读", "MS-SEL-1008-R2"));
  const checklist = material("div", "tui2-precheck", "T-05-CTL-09", "SCC-0418-01");
  [["柜体与五金","已到齐","success"],["台面",scenarioId === "goods-not-ready" ? "未确认到货" : "明日同车到","warning"],["自备工具","水平仪/冲击钻/防护膜","soft"]].forEach(([a,b,t]) => { const item = el("div"); append(item, el("span", "", a), tag(b,t)); checklist.append(item); }); scope.append(checklist); scroll.append(scope);

  const fee = section("平台定价与预计收入", "快照 PPS-CD-202608-V3");
  const prices = material("div", "tui2-price-lines", "T-05-CTL-10", "PPS-CD-202608-V3"); append(prices, row("标准安装费","¥680.00","平台统一定价"), row("交通/材料","¥0.00","增项须线上申请")); fee.append(prices);
  const income = material("div", "tui2-income-banner", "T-05-CTL-11", "IE-260801-0908"); income.innerHTML = "<span>服务收入 ¥680.00</span><i>− 平台服务费 8% ¥54.40</i><strong>预计到手 ¥625.60</strong>"; fee.append(income, notice("收费红线", "不得向用户线下加价或另行收费；聊天可发联系方式，但付款和增项必须在平台内完成。", "warning")); scroll.append(fee);
  scroll.append(notice("责任边界", "商品质量由平台负责；平台量房尺寸问题由平台负责；用户自测导致尺寸错误由用户承担；安装质量由施工师傅负责。", "info"));

  const timeline = material("section", "tui-card tui2-timeline", "T-05-CTL-12", "WOE-0418-01");
  append(timeline, el("h2", "", "履约时间线"), timelineItem("7月31日 16:20","安装服务单已创建","绑定子单A / 订单项 OI-KT-001","done"), timelineItem("8月1日 09:38",scenarioId === "remediation" ? "整改任务已派发" : "预约与到货核验",scenarioId === "goods-not-ready" ? "台面待商家确认" : "用户时段已确认", "current"), timelineItem("下一步", scenarioId === "remediation" ? "返场整改" : "到场签到","完工提交后仍需用户验收","future")); scroll.append(timeline);

  const detailSecondaryId = scenarioId === "appointment-pending" || scenarioId === "rescheduled" ? "T-05-CTL-14" : scenarioId === "cancel-risk" ? "T-05-CTL-15" : scenarioId === "remediation" ? "T-05-CTL-16" : "T-05-CTL-13";
  const detailSecondaryLabel = scenarioId === "appointment-pending" || scenarioId === "rescheduled" ? "申请改约" : scenarioId === "cancel-risk" ? "查看取消规则" : scenarioId === "remediation" ? "查看整改范围" : "上报异常";
  page.append(bottom(state.primary, "T-05-CTL-17", detailSecondaryLabel, detailSecondaryId));
  return page;
}

const workStates = {
  "checkin-ready": { label:"待到场签到",tone:"warning",title:"距预约开始还有 28 分钟",copy:"当前位置在服务地址约120m范围内，可按需完成签到",meta:"09:00–12:00",primary:"确认到场签到",secondary:"保存草稿" },
  "location-denied": { label:"定位未授权",tone:"danger",title:"无法自动核验到场位置",copy:"可开启一次定位，或提交门牌和现场照片进行人工核验",meta:"不公开精确轨迹",primary:"开启一次定位",secondary:"人工签到申诉" },
  "distance-anomaly": { label:"距离异常",tone:"danger",title:"当前位置距服务点约 1.8km",copy:"请确认是否选错工单；不要伪造签到，可提交现场证据复核",meta:"核验编号 ACI-0418-01",primary:"提交人工核验",secondary:"查看异常" },
  "customer-absent": { label:"用户不在场",tone:"warning",title:"已等待 18 分钟",copy:"已通过平台联系用户，未获得入户授权前不得擅自施工",meta:"平台调度已知悉",primary:"记录等待情况",secondary:"联系平台" },
  "site-blocked": { label:"现场条件不足",tone:"danger",title:"施工区未清场且水源未关闭",copy:"当前不具备安全开工条件，需暂停并等待责任方处理",meta:"2项阻断",primary:"暂停并上报",secondary:"保存证据" },
  "work-interrupted": { label:"施工已暂停",tone:"warning",title:"台面到货延迟，日志草稿已保存",copy:"恢复前需核对到货与用户时段，联网后不会重复上传",meta:"中断 46 分钟",primary:"恢复施工",secondary:"保存离线草稿" }
};

function workPage(scenarioId) {
  const state = workStates[scenarioId] || workStates["checkin-ready"];
  const { page, scroll } = root("T-06", scenarioId, "ISO-260801-0418", "到场与施工", "工单 ISO-260801-0418 · 厨房", "T-06-CTL-01");
  page.classList.add("tui-with-bottom");
  scroll.append(taskStatus(state.label,state.tone,state.title,state.copy,state.meta));
  scroll.append(notice("完工后的责任仍可追溯", "安装质量由施工师傅负责；商品质量、平台量房尺寸和用户自测尺寸问题按各自责任进入用户验收或售后。", "info"));
  const location = section("到场核验", "定位仅按本次任务申请");
  const locationStatus = el("div", "tui2-location-card"); locationStatus.dataset.entityId = "ACI-0418-01";
  append(locationStatus, el("div", "tui2-location-pulse", "⌖"), el("div", "", null), tag(scenarioId === "location-denied" ? "未授权" : scenarioId === "distance-anomaly" ? "距离异常" : "本次可核验", scenarioId === "checkin-ready" ? "success" : "warning"));
  append(locationStatus.children[1], el("strong", "", "成都·锦江区东大街片区"), el("span", "", scenarioId === "location-denied" ? "定位权限关闭 · 不持续采集" : scenarioId === "distance-anomaly" ? "系统估算约1.8km · 门牌不公开" : "系统估算约120m · 仅用于到场核验")); location.append(locationStatus);
  if (!["location-denied","distance-anomaly"].includes(scenarioId)) location.append(button("到场签到", "T-06-CTL-03", "tui-primary"));
  scroll.append(location);

  const site = section("现场开工核验", "4项 · 按当前工单范围");
  const siteList = material("div", "tui2-check-list", "T-06-CTL-06", "SCC-0418-01");
  append(siteList,
    checkItem("商品与五金到齐","柜体10组、五金包4箱", scenarioId === "site-blocked" ? "pending" : "done"),
    checkItem("施工区清场与成品保护",scenarioId === "site-blocked" ? "橱柜区域仍堆放家电" : "地面、电器已覆盖",scenarioId === "site-blocked" ? "blocked" : "done"),
    checkItem("水电与墙面条件",scenarioId === "site-blocked" ? "水源未关闭" : "墙面平整，水电点位一致",scenarioId === "site-blocked" ? "blocked" : "done"),
    checkItem("用户/授权人在场",scenarioId === "customer-absent" ? "暂未到场" : "王女士已核对范围",scenarioId === "customer-absent" ? "blocked" : "done")
  ); site.append(siteList);
  const evidence = material("div", "tui2-evidence-grid", "T-06-CTL-07", "WE-0418-001"); append(evidence, evidenceTile(image.kitchen,"施工区全景","08:52 · 周明远上传"), evidenceTile(image.living,"成品保护","08:54 · 对象：地面")); site.append(evidence);
  if (scenarioId === "work-interrupted") site.append(button("重试 1 个失败上传", "T-06-CTL-08", "tui-secondary"));
  scroll.append(site);

  const verify = section("尺寸与方案复核", "快照 MS-SEL-1008-R2 · 只读");
  const snapshot = material("div", "tui2-snapshot", "T-06-CTL-09", "MS-SEL-1008-R2"); append(snapshot, row("L墙 / 短墙","3280 / 1860 mm"), row("柜体完成面","900 mm"), row("阻碍物","燃气表1处 · 窗台1处")); verify.append(snapshot, notice("不一致怎么处理", "先停止相关工序并上报；方案外必要工作必须进入平台增项，不能线下报价。", "info"), button("确认具备开工条件", "T-06-CTL-10", "tui-primary")); scroll.append(verify);

  const log = section("施工日志", scenarioId === "work-interrupted" ? "离线草稿 · 尚未同步" : "今日 09:18 更新");
  const logBox = material("div", "tui2-log-box", "T-06-CTL-11", "WL-0418-0802");
  append(logBox, el("strong", "", scenarioId === "work-interrupted" ? "已完成地柜定位，等待台面到货" : "地柜定位与调平完成 40%"), el("p", "", "完成左侧3组地柜找平，燃气表检修口预留符合方案；未发现商品破损。")); log.append(logBox);
  const stageEvidence = material("div", "tui2-stage-upload", "T-06-CTL-12", "WE-0418-012"); stageEvidence.innerHTML = "<b>＋</b><span>添加阶段照片 / 视频</span><em>绑定工序、上传者和时间</em>"; log.append(stageEvidence);
  const actions = el("div", "tui2-mini-actions"); append(actions, button("异常 / 增项", "T-06-CTL-14", "tui-secondary"), button("保存草稿", "T-06-CTL-15", "tui-secondary")); log.append(actions); scroll.append(log);
  const workPrimaryId = scenarioId === "location-denied" ? "T-06-CTL-02" : scenarioId === "distance-anomaly" ? "T-06-CTL-04" : scenarioId === "site-blocked" ? "T-06-CTL-13" : "T-06-CTL-16";
  const workSecondaryId = scenarioId === "location-denied" ? "T-06-CTL-04" : scenarioId === "distance-anomaly" ? "T-06-CTL-05" : "";
  const workSecondaryLabel = scenarioId === "location-denied" ? "人工签到申诉" : scenarioId === "distance-anomaly" ? "查看距离异常" : "";
  page.append(bottom(state.primary, workPrimaryId, workSecondaryLabel, workSecondaryId));
  return page;
}

const additionStates = {
  "user-pending": { label:"待用户确认",tone:"warning",title:"增项方案已发送用户",copy:"用户需确认金额与工期；确认前不得施工增项",meta:"剩余 05:42:18",decision:"等待用户决定",canWork:false },
  "agreed-unpaid": { label:"已同意 · 待支付",tone:"warning",title:"用户已确认 ¥260.00",copy:"平台支付结果未完成，请勿线下收款或先施工",meta:"支付单待处理",decision:"等待平台支付",canWork:false },
  "paid-ready": { label:"已支付 · 可施工",tone:"success",title:"增项确认链路已完成",copy:"用户确认、平台支付与平台审核均已通过",meta:"价格快照已锁定",decision:"开始增项施工",canWork:true },
  "rejected-original-possible": { label:"用户拒绝",tone:"neutral",title:"原方案仍可安全履约",copy:"仅放弃柜体背板开孔增项，原安装范围可继续",meta:"不新增费用",decision:"按原方案继续",canWork:true },
  "required-rejected": { label:"必要增项被拒绝",tone:"danger",title:"原方案当前不可履约",copy:"燃气表检修口与柜体冲突，必须暂停并选择替代方案或平台介入",meta:"施工已暂停",decision:"选择处理路径",canWork:false },
  "platform-blocked": { label:"平台驳回 / 超时",tone:"danger",title:"现场证据无法支撑 2 处开孔",copy:"补充全景与尺寸标尺后可修改重提，或撤回本申请",meta:"审核编号 AR-8821",decision:"补证据或撤回",canWork:false }
};

function additionPage(scenarioId) {
  const state = additionStates[scenarioId] || additionStates["user-pending"];
  const { page, scroll } = root("T-07", scenarioId, "AWR-0418-01", "增项申请", "AWR-0418-01 · 工单 ISO-260801-0418", "T-07-CTL-01");
  page.classList.add("tui-with-bottom");
  scroll.append(taskStatus(state.label,state.tone,state.title,state.copy,state.meta));
  if (!state.canWork) scroll.append(notice("增项当前不可施工", scenarioId === "required-rejected" ? "原方案不可履约，必须暂停；禁止默认继续施工。" : "未完成确认、支付与审核前，不得施工或收取线下款。", scenarioId === "required-rejected" ? "danger" : "warning"));
  const request = section("申请内容", "平台价目，不可自由填价");
  request.append(pendingRow("T-07-CTL-02","增项原因","现场管线与方案外开孔","安装条件变化","AWR-0418-01"));
  const evidence = material("div", "tui2-evidence-grid", "T-07-CTL-03", "WE-0418-021"); append(evidence,evidenceTile(image.kitchen,"柜体背板全景","含燃气表与插座位置"),evidenceTile(image.bathroom,"标尺近照","孔位约φ60mm")); request.append(evidence);
  const item = material("article", "tui2-addition-item", "T-07-CTL-04", "AWI-0418-01");
  append(item, el("div", "tui2-add-icon", "孔"), el("div", "", null), tag("平台价目", "selected"));
  append(item.children[1], el("strong", "", "柜体背板标准开孔"), el("span", "", "成都柜体安装价目 · PP-CD-CAB-018")); request.append(item);
  const amount = material("div", "tui2-addition-calc", "T-07-CTL-05", "AWI-0418-01"); amount.innerHTML = "<div><span>数量</span><strong>2 处　⌄</strong></div><i>×</i><div><span>平台单价</span><strong>¥130.00</strong></div><i>=</i><div><span>合计</span><b>¥260.00</b></div>"; request.append(amount);
  request.append(pendingRow("T-07-CTL-06","价格规则快照","PPS-CD-202608-V3","用户与师傅两端一致","PPS-CD-202608-V3"),pendingRow("T-07-CTL-07","预计工期影响","增加约 40 分钟","不改变原预约日期","AWR-0418-01")); scroll.append(request);

  const progress = section("确认与支付进度", "付款必须在平台内完成");
  const user = material("div", "tui2-progress-row", "T-07-CTL-09"); append(user,el("i","",scenarioId === "user-pending" ? "1" : "✓"),el("div","",null),tag(scenarioId === "user-pending" ? "等待中" : scenarioId.includes("rejected") ? "已拒绝" : "已完成",scenarioId === "user-pending" ? "warning" : scenarioId.includes("rejected") ? "danger" : "success")); append(user.children[1],el("strong","","用户确认"),el("span","",scenarioId.includes("rejected") ? "用户拒绝本次增项" : scenarioId === "user-pending" ? "等待用户查看金额与工期" : "8月2日 10:12 已确认"));
  const payment = material("div", "tui2-progress-row", "T-07-CTL-10"); append(payment,el("i","",scenarioId === "paid-ready" ? "✓" : "2"),el("div","",null),tag(scenarioId === "paid-ready" ? "已支付" : scenarioId === "agreed-unpaid" ? "待支付" : "未触发",scenarioId === "paid-ready" ? "success" : "warning")); append(payment.children[1],el("strong","","平台支付"),el("span","",scenarioId === "paid-ready" ? "微信支付 ¥260.00 · 平台记录" : "不得使用微信私下转账"));
  const review = material("div", "tui2-progress-row", "T-07-CTL-11"); append(review,el("i","",scenarioId === "paid-ready" ? "✓" : "3"),el("div","",null),tag(scenarioId === "platform-blocked" ? "已驳回" : scenarioId === "paid-ready" ? "已通过" : "待审核",scenarioId === "platform-blocked" ? "danger" : scenarioId === "paid-ready" ? "success" : "soft")); append(review.children[1],el("strong","","平台审核"),el("span","",scenarioId === "platform-blocked" ? "证据不足，需补全景和标尺" : "核对价目、范围和合规"));
  append(progress,user,payment,review); scroll.append(progress);

  if (["rejected-original-possible","required-rejected"].includes(scenarioId)) {
    const path = el("section", "tui-card tui2-decision-path"); path.dataset.entityId = "WOIS-0418-01";
    append(path,el("h2","","用户拒绝后的履约路径"),checkItem("保留原方案",scenarioId === "rejected-original-possible" ? "本单仍可安全履约" : "管线冲突，当前不可履约",scenarioId === "rejected-original-possible" ? "done" : "blocked"),checkItem("暂停等待替代方案","平台与用户共同确认后再施工","pending"),checkItem("取消/售后或平台介入","不得默认继续施工","pending")); scroll.append(path);
  }
  const support = el("div", "tui2-mini-actions");
  append(support, button("撤回申请", "T-07-CTL-12", "tui-secondary"), button("平台支持", "T-07-CTL-15", "tui-secondary")); scroll.append(support);
  page.append(bottom(state.decision, scenarioId === "paid-ready" || scenarioId === "rejected-original-possible" ? "T-07-CTL-13" : scenarioId === "required-rejected" ? "T-07-CTL-14" : "T-07-CTL-08"));
  return page;
}

const completionStates = {
  ready:{label:"可提交",tone:"success",title:"本工单完工资料已齐",copy:"8项清单、6张照片、1段视频已绑定本服务单范围",meta:"提交后进入用户验收",primary:"提交用户验收",secondary:"保存草稿"},
  "evidence-missing":{label:"3项阻断",tone:"danger",title:"完工证据尚不完整",copy:"缺少台面收口全景、垃圾清运照片和五金调试结果",meta:"草稿已保存",primary:"定位缺失项",secondary:"保存草稿"},
  "customer-absent":{label:"用户不在场",tone:"warning",title:"可提交平台验收通知",copy:"现场确认是可选证据，不得由师傅代签；请记录离场状态",meta:"平台将通知用户",primary:"提交用户验收",secondary:"记录离场"},
  submitting:{label:"提交处理中",tone:"warning",title:"正在确认原请求结果",copy:"请勿重复提交，系统将按幂等键查询验收任务",meta:"请求 CS-0418-01",primary:"查询提交结果",secondary:"联系平台"},
  submitted:{label:"已提交 · 待验收",tone:"success",title:"用户验收任务已创建",copy:"完工提交不等于订单完成；无争议时用户验收或30天自动确认",meta:"8月2日 17:36",primary:"查看提交记录",secondary:"工单消息"},
  returned:{label:"被退回",tone:"danger",title:"需补充收口证据并整改1处",copy:"平台退回原因：水槽下方收口缺少近照，右侧门板缝隙需调整",meta:"8月4日18:00前响应",primary:"查看退回项",secondary:"联系平台"}
};

function completionPage(scenarioId) {
  const state = completionStates[scenarioId] || completionStates.ready;
  const { page, scroll } = root("T-08", scenarioId, "CS-0418-01", "完工提交", "工单 ISO-260801-0418 · 提交 CS-0418-01", "T-08-CTL-01");
  page.classList.add("tui-with-bottom");
  scroll.append(taskStatus(state.label,state.tone,state.title,state.copy,state.meta));
  if (scenarioId === "submitted") scroll.append(notice("完工 ≠ 订单自动完成", "提交后进入C端验收；30天自动确认是后台可配置规则，售后、整改或争议中倒计时暂停。", "info"));
  if (scenarioId === "submitting") scroll.append(notice("防止重复提交", "当前请求结果未知，仅查询原幂等键，不重复创建 AcceptanceTask。", "warning"));
  const checklist = section("完工清单", scenarioId === "evidence-missing" ? "5/8 已完成" : "8/8 已完成");
  const list = material("div", "tui2-check-list", "T-08-CTL-02", "CS-0418-01");
  append(list,checkItem("柜体与门板安装","10组柜体完成调平与固定","done"),checkItem("台面与收口",scenarioId === "evidence-missing" ? "缺少台面收口全景" : "阴阳角与挡水条已核对",scenarioId === "evidence-missing" ? "blocked" : "done"),checkItem("五金调试",scenarioId === "evidence-missing" ? "缺少开合测试结果" : "铰链与抽屉顺畅",scenarioId === "evidence-missing" ? "blocked" : "done"),checkItem("现场清理",scenarioId === "evidence-missing" ? "缺少垃圾清运照片" : "包装与施工垃圾已清运",scenarioId === "evidence-missing" ? "blocked" : "done")); checklist.append(list);
  scroll.append(checklist);

  const evidenceCard = section("完工照片与视频", "按订单项 / 空间归属");
  const evidence = material("div", "tui2-evidence-grid", "T-08-CTL-03", "WE-0418-COMPLETE");
  append(evidence,evidenceTile(image.kitchen,"厨房完工全景","订单项 OI-KT-001 · 17:08"),evidenceTile(image.living,"柜门与收口细节",scenarioId === "evidence-missing" ? "缺少台面近照" : "4张细节已齐",scenarioId === "evidence-missing" ? "warning" : "")); evidenceCard.append(evidence); scroll.append(evidenceCard);

  const handover = section("材料、清理与遗留", "提交内容将进入用户验收");
  append(handover,
    pendingRow("T-08-CTL-05","材料使用","柜体10组 · 五金4包 · 余料已交接","批次与订单项一致","MUR-0418-01"),
    pendingRow("T-08-CTL-06","现场清理",scenarioId === "evidence-missing" ? "待补垃圾清运证据" : "已完成","成品保护已撤除","CS-0418-01"),
    pendingRow("T-08-CTL-07","遗留事项",scenarioId === "returned" ? "右侧门板缝隙需整改" : "无未披露遗留","已知问题不得隐瞒","CS-0418-01")
  ); scroll.append(handover);

  const customer = section("用户现场确认", "可选，不得代签");
  const presence = material("div", "tui2-presence", "T-08-CTL-08", "AT-0418-01");
  append(presence,tag(scenarioId === "customer-absent" ? "用户不在场" : "用户在场",scenarioId === "customer-absent" ? "warning" : "success"),el("span","",scenarioId === "customer-absent" ? "平台将在提交后发送验收通知" : "王女士已现场查看，尚未进行正式验收")); customer.append(presence);
  if (scenarioId !== "customer-absent") customer.append(button("请用户在平台确认现场意见", "T-08-CTL-09", "tui-secondary")); scroll.append(customer);

  scroll.append(button("保存完工草稿", "T-08-CTL-10", "tui-secondary"));
  const primaryId = scenarioId === "evidence-missing" ? "T-08-CTL-04" : scenarioId === "submitting" ? "T-08-CTL-12" : scenarioId === "returned" ? "T-08-CTL-13" : "T-08-CTL-11";
  const secondaryId = scenarioId === "submitting" || scenarioId === "returned" ? "T-08-CTL-14" : "";
  const secondaryLabel = scenarioId === "submitting" || scenarioId === "returned" ? "联系平台" : "";
  page.append(bottom(state.primary,primaryId,secondaryLabel,secondaryId)); return page;
}

export const tui2Renderers = {
  "T-04": orderListPage,
  "T-05": orderDetailPage,
  "T-06": workPage,
  "T-07": additionPage,
  "T-08": completionPage
};
