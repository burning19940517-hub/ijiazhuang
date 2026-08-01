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

function button(label, id, className = "ui4-button") {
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
  return el("span", `ui4-tag${tone ? ` is-${tone}` : ""}`, text);
}

function root(pageId, scenarioId, title, subtitle, backId, entityId) {
  const page = el("main", "ui4-page");
  page.dataset.pageId = pageId;
  page.dataset.stateId = scenarioId;
  page.dataset.entityId = entityId;
  const status = el("div", "phone-status");
  append(status, el("span", "", "09:41"), el("span", "status-icons", "▮▮ ᯤ ▰"));
  const header = el("header", "mini-header ui4-header");
  const copy = el("div", "header-title");
  append(copy, el("strong", "", title), el("span", "", subtitle));
  append(header, backId ? button("‹", backId, "icon-button") : el("span", "icon-button ui4-header-spacer", ""), copy, el("span", "ui4-brand", "爱家装"));
  const scroll = el("div", "ui4-scroll");
  append(page, status, header, scroll);
  return { page, scroll };
}

function section(title, eyebrow = "") {
  const node = el("section", "ui4-section");
  const head = el("div", "ui4-section-head");
  append(head, el("h2", "", title), eyebrow ? el("span", "", eyebrow) : null);
  node.append(head);
  return node;
}

function notice(title, copy, tone = "info") {
  const node = el("div", `ui4-notice is-${tone}`);
  append(node, el("b", "", tone === "success" ? "✓" : tone === "warning" ? "!" : tone === "danger" ? "×" : "i"));
  const text = el("div");
  append(text, el("strong", "", title), el("span", "", copy));
  append(node, text);
  return node;
}

function bottom(primary, primaryId, secondary = "", secondaryId = "") {
  const node = el("div", `ui4-bottom${secondary ? "" : " is-single"}`);
  if (secondary) node.append(button(secondary, secondaryId, "ui4-secondary"));
  node.append(button(primary, primaryId, "ui4-primary"));
  return node;
}

function rootNavigation(active, controlId) {
  const nav = material("nav", "tabbar ui4-root-navigation", controlId);
  nav.setAttribute("aria-label", "C端主导航");
  [["⌂", "主页"], ["⌖", "找工帮"], ["◫", "消息"], ["◉", "我的"]].forEach(([icon, label]) => {
    const item = el("div", `tab-button${label === active ? " is-active" : ""}`);
    item.innerHTML = `<b>${icon}</b>${label}`;
    nav.append(item);
  });
  return nav;
}

function avatar(name, className = "") {
  const node = el("div", `ui4-avatar ${className}`.trim(), name.slice(0, 1));
  node.setAttribute("aria-label", `${name}公开头像`);
  return node;
}

const workers = [
  { id: "WPP-CD-0186", name: "周明远", trade: "柜体 · 墙板安装", distance: "约 300–500m", score: "4.9", services: "326 次", status: "今日 15:00 可约", tone: "available" },
  { id: "WPP-CD-0272", name: "陈志强", trade: "水电 · 卫浴维修", distance: "约 500–800m", score: "4.8", services: "218 次", status: "今天忙碌", tone: "busy" },
  { id: "WPP-CD-0314", name: "李国强", trade: "快装墙板 · 收口", distance: "约 800m–1km", score: "4.7", services: "184 次", status: "明日可约", tone: "available" }
];

function workerCard(worker, controlId, compact = false) {
  const card = el("article", `ui4-worker-card${compact ? " is-compact" : ""}`);
  card.dataset.entityId = worker.id;
  append(card, avatar(worker.name, worker.tone));
  const copy = el("div", "ui4-worker-copy");
  const line = el("div", "ui4-worker-name");
  append(line, el("strong", "", worker.name), tag("实名认证", "verified"), tag(worker.tone === "busy" ? "忙碌" : "可约", worker.tone));
  append(copy, line, el("span", "", worker.trade), el("small", "", `${worker.distance} · ${worker.status}`));
  const stats = el("div", "ui4-worker-stats");
  append(stats, el("b", "", `★ ${worker.score}`), el("span", "", `${worker.services}平台服务`), el("i", "", "›"));
  append(card, copy, stats);
  return card;
}

