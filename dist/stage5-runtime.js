import { stage5Store } from "./stage5-store.js";

const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
const make = (tag, className, html = "") => { const node = document.createElement(tag); node.className = className; node.innerHTML = html; return node; };
const field = (name, label, value = "", type = "text") => `<label><span>${esc(label)}</span><input data-stage5-field="${esc(name)}" type="${esc(type)}" value="${esc(value)}"></label>`;
const select = (name, label, values, selected) => `<label><span>${esc(label)}</span><select data-stage5-field="${esc(name)}">${values.map(([value, text]) => `<option value="${esc(value)}"${value === selected ? " selected" : ""}>${esc(text)}</option>`).join("")}</select></label>`;
const check = (name, label, checked = false) => `<label class="stage5-check"><input data-stage5-field="${esc(name)}" type="checkbox"${checked ? " checked" : ""}><span>${esc(label)}</span></label>`;
const textarea = (name, label, value = "") => `<label class="stage5-wide"><span>${esc(label)}</span><textarea data-stage5-field="${esc(name)}">${esc(value)}</textarea></label>`;

const actions = {
  "C-04-CTL-09": { action: "createSelection", title: "创建独立选品项与测量任务" },
  "C-06-CTL-06": { action: "duplicateSelection", title: "同 SKU 再购并创建新任务" },
  "C-06-CTL-08": { action: "continueMeasurement", title: "继续当前选品项" },
  "C-07-03-CTL-04": { action: "addRoom", title: "新增房间" },
  "C-07-03-CTL-05": { action: "addWall", title: "新增墙面" },
  "C-07-03-CTL-07": { action: "addDeduction", title: "新增门窗或洞口扣减" },
  "C-07-03-CTL-08": { action: "saveMeasurementDraft", title: "保存测量草稿" },
  "C-07-03-CTL-09": { action: "addEvidence", title: "绑定墙面照片" },
  "C-07-05-CTL-06": { action: "confirmResponsibility", title: "确认测量责任" },
  "C-07-05-CTL-07": { action: "createMeasurementSnapshot", title: "生成测量快照" },
  "C-07-05-CTL-09": { action: "goSolution", title: "进入方案确认" },
  "C-08-01-CTL-08": { action: "bookPlatformMeasurement", title: "支付 99 元并预约平台量房" },
  "C-08-01-CTL-09": { action: "cancelMeasurement", title: "取消或失约恢复分支" },
  "C-08-02-CTL-07": { action: "cancelMeasurement", title: "取消或失约恢复分支" },
  "A-07-02-CTL-28": { action: "createDispatch", title: "创建并开放平台派单" },
  "T-15-01-CTL-10": { action: "acceptMeasurementDispatch", title: "接受量房任务并进入现场采集" },
  "T-15-02-CTL-04": { action: "addRoom", title: "现场新增房间" },
  "T-15-02-CTL-05": { action: "addWall", title: "现场新增墙面" },
  "T-15-02-CTL-08": { action: "addDeduction", title: "现场门窗扣减" },
  "T-15-02-CTL-09": { action: "addEvidence", title: "现场照片证据" },
  "T-15-02-CTL-12": { action: "saveMeasurementDraft", title: "保存离线量房草稿" },
  "T-15-02-CTL-13": { action: "confirmResponsibility", title: "确认平台测量责任" },
  "T-15-02-CTL-14": { action: "submitPlatformReport", title: "提交平台量房报告" },
  "S1-A0511-RETURN": { action: "returnPlatformReport", title: "退回报告并创建同任务修订" },
  "A-05-11-CTL-20": { action: "approvePlatformReport", title: "通过报告并冻结快照" },
  "C-08-03-CTL-11": { action: "goSolution", title: "从量房报告进入方案" },
  "C-09-01-CTL-09": { action: "createSolutionQuote", title: "确认方案、尺寸与责任" },
  "A-05-13-CTL-17": { action: "merchantAccept", title: "商家接受报价" },
  "A-05-13-CTL-18": { action: "merchantReject", title: "商家拒绝报价" },
  "A-05-13-CTL-21": { action: "merchantTimeout", title: "商家确认超时" },
  "C-09-02-CTL-08": { action: "acceptAlternateQuote", title: "重新确认替代报价" },
  "C-09-02-CTL-07": { action: "goAlternateQuote", title: "查看替代商家与新报价" },
  "C-09-02-CTL-09": { action: "goOrderConfirm", title: "进入主订单确认" },
  "C-09-03-CTL-10": { action: "createMainOrder", title: "生成正式主订单与商家子单" },
  "S1-PAY-SUCCESS": { action: "paySuccess", title: "模拟微信支付成功" },
  "S1-PAY-FAIL": { action: "payFailed", title: "模拟微信支付失败" },
  "S1-PAY-UNKNOWN": { action: "payUnknown", title: "模拟支付结果未知" },
  "C-10-02-CTL-05": { action: "paySuccess", title: "安全重试支付" },
  "C-10-02-CTL-06": { action: "queryPayment", title: "查询未知支付结果" },
  "C-10-02-CTL-07": { action: "goOrderDetail", title: "查看主订单" },
  "A-06-05-CTL-20": { action: "createShipment", title: "按商家子单创建物流包裹" },
  "A-06-13-CTL-22": { action: "createInstallationDemand", title: "创建安装需求壳" },
  "A-06-13-CTL-23": { action: "createInstallationDispatch", title: "开放安装派单" },
  "T-03-CTL-10": { action: "acceptInstallationDispatch", title: "接受安装派单" },
  "T-03-CTL-11": { action: "rejectInstallationDispatch", title: "拒绝安装派单" },
  "T-05-CTL-17": { action: "appointWork", title: "确认预约" },
  "T-06-CTL-03": { action: "arriveWork", title: "到场签到" },
  "T-06-CTL-10": { action: "startWork", title: "确认开工" },
  "T-06-CTL-15": { action: "saveWorkDraft", title: "保存离线施工草稿" },
  "T-07-CTL-08": { action: "createAddition", title: "提交平台内增项" },
  "S1-C1604-ACCEPT-ADDITIONAL": { action: "acceptAddition", title: "接受平台内增项" },
  "S1-C1604-REJECT-ADDITIONAL": { action: "rejectAddition", title: "拒绝必要增项" },
  "T-08-CTL-11": { action: "submitCompletion", title: "提交完工证据" },
  "C-18-CTL-08": { action: "acceptWork", title: "验收通过" },
  "C-18-CTL-09": { action: "rejectWork", title: "验收不通过并进入整改" },
  "S1-C18-ADVANCE-30D": { action: "advanceAutoComplete", title: "推进 30 天自动完工" },
  "C-19-01-CTL-13": { action: "createAfterSales", title: "提交售后或退款申请" },
  "A-08-05-CTL-22": { action: "createAdminRefund", title: "创建客服后台退款" },
  "A-08-05-CTL-24": { action: "executeRefund", title: "执行退款模拟" },
  "A-08-05-CTL-26": { action: "retryRefund", title: "安全重试退款" },
  "A-10-03-CTL-26": { action: "createRemediation", title: "提交责任初判并创建整改" },
  "A-10-12-CTL-30": { action: "escalateDispute", title: "整改失败升级争议" },
  "C-20-02-CTL-07": { action: "createReferral", title: "生成分享并建立归因" },
  "A-09-04-CTL-20": { action: "calculateCommission", title: "计算一级二级佣金" },
  "C-20-05-CTL-08": { action: "requestWithdrawal", title: "提交提现" },
  "A-09-12-CTL-20": { action: "clawback", title: "退款佣金冲正与追偿" },
  "C-14-CTL-03": { action: "goMessageReference", title: "打开会话关联业务对象" },
  "C-14-CTL-13": { action: "sendCustomerMessage", title: "用户发送业务消息" },
  "T-09-02-CTL-10": { action: "sendWorkerMessage", title: "师傅回复业务消息" },
  "A-10-09-CTL-24": { action: "sendAdminMessage", title: "客服发送业务消息" },
  "A-12-08-CTL-30": { action: "publishPaymentRule", title: "发布阶段款规则新版本" },
  "A-12-08-CTL-31": { action: "rollbackPaymentRule", title: "回滚阶段款规则" }
};

