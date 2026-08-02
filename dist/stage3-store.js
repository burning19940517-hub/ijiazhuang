import { stage1Store } from "./stage1-store.js";

const STORAGE_KEY = "aijiazhuang:interaction-stage3:worker:v1";
const SEED_ID = "SEED-STAGE3-WORKER-001";
const clone = (value) => JSON.parse(JSON.stringify(value));

function seedState() {
  return {
    schemaVersion: 1,
    seedId: SEED_ID,
    revision: 0,
    clock: "2026-08-02T10:00:00+08:00",
    counters: { application: 1, message: 0, evidence: 0, withdrawal: 0, appeal: 0, audit: 0, notification: 0, room: 2, wall: 5 },
    auth: { status: "signed-out", workerId: "WRK-CD-0207", identity: "worker", agreementsAccepted: false, sessionId: null },
    application: {
      id: "WAPP-CD-260802-001", status: "draft", realName: "周明远", idNumberMasked: "5101********2038",
      idCardFront: null, idCardBack: null, avatar: null, qualifications: [], skills: ["橱柜安装", "墙板安装"],
      cities: ["成都"], districts: ["锦江区", "武侯区"], radiusKm: 8, experienceYears: 9,
      payoutAccount: "微信零钱 · 周*", certificateExpiry: "2027-06-30", submittedAt: null, reviewReason: null
    },
    workerProfile: { publicName: "周明远", bio: "九年装配式安装经验，擅长橱柜与墙板收口。", phoneMasked: "138****2621", rating: 4.9, avatar: "worker-zhou", qualifications: [{ id: "QUAL-CD-001", name: "装配式内装施工证", expiry: "2027-06-30", status: "valid" }] },
    settings: { online: true, locationPermission: "allowed", city: "成都", districts: ["锦江区", "武侯区"], radiusKm: 8, skills: ["橱柜安装", "墙板安装"], availability: "周一至周六 08:30—18:30", maxConcurrent: 3, pausedUntil: null },
    dispatchOffers: {
      "DO-CD-260802-01": { id: "DO-CD-260802-01", type: "installation", status: "pending", expiresAt: "2026-08-02T10:15:00+08:00", distanceKm: 0.8, requiredSkill: "橱柜安装", workOrderId: "WO-0001", acceptedBy: null, rejectionReason: null },
      "DO-CD-260802-02": { id: "DO-CD-260802-02", type: "measurement", status: "pending", expiresAt: "2026-08-02T11:00:00+08:00", distanceKm: 1.2, requiredSkill: "平台量房", measurementTaskId: "MT-PLATFORM-0001", acceptedBy: null, rejectionReason: null }
    },
    workOrders: {
      "WO-0001": { id: "WO-0001", type: "installation", status: "await-appointment", merchantSubOrderId: "MSO-CD-260802-01", orderItemId: "OI-CD-260802-01", measurementSnapshotId: "MS-KIT-001-V1", appointment: null, arrival: null, startedAt: null, pausedReason: null, completionId: null, remediationRoundId: null, platformPriceCents: 720000, serviceFeeRate: 0.08 },
      "WO-REM-0001": { id: "WO-REM-0001", type: "remediation", status: "await-appointment", remediationRoundId: "RR-CD-260802-02", appointment: null, arrival: null, startedAt: null, completionId: null, platformPriceCents: 0, serviceFeeRate: 0.08 }
    },
    workLogs: [],
    evidences: [],
    variationRequests: {},
    acceptances: {},
    remediationRounds: { "RR-CD-260802-02": { id: "RR-CD-260802-02", workOrderId: "WO-REM-0001", roundNo: 1, status: "assigned", dueAt: "2026-08-05T18:00:00+08:00" } },
    measurementTasks: {
      "MT-PLATFORM-0001": { id: "MT-PLATFORM-0001", selectionItemId: "SI-PLATFORM-0001", method: "platform", status: "assigned", responsibility: "platform", appointment: "2026-08-03T09:00:00+08:00", revisionNo: 1, reportId: null }
    },
    measurementDraft: {
      taskId: "MT-PLATFORM-0001", revisionNo: 1, responsibilityConfirmed: false, notes: "",
      rooms: [
        { id: "ROOM-M-001", name: "客厅", walls: [{ id: "WALL-M-001", length: 3.6, height: 2.7, deduction: 1.8, photoId: "EVID-M-001" }, { id: "WALL-M-002", length: 4.2, height: 2.7, deduction: 0, photoId: "EVID-M-002" }] },
        { id: "ROOM-M-002", name: "主卧", walls: [{ id: "WALL-M-003", length: 3.2, height: 2.7, deduction: 1.5, photoId: "EVID-M-003" }] }
      ]
    },
    measurementReports: {},
    conversations: { "CONV-WRK-001": { id: "CONV-WRK-001", unread: 3, pinned: false, muted: false, messages: [], draft: "" } },
    settlementBatches: {
      "SET-WRK-2607-01": { id: "SET-WRK-2607-01", status: "available", grossCents: 1280000, serviceFeeRate: 0.08, serviceFeeCents: 102400, adjustmentCents: -3200, netCents: 1174400 }
    },
    wallet: { availableCents: 1174400, frozenCents: 320000, pendingCents: 480000 },
    withdrawalRequests: [],
    appeals: [],
    ui: { pageStates: {}, drafts: {}, lastMessage: "Stage 3 师傅端数据已重置", lastMutation: SEED_ID, integration: { upload: "ready", location: "ready", message: "ready", payout: "ready" } },
    notifications: [], auditLog: [], idempotency: {}
  };
}

