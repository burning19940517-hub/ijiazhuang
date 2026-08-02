import { stage1Store } from "./stage1-store.js";

const STORAGE_KEY = "aijiazhuang:interaction-stage2:customer:v1";
const SEED_ID = "SEED-STAGE2-CUSTOMER-001";
const clone = (value) => JSON.parse(JSON.stringify(value));

function seedState() {
  return {
    schemaVersion: 1,
    seedId: SEED_ID,
    revision: 0,
    clock: "2026-08-02T10:00:00+08:00",
    auth: { status: "signed-in", userId: "USR-CD-028861", wechatAuthorized: true, phoneBound: true, locationPermission: "allowed", agreementsAccepted: true },
    location: { city: "成都", district: "锦江区", serviceable: true },
    search: { keyword: "原木厨房", history: ["原木厨房", "卫生间局改", "墙板散件"], filters: {}, sort: "综合排序", page: 1, resultCount: 18 },
    ui: { pageStates: {}, drafts: {}, actionResults: {}, locks: {}, lastControlId: null, lastMessage: "Stage 2 用户数据已重置" },
    favorites: { cases: ["CASE-CD-0089"], products: ["SKU-WALL-2208"] },
    recent: ["CASE-CD-0089", "SKU-KT-L-NA-20", "SKU-WALL-2208"],
    conversations: {
      "CONV-CD-001": { id: "CONV-CD-001", role: "worker", unread: 2, pinned: false, muted: false, closed: false, draft: "", messages: [] },
      "CONV-CD-002": { id: "CONV-CD-002", role: "merchant", unread: 0, pinned: true, muted: false, closed: false, draft: "", messages: [] },
      "CONV-CD-003": { id: "CONV-CD-003", role: "support", unread: 1, pinned: false, muted: false, closed: false, draft: "", messages: [] }
    },
    serviceRequest: { id: "SR-CD-260802-017", status: "draft", draftSaved: true, dispatchAttempt: 1, matchedWorkerId: null },
    packages: { "PKG-CD-260802-09": { id: "PKG-CD-260802-09", status: "in-transit", exception: null, signedEvidence: null } },
    refunds: {},
    afterSales: {},
    promotion: {
      profileId: "PROM-CD-10086", agreementAccepted: true, bindingDays: 90,
      wallet: { availableCents: 128680, frozenCents: 36540, clawbackCents: 0 },
      team: { level1: 8, level2: 19 }, materials: [], withdrawals: []
    },
    profile: { avatar: "顾女士", nickname: "顾念安", signature: "把家装成喜欢的样子", city: "成都", phone: "138****6621" },
    addresses: [
      { id: "ADDR-CD-001", label: "家", contact: "顾女士", phone: "138****6621", detail: "成都市锦江区合江亭街道锦江逸家 2 栋 1602", isDefault: true, serviceable: true },
      { id: "ADDR-CD-002", label: "父母家", contact: "顾女士", phone: "138****6621", detail: "成都市武侯区桐梓林路 88 号", isDefault: false, serviceable: true }
    ],
    houses: [
      { id: "HOUSE-CD-001", name: "锦江逸家", addressId: "ADDR-CD-001", area: 89, layout: "三室两厅一卫", archived: false, measurementTaskIds: ["MT-SELF-0001"] }
    ],
    settings: { notifications: true, privacyMode: "standard", cacheMb: 36.8, biometric: false },
    idempotency: {},
    audit: []
  };
}

function mergeSeed(parsed) {
  const base = seedState();
  if (!parsed || parsed.seedId !== SEED_ID) return base;
  return {
    ...base, ...parsed,
    auth: { ...base.auth, ...parsed.auth },
    location: { ...base.location, ...parsed.location },
    search: { ...base.search, ...parsed.search, filters: { ...base.search.filters, ...(parsed.search?.filters || {}) } },
    ui: { ...base.ui, ...parsed.ui, pageStates: { ...base.ui.pageStates, ...(parsed.ui?.pageStates || {}) }, drafts: { ...base.ui.drafts, ...(parsed.ui?.drafts || {}) }, actionResults: { ...base.ui.actionResults, ...(parsed.ui?.actionResults || {}) }, locks: { ...base.ui.locks, ...(parsed.ui?.locks || {}) } },
    favorites: { ...base.favorites, ...parsed.favorites },
    conversations: { ...base.conversations, ...parsed.conversations },
    promotion: { ...base.promotion, ...parsed.promotion, wallet: { ...base.promotion.wallet, ...(parsed.promotion?.wallet || {}) }, team: { ...base.promotion.team, ...(parsed.promotion?.team || {}) } },
    profile: { ...base.profile, ...parsed.profile },
    settings: { ...base.settings, ...parsed.settings }
  };
}

function load() {
  try { return mergeSeed(JSON.parse(localStorage.getItem(STORAGE_KEY))); }
  catch { return seedState(); }
}

let state = load();
const listeners = new Set();
function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  listeners.forEach((listener) => listener(clone(state)));
}