function values(root) { const result = {}; for (const item of root.querySelectorAll("[data-stage5-field]")) result[item.dataset.stage5Field] = item.type === "checkbox" ? item.checked : item.value; return result; }
function fieldsFor(action) {
  const data = stage5Store.get(); const context = stage5Store.context();
  if (action === "createSelection") return select("productType", "商品类型", [["whole", "整装"], ["local", "局改"], ["component", "散件"]], "whole") + field("skuId", "SKU", "SKU-KIT-S5-001") + select("method", "测量方式", [["self", "用户自测"], ["platform", "99元平台量房"]], "self") + field("quantity", "数量", "1", "number") + field("key", "幂等键", `selection-${data.revision + 1}`);
  if (action === "addRoom") return field("name", "房间名称", context.task?.method === "platform" ? "主卧" : "客厅");
  if (action === "addWall") return field("length", "墙长（米）", "3.60", "number") + field("height", "墙高（米）", "2.70", "number") + textarea("note", "墙面备注", "含踢脚线与收口位置");
  if (action === "addDeduction") return select("type", "扣减类型", [["door", "门洞"], ["window", "窗洞"], ["opening", "其他洞口"]], "door") + field("width", "宽（米）", "0.90", "number") + field("height", "高（米）", "2.00", "number");
  if (action === "addEvidence") return check("fail", "模拟首次上传失败并保留草稿", false);
  if (action === "bookPlatformMeasurement") return field("address", "服务地址", "成都市锦江区锦江逸家 2 栋 1602") + field("slot", "预约时段", "2026-08-03 09:00");
  if (action === "cancelMeasurement") return select("stage", "取消/失约阶段", [["before-dispatch", "派单前取消"], ["worker-accepted", "师傅接单后取消"], ["no-show", "用户失约"]], "before-dispatch");
  if (action === "createDispatch" || action === "createInstallationDispatch") return select("type", "派单类型", [["measurement", "平台量房"], ["installation", "安装履约"]], action === "createDispatch" ? (context.demand ? "installation" : "measurement") : "installation");
  if (["merchantReject", "merchantTimeout"].includes(action)) return textarea("reason", "拒绝/超时原因", "成都仓产能不足，无法在承诺周期交付");
  if (["paySuccess", "payFailed", "payUnknown"].includes(action)) return select("ratio", "阶段款期次", [["30", "30% 首款"], ["50", "50% 中期款"], ["20", "20% 尾款"]], "30");
  if (action === "appointWork") return field("slot", "上门时间", "2026-08-06 09:00");
  if (action === "saveWorkDraft") return textarea("draft", "离线施工日志", "墙板安装完成 60%，网络恢复后补传照片。");
  if (action === "createAddition") return check("necessary", "必要增项", true) + field("amountCents", "平台价目金额（分）", "68000", "number") + textarea("reason", "增项原因", "基层强度不足，需要平台价目内加固处理");
  if (action === "rejectAddition") return check("originalFeasible", "原方案仍可安全履约", false);
  if (action === "createAfterSales") return select("issueType", "问题类型", [["product-quality", "商品质量"], ["platform-measurement", "平台量房尺寸"], ["user-self-measurement", "用户自测尺寸"], ["installation-quality", "安装质量"]], "installation-quality") + select("mode", "处理入口", [["after-sales", "售后整改"], ["refund-before-shipment", "待发货前用户退款"]], "after-sales");
  if (action === "createAdminRefund") return field("amountCents", "申请退款金额（分）", "3865800", "number") + field("fulfilledCents", "已履约扣费（分）", "68000", "number") + check("authorized", "当前客服具备待发货后退款权限", true);
  if (action === "createReferral") return field("userId", "被推广用户", "USR-REFERRED-S5-001") + field("promoterId", "一级推广员", "PROM-S5-L1") + field("parentPromoterId", "二级上级", "PROM-S5-L2") + check("selfPurchase", "模拟自购风险", false) + field("source", "归因来源", "share-link");
  if (action === "calculateCommission") return field("netCents", "退款后净商品实付（分）", String(context.order?.totalCents || 1000000), "number");
  if (action === "requestWithdrawal") return field("amountCents", "提现金额（分）", "10000", "number");
  if (action === "clawback") return field("amountCents", "退款需冲正佣金（分）", "30000", "number");
  if (["sendCustomerMessage", "sendWorkerMessage", "sendAdminMessage"].includes(action)) return textarea("text", "消息内容", action === "sendCustomerMessage" ? "联系电话 13800138000，微信 cd_home_2026。付款和增项仍走平台。" : action === "sendWorkerMessage" ? "已收到，明天 09:00 上门，平台价目外不收费。" : "平台客服已关联订单与工单，可继续补充证据。") + check("fail", "模拟发送失败并保留草稿", false) + select("referenceType", "关联对象", [["MainOrder", "主订单"], ["MeasurementTask", "测量任务"], ["WorkOrder", "安装工单"], ["AfterSalesCase", "售后案件"]], context.afterSales ? "AfterSalesCase" : context.work ? "WorkOrder" : context.order ? "MainOrder" : "MeasurementTask");
  if (action === "publishPaymentRule") return field("expectedVersion", "当前版本", String(data.rules.stagePayment.version), "number") + field("ratio1", "首款比例", "30", "number") + field("ratio2", "中期款比例", "50", "number") + field("ratio3", "尾款比例", "20", "number");
  return `<p class="stage5-field-note">操作将更新共享业务对象、通知和不可变审计；外部系统仍为本地模拟。</p>`;
}

