const STORAGE_KEY = "aijiazhuang:interaction-stage1:v1";
const SEED_ID = "SEED-STAGE1-001";

const clone = (value) => JSON.parse(JSON.stringify(value));

function seedState() {
  return {
    schemaVersion: 1,
    seedId: SEED_ID,
    revision: 0,
    actor: "customer",
    clock: "2026-08-02T10:00:00+08:00",
    counters: { selection: 0, room: 0, wall: 0, evidence: 0, audit: 0, notification: 0 },
    ui: { lastMessage: "Stage 1 数据已重置", lastMutation: SEED_ID, locks: {}, draft: {} },
    favorites: [],
    productChoice: { skuId: "SKU-KT-L-NA-20", finish: "奶咖哑光", countertop: "20mm 石英石", quantity: 1 },
    purchaseSession: { id: "PS-STAGE1-001", activeSelectionItemId: null, selectionItemIds: [] },
    selectionItems: [],
    measurementTasks: {},
    measurementOrders: {},
    measurementReports: {},
    solutions: {
      "PROP-0001": { id: "PROP-0001", selectionItemId: null, snapshotId: null, status: "draft", acceptedAt: null }
    },
    quotes: {
      "QV-0002": {
        id: "QV-0002",
        status: "draft",
        totalCents: 6380000,
        merchandiseCents: 5580000,
        deliveryCents: 180000,
        installationCents: 720000,
        measurementCreditCents: -9900,
        merchantIds: ["MER-CD-001", "MER-CD-009"],
        confirmedAt: null
      }
    },
    mainOrders: {},
    stagePayments: {},
    paymentAttempts: {},
    serviceRequests: {},
    installationDemands: {},
    dispatchTasks: {},
    workOrders: {},
    additionalRequests: {},
    acceptances: {},
    remediationRounds: {},
    notifications: [],
    auditLog: [],
    idempotency: {}
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    return parsed?.seedId === SEED_ID ? parsed : seedState();
  } catch {
    return seedState();
  }
}

let state = loadState();
const listeners = new Set();

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  listeners.forEach((listener) => listener(clone(state)));
}

function nextId(kind, prefix, width = 4) {
  state.counters[kind] = (state.counters[kind] || 0) + 1;
  return `${prefix}-${String(state.counters[kind]).padStart(width, "0")}`;
}

function addAudit(action, entityId, detail, actor = state.actor) {
  const id = nextId("audit", "AUD", 5);
  state.auditLog.unshift({ id, action, entityId, detail, actor, at: state.clock });
  return id;
}

function addNotification(role, entityId, text) {
  const id = nextId("notification", "NOTIFY", 5);
  state.notifications.unshift({ id, role, entityId, text, at: state.clock, read: false });
  return id;
}

function mutate(action, entityId, mutator, options = {}) {
  const key = options.idempotencyKey;
  if (key && state.idempotency[key]) {
    state.ui.lastMessage = options.duplicateMessage || "重复提交已拦截，未创建新对象";
    state.ui.lastMutation = state.idempotency[key].entityId || entityId;
    persist();
    return { duplicate: true, result: clone(state.idempotency[key]) };
  }
  const result = mutator(state) || {};
  state.revision += 1;
  state.ui.lastMessage = options.message || result.message || action;
  state.ui.lastMutation = result.entityId || entityId || action;
  const auditId = addAudit(action, result.entityId || entityId || "runtime", result.detail || options.detail || state.ui.lastMessage, options.actor);
  if (options.notify) options.notify.forEach((item) => addNotification(item.role, item.entityId || entityId, item.text));
  if (key) state.idempotency[key] = { entityId: result.entityId || entityId, auditId, at: state.clock };
  persist();
  return { duplicate: false, result: clone(result), auditId };
}

export const stage1Store = {
  seedId: SEED_ID,
  get() { return clone(state); },
  subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
  reset() { state = seedState(); persist(); return clone(state); },
  setActor(actor) { state.actor = actor; state.ui.lastMessage = `已切换为${actor === "customer" ? "用户" : actor === "worker" ? "师傅" : "公司运营"}身份`; state.ui.lastMutation = actor; persist(); },
  setDraft(key, value) { state.ui.draft[key] = value; state.ui.lastMessage = "草稿已保存"; state.ui.lastMutation = key; persist(); },
  setMessage(message, mutation = "runtime") { state.ui.lastMessage = message; state.ui.lastMutation = mutation; persist(); },
  mutate,
  nextSelectionId() { return nextId("selection", "SI"); },
  nextRoomId() { return nextId("room", "ROOM"); },
  nextWallId() { return nextId("wall", "WALL"); },
  nextEvidenceId() { return nextId("evidence", "EVID"); },
  advanceDays(days) {
    return mutate("advance-simulated-clock", "CLOCK-STAGE1", (draft) => {
      const time = new Date(draft.clock);
      time.setUTCDate(time.getUTCDate() + days);
      draft.clock = time.toISOString();
      return { entityId: "CLOCK-STAGE1", detail: `模拟时间推进 ${days} 天` };
    }, { message: `模拟时间已推进 ${days} 天` });
  }
};

globalThis.__AIJIAZHUANG_STAGE1_STORE__ = stage1Store;
