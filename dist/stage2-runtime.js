import { stage1ImplementedControlIdSet } from "./stage1-evidence.js";
import { stage1Store } from "./stage1-store.js";
import { stage2Store } from "./stage2-store.js";

const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
const money = (cents) => `¥${(Number(cents || 0) / 100).toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function element(tag, className, html = "") {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.innerHTML = html;
  return node;
}

function customerPage(pageId) { return pageId === "C-LOGIN-01" || /^C-/.test(pageId); }
function normalizeControl(control) {
  if (control.expectedResult && typeof control.expectedResult === "object") return control;
  const resolver = Object.fromEntries(Object.entries(control).filter(([key]) => key.startsWith("expectedPageIdBy") || key === "defaultPageId"));
  return {
    ...control,
    expectedResult: {
      documentedResult: control.expectedResult,
      targetKind: control.expectedPageId ? "page" : Object.keys(resolver).length ? "page-resolver" : control.surface ? "surface" : "state",
      expectedPageId: control.expectedPageId || null,
      expectedRoute: control.expectedRoute || (control.expectedPageId ? `/#/page/${control.expectedPageId}` : null),
      expectedState: control.expectedState || control.state || null,
      surface: control.surface || null,
      resolver
    }
  };
}
function moduleFor(pageId) {
  if (pageId === "C-LOGIN-01") return "auth";
  const n = Number((pageId.match(/^C-(\d+)/) || [])[1]);
  if (n <= 5) return "discovery";
  if (n <= 10) return "transaction";
  if (n <= 14) return "service";
  if (n <= 17) return "order";
  if (n <= 19) return "after-sale";
  if (n === 20) return "promotion";
  return "profile";
}

const moduleFacts = {
  auth: ["按使用时机申请微信、手机号、定位与相册权限", "拒绝授权后允许游客浏览并保留重试入口"],
  discovery: ["成都锦江区 · 整装 / 局改 / 散件", "卡片、筛选和收藏均写入当前用户上下文"],
  transaction: ["SelectionItem 与 MeasurementTask 一一独立", "平台量房 ¥99.00；自测尺寸错误由用户承担"],
  service: ["1km 内仅公开名称、评分与模糊距离", "用户提交需求，由平台派单；不得直接雇佣"],
  order: ["MainOrder 聚合、MerchantSubOrder 分商家履约", "安装费平台统一定价，禁止师傅线下加价"],
  "after-sale": ["商品质量平台负责；平台量房错误平台负责", "安装质量师傅负责；用户自测错误由用户承担"],
  promotion: ["首次有效绑定 90 天；仅一级、二级", "佣金、提现与追偿使用可配置演示规则"],
  profile: ["地址修改不静默改写历史订单快照", "房屋档案不形成全局测量锁"]
};

function resolveTarget(control) {
  const expected = control.expectedResult || {};
  if (expected.expectedPageId) return expected.expectedPageId;
  const resolver = expected.resolver || {};
  if (resolver.defaultPageId) return resolver.defaultPageId;
  for (const value of Object.values(resolver)) {
    if (value && typeof value === "object") return Object.values(value)[0] || null;
  }
  return null;
}

function contextualEntity(pageId) {
  const s1 = stage1Store.get();
  if (/^C-0[67]/.test(pageId)) return s1.purchaseSession.activeSelectionItemId || "SI-CD-DRAFT";
  if (/^C-08/.test(pageId)) return Object.keys(s1.measurementOrders)[0] || "MO-MEASURE-CD-0001";
  if (/^C-09/.test(pageId)) return "QV-0002";
  if (/^C-10|^C-1[567]/.test(pageId)) return Object.keys(s1.mainOrders)[0] || "MAIN-CD-260802-01";
  if (/^C-11|^C-12/.test(pageId)) return Object.keys(s1.serviceRequests)[0] || "SR-CD-260802-017";
  if (/^C-13|^C-14/.test(pageId)) return "CONV-CD-001";
  if (/^C-18|^C-19/.test(pageId)) return "AS-CD-260802-01";
  if (/^C-20/.test(pageId)) return "PROM-CD-10086";
  if (/^C-21/.test(pageId)) return "USR-CD-028861";
  return "CUSTOMER-CD-028861";
}

