const STORAGE_KEY = "aijiazhuang:interaction-stage4e:admin:v1";
const SEED_ID = "SEED-STAGE4E-ADMIN-001";
const clone = (value) => JSON.parse(JSON.stringify(value));

const initialConfigs = () => ({
  "A-11-01": { id: "HOME-CD-V18", type: "home-layout", version: 18, status: "published", city: "成都", effectiveAt: "2026-08-01T00:00:00+08:00", slots: ["NAV-01", "HERO-01", "PROD-01", "CASE-01"], productTypes: ["整装", "局改", "散件"], materialValid: true, cFixtureVersion: "C-FIXTURE-HOME-18" },
  "A-11-02": { id: "CAMPAIGN-CD-V8", type: "campaign", version: 8, status: "published", city: "成都", effectiveAt: "2026-08-01T00:00:00+08:00", scheduleStart: "2026-08-08T00:00:00+08:00", scheduleEnd: "2026-08-18T23:59:59+08:00", materialValid: true, landingValid: true },
  "A-11-03": { id: "RANK-CD-V12", type: "ranking", version: 12, status: "published", city: "成都", effectiveAt: "2026-08-01T00:00:00+08:00", hotWords: ["原木整装", "厨房局改", "收纳柜"], productTypes: ["整装", "局改", "散件"] },
  "A-11-04": { id: "CITY-CONTENT-CD-V6", type: "city-override", version: 6, status: "published", city: "成都", effectiveAt: "2026-08-01T00:00:00+08:00", fallback: "GLOBAL-V9", serviceScopeId: "CITY-SCOPE-CD-V7" },
  "A-11-05": { id: "MSG-TPL-CD-V7", type: "message-template", version: 7, status: "published", city: "成都", effectiveAt: "2026-08-01T00:00:00+08:00", body: "{{user_name}}，您的{{business_type}}已更新，编号{{business_id}}。", allowedVariables: ["user_name", "business_type", "business_id", "masked_phone", "wechat_id"], channels: ["站内信", "服务通知"], simulationOnly: true },
  "A-12-01": { id: "RBAC-CD-V11", type: "rbac", version: 11, status: "published", city: "成都", effectiveAt: "2026-08-01T00:00:00+08:00", minimumPrivilege: true, fieldMasking: { phone: true, idCard: true, paymentAccount: true }, roles: ["超级管理员", "运营", "客服", "财务", "风控"], lastSuperAdminCount: 2 },
  "A-12-02": { id: "APPROVAL-CD-V9", type: "approval-policy", version: 9, status: "published", city: "全国", effectiveAt: "2026-08-01T00:00:00+08:00", refundThresholdCents: 500000, priceThresholdCents: 300000, settlementThresholdCents: 1000000, dualReview: true, selfApprovalForbidden: true },
  "A-12-03": { id: "MEASURE-CONFIG-CD-V5", type: "business-parameters", version: 5, status: "published", city: "成都", effectiveAt: "2026-08-01T00:00:00+08:00", measurementFeeCents: 9900, minimumSpendCents: 500000, validityDays: 90, requiredPhotos: 4 },
  "A-12-04": { id: "AGREEMENT-CD-V6", type: "agreement", version: 6, status: "published", city: "全国", effectiveAt: "2026-08-01T00:00:00+08:00", transitionDays: 7, acceptanceRequired: true, clauses: ["隐私", "测量责任", "安装责任", "退款说明"] },
  "A-12-05": { id: "RISK-CD-V14", type: "risk-rule", version: 14, status: "published", city: "全国", effectiveAt: "2026-08-01T00:00:00+08:00", threshold: 75, actions: ["人工复核", "冻结高风险资金"], explainable: true },
  "A-12-06": { id: "AUDIT-POLICY-CD-V4", type: "audit-policy", version: 4, status: "published", city: "全国", effectiveAt: "2026-08-01T00:00:00+08:00", immutable: true, retentionDays: 1095 },
  "A-12-07": { id: "CITY-SCOPE-CD-V7", type: "city-privacy", version: 7, status: "published", city: "成都", effectiveAt: "2026-08-01T00:00:00+08:00", publicRadiusKm: 1, publicFields: ["公开名称", "评分", "模糊距离"], hiddenFields: ["手机号", "微信号", "精确坐标"], chatContactAllowed: true },
  "A-12-08": { id: "PAYMENT-RULE-CD-V8", type: "payment-refund", version: 8, status: "published", city: "全国", effectiveAt: "2026-08-01T00:00:00+08:00", ratios: [30, 50, 20], stageDeadlinesHours: [24, 72, 720], allocation: "suborder-orderitem-minor-unit", refundSourcePageId: "A-08-05", snapshotId: "PAYMENT-SNAPSHOT-MO-CD-001" },
  "A-12-09": { id: "FULFILLMENT-RULE-CD-V10", type: "installation-rule", version: 10, status: "published", city: "成都", effectiveAt: "2026-08-01T00:00:00+08:00", demandBeforeWorkOrder: true, dispatchGate: ["配送状态可确认", "预约意向已收集", "地址技能价目完整"], necessaryVariationRejected: "paused-platform-review", protectionDays: 30 },
  "A-12-10": { id: "AFTERSALES-RULE-CD-V5", type: "after-sales-rule", version: 5, status: "published", city: "成都", effectiveAt: "2026-08-01T00:00:00+08:00", responseHours: 24, completionHours: 72, maxRounds: 2, reacceptanceHours: 48, timeoutEscalation: "platform-dispute-review" },
  "A-12-11": { id: "SETTLEMENT-RULE-CD-V9", type: "settlement-rule", version: 9, status: "published", city: "全国", effectiveAt: "2026-08-01T00:00:00+08:00", platformFeeRate: 8, merchantCycleDays: 7, workerCycleDays: 7, protectionBlocked: true, snapshotId: "FEE-SNAPSHOT-WO-CD-001" },
  "A-12-12": { id: "PROMOTION-RULE-CD-V11", type: "promotion-rule", version: 11, status: "published", city: "全国", effectiveAt: "2026-08-01T00:00:00+08:00", bindingDays: 90, maxLevels: 2, selfPurchase: "manual-review", minimumWithdrawalCents: 10000, clawbackShortage: "receivable-and-manual-review", rounding: "cent" }
});