function nearbyPage(scenarioId) {
  const denied = scenarioId === "location-denied";
  const empty = scenarioId === "no-workers";
  const failed = scenarioId === "map-failed";
  const filtered = scenarioId === "filtered-empty";
  const { page, scroll } = root("C-11-01", scenarioId, "找工帮", "平台派单 · 仅看 1km 公开供给", null, "AL-CD-JJ-01");

  const location = button("", "C-11-01-CTL-02", "ui4-location");
  append(location, el("span", "", "⌖"));
  const locationCopy = el("div");
  append(locationCopy, el("small", "", denied ? "定位权限未开启" : failed ? "定位暂不可用" : "当前服务地址"), el("strong", "", denied || failed ? "手动选择成都服务地址" : "成都 · 锦江区东大街片区"));
  append(location, locationCopy, el("i", "", "切换 ›"));
  scroll.append(location);

  if (denied) scroll.append(notice("定位权限已拒绝", "仍可手选服务地址。平台只用脱敏位置计算 1km 服务范围，不向师傅公开门牌。", "warning"));
  if (failed) scroll.append(notice("地图与定位加载失败", "网络不稳定，已保留成都城市设置。可重试或改用手选地址与列表模式。", "danger"));

  const toolbar = el("div", "ui4-toolbar");
  const switcher = button("", "C-11-01-CTL-03", "ui4-segmented");
  append(switcher, tag(failed ? "列表" : "地图", "active"), tag(failed ? "地图" : "列表"));
  append(toolbar, switcher, el("span", "ui4-radius", "1km 内 · 精确位置已隐藏"));
  scroll.append(toolbar);

  const filters = el("div", "ui4-filter-row");
  append(filters,
    button(filtered ? "快装墙板 ×" : "工种", "C-11-01-CTL-04", `ui4-filter${filtered ? " is-active" : ""}`),
    button(filtered ? "今晚 ×" : "可约时间", "C-11-01-CTL-05", `ui4-filter${filtered ? " is-active" : ""}`),
    button("评分优先", "C-11-01-CTL-06", "ui4-filter")
  );
  scroll.append(filters);

  const map = material("section", `ui4-map${failed ? " is-failed" : ""}`, "C-11-01-CTL-07");
  map.setAttribute("aria-label", "1公里内师傅模糊聚合地图");
  append(map, el("div", "ui4-road r1"), el("div", "ui4-road r2"), el("div", "ui4-road r3"), el("div", "ui4-park", "合江亭片区"));
  if (!failed) {
    const center = el("div", "ui4-user-location", "服务地址");
    map.append(center);
    const values = empty || filtered ? [] : [["3", "b1"], ["2", "b2"], ["1", "b3"]];
    values.forEach(([value, pos]) => map.append(el("div", `ui4-map-bubble ${pos}`, value)));
    if (empty || filtered) append(map, el("div", "ui4-map-empty", empty ? "1km 内暂无在线师傅" : "筛选组合暂无匹配"));
  } else {
    append(map, el("div", "ui4-map-error", "地图未加载\n已切换文字范围"));
  }
  scroll.append(map);

  const resultTitle = empty ? "等待平台扩大时间匹配" : filtered ? "筛选后 0 位匹配" : failed ? "列表中 3 位公开师傅" : "1km 内 6 位师傅";
  const list = material("section", "ui4-section", "C-11-01-CTL-08");
  const listHead = el("div", "ui4-section-head");
  append(listHead, el("h2", "", resultTitle), el("span", "", failed ? "按服务片区展示" : "不含超出范围的师傅"));
  list.append(listHead);
  if (!empty && !filtered) workers.forEach((worker) => list.append(workerCard(worker, "C-11-01-CTL-08")));
  else list.append(notice(empty ? "附近当前无供给" : "条件过窄", empty ? "提交需求后，平台会在不扩大隐私范围的前提下继续核对档期。" : "建议移除“今晚”或改选“全部工种”，服务半径仍保持 1km。", "warning"));
  scroll.append(list);

  const privacy = material("section", "ui4-privacy", "C-11-01-CTL-09");
  privacy.innerHTML = `<b>位置隐私保护</b><span>师傅只看到平台派发的服务范围，不看到你的精确坐标、门牌或轨迹。列表不展示手机号与微信号。</span><i>查看规则 ›</i>`;
  scroll.append(privacy);
  scroll.append(notice("平台统一收费", "安装费按平台价目计算，师傅不得线下加价或另行收费；遇到额外收费可向平台投诉。", "success"));
  scroll.append(bottom(empty ? "提交需求等待平台匹配" : "提交找工需求", "C-11-01-CTL-10"));
  page.append(rootNavigation("找工帮", "C-11-01-CTL-01"));
  return page;
}

