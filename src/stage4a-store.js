const STORAGE_KEY = "aijiazhuang:interaction-stage4a:admin:v1";
const SEED_ID = "SEED-STAGE4A-ADMIN-001";
const clone = (value) => JSON.parse(JSON.stringify(value));

function seedState() {
  return {
    schemaVersion: 1, seedId: SEED_ID, revision: 0, clock: "2026-08-02T14:30:00+08:00",
    counters: { audit: 0, notification: 0, export: 0, view: 0, version: 2, bulk: 0 },
    auth: { status: "signed-out", adminId: "ADM-OPS-001", role: "运营管理员", organization: "成都运营中心", failedAttempts: 0, lockedUntil: null, sessionId: null, trustedDevice: false },
    dashboard: { city: "成都", range: "近30天", lastUpdatedAt: "2026-08-02 14:28", metrics: { gmvCents: 268423000, mainOrders: 286, pendingApprovals: 34, abnormalSla: 7 } },
    queue: { filters: {}, selectedIds: ["APPR-4A-001", "APPR-4A-002"], savedViews: [], page: 1, sort: "sla-asc" },
    approvals: {
      "APPR-4A-001": { id: "APPR-4A-001", type: "worker-application", objectId: "WAPP-CD-260802-001", status: "pending", version: 1, createdBy: "ADM-SERVICE-002", assignee: "ADM-OPS-001", slaAt: "2026-08-02T16:00:00+08:00", decision: null, reason: null },
      "APPR-4A-002": { id: "APPR-4A-002", type: "merchant-application", objectId: "MAPP-CD-260801-003", status: "pending", version: 3, createdBy: "ADM-MERCHANT-006", assignee: null, slaAt: "2026-08-02T15:20:00+08:00", decision: null, reason: null }
    },
    alerts: { "ALERT-CD-0108": { id: "ALERT-CD-0108", level: "high", objectType: "MerchantSubOrder", objectId: "MSO-CD-260802-01", city: "成都", status: "unclaimed", owner: null, reason: null } },
    users: { "USR-CD-008821": { id: "USR-CD-008821", name: "顾女士", phoneMasked: "138****2619", city: "成都", status: "active", restrictions: [], version: 7, activeOrders: ["MO-CD-260802-01"], promotionEnabled: true, paymentEnabled: true } },
    merchants: { "MER-CD-0031": { id: "MER-CD-0031", name: "蜀居模块家居", status: "active", listingAllowed: true, settlementFrozen: false, version: 5 } },
    merchantApplications: { "MAPP-CD-260801-003": { id: "MAPP-CD-260801-003", merchantId: "MER-CD-0031", status: "reviewing", version: 3, materialsComplete: true, decision: null, reason: null } },
    product: {
      id: "SPU-CD-KITCHEN-012", type: "整装", status: "published", currentVersion: 1, draftVersion: 2,
      skus: [{ id: "SKU-CD-KITCHEN-012-W", name: "暖白 3.2m", priceCents: 1288000, inventory: 18, city: "成都" }],
      bom: [{ id: "BOM-001", componentSkuId: "SKU-CD-CABINET-01", required: true, quantity: 4 }],
      measurementTemplateId: "MTPL-KITCHEN-01", installationPriceSource: "platform", commissionBudgetRate: 0.07,
      versions: [{ version: 1, status: "published", effectiveAt: "2026-07-20T00:00:00+08:00" }]
    },
    caseAsset: { id: "CASE-CD-0018", title: "锦江逸家 89㎡奶油风模块厨房", status: "draft", version: 2, copyrightValid: true, productAvailable: true, reviewReason: null },
    workerApplications: { "WAPP-CD-260802-001": { id: "WAPP-CD-260802-001", workerId: "WRK-CD-0207", status: "reviewing", version: 1, qualificationsValid: true, city: "成都", radiusKm: 8, skills: ["橱柜安装", "墙板安装"], decision: null, reason: null } },
    workers: { "WRK-CD-0207": { id: "WRK-CD-0207", publicName: "周明远", phoneMasked: "138****2621", status: "active", accepting: true, settlementFrozen: false, activeWorkOrders: ["WO-0001", "WO-REM-0001"], violationStatus: "appeal-reviewing", version: 4 } },
    exports: [], bulkResults: [], notifications: [], auditLog: [], idempotency: {}, ui: { pageStates: {}, drafts: {}, lastMessage: "Stage 4A 后台数据已重置", lastMutation: SEED_ID }
  };
}

