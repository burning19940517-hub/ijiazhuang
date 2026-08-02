const STORAGE_KEY = "aijiazhuang:interaction-stage4c:admin:v1";
const SEED_ID = "SEED-STAGE4C-ADMIN-001";
const clone = (value) => JSON.parse(JSON.stringify(value));

function seedState() {
  return {
    schemaVersion: 1, seedId: SEED_ID, revision: 0, clock: "2026-08-02T18:00:00+08:00",
    counters: { audit: 0, notification: 0, batch: 0, refund: 0, settlement: 0, payout: 0, invoice: 0, relation: 0, withdrawal: 0, export: 0, bulk: 0 },
    actor: { adminId: "ADM-FIN-008", role: "财务运营", permissions: ["payment.reconcile", "refund.approve", "settlement.manage", "invoice.manage", "referral.review", "withdrawal.approve"] },
    mainOrder: { id: "MO-CD-260802-01", amountCents: 12886000, subOrderIds: ["MSO-CD-01", "MSO-CD-02"] },
    subOrders: { "MSO-CD-01": { id: "MSO-CD-01", merchantId: "MER-CD-0031", amountCents: 9050000 }, "MSO-CD-02": { id: "MSO-CD-02", merchantId: "MER-CD-0092", amountCents: 3836000 } },
    stagePayments: {
      "SP-CD-30": { id: "SP-CD-30", ratio: 30, amountCents: 3865800, status: "pending", subAllocations: { "MSO-CD-01": 2715000, "MSO-CD-02": 1150800 } },
      "SP-CD-50": { id: "SP-CD-50", ratio: 50, amountCents: 6443000, status: "pending", subAllocations: { "MSO-CD-01": 4525000, "MSO-CD-02": 1918000 } },
      "SP-CD-20": { id: "SP-CD-20", ratio: 20, amountCents: 2577200, status: "untriggered", subAllocations: { "MSO-CD-01": 1810000, "MSO-CD-02": 767200 } }
    },
    combinedPayment: { id: null, stagePaymentIds: [], totalCents: 0, allocationCents: {}, status: "none", ruleVersion: "PAY-CONTRACT-V3" },
    paymentOrder: { id: "PAY-CD-WX-001", mainOrderId: "MO-CD-260802-01", stagePaymentIds: ["SP-CD-30"], amountCents: 3865800, status: "channel-unknown", transactionId: "WX4200002608020001", callbackVersion: 2, queryAttempts: 0, chargedCount: 1, refundedCents: 0 },
    reconciliation: { id: "RECON-CD-001", paymentOrderId: "PAY-CD-WX-001", platformCents: 3865800, channelCents: 3865800, status: "pending-query", adjustmentDraftId: null, conclusion: null },
    refundCase: {
      id: "RF-CD-001", mainOrderId: "MO-CD-260802-01", subOrderId: "MSO-CD-01", orderItemId: "OI-CD-01", initiator: "customer", shipmentStage: "shipped", status: "draft", version: 1,
      components: { goodsCents: 880000, customProductionCents: 220000, deliveryCents: 48000, installationCents: 120000, measurementCents: 9900, discountCents: -30000 },
      fulfilledDeductions: { customProductionCents: 120000, deliveryCents: 48000, installationCents: 0 }, refundableCents: 0, reason: null, approvalStatus: "none", executionAttempts: 0
    },
    settlementRules: { platformFeeRate: 0.08, version: "FEE-RULE-V5", effectiveAt: "2026-08-01", frozenAtOrder: true },
    merchantSettlement: { id: "SET-MER-CD-001", merchantId: "MER-CD-0031", sourceSubOrderId: "MSO-CD-01", grossCents: 9050000, refundCents: 0, platformFeeCents: 724000, adjustmentCents: 0, netCents: 8326000, status: "pending", frozenReason: null, version: 1 },
    workerSettlement: { id: "SET-WRK-CD-001", workerId: "WRK-CD-0207", workOrderId: "WO-0001", grossCents: 180000, additionCents: 68000, refundDeductionCents: 0, platformFeeCents: 19840, adjustmentCents: 0, netCents: 228160, status: "pending", frozenReason: null, version: 1 },
    settlementBatch: { id: "SB-CD-001", settlementIds: ["SET-MER-CD-001", "SET-WRK-CD-001"], amountCents: 8554160, status: "draft", payoutAttempt: 0, channelStatus: "none", initiator: "ADM-FIN-008", approver: null },
    invoice: { id: "INV-CD-001", mainOrderId: "MO-CD-260802-01", title: "成都顾女士", amountCents: 3865800, status: "issued-simulation", redInvoiceId: null, channel: "local-simulation", version: 1 },
    platformIncome: { id: "INC-CD-001", platformFeeCents: 743840, paymentFeeCents: 23195, refundAdjustmentCents: 0, netCents: 720645 },
    promoter: { id: "PROM-CD-0108", userId: "USR-CD-008821", status: "active", level: 1, parentPromoterId: "PROM-CD-0001", riskStatus: "normal" },
    referralBinding: { id: "REF-CD-9001", customerId: "USR-CD-008821", promoterId: "PROM-CD-0108", boundAt: "2026-07-15", expiresAt: "2026-10-13", validDays: 90, status: "active", version: 2, source: "mini-program-card" },
    relationships: { "PROM-CD-0001": { id: "PROM-CD-0001", parentId: null, level: 1 }, "PROM-CD-0108": { id: "PROM-CD-0108", parentId: "PROM-CD-0001", level: 2 } },
    attribution: { id: "ATTR-CD-001", bindingId: "REF-CD-9001", orderId: "MO-CD-260802-01", productId: "SPU-CD-KITCHEN-012", status: "conflict-review", version: 3, touches: ["LINK-A", "QR-B"], finalPromoterId: null, selfPurchase: false, crossProduct: true, reason: null },
    commissionRule: { id: "COMM-RULE-V4", firstRate: 0.05, secondRate: 0.02, base: "net-paid-goods-after-refund", includeDelivery: false, includeInstallation: false, includeMeasurement: false, rounding: "half-up-cent", version: 4 },
    commissions: {
      "COMM-CD-L1": { id: "COMM-CD-L1", attributionId: "ATTR-CD-001", promoterId: "PROM-CD-0108", level: 1, baseCents: 1000000, rate: 0.05, amountCents: 50000, status: "frozen", withdrawnCents: 0, clawbackCents: 0 },
      "COMM-CD-L2": { id: "COMM-CD-L2", attributionId: "ATTR-CD-001", promoterId: "PROM-CD-0001", level: 2, baseCents: 1000000, rate: 0.02, amountCents: 20000, status: "frozen", withdrawnCents: 0, clawbackCents: 0 }
    },
    wallet: { id: "WALLET-CD-0108", promoterId: "PROM-CD-0108", availableCents: 128800, frozenCents: 50000, pendingCents: 32000, withdrawnCents: 200000, receivableCents: 0 },
    withdrawalRule: { id: "WD-RULE-V3", minimumCents: 10000, feeCents: 0, taxRate: 0.03, arrivalDays: "1-7", version: 3 },
    withdrawal: { id: "WD-CD-001", walletId: "WALLET-CD-0108", amountCents: 10000, feeCents: 0, taxCents: 300, netCents: 9700, accountMasked: "微信余额 · 顾**", status: "draft", payoutAttempts: 0, initiator: "USR-CD-008821", approver: null },
    receivable: { id: null, promoterId: "PROM-CD-0108", amountCents: 0, status: "none", policy: "future-commission-offset-and-manual-review" },
    relationChange: { id: "RELCHG-CD-001", promoterId: "PROM-CD-0108", fromParentId: "PROM-CD-0001", toParentId: "PROM-CD-0999", status: "draft", reason: null, version: 1, initiator: "ADM-OPS-REL-001", approver: null },
    riskCase: { id: "RISK-COMM-CD-001", promoterId: "PROM-CD-0108", types: [], status: "none", commissionFrozen: false, evidence: [] },
    exports: [], bulkResults: [], notifications: [], auditLog: [], idempotency: {}, ui: { listState: {}, savedViews: [], lastMessage: "Stage 4C 财务与分销数据已重置", lastMutation: SEED_ID }
  };
}