function profilePage(scenarioId) {
  const full = scenarioId === "schedule-full";
  const partial = scenarioId === "profile-partial-failed";
  const { page, scroll } = root("C-12", scenarioId, "师傅公开详情", "不展示联系方式与精确位置", "C-12-CTL-01", "WPP-CD-0186");
  const hero = el("section", "ui4-profile-hero");
  append(hero, avatar("周明远", "large available"));
  const identity = el("div", "ui4-profile-identity");
  const title = el("div");
  append(title, el("h1", "", "周明远"), tag("平台实名认证", "verified"), tag("技能认证", "verified"));
  append(identity, title, el("p", "", "柜体安装 · 快装墙板 · 精细收口"), el("span", "", "成都锦江区 · 公开服务半径 1km"));
  append(hero, identity, button("认证说明", "C-12-CTL-02", "ui4-link"));
  scroll.append(hero);

  const score = material("section", "ui4-score-card", "C-12-CTL-03");
  score.innerHTML = `<div class="ui4-score-main"><strong>4.9</strong><span>综合评分</span><small>286 条已核验服务评价</small></div><div class="ui4-score-bars"><p><span>安装质量</span><b>4.9</b></p><p><span>准时到场</span><b>4.8</b></p><p><span>沟通说明</span><b>4.9</b></p></div><div class="ui4-service-count"><b>326</b><span>平台完成服务</span></div>`;
  scroll.append(score);

  if (partial) scroll.append(notice("部分公开信息加载失败", "认证摘要和近 30 天评价暂未更新。平台保留已核验历史摘要，可重试后再决策。", "danger"));

  const skills = material("section", "ui4-section", "C-12-CTL-04");
  skills.innerHTML = `<div class="ui4-section-head"><h2>认证技能与服务范围</h2><span>平台核验</span></div><div class="ui4-skill-grid"><span>模块柜体安装 · 5年</span><span>快装墙板 · 4年</span><span>台面收口 · 3年</span><span>基础复尺 · 已认证</span></div><p class="ui4-muted">公开范围：锦江区东大街片区 1km 内。平台不会公开师傅居住地或实时轨迹。</p>`;
  scroll.append(skills);

  const availability = material("section", "ui4-section", "C-12-CTL-05");
  availability.innerHTML = `<div class="ui4-section-head"><h2>近期可约</h2><span>${full ? "未来7天已满" : "档期以派单时为准"}</span></div><div class="ui4-calendar"><div class="${full ? "is-full" : "is-open"}"><b>8/1</b><span>${full ? "已满" : "15:00"}</span></div><div class="${full ? "is-full" : "is-open"}"><b>8/2</b><span>${full ? "已满" : "上午"}</span></div><div class="is-full"><b>8/3</b><span>已满</span></div><div class="${full ? "is-full" : "is-open"}"><b>8/4</b><span>${full ? "已满" : "全天"}</span></div></div>`;
  scroll.append(availability);
  if (full) scroll.append(notice("周师傅近期档期已满", "可调整期望时间，或提交需求由平台匹配同技能、同评分区间的其他师傅。", "warning"));

  const portfolio = material("section", "ui4-section", "C-12-CTL-06");
  const gallery = el("div", "ui4-portfolio");
  [[image.kitchen, "锦江区 89㎡ 模块厨房安装", "2天完工"], [image.bathroom, "成华区适老卫浴墙板", "防水收口"], [image.living, "高新区原木收纳系统", "柜墙一体"]].forEach(([src, titleText, meta]) => {
    const card = el("article");
    const img = document.createElement("img"); img.src = src; img.alt = titleText;
    append(card, img, el("strong", "", titleText), el("span", "", meta)); gallery.append(card);
  });
  portfolio.append(el("div", "ui4-section-head", null));
  portfolio.firstChild.innerHTML = `<h2>近期案例 / 作品</h2><span>隐私已处理</span>`;
  portfolio.append(gallery);
  scroll.append(portfolio);

  const reviews = material("section", "ui4-section", "C-12-CTL-07");
  reviews.innerHTML = `<div class="ui4-section-head"><h2>已核验服务评价</h2><span>${partial ? "暂用历史摘要" : "查看全部 286 条"}</span></div><article class="ui4-review"><b>锦江区用户 · 厨房安装</b><span>★★★★★</span><p>提前说明了收口差异，平台报价外没有再收费。两天按时完成，柜门缝隙很齐。</p><small>2026-07-18 · 服务单已核验</small></article>`;
  scroll.append(reviews);

  const guarantee = el("section", "ui4-guarantee");
  guarantee.innerHTML = `<strong>平台保障</strong><div><span>统一安装价</span><span>过程留痕</span><span>安装质量工人负责</span><span>商品质量平台负责</span></div><p>师傅不得线下加价或另行收费。发生额外收费、服务争议可向平台投诉。</p><button type="button" aria-disabled="true">保障与投诉说明 ›</button>`;
  guarantee.querySelector("button").dataset.controlId = "C-12-CTL-08";
  guarantee.querySelector("button").dataset.interactionStatus = "interaction-pending";
  scroll.append(guarantee);
  scroll.append(bottom(full ? "提交需求匹配其他师傅" : "提交需求由平台匹配", "C-12-CTL-09"));
  return page;
}