function resultPanel(page, control, message, entityId = contextualEntity(control.pageId)) {
  page.querySelector(".stage2-action-result")?.remove();
  const panel = element("section", "stage2-action-result", `
    <div><span>已产生真实页面结果</span><b>${esc(control.label)}</b></div>
    <p>${esc(message)}</p>
    <small data-entity-id="${esc(entityId)}">${esc(entityId)} · 已持久化 · 可刷新恢复</small>
  `);
  const target = page.querySelector(".stage1-live-panel") || page.querySelector(".aui-workspace") || page.querySelector(".product-scroll") || page.querySelector("[class*='scroll']") || page;
  target.prepend(panel);
  return panel;
}

function surfaceFields(pageId, control) {
  const label = control.label;
  if (pageId === "C-LOGIN-01") return `<label><input type="checkbox" data-stage2-field="agreement" checked> 我已阅读并同意服务协议与隐私政策</label><label>手机号<input data-stage2-field="phone" value="13888662621" inputmode="tel"></label>`;
  if (pageId === "C-02") return `<label>关键词<input data-stage2-field="keyword" value="${esc(stage2Store.get().search.keyword)}"></label><label>预算<select data-stage2-field="budget"><option>3—5万元</option><option>5—10万元</option><option>10万元以上</option></select></label>`;
  if (/^C-07/.test(pageId)) return `<label>房间名称<input data-stage2-field="room" value="客厅"></label><label>墙长（米）<input data-stage2-field="length" type="number" min="0.01" max="30" value="3.60"></label><label>墙高（米）<input data-stage2-field="height" type="number" min="0.01" max="10" value="2.70"></label><label>门窗扣减（㎡）<input data-stage2-field="deduction" type="number" min="0" value="1.80"></label>`;
  if (/^C-08/.test(pageId)) return `<label>服务地址<select data-stage2-field="address"><option>锦江逸家 2 栋 1602</option></select></label><label>预约时段<select data-stage2-field="slot"><option>8月4日 09:00—11:00</option><option>8月4日 14:00—16:00</option></select></label>`;
  if (/^C-09|^C-10|^C-16|^C-17/.test(pageId)) return `<div class="stage2-money-grid"><span>商品与定制<b>${money(5580000)}</b></span><span>配送<b>${money(180000)}</b></span><span>平台统一安装费<b>${money(720000)}</b></span><span>量房抵扣<b>-${money(9900)}</b></span></div><label><input type="checkbox" data-stage2-field="confirm" checked> 我确认金额、责任与平台协议</label>`;
  if (/^C-11/.test(pageId)) return `<label>服务类别<select data-stage2-field="service"><option>橱柜安装</option><option>紧急维修</option></select></label><label>需求描述<textarea data-stage2-field="description">模块橱柜到货后安装，需避让燃气管。</textarea></label>`;
  if (pageId === "C-14") return `<label>消息内容<textarea data-stage2-field="message">明天下午两点可以上门，微信号 cd-home-2026。</textarea></label><p>允许发送电话或微信号；付款、增项与加价必须在平台内完成。</p>`;
  if (/^C-18|^C-19/.test(pageId)) return `<label>问题类型<select data-stage2-field="issue"><option value="product-quality">商品质量</option><option value="platform-measurement">平台量房尺寸</option><option value="user-self-measurement">用户自测尺寸</option><option value="installation-quality">安装质量</option></select></label><label>证据说明<textarea data-stage2-field="evidence">柜门闭合后右上角存在 4mm 高低差，已上传现场照片。</textarea></label>`;
  if (pageId === "C-20-05") return `<label>提现金额（元）<input data-stage2-field="withdrawal" type="number" min="100" value="100"></label><label>收款账户<select data-stage2-field="account"><option>微信零钱 · 顾**</option><option>银行卡 · 尾号 6621</option></select></label>`;
  if (pageId === "C-21-01") return `<label>昵称<input data-stage2-field="nickname" value="${esc(stage2Store.get().profile.nickname)}" maxlength="20"></label><label>签名<textarea data-stage2-field="signature" maxlength="60">${esc(stage2Store.get().profile.signature)}</textarea></label>`;
  if (pageId === "C-21-02") return `<label>联系人<input data-stage2-field="contact" value="顾女士"></label><label>详细地址<textarea data-stage2-field="address">成都市锦江区锦江逸家 2 栋 1602</textarea></label>`;
  if (pageId === "C-21-03") return `<label>房屋名称<input data-stage2-field="house" value="锦江逸家"></label><label>建筑面积（㎡）<input data-stage2-field="area" type="number" value="89"></label><label>户型<input data-stage2-field="layout" value="三室两厅一卫"></label>`;
  return "";
}

