const STORAGE_KEY = "aijiazhuang:interaction-stage4d:admin:v1";
const SEED_ID = "SEED-STAGE4D-ADMIN-001";
const clone = (value) => JSON.parse(JSON.stringify(value));

function seedState() {
  return {
    schemaVersion: 1,
    seedId: SEED_ID,
    revision: 0,
    clock: "2026-08-02T20:00:00+08:00",
    counters: { audit: 0, notification: 0, message: 0, ticket: 0, afterSales: 0, remediation: 0, export: 0, bulk: 0 },
    actor: {
      adminId: "ADM-CS-013",
      role: "售后客服主管",
      permissions: ["conversation.assign", "support.manage", "after-sales.review", "responsibility.review", "remediation.manage", "dispute.review", "compensation.review", "warranty.publish"]
    },
    conversation: {
      id: "CONV-CD-001", status: "open", version: 3, priority: "high", unread: 3,
      assignedTo: "ADM-CS-013", assignedTeam: "成都售后组", slaDueAt: "2026-08-02T21:30:00+08:00",
      participants: [{ id: "USR-CD-008821", role: "customer" }, { id: "WRK-CD-0207", role: "worker" }, { id: "ADM-CS-013", role: "admin" }],
      references: { mainOrderId: "MO-CD-260802-01", workOrderId: "WO-0001", afterSalesCaseId: "AF-CD-0001" },
      messages: [
        { id: "MSG-CD-001", senderId: "USR-CD-008821", type: "text", text: "安装后的柜门有轻微错位，我的电话是 138****6721，微信 ajz_user_8821。", status: "sent" },
        { id: "MSG-CD-002", senderId: "WRK-CD-0207", type: "text", text: "我会按平台整改单处理，不会线下加价。", status: "sent" }
      ],
      draft: "", sendAttempts: [], internalNotes: []
    },
    supportTicket: {
      id: "TICKET-CD-001", conversationId: "CONV-CD-001", afterSalesCaseId: "AF-CD-0001", status: "open", version: 2,
      ownerId: "ADM-CS-013", priority: "high", slaStatus: "running", summary: "安装柜门错位与线下收费风险核查", duplicateOf: null
    },
    afterSalesCase: {
      id: "AF-CD-0001", status: "evidence-review", version: 4, issueType: "installation-quality", riskLevel: "high",
      ownerId: "ADM-CS-013", createdBy: "USR-CD-008821", createdFrom: "customer", slaDueAt: "2026-08-03T18:00:00+08:00",
      references: {
        mainOrderId: "MO-CD-260802-01", merchantSubOrderId: "MSO-CD-01", orderItemId: "OI-CD-01", shipmentId: "SHP-CD-01",
        measurementTaskId: "MT-CD-0001", measurementReportId: "MR-CD-0001", workOrderId: "WO-0001", variationRequestId: "VAR-CD-0001",
        refundCaseId: "RF-CD-001", conversationId: "CONV-CD-001", supportTicketId: "TICKET-CD-001"
      },
      protectionClock: { status: "blocked-by-after-sales", days: 30, resumesAfterCaseClosure: true },
      evidence: [
        { id: "EVD-PROD-001", type: "product", complete: true, source: "platform", frozen: false },
        { id: "EVD-MEAS-001", type: "measurement", complete: true, source: "platform-measurement", frozen: false },
        { id: "EVD-INST-001", type: "installation", complete: true, source: "worker", frozen: false },
        { id: "EVD-CHAT-001", type: "chat", complete: true, source: "conversation", frozen: false }
      ],
      responsibilitySnapshotId: "RESP-SNAPSHOT-CD-001", warrantySnapshotId: "WARRANTY-V3", remedyId: null, disputeId: null
    },
    responsibilityAssessment: {
      id: "RESP-CD-001", caseId: "AF-CD-0001", version: 2, status: "draft", issueType: "installation-quality",
      allocations: { platform: 0, worker: 100, customer: 0, carrier: 0 }, ruleVersion: "RESP-RULE-V4", evidenceComplete: true,
      initiator: "ADM-CS-013", reviewer: null, opinion: "安装工艺偏差，师傅承担安装质量整改责任。"
    },
    remedy: {
      id: "REMEDY-CD-001", caseId: "AF-CD-0001", status: "draft", version: 1, type: "remediation",
      components: { refundCents: 0, compensationCents: 0, replacementCents: 0, repairCents: 68000, remediationCents: 68000 },
      totalImpactCents: 68000, responsibilityParty: "worker", userConfirmation: "pending", refundSourcePageId: "A-08-05",
      validUntil: "2026-08-09T23:59:59+08:00", necessaryVariationDecision: "paused-platform-review"
    },
    remediation: {
      id: "RR-CD-260802-02", caseId: "AF-CD-0001", workOrderId: "WO-REM-0001", acceptanceId: "ACCEPT-REM-0001",
      status: "assigned", roundNo: 1, maxRounds: 2, responseHours: 24, completionHours: 72, ownerId: "WRK-CD-0207",
      timeoutEscalation: "platform-dispute-review", evidenceComplete: true, version: 2, history: []
    },
    reacceptance: {
      id: "ACCEPT-REM-0001", caseId: "AF-CD-0001", remediationId: "RR-CD-260802-02", status: "pending-review", result: null,
      deadline: "2026-08-07T18:00:00+08:00", evidenceComplete: true, version: 1
    },
    warrantyPolicy: {
      id: "WARRANTY-V3", status: "published", version: 3, effectiveAt: "2026-08-01T00:00:00+08:00", city: "成都",
      category: "装配式柜体", productMonths: 24, accessoryMonths: 12, installationMonths: 12,
      coverage: ["商品质量", "安装工艺"], exclusions: ["用户自测尺寸错误", "人为损坏"], evidenceRequirements: ["订单", "问题照片", "责任快照"],
      responsibilityRules: { product: "platform", platformMeasurement: "platform", userSelfMeasurement: "customer", installation: "worker", delivery: "carrier" },
      draft: null, history: [{ version: 2, status: "retired", effectiveAt: "2026-01-01T00:00:00+08:00" }]
    },
    dispute: {
      id: "DSP-CD-001", caseId: "AF-CD-0001", status: "draft", version: 1, reviewerId: "ADM-RISK-021",
      evidenceFrozen: false, frozenEvidenceIds: [], freezeReferences: ["SET-WRK-CD-001", "AUTO-COMPLETE-CLOCK"],
      initiator: "ADM-CS-013", approver: null, opinion: "", conclusion: null, externalCollaboration: false
    },
    compensation: {
      id: "COMPEN-CD-001", caseId: "AF-CD-0001", status: "draft", sourceAmountCents: 68000, refundReferenceCents: 0,
      compensationCents: 30000, repairCents: 38000, responsibilityRate: 1, paidCents: 0, version: 1
    },
    recovery: {
      id: "RECOVERY-CD-001", caseId: "AF-CD-0001", party: "WRK-CD-0207", status: "draft", recoverableCents: 30000,
      collectedCents: 0, receivableCents: 0, frozenSettlementId: "SET-WRK-CD-001", insufficientPolicy: "receivable-and-manual-review", version: 1
    },
    riskEvent: { id: "RISK-AS-CD-001", caseId: "AF-CD-0001", type: "offline-extra-charge", status: "reviewing", ownerId: "ADM-RISK-021", settlementFrozen: true, evidenceIds: ["EVD-CHAT-001"] },
    exports: [], bulkResults: [], notifications: [], auditLog: [], idempotency: {},
    ui: { listState: {}, savedViews: [], lastMessage: "Stage 4D 客服与售后数据已重置", lastMutation: SEED_ID }
  };
}