function load() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return parsed?.seedId === SEED_ID ? parsed : seedState();
  } catch { return seedState(); }
}

let state = load();
const listeners = new Set();
function persist() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); listeners.forEach((listener) => listener(clone(state))); }
function next(kind, prefix, width = 4) { state.counters[kind] = (state.counters[kind] || 0) + 1; return `${prefix}-${String(state.counters[kind]).padStart(width, "0")}`; }
function audit(action, entityId, detail) { const id = next("audit", "AUD-W", 5); state.auditLog.unshift({ id, action, entityId, detail, actor: state.auth.workerId, at: state.clock }); return id; }
function notify(role, entityId, text) { const id = next("notification", "NOTIFY-W", 5); state.notifications.unshift({ id, role, entityId, text, at: state.clock, read: false }); return id; }
function result(message, detail = {}, duplicate = false) { return { message, detail: clone(detail), duplicate }; }

function mutate(controlId, message, mutator, options = {}) {
  const key = options.idempotencyKey;
  if (key && state.idempotency[key]) {
    state.ui.lastMessage = options.duplicateMessage || "重复提交已阻断，未创建新对象";
    state.ui.lastMutation = state.idempotency[key].entityId;
    persist();
    return result(state.ui.lastMessage, state.idempotency[key], true);
  }
  const detail = mutator(state) || {};
  state.revision += 1;
  state.ui.lastMessage = message;
  state.ui.lastMutation = detail.entityId || controlId;
  const auditId = audit(controlId, detail.entityId || controlId, message);
  for (const item of options.notifications || []) notify(item.role, item.entityId || detail.entityId, item.text);
  if (key) state.idempotency[key] = { ...detail, auditId, at: state.clock };
  persist();
  return result(message, { ...detail, auditId });
}