function seedState() {
  return {
    schemaVersion: 1, seedId: SEED_ID, revision: 0, clock: "2026-08-03T09:00:00+08:00",
    counters: { audit: 0, notification: 0, export: 0, bulk: 0, draft: 0, publication: 0, role: 0 },
    actor: { adminId: "ADM-SYS-001", role: "超级管理员", permissions: ["content.edit", "content.publish", "template.publish", "rbac.manage", "approval.manage", "config.publish", "risk.manage", "audit.export"] },
    configs: initialConfigs(), drafts: {}, publications: [], rollbacks: [], scheduledJobs: [],
    roleChange: { id: "ROLE-CHANGE-CD-001", status: "draft", version: 2, memberId: "ADM-OPS-028", before: ["content.view"], after: ["content.view", "content.edit"], conflicts: [] },
    approvalSimulation: { id: "APPROVAL-SIM-CD-001", businessType: "refund", amountCents: 680000, matchedRoles: ["客服主管", "财务复核"], dualReview: true, selfApprovalBlocked: true, status: "ready" },
    riskHit: { id: "RISK-HIT-CD-001", ruleId: "RISK-CD-V14", score: 82, threshold: 75, status: "pending-manual-review", evidenceIds: ["CHAT-CD-88", "PAY-CD-31"], frozenReferences: ["SETTLEMENT-CD-22"] },
    immutableLogs: [{ id: "AUD-IMMUTABLE-0001", action: "查看敏感手机号", actorId: "ADM-CS-013", objectId: "USR-CD-8821", beforeHash: "sha256:81a3", afterHash: "sha256:81a3", immutable: true, at: "2026-08-03T08:20:00+08:00" }],
    cFixture: { homeVersion: "C-FIXTURE-HOME-18", hotWordVersion: "C-FIXTURE-RANK-12", cityVersion: "C-FIXTURE-CITY-6", templateVersion: "MSG-TPL-CD-V7", updatedAt: "2026-08-01T00:00:00+08:00" },
    snapshots: { stagePayment: { id: "PAYMENT-SNAPSHOT-MO-CD-001", ruleVersion: 8, ratios: [30, 50, 20] }, serviceFee: { id: "FEE-SNAPSHOT-WO-CD-001", ruleVersion: 9, rate: 8 }, promotion: { id: "PROMO-SNAPSHOT-PO-CD-001", ruleVersion: 11, bindingDays: 90, maxLevels: 2 } },
    exports: [], bulkResults: [], notifications: [], auditLog: [], idempotency: {}, ui: { listState: {}, savedViews: [], lastMessage: "Stage 4E 内容与系统配置已重置", lastMutation: SEED_ID }
  };
}

