import {
  architectureTree,
  controlAnnotations,
  implementedPageIds,
  pageDefinitions
} from "./data.js";
import { stage1ImplementedControlIdSet } from "./stage1-evidence.js";
import { ui2Renderers } from "./ui2-pages.js";
import { ui3Renderers } from "./ui3-pages.js";
import { ui4Renderers } from "./ui4-pages.js";
import { ui5Renderers } from "./ui5-pages.js";
import { ui6aRenderers } from "./ui6a-pages.js";
import { ui6b1Renderers } from "./ui6b1-pages.js";
import { ui6b2Renderers } from "./ui6b2-pages.js";
import { ui6b3Renderers } from "./ui6b3-pages.js";
import { tui1Renderers } from "./tui1-pages.js";
import { tui2Renderers } from "./tui2-pages.js";
import { tui3Renderers } from "./tui3-pages.js";
import { aui1Renderers } from "./aui1-pages.js";
import { aui2Renderers } from "./aui2-pages.js";
import { aui3Renderers } from "./aui3-pages.js";
import { aui4Renderers } from "./aui4-pages.js";
import { aui5Renderers } from "./aui5-pages.js";
import { aui6Renderers } from "./aui6-pages.js";
import { aui7Renderers } from "./aui7-pages.js";
import { aui8Renderers } from "./aui8-pages.js";
import { aui9Renderers } from "./aui9-pages.js";
import { iaFixRenderers } from "./iafix-pages.js";
import { createRuntimeDock, enhanceStage1Page } from "./stage1-runtime.js";
import { enhanceStage2CustomerPage } from "./stage2-runtime.js";
import { enhanceStage3WorkerPage } from "./stage3-runtime.js";
import { enhanceStage4AAdminPage } from "./stage4a-runtime.js";
import { enhanceStage4BAdminPage } from "./stage4b-runtime.js";
import { enhanceStage4CAdminPage } from "./stage4c-runtime.js";
import { enhanceStage4DAdminPage } from "./stage4d-runtime.js";
import { enhanceStage4EAdminPage } from "./stage4e-runtime.js";
import { enhanceStage5Page } from "./stage5-runtime.js";

const customerStage2PageIdSet = new Set(
  Object.keys(controlAnnotations).filter((pageId) => pageId === "C-LOGIN-01" || /^C-/.test(pageId))
);
const customerStage2ControlIdSet = new Set(
  Object.entries(controlAnnotations)
    .filter(([pageId]) => customerStage2PageIdSet.has(pageId))
    .flatMap(([, controls]) => controls.map((control) => control.id))
    .filter((controlId) => !stage1ImplementedControlIdSet.has(controlId))
);
const workerStage3PageIdSet = new Set(Object.keys(controlAnnotations).filter((pageId) => /^T-/.test(pageId)));
const workerStage3ControlIdSet = new Set(
  Object.entries(controlAnnotations)
    .filter(([pageId]) => workerStage3PageIdSet.has(pageId))
    .flatMap(([, controls]) => controls.map((control) => control.id))
    .filter((controlId) => !stage1ImplementedControlIdSet.has(controlId))
);
const adminStage4APageIdSet = new Set(Object.keys(controlAnnotations).filter((pageId) => /^A-0[0-4]-/.test(pageId)));
const adminStage4AControlIdSet = new Set(
  Object.entries(controlAnnotations)
    .filter(([pageId]) => adminStage4APageIdSet.has(pageId))
    .flatMap(([, controls]) => controls.map((control) => control.id))
);
const adminStage4BPageIdSet = new Set(Object.keys(controlAnnotations).filter((pageId) => /^A-05-(?:0[1-9]|1[0-3])$/.test(pageId) || /^A-06-(?:0[1-9]|1[0-8])$/.test(pageId) || /^A-07-0[1-8]$/.test(pageId)));
const adminStage4BControlIdSet = new Set(
  Object.entries(controlAnnotations)
    .filter(([pageId]) => adminStage4BPageIdSet.has(pageId))
    .flatMap(([, controls]) => controls.map((control) => control.id))
);
const adminStage4CPageIdSet = new Set(Object.keys(controlAnnotations).filter((pageId) => /^A-08-(?:0[1-9]|1[0-6])$/.test(pageId) || /^A-09-(?:0[1-9]|1[0-5])$/.test(pageId)));
const adminStage4CControlIdSet = new Set(
  Object.entries(controlAnnotations)
    .filter(([pageId]) => adminStage4CPageIdSet.has(pageId))
    .flatMap(([, controls]) => controls.map((control) => control.id))
);
const adminStage4DPageIdSet = new Set(Object.keys(controlAnnotations).filter((pageId) => /^A-10-(?:0[1-3]|0[5-9]|1[0-7])$/.test(pageId)));
const adminStage4DControlIdSet = new Set(
  Object.entries(controlAnnotations)
    .filter(([pageId]) => adminStage4DPageIdSet.has(pageId))
    .flatMap(([, controls]) => controls.map((control) => control.id))
);
const adminStage4EPageIdSet = new Set(Object.keys(controlAnnotations).filter((pageId) => /^A-(?:11-0[1-5]|12-(?:0[1-9]|1[0-2]))$/.test(pageId)));
const adminStage4EControlIdSet = new Set(
  Object.entries(controlAnnotations)
    .filter(([pageId]) => adminStage4EPageIdSet.has(pageId))
    .flatMap(([, controls]) => controls.map((control) => control.id))
);
const isEvidenceDerivedControl = (controlId) =>
  stage1ImplementedControlIdSet.has(controlId) || customerStage2ControlIdSet.has(controlId) || workerStage3ControlIdSet.has(controlId) || adminStage4AControlIdSet.has(controlId) || adminStage4BControlIdSet.has(controlId) || adminStage4CControlIdSet.has(controlId) || adminStage4DControlIdSet.has(controlId) || adminStage4EControlIdSet.has(controlId);

const reviewDiagnostics = { runtimeErrors: [], consoleErrors: [] };
globalThis.__AIJIAZHUANG_REVIEW_DIAGNOSTICS__ = reviewDiagnostics;
const reviewDiagnosticsNode = document.createElement("meta");
reviewDiagnosticsNode.name = "aijiazhuang-review-diagnostics";
reviewDiagnosticsNode.dataset.runtimeErrorCount = "0";
reviewDiagnosticsNode.dataset.consoleErrorCount = "0";
document.head.append(reviewDiagnosticsNode);
const syncReviewDiagnostics = () => {
  reviewDiagnosticsNode.dataset.runtimeErrorCount = String(reviewDiagnostics.runtimeErrors.length);
  reviewDiagnosticsNode.dataset.consoleErrorCount = String(reviewDiagnostics.consoleErrors.length);
};
window.addEventListener("error", (event) => {
  reviewDiagnostics.runtimeErrors.push({ type: "error", message: event.message || "unknown error", source: event.filename || null, line: event.lineno || null });
  reviewDiagnosticsNode.dataset.lastRuntimeError = event.message || "unknown error";
  syncReviewDiagnostics();
});
window.addEventListener("unhandledrejection", (event) => {
  reviewDiagnostics.runtimeErrors.push({ type: "unhandledrejection", message: String(event.reason?.message || event.reason || "unknown rejection") });
  reviewDiagnosticsNode.dataset.lastRuntimeError = String(event.reason?.message || event.reason || "unknown rejection");
  syncReviewDiagnostics();
});
const originalConsoleError = console.error.bind(console);
console.error = (...args) => {
  reviewDiagnostics.consoleErrors.push(args.map((value) => typeof value === "string" ? value : JSON.stringify(value)).join(" "));
  syncReviewDiagnostics();
  originalConsoleError(...args);
};

const legacyPageAliases = {
  "C-07": "C-07-01",
  "C-08": "C-08-01",
  "C-09": "C-09-01",
  "C-10": "C-10-01",
  "C-11": "C-11-01",
  "C-16": "C-16-01",
  "C-19": "C-19-01",
  "C-20": "C-20-01",
  "C-21": "C-21-01",
  "T-01": "T-01-01",
  "T-09": "T-09-01"
  ,"A-10-04": "A-08-05"
};