function referenceId(type, context) { return type === "MainOrder" ? context.order?.id : type === "MeasurementTask" ? context.task?.id : type === "WorkOrder" ? context.work?.id : context.afterSales?.id; }
function perform(action, input) {
  const context = stage5Store.context();
  switch (action) {
    case "createSelection": return stage5Store.createSelection(input);
    case "duplicateSelection": return stage5Store.duplicateActiveSku();
    case "addRoom": return stage5Store.addRoom(input.name);
    case "addWall": return stage5Store.addWall(input);
    case "addDeduction": return stage5Store.addDeduction(input);
    case "addEvidence": return stage5Store.addEvidence(input);
    case "saveMeasurementDraft": return stage5Store.saveMeasurementDraft();
    case "confirmResponsibility": return stage5Store.confirmResponsibility();
    case "createMeasurementSnapshot": return stage5Store.createMeasurementSnapshot();
    case "bookPlatformMeasurement": return stage5Store.bookPlatformMeasurement(input);
    case "cancelMeasurement": return stage5Store.cancelMeasurement(input.stage);
    case "createDispatch": return stage5Store.createDispatch(input.type);
    case "acceptMeasurementDispatch": return stage5Store.workerDispatchDecision({ type: "measurement", decision: "accepted" });
    case "addPlatformRoom": return stage5Store.addRoom(input.name);
    case "submitPlatformReport": return stage5Store.submitPlatformReport(input);
    case "returnPlatformReport": return stage5Store.reviewPlatformReport("returned", "墙面照片角度不足，请补拍并核对窗洞扣减");
    case "approvePlatformReport": return stage5Store.reviewPlatformReport("approved");
    case "createSolutionQuote": return stage5Store.createSolutionAndQuote(input);
    case "merchantAccept": return stage5Store.merchantDecision("accepted", input);
    case "merchantReject": return stage5Store.merchantDecision("rejected", input);
    case "merchantTimeout": return stage5Store.merchantDecision("timeout", input);
    case "acceptAlternateQuote": return stage5Store.acceptAlternateQuote();
    case "createMainOrder": return stage5Store.createMainOrder();
    case "paySuccess": return stage5Store.payStage({ ratio: input.ratio, result: "success" });
    case "payFailed": return stage5Store.payStage({ ratio: input.ratio, result: "failed" });
    case "payUnknown": return stage5Store.payStage({ ratio: input.ratio, result: "unknown" });
    case "queryPayment": return stage5Store.queryUnknownPayment();
    case "createShipment": return stage5Store.createShipment();
    case "createInstallationDemand": return stage5Store.createInstallationDemand();
    case "createInstallationDispatch": return stage5Store.createDispatch("installation");
    case "acceptInstallationDispatch": return stage5Store.workerDispatchDecision({ type: "installation", decision: "accepted" });
    case "rejectInstallationDispatch": return stage5Store.workerDispatchDecision({ type: "installation", decision: "rejected" });
    case "appointWork": return stage5Store.workAction("appoint", input);
    case "arriveWork": return stage5Store.workAction("arrive", input);
    case "startWork": return stage5Store.workAction("start", input);
    case "saveWorkDraft": return stage5Store.saveWorkDraft(input);
    case "createAddition": return stage5Store.createAddition({ ...input, necessary: input.necessary, amountCents: Number(input.amountCents) });
    case "acceptAddition": return stage5Store.decideAddition("accepted", true);
    case "rejectAddition": return stage5Store.decideAddition("rejected", input.originalFeasible);
    case "submitCompletion": return stage5Store.submitCompletion();
    case "acceptWork": return stage5Store.acceptanceDecision("accepted");
    case "rejectWork": return stage5Store.acceptanceDecision("rejected");
    case "advanceAutoComplete": { stage5Store.advanceDays(30); return stage5Store.autoComplete(); }
    case "createAfterSales": return input.mode === "refund-before-shipment" ? stage5Store.requestRefund({ stage: "before-shipment" }) : stage5Store.createAfterSales(input);
    case "createAdminRefund": return stage5Store.requestRefund({ stage: "post-shipment", actor: input.authorized ? "authorized-support" : "customer", amountCents: Number(input.amountCents), fulfilledCents: Number(input.fulfilledCents) });
    case "executeRefund": return stage5Store.executeRefund("success");
    case "retryRefund": return stage5Store.executeRefund("success");
    case "createRemediation": return stage5Store.createRemediation();
    case "escalateDispute": return stage5Store.escalateDispute();
    case "createReferral": return stage5Store.createReferral(input);
    case "calculateCommission": return stage5Store.calculateCommission({ netCents: Number(input.netCents) });
    case "requestWithdrawal": return stage5Store.requestWithdrawal({ amountCents: Number(input.amountCents) });
    case "clawback": return stage5Store.clawbackAfterRefund({ amountCents: Number(input.amountCents) });
    case "sendCustomerMessage": stage5Store.setActor("customer"); return stage5Store.sendMessage({ ...input, referenceId: referenceId(input.referenceType, context) });
    case "sendWorkerMessage": stage5Store.setActor("worker"); return stage5Store.sendMessage({ ...input, referenceId: referenceId(input.referenceType, context) });
    case "sendAdminMessage": stage5Store.setActor("admin"); return stage5Store.sendMessage({ ...input, referenceId: referenceId(input.referenceType, context) });
    case "publishPaymentRule": return stage5Store.publishRule("stagePayment", { expectedVersion: Number(input.expectedVersion), ratios: [Number(input.ratio1), Number(input.ratio2), Number(input.ratio3)] });
    case "rollbackPaymentRule": return stage5Store.rollbackRule("stagePayment");
    default: return { blocked: true, message: `未识别 Stage 5 动作：${action}`, detail: {} };
  }
}