function load() { try { const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)); return saved?.seedId === SEED_ID ? saved : seedState(); } catch { return seedState(); } }
let state = load(); const listeners = new Set();
function persist() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); listeners.forEach((listener) => listener(clone(state))); }
function next(kind, prefix, width = 4) { state.counters[kind] = (state.counters[kind] || 0) + 1; return `${prefix}-${String(state.counters[kind]).padStart(width, "0")}`; }
function audit(action, entityId, detail) { const id = next("audit", "AUD-S4E", 5); state.auditLog.unshift({ id, action, entityId, detail, actor: state.actor.adminId, at: state.clock, immutable: true }); return id; }
function notify(role, entityId, text) { const id = next("notification", "NOTICE-S4E", 5); state.notifications.unshift({ id, role, entityId, text, at: state.clock, delivery: "local-simulation" }); return id; }
const outcome = (message, detail = {}, duplicate = false, blocked = false) => ({ message, detail: clone(detail), duplicate, blocked });
const block = (message, detail = {}) => outcome(message, detail, false, true);
function mutate(controlId, message, mutator, options = {}) {
  if (options.idempotencyKey && state.idempotency[options.idempotencyKey]) return outcome(options.duplicateMessage || "重复提交已阻断，未创建第二个版本、发布任务或审批记录。", state.idempotency[options.idempotencyKey], true, true);
  const detail = mutator(state) || {}; state.revision += 1; state.ui.lastMessage = message; state.ui.lastMutation = detail.entityId || controlId;
  const auditId = audit(controlId, detail.entityId || controlId, message); for (const item of options.notifications || []) notify(item.role, item.entityId || detail.entityId, item.text);
  if (options.idempotencyKey) state.idempotency[options.idempotencyKey] = { ...detail, auditId, at: state.clock }; persist(); return outcome(message, { ...detail, auditId });
}
const cents = (value) => Math.round(Number(value) * 100);
const validDate = (value) => !Number.isNaN(Date.parse(value));

function configValidation(pageId, values, current) {
  if (pageId === "A-11-01" && (values.materialValid === false || values.materialValid === "false")) return "首页必须包含导航、广告和真实商品/案例槽位，素材缺失时不能发布。";
  if (pageId === "A-11-02" && values.scheduleConflict === true) return "同一槽位排期冲突，需调整优先级或时间窗口。";
  if (pageId === "A-11-05") { const body = String(values.templateBody || current.body || ""); const variables = [...body.matchAll(/\{\{([^}]+)\}\}/g)].map((item) => item[1]); const invalid = variables.filter((item) => !current.allowedVariables.includes(item)); if (!body.trim() || invalid.length) return `模板变量无效：${invalid.join("、") || "正文为空"}`; }
  if (pageId === "A-12-08") { const ratios = [Number(values.ratio1 ?? current.ratios[0]), Number(values.ratio2 ?? current.ratios[1]), Number(values.ratio3 ?? current.ratios[2])]; if (ratios.some((v) => !Number.isFinite(v) || v < 0) || ratios.reduce((a, b) => a + b, 0) !== 100) return "阶段款比例必须为非负数且合计 100%。"; }
  if (pageId === "A-12-09" && Number(values.protectionDays ?? current.protectionDays) < 1) return "验收保护期必须大于 0 天。";
  if (pageId === "A-12-10" && Number(values.maxRounds ?? current.maxRounds) < 1) return "整改轮次至少为 1，且必须配置超时升级。";
  if (pageId === "A-12-11") { const rate = Number(values.platformFeeRate ?? current.platformFeeRate); if (!Number.isFinite(rate) || rate < 0 || rate > 100) return "平台服务费比例必须在 0%～100% 之间。"; }
  if (pageId === "A-12-12") { const days = Number(values.bindingDays ?? current.bindingDays); const levels = Number(values.maxLevels ?? current.maxLevels); const min = cents(values.minimumWithdrawal ?? current.minimumWithdrawalCents / 100); if (days <= 0 || levels < 1 || levels > 2 || min < 0) return "归因有效期必须大于 0、推广层级最多 2 级、提现门槛不能为负。"; }
  if (values.effectiveAt && !validDate(values.effectiveAt)) return "生效时间格式无效。";
  return null;
}