const demandState = {
  "standard-install": { category: "橱柜标准安装", urgency: "普通 · 48小时内", price: "¥680–860", issue: "L型模块橱柜到货，需完成柜体、台面、五金与收口安装。", badge: "标准安装" },
  "urgent-repair": { category: "卫浴漏水检修", urgency: "紧急 · 4小时内", price: "¥199 起", issue: "洗手盆下方持续渗水，已关闭角阀，需要排查软管与下水接口。", badge: "紧急维修" },
  "linked-product": { category: "橱柜标准安装", urgency: "普通 · 48小时内", price: "¥680–860", issue: "关联商品已到货，按订单项安装范围完成柜体、台面与五金安装。", badge: "已关联商品" },
  "validation-blocked": { category: "请选择服务类别", urgency: "请选择", price: "待完善后估价", issue: "", badge: "4项待补充" },
  "out-of-area": { category: "快装墙板安装", urgency: "普通 · 72小时内", price: "当前区域不可估价", issue: "客厅电视墙约 12㎡，安装原木纹快装墙板与收口条。", badge: "区域不可用" }
};

function field(label, value, id, options = {}) {
  const node = material("div", `ui4-field${options.error ? " has-error" : ""}`, id);
  append(node, el("label", "", label), el("strong", "", value || options.placeholder || "请选择"), options.hint ? el("small", "", options.hint) : null, el("i", "", "›"));
  if (options.error) node.append(el("em", "", options.error));
  return node;
}