export const stage3Store = {
  seedId: SEED_ID,
  get: () => clone(state),
  subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
  reset() { state = seedState(); persist(); return clone(state); },
  record(controlId, message, detail = {}) { return mutate(controlId, message, () => detail); },
  mutate,
  setDraft(key, value, controlId = "worker-draft") { return mutate(controlId, "草稿已保存，可刷新或离线恢复", (draft) => { draft.ui.drafts[key] = value; return { entityId: key }; }); },
  setPageState(pageId, stateId, controlId, message) { return mutate(controlId, message, (draft) => { draft.ui.pageStates[pageId] = stateId; return { entityId: `${pageId}:${stateId}` }; }); },
  login(controlId, agreementsAccepted) {
    return mutate(controlId, "师傅身份会话已建立并持久化", (draft) => { draft.auth.status = "signed-in"; draft.auth.agreementsAccepted = agreementsAccepted; draft.auth.sessionId = "AUTH-WRK-0001"; return { entityId: draft.auth.sessionId }; }, { idempotencyKey: "worker-login", duplicateMessage: "当前师傅会话已存在，未重复创建" });
  },
  submitApplication(controlId, values) {
    return mutate(controlId, "入驻申请已提交平台审核", (draft) => { Object.assign(draft.application, values, { status: "reviewing", submittedAt: draft.clock }); return { entityId: draft.application.id, status: draft.application.status }; }, { idempotencyKey: `worker-application:${state.application.id}`, duplicateMessage: "同一入驻申请已提交，未重复创建", notifications: [{ role: "admin", entityId: state.application.id, text: "新的师傅入驻申请待审核" }] });
  },
  decideDispatch(controlId, decision, type = "installation") {
    const offer = Object.values(state.dispatchOffers).find((item) => item.type === type) || state.dispatchOffers["DO-CD-260802-01"];
    if (offer.status === "expired") return result("派单已过期，平台将重新派单", { entityId: offer.id, status: offer.status });
    if (offer.status !== "pending") return result("派单已有处理结果，重复接单已阻断", { entityId: offer.id, status: offer.status }, true);
    return mutate(controlId, decision === "accepted" ? "派单已接受并生成后续任务" : "已拒绝派单，平台继续匹配", (draft) => { const current = draft.dispatchOffers[offer.id]; current.status = decision; current.acceptedBy = decision === "accepted" ? draft.auth.workerId : null; current.rejectionReason = decision === "rejected" ? "档期冲突" : null; return { entityId: current.id, status: current.status, targetId: current.workOrderId || current.measurementTaskId }; }, { idempotencyKey: `dispatch:${offer.id}`, duplicateMessage: "派单决定已记录，重复操作被阻断", notifications: [{ role: "admin", entityId: offer.id, text: `师傅${decision === "accepted" ? "接受" : "拒绝"}派单` }] });
  },
  checkIn(controlId) { return mutate(controlId, "到场签到已记录，精确位置仅供平台核验", (draft) => { const work = draft.workOrders["WO-0001"]; work.arrival = { at: draft.clock, method: draft.settings.locationPermission === "allowed" ? "location" : "manual-review", distanceMeters: 86 }; work.status = "arrived"; return { entityId: work.id, status: work.status }; }, { idempotencyKey: "arrival:WO-0001", duplicateMessage: "本工单已签到，未重复写入" }); },
  startWork(controlId) { return mutate(controlId, "开工已确认，施工责任与证据链开始记录", (draft) => { const work = draft.workOrders["WO-0001"]; work.status = "working"; work.startedAt = draft.clock; return { entityId: work.id, status: work.status }; }, { idempotencyKey: "start:WO-0001", duplicateMessage: "工单已开工，重复提交被阻断" }); },
  submitVariation(controlId, values = {}) { return mutate(controlId, "增项申请已提交，等待用户确认；未允许线下收款", (draft) => { const id = "VAR-CD-0001"; draft.variationRequests[id] = { id, workOrderId: "WO-0001", necessity: values.necessity || "required", item: values.item || "收口条加固", quantity: Number(values.quantity || 2), unitPriceCents: 6800, status: "pending-user" }; draft.workOrders["WO-0001"].status = "paused-variation"; return { entityId: id, status: "pending-user" }; }, { idempotencyKey: "variation:WO-0001:001", duplicateMessage: "同一增项已提交，未重复创建", notifications: [{ role: "customer", entityId: "VAR-CD-0001", text: "增项待确认" }] }); },
  submitCompletion(controlId, remediation = false) { const workId = remediation ? "WO-REM-0001" : "WO-0001"; return mutate(controlId, "完工证据已提交，等待用户验收", (draft) => { const work = draft.workOrders[workId]; const id = remediation ? "ACCEPT-REM-0001" : "ACCEPT-0001"; work.status = "await-acceptance"; work.completionId = `COMP-${workId}`; draft.acceptances[id] = { id, workOrderId: workId, status: "pending-user", submittedAt: draft.clock }; return { entityId: id, workOrderId: workId }; }, { idempotencyKey: `completion:${workId}`, duplicateMessage: "本轮完工已提交，未重复创建验收任务", notifications: [{ role: "customer", entityId: workId, text: "师傅已提交完工，请验收" }] }); },
  addRoom(controlId, name = "次卧") { return mutate(controlId, "已新增房间并写入当前量房草稿", (draft) => { const id = next("room", "ROOM-M"); draft.measurementDraft.rooms.push({ id, name, walls: [] }); return { entityId: id, roomCount: draft.measurementDraft.rooms.length }; }); },
  addWall(controlId, roomId, values = {}) { return mutate(controlId, "已新增墙面并重新计算房间净面积", (draft) => { const room = draft.measurementDraft.rooms.find((item) => item.id === roomId) || draft.measurementDraft.rooms[0]; const id = next("wall", "WALL-M"); room.walls.push({ id, length: Number(values.length || 3.6), height: Number(values.height || 2.7), deduction: Number(values.deduction || 0), photoId: null }); return { entityId: id, roomId: room.id, wallCount: room.walls.length }; }); },
  saveMeasurementDraft(controlId, values = {}) { return mutate(controlId, "现场量房草稿已保存，可离线恢复", (draft) => { draft.measurementDraft.notes = values.notes || draft.measurementDraft.notes; return { entityId: draft.measurementDraft.taskId, revisionNo: draft.measurementDraft.revisionNo }; }); },
  submitMeasurementReport(controlId) { return mutate(controlId, "量房报告已提交平台审核，平台承担本次测量责任", (draft) => { const task = draft.measurementTasks["MT-PLATFORM-0001"]; const id = `MR-PLATFORM-${String(task.revisionNo).padStart(2, "0")}`; draft.measurementReports[id] = { id, taskId: task.id, revisionNo: task.revisionNo, rooms: clone(draft.measurementDraft.rooms), responsibility: "platform", status: "reviewing", submittedAt: draft.clock }; task.reportId = id; task.status = "report-reviewing"; return { entityId: id, taskId: task.id, revisionNo: task.revisionNo }; }, { idempotencyKey: `measurement-report:MT-PLATFORM-0001:r${state.measurementTasks["MT-PLATFORM-0001"].revisionNo}`, duplicateMessage: "当前 revision 已提交，未重复创建报告", notifications: [{ role: "admin", entityId: "MT-PLATFORM-0001", text: "量房报告待审核" }, { role: "customer", entityId: "MT-PLATFORM-0001", text: "量房报告已提交平台审核" }] }); },
  reviseMeasurement(controlId) {
    const current = state.measurementTasks["MT-PLATFORM-0001"];
    if (current.status === "returned") return result("该修订轮次已创建，未重复增加 revision", { entityId: current.id, revisionNo: current.revisionNo }, true);
    return mutate(controlId, "平台退回报告，已创建同任务 revisionNo+1 并保留原证据", (draft) => { const task = draft.measurementTasks["MT-PLATFORM-0001"]; task.revisionNo += 1; task.status = "returned"; draft.measurementDraft.revisionNo = task.revisionNo; draft.measurementDraft.responsibilityConfirmed = false; return { entityId: task.id, revisionNo: task.revisionNo }; }, { idempotencyKey: `measurement-revision:MT-PLATFORM-0001:${current.revisionNo + 1}`, duplicateMessage: "该修订轮次已创建，未重复增加 revision" });
  },
  sendMessage(controlId, text) { return mutate(controlId, "消息已加入师傅会话并生成幂等发送记录", (draft) => { const convo = draft.conversations["CONV-WRK-001"]; const id = next("message", "MSG-W"); convo.messages.push({ id, text, at: draft.clock, status: "sent", contactAllowed: /1[3-9]\d{9}|微信|wx|wechat/i.test(text) }); return { entityId: id, conversationId: convo.id }; }, { idempotencyKey: `worker-message:${text}`, duplicateMessage: "相同消息已发送，重复提交被阻断" }); },
  requestWithdrawal(controlId, amountCents) { if (amountCents < 10000) return result("最低提现 100 元，申请未提交", { entityId: "WITHDRAWAL-RULE-WRK", amountCents }); if (amountCents > state.wallet.availableCents) return result("可用余额不足，申请未提交", { entityId: "WALLET-WRK", amountCents }); return mutate(controlId, "提现申请已提交审核，可用余额已冻结相应金额", (draft) => { const id = next("withdrawal", "WWD-W"); draft.withdrawalRequests.push({ id, settlementBatchId: "SET-WRK-2607-01", amountCents, feeCents: 0, taxCents: 0, status: "pending-review", account: "微信零钱 · 周*" }); draft.wallet.availableCents -= amountCents; draft.wallet.frozenCents += amountCents; return { entityId: id, amountCents }; }, { idempotencyKey: `worker-withdrawal:${amountCents}`, duplicateMessage: "相同提现申请已存在，未重复冻结余额", notifications: [{ role: "admin", entityId: "WALLET-WRK", text: "师傅提现申请待审核" }] }); },
  submitAppeal(controlId, evidence) { return mutate(controlId, "申诉已提交平台复核，原评价或违规记录保持只读", (draft) => { const id = next("appeal", "APL-W"); draft.appeals.push({ id, complaintId: "CMP-CD-0008", evidence, status: "reviewing", submittedAt: draft.clock }); return { entityId: id }; }, { idempotencyKey: `appeal:CMP-CD-0008:${evidence}`, duplicateMessage: "相同证据的申诉已提交，未重复创建", notifications: [{ role: "admin", entityId: "CMP-CD-0008", text: "师傅申诉待复核" }] }); }
};

globalThis.__AIJIAZHUANG_STAGE3_STORE__ = stage3Store;
