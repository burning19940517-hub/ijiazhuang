import { stage4eStore } from "./stage4e-store.js";

const inScope = (pageId) => /^A-(?:11-0[1-5]|12-(?:0[1-9]|1[0-2]))$/.test(pageId);
const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
const make = (tag, className, html = "") => { const node = document.createElement(tag); if (className) node.className = className; node.innerHTML = html; return node; };
const entityByPage = {
  "A-11-01": "HOME-CD-V18", "A-11-02": "CAMPAIGN-CD-V8", "A-11-03": "RANK-CD-V12", "A-11-04": "CITY-CONTENT-CD-V6", "A-11-05": "MSG-TPL-CD-V7",
  "A-12-01": "RBAC-CD-V11", "A-12-02": "APPROVAL-CD-V9", "A-12-03": "MEASURE-CONFIG-CD-V5", "A-12-04": "AGREEMENT-CD-V6", "A-12-05": "RISK-CD-V14", "A-12-06": "AUDIT-POLICY-CD-V4", "A-12-07": "CITY-SCOPE-CD-V7", "A-12-08": "PAYMENT-RULE-CD-V8", "A-12-09": "FULFILLMENT-RULE-CD-V10", "A-12-10": "AFTERSALES-RULE-CD-V5", "A-12-11": "SETTLEMENT-RULE-CD-V9", "A-12-12": "PROMOTION-RULE-CD-V11"
};
const factsByPage = {
  "A-11-01": ["C端首页发布会更新本地 fixture，商品与案例仍引用 A-UI-3 真源。", "首屏必须同时具备导航、广告位和真实整装/局改/散件内容。", "草稿、定时发布与回滚不会追溯覆盖历史内容快照。"],
  "A-11-02": ["素材版权、落地页和排期冲突会阻断发布。", "测试曝光与外部通知仅为本地模拟。", "城市和人群覆盖需要内容与城市数据权限。"],
  "A-11-03": ["热词和排序按城市、频道及整装/局改/散件分组。", "人工置顶必须有理由、期限与审计。", "下架商品不会继续进入前台推荐 fixture。"],
  "A-11-04": ["本地覆盖不得突破城市服务范围真源。", "失效时回落合规全局默认，不伪造量房或安装可用。", "发布结果可在 C-01 城市 fixture 预览。"],
  "A-11-05": ["模板变量需白名单校验，手机号可脱敏，微信号可按权限展示。", "聊天允许发送联系方式，不因模板配置改变。", "渠道预览和测试发送是显式本地模拟，失败保留草稿。"],
  "A-12-01": ["遵循最小权限，菜单、操作、字段和城市范围分别授权。", "退款发起与自审等职责冲突会被阻断。", "敏感字段默认脱敏，查看与导出留审计。"],
  "A-12-02": ["退款、改价、结算、推广关系按金额和风险阈值路由。", "关键操作双人复核，发起人不得自审。", "模拟命中不执行真实资金动作。"],
  "A-12-03": ["99元量房、最低消费、有效期、取消失约均为版本化配置。", "配置发布不追溯污染在途 MeasurementTask 与历史快照。", "未定政策继续标记为可配置模拟。"],
  "A-12-04": ["协议包含隐私、测量责任、安装责任与退款说明。", "新版本按生效和过渡期执行，历史订单保留已确认版本。", "发布需要内容、法务和隐私权限。"],
  "A-12-05": ["规则命中必须可解释并关联证据。", "冻结仅作用于引用对象，低风险可人工解除。", "本地模拟不宣称具备真实反欺诈能力。"],
  "A-12-06": ["敏感操作日志不可篡改。", "查看、导出和前后值对照均受权限并留下新审计。", "IP、设备、账号及字段按目的脱敏。"],
  "A-12-07": ["用户端只显示1km内数量、公开名称、评分和模糊距离。", "地图与公开主页不展示手机号、微信号或精确轨迹。", "聊天仍允许发送联系方式，两条规则互不覆盖。"],
  "A-12-08": ["30/50/20 合计必须为100%，金额使用最小货币单位。", "历史主单使用规则快照，新版本不追溯污染。", "退款执行唯一真源继续为 A-08-05。"],
  "A-12-09": ["安装需求不等于可执行工单，创建和可派单闸门分开。", "必要增项拒绝默认暂停并升级平台复核。", "验收保护期30天，售后/争议会阻断自动确认。"],
  "A-12-10": ["整改次数、响应、完成、再次验收和争议升级均版本化。", "再次验收失败可回流整改或升级争议。", "商品/测量/安装责任沿用不可变快照。"],
  "A-12-11": ["平台服务费基线8%，版本化且订单/工单级冻结快照。", "商家与师傅结算触发和冻结规则分开。", "真实打款与税务服务不在本地执行。"],
  "A-12-12": ["首次绑定90天、最多二级，循环关系和自购风险需复核。", "佣金、提现和追偿使用金额到分及规则快照。", "已提现追偿不足形成应收候选，政策继续可配置。"]
};

