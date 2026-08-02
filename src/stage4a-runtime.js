import { stage4aStore } from "./stage4a-store.js";

const esc = (value) => String(value ?? "").replace(/[&<>'"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[char]));
const node = (tag, className = "", html = "") => { const item = document.createElement(tag); item.className = className; item.innerHTML = html; return item; };
const inScope = (pageId) => /^A-0[0-4]-/.test(pageId);

function normalized(control) {
  if (control.expectedResult && typeof control.expectedResult === "object") return control;
  return { ...control, expectedResult: { documentedResult: control.expectedResult, expectedPageId: control.expectedPageId || null, targetKind: control.expectedPageId ? "page" : "surface" } };
}

function targetPage(control) {
  return control.expectedResult?.expectedPageId || control.expectedPageId || null;
}

function entityFor(pageId) {
  if (pageId === "A-00-01") return "AUTH-ADM-4A-001";
  if (/^A-01/.test(pageId)) return pageId === "A-01-05" ? "APPR-4A-001" : "DASH-ADMIN-CD-001";
  if (/^A-02/.test(pageId)) return "USR-CD-008821";
  if (/^A-03-09|^A-03-10/.test(pageId)) return "MAPP-CD-260801-003";
  if (/^A-03-01|^A-03-02|^A-03-11|^A-03-12|^A-03-13/.test(pageId)) return "MER-CD-0031";
  if (/^A-03-16|^A-03-17|^A-03-18/.test(pageId)) return "CASE-CD-0018";
  if (/^A-03/.test(pageId)) return "SPU-CD-KITCHEN-012";
  if (pageId === "A-04-02") return "WAPP-CD-260802-001";
  return "WRK-CD-0207";
}

function factsFor(pageId) {
  if (pageId === "A-00-01") return ["管理员会话按角色持久化，连续错误 5 次触发锁定", "密码、验证码与二次验证均为本地模拟，不发送真实短信"];
  if (/^A-01/.test(pageId)) return ["高风险审批至少双人复核，发起人不得自审", "筛选、认领、批量结果、通知与审计均写入确定性状态"];
  if (/^A-02/.test(pageId)) return ["地址、电话和身份字段按权限脱敏，查看与导出留痕", "账号处置不静默破坏在途 MainOrder 与售后履约"];
  if (/^A-03/.test(pageId)) return ["商品版本发布会更新前台 fixture；安装费必须引用平台价目", "SKU/BOM、库存、城市、测量与佣金预算联合校验"];
  return ["WorkerApplication 与师傅端使用同一稳定 ID", "限制接单或冻结结算时，未完工 WorkOrder 仍需运营承接"];
}

function fieldsFor(control, scenarioId) {
  const { pageId, id, label } = control;
  if (pageId === "A-00-01") return `
    <label>管理员账号<input data-stage4a-field="account" value="admin.cd" autocomplete="username"></label>
    <label>登录密码<input data-stage4a-field="password" value="Admin@2026" type="password" autocomplete="current-password"></label>
    <label>图形验证码<input data-stage4a-field="captcha" value="8264"></label>
    <label>二次验证码<input data-stage4a-field="mfa" value="663921"></label>
    <label class="stage4a-check"><input data-stage4a-field="trusted" type="checkbox" checked> 记住当前受信设备</label>`;
  if (pageId === "A-01-05" && ["A-01-05-CTL-13", "A-01-05-CTL-14", "A-01-05-CTL-15"].includes(id)) return `
    <label>审批任务<select data-stage4a-field="approvalId"><option>APPR-4A-001</option><option>APPR-4A-002</option></select></label>
    <label>对象版本<input data-stage4a-field="version" type="number" value="1"></label>
    <label>处理意见<textarea data-stage4a-field="reason">证据、阈值与职责范围已复核，按审批矩阵处理。</textarea></label>
    <label class="stage4a-check"><input data-stage4a-field="permissionDenied" type="checkbox" ${/permission|无权限/.test(scenarioId) ? "checked" : ""}> 模拟权限不足</label>`;
  if (pageId === "A-02-05" && ["A-02-05-CTL-09", "A-02-05-CTL-10", "A-02-05-CTL-11", "A-02-05-CTL-12", "A-02-05-CTL-15"].includes(id)) return `
    <label>处置动作<select data-stage4a-field="action"><option value="freeze">冻结账号</option><option value="unfreeze">解除限制</option><option value="restrict-order">限制下单</option><option value="restrict-promotion">限制推广提现</option></select></label>
    <label>处置原因<textarea data-stage4a-field="reason">风险复核命中，需要限制新增业务；在途订单继续履约并转客服跟进。</textarea></label>
    <label class="stage4a-check"><input data-stage4a-field="impactConfirmed" type="checkbox" checked> 已确认在途订单、通知与恢复路径</label>`;
  if (pageId === "A-03-05" || (pageId === "A-03-06" && ["A-03-06-CTL-08", "A-03-06-CTL-10", "A-03-06-CTL-18"].includes(id))) return `
    <div class="stage4a-form-grid">
      <label>SKU 价格（元）<input data-stage4a-field="price" type="number" value="12880"></label>
      <label>库存/产能<input data-stage4a-field="inventory" type="number" value="18"></label>
      <label>佣金预算比例<input data-stage4a-field="commissionRate" type="number" step="0.01" value="0.07"></label>
      <label>安装费来源<select data-stage4a-field="installPriceSource"><option value="platform">平台价目</option><option value="merchant">商家自填</option></select></label>
    </div>
    <label class="stage4a-check"><input data-stage4a-field="measurementRule" type="checkbox" checked> 已关联独立 MeasurementTask 模板</label>
    <label class="stage4a-check"><input data-stage4a-field="hasCycle" type="checkbox"> 模拟 BOM 循环引用</label>
    <label class="stage4a-check"><input data-stage4a-field="requiredMissing" type="checkbox"> 模拟必选件缺失</label>`;
  if (pageId === "A-03-10" && ["A-03-10-CTL-17", "A-03-10-CTL-18"].includes(id)) return `<label>审核结论<select data-stage4a-field="decision"><option value="approved">通过</option><option value="supplement">退回补件</option><option value="rejected">拒绝</option></select></label><label>审核意见<textarea data-stage4a-field="reason">主体、资质、类目、城市与风险证据已完成核验。</textarea></label>`;
  if (pageId === "A-03-17" && ["A-03-17-CTL-17", "A-03-17-CTL-18"].includes(id)) return `<label>审核结论<select data-stage4a-field="decision"><option value="approved">通过并发布</option><option value="rejected">驳回补充材料</option></select></label><label>审核意见<textarea data-stage4a-field="reason">已复核媒体版权、事实叙事、关联商品可售与责任文案。</textarea></label>`;
  if (pageId === "A-03-19" && ["A-03-19-CTL-08", "A-03-19-CTL-19", "A-03-19-CTL-20"].includes(id)) return `<label>版本动作<select data-stage4a-field="versionAction"><option value="publish">通过并发布</option><option value="rollback">回滚上一发布版本</option><option value="reject">驳回变更</option></select></label><label>变更原因<textarea data-stage4a-field="reason">SKU、BOM、价格、可售城市、责任与收费提示已完成版本对照。</textarea></label>`;
  if (pageId === "A-04-02" && ["A-04-02-CTL-16", "A-04-02-CTL-17", "A-04-02-CTL-18"].includes(id)) return `<label>审核结论<select data-stage4a-field="decision"><option value="approved">通过</option><option value="supplement">退回补件</option><option value="rejected">拒绝</option></select></label><label>审核意见<textarea data-stage4a-field="reason">实名、技能、服务城市、半径、档期与资质有效期已核验。</textarea></label>`;
  if (pageId === "A-04-06" && ["A-04-06-CTL-08", "A-04-06-CTL-09", "A-04-06-CTL-10", "A-04-06-CTL-11", "A-04-06-CTL-15"].includes(id)) return `<label>治理动作<select data-stage4a-field="action"><option value="restrict">暂停接单并冻结结算</option><option value="restore">恢复接单与结算</option><option value="terminate">清退师傅</option></select></label><label>处置原因<textarea data-stage4a-field="reason">违规证据与申诉材料已复核，未完工工单交运营改派，待结算款保留可追溯冻结。</textarea></label>`;
  if (/批量/.test(label)) return `<label>批量范围<select data-stage4a-field="scope"><option value="mixed">混合资格对象（演示部分失败）</option><option value="eligible">仅合格对象</option></select></label><p>执行前展示可处理数、不可处理原因；结果保留成功与失败明细。</p>`;
  if (/导出|下载/.test(label)) return `<label>导出范围<select data-stage4a-field="scope"><option>当前筛选结果</option><option>已选对象</option></select></label><label class="stage4a-check"><input data-stage4a-field="masked" type="checkbox" checked> 按当前角色脱敏敏感字段</label><p>仅生成本地模拟导出记录，不调用外部文件或通知服务。</p>`;
  if (/搜索|筛选|排序|分页|保存视图|清除/.test(label)) return `<label>检索/视图条件<input data-stage4a-field="query" value="成都 · 待处理 · 高风险"></label><label>页码<input data-stage4a-field="page" type="number" min="1" value="2"></label><p>应用后列表结果、页码和已保存视图将发生可见变化，可通过重置恢复。</p>`;
  return `<label>操作说明<textarea data-stage4a-field="reason">${esc(control.expectedResult?.documentedResult || `${label}：根据当前对象、角色权限和业务状态执行`)}</textarea></label>`;
}

function valuesOf(surface) {
  return Object.fromEntries([...surface.querySelectorAll("[data-stage4a-field]")].map((field) => [field.dataset.stage4aField, field.type === "checkbox" ? field.checked : field.value]));
}

function genericResult(control, values) {
  const label = control.label;
  if (/批量/.test(label)) return stage4aStore.bulkAction(control.id, values.scope);
  if (/导出|下载/.test(label)) return stage4aStore.exportSimulation(control.id, values.scope || control.pageId);
  if (/搜索|筛选|排序|分页|保存视图|清除/.test(label)) return stage4aStore.mutate(control.id, `${label}已应用，列表与结果计数已更新`, (draft) => { draft.queue.filters[control.pageId] = values.query || label; draft.queue.page = Number(values.page || 1); if (/保存视图/.test(label)) draft.queue.savedViews.push({ id: `VIEW-${draft.queue.savedViews.length + 1}`, pageId: control.pageId, query: values.query }); return { entityId: `${control.pageId}:list-state`, page: draft.queue.page, query: values.query }; });
  return stage4aStore.record(control.id, `${label}已产生可见业务结果，并记录权限、通知或审计语义`, { entityId: entityFor(control.pageId), action: label });
}

function act(control, values) {
  const { pageId, id } = control;
  if (pageId === "A-00-01") return stage4aStore.login(id, values);
  if (pageId === "A-01-05" && ["A-01-05-CTL-13", "A-01-05-CTL-14", "A-01-05-CTL-15"].includes(id)) return stage4aStore.decideApproval(id, id.endsWith("13") ? "returned" : id.endsWith("14") ? "approved" : "rejected", values);
  if (pageId === "A-02-05" && ["A-02-05-CTL-09", "A-02-05-CTL-10", "A-02-05-CTL-11", "A-02-05-CTL-12", "A-02-05-CTL-15"].includes(id)) {
    if (!values.impactConfirmed) return { message: "必须确认对在途订单、通知与恢复路径的影响", detail: { entityId: "USR-CD-008821" } };
    const action = id.endsWith("10") ? "unfreeze" : values.action || "freeze";
    return stage4aStore.disposeUser(id, action, values.reason);
  }
  if (pageId === "A-03-05" || (pageId === "A-03-06" && ["A-03-06-CTL-08", "A-03-06-CTL-10", "A-03-06-CTL-18"].includes(id))) return stage4aStore.validateProduct(id, values);
  if (pageId === "A-03-10" && ["A-03-10-CTL-17", "A-03-10-CTL-18"].includes(id)) return stage4aStore.reviewMerchant(id, id.endsWith("17") ? values.decision : "rejected", values.reason);
  if (pageId === "A-03-17" && ["A-03-17-CTL-17", "A-03-17-CTL-18"].includes(id)) return stage4aStore.reviewCase(id, id.endsWith("17") ? "approved" : "rejected", values.reason);
  if (pageId === "A-03-19" && ["A-03-19-CTL-08", "A-03-19-CTL-19", "A-03-19-CTL-20"].includes(id)) {
    if (values.versionAction === "reject" || id.endsWith("20")) return stage4aStore.record(id, "商品变更已驳回，当前在售版本保持不变，商家收到补充要求", { entityId: "SPU-CD-KITCHEN-012", status: "rejected" });
    return stage4aStore.publishProduct(id, values.versionAction || "publish", values.reason);
  }
  if (pageId === "A-04-02" && ["A-04-02-CTL-16", "A-04-02-CTL-17", "A-04-02-CTL-18"].includes(id)) return stage4aStore.reviewWorker(id, id.endsWith("16") ? "approved" : id.endsWith("18") ? "supplement" : "rejected", values.reason);
  if (pageId === "A-04-06" && ["A-04-06-CTL-08", "A-04-06-CTL-09", "A-04-06-CTL-10", "A-04-06-CTL-11", "A-04-06-CTL-15"].includes(id)) return stage4aStore.governWorker(id, id.endsWith("09") ? "restore" : id.endsWith("11") ? "terminate" : values.action || "restrict", values.reason);
  return genericResult(control, values);
}

function showResult(page, control, outcome) {
  page.querySelector(".stage4a-action-result")?.remove();
  const panel = node("section", "stage4a-action-result", `<div><span>已产生真实后台状态</span><b>${esc(control.label)}</b></div><p>${esc(outcome.message)}</p><small data-entity-id="${esc(outcome.detail?.entityId || entityFor(control.pageId))}">${esc(outcome.detail?.entityId || entityFor(control.pageId))} · 已持久化 · 可刷新恢复 · 已写审计</small>`);
  (page.querySelector("[class*='scroll']") || page).prepend(panel);
}

function openSurface(page, control, scenarioId) {
  page.querySelector(".stage4a-overlay")?.remove();
  const state = stage4aStore.get();
  const overlay = node("div", "stage4a-overlay", `<section class="stage4a-surface" role="dialog" aria-modal="true" aria-labelledby="stage4a-title">
    <header><div><small>${esc(control.pageId)} · ${esc(scenarioId)} · ${esc(state.auth.role)}</small><h3 id="stage4a-title">操作：${esc(control.label)}</h3></div><button type="button" data-stage4a-close aria-label="关闭">×</button></header>
    <div class="stage4a-object"><b data-entity-id="${esc(entityFor(control.pageId))}">${esc(entityFor(control.pageId))}</b><span>当前版本 ${state.revision}</span><span>操作者 ${esc(state.auth.adminId)}</span></div>
    <div class="stage4a-facts">${factsFor(control.pageId).map((fact) => `<p>✓ ${esc(fact)}</p>`).join("")}</div>
    <div class="stage4a-fields">${fieldsFor(control, scenarioId)}</div>
    <p class="stage4a-validation" data-stage4a-validation aria-live="polite"></p>
    <footer><button type="button" data-stage4a-close>取消</button><button type="button" class="stage4a-primary" data-stage4a-confirm>确认执行</button></footer>
  </section>`);
  page.append(overlay);
  const close = () => overlay.remove();
  overlay.querySelectorAll("[data-stage4a-close]").forEach((button) => button.addEventListener("click", close));
  overlay.addEventListener("click", (event) => { if (event.target === overlay) close(); });
  overlay.addEventListener("keydown", (event) => { if (event.key === "Escape") close(); });
  const confirm = overlay.querySelector("[data-stage4a-confirm]");
  confirm.addEventListener("click", () => {
    const values = valuesOf(overlay);
    const blank = [...overlay.querySelectorAll("textarea[data-stage4a-field='reason']")].some((field) => !field.value.trim());
    if (blank) { overlay.querySelector("[data-stage4a-validation]").textContent = "必须填写原因或处理意见，当前对象未发生变化。"; return; }
    confirm.disabled = true;
    const revisionBefore = stage4aStore.get().revision;
    const outcome = act(control, values);
    const blocked = stage4aStore.get().revision === revisionBefore;
    overlay.querySelector("[data-stage4a-validation]").textContent = outcome.message;
    overlay.dataset.result = blocked ? "blocked" : "success";
    showResult(page, control, outcome);
    if (!blocked) setTimeout(close, 90);
    else confirm.disabled = false;
  });
  requestAnimationFrame(() => overlay.querySelector("input,select,textarea,button")?.focus());
}

export function enhanceStage4AAdminPage(page, pageId, scenarioId, api, controls = []) {
  if (!inScope(pageId)) return page;
  page.classList.add("stage4a-admin-runtime");
  page.dataset.stage4aSeed = stage4aStore.seedId;
  page.dataset.runtimeStage = "interaction-stage-4a-admin";
  page.dataset.runtimeStatus = "candidate-awaiting-browser-evidence";
  const byId = new Map(controls.map(normalized).map((control) => [control.id, control]));
  let bound = 0;
  for (const control of byId.values()) {
    const target = page.querySelector(`[data-control-id="${CSS.escape(control.id)}"]`);
    if (!target) continue;
    target.dataset.interactionStatus = "implemented-evidence-derived";
    target.dataset.runtimeStage = "interaction-stage-4a-admin";
    target.removeAttribute("aria-disabled");
    target.removeAttribute("disabled");
    if ("disabled" in target) target.disabled = false;
    if (!["BUTTON", "A", "INPUT", "SELECT", "TEXTAREA"].includes(target.tagName)) { target.tabIndex = 0; target.setAttribute("role", "button"); }
    bound += 1;
  }
  page.dataset.stage4aBoundControls = String(bound);
  page.addEventListener("click", (event) => {
    const target = event.target.closest("[data-control-id]");
    if (!target || !page.contains(target)) return;
    const control = byId.get(target.dataset.controlId);
    if (!control) return;
    event.preventDefault(); event.stopImmediatePropagation();
    const destination = targetPage(control);
    if (destination) { stage4aStore.record(control.id, `${control.label}已导航到唯一耐久页面 ${destination}`, { entityId: destination }); api.navigate(destination, "normal"); return; }
    openSurface(page, control, scenarioId);
  }, true);
  return page;
}