function load() { try { const value = JSON.parse(localStorage.getItem(STORAGE_KEY)); return value?.seedId === SEED_ID ? value : seedState(); } catch { return seedState(); } }
let state = load();
const listeners = new Set();
function persist() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); listeners.forEach((listener) => listener(clone(state))); }
function next(kind, prefix, width = 4) { state.counters[kind] = (state.counters[kind] || 0) + 1; return `${prefix}-${String(state.counters[kind]).padStart(width, "0")}`; }
function audit(action, entityId, detail) { const id = next("audit", "AUD-A", 5); state.auditLog.unshift({ id, action, entityId, detail, actor: state.auth.adminId, role: state.auth.role, at: state.clock }); return id; }
function notify(role, entityId, text) { const id = next("notification", "NOTIFY-A", 5); state.notifications.unshift({ id, role, entityId, text, at: state.clock }); return id; }
function result(message, detail = {}, duplicate = false) { return { message, detail: clone(detail), duplicate }; }
function mutate(controlId, message, mutator, options = {}) {
  if (options.idempotencyKey && state.idempotency[options.idempotencyKey]) return result(options.duplicateMessage || "重复提交已阻断，未产生第二个业务结果", state.idempotency[options.idempotencyKey], true);
  const detail = mutator(state) || {}; state.revision += 1; state.ui.lastMessage = message; state.ui.lastMutation = detail.entityId || controlId;
  const auditId = audit(controlId, detail.entityId || controlId, message); for (const item of options.notifications || []) notify(item.role, item.entityId || detail.entityId, item.text);
  if (options.idempotencyKey) state.idempotency[options.idempotencyKey] = { ...detail, auditId, at: state.clock }; persist(); return result(message, { ...detail, auditId });
}