function asControl(control, pageId) { return { ...control, pageId: control.pageId || pageId, label: control.label || control.name || control.id }; }
function expectedPage(control) { return control.expectedResult?.expectedPageId || control.expectedPageId || null; }
const field = (name, label, value = "", type = "text") => `<label><span>${esc(label)}</span><input data-stage4e-field="${esc(name)}" type="${esc(type)}" value="${esc(value)}"></label>`;
const textarea = (name, label, value = "") => `<label class="stage4e-wide"><span>${esc(label)}</span><textarea data-stage4e-field="${esc(name)}">${esc(value)}</textarea></label>`;
const select = (name, label, options, value) => `<label><span>${esc(label)}</span><select data-stage4e-field="${esc(name)}">${options.map(([v, t]) => `<option value="${esc(v)}"${v === value ? " selected" : ""}>${esc(t)}</option>`).join("")}</select></label>`;
const check = (name, label, checked = false) => `<label class="stage4e-check"><input data-stage4e-field="${esc(name)}" type="checkbox"${checked ? " checked" : ""}><span>${esc(label)}</span></label>`;

function fieldsFor(control, scenarioId) {
  const { pageId, label, id } = control; const snapshot = stage4eStore.get(); const config = snapshot.configs[pageId];
  let html = field("query", "搜索或对象编号", entityByPage[pageId]) + select("status", "当前筛选", [["all", "全部"], ["draft", "草稿"], ["published", "已发布"], ["risk", "风险/异常"]], "all") + field("page", "页码", "1", "number") + textarea("reason", "变更/审批/操作理由", "成都 V1 运营复核，保留历史快照与审计。") + check("permission", "当前角色具备最小必要权限", true);
  if (/保存.*视图|搜索|筛选|排序|分页|刷新/.test(label)) html += check("saveView", "将当前组合保存为个人视图", /保存/.test(label));
  if (/发布|定时|提交.*审核|提交复核|提交.*审批|回滚|生效|版本/.test(label)) html += field("expectedVersion", "操作时版本", config?.version ?? 1, "number") + field("effectiveAt", "计划生效时间", "2026-08-10T00:00:00+08:00") + check("highRisk", "此项属于高危配置", /权限|审批|阶段款|服务费|推广|协议/.test(label)) + check("dualApproved", "已由第二名授权人员复核", true);
  if (["A-11-01", "A-11-02", "A-11-03", "A-11-04"].includes(pageId)) html += check("materialValid", "素材、落地、商品与城市范围校验通过", true) + check("scheduleConflict", "模拟同槽位排期冲突", false);
  if (pageId === "A-11-05") html += textarea("templateBody", "模板正文", config.body) + select("testResult", "测试发送模拟结果", [["success", "成功"], ["failed", "失败并保留草稿"]], "success") + field("idempotencyKey", "幂等键", "MSG-TPL-S4E-001");
  if (pageId === "A-12-01") html += check("conflict", "模拟发起与自审职责冲突", false) + check("lastSuperAdmin", "模拟最后一个超级管理员", false) + check("unmask", "申请查看原始敏感字段", false) + select("fieldPermission", "字段权限", [["masked-sensitive-view", "仅脱敏查看"], ["sensitive-view-audited", "授权原文查看并审计"]], "masked-sensitive-view");
  if (id === "A-12-01-CTL-13") html += check("batch", "按批量成员导入执行，并返回逐项资格结果", false);
  if (pageId === "A-12-02") html += field("amount", "模拟业务金额（元）", "6800.00", "number") + check("selfApprove", "模拟发起人自审", false);
  if (pageId === "A-12-05") html += field("score", "风险分值", "82", "number");
  if (pageId === "A-12-06") html += check("mutate", "尝试篡改已落库日志（应阻断）", false);
  if (pageId === "A-12-07") html += field("publicRadiusKm", "用户端公开半径（km）", config.publicRadiusKm, "number") + check("exposePhone", "尝试在地图公开手机号（应阻断）", false);
  if (pageId === "A-12-08") html += field("ratio1", "首款比例 %", config.ratios[0], "number") + field("ratio2", "中期款比例 %", config.ratios[1], "number") + field("ratio3", "尾款比例 %", config.ratios[2], "number");
  if (pageId === "A-12-09") html += field("protectionDays", "验收保护期（天）", config.protectionDays, "number");
  if (pageId === "A-12-10") html += field("maxRounds", "最多整改轮次", config.maxRounds, "number");
  if (pageId === "A-12-11") html += field("platformFeeRate", "平台服务费 %", config.platformFeeRate, "number");
  if (pageId === "A-12-12") html += field("bindingDays", "首次绑定有效期（天）", config.bindingDays, "number") + field("maxLevels", "推广层级", config.maxLevels, "number") + field("minimumWithdrawal", "最低提现额（元）", (config.minimumWithdrawalCents / 100).toFixed(2), "number");
  if (/批量/.test(label)) html += `<p class="stage4e-inline-note">已选4项：2项合格；1项版本冲突；1项超出城市权限。确认后需返回逐项结果。</p>`;
  if (/敏感|字段|手机号|导出|日志/.test(label)) html += `<p class="stage4e-inline-note">敏感字段默认脱敏；查看、复制、导出与失败重试均写入不可变审计。</p>`;
  html += `<input type="hidden" data-stage4e-field="scenarioId" value="${esc(scenarioId)}"><input type="hidden" data-stage4e-field="controlId" value="${esc(id)}">`;
  return html;
}

