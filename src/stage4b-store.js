const STORAGE_KEY = "aijiazhuang:interaction-stage4b:admin:v1";
const SEED_ID = "SEED-STAGE4B-ADMIN-001";
const clone = (value) => JSON.parse(JSON.stringify(value));

function seedState() {
  return {
    schemaVersion: 1,
    seedId: SEED_ID,
    revision: 0,
    clock: "2026-08-02T16:20:00+08:00",
    counters: { audit: 0, notification: 0, export: 0, bulk: 0, order: 0, workOrder: 0, assignment: 0, refund: 0 },
    actor: { adminId: "ADM-OPS-0517", role: "履约运营", permissions: ["measurement.review", "order.manage", "dispatch.assign", "refund.create"] },
    selectionItems: {
      "SI-SET-001": { id: "SI-SET-001", purchaseSessionId: "PS-CD-260802-01", skuId: "SKU-CD-SET-001", productType: "整装", measurementTaskId: "MT-PLATFORM-0001", status: "measurement-review" },
      "SI-SKU-002": { id: "SI-SKU-002", purchaseSessionId: "PS-CD-260802-01", skuId: "SKU-CD-HARDWARE-008", productType: "散件", measurementTaskId: "MT-SKU-0002", status: "measurement-pending" }
    },
    measurementTasks: {
      "MT-PLATFORM-0001": { id: "MT-PLATFORM-0001", selectionItemId: "SI-SET-001", method: "platform", revisionNo: 2, reportId: "MR-PLATFORM-0001", responsibility: "platform", status: "report-review", snapshotConfirmed: false },
      "MT-SKU-0002": { id: "MT-SKU-0002", selectionItemId: "SI-SKU-002", method: "self", revisionNo: 1, reportId: null, responsibility: "customer", status: "draft", snapshotConfirmed: false }
    },
    measurementReports: {
      "MR-PLATFORM-0001": { id: "MR-PLATFORM-0001", measurementTaskId: "MT-PLATFORM-0001", revisionNo: 2, status: "review", rooms: 3, walls: 12, photos: 18, evidenceFrozen: false, responsibilitySnapshot: "platform" }
    },
    quote: { id: "QUOTE-CD-0008", solutionId: "SOL-CD-0008", measurementTaskId: "MT-PLATFORM-0001", version: 3, status: "merchant-review", amountCents: 12886000, goodsCents: 10600000, deliveryCents: 486000, installationCents: 1800000, discountCents: 0, accepted: false },
    merchantConfirmation: { id: "MC-CD-0008", quoteId: "QUOTE-CD-0008", merchantId: "MER-CD-0031", status: "pending", version: 2, reason: null },
    replacement: { id: null, required: false, candidateId: null, userReconfirmationRequired: false, status: "none" },
    preOrderCheck: { id: "POC-CD-0001", selectionItemId: "SI-SET-001", measurement: true, responsibility: true, solution: true, quote: true, merchant: false, status: "blocked", blockedBy: ["merchant"] },
    mainOrder: { id: "MO-CD-260802-01", formal: false, status: "pre-order", amountCents: 12886000, subOrderIds: [], stagePaymentIds: [], sourceSelectionItemIds: ["SI-SET-001"] },
    subOrders: {
      "MSO-CD-01": { id: "MSO-CD-01", merchantId: "MER-CD-0031", amountCents: 9050000, orderItemIds: ["OI-CD-01"], fulfillmentStatus: "pending-production" },
      "MSO-CD-02": { id: "MSO-CD-02", merchantId: "MER-CD-0092", amountCents: 3836000, orderItemIds: ["OI-CD-02"], fulfillmentStatus: "pending-production" }
    },
    stagePayments: {
      "SP-CD-30": { id: "SP-CD-30", ratio: 30, amountCents: 3865800, status: "pending", trigger: "formal-order-created", deadline: "2026-08-03 16:20", overdueAction: "order-hold" },
      "SP-CD-50": { id: "SP-CD-50", ratio: 50, amountCents: 6443000, status: "untriggered", trigger: "production-approved", deadline: null, overdueAction: "shipment-hold" },
      "SP-CD-20": { id: "SP-CD-20", ratio: 20, amountCents: 2577200, status: "untriggered", trigger: "acceptance-submitted", deadline: null, overdueAction: "completion-hold" }
    },
    shipment: { id: "SHIP-CD-001", subOrderId: "MSO-CD-01", packageId: "PKG-CD-001", status: "ready", shipped: false, signed: false, exception: null },
    installationDemand: { id: "ID-CD-0001", mainOrderId: "MO-CD-260802-01", subOrderId: "MSO-CD-01", orderItemId: "OI-CD-01", status: "gating", workOrderId: null, gates: { delivery: false, appointment: true, address: true, skill: true, price: true }, priceSnapshotId: "PRICE-INSTALL-CD-07" },
    workOrders: {
      "WO-0001": { id: "WO-0001", demandId: "ID-CD-0001", status: "not-created", workerId: null, appointmentId: "APT-CD-001", variationId: null, completionId: null, pausedReason: null, remediationRound: 0 }
    },
    variation: { id: "VAR-CD-0001", workOrderId: "WO-0001", necessary: true, platformPriceCents: 68000, userDecision: "pending", originalPlanFeasible: false, status: "pending" },
    acceptance: { id: "ACC-CD-0001", workOrderId: "WO-0001", status: "pending-evidence", evidenceComplete: true, remediationRound: 0, protectionDays: 30, disputeBlocked: false },
    dispatchTasks: {
      "DT-MEASURE-001": { id: "DT-MEASURE-001", type: "measurement", sourceId: "MT-PLATFORM-0001", status: "pending", version: 1, assignmentId: null, city: "成都", radiusKm: 8, requiredSkill: "平台量房" },
      "DT-INSTALL-001": { id: "DT-INSTALL-001", type: "installation", sourceId: "WO-0001", status: "pending", version: 1, assignmentId: null, city: "成都", radiusKm: 10, requiredSkill: "柜体安装" }
    },
    candidates: [
      { id: "WRK-CD-0207", publicName: "周明远", city: "成都", distanceKm: 0.7, skills: ["柜体安装", "平台量房"], available: true, capacity: 2, active: true, rating: 4.9, phone: "13800002621" },
      { id: "WRK-CD-0318", publicName: "陈师傅", city: "德阳", distanceKm: 0.8, skills: ["柜体安装"], available: true, capacity: 2, active: true, rating: 4.8, phone: "13900008316" },
      { id: "WRK-CD-0412", publicName: "刘师傅", city: "成都", distanceKm: 1.4, skills: ["柜体安装"], available: true, capacity: 3, active: true, rating: 4.7, phone: "13700005123" },
      { id: "WRK-CD-0556", publicName: "王师傅", city: "成都", distanceKm: 0.5, skills: ["水电维修"], available: false, capacity: 0, active: true, rating: 4.6, phone: "13600009921" }
    ],
    assignments: {},
    refunds: {},
    exports: [], bulkResults: [], notifications: [], auditLog: [], idempotency: {},
    ui: { listState: {}, savedViews: [], drafts: {}, lastMessage: "Stage 4B 后台数据已重置", lastMutation: SEED_ID }
  };
}

