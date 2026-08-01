const images = {
  living: "./assets/images/case-living-room.png",
  kitchen: "./assets/images/product-kitchen.png",
  bathroom: "./assets/images/case-bathroom.png"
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

function material(tagName, className, id, entityId = "") {
  const node = el(tagName, className);
  node.dataset.controlId = id;
  node.dataset.interactionStatus = "interaction-pending";
  if (entityId) node.dataset.entityId = entityId;
  return node;
}

function button(label, id, className = "ui6b-button") {
  const node = material("button", className, id);
  node.type = "button";
  node.textContent = label;
  node.setAttribute("aria-disabled", "true");
  return node;
}

function tag(text, tone = "soft") {
  return el("span", `ui6-tag is-${tone}`, text);
}

function icon(text, tone = "clay") {
  return el("b", `ui6-icon is-${tone}`, text);
}

function statusBar() {
  const bar = el("div", "phone-status");
  append(bar, el("span", "", "09:41"), el("span", "status-icons", "▮▮ ᯤ ▰"));
  return bar;
}

function pageRoot(pageId, scenarioId, className, entityId) {
  const page = el("main", `ui6-page ui6b-page ${className}`);
  page.dataset.pageId = pageId;
  page.dataset.stateId = scenarioId;
  page.dataset.entityId = entityId;
  page.append(statusBar());
  return page;
}

function header(title, subtitle, backId, pill) {
  const node = el("header", "ui6-header ui6b-header");
  node.append(button("‹", backId, "ui6-back"));
  const copy = el("div", "ui6-header-copy");
  append(copy, el("h1", "", title), el("span", "", subtitle));
  append(node, copy, pill ? tag(pill, "soft") : null);
  return node;
}

function sectionHead(title, meta = "") {
  const head = el("div", "ui6-section-head");
  append(head, el("h2", "", title), meta ? el("span", "", meta) : null);
  return head;
}

function notice(title, copy, tone = "info") {
  const box = el("section", `ui6b-notice is-${tone}`);
  append(box, icon(tone === "danger" ? "!" : tone === "success" ? "✓" : "i", tone === "danger" ? "red" : tone === "success" ? "sage" : "gold"));
  const text = el("div");
  append(text, el("strong", "", title), el("p", "", copy));
  append(box, text);
  return box;
}

function photo(src, label, state = "") {
  const figure = el("figure", `ui6b-photo${state ? ` is-${state}` : ""}`);
  const img = document.createElement("img");
  img.src = src;
  img.alt = label;
  append(figure, img, el("figcaption", "", label));
  return figure;
}

const acceptanceStates = {
  "await-acceptance": { status: "待验收", tone: "warn", title: "请核对安装结果", meta: "安装完成于 7月31日 16:40", clock: "距自动确认还有 29天 6小时", next: "完成五类清单后再决定" },
  "partial-failed": { status: "发现 2 项问题", tone: "danger", title: "部分验收项不合格", meta: "拼缝高差与成品保护需处理", clock: "提交售后后倒计时将暂停", next: "补充证据并申请整改" },
  reinspection: { status: "第 2 次验收", tone: "info", title: "整改结果已提交", meta: "师傅 8月1日 10:16 完成第1轮整改", clock: "再次验收期间倒计时暂停", next: "对照前后证据复核" },
  "dispute-paused": { status: "平台处理中", tone: "danger", title: "责任争议待判定", meta: "平台客服 209 正在核对测量与安装记录", clock: "自动确认已暂停 · 不消耗剩余时间", next: "等待平台结论或补充证据" },
  "auto-near": { status: "剩余 18小时", tone: "danger", title: "自动确认即将触发", meta: "当前没有售后、整改或争议记录", clock: "明日 10:00 自动确认 · 规则可配置", next: "及时验收或提交问题" },
  "completed-rated": { status: "已确认", tone: "success", title: "验收与两类评价已完成", meta: "8月1日 09:26 用户确认", clock: "质保卡已生效 · 评价已分对象归档", next: "查看质保与评价详情" }
};

function acceptanceHero(state) {
  const hero = el("section", `ui6b-hero is-${state.tone}`);
  const copy = el("div");
  append(copy, tag(state.status, state.tone), el("h2", "", state.title), el("p", "", state.meta));
  const clock = material("div", "ui6b-clock", "C-18-CTL-12", "ACCLOCK-260731-008");
  append(clock, el("strong", "", state.clock), el("small", "", "30天自动确认及暂停条件均为后台可配置"));
  append(hero, copy, clock, el("span", "ui6b-next", `下一步：${state.next}`));
  return hero;
}

function acceptanceContext() {
  const card = material("section", "ui6b-context-card", "C-18-CTL-02", "AT-260731-008");
  const image = document.createElement("img");
  image.src = images.living;
  image.alt = "客厅墙板与收纳安装结果";
  const copy = el("div");
  append(copy,
    el("small", "", "主订单 MO-240620-008 · 子单 MSO-240620-008-A"),
    el("strong", "", "客厅墙板与收纳散件"),
    el("span", "", "客厅电视墙 18.6㎡ · OrderItem OI-WALL-008-02"),
    el("span", "", "安装服务单 ISO-260731-047 · 周明远师傅")
  );
  append(card, image, copy, tag("平台安装", "verified"));
  return card;
}

function checklistRow(groupId, title, detail, result, tone, note = "") {
  const row = el("article", `ui6b-check-row is-${tone}`);
  const mark = el("b", "", result === "通过" ? "✓" : result === "待核对" ? "·" : "!");
  const copy = el("div");
  append(copy, el("strong", "", title), el("span", "", detail), note ? el("small", "", note) : null);
  append(row, mark, copy, tag(result, tone));
  if (groupId) {
    row.dataset.controlId = groupId;
    row.dataset.interactionStatus = "interaction-pending";
  }
  return row;
}

function acceptanceChecklist(scenarioId) {
  const failed = scenarioId === "partial-failed";
  const reinspection = scenarioId === "reinspection";
  const completed = scenarioId === "completed-rated";
  const section = el("section", "ui6b-card ui6b-checklist");
  section.append(sectionHead("验收清单", completed ? "5/5 已通过" : failed ? "3/5 通过" : "逐项核对并留证"));
  section.append(
    checklistRow("C-18-CTL-03", "商品质量", "墙板无崩边，五金开合顺畅", completed || reinspection ? "通过" : "待核对", completed || reinspection ? "success" : "soft"),
    checklistRow("C-18-CTL-04", "尺寸 / 方案符合度", "平台量房快照 MS-WALL-008-V2 · 平台负责尺寸", failed ? "不合格" : "通过", failed ? "danger" : "success", failed ? "右侧收口比方案多 8mm" : "与签约方案 V3 一致")
  );
  const installGroup = material("div", "ui6b-check-group", "C-18-CTL-05");
  append(installGroup,
    checklistRow("", "安装工艺", "拼缝、垂直度、封边与固定点", failed ? "不合格" : "通过", failed ? "danger" : "success", reinspection ? "第1轮整改后拼缝已降至 0.5mm" : failed ? "电视墙右上角拼缝高差 2mm" : "抽查 6 处均符合"),
    checklistRow("", "成品保护", "地板、踢脚线与相邻柜体无损伤", failed ? "待整改" : "通过", failed ? "warn" : "success"),
    checklistRow("", "现场清理", "包装和施工垃圾已清运", "通过", "success")
  );
  section.append(installGroup);
  return section;
}

function acceptanceEvidence(scenarioId) {
  const failed = scenarioId === "partial-failed";
  const section = material("section", "ui6b-card ui6b-evidence", "C-18-CTL-06", "AE-260731-008-01");
  section.append(sectionHead("现场证据", failed ? "2 项问题已定位" : "4 张图片 · 1 段视频"));
  const grid = el("div", "ui6b-photo-grid");
  append(grid,
    photo(images.living, "电视墙全景"),
    photo(images.kitchen, failed ? "右上拼缝高差" : "拼缝细节", failed ? "issue" : ""),
    photo(images.bathroom, "地面保护与清理")
  );
  section.append(grid);
  const note = material("label", "ui6b-note-field", "C-18-CTL-07");
  delete note.dataset.controlId;
  delete note.dataset.interactionStatus;
  append(note, el("span", "", "验收备注"));
  const area = el("textarea");
  area.readOnly = true;
  area.dataset.controlId = "C-18-CTL-07";
  area.dataset.interactionStatus = "interaction-pending";
  area.value = failed ? "电视墙右上角拼缝高差明显，收口条与方案位置不一致，请按签约方案整改。" : "现场已完成清理，柜门开合和灯带通电正常。";
  note.append(area);
  section.append(note);
  return section;
}

function responsibilityCard() {
  const card = el("section", "ui6b-card ui6b-responsibility-card");
  card.append(sectionHead("验收责任边界", "按问题对象判定"));
  [["商品", "商品质量由平台负责", "sage"], ["量房", "平台量房尺寸问题由平台负责", "blue"], ["自测", "用户自测导致尺寸错误由用户承担", "gold"], ["安装", "安装质量由施工工人负责", "clay"]].forEach(([name, copy, tone]) => {
    const row = el("div");
    append(row, icon(name.slice(0, 1), tone), el("span", "", copy));
    card.append(row);
  });
  return card;
}

function ratingPanel() {
  const wrap = el("section", "ui6b-ratings");
  const product = material("article", "ui6b-rating-card", "C-18-CTL-10", "RATE-260731-008-P");
  append(product, tag("商品 / 平台", "gold"), el("strong", "", "4.8"), el("span", "ui6b-stars", "★★★★★"), el("p", "", "商品质感 5.0 · 方案符合 4.8 · 平台响应 4.6"));
  const worker = material("article", "ui6b-rating-card", "C-18-CTL-11", "RATE-260731-008-W");
  append(worker, tag("师傅安装", "verified"), el("strong", "", "4.9"), el("span", "ui6b-stars", "★★★★★"), el("p", "", "安装工艺 5.0 · 守时 4.8 · 现场清理 4.9"));
  append(wrap, product, worker);
  return wrap;
}

function acceptanceActions(scenarioId) {
  const panel = el("section", "ui6b-action-panel");
  if (scenarioId === "completed-rated") {
    append(panel, el("strong", "", "验收已归档，商品与师傅评价已分开保存"));
    return panel;
  }
  if (scenarioId === "reinspection") panel.append(button("查看第1轮整改记录", "C-18-CTL-13", "ui6b-secondary"));
  if (scenarioId === "dispute-paused") panel.append(button("联系平台处理争议", "C-18-CTL-14", "ui6b-danger"));
  if (scenarioId !== "dispute-paused") {
    panel.append(button(scenarioId === "partial-failed" ? "存在不合格项，暂不可通过" : "验收通过", "C-18-CTL-08", "ui6b-primary"));
    panel.append(button("发现问题，申请整改 / 售后", "C-18-CTL-09", "ui6b-secondary"));
  }
  return panel;
}

function acceptancePage(scenarioId) {
  const state = acceptanceStates[scenarioId] || acceptanceStates["await-acceptance"];
  const page = pageRoot("C-18", scenarioId, "ui6b-acceptance-page", "AT-260731-008");
  const scroll = el("div", "ui6-scroll ui6b-scroll");
  page.append(scroll);
  scroll.append(header("验收与评价", "订单、安装与责任分别核对", "C-18-CTL-01", "AT-260731-008"), acceptanceHero(state), acceptanceContext());
  if (scenarioId === "dispute-paused") scroll.append(notice("自动确认已暂停", "售后 AS-260801-021 正在平台审核，争议结束前不会触发自动完工。", "danger"));
  if (scenarioId === "auto-near") scroll.append(notice("请在剩余 18 小时内处理", "若确有问题，请先提交证据并申请整改/售后；提交后按配置暂停倒计时。", "danger"));
  if (scenarioId === "reinspection") scroll.append(notice("第1轮整改完成", "本次验收只核对当前整改结果，历史问题与证据不会被覆盖。", "success"));
  const layout = el("div", "ui6b-two-column");
  const main = el("div", "ui6b-main");
  append(main, acceptanceChecklist(scenarioId), acceptanceEvidence(scenarioId));
  const side = el("aside", "ui6b-side");
  append(side, responsibilityCard(), scenarioId === "completed-rated" ? ratingPanel() : null, acceptanceActions(scenarioId));
  append(layout, main, side);
  scroll.append(layout);
  return page;
}

const claimModes = {
  "product-quality": { type: "商品质量", tone: "danger", title: "墙板表面开裂与色差", responsibility: "商品质量由平台负责并组织商家处理，最终方案需平台审核。", options: ["补发", "退换", "维修", "退款申请", "平台介入"], expected: "补发同批次墙板并安排平台安装" },
  "platform-measurement": { type: "平台量房尺寸", tone: "info", title: "收口尺寸与量房快照不一致", responsibility: "本订单使用99元平台量房，平台对测量尺寸问题负责。", options: ["重制", "整改", "平台介入"], expected: "按量房快照重制右侧收口并免除新增费用" },
  "user-self-measure": { type: "用户自测尺寸", tone: "warn", title: "自测宽度少录入 18mm", responsibility: "用户自测导致的尺寸错误由用户承担；平台仍会审核可履约调整方案和费用。", options: ["付费调整", "申请取消/售后", "平台介入"], expected: "先评估保留原方案的可履约性和调整费用" },
  "installation-quality": { type: "安装质量", tone: "danger", title: "电视墙拼缝高差 2mm", responsibility: "安装质量由施工工人负责，平台统一安装费内不得线下加价。", options: ["整改", "维修", "平台介入"], expected: "由原安装师傅免费整改拼缝并提交结果" },
  "evidence-insufficient": { type: "安装质量", tone: "warn", title: "证据尚不完整", responsibility: "已保存问题描述；请补充全景、近景和直尺对照后再提交。", options: ["整改", "平台介入"], expected: "补齐证据后申请整改" },
  "out-of-window": { type: "其他", tone: "danger", title: "已超当前售后期限", responsibility: "页面示例以订单质保卡为准；可申请人工复核，但不承诺一定受理或退款。", options: ["人工复核", "平台客服"], expected: "提交质保快照与超期原因申请人工复核" }
};

function objectSelector() {
  const card = material("section", "ui6b-context-card ui6b-claim-object", "C-19-01-CTL-02", "OI-WALL-008-02");
  const img = document.createElement("img");
  img.src = images.living;
  img.alt = "客厅墙板订单项";
  const copy = el("div");
  append(copy, el("small", "", "MO-240620-008 / MSO-240620-008-A"), el("strong", "", "客厅墙板与收纳散件"), el("span", "", "OrderItem OI-WALL-008-02 · 客厅电视墙"), el("span", "", "安装服务单 ISO-260731-047"));
  append(card, img, copy, el("span", "ui6-chev", "›"));
  return card;
}

function problemTypes(active) {
  const section = material("section", "ui6b-card ui6b-type-grid", "C-19-01-CTL-03");
  section.append(sectionHead("问题类型", "决定责任提示与可选方案"));
  ["商品质量", "平台量房尺寸", "用户自测尺寸", "安装质量", "配送破损", "缺件 / 错件", "其他"].forEach((name) => section.append(tag(name, name === active ? "active" : "soft")));
  return section;
}

function claimForm(mode, scenarioId) {
  const form = el("div", "ui6b-claim-form");
  const responsibility = material("section", `ui6b-responsibility-preview is-${mode.tone}`, "C-19-01-CTL-04", "RA-PREVIEW-021");
  append(responsibility, icon(mode.type.slice(0, 1), mode.tone === "danger" ? "red" : mode.tone === "info" ? "blue" : "gold"));
  const rc = el("div"); append(rc, el("strong", "", `${mode.type} · 责任提示`), el("p", "", mode.responsibility), el("small", "", "当前为规则提示，最终责任以平台审核与证据判定为准"));
  append(responsibility, rc);
  form.append(responsibility);

  const options = material("section", "ui6b-card ui6b-remedy-options", "C-19-01-CTL-05");
  options.append(sectionHead("可申请方案", "不承诺自动退款"));
  const chips = el("div"); mode.options.forEach((name, index) => chips.append(tag(name, index === 0 ? "active" : "soft"))); options.append(chips); form.append(options);

  const evidence = material("section", "ui6b-card ui6b-evidence", "C-19-01-CTL-06", "AE-DRAFT-021");
  evidence.append(sectionHead("问题证据", scenarioId === "evidence-insufficient" ? "缺少 2 项必需材料" : "3 张图片 · 可继续上传视频"));
  const photos = el("div", "ui6b-photo-grid");
  append(photos, photo(images.living, "空间全景"), photo(images.kitchen, "问题近景", "issue"));
  if (scenarioId !== "evidence-insufficient") photos.append(photo(images.bathroom, "直尺对照"));
  evidence.append(photos);
  if (scenarioId === "evidence-insufficient") evidence.append(notice("请补充直尺对照与侧面视频", "材料会继续归属当前问题对象，上传失败时保留草稿。", "danger"));
  form.append(evidence);

  const fields = el("section", "ui6b-card ui6b-fields");
  fields.append(sectionHead("问题与期望", "保存为售后草稿"));
  const desc = material("label", "ui6b-field", "C-19-01-CTL-07"); delete desc.dataset.controlId; delete desc.dataset.interactionStatus; append(desc, el("span", "", "问题描述")); const area = el("textarea"); area.readOnly = true; area.dataset.controlId = "C-19-01-CTL-07"; area.dataset.interactionStatus = "interaction-pending"; area.value = mode.title + "。发现于安装完成后的首次验收，影响电视墙整体观感。"; desc.append(area);
  const expected = material("label", "ui6b-field", "C-19-01-CTL-08"); delete expected.dataset.controlId; delete expected.dataset.interactionStatus; append(expected, el("span", "", "期望处理方案")); const expectedArea = el("textarea"); expectedArea.readOnly = true; expectedArea.dataset.controlId = "C-19-01-CTL-08"; expectedArea.dataset.interactionStatus = "interaction-pending"; expectedArea.value = mode.expected; expected.append(expectedArea);
  append(fields, desc, expected); form.append(fields);
  return form;
}

function contactAndRules(scenarioId) {
  const side = el("aside", "ui6b-side");
  const contact = el("section", "ui6b-card ui6b-contact-card"); contact.append(sectionHead("联系与上门", "仅作为预约偏好"));
  const person = material("article", "ui6b-info-row", "C-19-01-CTL-09"); append(person, icon("联", "blue"), el("div", "", null), el("span", "ui6-chev", "›")); append(person.children[1], el("strong", "", "林女士 · 138****5268"), el("small", "", "成都锦江区东大街片区"));
  const slot = material("article", "ui6b-info-row", "C-19-01-CTL-10"); append(slot, icon("时", "gold"), el("div", "", null), el("span", "ui6-chev", "›")); append(slot.children[1], el("strong", "", "8月3日 09:00–12:00"), el("small", "", "期望时段，需平台与责任方确认"));
  append(contact, person, slot); side.append(contact);
  const refund = material("section", "ui6b-card ui6b-refund-rule", "C-19-01-CTL-11");
  refund.append(sectionHead("退款与售后入口", "按订单状态"));
  append(refund, el("p", "", "当前订单已安装：用户端不提供直接退款按钮。如需退款或退换，请提交售后诉求，由平台客服后台审核处理。"), tag("不会自动到账", "danger"));
  side.append(refund);
  if (scenarioId === "out-of-window") side.append(notice("当前方案受限", "示例质保期已届满，仍可携带质保卡与问题证据申请人工复核。", "danger"));
  const actions = el("section", "ui6b-action-panel");
  append(actions, button("保存草稿", "C-19-01-CTL-12", "ui6b-secondary"), button(scenarioId === "evidence-insufficient" ? "证据未齐，暂不可提交" : scenarioId === "out-of-window" ? "申请人工复核" : "提交售后申请", "C-19-01-CTL-13", "ui6b-primary"));
  side.append(actions);
  return side;
}

function afterSaleApplyPage(scenarioId) {
  const mode = claimModes[scenarioId] || claimModes["product-quality"];
  const page = pageRoot("C-19-01", scenarioId, "ui6b-claim-page", "ASC-DRAFT-260801-021");
  const scroll = el("div", "ui6-scroll ui6b-scroll"); page.append(scroll);
  scroll.append(header("申请售后", "先选对象，再说明问题与诉求", "C-19-01-CTL-01", "草稿未提交"), objectSelector(), problemTypes(mode.type));
  const layout = el("div", "ui6b-two-column");
  append(layout, claimForm(mode, scenarioId), contactAndRules(scenarioId));
  scroll.append(layout);
  return page;
}

const caseStates = {
  "platform-review": { status: "待平台审核", tone: "warn", title: "平台正在核对责任与证据", meta: "预计 8月1日 18:00 前完成初审", stage: 0, action: "可补充主动说明" },
  "responsible-pending": { status: "待责任方响应", tone: "warn", title: "已通知安装师傅响应", meta: "剩余 13小时 42分 · 24小时基线可配置", stage: 1, action: "查看响应与超时规则" },
  "evidence-needed": { status: "需补充证据", tone: "danger", title: "平台需要直尺对照与侧面视频", meta: "请在 8月2日 12:00 前补充", stage: 1, action: "补齐后继续审核" },
  remediation: { status: "第1轮整改中", tone: "info", title: "师傅已确认上门整改", meta: "8月3日 09:00–12:00 · 72小时结果基线", stage: 3, action: "核对上门与方案" },
  reinspection: { status: "整改完成待验收", tone: "success", title: "第1轮整改结果已提交", meta: "6 张现场图片 · 1 段收口视频", stage: 4, action: "进入再次验收" },
  "dispute-escalated": { status: "平台介入", tone: "danger", title: "第二轮仍未通过，已升级争议", meta: "施工保持暂停 · 平台客服 209 负责", stage: 5, action: "选择安全处理方案" },
  "solution-complete": { status: "方案完成待确认", tone: "success", title: "补发与整改均已完成", meta: "请在 48 小时内确认结果", stage: 6, action: "确认解决或提出问题" },
  closed: { status: "已结案", tone: "soft", title: "售后单已归档", meta: "8月5日 16:20 结案 · 保留质保权益", stage: 7, action: "查看结案与质保快照" }
};

function caseHero(state) {
  const hero = el("section", `ui6b-hero is-${state.tone}`);
  const copy = el("div"); append(copy, tag(state.status, state.tone), el("h2", "", state.title), el("p", "", state.meta));
  append(hero, copy, el("span", "ui6b-case-number", "AS-260801-021"), el("span", "ui6b-next", `下一步：${state.action}`));
  return hero;
}

function caseSummary() {
  const card = material("section", "ui6b-card ui6b-case-summary", "C-19-02-CTL-02", "AS-260801-021");
  card.append(sectionHead("售后申请快照", "申请后不可覆盖"));
  const rows = [["关联对象", "OI-WALL-008-02 · ISO-260731-047"], ["问题类型", "安装质量 · 拼缝高差"], ["用户诉求", "免费整改；必要时平台介入"], ["联系人", "林女士 · 138****5268"]];
  rows.forEach(([k, v]) => { const row = el("div"); append(row, el("span", "", k), el("strong", "", v)); card.append(row); });
  return card;
}

function assessmentCard(scenarioId) {
  const dispute = scenarioId === "dispute-escalated";
  const card = material("section", `ui6b-card ui6b-assessment${dispute ? " is-danger" : ""}`, "C-19-02-CTL-03", "RA-260801-021");
  card.append(sectionHead("责任初判", dispute ? "争议中 · 非最终裁决" : "平台初审 V1"));
  append(card, tag("安装质量", dispute ? "danger" : "verified"), el("h3", "", dispute ? "师傅与用户对整改标准存在分歧" : "初步判定由安装责任方整改"), el("p", "", "依据：安装服务单、验收清单、墙板拼缝证据和签约工艺标准。最终责任以平台审核/仲裁记录为准。"));
  return card;
}

function caseEvidence(scenarioId) {
  const card = material("section", "ui6b-card ui6b-evidence", "C-19-02-CTL-04", "AE-260731-008-01");
  card.append(sectionHead("案件证据", scenarioId === "evidence-needed" ? "缺少 2 项" : "用户 4 · 师傅 3 · 平台 1"));
  const grid = el("div", "ui6b-photo-grid"); append(grid, photo(images.living, "用户全景"), photo(images.kitchen, "拼缝近景", "issue"), photo(images.bathroom, "师傅整改记录")); card.append(grid);
  if (scenarioId === "evidence-needed") card.append(button("补充直尺对照与侧面视频", "C-19-02-CTL-07", "ui6b-secondary"));
  return card;
}

function timeline(state) {
  const card = material("section", "ui6b-card ui6b-case-timeline", "C-19-02-CTL-05", "AS-260801-021");
  card.append(sectionHead("处理时间线", "每个节点保留审计记录"));
  const steps = ["用户提交申请", "平台审核 / 责任初判", "责任方响应", "预约上门", "整改 / 补发", "再次验收", "平台仲裁", "结案归档"];
  steps.forEach((label, index) => {
    const row = el("div", `ui6b-timeline-row${index < state.stage ? " is-done" : index === state.stage ? " is-current" : ""}`);
    append(row, el("i", "", index < state.stage ? "✓" : String(index + 1)), el("div", "", null), tag(index < state.stage ? "已完成" : index === state.stage ? "当前" : "待开始", index < state.stage ? "success" : index === state.stage ? state.tone : "soft"));
    append(row.children[1], el("strong", "", label), el("small", "", index === state.stage ? state.meta : index < state.stage ? "记录已归档，不覆盖历史" : "等待前置节点完成"));
    card.append(row);
  });
  return card;
}

function caseSide(state, scenarioId) {
  const side = el("aside", "ui6b-side");
  const handler = el("section", "ui6b-card ui6b-handler");
  append(handler, icon("服", "sage"), el("div", "", null), button("联系处理人", "C-19-02-CTL-06", "ui6b-mini"));
  append(handler.children[1], el("strong", "", "平台客服 · 工号 209"), el("span", "", "当前处理人 · 今日 09:18 更新")); side.append(handler);

  if (scenarioId === "responsible-pending") {
    const response = material("section", "ui6b-card ui6b-sla", "C-19-02-CTL-08");
    append(response, sectionHead("责任方响应", "剩余 13:42"), el("strong", "", "24 小时内响应"), el("p", "", "逾期将按后台配置自动升级平台介入；当前数值为演示基线。")); side.append(response);
  }
  if (scenarioId === "remediation") {
    const visit = material("section", "ui6b-card", "C-19-02-CTL-09", "RR-260801-021-01");
    append(visit, sectionHead("整改上门", "第 1 / 2 轮"), el("h3", "", "8月3日 09:00–12:00"), el("p", "", "处理拼缝、重做右侧收口；72小时内提交结果。次数和时限均可配置。"), button("查看整改方案与结果", "C-19-02-CTL-10", "ui6b-secondary")); side.append(visit);
  }
  if (scenarioId === "reinspection") side.append(button("进入再次验收", "C-19-02-CTL-11", "ui6b-primary"));
  if (scenarioId === "dispute-escalated") {
    const decision = material("section", "ui6b-card ui6b-variation", "C-19-02-CTL-13");
    decision.append(sectionHead("拒绝必要增项后的选择", "禁止默认继续施工"));
    [["保留原方案", "仅可履约时允许"], ["暂停等待方案", "当前推荐"], ["申请取消 / 售后", "进入平台审核"], ["平台介入", "提交仲裁"]].forEach(([a, b], i) => { const row = el("div", i === 1 ? "is-selected" : ""); append(row, el("strong", "", a), el("span", "", b)); decision.append(row); });
    append(decision, button("升级平台介入", "C-19-02-CTL-12", "ui6b-danger")); side.append(decision);
  }
  if (scenarioId === "solution-complete") {
    const done = material("section", "ui6b-card ui6b-solution", "C-19-02-CTL-10", "RR-260801-021-02");
    append(done, sectionHead("处理结果", "待用户确认"), el("h3", "", "补发 2 块墙板 · 第2轮整改完成"), el("p", "", "师傅已提交 8 张现场照片，平台复核工艺记录完整。"), button("进入结果确认", "C-19-02-CTL-11", "ui6b-primary")); side.append(done);
  }
  const warranty = el("section", "ui6b-card ui6b-warranty");
  warranty.dataset.entityId = "WPS-260620-008";
  append(warranty, sectionHead("订单质保卡", "签约配置快照"), el("p", "", "墙板商品示例质保 5 年；平台安装服务示例质保 2 年。实际以本订单品类与安装服务配置为准。"));
  warranty.append(button(scenarioId === "closed" ? "查看结案原因 / 申请人工复核" : "查看订单质保卡", "C-19-02-CTL-14", "ui6b-secondary")); side.append(warranty);
  return side;
}

function afterSaleDetailPage(scenarioId) {
  const state = caseStates[scenarioId] || caseStates["platform-review"];
  const page = pageRoot("C-19-02", scenarioId, "ui6b-case-page", "AS-260801-021");
  const scroll = el("div", "ui6-scroll ui6b-scroll"); page.append(scroll);
  scroll.append(header("售后详情", "责任、整改与验收全程可追踪", "C-19-02-CTL-01", "AS-260801-021"), caseHero(state));
  if (scenarioId === "evidence-needed") scroll.append(notice("材料待补充", "原证据版本已保存，补充材料会新增版本，不会覆盖历史。", "danger"));
  if (scenarioId === "dispute-escalated") scroll.append(notice("施工与自动确认均已暂停", "平台介入期间不得默认继续施工或线下收费。", "danger"));
  const layout = el("div", "ui6b-two-column");
  const main = el("div", "ui6b-main"); append(main, caseSummary(), assessmentCard(scenarioId), caseEvidence(scenarioId), timeline(state));
  append(layout, main, caseSide(state, scenarioId)); scroll.append(layout);
  return page;
}

export const ui6b1Renderers = {
  "C-18": acceptancePage,
  "C-19-01": afterSaleApplyPage,
  "C-19-02": afterSaleDetailPage
};