function valuesFrom(root) { const values = {}; for (const item of root.querySelectorAll("[data-stage4e-field]")) values[item.dataset.stage4eField] = item.type === "checkbox" ? item.checked : item.value; return values; }
function genericAction(control, values) {
  const label = control.label; if (/搜索|筛选|排序|分页|保存.*视图|刷新|切换|选择|查看/.test(label)) return stage4eStore.setListState(control.id, control.pageId, { ...values, saveView: /保存/.test(label) || values.saveView });
  if (/批量/.test(label)) return stage4eStore.bulkAction(control.id, values.permission !== false);
  if (/导出/.test(label)) return stage4eStore.exportSimulation(control.id, control.pageId);
  return stage4eStore.record(control.id, `${label} 已形成可见、持久化的配置或运营结果，并记录权限、通知与审计。`, { entityId: entityByPage[control.pageId], action: label, scenarioId: values.scenarioId });
}
function perform(control, values) {
  const { pageId, label, id } = control;
  if (values.batch === true) return stage4eStore.bulkAction(id, values.permission !== false);
  if (pageId === "A-12-01" && /权限|角色|成员|管理员|账号|数据范围|矩阵|授权|禁用|冲突|升级/.test(label)) return stage4eStore.permissionAction(id, values);
  if (pageId === "A-12-02" && /阈值|审批|复核|自审|矩阵|影响|提交/.test(label)) return stage4eStore.approvalAction(id, values);
  if (pageId === "A-12-05" && /规则|风险|命中|分值|复核|冻结|解除/.test(label)) return stage4eStore.riskAction(id, values);
  if (pageId === "A-12-06" && /日志|前后值|敏感|调查|导出/.test(label)) return stage4eStore.immutableLogAction(id, values);
  if (pageId === "A-12-07" && /半径|隐私|字段|服务范围|城市|地图|微信|消息/.test(label)) return stage4eStore.cityPrivacyAction(id, values);
  if (pageId === "A-11-05" && /模板|快捷回复|变量|预览|渠道|测试|发送|内容/.test(label) && !/发布|回滚|审核/.test(label)) return stage4eStore.templateAction(id, values);
  if (/回滚/.test(label)) return stage4eStore.rollback(id, pageId, values);
  if (/发布|定时|提交.*审核|提交复核|提交.*审批/.test(label)) return stage4eStore.publish(id, pageId, values);
  if (/新建|编辑|设置|配置|拖拽|排序|启停|覆盖|草稿|恢复/.test(label)) return stage4eStore.saveDraft(id, pageId, values);
  return genericAction(control, values);
}