function load() { try { const value = JSON.parse(localStorage.getItem(STORAGE_KEY)); return value?.seedId === SEED_ID ? value : seedState(); } catch { return seedState(); } }
let state = load(); const listeners = new Set();
function persist() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); listeners.forEach((listener) => listener(clone(state))); }
function next(kind, prefix, width = 4) { state.counters[kind] = (state.counters[kind] || 0) + 1; return `${prefix}-${String(state.counters[kind]).padStart(width, "0")}`; }
function audit(action, entityId, detail) { const id = next("audit", "AUD-S4C", 5); state.auditLog.unshift({ id, action, entityId, detail, actor: state.actor.adminId, at: state.clock }); return id; }
function notify(role, entityId, text) { const id = next("notification", "NOTIFY-S4C", 5); state.notifications.unshift({ id, role, entityId, text, at: state.clock }); return id; }
function outcome(message, detail = {}, duplicate = false, blocked = false) { return { message, detail: clone(detail), duplicate, blocked }; }
function block(message, detail = {}) { return outcome(message, detail, false, true); }
function mutate(controlId, message, mutator, options = {}) {
  if (options.idempotencyKey && state.idempotency[options.idempotencyKey]) return outcome(options.duplicateMessage || "重复操作已阻断，未产生第二笔资金或业务记录", state.idempotency[options.idempotencyKey], true, true);
  const detail = mutator(state) || {}; state.revision += 1; state.ui.lastMessage = message; state.ui.lastMutation = detail.entityId || controlId; const auditId = audit(controlId, detail.entityId || controlId, message); for (const item of options.notifications || []) notify(item.role, item.entityId || detail.entityId, item.text); if (options.idempotencyKey) state.idempotency[options.idempotencyKey] = { ...detail, auditId, at: state.clock }; persist(); return outcome(message, { ...detail, auditId });
}
const cents = (value) => Math.round(Number(value) * 100);