function load() {
  try { const value = JSON.parse(localStorage.getItem(STORAGE_KEY)); return value?.seedId === SEED_ID ? value : seedState(); }
  catch { return seedState(); }
}
let state = load();
const listeners = new Set();
function persist() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); listeners.forEach((listener) => listener(clone(state))); }
function next(kind, prefix, width = 4) { state.counters[kind] = (state.counters[kind] || 0) + 1; return `${prefix}-${String(state.counters[kind]).padStart(width, "0")}`; }
function audit(action, entityId, detail) { const id = next("audit", "AUD-S4D", 5); state.auditLog.unshift({ id, action, entityId, detail, actor: state.actor.adminId, at: state.clock }); return id; }
function notify(role, entityId, text) { const id = next("notification", "NOTIFY-S4D", 5); state.notifications.unshift({ id, role, entityId, text, at: state.clock }); return id; }
const outcome = (message, detail = {}, duplicate = false, blocked = false) => ({ message, detail: clone(detail), duplicate, blocked });
const block = (message, detail = {}) => outcome(message, detail, false, true);
function mutate(controlId, message, mutator, options = {}) {
  if (options.idempotencyKey && state.idempotency[options.idempotencyKey]) return outcome(options.duplicateMessage || "重复提交已阻断，未生成第二个耐久对象或资金记录。", state.idempotency[options.idempotencyKey], true, true);
  const detail = mutator(state) || {}; state.revision += 1; state.ui.lastMessage = message; state.ui.lastMutation = detail.entityId || controlId;
  const auditId = audit(controlId, detail.entityId || controlId, message);
  for (const item of options.notifications || []) notify(item.role, item.entityId || detail.entityId, item.text);
  if (options.idempotencyKey) state.idempotency[options.idempotencyKey] = { ...detail, auditId, at: state.clock };
  persist(); return outcome(message, { ...detail, auditId });
}
const cents = (value) => Math.round(Number(value) * 100);