function demandPage(scenarioId) {
  const state = demandState[scenarioId] || demandState["standard-install"];
  const invalid = scenarioId === "validation-blocked";
  const out = scenarioId === "out-of-area";
  const linked = scenarioId === "linked-product";
  const urgent = scenarioId === "urgent-repair";
  const { page, scroll } = root("C-11-02", scenarioId, "填写找工需求", "确认后由平台派单", "C-11-02-CTL-01", "SR-DRAFT-260731-0826");
  const progress = el("div", "ui4-progress");
  progress.innerHTML = `<div class="is-current"><b>1</b><span>填写需求</span></div><i></i><div><b>2</b><span>平台派单</span></div><i></i><div><b>3</b><span>匹配结果</span></div>`;
  scroll.append(progress);
  const scenario = el("div", "ui4-demand-title");
  append(scenario, tag(state.badge, invalid || out ? "danger" : urgent ? "warning" : "active"), el("span", "", "不会直接锁定或雇佣某位师傅"));
  scroll.append(scenario);

  const basics = section("服务与关联对象", "平台匹配的主要依据");
  basics.append(
    field("服务类别 *", state.category, "C-11-02-CTL-02", { error: invalid ? "请选择可服务的具体类别" : "" }),
    field("关联商品 / 订单（可选）", linked ? "MO-240731-016 · L型模块化厨房套装" : "暂不关联", "C-11-02-CTL-03", { hint: linked ? "OI-240731-016-01 · 已到货" : "不关联也可继续提交" })
  );
  scroll.append(basics);

  const address = section("上门地址与施工范围", "只对平台与匹配后的履约角色可见");
  address.append(
    field("服务地址 *", out ? "成都 · 天府新区籍田街道" : invalid ? "成都 · 请选择详细地址" : "成都锦江区东大街 188 号 · 2栋", "C-11-02-CTL-04", { error: out ? "当前地址超出已开通服务区域" : invalid ? "请补充楼栋门牌并完成范围校验" : "" }),
    field("房屋 / 空间 *", urgent ? "住宅 · 主卫 · 洗手盆区" : invalid ? "未选择" : "住宅 · 厨房 · 约 9.5㎡", "C-11-02-CTL-05", { error: invalid ? "请选择本次上门空间" : "", hint: linked ? "与订单项安装范围一致" : "未选空间不会对师傅公开" })
  );
  scroll.append(address);

  const issue = material("section", "ui4-section", "C-11-02-CTL-06");
  issue.innerHTML = `<div class="ui4-section-head"><h2>问题与期望结果 *</h2><span>${state.issue.length}/300</span></div><div class="ui4-textarea ${invalid ? "has-error" : ""}">${state.issue || "请描述现场现象、施工条件与期望结果"}</div>${invalid ? '<em class="ui4-error">请至少填写 10 个字，勿填写手机号或微信号</em>' : ""}`;
  scroll.append(issue);

  const media = material("section", "ui4-section", "C-11-02-CTL-07");
  media.innerHTML = `<div class="ui4-section-head"><h2>现场照片 / 视频</h2><span>${invalid ? "1项上传失败" : "已添加 3 项"}</span></div><div class="ui4-upload-grid"><div class="is-done">📷<span>${urgent ? "漏水接口" : "施工全景"}</span></div><div class="is-done">📷<span>${urgent ? "下水位置" : "墙地面"}</span></div><div class="${invalid ? "is-failed" : "is-done"}">${invalid ? "!" : "▶"}<span>${invalid ? "视频过大 · 重试" : "30秒视频"}</span></div><div class="is-add">＋<span>继续添加</span></div></div><p class="ui4-muted">支持 JPG/PNG/MP4；单视频不超过 100MB。请勿拍摄身份证、门锁密码等隐私信息。</p>`;
  scroll.append(media);

  const schedule = section("时间与紧急程度", urgent ? "紧急服务仍按平台规则计价" : "用于匹配档期");
  schedule.append(
    field("期望上门时间 *", urgent ? "今天 14:00–18:00" : invalid ? "未选择" : "8月2日 09:00–12:00", "C-11-02-CTL-08", { error: invalid ? "请选择至少一个可约时间段" : "" }),
    field("紧急程度 *", state.urgency, "C-11-02-CTL-09", { hint: urgent ? "平台将优先匹配，具体响应以供给为准" : "可扩大时间窗口提高匹配成功率" })
  );
  scroll.append(schedule);

  const price = material("section", "ui4-price-estimate", "C-11-02-CTL-10");
  price.innerHTML = `<div><span>平台预估价</span><strong>${state.price}</strong><small>${urgent ? "含紧急响应基础费，材料费按实际确认" : "含标准上门与平台统一安装费"}</small></div><i>查看计价说明 ›</i>`;
  scroll.append(price, notice("统一定价与责任", "本页不提供自由议价。师傅不得线下加价或另行收费；安装质量由工人负责，关联商品质量由平台负责。", "success"));

  const contact = material("section", "ui4-section", "C-11-02-CTL-11");
  contact.innerHTML = `<div class="ui4-section-head"><h2>联系人与协议</h2><span>仅用于平台派单与履约</span></div><div class="ui4-contact"><div><b>林女士</b><span>138 **** 5268</span></div><i>已保护</i></div><label class="ui4-check"><span>✓</span><b>我已阅读找工服务协议与位置隐私说明</b></label><p class="ui4-muted">公开地图和师傅详情不展示你的联系方式。未来进入平台允许的消息链路后，聊天可发送电话和微信号。</p>`;
  scroll.append(contact);

  const review = section("提交前复核", "将生成 ServiceRequest，不是安装服务单");
  review.innerHTML += `<div class="ui4-review-list"><p><span>服务</span><b>${state.category}</b></p><p><span>范围</span><b>${out ? "区域暂不可用" : urgent ? "主卫洗手盆区" : "厨房 · 约 9.5㎡"}</b></p><p><span>时间</span><b>${state.urgency}</b></p><p><span>平台预估</span><b>${state.price}</b></p></div>`;
  scroll.append(review);
  if (invalid) scroll.append(notice("暂不能提交", "请修正服务类别、地址、空间、期望时间和上传失败材料。已填写内容会保留。", "danger"));
  if (out) scroll.append(notice("当前地址暂未开通", "可更换服务地址，或联系平台登记服务意向；不会向范围外师傅派单。", "danger"));
  scroll.append(bottom(invalid ? "完善 4 项后提交" : out ? "更换地址后提交" : "确认并提交平台派单", "C-11-02-CTL-12"));
  return page;
}

