const image = {
  kitchen: "./assets/images/product-kitchen.png",
  bathroom: "./assets/images/case-bathroom.png",
  living: "./assets/images/case-living-room.png"
};

function el(tag, className = "", text = null) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== null) node.textContent = text;
  return node;
}

function append(parent, ...children) {
  parent.append(...children.filter(Boolean));
  return parent;
}

function button(label, id, className = "ui5-button") {
  const node = el("button", className, label);
  node.type = "button";
  node.dataset.controlId = id;
  node.dataset.interactionStatus = "interaction-pending";
  node.setAttribute("aria-disabled", "true");
  return node;
}

function material(tagName, className, id) {
  const node = el(tagName, className);
  node.dataset.controlId = id;
  node.dataset.interactionStatus = "interaction-pending";
  return node;
}

function tag(text, tone = "") {
  return el("span", `ui5-tag${tone ? ` is-${tone}` : ""}`, text);
}

function statusBar() {
  const node = el("div", "phone-status");
  append(node, el("span", "", "09:41"), el("span", "status-icons", "▮▮ ᯤ ▰"));
  return node;
}

function avatar(text, tone = "clay", large = false) {
  return el("div", `ui5-avatar is-${tone}${large ? " is-large" : ""}`, text.slice(0, 1));
}

function notice(title, copy, tone = "info") {
  const node = el("div", `ui5-notice is-${tone}`);
  append(node, el("b", "", tone === "danger" ? "!" : tone === "success" ? "✓" : "i"));
  const text = el("div");
  append(text, el("strong", "", title), el("span", "", copy));
  append(node, text);
  return node;
}

function listRoot(scenarioId) {
  const page = el("main", "ui5-page ui5-inbox-page");
  page.dataset.pageId = "C-13";
  page.dataset.stateId = scenarioId;
  page.dataset.entityId = "UNREAD-C-13";
  page.append(statusBar());
  const scroll = el("div", "ui5-inbox-scroll");
  page.append(scroll);
  return { page, scroll };
}

function inboxHeader(scenarioId) {
  const allRead = scenarioId === "all-read";
  const header = el("header", "ui5-inbox-header");
  const title = el("div");
  append(title, el("h1", "", "消息"), tag(allRead ? "暂无未读" : "6 条未读", allRead ? "soft" : "danger"));
  append(header, title, button(allRead ? "已全部读完" : "全部已读", "C-13-CTL-02", "ui5-mark-read"));
  const search = el("label", "ui5-search");
  append(search, el("span", "", "⌕"));
  const input = el("input"); input.type = "search"; input.placeholder = "搜索师傅、商家、订单号或消息"; input.setAttribute("aria-label", "搜索会话");
  input.dataset.controlId = "C-13-CTL-01";
  input.dataset.interactionStatus = "interaction-pending";
  search.append(input);
  header.append(search);
  return header;
}

function fixedEntry(icon, title, message, time, unread, id, tone) {
  const row = material("article", "ui5-fixed-entry", id);
  append(row, el("div", `ui5-fixed-icon is-${tone}`, icon));
  const copy = el("div"); append(copy, el("strong", "", title), el("span", "", message));
  const meta = el("div"); append(meta, el("time", "", time), unread ? el("b", "ui5-unread", String(unread)) : null);
  append(row, copy, meta);
  return row;
}

const conversations = {
  worker: { name: "周明远", role: "已匹配师傅", ref: "找工需求 SR-260731-0826", msg: "我明天 9 点前到，进门前会再发消息。", time: "09:18", unread: 2, flags: ["置顶"], tone: "clay", id: "C-13-CTL-06" },
  merchant: { name: "成都整家严选", role: "认证商家", ref: "报价 QV-KIT-004 · 厨房套装", msg: "奶咖门板批次已确认，报价有效期到明天 18:00。", time: "昨天", unread: 3, flags: [], tone: "sage", id: "C-13-CTL-07" },
  support: { name: "平台客服 · 小爱", role: "官方客服", ref: "退款申请 RF-260730-019", msg: "已收到现场照片，正在核对是否存在额外收费。", time: "周二", unread: 1, flags: ["免打扰"], tone: "gold", id: "C-13-CTL-08" },
  closed: { name: "安装售后协调组", role: "平台会话", ref: "售后 AS-260618-042 · 已结束", msg: "本次整改已验收，会话转为只读。", time: "6月28日", unread: 0, flags: ["已关闭"], tone: "gray", id: "C-13-CTL-09" }
};

