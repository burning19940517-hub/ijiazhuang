import { stage4bStore } from "./stage4b-store.js";
import { stage1ImplementedControlIdSet } from "./stage1-evidence.js";

const esc = (value) => String(value ?? "").replace(/[&<>'"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[char]));
const make = (tag, className = "", html = "") => { const element = document.createElement(tag); element.className = className; element.innerHTML = html; return element; };
const inScope = (pageId) => /^A-05-(?:0[1-9]|1[0-3])$/.test(pageId) || /^A-06-(?:0[1-9]|1[0-8])$/.test(pageId) || /^A-07-0[1-8]$/.test(pageId);
const asControl = (control, pageId) => ({ ...control, pageId, expectedResult: typeof control.expectedResult === "object" ? control.expectedResult : { documentedResult: control.expectedResult, expectedPageId: control.expectedPageId || null } });
const expectedPage = (control) => control.expectedResult?.expectedPageId || control.expectedPageId || null;

function entityFor(pageId) {
  if (/^A-05-0[1-2]|^A-05-(?:07|08|09|10|11)$/.test(pageId)) return "MT-PLATFORM-0001";
  if (/^A-05-(?:03|04|05|12|13)$/.test(pageId)) return "QUOTE-CD-0008";
  if (pageId === "A-05-06") return "POC-CD-0001";
  if (/^A-06-(?:01|02|03|04|05|06|07|08|09|10)$/.test(pageId)) return "MO-CD-260802-01";
  if (/^A-06-(?:11|12)$/.test(pageId)) return "SHIP-CD-001";
  if (pageId === "A-06-13") return "ID-CD-0001";
  if (/^A-06-(?:14|15|16|17|18)$/.test(pageId)) return "WO-0001";
  if (/^A-07/.test(pageId)) return pageId === "A-07-06" ? "DISPATCH-RULE-INSTALL-V3" : "DT-INSTALL-001";
  return pageId;
}

function factsFor(pageId) {
  if (/^A-05/.test(pageId)) return [
    "每个 SelectionItem 独立拥有 MeasurementTask；同 SKU 再购是新任务，不是 revision。",
    "平台量房错误由平台负责；用户自测尺寸错误由用户承担，责任随确认快照冻结。",
    "方案、尺寸、责任、报价与商家履约能力全部确认后，才允许生成正式主订单。"
  ];
  if (/^A-06/.test(pageId)) return [
    "MainOrder 聚合展示，MerchantSubOrder、OrderItem、物流、安装、退款和结算归属独立可追溯。",
    "30%/50%/20% 阶段款按最小货币单位计算；触发、截止和逾期策略引用可配置版本。",
    "安装需求不等于安装工单；平台统一安装费，人工调整需要权限、原因、阈值审批和审计。"
  ];
  return [
    "平台派单而非用户直聘；量房和安装使用不同来源对象与策略版本。",
    "候选必须同时满足城市、1km范围、技能、档期、接单上限与账号状态。",
    "前台与候选列表不展示手机号；必要查看受权限控制并记录审计。"
  ];
}

const field = (name, label, value = "", type = "text", extra = "") => `<label><span>${esc(label)}</span><input data-stage4b-field="${esc(name)}" type="${type}" value="${esc(value)}" ${extra}></label>`;
const check = (name, label, checked = true) => `<label class="stage4b-check"><input data-stage4b-field="${esc(name)}" type="checkbox" ${checked ? "checked" : ""}><span>${esc(label)}</span></label>`;
const select = (name, label, options, selected) => `<label><span>${esc(label)}</span><select data-stage4b-field="${esc(name)}">${options.map(([value, text]) => `<option value="${esc(value)}" ${value === selected ? "selected" : ""}>${esc(text)}</option>`).join("")}</select></label>`;
const reason = (value = "本地评审操作，保留对象版本、通知与审计记录") => `<label class="stage4b-wide"><span>处理原因 / 审批意见</span><textarea data-stage4b-field="reason" rows="3">${esc(value)}</textarea></label>`;

function fieldsFor(control, scenarioId) {
  const id = control.id; const label = control.label || control.name || id;
  let html = field("query", "对象搜索 / 筛选关键词", entityFor(control.pageId));
  if (/列表|搜索|筛选|排序|分页|视图|刷新|地图列表/.test(label)) {
    html += select("status", "状态范围", [["all", "全部"], ["pending", "待处理"], ["exception", "异常 / 超时"]], "all");
    html += select("sort", "排序", [["sla-asc", "SLA 临近优先"], ["updated-desc", "更新时间倒序"], ["amount-desc", "金额倒序"]], "sla-asc");
    html += field("page", "页码", "1", "number", 'min="1"');
    if (/保存/.test(label)) html += check("saveView", "保存为当前角色视图", true);
  }
  if (id === "A-05-02-CTL-22") html = reason("墙面 W-08 照片缺少标尺，退回同一量房任务补充并生成下一 revision");
  if (id === "A-05-02-CTL-23") html = check("responsibility", "确认平台量房责任快照", true) + check("evidence", "确认房间、多墙面与照片证据冻结", true);
  if (["A-05-13-CTL-17", "A-05-13-CTL-18", "A-05-13-CTL-20", "A-05-05-CTL-21", "A-05-05-CTL-22"].includes(id)) {
    const defaultDecision = id.endsWith("17") ? "accepted" : id.endsWith("20") ? "timeout" : "rejected";
    html = select("decision", "商家处理结果", [["accepted", "确认履约与报价"], ["rejected", "拒绝履约"], ["timeout", "确认超时"], ["requote", "提出新报价"]], defaultDecision) + reason("商家当前产能不足，需评估替代候选并由用户重新确认");
  }
  if (/^A-05-05/.test(control.pageId) && /候选|替代|提交复核|对照/.test(label)) html += select("candidateId", "替代候选", [["MER-CD-ALT-001", "蓉居智造 / 同规格暖白"], ["MER-CD-ALT-002", "川筑模块家居 / 交期增加2天"]], "MER-CD-ALT-001") + check("userReconfirm", "替代方案必须由用户重新确认", true);
  if (id === "A-05-06-CTL-15" || id === "A-05-06-CTL-17" || id === "A-05-06-CTL-19") html = check("measurement", "测量快照已确认", true) + check("responsibility", "责任快照已确认", true) + check("solution", "方案已确认", true) + check("quote", "最终报价已确认", true) + check("merchant", "商家履约能力已确认", true);
  if (/^A-06-07/.test(control.pageId) && /校验|拆分|补差|发布/.test(label)) html = field("orderTotal", "主订单总额（元）", "128860.00", "number", 'step="0.01"') + field("sub1", "商家子单一（元）", "90500.00", "number", 'step="0.01"') + field("sub2", "商家子单二（元）", "38360.00", "number", 'step="0.01"') + check("rounding", "最后一项承担舍入尾差", true);
  if (/^A-06-04/.test(control.pageId) && /延期|逾期|关闭|提醒/.test(label)) html = select("paymentAction", "阶段款处置", [["overdue", "标记逾期并暂停履约"], ["extend", "授权延期"], ["close", "关闭评估"]], id.endsWith("20") ? "extend" : "overdue") + check("permission", "当前角色具备阶段款处理权限", true) + reason("用户已联系平台说明付款安排，申请延期并进入审批审计");
  if (id === "A-06-02-CTL-22" || (/^A-06-/.test(control.pageId) && /退款/.test(label))) html = check("shipped", "订单已进入待发货及以后", true) + check("authorizedSupport", "授权客服后台发起", true) + reason("配送异常导致用户申请取消当前子单，按订单项核算可退金额");
  if (/^A-06-13/.test(control.pageId) && /闸门|创建工单|开放派单|评估/.test(label)) html = check("delivery", "相关商品配送状态可确认", true) + check("appointment", "用户预约意向已收集", true) + check("address", "地址与服务范围完整", true) + check("skill", "技能模板完整", true) + check("price", "平台安装价目快照完整", true);
  if (/^A-06-17/.test(control.pageId) && /必要|用户确认|原方案|暂停|复核|增项审核/.test(label)) html = check("necessary", "该增项属于必要增项", true) + select("userDecision", "用户决定", [["pending", "待确认"], ["accepted", "同意平台内增项"], ["rejected", "拒绝增项"]], "rejected") + check("originalFeasible", "不增加该项时原方案仍可履约", false) + reason("现场墙体基层不满足安装条件，需平台复核替代方案");
  if (/^A-06-18/.test(control.pageId) && /退回|通过完工|整改|验收/.test(label)) html = select("completionDecision", "完工审核决定", [["approved", "通过并等待用户验收"], ["rejected", "退回整改 / 补证"]], id === "A-06-18-CTL-14" ? "approved" : "rejected") + check("evidenceComplete", "完工清单、前中后照片与责任确认齐全", true) + reason("收口板边缘存在明显缝隙，退回整改并保留原证据");
  if (/^A-07-02/.test(control.pageId) && /候选|师傅|距离|技能|档期|上限|风险|隐私|联系方式|推荐/.test(label)) html = select("taskId", "派单任务", [["DT-INSTALL-001", "安装派单 DT-INSTALL-001"], ["DT-MEASURE-001", "量房派单 DT-MEASURE-001"]], "DT-INSTALL-001") + `<div class="stage4b-candidate-preview"><b>公开候选字段</b><span>周明远 · 4.9分 · 0.5—1km · 柜体安装</span><small>手机号、微信、证件和精确轨迹不在候选结果中</small></div>`;
  if (/^A-07-04/.test(control.pageId) && /派单|师傅|并发锁|Assignment/.test(label)) html = select("taskId", "派单任务", [["DT-INSTALL-001", "安装工单 WO-0001"], ["DT-MEASURE-001", "量房任务 MT-PLATFORM-0001"]], "DT-INSTALL-001") + select("workerId", "通过资格校验的候选", [["WRK-CD-0207", "周明远 / 4.9 / 0.7km"], ["WRK-CD-0318", "陈师傅 / 跨城市（应阻断）"]], "WRK-CD-0207") + field("version", "并发版本", "1", "number", 'min="1"') + reason("系统建议候选满足城市、半径、技能、档期和接单上限");
  if (/^A-07-05/.test(control.pageId) && /释放|重算|替代|改派|升级/.test(label)) html = reason("原师傅拒单或响应超时，保留历史尝试并重新计算候选");
  if (/批量/.test(label)) html += check("permission", "当前角色具备批量操作权限", true) + `<p class="stage4b-inline-note">已选 3 项：预计 2 项合格，1 项因版本或前置资料失败。</p>`;
  if (/审批|驳回|退回|发布|回滚|改价|取消|冻结|撤回|人工|处置|提交|确认/.test(label) && !html.includes("data-stage4b-field=\"reason\"")) html += reason();
  html += `<input type="hidden" data-stage4b-field="scenarioId" value="${esc(scenarioId)}"><input type="hidden" data-stage4b-field="controlId" value="${esc(id)}">`;
  return html;
}

function valuesFrom(root) {
  const values = {};
  for (const item of root.querySelectorAll("[data-stage4b-field]")) values[item.dataset.stage4bField] = item.type === "checkbox" ? item.checked : item.value;
  return values;
}

function genericAction(control, values) {
  const label = control.label || control.name || control.id;
  if (/列表|搜索|筛选|排序|分页|视图|刷新|地图列表/.test(label)) return stage4bStore.setListState(control.id, control.pageId, { ...values, saveView: /保存/.test(label) || values.saveView });
  if (/批量/.test(label)) return stage4bStore.bulkAction(control.id, values.permission !== false);
  if (/导出/.test(label)) return stage4bStore.exportSimulation(control.id, control.pageId);
  return stage4bStore.record(control.id, `${label}已产生可见且持久化的后台结果，关联权限、通知与审计`, { entityId: entityFor(control.pageId), action: label, scenarioId: values.scenarioId });
}

function perform(control, values) {
  const id = control.id; const label = control.label || control.name || id;
  if (id === "A-05-02-CTL-22") return stage4bStore.returnMeasurementReport(id, values.reason);
  if (id === "A-05-02-CTL-23") return values.responsibility && values.evidence ? stage4bStore.confirmMeasurement(id) : { message: "必须确认责任与证据快照后才能冻结", detail: { entityId: "MT-PLATFORM-0001" }, blocked: true };
  if (["A-05-13-CTL-17", "A-05-13-CTL-18", "A-05-13-CTL-20", "A-05-05-CTL-21", "A-05-05-CTL-22"].includes(id)) return stage4bStore.merchantDecision(id, values.decision || "rejected", values.reason);
  if (/^A-05-05/.test(control.pageId) && /候选|替代|提交复核|对照/.test(label)) return stage4bStore.selectReplacement(id, values.candidateId);
  if (id === "A-05-06-CTL-15") return stage4bStore.runPreOrderCheck(id, values);
  if (id === "A-05-06-CTL-17" || id === "A-05-06-CTL-19") { const checked = stage4bStore.runPreOrderCheck(id, values); return checked.blocked ? checked : stage4bStore.createMainOrder(id); }
  if (/^A-06-07/.test(control.pageId) && /校验|拆分|补差|发布/.test(label)) return stage4bStore.validateSplit(id, values);
  if (/^A-06-04/.test(control.pageId) && /延期|逾期|关闭|提醒/.test(label)) return stage4bStore.stagePaymentAction(id, values.paymentAction || "overdue", values.reason, values.permission !== false);
  if (id === "A-06-11-CTL-20") return stage4bStore.refreshShipment(id);
  if (id === "A-06-02-CTL-22" || (/^A-06-/.test(control.pageId) && /退款/.test(label))) return stage4bStore.createRefund(id, values);
  if (/^A-06-13/.test(control.pageId) && /闸门|创建工单|开放派单|评估/.test(label)) return stage4bStore.createWorkOrder(id, values);
  if (/^A-06-17/.test(control.pageId) && /必要|用户确认|原方案|暂停|复核|增项审核/.test(label)) return stage4bStore.decideVariation(id, values);
  if (/^A-06-18/.test(control.pageId) && /退回|通过完工|整改|验收/.test(label)) return stage4bStore.reviewCompletion(id, values.completionDecision || "rejected", values.reason);
  if (/^A-07-02/.test(control.pageId) && /候选|师傅|距离|技能|档期|上限|风险|隐私|联系方式|推荐/.test(label)) return stage4bStore.eligibleCandidates(id, values.taskId);
  if (/^A-07-04/.test(control.pageId) && /派单|师傅|并发锁|Assignment/.test(label)) return stage4bStore.assignDispatch(id, values);
  if (/^A-07-05/.test(control.pageId) && /释放|重算|替代|改派|升级/.test(label)) return stage4bStore.redispatch(id, values.reason);
  return genericAction(control, values);
}

function resultPanel(page, control, result) {
  page.querySelector(".stage4b-action-result")?.remove();
  const panel = make("section", "stage4b-action-result", `<div><span>${result.blocked ? "操作已阻断" : "耐久业务结果"}</span><b>${esc(control.label || control.name || control.id)}</b></div><p>${esc(result.message)}</p><small data-entity-id="${esc(result.detail?.entityId || entityFor(control.pageId))}">${esc(result.detail?.entityId || entityFor(control.pageId))} · ${result.blocked ? "对象未改变，可按提示恢复" : "已持久化，可刷新恢复，已记录审计"}</small>`);
  panel.dataset.result = result.blocked ? "blocked" : "success";
  (page.querySelector("[class*='scroll']") || page).prepend(panel);
}

function openSurface(page, control, scenarioId) {
  page.querySelector(".stage4b-overlay")?.remove();
  const snapshot = stage4bStore.get();
  const title = `操作：${control.label || control.name || control.id}`;
  const overlay = make("div", "stage4b-overlay", `<section class="stage4b-surface" role="dialog" aria-modal="true" aria-labelledby="stage4b-title">
    <header><div><small>${esc(control.pageId)} · ${esc(scenarioId)} · ${esc(snapshot.actor.role)}</small><h3 id="stage4b-title">${esc(title)}</h3></div><button type="button" data-stage4b-close aria-label="关闭">×</button></header>
    <div class="stage4b-object"><b data-entity-id="${esc(entityFor(control.pageId))}">${esc(entityFor(control.pageId))}</b><span>状态修订 ${snapshot.revision}</span><span>操作人 ${esc(snapshot.actor.adminId)}</span></div>
    <div class="stage4b-facts">${factsFor(control.pageId).map((fact) => `<p>✓ ${esc(fact)}</p>`).join("")}</div>
    <div class="stage4b-fields">${fieldsFor(control, scenarioId)}</div>
    <p class="stage4b-validation" data-stage4b-validation aria-live="polite"></p>
    <footer><button type="button" data-stage4b-close>取消</button><button type="button" class="stage4b-primary" data-stage4b-confirm>确认执行</button></footer>
  </section>`);
  page.append(overlay);
  const close = () => overlay.remove();
  overlay.querySelectorAll("[data-stage4b-close]").forEach((button) => button.addEventListener("click", close));
  overlay.addEventListener("click", (event) => { if (event.target === overlay) close(); });
  overlay.addEventListener("keydown", (event) => { if (event.key === "Escape") close(); });
  overlay.querySelector("[data-stage4b-confirm]").addEventListener("click", (event) => {
    const button = event.currentTarget; const before = stage4bStore.get().revision; const result = perform(control, valuesFrom(overlay)); const after = stage4bStore.get().revision;
    overlay.querySelector("[data-stage4b-validation]").textContent = result.message;
    overlay.dataset.result = result.blocked || before === after ? "blocked" : "success";
    resultPanel(page, control, { ...result, blocked: result.blocked || before === after });
    button.disabled = true;
    if (after > before) setTimeout(close, 100); else setTimeout(() => { button.disabled = false; }, 120);
  });
  requestAnimationFrame(() => overlay.querySelector("input,select,textarea,button")?.focus());
}

export function enhanceStage4BAdminPage(page, pageId, scenarioId, api, controls = []) {
  if (!inScope(pageId)) return page;
  const hashQuery = location.hash.includes("?") ? new URLSearchParams(location.hash.split("?")[1]) : new URLSearchParams();
  const resetToken = hashQuery.get("reset");
  if (resetToken && globalThis.__AIJIAZHUANG_STAGE4B_RESET_TOKEN__ !== resetToken) {
    stage4bStore.reset();
    globalThis.__AIJIAZHUANG_STAGE4B_RESET_TOKEN__ = resetToken;
  }
  page.classList.add("stage4b-admin-runtime"); page.dataset.stage4bSeed = stage4bStore.seedId; page.dataset.runtimeStage = "interaction-stage-4b-admin"; page.dataset.runtimeStatus = "candidate-awaiting-browser-evidence";
  const activeControls = controls.map((control) => asControl(control, pageId)).filter((control) => !stage1ImplementedControlIdSet.has(control.id));
  const byId = new Map(activeControls.map((control) => [control.id, control]));
  let bound = 0;
  for (const control of activeControls) {
    const target = page.querySelector(`[data-control-id="${CSS.escape(control.id)}"]`); if (!target) continue;
    target.dataset.interactionStatus = "interaction-stage4b-candidate"; target.dataset.runtimeStage = "interaction-stage-4b-admin";
    target.removeAttribute("aria-disabled"); target.removeAttribute("disabled"); if ("disabled" in target) target.disabled = false;
    if (!["BUTTON", "A", "INPUT", "SELECT", "TEXTAREA"].includes(target.tagName)) { target.tabIndex = 0; target.setAttribute("role", "button"); }
    bound += 1;
  }
  page.dataset.stage4bBoundControls = String(bound);
  page.addEventListener("click", (event) => {
    const target = event.target.closest("[data-control-id]"); if (!target || !page.contains(target)) return;
    const control = byId.get(target.dataset.controlId); if (!control) return;
    event.preventDefault(); event.stopImmediatePropagation();
    const destination = expectedPage(control);
    if (destination) { stage4bStore.record(control.id, `${control.label || control.id}已导航到唯一耐久页面 ${destination}`, { entityId: destination, fromPageId: pageId }); api.navigate(destination, "normal"); return; }
    openSurface(page, control, scenarioId);
  }, true);
  return page;
}
