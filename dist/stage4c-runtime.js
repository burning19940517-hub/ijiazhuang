import { stage4cStore } from "./stage4c-store.js";

const esc = (value) => String(value ?? "").replace(/[&<>'"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[char]));
const make = (tag, className = "", html = "") => { const element = document.createElement(tag); element.className = className; element.innerHTML = html; return element; };
const inScope = (pageId) => /^A-08-(?:0[1-9]|1[0-6])$/.test(pageId) || /^A-09-(?:0[1-9]|1[0-5])$/.test(pageId);
const asControl = (control, pageId) => ({ ...control, pageId, expectedResult: typeof control.expectedResult === "object" ? control.expectedResult : { documentedResult: control.expectedResult, expectedPageId: control.expectedPageId || null } });
const expectedPage = (control) => control.expectedResult?.expectedPageId || control.expectedPageId || null;

function entityFor(pageId) {
  if (["A-08-01", "A-08-02", "A-08-10"].includes(pageId)) return "PAY-CD-WX-001";
  if (["A-08-03", "A-08-15"].includes(pageId)) return "RECON-CD-001";
  if (["A-08-04", "A-08-05"].includes(pageId)) return "RF-CD-001";
  if (["A-08-06", "A-08-11"].includes(pageId)) return "SET-MER-CD-001";
  if (["A-08-07", "A-08-12"].includes(pageId)) return "SET-WRK-CD-001";
  if (["A-08-08", "A-08-13"].includes(pageId)) return "SB-CD-001";
  if (pageId === "A-08-09") return "INV-CD-001";
  if (["A-08-14", "A-08-16"].includes(pageId)) return "INC-CD-001";
  if (["A-09-01", "A-09-09"].includes(pageId)) return "PROM-CD-0108";
  if (["A-09-02", "A-09-10"].includes(pageId)) return "RELCHG-CD-001";
  if (["A-09-03", "A-09-11"].includes(pageId)) return "ATTR-CD-001";
  if (["A-09-04", "A-09-12"].includes(pageId)) return "COMM-RULE-V4";
  if (["A-09-05", "A-09-13"].includes(pageId)) return "COMM-CD-L1";
  if (["A-09-06", "A-09-14"].includes(pageId)) return "WD-CD-001";
  if (pageId === "A-09-07") return "REC-CD-001";
  if (pageId === "A-09-08") return "RISK-COMM-CD-001";
  if (pageId === "A-09-15") return "WALLET-CD-0108";
  return pageId;
}

function factsFor(pageId) {
  if (/^A-08-(?:01|02|03|10|14|15|16)$/.test(pageId)) return [
    "支付、退款继续引用 A-UI-5 的唯一资金真源；本地只模拟微信渠道回调、重查与打款结果。",
    "所有金额以分为最小货币单位，多商家、阶段款与合并支付必须守恒，未知结果先重查再执行后续资金动作。",
    "资金动作受角色、金额阈值、双人复核与发起人不得自审约束，并写入通知与不可变审计记录。"
  ];
  if (/^A-08-(?:04|05)$/.test(pageId)) return [
    "退款按订单项和费用项核算商品、定制、配送、安装、量房、优惠与已履约扣费，不以主单整退掩盖部分履约。",
    "待发货前用户可申请；待发货及以后由授权客服后台发起并进入审批，支付未知时禁止重复退款。",
    "退款失败保留可重试状态；成功、失败、关闭和部分退款均关联原支付单与完整责任快照。"
  ];
  if (/^A-08/.test(pageId)) return [
    "商家与师傅结算分别建账，8% 平台服务费来自版本化配置并在订单/工单级冻结快照。",
    "冻结、调整、冲正、审核和打款均保留原批次、前后金额、失败恢复与审计；不可重复结算。",
    "发票和外部打款为本地模拟，不虚构真实开票、银行或微信到账。"
  ];
  return [
    "首次有效推广绑定为 90 天，关系最多二级且防循环；覆盖、跨商品和自购规则使用版本化 fixture。",
    "佣金按退款后净商品实付额试算到分；退款、售后或风控可冻结、冲正，并保留规则快照。",
    "提现、关系变更与归因修订受权限、双人复核和发起人不得自审约束；敏感账户脱敏并全量审计。"
  ];
}

const field = (name, label, value = "", type = "text", extra = "") => `<label><span>${esc(label)}</span><input data-stage4c-field="${esc(name)}" type="${type}" value="${esc(value)}" ${extra}></label>`;
const check = (name, label, checked = true) => `<label class="stage4c-check"><input data-stage4c-field="${esc(name)}" type="checkbox" ${checked ? "checked" : ""}><span>${esc(label)}</span></label>`;
const select = (name, label, options, selected) => `<label><span>${esc(label)}</span><select data-stage4c-field="${esc(name)}">${options.map(([value, text]) => `<option value="${esc(value)}" ${value === selected ? "selected" : ""}>${esc(text)}</option>`).join("")}</select></label>`;
const reason = (value = "本地财务评审操作，保留规则版本、通知、审批链和审计记录") => `<label class="stage4c-wide"><span>处理原因 / 审批意见</span><textarea data-stage4c-field="reason" rows="3">${esc(value)}</textarea></label>`;

function fieldsFor(control, scenarioId) {
  const id = control.id; const label = control.label || control.name || id; const pageId = control.pageId;
  let html = field("query", "对象搜索 / 筛选关键词", entityFor(pageId));
  if (/列表|搜索|筛选|排序|分页|视图|刷新|工作台|对象表格/.test(label)) {
    html += select("status", "状态范围", [["all", "全部"], ["pending", "待处理"], ["exception", "异常 / 冻结"]], "all");
    html += select("sort", "排序", [["sla-asc", "SLA 临近优先"], ["updated-desc", "更新时间倒序"], ["amount-desc", "金额倒序"]], "sla-asc");
    html += field("page", "页码", "1", "number", 'min="1"');
    if (/保存/.test(label)) html += check("saveView", "保存为当前角色视图", true);
  }
  if (pageId === "A-08-02" && /合并|分摊|校验|支付批次|补差|计费基数/.test(label)) {
    html = field("total", "合并应付总额（元）", "103088.00", "number", 'step="0.01"') + field("sub1", "商家子单一（元）", "72400.00", "number", 'step="0.01"') + field("sub2", "商家子单二（元）", "30688.00", "number", 'step="0.01"') + check("rounding", "最后一项承担舍入尾差", true) + reason("合并首款与中期款中当前可支付项目，按子单与订单项冻结分摊快照");
  }
  if (["A-08-03", "A-08-10"].includes(pageId) && /重查|渠道|回调|未知|支付|流水/.test(label)) {
    html = select("channelResult", "微信渠道模拟结果", [["unknown", "处理中 / 未知"], ["success", "支付成功"], ["failed", "支付失败"]], "unknown") + reason("支付结果未知，先按微信交易号查询并记录回调版本，禁止重复扣款");
  }
  if (pageId === "A-08-04" || (pageId === "A-08-05" && /费用|可退|履约|试算|退款|审批/.test(label))) {
    html = field("goods", "商品金额（元）", "8800.00", "number", 'step="0.01"') + field("custom", "定制生产（元）", "2200.00", "number", 'step="0.01"') + field("delivery", "配送（元）", "480.00", "number", 'step="0.01"') + field("install", "安装（元）", "1200.00", "number", 'step="0.01"') + field("measurement", "量房（元）", "99.00", "number", 'step="0.01"') + field("discount", "优惠抵扣（元）", "300.00", "number", 'step="0.01"') + field("fulfilledCustom", "已履约定制扣费（元）", "1200.00", "number", 'step="0.01"') + field("fulfilledDelivery", "已履约配送扣费（元）", "480.00", "number", 'step="0.01"') + field("fulfilledInstallation", "已履约安装扣费（元）", "0.00", "number", 'step="0.01"') + check("permission", "具备退款审批权限", true) + check("selfApprove", "模拟发起人自审（应阻断）", false) + reason("待发货后由授权客服后台申请，逐项核验履约证据与责任快照");
  }
  if (["A-08-06", "A-08-07", "A-08-08", "A-08-11", "A-08-12"].includes(pageId) && /发起处理|提交复核|冻结|解冻|冲正|重开|失败重查/.test(label)) {
    html = select("target", "结算对象", [["merchant", "商家结算 SET-MER-CD-001"], ["worker", "师傅结算 SET-WRK-CD-001"]], pageId === "A-08-07" || pageId === "A-08-12" ? "worker" : "merchant") + select("settlementAction", "处理动作", [["freeze", "冻结"], ["unfreeze", "解冻并重算"], ["reverse", "冲正并保留原批次"]], /冲正|重开/.test(label) ? "reverse" : /解冻/.test(label) ? "unfreeze" : "freeze") + check("permission", "具备结算调整权限", true) + reason("售后争议或对账差异触发，保留 8% 服务费订单快照与前后金额");
  }
  if (pageId === "A-08-13" && /发起处理|提交复核|打款|失败重查|冲正|重开/.test(label)) {
    html = select("channelResult", "打款模拟结果", [["success", "成功"], ["failed", "失败可重试"]], /失败重查/.test(label) ? "failed" : "success") + check("permission", "具备结算批次审核权限", true) + check("selfApprove", "模拟发起人自审（应阻断）", false) + reason("财务复核结算批次、冻结项与收款账户后执行本地打款模拟");
  }
  if (pageId === "A-08-09" && /发起处理|提交复核|冲正|重开|红冲|开票/.test(label)) {
    html = select("invoiceAction", "发票动作", [["issue", "进入本地开票模拟队列"], ["red", "发起红冲"]], /冲正|重开|红冲/.test(label) ? "red" : "issue") + reason("客户抬头变更，关联原发票、订单金额与红冲原因；不伪造真实税务结果");
  }
  if (pageId === "A-08-15" && /发起处理|提交复核|调账|对账|差异/.test(label)) {
    html = field("platform", "平台账金额（元）", "38658.00", "number", 'step="0.01"') + field("channel", "微信渠道金额（元）", "38657.99", "number", 'step="0.01"') + reason("渠道与平台差异形成调账草案，审批前不直接影响总账");
  }
  if (["A-09-02", "A-09-10"].includes(pageId) && /发起处理|提交复核|关系|审核|冲正|重开/.test(label)) {
    html = select("toParentId", "目标上级推广员", [["PROM-CD-0999", "PROM-CD-0999 / 成都南区"], ["PROM-CD-0108", "PROM-CD-0108 / 循环关系（应阻断）"]], "PROM-CD-0999") + check("cycle", "模拟循环或超过二级（应阻断）", false) + check("permission", "具备关系变更审批权限", true) + check("selfApprove", "模拟发起人自审（应阻断）", false) + reason("推广关系申诉经证据核验后变更，保留原关系和版本历史");
  }
  if (["A-09-03", "A-09-11"].includes(pageId) && /发起处理|提交复核|归因|冲突|覆盖|失败重查/.test(label)) {
    html = select("promoterId", "最终归因推广员", [["PROM-CD-0108", "PROM-CD-0108 / 首次绑定"], ["PROM-CD-0001", "PROM-CD-0001 / 上级链接"]], "PROM-CD-0108") + check("selfPurchase", "命中自购识别（进入风险复核）", false) + reason("90 天有效期内多个链接发生覆盖冲突，按归因规则版本和触点证据人工复核");
  }
  if (["A-09-04", "A-09-12"].includes(pageId) && /发起处理|提交复核|试算|规则|金额|快照/.test(label)) {
    html = field("base", "退款后净商品实付额（元）", "10000.00", "number", 'step="0.01"') + field("firstRate", "一级比例", "0.05", "number", 'step="0.001"') + field("secondRate", "二级比例", "0.02", "number", 'step="0.001"') + reason("佣金只计算两级，配送、安装与量房默认不纳入演示基数，金额四舍五入到分");
  }
  if (["A-09-05", "A-09-07", "A-09-13"].includes(pageId) && /发起处理|提交复核|冻结|冲正|扣减|追偿|金额/.test(label)) {
    html = field("refund", "退款净额（元）", "6000.00", "number", 'step="0.01"') + check("alreadyWithdrawn", "佣金已提现且余额不足", pageId === "A-09-07") + reason("退款后按原佣金规则快照冲减；余额不足形成待追偿候选并冻结后续佣金");
  }
  if (pageId === "A-09-08" && /发起处理|提交复核|风险|冻结|失败重查/.test(label)) {
    html = check("selfPurchase", "自购命中", true) + check("linkedAccount", "关联账户命中", true) + check("brush", "疑似刷佣", false) + reason("风险证据进入人工复核，不宣称具备真实反欺诈判定能力");
  }
  if (["A-09-06", "A-09-14", "A-09-15"].includes(pageId) && /发起处理|提交复核|提现|打款|失败重查|金额|账本/.test(label)) {
    html = field("amount", "提现金额（元）", "100.00", "number", 'step="0.01"') + select("channelResult", "打款模拟结果", [["success", "成功"], ["failed", "失败可重试"]], /失败重查/.test(label) ? "failed" : "success") + check("permission", "具备提现审批权限", true) + check("selfApprove", "模拟发起人自审（应阻断）", false) + reason("核验最低额、可用余额、税费、脱敏账户与待追偿状态后处理");
  }
  if (/批量/.test(label)) html += check("permission", "具备批量财务处理权限", true) + `<p class="stage4c-inline-note">已选 4 项：预计 2 项合格，2 项因渠道未知或结算冻结失败。</p>`;
  if (/导出/.test(label)) html += check("masked", "敏感字段脱敏并记录导出审计", true);
  if (/审批|驳回|退回|处理|复核|冻结|解冻|冲正|重开|发票|红冲|关系|归因|提现|退款|结算/.test(label) && !html.includes('data-stage4c-field="reason"')) html += reason();
  html += `<input type="hidden" data-stage4c-field="scenarioId" value="${esc(scenarioId)}"><input type="hidden" data-stage4c-field="controlId" value="${esc(id)}">`;
  return html;
}

function valuesFrom(root) {
  const values = {};
  for (const item of root.querySelectorAll("[data-stage4c-field]")) values[item.dataset.stage4cField] = item.type === "checkbox" ? item.checked : item.value;
  return values;
}

function genericAction(control, values) {
  const label = control.label || control.name || control.id;
  if (/列表|搜索|筛选|排序|分页|视图|刷新|工作台|对象表格/.test(label)) return stage4cStore.setListState(control.id, control.pageId, { ...values, saveView: /保存/.test(label) || values.saveView });
  if (/批量/.test(label)) return stage4cStore.bulkAction(control.id, values.permission !== false);
  if (/导出/.test(label)) return stage4cStore.exportSimulation(control.id, control.pageId);
  return stage4cStore.record(control.id, `${label} 已产生可见且持久化的后台结果，并关联权限、通知、资金对象与审计`, { entityId: entityFor(control.pageId), action: label, scenarioId: values.scenarioId });
}

function perform(control, values) {
  const id = control.id; const label = control.label || control.name || id; const pageId = control.pageId;
  if (pageId === "A-08-02" && /合并|分摊|校验|支付批次|补差|计费基数/.test(label)) return stage4cStore.createCombinedPayment(id, values);
  if (["A-08-03", "A-08-10"].includes(pageId) && /重查|渠道|回调|未知|支付|流水/.test(label)) return stage4cStore.queryPayment(id, values.channelResult || "unknown");
  if (pageId === "A-08-04" && /试算|金额|费用|退款|处理|复核/.test(label)) return stage4cStore.calculateRefund(id, values);
  if (pageId === "A-08-05") {
    if (id === "A-08-05-CTL-22" || /提交退款审批/.test(label)) return stage4cStore.approveRefund(id, { ...values, permission: values.permission !== false });
    if (["A-08-05-CTL-24", "A-08-05-CTL-26"].includes(id) || /执行微信退款|安全重试退款/.test(label)) return stage4cStore.executeRefund(id, values.channelResult || "success");
    if (id === "A-08-05-CTL-25" || /渠道重查/.test(label)) return stage4cStore.queryPayment(id, values.channelResult || "success");
    if (/费用|可退|履约|试算/.test(label)) return stage4cStore.calculateRefund(id, values);
  }
  if (["A-08-06", "A-08-07", "A-08-08", "A-08-11", "A-08-12"].includes(pageId) && /发起处理|提交复核|冻结|解冻|冲正|重开|失败重查/.test(label)) return stage4cStore.settlementAction(id, values.target || "merchant", values.settlementAction || "freeze", values.reason, values.permission !== false);
  if (pageId === "A-08-13" && /发起处理|提交复核|打款|失败重查|冲正|重开/.test(label)) return stage4cStore.payoutBatch(id, { ...values, permission: values.permission !== false });
  if (pageId === "A-08-09" && /发起处理|提交复核|冲正|重开|红冲|开票/.test(label)) return stage4cStore.invoiceAction(id, values.invoiceAction || "issue", values.reason);
  if (pageId === "A-08-15" && /发起处理|提交复核|调账|对账|差异/.test(label)) return stage4cStore.reconcile(id, values);
  if (["A-09-03", "A-09-11"].includes(pageId) && /发起处理|提交复核|归因|冲突|覆盖|失败重查/.test(label)) return stage4cStore.resolveAttribution(id, values);
  if (["A-09-02", "A-09-10"].includes(pageId) && /发起处理|提交复核|关系|审核|冲正|重开/.test(label)) return stage4cStore.changeRelationship(id, { ...values, permission: values.permission !== false });
  if (["A-09-04", "A-09-12"].includes(pageId) && /发起处理|提交复核|试算|规则|金额|快照/.test(label)) return stage4cStore.calculateCommission(id, values);
  if (["A-09-05", "A-09-07", "A-09-13"].includes(pageId) && /发起处理|提交复核|冻结|冲正|扣减|追偿|金额/.test(label)) return stage4cStore.applyCommissionClawback(id, values);
  if (pageId === "A-09-08" && /发起处理|提交复核|风险|冻结|失败重查/.test(label)) return stage4cStore.riskCommission(id, values);
  if (["A-09-06", "A-09-15"].includes(pageId) && /发起处理|提现|金额|账本/.test(label)) return stage4cStore.requestWithdrawal(id, values);
  if (pageId === "A-09-14" && /发起处理|提交复核|提现|打款|失败重查/.test(label)) return stage4cStore.approveWithdrawal(id, { ...values, permission: values.permission !== false });
  return genericAction(control, values);
}

function resultPanel(page, control, result) {
  page.querySelector(".stage4c-action-result")?.remove();
  const entityId = result.detail?.entityId || entityFor(control.pageId);
  const panel = make("section", "stage4c-action-result", `<div><span>${result.blocked ? "操作已阻断" : "耐久业务结果"}</span><b>${esc(control.label || control.name || control.id)}</b></div><p>${esc(result.message)}</p><small data-entity-id="${esc(entityId)}">${esc(entityId)} · ${result.blocked ? "对象未改变，可按提示恢复" : "已持久化，可刷新恢复，已记录通知与审计"}</small>`);
  panel.dataset.result = result.blocked ? "blocked" : "success";
  (page.querySelector("[class*='scroll']") || page).prepend(panel);
}

function openSurface(page, control, scenarioId) {
  page.querySelector(".stage4c-overlay")?.remove();
  const snapshot = stage4cStore.get();
  const overlay = make("div", "stage4c-overlay", `<section class="stage4c-surface" role="dialog" aria-modal="true" aria-labelledby="stage4c-title">
    <header><div><small>${esc(control.pageId)} · ${esc(scenarioId)} · ${esc(snapshot.actor.role)}</small><h3 id="stage4c-title">操作：${esc(control.label || control.name || control.id)}</h3></div><button type="button" data-stage4c-close aria-label="关闭">×</button></header>
    <div class="stage4c-object"><b data-entity-id="${esc(entityFor(control.pageId))}">${esc(entityFor(control.pageId))}</b><span>状态修订 ${snapshot.revision}</span><span>操作人 ${esc(snapshot.actor.adminId)}</span></div>
    <div class="stage4c-facts">${factsFor(control.pageId).map((fact) => `<p>✓ ${esc(fact)}</p>`).join("")}</div>
    <div class="stage4c-fields">${fieldsFor(control, scenarioId)}</div>
    <p class="stage4c-validation" data-stage4c-validation aria-live="polite"></p>
    <footer><button type="button" data-stage4c-close>取消</button><button type="button" class="stage4c-primary" data-stage4c-confirm>确认执行</button></footer>
  </section>`);
  page.append(overlay);
  const close = () => overlay.remove();
  overlay.querySelectorAll("[data-stage4c-close]").forEach((button) => button.addEventListener("click", close));
  overlay.addEventListener("click", (event) => { if (event.target === overlay) close(); });
  overlay.addEventListener("keydown", (event) => { if (event.key === "Escape") close(); });
  overlay.querySelector("[data-stage4c-confirm]").addEventListener("click", (event) => {
    const button = event.currentTarget; const before = stage4cStore.get().revision; const result = perform(control, valuesFrom(overlay)); const after = stage4cStore.get().revision;
    overlay.querySelector("[data-stage4c-validation]").textContent = result.message;
    overlay.dataset.result = result.blocked || before === after ? "blocked" : "success";
    resultPanel(page, control, { ...result, blocked: result.blocked || before === after });
    button.disabled = true;
    if (after > before) setTimeout(close, 100); else setTimeout(() => { button.disabled = false; }, 120);
  });
  requestAnimationFrame(() => overlay.querySelector("input,select,textarea,button")?.focus());
}

export function enhanceStage4CAdminPage(page, pageId, scenarioId, api, controls = []) {
  if (!inScope(pageId)) return page;
  const query = location.hash.includes("?") ? new URLSearchParams(location.hash.split("?")[1]) : new URLSearchParams();
  const resetToken = query.get("reset");
  if (resetToken && globalThis.__AIJIAZHUANG_STAGE4C_RESET_TOKEN__ !== resetToken) { stage4cStore.reset(); globalThis.__AIJIAZHUANG_STAGE4C_RESET_TOKEN__ = resetToken; }
  page.classList.add("stage4c-admin-runtime"); page.dataset.stage4cSeed = stage4cStore.seedId; page.dataset.runtimeStage = "interaction-stage-4c-admin"; page.dataset.runtimeStatus = "candidate-awaiting-browser-evidence";
  const activeControls = controls.map((control) => asControl(control, pageId));
  const byId = new Map(activeControls.map((control) => [control.id, control]));
  let bound = 0;
  for (const control of activeControls) {
    const target = page.querySelector(`[data-control-id="${CSS.escape(control.id)}"]`); if (!target) continue;
    target.dataset.interactionStatus = "interaction-stage4c-candidate"; target.dataset.runtimeStage = "interaction-stage-4c-admin";
    target.removeAttribute("aria-disabled"); target.removeAttribute("disabled"); if ("disabled" in target) target.disabled = false;
    if (!["BUTTON", "A", "INPUT", "SELECT", "TEXTAREA"].includes(target.tagName)) { target.tabIndex = 0; target.setAttribute("role", "button"); }
    bound += 1;
  }
  page.dataset.stage4cBoundControls = String(bound);
  page.addEventListener("click", (event) => {
    const target = event.target.closest("[data-control-id]"); if (!target || !page.contains(target)) return;
    const control = byId.get(target.dataset.controlId); if (!control) return;
    event.preventDefault(); event.stopImmediatePropagation();
    const destination = expectedPage(control);
    if (destination) { stage4cStore.record(control.id, `${control.label || control.id} 已导航到唯一耐久页面 ${destination}`, { entityId: destination, fromPageId: pageId }); api.navigate(destination, "normal"); return; }
    openSurface(page, control, scenarioId);
  }, true);
  return page;
}