function conversationRow(item, allRead = false) {
  const row = material("article", "ui5-conversation", item.id);
  row.dataset.entityId = item.id === "C-13-CTL-06" ? "CONV-WORKER-0826" : item.id;
  append(row, avatar(item.name, item.tone));
  const copy = el("div", "ui5-conversation-copy");
  const name = el("div", "ui5-conversation-name"); append(name, el("strong", "", item.name), tag(item.role, "verified"));
  const reference = el("div", "ui5-conversation-ref"); append(reference, el("span", "", "关联"), el("b", "", item.ref));
  append(copy, name, reference, el("p", "", item.msg));
  const meta = el("div", "ui5-conversation-meta");
  append(meta, el("time", "", item.time), !allRead && item.unread ? el("b", "ui5-unread", String(item.unread)) : null);
  const flags = el("div", "ui5-flags"); item.flags.forEach((flag) => flags.append(tag(flag, flag === "已关闭" ? "closed" : "soft"))); meta.append(flags);
  append(row, copy, meta);
  return row;
}

function bottomNav() {
  const nav = material("nav", "ui5-bottom-nav", "C-13-CTL-10");
  nav.setAttribute("aria-label", "C端底部导航");
  [["⌂","主页"],["⌖","找工帮"],["◫","消息"],["◉","我的"]].forEach(([icon,label]) => {
    const item = el("div", label === "消息" ? "is-active" : ""); append(item, el("b", "", icon), el("span", "", label)); nav.append(item);
  });
  return nav;
}

function inboxPage(scenarioId) {
  const empty = scenarioId === "first-use-empty";
  const failed = scenarioId === "load-failed";
  const allRead = scenarioId === "all-read";
  const closed = scenarioId === "conversation-closed";
  const { page, scroll } = listRoot(scenarioId);
  scroll.append(inboxHeader(scenarioId));
  const fixed = el("section", "ui5-fixed-grid");
  fixed.append(
    fixedEntry("铃", "平台通知", allRead ? "阶段款与派单消息已全部读完" : "阶段款支付成功 · 订单进入备货", "08:32", allRead ? 0 : 2, "C-13-CTL-03", "clay"),
    fixedEntry("爱", "平台客服", "订单、退款、量房与额外收费投诉", "在线", 0, "C-13-CTL-04", "sage")
  );
  scroll.append(fixed);

  const filters = material("section", "ui5-inbox-filters", "C-13-CTL-05");
  ["全部", "未读", "师傅", "商家", "客服"].forEach((value, index) => filters.append(tag(value, index === 0 ? "active" : "soft")));
  scroll.append(filters);

  const list = el("section", "ui5-conversation-list");
  const head = el("div", "ui5-list-head");
  append(head, el("h2", "", empty ? "开始第一次沟通" : failed ? "会话暂未加载" : closed ? "最近与已结束会话" : "最近会话"), el("span", "", empty ? "平台客服随时可用" : failed ? "固定入口仍可使用" : `${allRead ? 4 : 6} 个会话`));
  list.append(head);
  if (empty) {
    const state = el("div", "ui5-inbox-state");
    append(state, el("div", "ui5-empty-illustration", "✦"), el("h3", "", "还没有业务会话"), el("p", "", "浏览商品、提交找工需求或创建订单后，师傅、商家和平台消息会集中显示在这里。"));
    const actions = el("div"); append(actions, el("span", "", "联系平台客服"), el("span", "", "回主页看看")); state.append(actions); list.append(state);
  } else if (failed) {
    const state = el("div", "ui5-inbox-state is-error");
    append(state, el("div", "ui5-empty-illustration", "!"), el("h3", "", "网络开小差，会话列表没加载出来"), el("p", "", "未读数和消息内容尚未更新。重试不会重复标记已读。"), el("span", "ui5-state-action", "重新加载会话")); list.append(state);
  } else if (closed) {
    list.append(conversationRow(conversations.closed, true), conversationRow(conversations.support, true), conversationRow(conversations.worker, true));
  } else {
    list.append(conversationRow(conversations.worker, allRead), conversationRow(conversations.merchant, allRead), conversationRow(conversations.support, allRead));
  }
  scroll.append(list);
  page.append(bottomNav());
  return page;
}