function record(controlId, message, detail = {}) {
  state.revision += 1;
  state.ui.lastControlId = controlId;
  state.ui.lastMessage = message;
  state.ui.actionResults[controlId] = { controlId, message, detail, at: state.clock, revision: state.revision };
  state.audit.unshift({ id: `C-AUD-${String(state.audit.length + 1).padStart(5, "0")}`, controlId, message, at: state.clock });
  persist();
  return clone(state.ui.actionResults[controlId]);
}

function mutate(controlId, message, mutator, options = {}) {
  if (options.idempotencyKey && state.idempotency[options.idempotencyKey]) {
    return record(controlId, options.duplicateMessage || "重复提交已拦截，未产生重复业务对象", { duplicate: true, entityId: state.idempotency[options.idempotencyKey] });
  }
  const result = mutator(state) || {};
  if (options.idempotencyKey) state.idempotency[options.idempotencyKey] = result.entityId || controlId;
  return record(controlId, message, result);
}

export const stage2Store = {
  seedId: SEED_ID,
  get: () => clone(state),
  subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
  reset() { state = seedState(); persist(); stage1Store.reset(); return clone(state); },
  record,
  mutate,
  setPageState(pageId, stateId, controlId, message) {
    state.ui.pageStates[pageId] = stateId;
    return record(controlId, message || `页面状态已切换为 ${stateId}`, { pageId, stateId });
  },
  setDraft(key, value, controlId = key) {
    state.ui.drafts[key] = value;
    return record(controlId, "草稿已持久保存，刷新后仍可恢复", { key });
  },
  toggleFavorite(kind, id, controlId) {
    return mutate(controlId, "收藏状态已同步到收藏页", (draft) => {
      const bucket = kind === "case" ? draft.favorites.cases : draft.favorites.products;
      const index = bucket.indexOf(id);
      if (index >= 0) bucket.splice(index, 1); else bucket.push(id);
      return { entityId: id, favorite: index < 0 };
    });
  },
  markConversationRead(controlId) {
    return mutate(controlId, "全部会话已读，未读计数归零", (draft) => {
      Object.values(draft.conversations).forEach((conversation) => { conversation.unread = 0; });
      return { entityId: "UNREAD-COUNTER", unread: 0 };
    });
  },
  sendMessage(controlId, text, kind = "text") {
    return mutate(controlId, "消息已加入当前会话并生成幂等发送记录", (draft) => {
      const conversation = draft.conversations["CONV-CD-001"];
      const id = `MSG-CD-${String(conversation.messages.length + 1).padStart(4, "0")}`;
      conversation.messages.push({ id, kind, text, status: "sent", at: draft.clock });
      conversation.draft = "";
      return { entityId: id, kind, text };
    }, { idempotencyKey: `message:${controlId}:${text}`, duplicateMessage: "重复发送已拦截，原消息保持可见" });
  },
  submitRefund(controlId, orderStage = "before-shipment") {
    if (orderStage !== "before-shipment") return record(controlId, "待发货及以后用户端不提供直接退款，已转平台客服后台处理", { blocked: true, target: "C-14" });
    return mutate(controlId, "退款申请已提交平台审核，不承诺自动到账", (draft) => {
      const id = "REF-CD-260802-01";
      draft.refunds[id] = { id, status: "pending-platform-review", amountCents: 1860000, refundableCents: 1736000, nonRefundableCents: 124000 };
      return { entityId: id, status: draft.refunds[id].status };
    }, { idempotencyKey: "refund:MO-CD-260802-01", duplicateMessage: "退款申请已存在，未重复创建" });
  },
  submitAfterSale(controlId, issueType = "product-quality") {
    return mutate(controlId, "售后申请已创建并进入平台责任初判", (draft) => {
      const id = "AS-CD-260802-01";
      draft.afterSales[id] = { id, issueType, status: "pending-review", responsibility: issueType === "installation-quality" ? "worker" : issueType === "user-self-measurement" ? "customer" : "platform" };
      return { entityId: id, ...draft.afterSales[id] };
    }, { idempotencyKey: `after-sale:${issueType}:MO-CD-260802-01`, duplicateMessage: "同一问题售后单已存在，未重复提交" });
  },
  requestWithdrawal(controlId, amountCents = 10000) {
    if (amountCents < 10000) return record(controlId, "提现金额低于演示门槛 ¥100.00，余额未变化", { blocked: true, minimumCents: 10000 });
    if (amountCents > state.promotion.wallet.availableCents) return record(controlId, "可提现余额不足，申请未创建", { blocked: true });
    return mutate(controlId, "提现申请已进入平台审核，真实打款未执行", (draft) => {
      const id = `WD-CD-${String(draft.promotion.withdrawals.length + 1).padStart(4, "0")}`;
      draft.promotion.wallet.availableCents -= amountCents;
      draft.promotion.wallet.frozenCents += amountCents;
      draft.promotion.withdrawals.push({ id, amountCents, status: "pending-review", estimatedArrival: "1—7个工作日" });
      return { entityId: id, amountCents, status: "pending-review" };
    }, { idempotencyKey: `withdrawal:${amountCents}:2026-08-02`, duplicateMessage: "重复提现已拦截，资金未重复冻结" });
  }
};

globalThis.__AIJIAZHUANG_STAGE2_STORE__ = stage2Store;