const dispatchState = {
  dispatching: { tone: "warning", icon: "⌛", title: "平台正在匹配师傅", copy: "已筛选 6 位符合范围与技能的师傅，预计 18 分钟内更新。", step: 2, primary: "等待平台匹配" },
  matched: { tone: "success", icon: "✓", title: "已匹配周明远师傅", copy: "平台已核验技能与档期。联系方式不会在本页公开。", step: 3, primary: "查看平台允许的下一步" },
  "no-match": { tone: "warning", icon: "…", title: "首轮暂未匹配到", copy: "3 位师傅档期冲突，平台将按当前 1km 范围继续匹配。", step: 2, primary: "扩大可约时段" },
  "worker-rejected": { tone: "warning", icon: "↻", title: "师傅拒单，已继续派单", copy: "陈志强因上门时间冲突拒绝，平台已创建第 2 次派单尝试。", step: 2, primary: "查看新一轮进度" },
  "user-cancelled": { tone: "neutral", icon: "×", title: "需求已由你取消", copy: "未生成正式安装服务单，也未产生上门费用。", step: 1, primary: "创建新的找工需求" },
  "platform-paused": { tone: "danger", icon: "!", title: "派单已暂停，需补充资料", copy: "缺少橱柜到货状态与现场电梯信息，平台暂不能确认匹配约束。", step: 2, primary: "补充资料并恢复派单" }
};