const chatProfiles = {
  worker: { name: "周明远", role: "已匹配师傅", status: "明日 09:00 上门", avatar: "周", tone: "clay", context: "找工需求 SR-260731-0826", sub: "橱柜标准安装 · 锦江区东大街片区", entity: "CONV-WORKER-0826" },
  merchant: { name: "成都整家严选", role: "认证商家", status: "报价有效至明日 18:00", avatar: "整", tone: "sage", context: "报价 QV-KIT-004", sub: "L型模块化厨房套装 · 商家已确认", entity: "CONV-MERCHANT-016" },
  support: { name: "平台客服 · 小爱", role: "官方客服", status: "当前由 209 号客服跟进", avatar: "爱", tone: "gold", context: "客服工单 CS-260731-209", sub: "退款 / 额外收费投诉 · 处理中", entity: "CONV-SUPPORT-209" }
};

function chatRoot(scenarioId, profile) {
  const page = el("main", "ui5-page ui5-chat-page");
  page.dataset.pageId = "C-14";
  page.dataset.stateId = scenarioId;
  page.dataset.entityId = profile.entity;
  page.append(statusBar());
  const header = el("header", "ui5-chat-header");
  append(header, button("‹", "C-14-CTL-01", "icon-button"), avatar(profile.avatar, profile.tone));
  const identity = material("div", "ui5-chat-identity", "C-14-CTL-02");
  const name = el("div"); append(name, el("strong", "", profile.name), tag(profile.role, "verified"));
  append(identity, name, el("span", "", profile.status));
  append(header, identity, el("span", "ui5-chat-more", "•••"));
  page.append(header);
  const context = material("section", "ui5-chat-context", "C-14-CTL-03");
  const copy = el("div"); append(copy, el("strong", "", profile.context), el("span", "", profile.sub));
  append(context, el("div", "ui5-context-icon", profile.role.includes("师傅") ? "工" : profile.role.includes("商家") ? "货" : "服"), copy, tag(profile.role.includes("客服") ? "平台受理" : "查看进度", "active"));
  page.append(context);
  const scroll = el("div", "ui5-message-scroll");
  page.append(scroll);
  return { page, scroll };
}

function timeDivider(text) {
  return el("div", "ui5-time-divider", text);
}

function bubble(side, text, options = {}) {
  const row = el("div", `ui5-message-row is-${side}${options.failed ? " is-failed" : ""}`);
  const box = el("div", "ui5-bubble");
  if (options.sender) box.append(el("small", "", options.sender));
  box.append(el("p", "", text));
  if (options.meta) box.append(el("span", "", options.meta));
  if (options.failed) box.append(tag("发送失败 · 草稿已保留", "danger"));
  if (side === "me") append(row, box, avatar("林", "me")); else append(row, avatar(options.avatar || "周", options.tone || "clay"), box);
  return row;
}

function referenceCard(kind, title, desc, status, imageSrc = null, annotated = true) {
  const card = annotated ? material("article", "ui5-reference-card", "C-14-CTL-05") : el("article", "ui5-reference-card");
  if (imageSrc) { const img=document.createElement("img"); img.src=imageSrc; img.alt=title; card.append(img); }
  const icon = imageSrc ? null : el("div", "ui5-reference-icon", kind.slice(0, 1));
  const copy = el("div"); append(copy, el("span", "", kind), el("strong", "", title), el("small", "", desc));
  append(card, icon, copy, tag(status, "active"));
  return card;
}