function entityCards(context) {
  const values = [
    ["SelectionItem", context.selection?.id, context.selection?.status], ["MeasurementTask", context.task?.id, context.task?.status],
    ["MainOrder", context.order?.id, context.order?.status], ["DispatchTask", context.dispatch?.id, context.dispatch?.status],
    ["WorkOrder", context.work?.id, context.work?.status], ["AfterSalesCase", context.afterSales?.id, context.afterSales?.status],
    ["Referral", context.referral?.id, context.referral?.status], ["Withdrawal", context.withdrawal?.id, context.withdrawal?.status]
  ].filter(([, id]) => id);
  return values.length ? values.map(([type, id, status]) => `<span data-entity-id="${esc(id)}"><b>${esc(type)}</b>${esc(id)} · ${esc(status || "active")}</span>`).join("") : `<span data-entity-id="${stage5Store.seedId}"><b>Stage 5</b>从当前入口创建共享业务对象</span>`;
}
function renderContext(page) {
  const data = stage5Store.get(); const context = stage5Store.context(); let panel = page.querySelector(".stage5-shared-context");
  if (!panel) { panel = make("section", "stage5-shared-context"); const target = page.querySelector(".aui-workspace,[class*='scroll'],.product-scroll") || page; target.prepend(panel); }
  panel.innerHTML = `<header><div><small>三端共享对象 · ${esc(data.seedId)}</small><strong>跨角色运行上下文</strong></div><em>${esc(data.actor)} · rev ${data.revision}</em></header><div class="stage5-entity-strip">${entityCards(context)}</div><footer><b>最近结果</b><span data-stage5-last-message>${esc(data.ui.lastMessage)}</span><code data-entity-id="${esc(data.ui.lastEntityId)}">${esc(data.ui.lastEntityId)}</code></footer>`;
  panel.dataset.stage5Revision = String(data.revision);
}