export const stage4eStore = {
  seedId: SEED_ID,
  get: () => clone(state),
  subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
  reset() { state = seedState(); persist(); return clone(state); },
  record(controlId, message, detail = {}) { return mutate(controlId, message, () => detail); },
  setListState(controlId, pageId, values = {}) { return mutate(controlId, "筛选、排序、分页或保存视图已真实更新。", (draft) => { const record = { query: String(values.query || ""), status: values.status || "all", sort: values.sort || "updated-desc", page: Math.max(1, Number(values.page || 1)) }; draft.ui.listState[pageId] = record; if (values.saveView) draft.ui.savedViews.push({ id: `VIEW-S4E-${draft.ui.savedViews.length + 1}`, pageId, ...record }); return { entityId: `${pageId}:list`, ...record }; }); },
  saveDraft(controlId, pageId, values = {}) {
    const current = state.configs[pageId]; if (!current) return block("当前页面没有可编辑的配置对象。", { entityId: pageId });
    const reason = String(values.reason || "").trim(); if (!reason) return block("配置草稿必须填写变更理由。", { entityId: current.id });
    const validation = configValidation(pageId, values, current); if (validation) return block(validation, { entityId: current.id });
    return mutate(controlId, "配置草稿已保存，线上版本与历史订单快照未改变。", (draft) => { const id = next("draft", "DRAFT-S4E"); draft.drafts[pageId] = { id, pageId, baseVersion: current.version, values: clone(values), reason, status: "draft", savedAt: draft.clock }; return { entityId: id, pageId, baseVersion: current.version, snapshotPreserved: true }; });
  },
  publish(controlId, pageId, values = {}) {
    const current = state.configs[pageId]; if (!current) return block("没有可发布配置对象。", { entityId: pageId });
    if (values.permission === false || values.permission === "false") return block("当前角色无发布权限，配置保持原版本。", { entityId: current.id });
    if (Number(values.expectedVersion ?? current.version) !== current.version) return block("配置版本已变化，并发发布被阻断；请刷新差异后重试。", { entityId: current.id, expectedVersion: Number(values.expectedVersion), actualVersion: current.version });
    if (!String(values.reason || "").trim()) return block("发布、定时发布或回滚必须填写理由。", { entityId: current.id });
    const validation = configValidation(pageId, values, current); if (validation) return block(validation, { entityId: current.id });
    if (values.highRisk === true && values.dualApproved !== true) return block("高危配置必须完成二次确认与双人复核。", { entityId: current.id });
    const effectiveAt = values.effectiveAt || "2026-08-10T00:00:00+08:00"; const scheduled = Date.parse(effectiveAt) > Date.parse(state.clock);
    return mutate(controlId, scheduled ? "配置版本已定时发布，生效前不影响线上与历史快照。" : "配置版本已发布并同步影响范围、通知与审计。", (draft) => {
      const config = draft.configs[pageId]; const previous = clone(config); config.version += 1; config.id = `${config.type.toUpperCase()}-CD-V${config.version}`; config.status = scheduled ? "scheduled" : "published"; config.effectiveAt = effectiveAt;
      if (pageId === "A-11-05" && values.templateBody) config.body = values.templateBody;
      if (pageId === "A-12-08") config.ratios = [Number(values.ratio1 ?? 30), Number(values.ratio2 ?? 50), Number(values.ratio3 ?? 20)];
      if (pageId === "A-12-09") config.protectionDays = Number(values.protectionDays ?? config.protectionDays);
      if (pageId === "A-12-10") config.maxRounds = Number(values.maxRounds ?? config.maxRounds);
      if (pageId === "A-12-11") config.platformFeeRate = Number(values.platformFeeRate ?? config.platformFeeRate);
      if (pageId === "A-12-12") { config.bindingDays = Number(values.bindingDays ?? config.bindingDays); config.maxLevels = Number(values.maxLevels ?? config.maxLevels); config.minimumWithdrawalCents = cents(values.minimumWithdrawal ?? config.minimumWithdrawalCents / 100); }
      const publicationId = next("publication", "PUB-S4E"); draft.publications.unshift({ id: publicationId, pageId, fromVersion: previous.version, toVersion: config.version, status: config.status, effectiveAt, reason: values.reason, previousSnapshot: previous });
      if (scheduled) draft.scheduledJobs.push({ id: `JOB-${publicationId}`, publicationId, effectiveAt, status: "scheduled" });
      if (pageId === "A-11-01") draft.cFixture.homeVersion = `C-FIXTURE-HOME-${config.version}`;
      if (pageId === "A-11-03") draft.cFixture.hotWordVersion = `C-FIXTURE-RANK-${config.version}`;
      if (pageId === "A-11-04") draft.cFixture.cityVersion = `C-FIXTURE-CITY-${config.version}`;
      if (pageId === "A-11-05") draft.cFixture.templateVersion = config.id;
      return { entityId: config.id, pageId, version: config.version, status: config.status, effectiveAt, publicationId, historicalSnapshotsPreserved: true };
    }, { idempotencyKey: `publish:${pageId}:${current.version}:${effectiveAt}`, notifications: [{ role: "reviewer", entityId: current.id, text: "配置版本发布结果待复核。" }] });
  },
  rollback(controlId, pageId, values = {}) {
    const current = state.configs[pageId]; const last = state.publications.find((item) => item.pageId === pageId); if (!last?.previousSnapshot) return block("没有可回滚的历史版本。", { entityId: current?.id || pageId });
    if (!String(values.reason || "").trim()) return block("回滚必须填写原因并记录影响范围。", { entityId: current.id });
    if (values.permission === false || values.permission === "false") return block("当前角色无回滚权限。", { entityId: current.id });
    return mutate(controlId, "配置已回滚到上一个已发布版本；历史订单和规则快照保持不可变。", (draft) => { const from = clone(draft.configs[pageId]); draft.configs[pageId] = { ...clone(last.previousSnapshot), status: "published" }; const id = `ROLLBACK-S4E-${draft.rollbacks.length + 1}`; draft.rollbacks.unshift({ id, pageId, fromVersion: from.version, toVersion: draft.configs[pageId].version, reason: values.reason, at: draft.clock }); return { entityId: draft.configs[pageId].id, rollbackId: id, fromVersion: from.version, toVersion: draft.configs[pageId].version, historicalSnapshotsPreserved: true }; });
  },
  permissionAction(controlId, values = {}) {
    if (values.permission === false || values.permission === "false") return block("当前角色无权修改角色或查看敏感字段。", { entityId: state.roleChange.id, masked: true });
    if (values.lastSuperAdmin === true) return block("最后一个超级管理员保护已触发，不能禁用或移除关键权限。", { entityId: state.roleChange.id });
    if (values.conflict === true) return block("角色职责冲突：退款发起与自审权限不能授予同一成员。", { entityId: state.roleChange.id, conflicts: ["refund.initiate", "refund.approve-self"] });
    return mutate(controlId, "角色、菜单、操作、字段与城市范围变更已保存并进入复核。", (draft) => { draft.roleChange.status = "pending-approval"; draft.roleChange.version += 1; draft.roleChange.after = ["content.view", "content.edit", values.fieldPermission || "masked-sensitive-view"]; return { entityId: draft.roleChange.id, version: draft.roleChange.version, status: draft.roleChange.status, masked: values.unmask !== true, minimumPrivilege: true }; });
  },
  approvalAction(controlId, values = {}) {
    const amountCents = cents(values.amount ?? 6800); const config = state.configs["A-12-02"];
    if (!Number.isSafeInteger(amountCents) || amountCents < 0) return block("审批模拟金额必须为非负且精确到分。", { entityId: config.id });
    if (values.selfApprove === true) return block("发起人不得自审，审批未推进。", { entityId: state.approvalSimulation.id });
    return mutate(controlId, "审批矩阵已按业务类型、金额与风险阈值模拟命中。", (draft) => { const hit = amountCents >= config.refundThresholdCents; draft.approvalSimulation = { ...draft.approvalSimulation, amountCents, matchedRoles: hit ? ["客服主管", "财务复核"] : ["客服主管"], dualReview: hit, selfApprovalBlocked: true, status: "matched" }; return { entityId: draft.approvalSimulation.id, amountCents, thresholdCents: config.refundThresholdCents, matchedRoles: draft.approvalSimulation.matchedRoles, dualReview: hit }; });
  },
  riskAction(controlId, values = {}) {
    const score = Number(values.score ?? 82); const config = state.configs["A-12-05"]; if (!Number.isFinite(score) || score < 0 || score > 100) return block("风险分值必须在 0～100。", { entityId: config.id });
    return mutate(controlId, "风险规则已执行并生成可解释命中记录；冻结仅作用于引用对象。", (draft) => { draft.riskHit.score = score; draft.riskHit.threshold = config.threshold; draft.riskHit.status = score >= config.threshold ? "pending-manual-review" : "released"; return { entityId: draft.riskHit.id, score, threshold: config.threshold, status: draft.riskHit.status, evidenceIds: draft.riskHit.evidenceIds }; });
  },
  immutableLogAction(controlId, values = {}) {
    const log = state.immutableLogs[0]; if (values.mutate === true) return block("敏感操作日志不可篡改，修改请求已拒绝并另写审计事件。", { entityId: log.id, immutable: true });
    return mutate(controlId, "日志详情与前后值已打开；敏感字段按权限脱敏，导出为本地模拟。", () => ({ entityId: log.id, immutable: true, masked: values.permission === false, beforeHash: log.beforeHash, afterHash: log.afterHash }));
  },
  cityPrivacyAction(controlId, values = {}) {
    const config = state.configs["A-12-07"]; const radius = Number(values.publicRadiusKm ?? config.publicRadiusKm); if (radius !== 1) return block("用户端公开范围固定为 1km 模糊展示，本次配置不能扩大或暴露精确轨迹。", { entityId: config.id, publicRadiusKm: config.publicRadiusKm });
    if (values.exposePhone === true) return block("地图和公开主页不得展示手机号、微信号或精确坐标。", { entityId: config.id, hiddenFields: config.hiddenFields });
    return mutate(controlId, "地图隐私配置已校验：仅 1km 数量、名称、评分和模糊距离；聊天联系方式规则不受影响。", () => ({ entityId: config.id, publicRadiusKm: 1, publicFields: config.publicFields, hiddenFields: config.hiddenFields, chatContactAllowed: true }));
  },
  templateAction(controlId, values = {}) {
    const config = state.configs["A-11-05"]; const body = String(values.templateBody || config.body); const invalid = [...body.matchAll(/\{\{([^}]+)\}\}/g)].map((item) => item[1]).filter((item) => !config.allowedVariables.includes(item));
    if (!body.trim() || invalid.length) return block(`模板变量校验失败：${invalid.join("、") || "正文为空"}。`, { entityId: config.id, invalidVariables: invalid });
    if (values.testResult === "failed") return mutate(controlId, "测试发送模拟失败，模板草稿和失败原因已保留，可重试。", (draft) => { draft.drafts["A-11-05"] = { id: "DRAFT-MSG-FAIL", body, status: "failed-retryable", failure: "local-simulation-timeout" }; return { entityId: "DRAFT-MSG-FAIL", status: "failed-retryable", simulationOnly: true }; });
    return mutate(controlId, "模板变量校验通过，渠道预览和测试发送结果已作为本地模拟记录。", (draft) => { draft.configs["A-11-05"].body = body; return { entityId: config.id, variables: [...body.matchAll(/\{\{([^}]+)\}\}/g)].map((item) => item[1]), channels: config.channels, testDelivery: "local-simulation", contactMessagesAllowed: true }; }, { idempotencyKey: values.idempotencyKey ? `template-test:${values.idempotencyKey}` : undefined });
  },
  exportSimulation(controlId, pageId) { return mutate(controlId, "导出文件已在本地模拟生成；字段已脱敏并记录导出审计。", (draft) => { const id = next("export", "EXPORT-S4E"); draft.exports.unshift({ id, pageId, status: "local-simulation", masked: true, at: draft.clock }); return { entityId: id, pageId, masked: true, simulationOnly: true }; }); },
  bulkAction(controlId, permission = true) {
    if (!permission) return block("当前角色无批量操作权限。", { selected: 4, succeeded: 0, failed: 4 });
    return mutate(controlId, "批量处理完成：2 项成功，2 项因版本冲突或权限范围不符失败。", (draft) => { const record = { id: next("bulk", "BULK-S4E"), selected: 4, eligible: 2, succeeded: 2, failed: 2, failures: [{ id: "CFG-02", reason: "并发版本冲突" }, { id: "CFG-04", reason: "城市数据范围无权限" }] }; draft.bulkResults.push(record); return { entityId: record.id, ...record }; });
  }
};

export const stage4eStorageKey = STORAGE_KEY;