function mediaMessage(type, failed = false) {
  const row = el("div", "ui5-message-row is-me");
  const media = failed ? material("div", "ui5-media-message is-failed", "C-14-CTL-08") : el("div", "ui5-media-message");
  const img=document.createElement("img"); img.src=type === "视频" ? image.living : image.kitchen; img.alt=type === "视频" ? "现场短视频封面" : "厨房现场照片"; media.append(img);
  append(media, el("b", "", type === "视频" ? "▶ 00:18" : "现场照片"), failed ? el("span", "", "上传失败 · 点击重试") : el("span", "", "已发送"));
  append(row, media, avatar("林", "me"));
  return row;
}

function supportTopics() {
  const node = material("section", "ui5-support-topics", "C-14-CTL-16");
  append(node, el("strong", "", "请选择要咨询的问题"));
  ["订单进度", "退款申请", "99元量房", "额外收费投诉"].forEach((value) => node.append(tag(value, value.includes("投诉") ? "danger" : "soft")));
  return node;
}

function inputBar(options = {}) {
  const bar = el("footer", `ui5-input-bar${options.readOnly ? " is-readonly" : ""}`);
  if (options.readOnly) {
    append(bar, el("span", "", "会话已结束，仅可查看历史记录"), button("联系平台客服", "C-14-CTL-16", "ui5-readonly-action"));
    return bar;
  }
  const field = el("div", "ui5-compose");
  field.append(button("☺", "C-14-CTL-10", "ui5-compose-icon"));
  const input = el("div", "ui5-compose-field", options.value || "输入消息、手机号或微信号");
  input.dataset.controlId = "C-14-CTL-09"; input.dataset.interactionStatus = "interaction-pending";
  field.append(input, button("＋", "C-14-CTL-11", "ui5-compose-icon"));
  append(bar, field, button("订单卡", "C-14-CTL-12", "ui5-order-insert"), button("发送", "C-14-CTL-13", "ui5-send"));
  const attach = el("div", "ui5-attachment-panel");
  [["▧","图片"],["▶","短视频"],["◫","拍摄"],["▤","订单/商品"]].forEach(([icon,label]) => { const item=el("div"); append(item,el("b","",icon),el("span","",label));attach.append(item); });
  bar.append(attach);
  return bar;
}

function menuPreview() {
  const menu = material("div", "ui5-message-menu", "C-14-CTL-14");
  ["撤回", "删除", "举报", "投诉"].forEach((item) => menu.append(el("span", "", item)));
  return menu;
}

function workerMessages(scroll, scenarioId) {
  const historyFailed = scenarioId === "history-failed";
  if (historyFailed) scroll.append(material("div", "ui5-history-failed", "C-14-CTL-04"));
  if (historyFailed) scroll.firstChild.innerHTML = `<b>更早消息加载失败</b><span>当前消息不会丢失</span><i>重新加载</i>`;
  else scroll.append(button("加载更早消息", "C-14-CTL-04", "ui5-load-history"));
  scroll.append(timeDivider("今天 09:02"));
  scroll.append(referenceCard("派单结果", "已匹配周明远师傅", "MR-260731-0826 · 评分 4.9", "平台确认"));
  scroll.append(bubble("other", "林女士您好，我看过需求里的厨房照片。明天 9 点前到，进门前会再发消息。", { sender: "周明远 · 已匹配师傅", avatar: "周", meta: "09:06" }));
  scroll.append(bubble("me", "好的。门禁需要登记，我的电话是 138 6623 5268，微信 ajz_lin。", { meta: "09:08 · 已读" }));
  scroll.append(mediaMessage("图片"));
  scroll.append(referenceCard("测量任务", "厨房安装范围与测量快照", "MT-KIT-001 · MS-KIT-001-V1", "只读快照", null, false));
  scroll.append(bubble("other", "收到，现场只按平台订单范围施工。如有新增项目，我会先在平台发起确认。", { avatar: "周", meta: "09:18" }));
}