function openSurface(page, control, onConfirm) {
  page.querySelector(".stage2-overlay")?.remove();
  const mod = moduleFor(control.pageId);
  const facts = moduleFacts[mod];
  const entityId = contextualEntity(control.pageId);
  const overlay = element("div", "stage2-overlay", `
    <section class="stage2-surface" role="dialog" aria-modal="true" data-drawer="${esc(control.expectedResult?.surface || "stage2-context")}" data-entity-id="${esc(entityId)}">
      <header><div><small>${esc(control.pageId)} · ${esc(entityId)}</small><h3>操作：${esc(control.label)}</h3></div><button type="button" data-stage2-close aria-label="关闭">×</button></header>
      <div class="stage2-surface-body">
        <p class="stage2-contract-result">${esc(control.expectedResult?.documentedResult || "执行当前业务动作并持久化结果。")}</p>
        <div class="stage2-facts"><span>${esc(facts[0])}</span><span>${esc(facts[1])}</span></div>
        <div class="stage2-fields">${surfaceFields(control.pageId, control)}</div>
        <p class="stage2-validation" data-stage2-validation hidden></p>
      </div>
      <footer><button type="button" data-stage2-close>取消</button><button type="button" class="primary" data-stage2-confirm>确认并产生页面结果</button></footer>
    </section>
  `);
  const close = () => overlay.remove();
  overlay.addEventListener("click", (event) => { if (event.target === overlay || event.target.closest("[data-stage2-close]")) close(); });
  overlay.querySelector("[data-stage2-confirm]").addEventListener("click", () => {
    const validation = overlay.querySelector("[data-stage2-validation]");
    const required = [...overlay.querySelectorAll("[data-stage2-field]")];
    const invalid = required.find((field) => field.type !== "checkbox" && !String(field.value || "").trim());
    const dimension = required.find((field) => ["length", "height", "area"].includes(field.dataset.stage2Field) && !(Number(field.value) > 0));
    const agreement = overlay.querySelector('[data-stage2-field="agreement"]');
    if (invalid || dimension || (agreement && !agreement.checked)) {
      validation.hidden = false;
      validation.textContent = agreement && !agreement.checked ? "请先同意服务协议与隐私政策" : dimension ? "尺寸或面积必须大于 0，非法值不会推进" : "请完整填写必填信息，草稿已保留";
      return;
    }
    const values = Object.fromEntries(required.map((field) => [field.dataset.stage2Field, field.type === "checkbox" ? field.checked : field.value]));
    onConfirm?.(values, overlay);
    close();
  });
  page.append(overlay);
  overlay.querySelector("input,textarea,select,button")?.focus();
  return overlay;
}

function setState(page, control) {
  const stateId = control.expectedResult?.expectedState || `state-${control.id.toLowerCase()}`;
  stage2Store.setPageState(control.pageId, stateId, control.id, `${control.label} 已切换页面状态`);
  page.dataset.stateId = stateId;
  page.dataset.scenario = stateId;
  resultPanel(page, control, `${control.label} 已产生状态 ${stateId}`);
}