function resultPanel(page, control, result) {
  page.querySelector(".stage4e-action-result")?.remove(); const entityId = result.detail?.entityId || entityByPage[control.pageId];
  const panel = make("section", "stage4e-action-result", `<div><span>${result.blocked ? "操作已阻断" : "耐久业务结果"}</span><b>${esc(control.label)}</b></div><p>${esc(result.message)}</p><small data-entity-id="${esc(entityId)}">${esc(entityId)} · ${result.blocked ? "对象未改变，可按提示恢复" : "已持久化，可刷新恢复，并记录通知与审计"}</small>`);
  panel.dataset.result = result.blocked ? "blocked" : "success"; (page.querySelector("[class*='scroll']") || page).prepend(panel);
}
function openSurface(page, control, scenarioId) {
  page.querySelector(".stage4e-overlay")?.remove(); const snapshot = stage4eStore.get(); const entityId = entityByPage[control.pageId];
  const overlay = make("div", "stage4e-overlay", `<section class="stage4e-surface" role="dialog" aria-modal="true" aria-labelledby="stage4e-title">
    <header><div><small>${esc(control.pageId)} · ${esc(scenarioId)} · ${esc(snapshot.actor.role)}</small><h3 id="stage4e-title">操作：${esc(control.label)}</h3></div><button type="button" data-stage4e-close aria-label="关闭">×</button></header>
    <div class="stage4e-object"><b data-entity-id="${esc(entityId)}">${esc(entityId)}</b><span>状态修订 ${snapshot.revision}</span><span>操作人 ${esc(snapshot.actor.adminId)}</span></div>
    <div class="stage4e-facts">${factsByPage[control.pageId].map((fact) => `<p>✓ ${esc(fact)}</p>`).join("")}</div>
    <div class="stage4e-fields">${fieldsFor(control, scenarioId)}</div><p class="stage4e-validation" data-stage4e-validation aria-live="polite"></p>
    <footer><button type="button" data-stage4e-close>取消</button><button type="button" class="stage4e-primary" data-stage4e-confirm>确认执行</button></footer></section>`);
  page.append(overlay); const close = () => overlay.remove(); overlay.querySelectorAll("[data-stage4e-close]").forEach((button) => button.addEventListener("click", close)); overlay.addEventListener("click", (event) => { if (event.target === overlay) close(); }); overlay.addEventListener("keydown", (event) => { if (event.key === "Escape") close(); });
  overlay.querySelector("[data-stage4e-confirm]").addEventListener("click", (event) => { const button = event.currentTarget; const before = stage4eStore.get().revision; const result = perform(control, valuesFrom(overlay)); const after = stage4eStore.get().revision; overlay.querySelector("[data-stage4e-validation]").textContent = result.message; overlay.dataset.result = result.blocked || before === after ? "blocked" : "success"; resultPanel(page, control, { ...result, blocked: result.blocked || before === after }); button.disabled = true; if (after > before) setTimeout(close, 100); else setTimeout(() => { button.disabled = false; }, 120); });
  requestAnimationFrame(() => overlay.querySelector("input,select,textarea,button")?.focus());
}

export function enhanceStage4EAdminPage(page, pageId, scenarioId, api, controls = []) {
  if (!inScope(pageId)) return page; const query = location.hash.includes("?") ? new URLSearchParams(location.hash.split("?")[1]) : new URLSearchParams(); const resetToken = query.get("reset");
  if (resetToken && globalThis.__AIJIAZHUANG_STAGE4E_RESET_TOKEN__ !== resetToken) { stage4eStore.reset(); globalThis.__AIJIAZHUANG_STAGE4E_RESET_TOKEN__ = resetToken; }
  page.classList.add("stage4e-admin-runtime"); page.dataset.stage4eSeed = stage4eStore.seedId; page.dataset.runtimeStage = "interaction-stage-4e-admin"; page.dataset.runtimeStatus = "candidate-awaiting-browser-evidence";
  const active = controls.map((control) => asControl(control, pageId)); const byId = new Map(active.map((control) => [control.id, control])); let bound = 0;
  for (const control of active) { const target = page.querySelector(`[data-control-id="${CSS.escape(control.id)}"]`); if (!target) continue; target.dataset.interactionStatus = "interaction-stage4e-candidate"; target.dataset.runtimeStage = "interaction-stage-4e-admin"; target.removeAttribute("aria-disabled"); target.removeAttribute("disabled"); if ("disabled" in target) target.disabled = false; if (!["BUTTON", "A", "INPUT", "SELECT", "TEXTAREA"].includes(target.tagName)) { target.tabIndex = 0; target.setAttribute("role", "button"); } bound += 1; }
  page.dataset.stage4eBoundControls = String(bound);
  page.addEventListener("click", (event) => { const target = event.target.closest("[data-control-id]"); if (!target || !page.contains(target)) return; const control = byId.get(target.dataset.controlId); if (!control) return; event.preventDefault(); event.stopImmediatePropagation(); const destination = expectedPage(control); if (destination) { stage4eStore.record(control.id, `${control.label} 已导航至唯一耐久页面 ${destination}`, { entityId: destination, fromPageId: pageId }); api.navigate(destination, "normal"); return; } openSurface(page, control, scenarioId); }, true);
  return page;
}