function merchantMessages(scroll) {
  scroll.append(button("加载更早消息", "C-14-CTL-04", "ui5-load-history"), timeDivider("昨天 16:42"));
  scroll.append(referenceCard("商品 / 报价", "L型模块化厨房套装", "奶咖哑光 · QV-KIT-004 · ¥89,301", "商家已确认", image.kitchen));
  scroll.append(bubble("other", "奶咖门板批次已确认，台面非标转角按报价 V4 生产，不会另收加工费。", { sender: "成都整家严选 · 认证商家", avatar: "整", tone: "sage", meta: "16:45" }));
  scroll.append(bubble("me", "请再确认吊柜是 2 组，配送和平台统一安装都包含在报价里。", { meta: "16:49 · 已读" }));
  scroll.append(referenceCard("订单草稿", "主订单提交前确认", "MOD-240731-016 · 含配送与平台安装", "待用户确认", null, false));
}

function supportMessages(scroll) {
  scroll.append(button("加载更早消息", "C-14-CTL-04", "ui5-load-history"), supportTopics(), timeDivider("今天 10:16"));
  scroll.append(bubble("other", "您好，我是 209 号客服。请问本次要处理退款申请，还是师傅提出的额外收费？", { sender: "平台客服 · 小爱", avatar: "爱", tone: "gold", meta: "10:16" }));
  scroll.append(referenceCard("客服工单", "额外收费投诉", "CS-260731-209 · 已关联聊天证据", "处理中"));
  scroll.append(bubble("me", "师傅说要线下再收 300 元，我没有付款，聊天截图已经上传。", { meta: "10:19 · 已读" }));
  scroll.append(bubble("other", "处理正确。平台统一定价，未确认前不要线下付款。我们会核对，不会在页面里提前写成已处罚。", { avatar: "爱", tone: "gold", meta: "10:21" }));
}

function chatPage(scenarioId) {
  const merchant = scenarioId === "merchant-quote";
  const support = scenarioId === "support-complaint";
  const profile = support ? chatProfiles.support : merchant ? chatProfiles.merchant : chatProfiles.worker;
  const { page, scroll } = chatRoot(scenarioId, profile);
  if (support) supportMessages(scroll);
  else if (merchant) merchantMessages(scroll);
  else workerMessages(scroll, scenarioId);

  if (scenarioId === "contact-safety") {
    const safety = material("section", "ui5-safety-sheet", "C-14-CTL-06");
    safety.innerHTML = `<div><b>首次发送联系方式</b><span>可以继续发送手机号或微信号。线下沟通风险需自行判断；付款、补差价和加价必须在平台内完成。</span></div><strong class="ui5-safety-continue">知道了，继续发送</strong>`;
    scroll.append(safety);
  }
  if (scenarioId === "offline-surcharge") {
    scroll.append(bubble("other", "现场如果要加一条收口，线下再给我 300 元就可以。", { avatar: "周", meta: "09:24" }));
    const risk = material("section", "ui5-surcharge-risk", "C-14-CTL-15");
    risk.innerHTML = `<b>发现可能的线下加价</b><span>安装费由平台统一定价。请勿线下付款，可保留消息证据并向平台投诉。</span><i>查看收费依据</i><strong>投诉额外收费</strong>`;
    scroll.append(risk);
  }
  if (scenarioId === "upload-failed") scroll.append(mediaMessage("视频", true), notice("附件上传失败", "文字草稿与已成功图片均已保留，仅重试这段 18 秒视频。", "danger"));
  if (scenarioId === "send-failed") {
    scroll.append(bubble("me", "明天到之前请提前 20 分钟联系我。", { failed: true }));
    scroll.append(button("查询发送结果并重试", "C-14-CTL-07", "ui5-retry-send"));
  }
  if (scenarioId === "read-only") scroll.append(notice("本次服务会话已结束", "历史记录仍可查看。若有新的退款、维修或收费问题，请创建平台客服会话。", "info"));
  if (scenarioId === "worker-normal") scroll.append(menuPreview());

  if (scenarioId === "contact-safety") page.append(inputBar({ value: "我的电话 138 6623 5268，微信 ajz_lin" }));
  else if (scenarioId === "send-failed") page.append(inputBar({ value: "明天到之前请提前 20 分钟联系我。" }));
  else if (scenarioId === "read-only") page.append(inputBar({ readOnly: true }));
  else page.append(inputBar());
  return page;
}

export const ui5Renderers = {
  "C-13": inboxPage,
  "C-14": chatPage
};