function dispatchPage(scenarioId) {
  const state = dispatchState[scenarioId] || dispatchState.dispatching;
  const matched = scenarioId === "matched";
  const cancelled = scenarioId === "user-cancelled";
  const paused = scenarioId === "platform-paused";
  const { page, scroll } = root("C-11-03", scenarioId, "平台派单进度", "不是抢单市场，也不是安装服务单", "C-11-03-CTL-01", "SR-260731-0826");
  const status = el("section", `ui4-dispatch-status is-${state.tone}`);
  append(status, el("div", "ui4-status-icon", state.icon));
  const copy = el("div"); append(copy, el("span", "", "需求 SR-260731-0826"), el("h1", "", state.title), el("p", "", state.copy)); append(status, copy);
  scroll.append(status);

  const request = material("section", "ui4-request-summary", "C-11-03-CTL-02");
  request.innerHTML = `<div><span>服务类型</span><b>橱柜标准安装</b></div><div><span>服务范围</span><b>锦江区东大街片区 · 1km</b></div><div><span>期望时间</span><b>8月2日 09:00–12:00</b></div><div><span>平台预估</span><b>¥680–860</b></div>`;
  scroll.append(request);

  const policy = material("section", "ui4-policy", "C-11-03-CTL-03");
  policy.innerHTML = `<div><strong>平台匹配条件</strong><span>服务类型</span><span>1km 区域</span><span>认证技能</span><span>评分 4.7+</span><span>可约档期</span><span>订单约束</span></div><p>平台综合匹配并逐一确认，不是师傅自由抢单。内部权重和精确位置不会公开。</p>`;
  scroll.append(policy);

  const timeline = material("section", "ui4-section", "C-11-03-CTL-04");
  const events = [
    ["14:06", "需求已提交", "已完成地址与服务范围校验", true],
    ["14:07", "平台开始筛选", "技能、评分、档期与订单约束", true],
    ["14:12", scenarioId === "worker-rejected" ? "第1次派单被拒" : "第1次派单已发出", scenarioId === "worker-rejected" ? "上门时间冲突，记录已保留" : "等待师傅确认档期", state.step > 1],
    [matched ? "14:18" : scenarioId === "worker-rejected" ? "14:15" : "待更新", matched ? "平台匹配完成" : scenarioId === "worker-rejected" ? "第2次派单已发出" : paused ? "等待补充资料" : cancelled ? "需求已取消" : "继续匹配", matched ? "周明远 · 平台核验可约" : paused ? "补齐后恢复" : cancelled ? "未产生费用" : "预计18分钟内更新", matched || scenarioId === "worker-rejected" || paused || cancelled]
  ];
  timeline.innerHTML = `<div class="ui4-section-head"><h2>派单时间线</h2><span>每次尝试均保留记录</span></div>`;
  const line = el("div", "ui4-timeline");
  events.forEach(([time, titleText, desc, done]) => {
    const event = el("div", done ? "is-done" : "");
    append(event, el("i", ""), el("time", "", time));
    const c = el("div"); append(c, el("b", "", titleText), el("span", "", desc)); append(event, c); line.append(event);
  });
  timeline.append(line); scroll.append(timeline);

  const matches = material("section", "ui4-section", "C-11-03-CTL-05");
  const matchHead = el("div", "ui4-section-head"); append(matchHead, el("h2", "", matched ? "平台匹配结果" : "公开候选摘要"), el("span", "", "联系方式与精确位置已隐藏")); matches.append(matchHead);
  if (matched) matches.append(workerCard(workers[0], "C-11-03-CTL-05", true));
  else if (paused || cancelled) matches.append(notice(paused ? "候选暂不展示" : "匹配已停止", paused ? "资料补齐前不继续联系候选师傅。" : "已通知停止未完成的派单尝试。", paused ? "warning" : "info"));
  else {
    const chips = el("div", "ui4-candidate-row");
    workers.slice(0, scenarioId === "no-match" ? 2 : 3).forEach((worker) => append(chips, tag(`${worker.name.slice(0, 1)}师傅 · ${worker.score}`, "soft")));
    matches.append(chips, el("p", "ui4-muted", scenarioId === "no-match" ? "首轮候选均存在档期冲突，平台正在核对新的可约时间。" : "候选仅作进度摘要，平台确认前不代表最终匹配。"));
  }
  scroll.append(matches);

  if (matched) scroll.append(notice("匹配不等于正式安装服务单", "后续服务、消息或安装单入口由平台规则开放。本页不展示手机号或微信号。", "success"));
  if (scenarioId === "worker-rejected") scroll.append(notice("拒单不会丢失进度", "第 1 次 DispatchAttempt 已保留，第 2 次派单独立追踪，不影响其他服务需求。", "warning"));

  const actions = el("section", "ui4-action-grid");
  append(actions,
    button(paused ? "补充资料" : "调整时间 / 资料", "C-11-03-CTL-06", "ui4-action"),
    button("平台客服", "C-11-03-CTL-07", "ui4-action"),
    button(cancelled ? "查看取消记录" : "取消当前需求", "C-11-03-CTL-08", "ui4-action is-danger")
  );
  scroll.append(actions, notice("收费保障", "平台统一定价，师傅不得线下加价。匹配与取消后果以当前平台规则和实际服务节点为准。", "info"));
  scroll.append(bottom(state.primary, "C-11-03-CTL-09"));
  return page;
}

export const ui4Renderers = {
  "C-11-01": nearbyPage,
  "C-11-02": demandPage,
  "C-11-03": dispatchPage,
  "C-12": profilePage
};