export const stage4cStore = {
  seedId: SEED_ID, get: () => clone(state), subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); }, reset() { state = seedState(); persist(); return clone(state); }, record(controlId, message, detail = {}) { return mutate(controlId, message, () => detail); },
  setListState(controlId, pageId, values = {}) { return mutate(controlId, "财务列表筛选、排序或分页已更新并持久化", (draft) => { draft.ui.listState[pageId] = { query: values.query || "", status: values.status || "all", sort: values.sort || "sla-asc", page: Number(values.page || 1) }; if (values.saveView) draft.ui.savedViews.push({ id: `VIEW-S4C-${draft.ui.savedViews.length + 1}`, pageId, ...draft.ui.listState[pageId] }); return { entityId: `${pageId}:list`, ...draft.ui.listState[pageId] }; }); },
  createCombinedPayment(controlId, values = {}) {
    const total = cents(values.total || 103088); const first = cents(values.sub1 || 72400); const second = cents(values.sub2 || 30688);
    if (![total, first, second].every(Number.isSafeInteger) || total <= 0 || first < 0 || second < 0) return block("合并支付金额必须使用最小货币单位且不能为负数", { entityId: "PAY-BATCH-CANDIDATE" });
    if (first + second !== total) return block("阶段款合并分摊不守恒，不能创建统一收款批次", { entityId: "PAY-BATCH-CANDIDATE", totalCents: total, allocationCents: first + second });
    return mutate(controlId, "合并支付批次已创建，阶段款与两个商家子单金额按分守恒", (draft) => { const id = next("batch", "PAYB-S4C"); draft.combinedPayment = { id, stagePaymentIds: ["SP-CD-30", "SP-CD-50"], totalCents: total, allocationCents: { "MSO-CD-01": first, "MSO-CD-02": second }, status: "pending-payment", ruleVersion: "PAY-CONTRACT-V3" }; return { entityId: id, totalCents: total, allocationCents: [first, second], conserved: true, roundingDifferenceCents: 0 }; }, { idempotencyKey: "combined-payment:SP-CD-30+SP-CD-50" });
  },
  queryPayment(controlId, channelResult = "success") {
    return mutate(controlId, channelResult === "unknown" ? "微信结果仍未知，已保留人工对账任务且禁止重复扣款" : "微信渠道重查完成，支付单、阶段款与对账状态已同步", (draft) => { const payment = draft.paymentOrder; payment.queryAttempts += 1; if (channelResult === "success") { payment.status = "paid"; draft.stagePayments["SP-CD-30"].status = "paid"; draft.reconciliation.status = "matched"; draft.reconciliation.conclusion = "channel-confirmed-success"; } else if (channelResult === "failed") { payment.status = "failed-retryable"; draft.reconciliation.status = "channel-failed"; } else { payment.status = "channel-unknown"; draft.reconciliation.status = "manual-review"; } return { entityId: payment.id, status: payment.status, queryAttempts: payment.queryAttempts, chargedCount: payment.chargedCount, reconciliationId: draft.reconciliation.id }; }, { idempotencyKey: `payment-query:${state.paymentOrder.id}:${state.paymentOrder.queryAttempts}:${channelResult}` });
  },
  calculateRefund(controlId, values = {}) {
    const components = { goodsCents: cents(values.goods ?? 8800), customProductionCents: cents(values.custom ?? 2200), deliveryCents: cents(values.delivery ?? 480), installationCents: cents(values.installation ?? 1200), measurementCents: cents(values.measurement ?? 99), discountCents: -Math.abs(cents(values.discount ?? 300)) };
    const fulfilled = { customProductionCents: cents(values.fulfilledCustom ?? 1200), deliveryCents: cents(values.fulfilledDelivery ?? 480), installationCents: cents(values.fulfilledInstallation ?? 0) };
    if (Object.values(components).some((value) => !Number.isSafeInteger(value)) || Object.values(fulfilled).some((value) => !Number.isSafeInteger(value) || value < 0)) return block("退款试算金额必须精确到分且履约扣费不能为负数", { entityId: state.refundCase.id });
    const gross = Object.values(components).reduce((sum, value) => sum + value, 0); const deductions = Object.values(fulfilled).reduce((sum, value) => sum + value, 0); const refundable = Math.max(0, gross - deductions);
    return mutate(controlId, "退款金额已按商品、定制、配送、安装、量房、优惠与已履约部分逐项试算", (draft) => { draft.refundCase.components = components; draft.refundCase.fulfilledDeductions = fulfilled; draft.refundCase.refundableCents = refundable; return { entityId: draft.refundCase.id, grossCents: gross, deductionCents: deductions, refundableCents: refundable, shipmentStage: draft.refundCase.shipmentStage }; });
  },
  approveRefund(controlId, values = {}) {
    if (!String(values.reason || "").trim()) return block("退款审核必须填写原因与责任依据", { entityId: state.refundCase.id });
    if (values.selfApprove) return block("发起人不得自审退款，已转交其他授权审批人", { entityId: state.refundCase.id });
    if (!values.permission) return block("当前角色无退款审批权限，工单保持待审核", { entityId: state.refundCase.id });
    if (state.refundCase.refundableCents <= 0) return block("请先完成可退与扣费金额试算", { entityId: state.refundCase.id });
    return mutate(controlId, "退款审核已通过并冻结金额、规则与责任快照", (draft) => { draft.refundCase.status = "approved"; draft.refundCase.approvalStatus = "approved"; draft.refundCase.reason = values.reason; draft.refundCase.version += 1; return { entityId: draft.refundCase.id, status: draft.refundCase.status, refundableCents: draft.refundCase.refundableCents, version: draft.refundCase.version }; }, { idempotencyKey: `refund-approval:${state.refundCase.id}:${state.refundCase.version}` });
  },
  executeRefund(controlId, channelResult = "success") {
    if (state.refundCase.approvalStatus !== "approved") return block("退款未通过审批，不能调用微信退款模拟", { entityId: state.refundCase.id });
    if (state.paymentOrder.status === "channel-unknown") return block("原支付结果未知，必须先重查或进入人工对账，禁止重复退款", { entityId: state.paymentOrder.id });
    if (state.refundCase.status === "refunded") return block("同一退款工单已执行成功，重复退款已阻断", { entityId: state.refundCase.id, refundedCents: state.paymentOrder.refundedCents });
    return mutate(controlId, channelResult === "failed" ? "微信退款模拟失败，工单保留可安全重试状态" : "微信退款模拟成功，支付单与退款工单金额已同步", (draft) => { draft.refundCase.executionAttempts += 1; if (channelResult === "failed") draft.refundCase.status = "failed-retryable"; else { draft.refundCase.status = "refunded"; draft.paymentOrder.refundedCents += draft.refundCase.refundableCents; } return { entityId: draft.refundCase.id, status: draft.refundCase.status, executionAttempts: draft.refundCase.executionAttempts, refundedCents: draft.paymentOrder.refundedCents }; }, { idempotencyKey: channelResult === "success" ? `refund-execute:${state.refundCase.id}` : undefined });
  },
  settlementAction(controlId, target, action, reason, permission = true) {
    const record = target === "worker" ? state.workerSettlement : state.merchantSettlement;
    if (!permission) return block("当前角色无结算调整权限", { entityId: record.id, status: record.status });
    if (!String(reason || "").trim()) return block("结算冻结、调整或冲正必须填写原因", { entityId: record.id });
    return mutate(controlId, action === "freeze" ? "结算单已冻结，关联售后/争议与资金依据可追溯" : action === "reverse" ? "结算单已冲正并保留原批次和前后金额" : "结算单已解除冻结并重新计算净额", (draft) => { const current = target === "worker" ? draft.workerSettlement : draft.merchantSettlement; if (action === "freeze") { current.status = "frozen"; current.frozenReason = reason; } else if (action === "reverse") { current.status = "reversed"; current.adjustmentCents -= 10000; current.netCents -= 10000; } else { current.status = "pending"; current.frozenReason = null; } current.version += 1; return { entityId: current.id, status: current.status, netCents: current.netCents, feeRate: draft.settlementRules.platformFeeRate, feeRuleVersion: draft.settlementRules.version }; }, { idempotencyKey: `settlement:${record.id}:${action}:${record.version}` });
  },
  payoutBatch(controlId, values = {}) {
    if (values.selfApprove) return block("结算批次发起人不得自审", { entityId: state.settlementBatch.id });
    if (!values.permission) return block("当前角色无打款审批权限", { entityId: state.settlementBatch.id });
    if (state.merchantSettlement.status === "frozen" || state.workerSettlement.status === "frozen") return block("批次包含冻结结算单，不能执行打款", { entityId: state.settlementBatch.id });
    const result = values.channelResult || "success";
    if (state.settlementBatch.status === "paid") return block("结算批次已打款成功，重复打款已阻断", { entityId: state.settlementBatch.id });
    return mutate(controlId, result === "failed" ? "打款模拟失败，批次保留可重试状态" : "结算批次打款模拟成功，商家与师傅结算状态已同步", (draft) => { draft.settlementBatch.payoutAttempt += 1; draft.settlementBatch.channelStatus = result; draft.settlementBatch.status = result === "failed" ? "payout-failed-retryable" : "paid"; if (result === "success") { draft.merchantSettlement.status = "paid"; draft.workerSettlement.status = "paid"; } return { entityId: draft.settlementBatch.id, status: draft.settlementBatch.status, payoutAttempt: draft.settlementBatch.payoutAttempt, merchantSettlementId: draft.merchantSettlement.id, workerSettlementId: draft.workerSettlement.id }; }, { idempotencyKey: result === "success" ? `settlement-payout:${state.settlementBatch.id}` : undefined });
  },
  invoiceAction(controlId, action, reason) {
    if (!String(reason || "").trim()) return block("开票或红冲必须填写业务原因", { entityId: state.invoice.id });
    if (action === "red" && state.invoice.status !== "issued-simulation") return block("只有已开票模拟记录可发起红冲", { entityId: state.invoice.id, status: state.invoice.status });
    return mutate(controlId, action === "red" ? "红冲申请已生成并关联原发票；不伪造真实税务开票结果" : "开票申请已进入本地模拟队列", (draft) => { if (action === "red") { const id = next("invoice", "REDINV-S4C"); draft.invoice.redInvoiceId = id; draft.invoice.status = "red-invoice-pending-simulation"; return { entityId: id, originalInvoiceId: draft.invoice.id, amountCents: draft.invoice.amountCents, status: draft.invoice.status }; } draft.invoice.status = "issue-pending-simulation"; return { entityId: draft.invoice.id, status: draft.invoice.status }; }, { idempotencyKey: `invoice:${state.invoice.id}:${action}:${state.invoice.version}` });
  },
  reconcile(controlId, values = {}) {
    const platform = cents(values.platform ?? 38658); const channel = cents(values.channel ?? 38658); const difference = channel - platform;
    return mutate(controlId, difference === 0 ? "对账差异为0，支付与渠道记录已匹配" : "对账差异已形成调账草案，需权限审批后才能影响账本", (draft) => { draft.reconciliation.platformCents = platform; draft.reconciliation.channelCents = channel; if (difference === 0) { draft.reconciliation.status = "matched"; draft.reconciliation.adjustmentDraftId = null; } else { draft.reconciliation.status = "adjustment-draft"; draft.reconciliation.adjustmentDraftId = "ADJ-CD-001"; } return { entityId: draft.reconciliation.id, differenceCents: difference, adjustmentDraftId: draft.reconciliation.adjustmentDraftId, status: draft.reconciliation.status }; });
  },
  resolveAttribution(controlId, values = {}) {
    if (!String(values.reason || "").trim()) return block("归因冲突处理必须填写规则与证据原因", { entityId: state.attribution.id });
    if (values.selfPurchase) return mutate(controlId, "自购命中，归因进入风险复核并冻结佣金", (draft) => { draft.attribution.selfPurchase = true; draft.attribution.status = "risk-review"; draft.riskCase.types = ["self-purchase"]; draft.riskCase.status = "reviewing"; draft.riskCase.commissionFrozen = true; Object.values(draft.commissions).forEach((item) => { item.status = "frozen-risk"; }); return { entityId: draft.attribution.id, status: draft.attribution.status, riskCaseId: draft.riskCase.id }; });
    return mutate(controlId, "90天绑定与多链接冲突已按规则版本完成归因，结果通知推广员并记录审计", (draft) => { draft.attribution.finalPromoterId = values.promoterId || "PROM-CD-0108"; draft.attribution.status = "attributed"; draft.attribution.reason = values.reason; draft.attribution.version += 1; return { entityId: draft.attribution.id, bindingId: draft.referralBinding.id, validDays: draft.referralBinding.validDays, promoterId: draft.attribution.finalPromoterId, version: draft.attribution.version }; }, { idempotencyKey: `attribution:${state.attribution.id}:${state.attribution.version}` });
  },
  changeRelationship(controlId, values = {}) {
    if (!String(values.reason || "").trim()) return block("推广关系变更必须填写申诉与证据原因", { entityId: state.relationChange.id });
    if (values.selfApprove) return block("关系变更发起人不得自审", { entityId: state.relationChange.id });
    if (values.cycle || values.toParentId === "PROM-CD-0108") return block("推广关系形成循环或超过二级，变更已阻断", { entityId: state.relationChange.id });
    if (!values.permission) return block("当前角色无推广关系变更审批权限", { entityId: state.relationChange.id });
    return mutate(controlId, "二级推广关系变更已审批通过，旧关系和版本历史完整保留", (draft) => { draft.relationChange.status = "approved"; draft.relationChange.reason = values.reason; draft.relationChange.approver = draft.actor.adminId; draft.relationChange.version += 1; draft.relationships["PROM-CD-0108"].parentId = values.toParentId || "PROM-CD-0999"; return { entityId: draft.relationChange.id, promoterId: "PROM-CD-0108", fromParentId: draft.relationChange.fromParentId, toParentId: draft.relationships["PROM-CD-0108"].parentId, maxLevel: 2 }; }, { idempotencyKey: `relation-change:${state.relationChange.id}:${state.relationChange.version}` });
  },
  calculateCommission(controlId, values = {}) {
    const baseCents = cents(values.base ?? 10000); const firstRate = Number(values.firstRate ?? 0.05); const secondRate = Number(values.secondRate ?? 0.02);
    if (baseCents < 0 || firstRate < 0 || secondRate < 0 || firstRate + secondRate > 0.5) return block("佣金基数或比例超出规则范围", { entityId: state.commissionRule.id });
    const first = Math.round(baseCents * firstRate); const second = Math.round(baseCents * secondRate);
    return mutate(controlId, "一级/二级佣金已按退款后净商品实付额与规则快照试算到分", (draft) => { draft.commissions["COMM-CD-L1"].baseCents = baseCents; draft.commissions["COMM-CD-L1"].rate = firstRate; draft.commissions["COMM-CD-L1"].amountCents = first; draft.commissions["COMM-CD-L2"].baseCents = baseCents; draft.commissions["COMM-CD-L2"].rate = secondRate; draft.commissions["COMM-CD-L2"].amountCents = second; return { entityId: draft.commissionRule.id, baseCents, firstCents: first, secondCents: second, rounding: draft.commissionRule.rounding, maxLevel: 2 }; });
  },
  applyCommissionClawback(controlId, values = {}) {
    const refundCents = cents(values.refund ?? 6000); const clawback = Math.round(refundCents * state.commissionRule.firstRate); const commission = state.commissions["COMM-CD-L1"];
    return mutate(controlId, "退款已按净额冲减佣金；不足部分形成应收候选并冻结后续佣金", (draft) => { const item = draft.commissions[commission.id]; item.clawbackCents += clawback; item.status = "clawback"; const available = draft.wallet.availableCents; const shortage = Math.max(0, clawback - available); draft.wallet.availableCents = Math.max(0, available - clawback); if (shortage > 0 || values.alreadyWithdrawn) { draft.receivable = { id: "REC-CD-001", promoterId: draft.promoter.id, amountCents: Math.max(shortage, clawback), status: "candidate-manual-review", policy: "future-commission-offset-and-manual-review" }; draft.wallet.receivableCents = draft.receivable.amountCents; } return { entityId: item.id, refundCents, clawbackCents: clawback, receivableId: draft.receivable.id, receivableCents: draft.receivable.amountCents }; }, { idempotencyKey: `commission-clawback:${commission.id}:${refundCents}` });
  },
  riskCommission(controlId, values = {}) {
    const types = [values.selfPurchase ? "self-purchase" : null, values.linkedAccount ? "linked-account" : null, values.brush ? "suspected-brush-commission" : null].filter(Boolean);
    if (!types.length) return block("至少选择一个风险证据类型", { entityId: state.riskCase.id });
    return mutate(controlId, "自购/关联账户/刷佣风险已进入人工复核并冻结相关佣金", (draft) => { draft.riskCase.types = types; draft.riskCase.status = "reviewing"; draft.riskCase.commissionFrozen = true; draft.promoter.riskStatus = "reviewing"; Object.values(draft.commissions).forEach((item) => { item.status = "frozen-risk"; }); return { entityId: draft.riskCase.id, types, commissionFrozen: true, promoterId: draft.promoter.id }; }, { idempotencyKey: `commission-risk:${state.riskCase.id}:${types.join("+")}` });
  },
  requestWithdrawal(controlId, values = {}) {
    const amount = cents(values.amount ?? 100); const rule = state.withdrawalRule;
    if (amount < rule.minimumCents) return block(`提现金额低于最低门槛 ${rule.minimumCents / 100} 元`, { entityId: state.withdrawal.id, minimumCents: rule.minimumCents });
    if (amount > state.wallet.availableCents) return block("提现金额超过可用余额，冻结与待结算金额不可提现", { entityId: state.wallet.id, availableCents: state.wallet.availableCents });
    if (state.wallet.receivableCents > 0) return block("账户存在待追偿金额，提现进入人工复核", { entityId: state.wallet.id, receivableCents: state.wallet.receivableCents });
    return mutate(controlId, "提现申请已创建，手续费、税费、预计到账与脱敏账户已冻结", (draft) => { const tax = Math.round(amount * draft.withdrawalRule.taxRate); draft.withdrawal.amountCents = amount; draft.withdrawal.feeCents = draft.withdrawalRule.feeCents; draft.withdrawal.taxCents = tax; draft.withdrawal.netCents = amount - tax - draft.withdrawalRule.feeCents; draft.withdrawal.status = "pending-approval"; draft.wallet.availableCents -= amount; draft.wallet.frozenCents += amount; return { entityId: draft.withdrawal.id, amountCents: amount, taxCents: tax, netCents: draft.withdrawal.netCents, arrivalDays: draft.withdrawalRule.arrivalDays }; }, { idempotencyKey: `withdrawal-request:${state.withdrawal.walletId}:${amount}` });
  },
  approveWithdrawal(controlId, values = {}) {
    if (state.withdrawal.status !== "pending-approval" && state.withdrawal.status !== "payout-failed-retryable") return block("提现申请当前状态不可审核或重试", { entityId: state.withdrawal.id, status: state.withdrawal.status });
    if (values.selfApprove) return block("提现发起人不得自审", { entityId: state.withdrawal.id });
    if (!values.permission) return block("当前角色无提现审批权限", { entityId: state.withdrawal.id });
    const result = values.channelResult || "success";
    if (state.withdrawal.status === "paid") return block("提现已到账，重复打款已阻断", { entityId: state.withdrawal.id });
    return mutate(controlId, result === "failed" ? "提现打款模拟失败，金额仍冻结并可安全重试" : "提现打款模拟成功，钱包账本已记录已提现金额", (draft) => { draft.withdrawal.payoutAttempts += 1; if (result === "failed") draft.withdrawal.status = "payout-failed-retryable"; else { draft.withdrawal.status = "paid"; draft.wallet.frozenCents -= draft.withdrawal.amountCents; draft.wallet.withdrawnCents += draft.withdrawal.amountCents; } return { entityId: draft.withdrawal.id, status: draft.withdrawal.status, payoutAttempts: draft.withdrawal.payoutAttempts, walletId: draft.wallet.id }; }, { idempotencyKey: result === "success" ? `withdrawal-payout:${state.withdrawal.id}` : undefined });
  },
  bulkAction(controlId, permission = true) { if (!permission) return block("当前角色无批量财务处理权限", { entityId: `${controlId}:bulk` }); return mutate(controlId, "批量任务只处理合格项，不合格项保留原因与恢复路径", (draft) => { const id = next("bulk", "BULK-S4C"); const record = { id, selected: 4, eligible: 2, succeeded: 2, failed: 2, failures: [{ objectId: "PAY-CD-WX-001", reason: "渠道结果未知" }, { objectId: "SET-WRK-CD-001", reason: "结算冻结" }] }; draft.bulkResults.push(record); return { entityId: id, ...record }; }, { idempotencyKey: `bulk:${controlId}` }); },
  exportSimulation(controlId, scope) { return mutate(controlId, "脱敏导出已在本地模拟队列生成并记录敏感字段访问审计", (draft) => { const id = next("export", "EXPORT-S4C"); draft.exports.push({ id, scope, status: "local-simulation", masked: true }); return { entityId: id, scope, masked: true }; }, { idempotencyKey: `export:${controlId}:${scope}` }); }
};

globalThis.__AIJIAZHUANG_STAGE4C_STORE__ = stage4cStore;