export const stage4aStore = {
  seedId: SEED_ID, get: () => clone(state), subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); }, reset() { state = seedState(); persist(); return clone(state); }, mutate,
  record(controlId, message, detail = {}) { return mutate(controlId, message, () => detail); },
  setPageState(pageId, stateId, controlId, message) { return mutate(controlId, message, (draft) => { draft.ui.pageStates[pageId] = stateId; return { entityId: `${pageId}:${stateId}` }; }); },
  login(controlId, values) {
    if (state.auth.lockedUntil) return result("账号已因连续错误锁定，请等待解锁或联系安全管理员", { entityId: state.auth.adminId, lockedUntil: state.auth.lockedUntil });
    if (values.account !== "admin.cd" || values.password !== "Admin@2026" || values.captcha !== "8264" || values.mfa !== "663921") {
      state.auth.failedAttempts += 1; if (state.auth.failedAttempts >= 5) { state.auth.status = "locked"; state.auth.lockedUntil = "2026-08-02T14:45:00+08:00"; }
      audit(controlId, state.auth.adminId, "后台登录凭据错误"); persist(); return result(state.auth.lockedUntil ? "连续错误 5 次，账号已锁定 15 分钟" : `登录信息错误，剩余 ${5 - state.auth.failedAttempts} 次`, { entityId: state.auth.adminId, failedAttempts: state.auth.failedAttempts, lockedUntil: state.auth.lockedUntil });
    }
    return mutate(controlId, "后台安全会话已建立并持久化", (draft) => { draft.auth.status = "signed-in"; draft.auth.failedAttempts = 0; draft.auth.sessionId = "AUTH-ADM-4A-001"; draft.auth.trustedDevice = Boolean(values.trusted); return { entityId: draft.auth.sessionId, role: draft.auth.role }; }, { idempotencyKey: "admin-login", duplicateMessage: "当前后台会话已存在，未重复创建" });
  },
  decideApproval(controlId, decision, values = {}) {
    const task = state.approvals[values.approvalId || "APPR-4A-001"];
    if (!task) return result("审批对象不存在或已迁移", { entityId: values.approvalId });
    if (values.permissionDenied) return result("当前角色无审批权限，任务保持待处理", { entityId: task.id, status: task.status });
    if (values.version && Number(values.version) !== task.version) return result("对象版本已变化，请刷新对照后重新决定", { entityId: task.id, expectedVersion: task.version });
    if (task.createdBy === state.auth.adminId) return result("发起人不得自审，已转交其他审批人", { entityId: task.id });
    if (task.status !== "pending") return result("审批已有结果，重复审批已阻断", { entityId: task.id, status: task.status }, true);
    if (!String(values.reason || "").trim()) return result("必须填写处理意见或理由", { entityId: task.id });
    return mutate(controlId, `审批已${decision === "approved" ? "通过" : decision === "returned" ? "退回补件" : "驳回"}`, (draft) => { const current = draft.approvals[task.id]; current.status = decision; current.decision = decision; current.reason = values.reason; current.version += 1; return { entityId: current.id, status: current.status, version: current.version }; }, { idempotencyKey: `approval:${task.id}`, notifications: [{ role: "requester", entityId: task.objectId, text: `审批结果：${decision}` }] });
  },
  disposeUser(controlId, action, reason) {
    if (!reason?.trim()) return result("账号处置必须填写原因", { entityId: "USR-CD-008821" });
    return mutate(controlId, action === "unfreeze" ? "用户账号已解除限制，历史审计保留" : "用户账号限制已生效；在途订单保持履约并通知负责人", (draft) => { const user = draft.users["USR-CD-008821"]; if (action === "unfreeze") { user.status = "active"; user.restrictions = []; } else { user.status = "frozen"; user.restrictions = ["login", "new-order"]; } user.version += 1; return { entityId: user.id, status: user.status, activeOrdersPreserved: user.activeOrders.length }; }, { idempotencyKey: `user-disposition:${action}:${state.users["USR-CD-008821"].version}`, notifications: [{ role: "customer", entityId: "USR-CD-008821", text: "账号状态已更新，可联系平台复核" }, { role: "service", entityId: "MO-CD-260802-01", text: "用户账号处置不影响在途履约" }] });
  },
  reviewMerchant(controlId, decision, reason) {
    const app = state.merchantApplications["MAPP-CD-260801-003"];
    if (!reason?.trim()) return result("商家审核必须填写意见", { entityId: app.id });
    if (app.status !== "reviewing") return result("该商家申请已有审核结果", { entityId: app.id, status: app.status }, true);
    return mutate(controlId, `商家申请已${decision === "approved" ? "通过" : decision === "supplement" ? "退回补件" : "驳回"}`, (draft) => { const current = draft.merchantApplications[app.id]; current.status = decision; current.decision = decision; current.reason = reason; current.version += 1; return { entityId: current.id, merchantId: current.merchantId, status: current.status }; }, { idempotencyKey: `merchant-review:${app.id}`, notifications: [{ role: "merchant", entityId: app.id, text: `入驻审核结果：${decision}` }] });
  },
  validateProduct(controlId, values) {
    const errors = []; if (values.hasCycle) errors.push("BOM 存在循环引用"); if (values.requiredMissing) errors.push("必选件缺失"); if (!(Number(values.price) > 0)) errors.push("价格必须大于0"); if (Number(values.inventory) < 0) errors.push("库存不能为负数"); if (!values.measurementRule) errors.push("测量规则缺失"); if (values.installPriceSource !== "platform") errors.push("安装费必须引用平台价目"); if (Number(values.commissionRate) > 0.2) errors.push("佣金预算超限");
    if (errors.length) return result(`商品校验未通过：${errors.join("；")}`, { entityId: state.product.id, errors });
    return mutate(controlId, "SKU/BOM/价格库存/城市/测量/安装与佣金校验通过，草稿版本已保存", (draft) => { const sku = draft.product.skus[0]; sku.priceCents = Math.round(Number(values.price) * 100); sku.inventory = Number(values.inventory); draft.product.installationPriceSource = values.installPriceSource; draft.product.commissionBudgetRate = Number(values.commissionRate); return { entityId: draft.product.id, draftVersion: draft.product.draftVersion, skuId: sku.id }; });
  },
  publishProduct(controlId, action, reason) {
    if (!reason?.trim()) return result("发布或回滚必须填写变更原因", { entityId: state.product.id });
    return mutate(controlId, action === "rollback" ? "商品已回滚到上一已发布版本，前台 fixture 与审计已更新" : "商品变更版本已发布并同步前台 fixture", (draft) => { if (action === "rollback") { const prior = Math.max(1, draft.product.currentVersion - 1); draft.product.currentVersion = prior; draft.product.status = "published"; return { entityId: draft.product.id, version: prior, action }; } const version = draft.product.draftVersion; draft.product.currentVersion = version; draft.product.draftVersion = version + 1; draft.product.status = "published"; draft.product.versions.push({ version, status: "published", effectiveAt: draft.clock, reason }); return { entityId: draft.product.id, version, action }; }, { idempotencyKey: `product-version:${action}:${state.product.currentVersion}:${state.product.draftVersion}`, notifications: [{ role: "customer-fixture", entityId: state.product.id, text: "商品前台版本已更新" }, { role: "merchant", entityId: state.product.id, text: "商品审核结果已更新" }] });
  },
  reviewCase(controlId, decision, reason) {
    if (!reason?.trim()) return result("案例审核必须填写意见", { entityId: state.caseAsset.id });
    return mutate(controlId, decision === "approved" ? "案例审核通过并更新前台发现 fixture" : "案例已驳回补充材料，原草稿和审核意见保留", (draft) => { draft.caseAsset.status = decision; draft.caseAsset.reviewReason = reason; draft.caseAsset.version += 1; return { entityId: draft.caseAsset.id, status: decision, version: draft.caseAsset.version }; }, { idempotencyKey: `case-review:${state.caseAsset.id}:${state.caseAsset.version}`, notifications: [{ role: "content-owner", entityId: state.caseAsset.id, text: `案例审核结果：${decision}` }] });
  },
  reviewWorker(controlId, decision, reason) {
    const app = state.workerApplications["WAPP-CD-260802-001"];
    if (!reason?.trim()) return result("师傅入驻审核必须填写意见", { entityId: app.id });
    if (app.status !== "reviewing") return result("同一 WorkerApplication 已有审核结果", { entityId: app.id, status: app.status }, true);
    return mutate(controlId, `师傅入驻申请已${decision === "approved" ? "通过" : decision === "supplement" ? "退回补件" : "驳回"}`, (draft) => { const current = draft.workerApplications[app.id]; current.status = decision; current.decision = decision; current.reason = reason; current.version += 1; if (decision === "approved") draft.workers[current.workerId].status = "active"; return { entityId: current.id, workerId: current.workerId, status: current.status }; }, { idempotencyKey: `worker-review:${app.id}`, notifications: [{ role: "worker", entityId: app.id, text: `入驻审核结果：${decision}` }] });
  },
  governWorker(controlId, action, reason) {
    if (!reason?.trim()) return result("师傅治理操作必须填写原因", { entityId: "WRK-CD-0207" });
    return mutate(controlId, "师傅治理决定已生效；未完工工单已转运营跟进，待结算款保持冻结可追溯", (draft) => { const worker = draft.workers["WRK-CD-0207"]; if (action === "restore") { worker.status = "active"; worker.accepting = true; worker.settlementFrozen = false; } else { worker.status = action === "terminate" ? "terminated" : "restricted"; worker.accepting = false; worker.settlementFrozen = true; } worker.version += 1; return { entityId: worker.id, status: worker.status, settlementFrozen: worker.settlementFrozen, activeWorkOrdersPreserved: worker.activeWorkOrders.length }; }, { idempotencyKey: `worker-govern:${action}:${state.workers["WRK-CD-0207"].version}`, notifications: [{ role: "worker", entityId: "WRK-CD-0207", text: "账号与结算状态已更新" }, { role: "dispatch", entityId: "WRK-CD-0207", text: "请处理未完工工单改派" }] });
  },
  bulkAction(controlId, scope = "mixed") { return mutate(controlId, "批量操作已完成：符合条件项成功，不合格项保留原因明细", (draft) => { const id = next("bulk", "BULK-A"); const record = { id, scope, eligible: 2, succeeded: 1, failed: 1, failures: [{ objectId: "APPR-4A-002", reason: "对象版本已变化" }] }; draft.bulkResults.push(record); return { entityId: id, ...record }; }, { idempotencyKey: `bulk:${controlId}:${scope}` }); },
  exportSimulation(controlId, scope) { return mutate(controlId, "导出任务已在本地模拟队列生成，敏感字段按权限脱敏并记录审计", (draft) => { const id = next("export", "EXPORT-A"); draft.exports.push({ id, scope, status: "generated-local-simulation", masked: true }); return { entityId: id, scope }; }, { idempotencyKey: `export:${controlId}:${scope}` }); }
};

globalThis.__AIJIAZHUANG_STAGE4A_STORE__ = stage4aStore;