export const stage4dStore = {
  seedId: SEED_ID,
  get: () => clone(state),
  subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
  reset() { state = seedState(); persist(); return clone(state); },
  record(controlId, message, detail = {}) { return mutate(controlId, message, () => detail); },
  setListState(controlId, pageId, values = {}) {
    return mutate(controlId, "列表筛选、排序或分页已更新并持久化。", (draft) => {
      draft.ui.listState[pageId] = { query: values.query || "", status: values.status || "all", sort: values.sort || "sla-asc", page: Math.max(1, Number(values.page || 1)) };
      if (values.saveView) draft.ui.savedViews.push({ id: `VIEW-S4D-${draft.ui.savedViews.length + 1}`, pageId, ...draft.ui.listState[pageId] });
      return { entityId: `${pageId}:list`, ...draft.ui.listState[pageId] };
    });
  },
  assign(controlId, target, assignee, expectedVersion, permission = true) {
    const record = target === "ticket" ? state.supportTicket : target === "case" ? state.afterSalesCase : target === "remediation" ? state.remediation : target === "risk" ? state.riskEvent : state.conversation;
    if (!permission) return block("当前角色无认领或转派权限，对象保持原负责人。", { entityId: record.id });
    if (Number(expectedVersion) !== Number(record.version || 1)) return block("对象版本已变化，转派发生并发冲突；请刷新后重试。", { entityId: record.id, expectedVersion, actualVersion: record.version || 1 });
    if (!String(assignee || "").trim()) return block("必须选择新的负责人或班组。", { entityId: record.id });
    return mutate(controlId, "对象已认领或转派，SLA、通知与审计同步更新。", (draft) => {
      const current = target === "ticket" ? draft.supportTicket : target === "case" ? draft.afterSalesCase : target === "remediation" ? draft.remediation : target === "risk" ? draft.riskEvent : draft.conversation;
      if (target === "conversation") current.assignedTo = assignee; else if (target === "ticket") current.ownerId = assignee; else current.ownerId = assignee;
      current.version = (current.version || 1) + 1;
      return { entityId: current.id, assignee, version: current.version, target };
    }, { notifications: [{ role: assignee, entityId: record.id, text: "你收到一项新的客服或售后任务。" }] });
  },
  sendMessage(controlId, values = {}) {
    const text = String(values.text || "").trim(); const key = values.idempotencyKey || `send:${state.conversation.id}:${text}`;
    if (!text) return block("消息内容不能为空，草稿已保留。", { entityId: state.conversation.id, draft: state.conversation.draft });
    if (state.conversation.status === "closed") return block("会话已关闭，只可查看历史；请先重开会话。", { entityId: state.conversation.id, status: state.conversation.status });
    if (values.result === "failed") return mutate(controlId, "消息发送失败，原文与草稿已保留，可安全重试。", (draft) => {
      draft.conversation.draft = text; draft.conversation.sendAttempts.push({ id: `SEND-${draft.conversation.sendAttempts.length + 1}`, text, status: "failed-retryable", at: draft.clock });
      return { entityId: draft.conversation.id, status: "failed-retryable", draft: text, contactAllowed: true };
    });
    return mutate(controlId, "消息已写入会话时间线；手机号和微信号允许发送，敏感查看与导出仍受权限审计。", (draft) => {
      const id = next("message", "MSG-S4D"); draft.conversation.messages.push({ id, senderId: draft.actor.adminId, type: values.type || "text", text, status: "sent" });
      draft.conversation.draft = ""; draft.conversation.sendAttempts.push({ id: `SEND-${draft.conversation.sendAttempts.length + 1}`, messageId: id, status: "sent", at: draft.clock });
      return { entityId: id, conversationId: draft.conversation.id, status: "sent", messageCount: draft.conversation.messages.length, contactAllowed: true };
    }, { idempotencyKey: key, notifications: [{ role: "customer", entityId: state.conversation.id, text: "你有一条新的客服消息。" }] });
  },
  conversationAction(controlId, action, reason) {
    if (["close", "reopen"].includes(action) && !String(reason || "").trim()) return block("关闭或重开会话必须填写原因。", { entityId: state.conversation.id });
    if (action === "close" && state.conversation.status === "closed") return block("会话已经关闭，重复关闭已阻断。", { entityId: state.conversation.id });
    if (action === "reopen" && state.conversation.status !== "closed") return block("仅已关闭会话可重开。", { entityId: state.conversation.id });
    return mutate(controlId, action === "close" ? "会话已关闭，历史消息保留并继续可审计。" : action === "reopen" ? "会话已重开并恢复 SLA。" : "会话优先级、已读或内部备注已更新。", (draft) => {
      if (action === "close") draft.conversation.status = "closed";
      else if (action === "reopen") draft.conversation.status = "open";
      else if (action === "read") draft.conversation.unread = 0;
      else if (action === "priority") draft.conversation.priority = "urgent";
      else draft.conversation.internalNotes.push({ text: reason || action, actor: draft.actor.adminId, at: draft.clock });
      draft.conversation.version += 1; return { entityId: draft.conversation.id, status: draft.conversation.status, version: draft.conversation.version, action };
    });
  },
  createTicket(controlId, values = {}) {
    const summary = String(values.summary || values.reason || "").trim(); if (!summary) return block("创建客服工单必须填写处理摘要。", { entityId: state.conversation.id });
    return mutate(controlId, "客服工单已创建并与会话、订单和售后对象建立耐久关联。", (draft) => {
      draft.supportTicket.status = "open"; draft.supportTicket.summary = summary; draft.supportTicket.conversationId = draft.conversation.id;
      return { entityId: draft.supportTicket.id, conversationId: draft.conversation.id, afterSalesCaseId: draft.afterSalesCase.id, status: draft.supportTicket.status };
    }, { idempotencyKey: `ticket:${state.conversation.id}`, notifications: [{ role: "support", entityId: state.supportTicket.id, text: "客服工单已进入队列。" }] });
  },
  createAfterSales(controlId, values = {}) {
    const issueType = values.issueType || "installation-quality"; const evidence = String(values.reason || "").trim();
    if (!evidence) return block("创建售后案件必须填写问题与证据摘要。", { entityId: state.supportTicket.id });
    return mutate(controlId, "售后案件已建立并阻断 30 天自动确认；退款仍引用 A-08-05 唯一真源。", (draft) => {
      draft.afterSalesCase.issueType = issueType; draft.afterSalesCase.status = "evidence-review"; draft.afterSalesCase.protectionClock.status = "blocked-by-after-sales";
      draft.supportTicket.afterSalesCaseId = draft.afterSalesCase.id; draft.conversation.references.afterSalesCaseId = draft.afterSalesCase.id;
      return { entityId: draft.afterSalesCase.id, issueType, protectionClock: draft.afterSalesCase.protectionClock.status, refundSourcePageId: "A-08-05" };
    }, { idempotencyKey: `after-sales:${state.supportTicket.id}:${issueType}`, notifications: [{ role: "customer", entityId: state.afterSalesCase.id, text: "售后案件已受理。" }] });
  },
  assessResponsibility(controlId, values = {}) {
    const issueType = values.issueType || state.responsibilityAssessment.issueType;
    const rules = { "product-quality": { platform: 100, worker: 0, customer: 0, carrier: 0 }, "platform-measurement": { platform: 100, worker: 0, customer: 0, carrier: 0 }, "user-self-measurement": { platform: 0, worker: 0, customer: 100, carrier: 0 }, "installation-quality": { platform: 0, worker: 100, customer: 0, carrier: 0 }, "delivery-damage": { platform: 0, worker: 0, customer: 0, carrier: 100 } };
    const allocations = values.useRule !== false ? rules[issueType] : { platform: Number(values.platform || 0), worker: Number(values.worker || 0), customer: Number(values.customer || 0), carrier: Number(values.carrier || 0) };
    if (!values.permission) return block("当前角色无责任判定权限。", { entityId: state.responsibilityAssessment.id });
    if (values.selfApprove) return block("责任判定发起人不得自审，必须由第二名授权人员复核。", { entityId: state.responsibilityAssessment.id });
    if (!values.evidenceComplete) return block("证据不足：责任判定不得提交，已保留补证清单。", { entityId: state.responsibilityAssessment.id });
    if (Object.values(allocations).reduce((a, b) => a + b, 0) !== 100) return block("多方责任比例合计必须为 100%。", { entityId: state.responsibilityAssessment.id, allocations });
    return mutate(controlId, "责任判定已按不可变快照与证据形成，并进入双人复核。", (draft) => {
      draft.responsibilityAssessment.issueType = issueType; draft.responsibilityAssessment.allocations = allocations; draft.responsibilityAssessment.evidenceComplete = true;
      draft.responsibilityAssessment.status = values.finalize ? "approved" : "pending-review"; draft.responsibilityAssessment.reviewer = values.finalize ? "ADM-RISK-021" : null; draft.responsibilityAssessment.version += 1;
      return { entityId: draft.responsibilityAssessment.id, issueType, allocations, status: draft.responsibilityAssessment.status, ruleVersion: draft.responsibilityAssessment.ruleVersion };
    }, { idempotencyKey: values.finalize ? `responsibility:${state.responsibilityAssessment.id}:${state.responsibilityAssessment.version}` : undefined });
  },
  setRemedy(controlId, values = {}) {
    const type = values.remedyType || "remediation"; const source = cents(values.sourceAmount || 680); const refund = cents(values.refund || 0); const compensation = cents(values.compensation || 300); const repair = cents(values.repair || 380);
    if (![source, refund, compensation, repair].every(Number.isSafeInteger) || [source, refund, compensation, repair].some((v) => v < 0)) return block("处理方案金额必须精确到分且不能为负。", { entityId: state.remedy.id });
    if (refund + compensation + repair > source) return block("退款、赔付和维修金额超过责任来源金额，金额守恒校验未通过。", { entityId: state.remedy.id, source, allocated: refund + compensation + repair });
    if (!String(values.reason || "").trim()) return block("处理方案必须填写责任与适用性说明。", { entityId: state.remedy.id });
    return mutate(controlId, "售后处理方案已保存；退款、履约、整改和赔付分别引用各自唯一真源。", (draft) => {
      draft.remedy.type = type; draft.remedy.status = "pending-approval"; draft.remedy.components.refundCents = refund; draft.remedy.components.compensationCents = compensation; draft.remedy.components.repairCents = repair;
      draft.remedy.totalImpactCents = refund + compensation + repair; draft.remedy.version += 1; draft.afterSalesCase.remedyId = draft.remedy.id;
      return { entityId: draft.remedy.id, type, sourceAmountCents: source, totalImpactCents: draft.remedy.totalImpactCents, refundSourcePageId: draft.remedy.refundSourcePageId, necessaryVariationDecision: draft.remedy.necessaryVariationDecision };
    });
  },
  remediationAction(controlId, values = {}) {
    const action = values.remediationAction || "remind";
    if (!values.permission) return block("当前角色无整改调度权限。", { entityId: state.remediation.id });
    if (action === "new-round" && state.remediation.roundNo >= state.remediation.maxRounds) return block("整改轮次已达上限，必须升级平台争议复核。", { entityId: state.remediation.id, roundNo: state.remediation.roundNo, maxRounds: state.remediation.maxRounds });
    if (action === "reaccept" && !state.remediation.evidenceComplete) return block("整改证据不完整，不能发起再次验收。", { entityId: state.remediation.id });
    return mutate(controlId, action === "timeout" ? "整改已超时并升级平台复核。" : action === "new-round" ? "新的整改轮次已建立并保留上一轮证据。" : action === "reaccept" ? "整改已提交再次验收，用户与运营可查看同一 Acceptance。" : "整改任务已催办并记录通知。", (draft) => {
      if (action === "timeout") { draft.remediation.status = "escalated-dispute"; draft.dispute.status = "evidence-collection"; }
      else if (action === "new-round") { draft.remediation.history.push({ roundNo: draft.remediation.roundNo, status: draft.remediation.status, at: draft.clock }); draft.remediation.roundNo += 1; draft.remediation.status = "assigned"; }
      else if (action === "reaccept") { draft.remediation.status = "awaiting-reacceptance"; draft.reacceptance.status = "pending-review"; }
      draft.remediation.version += 1;
      return { entityId: draft.remediation.id, workOrderId: draft.remediation.workOrderId, acceptanceId: draft.remediation.acceptanceId, status: draft.remediation.status, roundNo: draft.remediation.roundNo, maxRounds: draft.remediation.maxRounds };
    }, { notifications: [{ role: "worker", entityId: state.remediation.workOrderId, text: "整改任务状态已更新。" }, { role: "customer", entityId: state.reacceptance.id, text: "整改与再次验收状态已更新。" }] });
  },
  reaccept(controlId, values = {}) {
    const decision = values.decision || "pass";
    if (!values.evidenceComplete) return block("再次验收证据不完整，不能形成结论。", { entityId: state.reacceptance.id });
    if (state.reacceptance.status === "passed") return block("再次验收已通过，重复提交已阻断。", { entityId: state.reacceptance.id });
    return mutate(controlId, decision === "pass" ? "再次验收已通过，售后进入结案复核。" : decision === "fail" ? "再次验收未通过，回流下一轮整改或争议升级。" : "用户未响应，保持自动确认阻断并进入人工处理。", (draft) => {
      draft.reacceptance.result = decision; draft.reacceptance.version += 1;
      if (decision === "pass") { draft.reacceptance.status = "passed"; draft.remediation.status = "completed"; draft.afterSalesCase.status = "closure-review"; }
      else if (decision === "fail" && draft.remediation.roundNo < draft.remediation.maxRounds) { draft.reacceptance.status = "failed-next-round"; draft.remediation.status = "needs-next-round"; }
      else { draft.reacceptance.status = "escalated-dispute"; draft.dispute.status = "evidence-collection"; }
      return { entityId: draft.reacceptance.id, status: draft.reacceptance.status, remediationStatus: draft.remediation.status, disputeStatus: draft.dispute.status, protectionClock: draft.afterSalesCase.protectionClock.status };
    }, { idempotencyKey: decision === "pass" ? `reaccept:${state.reacceptance.id}:${state.reacceptance.version}` : undefined });
  },
  warrantyAction(controlId, values = {}) {
    const action = values.warrantyAction || "draft"; const effectiveAt = values.effectiveAt || "2026-09-01T00:00:00+08:00";
    if (!values.permission) return block("当前角色无质保规则发布权限。", { entityId: state.warrantyPolicy.id });
    if (!String(values.reason || "").trim()) return block("质保版本操作必须填写变更原因。", { entityId: state.warrantyPolicy.id });
    if (action === "publish" && new Date(effectiveAt).getTime() <= new Date(state.warrantyPolicy.effectiveAt).getTime()) return block("新版本生效时间必须晚于当前已发布版本。", { entityId: state.warrantyPolicy.id, effectiveAt });
    return mutate(controlId, action === "publish" ? "质保规则新版本已发布，历史订单继续引用原快照。" : action === "rollback" ? "质保规则已回滚并保留版本历史。" : "质保规则草稿已保存。", (draft) => {
      if (action === "publish") { draft.warrantyPolicy.history.unshift({ version: draft.warrantyPolicy.version, status: "retired", effectiveAt: draft.warrantyPolicy.effectiveAt }); draft.warrantyPolicy.version += 1; draft.warrantyPolicy.id = `WARRANTY-V${draft.warrantyPolicy.version}`; draft.warrantyPolicy.effectiveAt = effectiveAt; draft.warrantyPolicy.status = "published"; draft.warrantyPolicy.draft = null; }
      else if (action === "rollback") { const previous = draft.warrantyPolicy.history[0]; draft.warrantyPolicy.status = "rolled-back"; draft.warrantyPolicy.effectiveAt = previous?.effectiveAt || draft.warrantyPolicy.effectiveAt; }
      else draft.warrantyPolicy.draft = { version: draft.warrantyPolicy.version + 1, effectiveAt, reason: values.reason };
      return { entityId: draft.warrantyPolicy.id, status: draft.warrantyPolicy.status, version: draft.warrantyPolicy.version, effectiveAt: draft.warrantyPolicy.effectiveAt, historicalSnapshotPreserved: true };
    }, { idempotencyKey: action === "publish" ? `warranty:${state.warrantyPolicy.version + 1}:${effectiveAt}` : undefined });
  },
  disputeAction(controlId, values = {}) {
    const action = values.disputeAction || "freeze";
    if (!values.permission) return block("当前角色无争议复核权限。", { entityId: state.dispute.id });
    if (values.selfApprove) return block("争议复核发起人不得自审，必须双人复核。", { entityId: state.dispute.id });
    if (!String(values.reason || "").trim()) return block("争议处理必须填写证据与复核意见。", { entityId: state.dispute.id });
    if (["decide", "close"].includes(action) && !state.dispute.evidenceFrozen) return block("争议证据尚未冻结，不能形成结论或关闭案卷。", { entityId: state.dispute.id });
    return mutate(controlId, action === "freeze" ? "争议证据已冻结，后续新增材料作为新版本留痕。" : action === "reopen" ? "争议案卷已重开并恢复复核 SLA。" : action === "close" ? "争议复核已关闭，结论与冻结引用完整留痕。" : "平台复核建议已形成并进入双人审批。", (draft) => {
      if (action === "freeze") { draft.dispute.evidenceFrozen = true; draft.dispute.frozenEvidenceIds = draft.afterSalesCase.evidence.map((item) => item.id); draft.afterSalesCase.evidence.forEach((item) => { item.frozen = true; }); draft.dispute.status = "reviewing"; }
      else if (action === "reopen") draft.dispute.status = "reviewing";
      else if (action === "close") { draft.dispute.status = "closed"; draft.dispute.conclusion = values.reason; }
      else { draft.dispute.status = "pending-dual-approval"; draft.dispute.opinion = values.reason; }
      draft.dispute.version += 1; draft.afterSalesCase.disputeId = draft.dispute.id;
      return { entityId: draft.dispute.id, status: draft.dispute.status, evidenceFrozen: draft.dispute.evidenceFrozen, frozenEvidenceIds: draft.dispute.frozenEvidenceIds, freezeReferences: draft.dispute.freezeReferences };
    });
  },
  compensationAction(controlId, values = {}) {
    const source = cents(values.sourceAmount || 680); const compensation = cents(values.compensation || 300); const repair = cents(values.repair || 380); const collected = cents(values.collected || 0);
    if (![source, compensation, repair, collected].every(Number.isSafeInteger) || [source, compensation, repair, collected].some((v) => v < 0)) return block("赔付与追偿金额必须精确到分且不能为负。", { entityId: state.compensation.id });
    if (compensation + repair !== source) return block("用户赔付、维修与责任来源金额不守恒，不能提交复核。", { entityId: state.compensation.id, source, allocated: compensation + repair });
    if (collected > compensation) return block("已追偿金额不能超过责任方应追偿金额。", { entityId: state.recovery.id });
    if (!values.permission) return block("当前角色无赔付/追偿复核权限。", { entityId: state.compensation.id });
    return mutate(controlId, "赔付与责任方追偿已按同一金额来源建立，应收不足、结算冻结和冲正均可追溯。", (draft) => {
      draft.compensation.sourceAmountCents = source; draft.compensation.compensationCents = compensation; draft.compensation.repairCents = repair; draft.compensation.status = "pending-review"; draft.compensation.version += 1;
      draft.recovery.recoverableCents = compensation; draft.recovery.collectedCents = collected; draft.recovery.receivableCents = compensation - collected; draft.recovery.status = draft.recovery.receivableCents > 0 ? "receivable-manual-review" : "recovered"; draft.recovery.version += 1;
      return { entityId: draft.compensation.id, recoveryId: draft.recovery.id, sourceAmountCents: source, allocatedCents: compensation + repair, receivableCents: draft.recovery.receivableCents, frozenSettlementId: draft.recovery.frozenSettlementId, conserved: true };
    }, { idempotencyKey: `compensation:${state.compensation.id}:${source}:${compensation}:${repair}:${collected}` });
  },
  ticketAction(controlId, values = {}) {
    const action = values.ticketAction || "update";
    if (!values.permission) return block("当前角色无客服工单处置权限。", { entityId: state.supportTicket.id });
    if (["close", "reopen", "resolve"].includes(action) && !String(values.reason || "").trim()) return block("工单状态变更必须填写处理结论。", { entityId: state.supportTicket.id });
    if (action === "close" && state.supportTicket.status === "closed") return block("工单已关闭，重复关闭已阻断。", { entityId: state.supportTicket.id });
    return mutate(controlId, action === "close" ? "客服工单已关闭，关联会话和售后记录保留。" : action === "reopen" ? "客服工单已重开并恢复 SLA。" : action === "resolve" ? "客服工单已标记解决，等待关闭确认。" : "客服工单摘要、优先级或协同信息已更新。", (draft) => {
      if (action === "close") draft.supportTicket.status = "closed"; else if (action === "reopen") draft.supportTicket.status = "open"; else if (action === "resolve") draft.supportTicket.status = "resolved"; else draft.supportTicket.summary = values.reason || draft.supportTicket.summary;
      draft.supportTicket.version += 1; return { entityId: draft.supportTicket.id, status: draft.supportTicket.status, version: draft.supportTicket.version, conversationId: draft.supportTicket.conversationId, afterSalesCaseId: draft.supportTicket.afterSalesCaseId };
    });
  },
  bulkAction(controlId, permission = true) {
    if (!permission) return block("当前角色无批量分配权限。", { entityId: `${controlId}:bulk` });
    return mutate(controlId, "批量任务仅处理合格项，不合格项保留原因和恢复路径。", (draft) => {
      const id = next("bulk", "BULK-S4D"); const record = { id, selected: 4, eligible: 2, succeeded: 2, failed: 2, failures: [{ objectId: "CONV-CD-LOCKED", reason: "已被其他客服认领" }, { objectId: "AF-CD-NO-EVIDENCE", reason: "证据不足" }] };
      draft.bulkResults.push(record); return { entityId: id, ...record };
    }, { idempotencyKey: `bulk:${controlId}` });
  },
  exportSimulation(controlId, scope) {
    return mutate(controlId, "脱敏导出已进入本地模拟队列，并记录敏感字段访问审计。", (draft) => {
      const id = next("export", "EXPORT-S4D"); draft.exports.push({ id, scope, status: "local-simulation", masked: true }); return { entityId: id, scope, masked: true };
    }, { idempotencyKey: `export:${controlId}:${scope}` });
  }
};

globalThis.__AIJIAZHUANG_STAGE4D_STORE__ = stage4dStore;