function injectContextActions(page, pageId) {
  const context = stage5Store.context();
  const host = page.querySelector(".stage5-shared-context");
  if (!host) return;
  const add = (id, label) => {
    if (page.querySelector(`[data-control-id="${CSS.escape(id)}"]`)) return;
    const button = document.createElement("button");
    button.type = "button"; button.className = "stage5-context-action"; button.dataset.controlId = id; button.textContent = label; host.append(button);
  };
  const addition = Object.values(stage5Store.get().additionOrders).at(-1);
  if (pageId === "C-16-04" && addition?.status === "await-customer") { add("S1-C1604-REJECT-ADDITIONAL", "拒绝必要增项"); add("S1-C1604-ACCEPT-ADDITIONAL", "平台内确认增项"); }
  if (pageId === "C-18" && context.acceptance) add("S1-C18-ADVANCE-30D", "推进模拟时间 30 天");
}

function resultPanel(page, spec, result) {
  page.querySelector(".stage5-result")?.remove(); const panel = make("section", "stage5-result", `<div><span>${result.blocked ? "操作已阻断" : "跨端耐久结果"}</span><b>${esc(spec.title)}</b></div><p>${esc(result.message)}</p><small data-entity-id="${esc(result.detail?.entityId || "STAGE5")}">${esc(result.detail?.entityId || "STAGE5")} · ${result.blocked ? "对象未污染，可按提示恢复" : "已同步通知与不可变审计，刷新可恢复"}</small>`); panel.dataset.result = result.blocked ? "blocked" : "success"; const target = page.querySelector(".stage5-shared-context"); target?.after(panel); renderContext(page);
}