function confirmSurfaceAction(page, control, values) {
  const label = control.label;
  let result;
  if (control.pageId === "C-LOGIN-01" && /登录|授权/.test(label)) {
    result = stage2Store.mutate(control.id, "登录身份与授权记录已持久化", (draft) => { draft.auth.status = "signed-in"; draft.auth.agreementsAccepted = Boolean(values.agreement); return { entityId: draft.auth.userId }; }, { idempotencyKey: "customer-login", duplicateMessage: "已登录，重复授权未创建新会话" });
  } else if (control.pageId === "C-14" && /发送|消息|电话|微信|图片|视频|附件/.test(label)) {
    result = stage2Store.sendMessage(control.id, values.message || "图片附件：现场尺寸.jpg", values.message ? "text" : "attachment");
  } else if (control.pageId === "C-02") {
    result = stage2Store.mutate(control.id, "搜索条件已应用，结果集与已选条件同步更新", (draft) => { draft.search.keyword = values.keyword || draft.search.keyword; draft.search.filters.budget = values.budget; draft.search.resultCount = values.budget === "10万元以上" ? 6 : 18; return { entityId: "SEARCH-CD-001", resultCount: draft.search.resultCount }; });
  } else if (control.pageId === "C-16-02" && /申请退款/.test(label)) {
    result = stage2Store.submitRefund(control.id, "before-shipment");
  } else if (/^C-18|^C-19/.test(control.pageId) && /问题|售后|证据|整改/.test(label)) {
    result = stage2Store.setDraft(`after-sale:${control.id}`, values, control.id);
  } else if (control.pageId === "C-20-05" && /提现/.test(label)) {
    result = stage2Store.requestWithdrawal(control.id, Math.round(Number(values.withdrawal || 0) * 100));
  } else if (control.pageId === "C-20-02" && /生成|复制|分享|二维码|海报/.test(label)) {
    result = stage2Store.mutate(control.id, "推广素材已生成；归因使用首次有效绑定 90 天版本", (draft) => { const entityId = `PM-CD-${String(draft.promotion.materials.length + 1).padStart(3, "0")}`; draft.promotion.materials.push({ id: entityId, status: "ready", bindingDays: 90 }); return { entityId }; }, { idempotencyKey: `material:${label}`, duplicateMessage: "相同素材已存在，未重复生成" });
  } else if (control.pageId === "C-21-01" && /保存|昵称|签名|头像/.test(label)) {
    result = stage2Store.mutate(control.id, "个人资料已保存并可刷新恢复", (draft) => { if (values.nickname) draft.profile.nickname = values.nickname; if (values.signature) draft.profile.signature = values.signature; return { entityId: "USR-CD-028861" }; });
  } else if (control.pageId === "C-21-02" && /删除/.test(label)) {
    result = stage2Store.mutate(control.id, "地址已删除；历史订单地址快照保持不变", (draft) => { const index = draft.addresses.findIndex((address) => !address.isDefault); const removed = index >= 0 ? draft.addresses.splice(index, 1)[0] : null; return { entityId: removed?.id || "ADDR-NONE", removed: Boolean(removed) }; });
  } else if (control.pageId === "C-21-02" && /默认/.test(label)) {
    result = stage2Store.mutate(control.id, "默认地址已更新；未完成业务仍使用各自快照", (draft) => { draft.addresses.forEach((address, index) => { address.isDefault = index === Math.min(1, draft.addresses.length - 1); }); return { entityId: draft.addresses.find((address) => address.isDefault)?.id }; });
  } else if (control.pageId === "C-21-02" && /新增|保存地址/.test(label)) {
    result = stage2Store.mutate(control.id, "地址资产已更新；历史订单地址快照保持不变", (draft) => { const id = `ADDR-CD-${String(draft.addresses.length + 1).padStart(3, "0")}`; draft.addresses.push({ id, label: "新地址", contact: values.contact, detail: values.address, isDefault: false, serviceable: true }); return { entityId: id }; }, { idempotencyKey: `address:${values.address}`, duplicateMessage: "相同地址已存在，未重复新增" });
  } else if (control.pageId === "C-21-03" && /归档|恢复/.test(label)) {
    result = stage2Store.mutate(control.id, "房屋归档状态已更新；历史订单和测量快照继续保留", (draft) => { draft.houses[0].archived = !draft.houses[0].archived; return { entityId: draft.houses[0].id, archived: draft.houses[0].archived }; });
  } else if (control.pageId === "C-21-03" && /新增|保存房屋档案/.test(label)) {
    result = stage2Store.mutate(control.id, "房屋档案已更新；不会锁死新的 SelectionItem 测量任务", (draft) => { const id = `HOUSE-CD-${String(draft.houses.length + 1).padStart(3, "0")}`; draft.houses.push({ id, name: values.house, area: Number(values.area), layout: values.layout, archived: false, measurementTaskIds: [] }); return { entityId: id }; }, { idempotencyKey: `house:${values.house}:${values.area}`, duplicateMessage: "相同房屋档案已存在，未重复新增" });
  } else if (control.pageId === "C-21-04" && /清理缓存/.test(label)) {
    result = stage2Store.mutate(control.id, "缓存已清理，登录身份和业务数据未删除", (draft) => { draft.settings.cacheMb = 0; return { entityId: "CACHE-CUSTOMER", cacheMb: 0 }; });
  } else if (control.pageId === "C-21-04" && /退出登录/.test(label)) {
    result = stage2Store.mutate(control.id, "已退出当前设备，收藏与订单数据仍保存在账号下", (draft) => { draft.auth.status = "signed-out"; return { entityId: draft.auth.userId }; });
  } else {
    result = stage2Store.record(control.id, `${control.label} 已在当前业务对象上完成并持久化`, { values, entityId: contextualEntity(control.pageId) });
  }
  resultPanel(page, control, result.message, result.detail?.entityId || contextualEntity(control.pageId));
}