function load() { try { const value = JSON.parse(localStorage.getItem(STORAGE_KEY)); return value?.seedId === SEED_ID ? value : seedState(); } catch { return seedState(); } }
let state = load();
const listeners = new Set();
function persist() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); listeners.forEach((listener) => listener(clone(state))); }
function next(kind, prefix, width = 4) { state.counters[kind] = (state.counters[kind] || 0) + 1; return `${prefix}-${String(state.counters[kind]).padStart(width, "0")}`; }
function audit(action, entityId, detail) { const id = next("audit", "AUD-S4B", 5); state.auditLog.unshift({ id, action, entityId, detail, actor: state.actor.adminId, at: state.clock }); return id; }
function notify(role, entityId, text) { const id = next("notification", "NOTIFY-S4B", 5); state.notifications.unshift({ id, role, entityId, text, at: state.clock }); return id; }
function outcome(message, detail = {}, duplicate = false, blocked = false) { return { message, detail: clone(detail), duplicate, blocked }; }
function mutate(controlId, message, mutator, options = {}) {
  if (options.idempotencyKey && state.idempotency[options.idempotencyKey]) return outcome(options.duplicateMessage || "重复提交已阻断，未产生第二个业务实体", state.idempotency[options.idempotencyKey], true, true);
  const detail = mutator(state) || {};
  state.revision += 1; state.ui.lastMessage = message; state.ui.lastMutation = detail.entityId || controlId;
  const auditId = audit(controlId, detail.entityId || controlId, message);
  for (const item of options.notifications || []) notify(item.role, item.entityId || detail.entityId, item.text);
  if (options.idempotencyKey) state.idempotency[options.idempotencyKey] = { ...detail, auditId, at: state.clock };
  persist(); return outcome(message, { ...detail, auditId });
}
const block = (message, detail = {}) => outcome(message, detail, false, true);