function openSurface(page, controlId, spec) {
  page.querySelector(".stage5-overlay")?.remove(); const data = stage5Store.get(); const overlay = make("div", "stage5-overlay", `<section class="stage5-surface" role="dialog" aria-modal="true" aria-labelledby="stage5-title"><header><div><small>${esc(controlId)} · ${esc(data.actor)} · rev ${data.revision}</small><h3 id="stage5-title">${esc(spec.title)}</h3></div><button type="button" data-stage5-close aria-label="关闭">×</button></header><div class="stage5-facts"><p>✓ 同一 objectId 跨用户、师傅和运营页面可见。</p><p>✓ 状态、金额、通知、权限和历史快照同步校验。</p><p>✓ 支付、地图、上传与外部消息仍为显式本地模拟。</p></div><div class="stage5-fields">${fieldsFor(spec.action)}</div><p class="stage5-validation" data-stage5-validation aria-live="polite"></p><footer><button type="button" data-stage5-close>取消</button><button type="button" class="stage5-primary" data-stage5-confirm>确认执行</button></footer></section>`); page.append(overlay);
  const close = () => overlay.remove(); overlay.querySelectorAll("[data-stage5-close]").forEach((button) => button.addEventListener("click", close)); overlay.addEventListener("click", (event) => { if (event.target === overlay) close(); }); overlay.addEventListener("keydown", (event) => { if (event.key === "Escape") close(); });
  overlay.querySelector("[data-stage5-confirm]").addEventListener("click", (event) => { const button = event.currentTarget; button.disabled = true; const result = perform(spec.action, values(overlay)); overlay.querySelector("[data-stage5-validation]").textContent = result.message; overlay.dataset.result = result.blocked ? "blocked" : "success"; resultPanel(page, spec, result); if (!result.blocked) setTimeout(close, 80); else setTimeout(() => { button.disabled = false; }, 100); });
  requestAnimationFrame(() => overlay.querySelector("input,select,textarea,button")?.focus());
}