function activate(page, control, handler) {
  const node = page.querySelector(`[data-control-id="${CSS.escape(control.id)}"]`);
  if (!node) return false;
  node.dataset.interactionStatus = "implemented";
  node.removeAttribute("aria-disabled");
  node.removeAttribute("disabled");
  node.classList.add("stage2-live-control");
  if (!/^(BUTTON|INPUT|SELECT|TEXTAREA|A)$/.test(node.tagName)) { node.tabIndex = 0; node.setAttribute("role", "button"); }
  node.__stage2Activated = true;
  node.__stage2Handler = handler;
  return true;
}

function decorateBottomNavigation(page, control, navigate) {
  const node = page.querySelector(`[data-control-id="${CSS.escape(control.id)}"]`);
  if (!node || node.querySelector("[data-stage2-nav-target]")) return;
  const bar = element("div", "stage2-nav-choices", `
    <button type="button" data-stage2-nav-target="C-01">主页</button>
    <button type="button" data-stage2-nav-target="C-11-01">找工帮</button>
    <button type="button" data-stage2-nav-target="C-13">消息</button>
    <button type="button" data-stage2-nav-target="C-15">我的</button>
  `);
  bar.addEventListener("click", (event) => {
    const target = event.target.closest("[data-stage2-nav-target]");
    if (!target) return;
    event.preventDefault(); event.stopPropagation();
    stage2Store.record(control.id, `一级导航进入 ${target.textContent.trim()}`, { targetPageId: target.dataset.stage2NavTarget });
    navigate(target.dataset.stage2NavTarget, "normal");
  });
  node.append(bar);
}