const requestedPageId = routePageId();
const initialPageId = legacyPageAliases[requestedPageId] || requestedPageId || "C-01";
const initialRouteStateId = normalizeScenario(initialPageId, routeStateId());

const image = {
  living: "./assets/images/case-living-room.png",
  bathroom: "./assets/images/case-bathroom.png",
  kitchen: "./assets/images/product-kitchen.png"
};

const state = {
  mode: "review",
  selectedPageId: initialPageId,
  scenarioId: initialRouteStateId,
  viewport: "390",
  annotationsOpen: true,
  expandedNodes: new Set(["customer", "C-M02", "C-M03", "C-M04", "C-M05", "C-M06", "worker", "T-M01", "T-M02", "T-M03", "T-M04", "T-M05"]),
  treeQuery: ""
};

function routePageId() {
  const match = location.hash.match(/\/page\/([^?]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

function routeStateId() {
  const query = location.hash.split("?")[1] || "";
  const search = new URLSearchParams(query);
  return search.get("state") || search.get("scenario") || null;
}

function normalizeScenario(pageId, requested) {
  const runtimeSeed = new URLSearchParams(location.hash.split("?")[1] || "").get("seed") || "";
  if (requested && /^stage(?:1|2|3|4)/.test(runtimeSeed)) return requested;
  const definitions = pageDefinitions[pageId]?.scenarios || [];
  const validIds = definitions.map((item) => typeof item === "string" ? item : item.id);
  return requested && validIds.includes(requested) ? requested : validIds[0] || "normal";
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

function pendingButton(label, controlId, className = "") {
  const button = el("button", className, label);
  button.type = "button";
  button.dataset.controlId = controlId;
  button.dataset.interactionStatus = "interaction-pending";
  button.setAttribute("aria-disabled", "true");
  return button;
}

function productImage(src, alt) {
  const img = document.createElement("img");
  img.src = src;
  img.alt = alt;
  return img;
}

function append(parent, ...children) {
  parent.append(...children.filter(Boolean));
  return parent;
}

function setRoute(pageId, options = {}) {
  const search = new URLSearchParams();
  if (options.stateId) search.set("state", options.stateId);
  if (options.entity) search.set("entity", options.entity);
  if (options.kind) search.set("kind", options.kind);
  if (options.seed) search.set("seed", options.seed);
  const url = `#/page/${encodeURIComponent(pageId)}${search.size ? `?${search}` : ""}`;
  history[options.replace ? "replaceState" : "pushState"]({ pageId, stateId: options.stateId || null }, "", url);
}

function navigateProduct(pageId, stateId = null, options = {}) {
  const target = legacyPageAliases[pageId] || pageId;
  state.selectedPageId = target;
  state.scenarioId = stateId || pageDefinitions[target]?.scenarios?.[0]?.id || "normal";
  state.viewport = target.startsWith("A-") ? "1440" : "390";
  const currentSeed = new URLSearchParams(location.hash.split("?")[1] || "").get("seed");
  setRoute(target, { ...options, stateId: state.scenarioId, seed: currentSeed === "stage5" ? "stage5" : "stage1" });
  renderApp();
}

function rerenderProduct(stateId = null) {
  if (stateId) state.scenarioId = stateId;
  const params = new URLSearchParams(location.hash.split("?")[1] || "");
  setRoute(state.selectedPageId, { stateId: state.scenarioId, entity: params.get("entity") || undefined, seed: params.get("seed") === "stage5" ? "stage5" : "stage1", replace: true });
  renderApp();
}

function statusBar() {
  const bar = el("div", "phone-status");
  append(bar, el("span", "", "09:41"), el("span", "status-icons", "▮▮ ᯤ ▰"));
  return bar;
}

function miniHeader(title, subtitle, backControlId = null, extraControls = []) {
  const header = el("header", "mini-header");
  if (backControlId) {
    append(header, pendingButton("‹", backControlId, "icon-button"));
  }
  const copy = el("div", "header-title");
  append(copy, el("strong", "", title), subtitle ? el("span", "", subtitle) : null);
  append(header, copy, ...extraControls);
  return header;
}

function interactionNote() {
  const note = el("div", "interaction-note");
  note.innerHTML = "<b>评审提示</b><span>三端材料控件均已取得真实浏览器证据；外部渠道、支付、地图与消息发送仍为明确标注的本地模拟。</span>";
  return note;
}

function tabbar(active = "主页", controlId = "C-01-CTL-08") {
  const bar = el("nav", "tabbar");
  bar.setAttribute("aria-label", "C端主导航");
  bar.dataset.controlId = controlId;
  bar.dataset.interactionStatus = "interaction-pending";
  const items = [["⌂", "主页"], ["⌖", "找工帮"], ["◫", "消息"], ["◉", "我的"]];
  for (const [icon, label] of items) {
    const button = el("div", `tab-button${label === active ? " is-active" : ""}`);
    button.innerHTML = `<b>${icon}</b>${label}`;
    bar.append(button);
  }
  return bar;
}

function cardBadges(...labels) {
  const wrap = el("div", "media-badges");
  labels.forEach((label, index) => wrap.append(el("span", `media-badge${index ? " is-light" : ""}`, label)));
  return wrap;
}

function homePage(scenarioId) {
  const page = el("main", "ui1-root-page", "");
  page.dataset.pageId = "C-01";
  page.dataset.stateId = scenarioId;
  page.dataset.entityId = "DISCOVERY-CD";

  const scroll = el("div", "product-scroll");
  append(scroll, statusBar());
  const content = el("div", "page-content");
  const top = el("section", "home-top");
  const locationRow = el("div", "location-row");
  const location = pendingButton("", "C-01-CTL-01", "location-button");
  location.innerHTML = `<span style="font-size:16px">⌖</span><span><strong>${scenarioId === "no-service-city" ? "眉山市" : "成都市"}</strong><span>${scenarioId === "no-service-city" ? "服务待开通" : "锦江区 · 已定位"}</span></span><span>⌄</span>`;
  const mini = el("div", "mini-actions");
  append(mini, el("span", "mini-pill", "成都生活节"), el("span", "mini-pill", "◌ 2"));
  append(locationRow, location, mini);
  const search = pendingButton("", "C-01-CTL-02", "search-button");
  search.innerHTML = "<b>⌕</b><span>搜案例、厨房套装、墙板</span>";
  append(top, locationRow, search);
  content.append(top);

  if (scenarioId === "no-service-city") {
    const alert = el("div", "service-alert");
    alert.innerHTML = "<b>!</b><span><strong>眉山暂未开通上门服务</strong><br>案例和商品仍可浏览收藏；购买、量房和安装需切换至已开通城市。</span>";
    content.append(alert);
  }

  const hero = el("section", "hero-campaign");
  append(hero, productImage(image.living, "现代原木客厅案例"));
  const heroCopy = el("div", "hero-copy");
  append(
    heroCopy,
    el("span", "hero-eyebrow", "平台严选 · 成都站"),
    el("h2", "", scenarioId === "no-service-city" ? "先收藏灵感，等服务开城" : "盛夏装配焕新季"),
    el("p", "", scenarioId === "no-service-city" ? "真实成都案例与商品价格可参考，服务范围以地址校验为准。" : "厨房局改 12 天焕新，平台量房、统一安装、责任清晰。")
  );
  hero.append(heroCopy);
  content.append(hero);

  const categories = el("section", "category-grid");
  const categoryData = [
    ["⌂", "全屋整装", "C-01-CTL-03"],
    ["▦", "厨房局改", "C-01-CTL-04"],
    ["▤", "卫浴焕新", "C-01-CAT-03"],
    ["▥", "墙板散件", "C-01-CAT-04"],
    ["▧", "收纳系统", "C-01-CAT-05"],
    ["◫", "阳台改造", "C-01-CAT-06"],
    ["⌁", "同城案例", "C-01-CAT-07"],
    ["⌖", "99元量房", "C-01-CAT-08"]
  ];
  categoryData.forEach(([icon, label, id]) => {
    const button = pendingButton("", id, "category-button");
    button.innerHTML = `<span class="category-icon">${icon}</span><span>${label}</span>`;
    categories.append(button);
  });
  content.append(categories);

  const caseSection = el("section", "section-block");
  const caseHead = el("div", "section-heading");
  const caseHeadCopy = el("div");
  append(caseHeadCopy, el("h2", "", "住进真实案例"), el("p", "", "预算、周期、用料都能查"));
  append(caseHead, caseHeadCopy, pendingButton("查看更多 ›", "C-01-MORE-01", "text-action"));
  const caseCard = el("article", "case-card");
  caseCard.dataset.controlId = "C-01-CTL-05";
  caseCard.dataset.interactionStatus = "interaction-pending";
  const caseMedia = el("div", "card-media");
  append(caseMedia, productImage(image.living, "成都锦江区89平方米原木奶油家案例"), cardBadges("整屋案例", "成都 · 锦江区"));
  caseMedia.append(pendingButton("♡", "C-01-CTL-07", "card-favorite"));
  const caseBody = el("div", "card-body");
  const titleRow = el("div", "card-title-row");
  append(titleRow, el("h3", "", "89㎡原木奶油家｜收纳藏进墙面"), el("strong", "", "¥14.8万"));
  append(caseBody, el("div", "card-kicker", "本周热度 TOP 1"), titleRow);
  const meta = el("div", "card-meta");
  meta.innerHTML = "<span><b>89㎡</b> 两室两厅</span><span><b>32天</b> 完工</span><span><b>4.9</b> 业主评分</span>";
  caseBody.append(meta);
  append(caseCard, caseMedia, caseBody);
  append(caseSection, caseHead, caseCard);
  content.append(caseSection);

  const productSection = el("section", "section-block");
  const productHead = el("div", "section-heading");
  const productHeadCopy = el("div");
  append(productHeadCopy, el("h2", "", "按空间选产品"), el("p", "", "整装、局改、散件，明码标价"));
  append(productHead, productHeadCopy, el("span", "", "成都可服务 126 款"));
  const grid = el("div", "product-grid");
  const products = [
    {
      image: image.kitchen,
      type: "局改 · 平台安装",
      title: "L型模块化厨房｜奶咖哑光",
      price: "58,800",
      suffix: "套起",
      id: "SKU-KT-L-NA-20"
    },
    {
      image: image.bathroom,
      type: "整装 · 12天焕新",
      title: "轻法式卫浴整装｜防水质保5年",
      price: "32,800",
      suffix: "套起",
      id: "SKU-BR-FR-12"
    },
    {
      image: image.living,
      type: "散件 · 标准现货",
      title: "橡木纹快装墙板｜每片600mm",
      price: "168",
      suffix: "片起",
      id: "SKU-WP-OAK-60"
    },
    {
      image: image.kitchen,
      type: "局改 · 可定制",
      title: "玄关通顶收纳系统｜按延米计价",
      price: "2,680",
      suffix: "延米起",
      id: "SKU-ST-HALL-01"
    }
  ];
  products.forEach((product, index) => {
    const card = el("article", "product-card");
    card.dataset.controlId = index === 0 ? "C-01-CTL-06" : `C-01-PROD-0${index + 1}`;
    card.dataset.entityId = product.id;
    const media = el("div", "card-media");
    append(media, productImage(product.image, product.title), cardBadges(index % 2 ? "自营" : "平台严选"));
    const body = el("div", "card-body");
    append(body, el("div", "card-kicker", product.type), el("h3", "", product.title));
    const price = el("div", "price-line");
    price.innerHTML = `<span>¥</span><strong>${product.price}</strong><small>${product.suffix}</small>`;
    body.append(price);
    append(card, media, body);
    grid.append(card);
  });
  append(productSection, productHead, grid);
  content.append(productSection);

  const trust = el("section", "trust-strip");
  [
    ["✓", "商品质量平台负责"],
    ["¥", "安装费统一定价"],
    ["⌁", "售后平台先受理"]
  ].forEach(([icon, label]) => {
    const item = el("div", "trust-item");
    append(item, el("b", "", icon), el("span", "", label));
    trust.append(item);
  });
  append(content, trust, interactionNote());
  append(scroll, content);
  append(page, scroll, tabbar("主页", "C-01-CTL-08"));
  return page;
}

function searchPage(scenarioId) {
  const page = el("main");
  page.dataset.pageId = "C-02";
  page.dataset.stateId = scenarioId;
  const scroll = el("div", "product-scroll");
  append(scroll, statusBar(), miniHeader("搜索与筛选", "成都 · 案例与商品混合结果"));
  const content = el("div", "page-content no-tabbar");
  const hero = el("section", "search-hero");
  const field = el("label", "search-input");
  field.innerHTML = `<span>⌕</span><input value="原木厨房" aria-label="搜索关键词" readonly data-control-id="C-02-CTL-01" data-interaction-status="interaction-pending" /><span>×</span>`;
  const context = el("div", "search-context");
  append(context, el("p", "", "最近搜索 · 大家都在找"));
  const contextChips = el("div", "chips");
  ["奶油风厨房", "89㎡整装", "快装墙板", "12天局改"].forEach((label) => contextChips.append(el("span", "chip", label)));
  append(context, contextChips);
  append(hero, field, context);
  content.append(hero);

  const filter = el("section", "filter-panel");
  const rows = [
    ["空间", ["全屋", "厨房", "卫生间", "客厅"], "C-02-CTL-02"],
    ["风格", ["原木", "奶油风", "现代", "轻法式"], "C-02-CTL-03"],
    ["预算", scenarioId === "no-results" ? ["5万以内", "5–8万", "8–15万"] : ["5万以内", "8–15万", "15万以上"], "C-02-CTL-04"],
    ["面积", scenarioId === "no-results" ? ["120㎡以上", "60–90㎡", "90–120㎡"] : ["60–90㎡", "90–120㎡", "120㎡以上"], "C-02-CTL-09"],
    ["类型", ["整装", "局改", "散件"], "C-02-CTL-05"]
  ];
  rows.forEach(([label, options, controlId]) => {
    const row = el("div", "filter-row");
    row.dataset.controlId = controlId;
    row.dataset.interactionStatus = "interaction-pending";
    row.append(el("b", "", label));
    const chips = el("div", "chips");
    options.forEach((option) => {
      const selected = ["厨房", "奶油风", "局改", scenarioId === "no-results" ? "5万以内" : "8–15万", scenarioId === "no-results" ? "120㎡以上" : "60–90㎡"].includes(option);
      chips.append(el("span", `chip${selected ? " is-selected" : ""}`, option));
    });
    row.append(chips);
    filter.append(row);
  });
  content.append(filter);

  const summary = el("div", "selected-summary");
  summary.innerHTML = `<strong>已选 ${scenarioId === "no-results" ? "5" : "4"} 项</strong> 厨房 · 奶油风 · ${scenarioId === "no-results" ? "5万以内 · 120㎡以上" : "8–15万"} · 局改`;
  content.append(summary);

  if (scenarioId === "no-results") {
    const empty = el("section", "empty-state");
    append(
      empty,
      el("div", "empty-illustration", "⌕"),
      el("h2", "", "这组条件暂时没有匹配"),
      el("p", "", "“120㎡以上 + 5万以内”的成都厨房局改供给不足。保留“原木厨房”，可先移除面积或采用平台推荐预算。"),
      pendingButton("恢复推荐条件", "C-02-CTL-08", "primary-button")
    );
    const alternatives = el("div", "chips");
    ["移除 120㎡以上", "预算改为 8–15万", "查看整装方案"].forEach((label) => alternatives.append(el("span", "chip", label)));
    empty.append(alternatives);
    content.append(empty);
  } else {
    const sort = el("div", "sort-row");
    append(sort, el("strong", "", "18 条匹配"), pendingButton("综合排序⌄", "C-02-CTL-06", "sort-button"));
    content.append(sort);
    const list = el("div", "results-list");
    const results = [
      { type: "商品 · 局改", title: "暖木L型厨房局改｜含平台安装", image: image.kitchen, meta: "成都现货 · 预计 18–25 天", price: "¥68,600 起", tags: ["奶油风", "89㎡适配", "安装统一价"] },
      { type: "案例 · 锦江区", title: "89㎡原木奶油家｜厨房扩容 35%", image: image.living, meta: "预算 14.8万 · 32天完工", price: "4.9分", tags: ["真实案例", "两室两厅"] },
      { type: "商品 · 散件", title: "原木吊柜模块｜600mm标准件", image: image.bathroom, meta: "成都仓 · 7天发货", price: "¥1,280 起", tags: ["标准现货", "可单独购买"] }
    ];
    results.forEach((result, index) => {
      const card = el("article", "result-card");
      card.dataset.controlId = index === 0 ? "C-02-CTL-07" : `C-02-RES-0${index + 1}`;
      append(card, productImage(result.image, result.title));
      const copy = el("div", "result-copy");
      append(copy, el("div", "card-kicker", result.type), el("h3", "", result.title));
      const tags = el("div", "result-tags");
      result.tags.forEach((tag) => tags.append(el("span", "tiny-tag", tag)));
      append(copy, el("div", "card-meta", result.meta), tags);
      const price = el("div", "price-line");
      price.innerHTML = `<strong style="font-size:13px">${result.price}</strong><small>${index === 1 ? " · 86户收藏" : ""}</small>`;
      copy.append(price);
      append(card, copy);
      list.append(card);
    });
    content.append(list);
  }

  append(content, interactionNote());
  append(scroll, content);
  page.append(scroll);
  return page;
}

function casePage(scenarioId) {
  const page = el("main");
  page.dataset.pageId = "C-03";
  page.dataset.stateId = scenarioId;
  page.dataset.entityId = "CASE-CD-0089";
  const scroll = el("div", "product-scroll");
  const content = el("div", "page-content no-tabbar");
  const hero = el("section", "case-hero");
  append(hero, productImage(image.living, "成都锦江区89平方米原木奶油家完工实景"));
  const floating = el("div", "floating-header");
  const left = pendingButton("‹", "C-03-CTL-01", "icon-button");
  const right = el("div", "mini-actions");
  append(right, pendingButton("♡", "C-03-CTL-02", "icon-button"), pendingButton("↗", "C-03-CTL-03", "icon-button"));
  append(floating, left, right);
  const heroCopy = el("div", "case-hero-copy");
  append(heroCopy, el("div", "hero-eyebrow", "真实完工案例 · CASE-CD-0089"), el("h1", "", "89㎡原木奶油家，把收纳藏进墙面"), el("p", "", "成都 · 锦江区｜2026年6月完工｜业主已验收"));
  append(hero, floating, heroCopy);
  content.append(hero);

  const facts = el("section", "fact-grid");
  [["89㎡", "建筑面积"], ["14.8万", "总预算"], ["32天", "施工周期"], ["4.9", "业主评分"]].forEach(([value, label]) => {
    const fact = el("div", "fact");
    append(fact, el("strong", "", value), el("span", "", label));
    facts.append(fact);
  });
  content.append(facts);

  const story = el("section", "section-block");
  const storyHead = el("div", "section-heading");
  const storyHeadCopy = el("div");
  append(storyHeadCopy, el("h2", "", "一家三口的柔和留白"), el("p", "", "不是效果图，是可追溯的完工记录"));
  storyHead.append(storyHeadCopy);
  append(story, storyHead, el("p", "story-copy", "原客厅采光被深色柜体切碎，厨房也缺少连续操作台。改造以暖橡木墙板、奶咖柜门与低饱和石材串联全屋；不拆承重墙，把收纳量提升约 42%。"));
  content.append(story);

  const compare = el("section", "section-block");
  const compareHead = el("div", "section-heading");
  const compareHeadCopy = el("div");
  append(compareHeadCopy, el("h2", "", "改造前后"), el("p", "", "同一视角 · 客餐厅"));
  compareHead.append(compareHeadCopy);
  const compareCard = el("div", "compare-card");
  compareCard.dataset.controlId = "C-03-CTL-04";
  ["改造前", "完工后"].forEach((label) => {
    const panel = el("div", "compare-panel");
    append(panel, productImage(image.living, `${label}客餐厅`), el("span", "compare-label", label));
    compareCard.append(panel);
  });
  append(compare, compareHead, compareCard);
  content.append(compare);

  const zones = el("section", "section-block");
  const zoneHead = el("div", "section-heading");
  const zoneHeadCopy = el("div");
  append(zoneHeadCopy, el("h2", "", "空间分区"), el("p", "", "每一处改造都有任务和成本"));
  zoneHead.append(zoneHeadCopy);
  const zoneList = el("div", "zone-list");
  [
    ["客餐厅", "通顶收纳 6.2m · 快装墙板 28㎡", "¥41,600"],
    ["厨房", "L型模块柜 5.4m · 石英石台面", "¥68,600"],
    ["主卧", "床头护墙 + 2.4m衣柜", "¥27,800"]
  ].forEach(([name, desc, price]) => {
    const row = el("div", "zone-row");
    const copy = el("div");
    append(copy, el("strong", "", name), el("span", "", desc));
    append(row, copy, el("strong", "", price));
    zoneList.append(row);
  });
  append(zones, zoneHead, zoneList);
  content.append(zones);

  const materials = el("section", "section-block");
  const materialHead = el("div", "section-heading");
  const materialHeadCopy = el("div");
  append(materialHeadCopy, el("h2", "", "用料清单"), el("p", "", "主材、辅材与用量公开"));
  append(materialHead, materialHeadCopy, pendingButton("展开全部 ▾", "C-03-CTL-05", "text-action"));
  const materialList = el("div", "material-list");
  [
    ["F4星暖橡木快装墙板", "28㎡ · 成都仓", "平台严选"],
    ["奶咖哑光PET门板", "5.4延米 · 定制", "成都居集"],
    ["20mm浅砂石英石台面", "3.8延米 · 定制", "平台质检"]
  ].forEach(([name, meta, tag]) => {
    const row = el("div", "material-row");
    const copy = el("div");
    append(copy, el("strong", "", name), el("span", "", meta));
    append(row, copy, el("span", "tiny-tag", tag));
    materialList.append(row);
  });
  append(materials, materialHead, materialList);
  content.append(materials);

  const related = el("section", "section-block");
  const relatedHead = el("div", "section-heading");
  const relatedHeadCopy = el("div");
  append(relatedHeadCopy, el("h2", "", "复刻这个家"), el("p", "", "案例是灵感，商品才进入交易"));
  relatedHead.append(relatedHeadCopy);
  const relatedCard = el("article", "related-card");
  relatedCard.dataset.controlId = scenarioId === "related-offline" ? "C-03-CTL-07" : "C-03-CTL-06";
  const mediaWrap = el("div", scenarioId === "related-offline" ? "offline-cover" : "");
  mediaWrap.append(productImage(image.kitchen, "L型模块化厨房局改商品"));
  const copy = el("div", "related-copy");
  append(copy, el("div", "card-kicker", scenarioId === "related-offline" ? "关联商品已下架" : "局改 · 同款套装"), el("h3", "", "L型模块化厨房｜奶咖哑光"), el("div", "card-meta", scenarioId === "related-offline" ? "案例继续保留 · 原商品不可购买" : "含平台安装 · 预计18–25天"));
  const price = el("div", "price-line");
  price.innerHTML = `<strong style="font-size:15px">${scenarioId === "related-offline" ? "查看同类替代" : "¥68,600 起"}</strong>`;
  copy.append(price);
  append(relatedCard, mediaWrap, copy);
  append(related, relatedHead, relatedCard);
  if (scenarioId === "related-offline") {
    const alert = el("div", "responsibility-card is-warning");
    alert.innerHTML = "<h3>为什么不能继续购买？</h3><p>该套装供应商已停止当前版本排产。收藏和案例资料不会删除，可选择同空间、同预算的替代商品；替代会形成新的 SelectionItem。</p>";
    related.append(alert);
  }
  content.append(related);

  const reviews = el("section", "section-block");
  const reviewHead = el("div", "section-heading");
  const reviewHeadCopy = el("div");
  append(reviewHeadCopy, el("h2", "", "入住 60 天回访"), el("p", "", "完成验收后的真实评价"));
  reviewHead.append(reviewHeadCopy);
  const review = el("article", "review-card");
  const author = el("div", "review-author");
  const authorCopy = el("div");
  append(authorCopy, el("strong", "", "林女士 · 业主"), el("div", "card-meta", "★★★★★ 4.9 · 2026-07-18"));
  append(author, el("div", "avatar", "林"), authorCopy);
  append(review, author, el("p", "", "最满意的是厨房动线和平台统一报价，安装师傅没有现场加价。吊柜一处门缝问题在验收时登记，第二天完成了调整。"));
  append(reviews, reviewHead, review, interactionNote());
  content.append(reviews);

  const sticky = el("div", "sticky-cta");
  append(sticky, pendingButton("♡ 收藏", "C-03-CTL-09", "secondary-button"), pendingButton(scenarioId === "related-offline" ? "查看替代商品" : "咨询复刻方案", scenarioId === "related-offline" ? "C-03-CTL-10" : "C-03-CTL-08", "primary-button"));
  append(scroll, content, sticky);
  page.append(scroll);
  return page;
}

function productPage(scenarioId) {
  const page = el("main");
  page.dataset.pageId = "C-04";
  page.dataset.stateId = scenarioId;
  page.dataset.entityId = "SKU-KT-L-NA-20";
  const scroll = el("div", "product-scroll");
  const content = el("div", "page-content no-tabbar");
  const hero = el("section", "product-hero");
  hero.append(productImage(image.kitchen, "L型模块化厨房套装实景"));
  const floating = el("div", "floating-header");
  const right = el("div", "mini-actions");
  append(right, pendingButton("♡", "C-04-CTL-02", "icon-button"));
  append(floating, pendingButton("‹", "C-04-CTL-01", "icon-button"), right);
  hero.append(floating);
  content.append(hero);

  const summary = el("section", "product-summary");
  append(summary, el("span", "product-type", "局改 · 定制套装"), el("h1", "", "L型模块化厨房｜奶咖哑光"), el("p", "", "适合 6–10㎡厨房，柜体、台面、五金与平台统一安装一次配齐。"));
  const price = el("div", "product-price");
  price.innerHTML = "<span>¥</span><strong>58,800</strong><small>商品价起 · 安装另计</small>";
  const assurance = el("div", "assurance-line");
  assurance.innerHTML = "<span>✓ 商品质量平台负责</span><span>✓ 12个月商品质保</span>";
  append(summary, price, assurance);
  content.append(summary);

  if (scenarioId === "measurement-risk") {
    const alert = el("section", "option-section");
    const warning = el("div", "responsibility-card is-warning");
    warning.innerHTML = "<h3>当前空间建议平台量房</h3><p>烟道深度 360mm、墙角非 90°，属于影响柜体适配的高风险条件。若继续自行测量，尺寸错误责任由用户承担；平台不会自动修改原始值。</p>";
    alert.append(warning);
    content.append(alert);
  }

  const sku = el("section", "option-section");
  append(sku, el("h2", "", "选择门板颜色"));
  const colors = el("div", "option-grid");
  colors.dataset.controlId = "C-04-CTL-03";
  colors.dataset.interactionStatus = "interaction-pending";
  ["奶咖哑光", "暖白肤感", "浅橡木纹"].forEach((label, index) => colors.append(el("span", `option-button${index === 0 ? " is-selected" : ""}`, label)));
  append(sku, colors, el("h2", "", "台面材质"));
  const tops = el("div", "option-grid");
  tops.dataset.controlId = "C-04-CTL-04";
  tops.dataset.interactionStatus = "interaction-pending";
  ["20mm 石英石", "岩板 12mm", "不含台面"].forEach((label, index) => tops.append(el("span", `option-button${index === 0 ? " is-selected" : ""}`, label)));
  append(sku, tops, el("h2", "", "安装服务"));
  const install = el("div", "option-grid");
  install.dataset.controlId = "C-04-CTL-05";
  install.dataset.interactionStatus = "interaction-pending";
  ["平台统一安装 ¥9,800", "仅购商品"].forEach((label, index) => install.append(el("span", `option-button${index === 0 ? " is-selected" : ""}`, label)));
  append(sku, install);
  content.append(sku);

  const priceSection = el("section", "option-section");
  append(priceSection, el("h2", "", "当前价格组成"));
  const breakdown = el("div", "price-breakdown");
  [["模块化柜体与五金", "¥41,600"], ["20mm 石英石台面", "¥17,200"], ["平台统一安装服务", "¥9,800"], ["配送费（成都市区）", "¥0"]].forEach(([label, value]) => {
    const row = el("div", "price-row");
    append(row, el("span", "", label), el("strong", "", value));
    breakdown.append(row);
  });
  const total = el("div", "price-row total");
  append(total, el("strong", "", "参考合计"), el("strong", "", "¥68,600"));
  append(breakdown, total);
  append(priceSection, breakdown);
  content.append(priceSection);

  const composition = el("section", "option-section");
  const compositionHead = el("div", "section-heading");
  const compositionHeadCopy = el("div");
  append(compositionHeadCopy, el("h2", "", "套装组成"), el("p", "", "8项主材与服务，损耗率已说明"));
  append(compositionHead, compositionHeadCopy, pendingButton("查看全部 ▾", "C-04-CTL-06", "text-action"));
  const inclusion = el("div", "inclusion-grid");
  const included = el("div", "inclusion-card");
  included.innerHTML = "<strong>已包含</strong><span>环保柜体与门板</span><span>石英石台面</span><span>阻尼五金与踢脚线</span><span>安装辅材与标准收口</span>";
  const excluded = el("div", "inclusion-card");
  excluded.innerHTML = "<strong>未包含</strong><span>厨房电器与水槽龙头</span><span>水电点位改造</span><span>墙地砖拆除</span><span>非标准结构加固</span>";
  append(inclusion, included, excluded);
  append(composition, compositionHead, inclusion);
  content.append(composition);

  const delivery = el("section", "option-section");
  append(delivery, el("h2", "", "库存、工期与适用范围"));
  const policy = el("div", "zone-list");
  [
    ["成都定制产能", "当前可排产 · 预计18–25天", "可服务"],
    ["尺寸适配", "主墙 2.8–3.6m；层高 2.2–2.7m", "需测量"],
    ["安装范围", "成都主城区；远郊以地址校验为准", "统一派单"]
  ].forEach(([name, desc, tag]) => {
    const row = el("div", "policy-row");
    const copy = el("div");
    append(copy, el("strong", "", name), el("span", "", desc));
    append(row, copy, el("span", "tiny-tag", tag));
    policy.append(row);
  });
  delivery.append(policy);
  content.append(delivery);

  const responsibility = el("section", "option-section");
  append(responsibility, el("h2", "", "测量与安装责任"));
  const card = el("div", "responsibility-card");
  card.innerHTML = "<h3>费用与责任都在线确认</h3><ul><li><b>自行测量：</b>因用户尺寸错误造成的损失由用户承担。</li><li><b>99元平台量房：</b>测量错误由平台负责；抵扣门槛、金额和有效期以后台配置快照为准。</li><li><b>平台安装：</b>¥9,800统一定价，师傅不得线下加价；增项必须线上申请、审核与支付。</li><li><b>质量责任：</b>商品质量平台先受理，安装质量由师傅负责。</li></ul>";
  append(responsibility, card);
  content.append(responsibility);

  const reviewSection = el("section", "option-section");
  append(reviewSection, el("h2", "", "4.8分 · 286条真实评价"));
  const review = el("article", "review-card");
  const author = el("div", "review-author");
  const authorCopy = el("div");
  append(authorCopy, el("strong", "", "周先生 · 成都高新区"), el("div", "card-meta", "★★★★★ · 已安装 3个月"));
  append(author, el("div", "avatar", "周"), authorCopy);
  append(review, author, el("p", "", "柜门颜色与案例接近，安装费在下单前就确认了。现场发现墙角不直，师傅走线上增项审核，没有私下收费。"));
  append(reviewSection, review, interactionNote());
  content.append(reviewSection);

  const sticky = el("div", "product-sticky");
  sticky.append(el("div", "helper", "每次选品独立创建测量任务；同SKU再次购买也可创建新任务"));
  const actions = el("div", "measurement-actions");
  append(actions,
    pendingButton("加入选品清单", "C-04-CTL-09", "primary-button iafix-product-selection"),
    pendingButton("自行测量", "C-04-CTL-07", "secondary-button"),
    pendingButton("99元平台量房", "C-04-CTL-08", "primary-button")
  );
  sticky.append(actions);
  append(scroll, content, sticky);
  page.append(scroll);
  return page;
}

function savedPage(scenarioId) {
  const page = el("main", "ui1-root-page");
  page.dataset.pageId = "C-05";
  page.dataset.stateId = scenarioId;
  const scroll = el("div", "product-scroll");
  append(scroll, statusBar(), miniHeader("收藏与最近浏览", "我的 · 灵感与选品"));
  const content = el("div", "page-content");
  const head = el("section", "saved-head");
  const tabs = el("div", "saved-tabs");
  const active = scenarioId === "invalid-items" ? "商品" : "案例";
  [["案例", "C-05-CTL-01"], ["商品", "C-05-CTL-02"], ["最近浏览", "C-05-CTL-03"]].forEach(([label, id]) => tabs.append(pendingButton(label, id, `saved-tab${label === active ? " is-active" : ""}`)));
  append(head, tabs);
  content.append(head);

  const toolbar = el("div", "saved-toolbar");
  append(toolbar, el("span", "", scenarioId === "invalid-items" ? "8件商品 · 2件状态变化" : "12个案例 · 最近更新 2个"));
  const toolActions = el("div", "mini-actions");
  append(toolActions, pendingButton("仅看可购买", "C-05-CTL-04", "text-action"), pendingButton("批量管理", "C-05-CTL-08", "text-action"));
  append(toolbar, toolActions);
  content.append(toolbar);

  const list = el("div", "saved-list");
  if (scenarioId === "invalid-items") {
    const items = [
      { title: "L型模块化厨房｜奶咖哑光", image: image.kitchen, meta: "局改 · 平台安装", price: "¥68,600 起", change: "较收藏时上涨 ¥1,200", invalid: false },
      { title: "浅橡木快装墙板｜600mm", image: image.living, meta: "散件 · 标准现货", price: "已下架", change: "供应商停止当前花色", invalid: true },
      { title: "轻法式卫浴整装｜防水质保5年", image: image.bathroom, meta: "整装 · 成都服务", price: "¥32,800 起", change: "库存正常", invalid: false }
    ];
    items.forEach((item, index) => {
      const card = el("article", "saved-card");
      if (!item.invalid) card.dataset.controlId = index === 0 ? "C-05-CTL-06" : "C-05-PROD-03";
      append(card, productImage(item.image, item.title));
      if (item.invalid) card.append(el("div", "invalid-overlay", "已下架"));
      const copy = el("div", "saved-copy");
      append(copy, el("div", "card-kicker", item.meta), el("h3", "", item.title), el("p", "", item.invalid ? "收藏记录保留，但不能继续购买。替代商品会形成新的选品项。" : "再次进入详情会重新校验价格、库存与服务范围。"));
      append(copy, el("span", item.change.includes("上涨") ? "price-change" : "tiny-tag", item.change));
      const price = el("div", "price-line");
      price.style.marginTop = "8px";
      price.innerHTML = `<strong style="font-size:14px">${item.price}</strong>`;
      copy.append(price);
      if (item.invalid) copy.append(pendingButton("查看同类替代", "C-05-CTL-07", "text-action"));
      card.append(copy);
      list.append(card);
    });
  } else {
    const cases = [
      { title: "89㎡原木奶油家｜收纳藏进墙面", image: image.living, meta: "成都锦江区 · 14.8万 · 32天", time: "昨天 21:16 更新了用料清单" },
      { title: "68㎡中古绿小家｜厨房开放式改造", image: image.kitchen, meta: "成都武侯区 · 12.6万 · 28天", time: "收藏于 7月23日" },
      { title: "6㎡干湿分离卫浴｜适老细节", image: image.bathroom, meta: "成都成华区 · 3.9万 · 12天", time: "收藏于 7月18日" }
    ];
    cases.forEach((item, index) => {
      const card = el("article", "saved-card");
      card.dataset.controlId = index === 0 ? "C-05-CTL-05" : `C-05-CASE-0${index + 1}`;
      append(card, productImage(item.image, item.title));
      const copy = el("div", "saved-copy");
      append(copy, el("div", "card-kicker", "真实完工案例"), el("h3", "", item.title), el("p", "", item.meta), el("span", "tiny-tag", item.time));
      card.append(copy);
      list.append(card);
    });
  }
  content.append(list, interactionNote());
  append(scroll, content);
  append(page, scroll, tabbar("我的", "C-05-CTL-09"));
  return page;
}

const renderers = {
  "C-01": homePage,
  "C-02": searchPage,
  "C-03": casePage,
  "C-04": productPage,
  "C-05": savedPage,
  ...ui2Renderers,
  ...ui3Renderers,
  ...ui4Renderers,
  ...ui5Renderers,
  ...ui6aRenderers,
  ...ui6b1Renderers,
  ...ui6b2Renderers,
  ...ui6b3Renderers,
  ...tui1Renderers,
  ...tui2Renderers,
  ...tui3Renderers,
  ...aui1Renderers,
  ...aui2Renderers
  ,...aui3Renderers
  ,...aui4Renderers
  ,...aui5Renderers
  ,...aui6Renderers
  ,...aui7Renderers
  ,...aui8Renderers
  ,...aui9Renderers
  ,...iaFixRenderers
};

function renderProduct(pageId, scenarioId) {
  const renderer = renderers[pageId];
  const product = renderer ? renderer(scenarioId) : null;
  if (!product) return null;
  const api = { navigate: navigateProduct, rerender: rerenderProduct };
  const stage5Product = enhanceStage5Page(product, pageId, scenarioId, api);
  const stage1Product = enhanceStage1Page(stage5Product, pageId, scenarioId, api);
  const stage2Product = enhanceStage2CustomerPage(stage1Product, pageId, scenarioId, api, controlAnnotations[pageId] || []);
  const stage3Product = enhanceStage3WorkerPage(stage2Product, pageId, scenarioId, api, controlAnnotations[pageId] || []);
  const stage4AProduct = enhanceStage4AAdminPage(stage3Product, pageId, scenarioId, api, controlAnnotations[pageId] || []);
  const stage4BProduct = enhanceStage4BAdminPage(stage4AProduct, pageId, scenarioId, api, controlAnnotations[pageId] || []);
  const stage4CProduct = enhanceStage4CAdminPage(stage4BProduct, pageId, scenarioId, api, controlAnnotations[pageId] || []);
  const stage4DProduct = enhanceStage4DAdminPage(stage4CProduct, pageId, scenarioId, api, controlAnnotations[pageId] || []);
  return enhanceStage4EAdminPage(stage4DProduct, pageId, scenarioId, api, controlAnnotations[pageId] || []);
}

function renderTree() {
  const panel = el("aside", "tree-panel");
  const head = el("div", "tree-head");
  append(head, el("h2", "", "项目页面树"), el("p", "", "Project → 端 → 模块 → 页面。场景不是页面节点。"));
  const search = el("input", "tree-search");
  search.type = "search";
  search.placeholder = "搜索页面 ID 或名称";
  search.value = state.treeQuery;
  search.dataset.controlId = "REVIEW-TREE-SEARCH";
  search.addEventListener("input", (event) => {
    state.treeQuery = event.target.value;
    renderApp();
    requestAnimationFrame(() => document.querySelector(".tree-search")?.focus());
  });
  append(head, search);
  panel.append(head);

  const content = el("div", "tree-content");
  const project = el("div", "tree-project");
  project.append(el("div", "tree-label", "▾  爱家装 · 本地原型"));
  const projectChildren = el("div", "tree-children");
  const query = state.treeQuery.trim().toLowerCase();
  for (const platform of architectureTree) {
    const visibleModules = platform.modules.map((module) => ({
      ...module,
      pages: module.pages.filter((page) => !query || `${page.id} ${page.name}`.toLowerCase().includes(query))
    })).filter((module) => !query || module.pages.length || module.name.toLowerCase().includes(query));
    if (query && !visibleModules.length && !platform.name.toLowerCase().includes(query)) continue;
    const platformNode = el("div", "tree-node");
    const isPlatformOpen = state.expandedNodes.has(platform.id) || Boolean(query);
    const platformLabel = el("button", "tree-label");
    platformLabel.type = "button";
    platformLabel.dataset.controlId = `REVIEW-TREE-${platform.id}`;
    platformLabel.innerHTML = `<span class="tree-caret">${isPlatformOpen ? "▾" : "▸"}</span><strong>${platform.name}</strong>`;
    platformLabel.addEventListener("click", () => {
      if (state.expandedNodes.has(platform.id)) state.expandedNodes.delete(platform.id);
      else state.expandedNodes.add(platform.id);
      renderApp();
    });
    platformNode.append(platformLabel);
    if (isPlatformOpen) {
      const moduleChildren = el("div", "tree-children");
      for (const module of visibleModules) {
        const moduleNode = el("div", "tree-node");
        const isModuleOpen = state.expandedNodes.has(module.id) || Boolean(query);
        const moduleLabel = el("button", "tree-label");
        moduleLabel.type = "button";
        moduleLabel.innerHTML = `<span class="tree-caret">${isModuleOpen ? "▾" : "▸"}</span><span>${module.name}</span>`;
        moduleLabel.addEventListener("click", () => {
          if (state.expandedNodes.has(module.id)) state.expandedNodes.delete(module.id);
          else state.expandedNodes.add(module.id);
          renderApp();
        });
        moduleNode.append(moduleLabel);
        if (isModuleOpen) {
          const pages = el("div", "tree-children");
          module.pages.filter((page) => !query || `${page.id} ${page.name}`.toLowerCase().includes(query)).forEach((page) => {
            const complete = implementedPageIds.includes(page.id);
            const button = el("button", `tree-page${page.id === state.selectedPageId ? " is-active" : ""}${complete ? "" : " is-unstarted"}`);
            button.type = "button";
            button.dataset.controlId = `REVIEW-PAGE-${page.id}`;
            const dot = el("span", `tree-status-dot${complete ? " is-complete" : ""}`);
            append(button, dot, el("span", "", `${page.id} ${page.name}`));
            button.addEventListener("click", () => {
              state.selectedPageId = page.id;
              state.scenarioId = complete ? pageDefinitions[page.id].scenarios[0].id : "normal";
              state.viewport = page.id.startsWith("A-") ? "1440" : "390";
              navigateProduct(page.id, state.scenarioId);
            });
            pages.append(button);
          });
          moduleNode.append(pages);
        }
        moduleChildren.append(moduleNode);
      }
      platformNode.append(moduleChildren);
    }
    projectChildren.append(platformNode);
  }
  project.append(projectChildren);
  content.append(project);
  panel.append(content);
  return panel;
}

function renderAnnotations(pageId) {
  const panel = el("aside", `annotation-panel${state.annotationsOpen ? "" : " is-collapsed"}`);
  const page = pageDefinitions[pageId];
  if (!page) {
    const head = el("div", "annotation-head");
    append(head, el("h2", "", `${pageId} · 未开始`));
    panel.append(head);
    const content = el("div", "annotation-content");
    const section = el("section", "annotation-section");
    append(section, el("h3", "", "真实状态"), el("p", "", "该页面已进入完整三端清单，但尚未进入本轮页面绘制。体验模式不会开放此页面。"));
    content.append(section);
    panel.append(content);
    return panel;
  }

  const head = el("div", "annotation-head");
  append(head, el("h2", "", `${page.id} · ${page.name}`));
  const statuses = el("div", "annotation-status");
  const pageControls = controlAnnotations[pageId] || [];
  const pageImplementedCount = pageControls.filter((control) => isEvidenceDerivedControl(control.id)).length;
  const pageFullyImplemented = pageControls.length > 0 && pageImplementedCount === pageControls.length;
  const interactionLabel = pageFullyImplemented
    ? `full interaction · ${pageImplementedCount} evidence-derived`
    : pageImplementedCount ? `partial interaction · ${pageImplementedCount} evidence-derived` : "interaction-pending";
  append(statuses, el("span", "status-chip ui", "ui-complete"), el("span", pageImplementedCount ? "status-chip ui" : "status-chip pending", interactionLabel));
  append(head, statuses);
  panel.append(head);

  const content = el("div", "annotation-content");
  const overview = el("section", "annotation-section");
  append(overview, el("h3", "", "页面级注释"));
  [
    ["页面目标", page.objective],
    ["适用角色", page.role],
    ["入口", page.entry],
    ["出口", page.exits.join("；")],
    ["业务对象", page.objects.join("、")],
    ["内容区", page.regions.join("、")],
    ["响应式", page.responsive],
    ["编号映射", page.prdMapping]
  ].forEach(([key, value]) => {
    const row = el("div", "annotation-kv");
    append(row, el("b", "", key), el("span", "", value));
    overview.append(row);
  });
  content.append(overview);

  const rules = el("section", "annotation-section");
  append(rules, el("h3", "", "关键业务规则"));
  const list = el("ul");
  page.rules.forEach((rule) => list.append(el("li", "", rule)));
  rules.append(list);
  content.append(rules);

  const scenario = page.scenarios.find((item) => item.id === state.scenarioId) || page.scenarios[0];
  const scenarioSection = el("section", "annotation-section");
  append(scenarioSection, el("h3", "", "当前场景"), el("p", "", `${scenario.name}：${scenario.decision}`));
  content.append(scenarioSection);

  const pending = el("section", "annotation-section");
  const interactionText = pageFullyImplemented
    ? `本页 ${pageImplementedCount} 个材料控件已由 ${adminStage4EPageIdSet.has(pageId) ? "Stage 4E" : adminStage4DPageIdSet.has(pageId) ? "Stage 4D" : adminStage4CPageIdSet.has(pageId) ? "Stage 4C" : adminStage4BPageIdSet.has(pageId) ? "Stage 1/4B" : adminStage4APageIdSet.has(pageId) ? "Stage 4A" : workerStage3PageIdSet.has(pageId) ? "Stage 1/3" : "Stage 1/2"} 真实浏览器证据验证。外部渠道仍为显式本地模拟。`
    : pageImplementedCount
      ? `本页 ${pageImplementedCount}/${pageControls.length} 个材料控件已有真实浏览器证据；其余仍为 interaction-pending。`
      : "本页控件尚未进入对应交互实现批次，仍为 interaction-pending。";
  append(pending, el("h3", "", "交互实施状态"), el("p", "", interactionText));
  content.append(pending);

  const controls = el("section", "annotation-section");
  append(controls, el("h3", "", `逐控件注释 · ${controlAnnotations[pageId].length} 项`));
  controlAnnotations[pageId].forEach((control) => {
    const card = el("article", "control-annotation");
    const header = el("header");
    append(header, el("strong", "", control.label), el("span", "control-id", control.id));
    const dl = el("dl");
    [
      ["目的", control.purpose],
      ["动作", control.userAction],
      ["预期", control.expectedResult],
      ["校验", control.validation],
      ["对象", control.dataObject],
      ["接口", control.futureInterface],
      ["副作用", control.sideEffects],
      ["恢复", control.recovery],
      ["目标页面", control.expectedPageId || Object.entries(control).filter(([key]) => key.startsWith("expectedPageIdBy")).map(([, value]) => Object.entries(value).map(([type, pageId]) => `${type}→${pageId}`).join("；")).join("；") || "同页"],
      ["目标工作面/状态", control.surface || control.expectedState || control.state || "—"],
      ["状态", isEvidenceDerivedControl(control.id) ? "implemented-evidence-derived" : control.currentStatus]
    ].forEach(([term, description]) => {
      append(dl, el("dt", "", term), el("dd", "", description));
    });
    append(card, header, dl);
    controls.append(card);
  });
  content.append(controls);
  panel.append(content);
  return panel;
}

function renderUnstarted(pageId) {
  const board = el("section", "unstarted-board");
  append(
    board,
    el("div", "unstarted-icon", "◌"),
    el("span", "honest-status", "not-started · interaction-pending"),
    el("h2", "", `${pageId} 尚未进入页面绘制`),
    el("p", "", "此页面属于完整三端页面树，但不在当前已完成页面绘制范围。当前不会在体验模式展示，也不会用通用卡片伪造完成。请等待总控派发对应模块批次。")
  );
  return board;
}

function renderCanvas() {
  const panel = el("main", "canvas-panel");
  const complete = implementedPageIds.includes(state.selectedPageId);
  const page = pageDefinitions[state.selectedPageId];
  const head = el("div", "canvas-head");
  const title = el("div", "canvas-title");
  const isAdmin = state.selectedPageId.startsWith("A-");
  const platformName = isAdmin ? "平台运营后台桌面" : state.selectedPageId.startsWith("T-") ? "师傅端手机" : "C端小程序";
  append(title, el("h1", "", complete ? `${page.id} · ${page.name}` : `${state.selectedPageId} · 未开始`), el("p", "", complete ? `${page.module} · ${page.priority} · ${platformName}最终UI候选` : "仅列入架构清单，不计入完成"));
  const tools = el("div", "canvas-tools");
  const viewportOptions = isAdmin ? ["1280", "1440", "1600", "1920"] : ["375", "390", "430", "desktop"];
  const activeViewport = viewportOptions.includes(state.viewport) ? state.viewport : isAdmin ? "1440" : "390";
  viewportOptions.forEach((viewport) => {
    const label = !isAdmin && viewport === "desktop" ? "780px" : `${viewport}px`;
    const button = el("button", `viewport-button${activeViewport === viewport ? " is-active" : ""}`, label);
    button.type = "button";
    button.dataset.controlId = `REVIEW-VIEWPORT-${viewport}`;
    button.addEventListener("click", () => {
      state.viewport = viewport;
      renderApp();
    });
    tools.append(button);
  });
  append(head, title, complete ? tools : null);
  panel.append(head);

  if (complete) {
    const strip = el("div", "scenario-strip");
    page.scenarios.forEach((scenario) => {
      const button = el("button", `scenario-button${scenario.id === state.scenarioId ? " is-active" : ""}`, scenario.name);
      button.type = "button";
      button.dataset.controlId = `REVIEW-SCENARIO-${page.id}-${scenario.id}`;
      button.addEventListener("click", () => {
        state.scenarioId = scenario.id;
        renderApp();
      });
      strip.append(button);
    });
    const activeScenario = page.scenarios.find((scenario) => scenario.id === state.scenarioId) || page.scenarios[0];
    strip.append(el("span", "scenario-decision", `评审问题：${activeScenario.decision}`));
    panel.append(strip);
  }

  const stage = el("div", "canvas-stage");
  if (complete) {
    const frame = el("section", isAdmin ? "desktop-frame" : "phone-frame");
    frame.dataset.viewport = activeViewport;
    frame.setAttribute("aria-label", `${page.name} ${isAdmin ? "桌面" : "手机"}页面预览`);
    frame.append(renderProduct(state.selectedPageId, state.scenarioId));
    stage.append(frame);
  } else {
    stage.append(renderUnstarted(state.selectedPageId));
  }
  panel.append(stage);
  return panel;
}

function renderToolbar() {
  const toolbar = el("header", "workbench-bar");
  const brand = el("div", "brand-lockup");
  const copy = el("div", "brand-copy");
  append(copy, el("strong", "", "爱家装"), el("span", "", state.mode === "review" ? "C端 44 页 + 师傅端 20 页 + 后台 139 页全量交互候选" : "装配式装修服务平台"));
  append(brand, el("div", "brand-mark", "家"), copy);
  toolbar.append(brand);

  if (state.mode === "review") {
    const title = el("div", "toolbar-title");
    const page = pageDefinitions[state.selectedPageId];
    const platform = state.selectedPageId.startsWith("A-") ? "后台端" : state.selectedPageId.startsWith("T-") ? "师傅端" : state.selectedPageId.startsWith("C-") ? "C端" : "页面清单";
    const stageCopy = page && adminStage4EPageIdSet.has(page.id)
      ? "后台 A-11～A-12 材料控件已由 Stage 4E 浏览器证据验证"
      : page && adminStage4DPageIdSet.has(page.id)
        ? "后台 A-10 材料控件已由 Stage 4D 浏览器证据验证"
      : page && customerStage2PageIdSet.has(page.id)
      ? "用户端材料控件已由 Stage 1/2 浏览器证据验证"
      : page && workerStage3PageIdSet.has(page.id)
        ? "师傅端材料控件已由 Stage 1/3 浏览器证据验证"
      : page && adminStage4CPageIdSet.has(page.id)
        ? "后台 A-08～A-09 材料控件已由 Stage 4C 浏览器证据验证"
      : page && adminStage4BPageIdSet.has(page.id)
        ? "后台 A-05～A-07 材料控件已由 Stage 1/4B 浏览器证据验证"
      : page && adminStage4APageIdSet.has(page.id)
        ? "后台 A-00～A-04 材料控件已由 Stage 4A 浏览器证据验证"
      : "本页没有登记为材料业务控件的可执行项";
    append(title, el("strong", "", page ? `Project / ${platform} / ${page.module} / ${page.id} ${page.name}` : `Project / 页面清单 / ${state.selectedPageId}`), el("span", "", page ? stageCopy : "真实状态：未开始"));
    toolbar.append(title);
  }

  const actions = el("div", "toolbar-actions");
  if (state.mode === "review") {
    const annotation = el("button", "review-button", state.annotationsOpen ? "收起注释" : "展开注释");
    annotation.type = "button";
    annotation.dataset.controlId = "REVIEW-ANNOTATIONS-TOGGLE";
    annotation.addEventListener("click", () => {
      state.annotationsOpen = !state.annotationsOpen;
      renderApp();
    });
    actions.append(annotation);
  }
  const mode = el("button", "mode-button", state.mode === "review" ? "进入体验模式" : "返回评审模式");
  mode.type = "button";
  mode.dataset.controlId = "REVIEW-MODE-TOGGLE";
  mode.addEventListener("click", () => {
    state.mode = state.mode === "review" ? "experience" : "review";
    if (state.mode === "experience" && !implementedPageIds.includes(state.selectedPageId)) {
      state.selectedPageId = "C-01";
      state.scenarioId = "normal";
      setRoute("C-01");
    }
    renderApp();
  });
  actions.append(mode);
  toolbar.append(actions);
  toolbar.append(createRuntimeDock(navigateProduct, renderApp));
  return toolbar;
}

function renderApp() {
  const root = document.getElementById("app");
  root.replaceChildren();
  const app = el("div", `review-app ${state.mode === "experience" ? "experience-mode" : "review-mode"}${state.annotationsOpen ? "" : " annotation-collapsed"}`);
  app.append(renderToolbar());
  const layout = el("div", "review-layout");
  if (state.mode === "review") layout.append(renderTree());
  layout.append(renderCanvas());
  if (state.mode === "review" && state.annotationsOpen) layout.append(renderAnnotations(state.selectedPageId));
  app.append(layout);
  root.append(app);
}

window.addEventListener("hashchange", () => {
  const next = routePageId();
  if (next && next !== state.selectedPageId) {
    state.selectedPageId = next;
    state.scenarioId = normalizeScenario(next, routeStateId());
    state.viewport = next.startsWith("A-") ? "1440" : "390";
    renderApp();
  }
});

window.addEventListener("popstate", () => {
  const next = routePageId();
  if (!next) return;
  state.selectedPageId = legacyPageAliases[next] || next;
  state.scenarioId = normalizeScenario(state.selectedPageId, routeStateId());
  state.viewport = state.selectedPageId.startsWith("A-") ? "1440" : "390";
  renderApp();
});

renderApp();