function navigateAction(action, api) {
  const context = stage5Store.context();
  if (action === "continueMeasurement") return api.navigate(context.task?.method === "platform" ? "C-08-01" : "C-07-03", "normal", { entity: context.task?.id });
  if (action === "goSolution") return api.navigate("C-09-01", "normal", { entity: context.task?.id });
  if (action === "goOrderConfirm") return api.navigate("C-09-03", "normal", { entity: context.order?.id || context.selection?.id });
  if (action === "goAlternateQuote") return api.navigate("C-09-02", "merchant-counteroffer", { entity: context.selection?.quoteId });
  if (action === "goOrderDetail") return api.navigate("C-16-02", "normal", { entity: context.order?.id });
  if (action === "goMessageReference") { const ref = context.conversation; const target = ref.referenceType === "MeasurementTask" ? "C-08-03" : ref.referenceType === "WorkOrder" ? "C-16-04" : ref.referenceType === "AfterSalesCase" ? "C-19-02" : "C-16-02"; return api.navigate(target, "normal", { entity: ref.referenceId }); }
  return null;
}

export function enhanceStage5Page(page, pageId, scenarioId, api) {
  const runtimeSeed = new URLSearchParams((location.hash.split("?")[1] || "")).get("seed") || "";
  if (/^stage(?:1|2|3|4)/.test(runtimeSeed) && runtimeSeed !== "stage5") { page.dataset.stage5Runtime = "legacy-regression-pass-through"; return page; }
  page.dataset.stage5Runtime = "cross-role-connected"; page.dataset.stage5Seed = stage5Store.seedId; renderContext(page); injectContextActions(page, pageId);
  const resetToken = new URLSearchParams((location.hash.split("?")[1] || "")).get("stage5reset"); if (resetToken && globalThis.__AIJIAZHUANG_STAGE5_RESET_TOKEN__ !== resetToken) { stage5Store.resetAll(); globalThis.__AIJIAZHUANG_STAGE5_RESET_TOKEN__ = resetToken; renderContext(page); }
  for (const [id] of Object.entries(actions)) { const target = page.querySelector(`[data-control-id="${CSS.escape(id)}"]`); if (!target) continue; target.removeAttribute("aria-disabled"); target.removeAttribute("disabled"); if ("disabled" in target) target.disabled = false; target.dataset.stage5Action = actions[id].action; }
  page.addEventListener("click", (event) => { const target = event.target.closest("[data-control-id]"); const spec = target && actions[target.dataset.controlId]; if (!spec || !page.contains(target)) return; event.preventDefault(); event.stopImmediatePropagation(); if (["continueMeasurement", "goSolution", "goOrderConfirm", "goOrderDetail", "goMessageReference", "goAlternateQuote"].includes(spec.action)) { navigateAction(spec.action, api); return; } openSurface(page, target.dataset.controlId, spec); }, true);
  return page;
}