function specialMutation(page, control) {
  const { pageId, label, id } = control;
  if (control.expectedResult?.surface) return false;
  if (["C-01", "C-03", "C-04"].includes(pageId) && /收藏/.test(label) && !/收藏夹|收藏页/.test(label)) {
    const kind = pageId === "C-03" ? "case" : "product";
    const result = stage2Store.toggleFavorite(kind, kind === "case" ? "CASE-CD-0089" : "SKU-KT-L-NA-20", id);
    resultPanel(page, control, result.message, result.detail?.entityId);
    return true;
  }
  if (pageId === "C-13" && /全部已读/.test(label)) {
    const result = stage2Store.markConversationRead(id); resultPanel(page, control, result.message, "UNREAD-COUNTER"); return true;
  }
  if ((/^C-16/.test(pageId) || pageId === "C-17") && /申请退款|发货后联系客服处理退款/.test(label)) {
    const late = /客服|待发货后|售后/.test(label);
    const result = stage2Store.submitRefund(id, late ? "after-shipment" : "before-shipment"); resultPanel(page, control, result.message, result.detail?.entityId || "REFUND-POLICY"); return true;
  }
  if (pageId === "C-18" && /推进|30天|自动确认/.test(label)) {
    stage1Store.advanceDays(30); const result = stage2Store.record(id, "模拟时间推进 30 天；无争议时自动确认，争议中保持阻断", { entityId: "AUTO-COMPLETE-CLOCK" }); resultPanel(page, control, result.message, "AUTO-COMPLETE-CLOCK"); return true;
  }
  if (pageId === "C-19-01" && /提交售后申请/.test(label)) {
    const result = stage2Store.submitAfterSale(id, stage2Store.get().ui.drafts["after-sale:C-19-01-CTL-03"]?.issue || "product-quality");
    resultPanel(page, control, result.message, result.detail?.entityId || "AS-CD-260802-01");
    return true;
  }
  return false;
}

export function enhanceStage2CustomerPage(page, pageId, scenarioId, api, controls = []) {
  if (!customerPage(pageId)) return page;
  page.dataset.runtimeStage = "interaction-stage-2-customer";
  page.dataset.runtimeStatus = "candidate-awaiting-browser-evidence";
  const navigate = api.navigate;
  if (!page.__stage2Delegated) {
    page.__stage2Delegated = true;
    page.addEventListener("click", (event) => {
      if (event.target.closest?.("[data-stage2-nav-target]")) return;
      const node = event.target.closest?.("[data-control-id]");
      if (!node?.__stage2Handler) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      node.__stage2Handler(event, node);
    }, true);
    page.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      const node = event.target.closest?.("[data-control-id]");
      if (!node?.__stage2Handler) return;
      event.preventDefault(); event.stopImmediatePropagation(); node.__stage2Handler(event, node);
    }, true);
  }
  let bound = 0;
  for (const rawControl of controls) {
    const control = normalizeControl(rawControl);
    // Browser page annotations are the canonical material-control records; controlType
    // is added later by manifest assembly and is intentionally absent here.
    if (stage1ImplementedControlIdSet.has(control.id)) continue;
    const ok = activate(page, control, () => {
      if (specialMutation(page, control)) {
        const mutationTarget = resolveTarget(control);
        if (mutationTarget && mutationTarget !== pageId) navigate(mutationTarget, control.expectedResult?.expectedState || null);
        return;
      }
      const expected = control.expectedResult || {};
      if (expected.surface) {
        stage2Store.record(control.id, `${control.label} 操作面已打开`, { entityId: contextualEntity(pageId), surface: expected.surface });
        openSurface(page, control, (values) => confirmSurfaceAction(page, control, values));
        return;
      }
      if (expected.targetKind === "state" || (expected.expectedState && expected.expectedPageId === pageId)) { setState(page, control); return; }
      const target = resolveTarget(control);
      if (target && target !== pageId) {
        stage2Store.record(control.id, `${control.label} 已进入 ${target}`, { targetPageId: target, entityId: contextualEntity(pageId) });
        navigate(target, expected.expectedState || null);
        return;
      }
      const result = stage2Store.record(control.id, `${control.label} 已在当前对象上产生可见结果`, { entityId: contextualEntity(pageId) });
      resultPanel(page, control, result.message);
    });
    if (ok) bound += 1;
    if (/主页\s*\/\s*找工帮\s*\/\s*消息\s*\/\s*我的|底部导航|一级入口/.test(control.label)) decorateBottomNavigation(page, control, navigate);
  }
  page.dataset.stage2BoundControls = String(bound);
  return page;
}

export function resetStage2Customer() { return stage2Store.reset(); }