export const stage4bStore = {
  seedId: SEED_ID,
  get: () => clone(state),
  subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
  reset() { state = seedState(); persist(); return clone(state); },
  record(controlId, message, detail = {}) { return mutate(controlId, message, () => detail); },
  setListState(controlId, pageId, values = {}) {
    return mutate(controlId, "列表筛选、排序或分页已更新，并保留可恢复视图", (draft) => {
      draft.ui.listState[pageId] = { ...(draft.ui.listState[pageId] || {}), query: values.query || "", status: values.status || "all", sort: values.sort || "sla-asc", page: Number(values.page || 1) };
      if (values.saveView) draft.ui.savedViews.push({ id: `VIEW-S4B-${draft.ui.savedViews.length + 1}`, pageId, ...draft.ui.listState[pageId] });
      return { entityId: `${pageId}:list`, ...draft.ui.listState[pageId] };
    });
  },
  returnMeasurementReport(controlId, reason) {
    if (!String(reason || "").trim()) return block("退回报告必须填写可执行的修订原因", { entityId: "MR-PLATFORM-0001" });
    const task = state.measurementTasks["MT-PLATFORM-0001"];
    return mutate(controlId, "测量报告已退回同一 MeasurementTask 修订；其他商品任务未改变", (draft) => {
      const target = draft.measurementTasks[task.id]; const otherBefore = draft.measurementTasks["MT-SKU-0002"].revisionNo;
      target.revisionNo += 1; target.status = "revision-required";
      const report = draft.measurementReports[target.reportId]; report.revisionNo = target.revisionNo; report.status = "returned"; report.evidenceFrozen = true;
      return { entityId: target.id, reportId: report.id, revisionNo: target.revisionNo, otherTaskId: "MT-SKU-0002", otherRevisionNo: otherBefore, responsibility: target.responsibility };
    }, { idempotencyKey: `measurement-return:${task.id}:${task.revisionNo}`, notifications: [{ role: "worker", entityId: task.id, text: `量房报告退回修订：${reason}` }, { role: "customer", entityId: task.id, text: "平台量房报告正在修订，平台继续承担测量责任" }] });
  },
  confirmMeasurement(controlId) {
    return mutate(controlId, "测量快照已确认并冻结报告证据与责任来源", (draft) => {
      const task = draft.measurementTasks["MT-PLATFORM-0001"]; task.snapshotConfirmed = true; task.status = "snapshot-confirmed";
      draft.measurementReports[task.reportId].evidenceFrozen = true;
      return { entityId: task.id, reportId: task.reportId, responsibility: task.responsibility, revisionNo: task.revisionNo };
    }, { idempotencyKey: "measurement-confirm:MT-PLATFORM-0001" });
  },
  merchantDecision(controlId, decision, reason) {
    if (!String(reason || "").trim()) return block("商家确认、拒绝或超时处置必须填写原因", { entityId: state.merchantConfirmation.id });
    return mutate(controlId, decision === "accepted" ? "商家已确认报价与履约能力" : "商家拒绝或超时，已进入替代商家/商品工作区", (draft) => {
      draft.merchantConfirmation.status = decision; draft.merchantConfirmation.reason = reason; draft.merchantConfirmation.version += 1;
      if (decision === "accepted") { draft.quote.accepted = true; draft.preOrderCheck.merchant = true; }
      else { draft.replacement = { id: "REPL-CD-0001", required: true, candidateId: null, userReconfirmationRequired: true, status: "candidate-review" }; draft.preOrderCheck.merchant = false; }
      return { entityId: draft.merchantConfirmation.id, status: decision, replacementId: draft.replacement.id, userReconfirmationRequired: draft.replacement.userReconfirmationRequired, paidFundsUnchanged: true };
    }, { idempotencyKey: `merchant-decision:${state.merchantConfirmation.id}:${state.merchantConfirmation.version}`, notifications: [{ role: "merchant", entityId: state.merchantConfirmation.id, text: `报价确认结果：${decision}` }, { role: "customer", entityId: state.quote.id, text: decision === "accepted" ? "商家已确认最终报价" : "存在替代方案，需重新确认后才能继续" }] });
  },
  selectReplacement(controlId, candidateId = "MER-CD-ALT-001") {
    if (!state.replacement.required) return block("当前报价尚未触发替代方案", { entityId: state.quote.id });
    return mutate(controlId, "替代候选已保存；不会自动改写报价或正式订单，等待用户重新确认", (draft) => {
      draft.replacement.candidateId = candidateId; draft.replacement.status = "awaiting-user-reconfirmation";
      return { entityId: draft.replacement.id, candidateId, userReconfirmationRequired: true, mainOrderFormal: draft.mainOrder.formal, paidFundsUnchanged: true };
    }, { idempotencyKey: `replacement:${state.replacement.id}:${candidateId}` });
  },
  runPreOrderCheck(controlId, values = {}) {
    const guards = { measurement: Boolean(values.measurement), responsibility: Boolean(values.responsibility), solution: Boolean(values.solution), quote: Boolean(values.quote), merchant: Boolean(values.merchant) };
    const blockedBy = Object.entries(guards).filter(([, value]) => !value).map(([key]) => key);
    if (blockedBy.length) return block(`正式订单前置检查未通过：${blockedBy.join("、")}`, { entityId: state.preOrderCheck.id, blockedBy, mainOrderFormal: state.mainOrder.formal });
    return mutate(controlId, "正式订单前置条件全部通过，检查快照已冻结", (draft) => { draft.preOrderCheck = { ...draft.preOrderCheck, ...guards, status: "passed", blockedBy: [] }; return { entityId: draft.preOrderCheck.id, status: "passed", selectionItemId: draft.preOrderCheck.selectionItemId }; }, { idempotencyKey: "preorder-check:SI-SET-001" });
  },
  createMainOrder(controlId) {
    if (state.preOrderCheck.status !== "passed") return block("不能生成正式主订单：尺寸、责任、方案、报价或商家履约能力仍有未确认项", { entityId: state.mainOrder.id, status: state.mainOrder.status });
    return mutate(controlId, "正式 MainOrder 与两个 MerchantSubOrder 已生成，30/50/20 阶段款金额已按分守恒", (draft) => {
      draft.mainOrder.formal = true; draft.mainOrder.status = "pending-first-stage-payment"; draft.mainOrder.subOrderIds = ["MSO-CD-01", "MSO-CD-02"]; draft.mainOrder.stagePaymentIds = ["SP-CD-30", "SP-CD-50", "SP-CD-20"];
      return { entityId: draft.mainOrder.id, formal: true, subOrderIds: draft.mainOrder.subOrderIds, stagePaymentIds: draft.mainOrder.stagePaymentIds, amountCents: draft.mainOrder.amountCents };
    }, { idempotencyKey: "main-order:PS-CD-260802-01", duplicateMessage: "同一前置检查仅允许生成一个正式 MainOrder，重复生成已阻断", notifications: [{ role: "customer", entityId: state.mainOrder.id, text: "正式订单已生成，请支付30%首款" }, { role: "merchant", entityId: state.mainOrder.id, text: "正式订单已生成，等待首款" }] });
  },
  validateSplit(controlId, values = {}) {
    const total = Math.round(Number(values.orderTotal || 128860) * 100); const first = Math.round(Number(values.sub1 || 90500) * 100); const second = Math.round(Number(values.sub2 || 38360) * 100);
    if (![total, first, second].every(Number.isSafeInteger) || total <= 0 || first < 0 || second < 0) return block("金额必须以最小货币单位精确到分且不能为负数", { entityId: state.mainOrder.id });
    if (first + second !== total) return block(`拆单金额不守恒：子单合计 ${(first + second) / 100} 元，主单 ${total / 100} 元`, { entityId: state.mainOrder.id, total, splitTotal: first + second });
    return mutate(controlId, "多商家拆单金额守恒，商品、阶段款、物流、退款与结算归属已冻结", (draft) => { draft.mainOrder.amountCents = total; draft.subOrders["MSO-CD-01"].amountCents = first; draft.subOrders["MSO-CD-02"].amountCents = second; return { entityId: draft.mainOrder.id, totalCents: total, subOrderCents: [first, second], conserved: true, roundingDifferenceCents: 0 }; });
  },
  stagePaymentAction(controlId, action, reason, permission = true) {
    const payment = state.stagePayments["SP-CD-30"];
    if (!permission) return block("当前角色无阶段款人工处理权限，状态保持不变", { entityId: payment.id, status: payment.status });
    if (["extend", "close", "overdue"].includes(action) && !String(reason || "").trim()) return block("阶段款高风险处理必须填写原因并进入审批审计", { entityId: payment.id });
    return mutate(controlId, action === "extend" ? "阶段款付款截止已获授权延期并记录审批" : action === "overdue" ? "阶段款已标记逾期并暂停对应履约节点" : "阶段款处理评估已记录", (draft) => { const current = draft.stagePayments[payment.id]; current.status = action === "overdue" ? "overdue" : action === "extend" ? "pending-extended" : current.status; if (action === "extend") current.deadline = "2026-08-05 16:20"; return { entityId: current.id, status: current.status, deadline: current.deadline, action, reason }; }, { idempotencyKey: `stage-payment:${payment.id}:${action}:${payment.status}` });
  },
  createRefund(controlId, values = {}) {
    if (state.shipment.shipped && !values.authorizedSupport) return block("待发货及以后用户端不能直接退款；需由授权客服后台发起并走审批", { entityId: state.mainOrder.id, shipmentStatus: state.shipment.status });
    if (!String(values.reason || "").trim()) return block("退款必须填写对象粒度、原因与金额依据", { entityId: state.mainOrder.id });
    return mutate(controlId, "授权客服退款工单已创建，关联子单/订单项并等待审批；未重复创造支付真源", (draft) => { const id = next("refund", "RF-S4B"); draft.refunds[id] = { id, mainOrderId: draft.mainOrder.id, subOrderId: "MSO-CD-01", status: "pending-approval", amountCents: 68000, source: "authorized-support", reason: values.reason }; return { entityId: id, status: "pending-approval", sourceMainOrderId: draft.mainOrder.id }; }, { idempotencyKey: `refund:${state.mainOrder.id}:MSO-CD-01` });
  },
  refreshShipment(controlId) {
    return mutate(controlId, "承运节点已刷新为已发货，包裹与所属商家子单保持独立归属", (draft) => {
      draft.shipment.shipped = true; draft.shipment.status = "shipped";
      return { entityId: draft.shipment.id, packageId: draft.shipment.packageId, subOrderId: draft.shipment.subOrderId, status: draft.shipment.status };
    }, { idempotencyKey: `shipment-refresh:${state.shipment.id}:${state.shipment.status}` });
  },
  createWorkOrder(controlId, gates = {}) {
    const evaluated = { delivery: Boolean(gates.delivery), appointment: Boolean(gates.appointment), address: Boolean(gates.address), skill: Boolean(gates.skill), price: Boolean(gates.price) };
    const blockedBy = Object.entries(evaluated).filter(([, value]) => !value).map(([key]) => key);
    if (blockedBy.length) return block(`安装需求仍是需求壳，创建工单闸门未通过：${blockedBy.join("、")}`, { entityId: state.installationDemand.id, workOrderId: state.installationDemand.workOrderId, blockedBy });
    return mutate(controlId, "安装需求闸门已通过，独立 InstallationWorkOrder 已创建并开放平台派单", (draft) => { draft.installationDemand.gates = evaluated; draft.installationDemand.status = "work-order-created"; draft.installationDemand.workOrderId = "WO-0001"; draft.workOrders["WO-0001"].status = "pending-dispatch"; return { entityId: "WO-0001", demandId: draft.installationDemand.id, demandDistinct: true, status: "pending-dispatch" }; }, { idempotencyKey: `workorder:${state.installationDemand.id}` });
  },
  decideVariation(controlId, values = {}) {
    const necessary = values.necessary !== false; const decision = values.userDecision || "rejected"; const originalFeasible = Boolean(values.originalFeasible);
    if (decision === "rejected" && necessary && !originalFeasible) return mutate(controlId, "必要增项被拒绝且原方案不可履约，施工已暂停并升级平台复核", (draft) => { draft.variation.necessary = necessary; draft.variation.userDecision = decision; draft.variation.originalPlanFeasible = originalFeasible; draft.variation.status = "platform-review"; draft.workOrders["WO-0001"].status = "paused-platform-review"; draft.workOrders["WO-0001"].pausedReason = "necessary-variation-rejected"; return { entityId: draft.variation.id, workOrderId: "WO-0001", workOrderStatus: "paused-platform-review" }; }, { idempotencyKey: `variation:${state.variation.id}:${decision}` });
    return mutate(controlId, decision === "accepted" ? "增项已进入平台价目与用户确认后的履约路径" : "原方案确认仍可履约，未强制用户接受非必要增项", (draft) => { draft.variation.necessary = necessary; draft.variation.userDecision = decision; draft.variation.originalPlanFeasible = originalFeasible; draft.variation.status = decision === "accepted" ? "approved" : "closed-original-plan"; return { entityId: draft.variation.id, status: draft.variation.status }; }, { idempotencyKey: `variation:${state.variation.id}:${decision}:${originalFeasible}` });
  },
  reviewCompletion(controlId, decision, reason) {
    if (!String(reason || "").trim()) return block("完工审核必须填写证据结论或退回原因", { entityId: state.acceptance.id });
    return mutate(controlId, decision === "approved" ? "完工证据已审核通过，等待用户验收并进入30天保护期" : "完工验收驳回，已生成下一轮整改并保留原证据", (draft) => { const acc = draft.acceptance; if (decision === "approved") { acc.status = "awaiting-user-acceptance"; draft.workOrders["WO-0001"].status = "completion-reviewed"; } else { acc.remediationRound += 1; acc.status = "remediation-required"; draft.workOrders["WO-0001"].remediationRound = acc.remediationRound; draft.workOrders["WO-0001"].status = "remediation"; } return { entityId: acc.id, workOrderId: "WO-0001", status: acc.status, remediationRound: acc.remediationRound, autoCompletionBlocked: decision !== "approved" }; }, { idempotencyKey: `completion:${state.acceptance.id}:${decision}:${state.acceptance.remediationRound}` });
  },
  eligibleCandidates(controlId, taskId = "DT-INSTALL-001") {
    const task = state.dispatchTasks[taskId]; if (!task) return block("派单任务不存在或已迁移", { entityId: taskId });
    const eligible = state.candidates.filter((candidate) => candidate.city === task.city && candidate.distanceKm <= 1 && candidate.skills.includes(task.requiredSkill) && candidate.available && candidate.capacity > 0 && candidate.active).map(({ phone, ...publicSafe }) => publicSafe);
    return outcome("候选师傅已按城市、1km范围、技能、档期、上限和账号状态校验；列表不含手机号", { entityId: task.id, eligible, containsPhone: JSON.stringify(eligible).includes("phone") });
  },
  assignDispatch(controlId, values = {}) {
    const task = state.dispatchTasks[values.taskId || "DT-INSTALL-001"];
    if (!task) return block("派单任务不存在", { entityId: values.taskId });
    if (values.version && Number(values.version) !== task.version) return block("派单任务版本已变化，请刷新并发锁后重试", { entityId: task.id, expectedVersion: task.version });
    if (task.assignmentId || task.status === "assigned") return block("派单已由其他调度完成，重复派单/重复接单已阻断", { entityId: task.id, assignmentId: task.assignmentId });
    const candidates = this.eligibleCandidates(controlId, task.id).detail.eligible || [];
    const workerId = values.workerId || candidates[0]?.id;
    if (!candidates.some((candidate) => candidate.id === workerId)) return block("所选师傅未通过城市、1km、技能、档期、上限或账号状态校验", { entityId: task.id, workerId });
    return mutate(controlId, "平台派单已生成唯一 Assignment；前台只保留公开名称、评分与模糊距离", (draft) => { const id = next("assignment", "ASN-S4B"); draft.assignments[id] = { id, dispatchTaskId: task.id, sourceId: task.sourceId, workerId, status: "offered", deadline: "2026-08-02 16:35" }; draft.dispatchTasks[task.id].assignmentId = id; draft.dispatchTasks[task.id].status = "assigned"; draft.dispatchTasks[task.id].version += 1; return { entityId: id, dispatchTaskId: task.id, sourceId: task.sourceId, workerId, containsPhone: false }; }, { idempotencyKey: `dispatch:${task.id}`, notifications: [{ role: "worker", entityId: workerId, text: `收到${task.type === "measurement" ? "量房" : "安装"}定向派单` }, { role: "customer", entityId: task.sourceId, text: "平台正在等待师傅响应" }] });
  },
  redispatch(controlId, reason) {
    if (!String(reason || "").trim()) return block("改派必须填写拒单、超时或风险原因", { entityId: "DT-INSTALL-001" });
    return mutate(controlId, "原派单尝试已保留，任务锁已释放并进入下一轮候选计算", (draft) => { const task = draft.dispatchTasks["DT-INSTALL-001"]; if (task.assignmentId) draft.assignments[task.assignmentId].status = "superseded"; task.assignmentId = null; task.status = "pending-redispatch"; task.version += 1; return { entityId: task.id, status: task.status, version: task.version, reason }; }, { idempotencyKey: `redispatch:DT-INSTALL-001:${state.dispatchTasks["DT-INSTALL-001"].version}` });
  },
  bulkAction(controlId, permission = true) {
    if (!permission) return block("当前角色无批量处理权限，所有对象保持原状", { entityId: `${controlId}:bulk` });
    return mutate(controlId, "批量操作仅处理合格项；不合格项保留失败原因和恢复入口", (draft) => { const id = next("bulk", "BULK-S4B"); const record = { id, selected: 3, eligible: 2, succeeded: 1, failed: 2, failures: [{ objectId: "DT-INSTALL-001", reason: "对象版本变化" }, { objectId: "MT-SKU-0002", reason: "缺少权限或前置资料" }] }; draft.bulkResults.push(record); return { entityId: id, ...record }; }, { idempotencyKey: `bulk:${controlId}` });
  },
  exportSimulation(controlId, scope) { return mutate(controlId, "导出任务已在本地模拟队列生成，敏感字段脱敏并记录审计", (draft) => { const id = next("export", "EXPORT-S4B"); draft.exports.push({ id, scope, status: "local-simulation", masked: true }); return { entityId: id, scope, masked: true }; }, { idempotencyKey: `export:${controlId}:${scope}` }); }
};

globalThis.__AIJIAZHUANG_STAGE4B_STORE__ = stage4bStore;
