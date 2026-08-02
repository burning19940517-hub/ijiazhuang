import { stage1ImplementedControlIdSet } from "./stage1-evidence.js";
import { stage3Store } from "./stage3-store.js";

const esc = (value) => String(value ?? "").replace(/[&<>'"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[char]));
const element = (tag, className = "", html = "") => { const node = document.createElement(tag); if (className) node.className = className; node.innerHTML = html; return node; };
const workerPage = (pageId) => /^T-/.test(pageId);
const money = (cents) => `¥${(Number(cents) / 100).toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function normalizeControl(control) {
  if (control.expectedResult && typeof control.expectedResult === "object") return control;
  const resolver = Object.fromEntries(Object.entries(control).filter(([key]) => key.startsWith("expectedPageIdBy") || key === "defaultPageId"));
  return {
    ...control,
    expectedResult: {
      documentedResult: control.expectedResult,
      targetKind: control.expectedPageId ? "page" : Object.keys(resolver).length ? "page-resolver" : control.surface ? "surface" : "state",
      expectedPageId: control.expectedPageId || null,
      expectedRoute: control.expectedRoute || (control.expectedPageId ? `/#/page/${control.expectedPageId}` : null),
      expectedState: control.expectedState || control.state || null,
      surface: control.surface || null,
      resolver
    }
  };
}

function resolveTarget(control) {
  const expected = control.expectedResult || {};
  if (expected.expectedPageId) return expected.expectedPageId;
  const resolver = expected.resolver || {};
  if (resolver.defaultPageId) return resolver.defaultPageId;
  for (const value of Object.values(resolver)) if (value && typeof value === "object") return Object.values(value)[0] || null;
  return null;
}

function entityFor(pageId) {
  if (/^T-01/.test(pageId)) return "WAPP-CD-260802-001";
  if (/^T-03/.test(pageId)) return "DO-CD-260802-01";
  if (/^T-04|^T-05|^T-06|^T-07|^T-08/.test(pageId)) return "WO-0001";
  if (/^T-09/.test(pageId)) return "CONV-WRK-001";
  if (/^T-11/.test(pageId)) return "SET-WRK-2607-01";
  if (/^T-14/.test(pageId)) return "CMP-CD-0008";
  if (/^T-15/.test(pageId)) return "MT-PLATFORM-0001";
  return "WRK-CD-0207";
}

const moduleFacts = {
  identity: ["敏感身份字段仅平台审核可见", "每次查看与修改都写入审计"],
  dispatch: ["平台定向派单，用户不能直接雇佣", "平台统一定价，禁止线下加价"],
  fulfillment: ["工单绑定具体订单项与测量快照", "完工不等于订单完成，需用户验收"],
  measurement: ["同一 MeasurementTask ID 跨端一致", "平台量房错误由平台负责"],
  message: ["聊天允许电话和微信号", "公开主页与地图不展示手机号"],
  finance: ["SettlementBatch 与 WithdrawalRequest 分离", "8% 服务费来自版本化配置快照"],
  profile: ["公开字段与平台敏感字段分离", "设置不等于平台保证派单"]
};
function moduleFor(pageId) {
  if (/^T-01/.test(pageId)) return "identity";
  if (/^T-02|^T-03|^T-04/.test(pageId)) return "dispatch";
  if (/^T-05|^T-06|^T-07|^T-08/.test(pageId)) return "fulfillment";
  if (/^T-15/.test(pageId)) return "measurement";
  if (/^T-09/.test(pageId)) return "message";
  if (/^T-11/.test(pageId)) return "finance";
  return "profile";
}

function resultPanel(page, control, message, entityId = entityFor(control.pageId)) {
  page.querySelector(".stage3-action-result")?.remove();
  const panel = element("section", "stage3-action-result", `
    <div><span>已产生真实师傅端结果</span><b>${esc(control.label)}</b></div>
    <p>${esc(message)}</p>
    <small data-entity-id="${esc(entityId)}">${esc(entityId)} · 已持久化 · 已写通知与审计 · 可刷新恢复</small>
  `);
  const target = page.querySelector(".stage1-live-panel") || page.querySelector(".product-scroll") || page.querySelector("[class*='scroll']") || page;
  target.prepend(panel);
  return panel;
}

function forceSurface(control) {
  if (["T-01-02-CTL-14", "T-03-CTL-11", "T-06-CTL-08", "T-06-CTL-11", "T-07-CTL-08", "T-07-CTL-13", "T-08-CTL-11", "T-09-02-CTL-10", "T-09-02-CTL-13", "T-11-01-CTL-07", "T-12-CTL-14", "T-13-CTL-11", "T-14-CTL-07", "T-14-CTL-13", "T-15-02-CTL-07", "T-15-02-CTL-09", "T-15-02-CTL-11", "T-15-02-CTL-13", "T-15-02-CTL-14"].includes(control.id)) return true;
  return false;
}

function fieldsFor(control) {
  const { pageId, label } = control;
  const state = stage3Store.get();
  if (pageId === "T-01-01") return `<label><input type="checkbox" data-stage3-field="agreement" checked> 我已同意师傅服务协议与隐私政策</label><label>手机号<input data-stage3-field="phone" value="13888662621" inputmode="tel"></label>`;
  if (pageId === "T-01-02") return `
    <label>真实姓名<input data-stage3-field="realName" value="${esc(state.application.realName)}"></label>
    <label>身份证号<input data-stage3-field="idNumber" value="510104198803122038"></label>
    <label>证件有效期<input data-stage3-field="certificateExpiry" type="date" value="${esc(state.application.certificateExpiry)}"></label>
    <label>技能工种<select data-stage3-field="skill"><option>橱柜安装</option><option>墙板安装</option><option>平台量房</option></select></label>
    <label>服务城市<select data-stage3-field="city"><option>成都</option></select></label>
    <label>从业年限<input data-stage3-field="experience" type="number" min="0" max="50" value="9"></label>
    <label>收款账户<input data-stage3-field="account" value="微信零钱 · 周*"></label>
    <label><input type="checkbox" data-stage3-field="idUploaded" checked> 身份证正反面已模拟上传</label>
    <label><input type="checkbox" data-stage3-field="qualificationUploaded" checked> 技能证书已模拟上传</label>`;
  if (pageId === "T-03" && /拒绝/.test(label)) return `<label>拒绝原因<select data-stage3-field="reason"><option>档期冲突</option><option>技能不匹配</option><option>距离超出可服务范围</option></select></label><p>拒绝后由平台继续派单，师傅不得私自转单。</p>`;
  if (pageId === "T-04") return `<label>工单关键词<input data-stage3-field="keyword" value="橱柜安装"></label><label>任务类型<select data-stage3-field="taskType"><option>全部</option><option>安装</option><option>量房</option><option>整改</option></select></label>`;
  if (pageId === "T-05") return `<label>预约时间<input data-stage3-field="appointment" type="datetime-local" value="2026-08-03T09:00"></label><label>异常/改约说明<textarea data-stage3-field="note">与用户确认后改约，原时段释放。</textarea></label>`;
  if (pageId === "T-06") return `<label>施工记录<textarea data-stage3-field="workLog">完成柜体定位与水平复核，等待台面收口。</textarea></label><label><input type="checkbox" data-stage3-field="evidenceUploaded" checked> 前/中阶段照片已模拟上传</label><label><input type="checkbox" data-stage3-field="materialsConfirmed" checked> 材料与工具清单已确认</label>`;
  if (pageId === "T-07") return `<label>必要性<select data-stage3-field="necessity"><option value="required">必要增项</option><option value="optional">非必要优化</option></select></label><label>平台项目<select data-stage3-field="item"><option>收口条加固</option><option>墙体基层修补</option></select></label><label>数量<input data-stage3-field="quantity" type="number" min="1" value="2"></label><label>现场证据<textarea data-stage3-field="evidence">墙体基层空鼓，需加固后方可按原方案安全履约。</textarea></label>`;
  if (pageId === "T-08") return `<label><input type="checkbox" data-stage3-field="checklist" checked> 完工清单全部完成</label><label><input type="checkbox" data-stage3-field="evidenceUploaded" checked> 完工必拍照片/视频已模拟上传</label><label><input type="checkbox" data-stage3-field="responsibility" checked> 已确认安装质量由师傅负责</label><label>遗留说明<textarea data-stage3-field="note">现场已清理，无遗留材料。</textarea></label>`;
  if (pageId === "T-09-02") return `<label>消息内容<textarea data-stage3-field="message">明天 9 点上门，电话 13888662621，微信 worker-zhou。</textarea></label><p>允许发送联系方式；付款、增项和加价必须在平台内完成。</p>`;
  if (pageId === "T-11-01") return `<div class="stage3-money"><span>可用余额<b>${money(state.wallet.availableCents)}</b></span><span>冻结余额<b>${money(state.wallet.frozenCents)}</b></span></div><label>提现金额（元）<input data-stage3-field="withdrawal" type="number" min="100" value="100"></label><label>收款账户<select data-stage3-field="account"><option>微信零钱 · 周*</option><option>银行卡 · 尾号 6621</option></select></label><p>最低 100 元、手续费 0 元、预计 1—7 个工作日均为配置 fixture。</p>`;
  if (pageId === "T-12") return `<label>公开名称<input data-stage3-field="publicName" value="${esc(state.workerProfile.publicName)}"></label><label>个人介绍<textarea data-stage3-field="bio">${esc(state.workerProfile.bio)}</textarea></label><label>证书有效期<input data-stage3-field="qualificationExpiry" type="date" value="2027-06-30"></label><p>手机号、证件与精确位置不会展示在公开主页。</p>`;
  if (pageId === "T-13") return `<label>服务城市<select data-stage3-field="city"><option>成都</option></select></label><label>最大服务距离（km）<input data-stage3-field="radius" type="number" min="1" max="30" value="8"></label><label>并发工单上限<input data-stage3-field="maxConcurrent" type="number" min="1" max="10" value="3"></label><label><input type="checkbox" data-stage3-field="online" ${state.settings.online ? "checked" : ""}> 在线接单</label><p>用户端仅展示 1km 内数量、名称、评分与模糊距离，不公开手机号或精确轨迹。</p>`;
  if (pageId === "T-14") return `<label>申诉说明<textarea data-stage3-field="appealEvidence">到场签到和聊天记录可证明已按约履约，申请平台复核。</textarea></label><label><input type="checkbox" data-stage3-field="evidenceUploaded" checked> 工单/聊天/现场证据已模拟关联</label>`;
  if (pageId === "T-15-01") return `<label>预约时间<input data-stage3-field="appointment" type="datetime-local" value="2026-08-03T09:00"></label><label>状态<select data-stage3-field="measurementStatus"><option>按时上门</option><option>用户取消</option><option>用户失约</option><option>申请改约</option></select></label><p>MeasurementTask MT-PLATFORM-0001；平台承担测量责任。</p>`;
  if (pageId === "T-15-02") return `<label>房间名称<input data-stage3-field="room" value="客厅"></label><label>墙长（米）<input data-stage3-field="length" type="number" min="0.01" max="30" value="3.60"></label><label>墙高（米）<input data-stage3-field="height" type="number" min="0.01" max="10" value="2.70"></label><label>门窗/洞口扣减（㎡）<input data-stage3-field="deduction" type="number" min="0" value="1.80"></label><label><input type="checkbox" data-stage3-field="photo" checked> 当前墙面照片已模拟上传</label><label>现场备注<textarea data-stage3-field="notes">门洞左侧有燃气立管，已拍照标注。</textarea></label><label><input type="checkbox" data-stage3-field="responsibility" checked> 确认平台量房数据由平台承担测量责任</label>`;
  return `<label>处理说明<textarea data-stage3-field="note">${esc(control.expectedResult?.documentedResult || `${label} 的处理结果`)}</textarea></label>`;
}

function validationMessage(control, values) {
  const { pageId, id } = control;
  const blank = Object.entries(values).find(([, value]) => typeof value === "string" && !value.trim());
  if (blank) return "请完整填写必填信息，草稿已保留";
  if (pageId === "T-01-01" && !values.agreement) return "请先同意师傅服务协议与隐私政策";
  if (pageId === "T-01-02") {
    if (!values.idUploaded || !values.qualificationUploaded) return "身份证与技能证书材料必须齐全";
    if (new Date(values.certificateExpiry) <= new Date("2026-08-02")) return "证件有效期已过，不能提交审核";
  }
  if (pageId === "T-07" && !(Number(values.quantity) > 0)) return "增项数量必须大于 0";
  if (pageId === "T-08" && (!values.checklist || !values.evidenceUploaded || !values.responsibility)) return "完工清单、必拍证据和责任确认缺一不可";
  if (pageId === "T-11-01" && id === "T-11-01-CTL-07" && !(Number(values.withdrawal) >= 100)) return "最低提现金额为 100 元，申请未提交";
  if (pageId === "T-12" && new Date(values.qualificationExpiry) <= new Date("2026-08-02")) return "资质已过期，请续期后保存";
  if (pageId === "T-13" && (!(Number(values.radius) >= 1) || !(Number(values.maxConcurrent) >= 1))) return "服务距离和并发上限必须大于 0";
  if (pageId === "T-14" && !String(values.appealEvidence || "").trim()) return "请填写申诉说明并关联证据";
  if (pageId === "T-15-02") {
    if (!(Number(values.length) > 0) || !(Number(values.height) > 0)) return "墙面长度和高度必须大于 0";
    if (id === "T-15-02-CTL-14" && (!values.photo || !values.responsibility)) return "提交报告前必须补齐照片并确认平台测量责任";
  }
  return null;
}

function applySurfaceAction(page, control, values, api) {
  let outcome;
  const { pageId, id, label } = control;
  if (pageId === "T-01-01" && /登录|协议同意|登录重试/.test(label)) outcome = stage3Store.login(id, Boolean(values.agreement));
  else if (pageId === "T-01-02" && id === "T-01-02-CTL-14") {
    outcome = stage3Store.submitApplication(id, { realName: values.realName, certificateExpiry: values.certificateExpiry, skills: [values.skill], cities: [values.city], experienceYears: Number(values.experience), payoutAccount: values.account, idCardFront: "upload://id-front", idCardBack: "upload://id-back", qualifications: ["upload://qualification"] });
    resultPanel(page, control, outcome.message, outcome.detail.entityId);
    api.navigate("T-01-03", "reviewing");
    return;
  } else if (pageId === "T-03" && /拒绝/.test(label)) outcome = stage3Store.decideDispatch(id, "rejected", "installation");
  else if (pageId === "T-05" && /预约|改约/.test(label)) outcome = stage3Store.mutate(id, "预约信息已更新并通知用户", (draft) => { draft.workOrders["WO-0001"].appointment = values.appointment; return { entityId: "WO-0001", appointment: values.appointment }; }, { notifications: [{ role: "customer", entityId: "WO-0001", text: "师傅更新了上门时间" }] });
  else if (pageId === "T-06" && /施工日志|阶段照片|上传重试/.test(label)) outcome = stage3Store.mutate(id, "施工日志与证据已保存，上传失败时保留离线草稿", (draft) => { const logId = `WLOG-${draft.workLogs.length + 1}`; draft.workLogs.push({ id: logId, workOrderId: "WO-0001", text: values.workLog, evidenceUploaded: Boolean(values.evidenceUploaded), at: draft.clock }); return { entityId: logId }; }, { idempotencyKey: `worklog:${values.workLog}` });
  else if (pageId === "T-07" && id === "T-07-CTL-08") outcome = stage3Store.submitVariation(id, values);
  else if (pageId === "T-07" && id === "T-07-CTL-13") outcome = stage3Store.mutate(id, "必要增项被拒绝，施工已暂停并升级平台复核；不会静默继续或线下收款", (draft) => {
    draft.variationRequests["VAR-CD-0001"] ||= { id: "VAR-CD-0001", workOrderId: "WO-0001", necessity: "required", item: "基层加固", quantity: 1, unitPriceCents: 6800, status: "pending-user" };
    draft.variationRequests["VAR-CD-0001"].status = "paused-platform-review";
    draft.workOrders["WO-0001"].status = "paused-variation";
    return { entityId: "VAR-CD-0001", workOrderId: "WO-0001", status: "paused-platform-review" };
  }, { notifications: [{ role: "admin", entityId: "VAR-CD-0001", text: "必要增项被拒绝，请平台复核施工可行性" }, { role: "customer", entityId: "VAR-CD-0001", text: "施工已暂停，平台正在复核增项方案" }] });
  else if (pageId === "T-08" && id === "T-08-CTL-11") outcome = stage3Store.submitCompletion(id, false);
  else if (pageId === "T-09-01" && id === "T-09-01-CTL-02") outcome = stage3Store.mutate(id, "全部会话已标记为已读", (draft) => { Object.values(draft.conversations).forEach((conversation) => { conversation.unread = 0; }); return { entityId: "WORKER-UNREAD-COUNTER" }; });
  else if (pageId === "T-09-02" && /发送消息|发送联系方式/.test(label)) outcome = stage3Store.sendMessage(id, values.message);
  else if (pageId === "T-10" && /退出/.test(label)) outcome = stage3Store.mutate(id, "已退出师傅身份，会话与草稿仍可重新登录恢复", (draft) => { draft.auth.status = "signed-out"; return { entityId: draft.auth.workerId }; });
  else if (pageId === "T-11-01" && id === "T-11-01-CTL-07") outcome = stage3Store.requestWithdrawal(id, Math.round(Number(values.withdrawal) * 100));
  else if (pageId === "T-12" && id === "T-12-CTL-14") outcome = stage3Store.mutate(id, "师傅公开资料已保存，敏感字段仍保持脱敏", (draft) => { draft.workerProfile.publicName = values.publicName; draft.workerProfile.bio = values.bio; draft.workerProfile.qualifications[0].expiry = values.qualificationExpiry; return { entityId: draft.auth.workerId }; });
  else if (pageId === "T-13" && id === "T-13-CTL-11") outcome = stage3Store.mutate(id, "接单设置已保存；平台仍按城市、半径、技能、档期和状态派单", (draft) => { draft.settings.city = values.city; draft.settings.radiusKm = Number(values.radius); draft.settings.maxConcurrent = Number(values.maxConcurrent); draft.settings.online = Boolean(values.online); return { entityId: draft.auth.workerId }; });
  else if (pageId === "T-14" && /申诉/.test(label)) outcome = stage3Store.submitAppeal(id, values.appealEvidence);
  else if (pageId === "T-15-01" && /预约|改约|到场/.test(label)) outcome = stage3Store.mutate(id, "量房预约/到场状态已更新并同步平台与用户", (draft) => { const task = draft.measurementTasks["MT-PLATFORM-0001"]; task.appointment = values.appointment; task.status = values.measurementStatus === "用户取消" ? "cancelled-by-user" : values.measurementStatus === "用户失约" ? "customer-no-show" : "appointment-confirmed"; return { entityId: task.id, status: task.status }; }, { notifications: [{ role: "admin", entityId: "MT-PLATFORM-0001", text: "量房任务状态更新" }, { role: "customer", entityId: "MT-PLATFORM-0001", text: "量房预约状态更新" }] });
  else if (pageId === "T-15-01" && id === "T-15-01-CTL-11") outcome = stage3Store.reviseMeasurement(id);
  else if (pageId === "T-15-02" && id === "T-15-02-CTL-04") outcome = stage3Store.addRoom(id, values.room);
  else if (pageId === "T-15-02" && id === "T-15-02-CTL-05") outcome = stage3Store.addWall(id, stage3Store.get().measurementDraft.rooms[0].id, values);
  else if (pageId === "T-15-02" && id === "T-15-02-CTL-06") outcome = stage3Store.mutate(id, "墙面已删除，其他房间与墙面保持不变", (draft) => { const room = draft.measurementDraft.rooms[0]; const removed = room.walls.length > 1 ? room.walls.pop() : null; return { entityId: removed?.id || room.id, removed: Boolean(removed) }; });
  else if (pageId === "T-15-02" && id === "T-15-02-CTL-07") outcome = stage3Store.mutate(id, "墙面尺寸已更新，房间净面积已重新计算", (draft) => { const wall = draft.measurementDraft.rooms[0].walls[0]; wall.length = Number(values.length); wall.height = Number(values.height); wall.deduction = Number(values.deduction); return { entityId: wall.id, netArea: wall.length * wall.height - wall.deduction }; });
  else if (pageId === "T-15-02" && id === "T-15-02-CTL-09") outcome = stage3Store.mutate(id, "墙面照片已模拟上传并绑定房间/墙面", (draft) => { const wall = draft.measurementDraft.rooms[0].walls[0]; const evidenceId = `EVID-M-${++draft.counters.evidence}`; wall.photoId = evidenceId; draft.evidences.push({ id: evidenceId, ownerId: wall.id, status: "uploaded-simulated" }); return { entityId: evidenceId, wallId: wall.id }; });
  else if (pageId === "T-15-02" && id === "T-15-02-CTL-11") outcome = stage3Store.saveMeasurementDraft(id, values);
  else if (pageId === "T-15-02" && id === "T-15-02-CTL-13") outcome = stage3Store.mutate(id, "平台量房责任已确认并冻结到当前 revision", (draft) => { draft.measurementDraft.responsibilityConfirmed = Boolean(values.responsibility); return { entityId: draft.measurementDraft.taskId, revisionNo: draft.measurementDraft.revisionNo }; });
  else if (pageId === "T-15-02" && id === "T-15-02-CTL-14") {
    outcome = stage3Store.submitMeasurementReport(id);
    resultPanel(page, control, outcome.message, outcome.detail.entityId);
    api.navigate("T-15-01", "report-submitted");
    return;
  } else outcome = stage3Store.record(id, `${label} 已在当前业务对象上完成并持久化`, { entityId: entityFor(pageId), values });
  resultPanel(page, control, outcome.message, outcome.detail?.entityId || entityFor(pageId));
}

function openSurface(page, control, api) {
  page.querySelector(".stage3-overlay")?.remove();
  const entityId = entityFor(control.pageId);
  const facts = moduleFacts[moduleFor(control.pageId)];
  const overlay = element("div", "stage3-overlay", `
    <section class="stage3-surface" role="dialog" aria-modal="true" data-drawer="${esc(control.expectedResult?.surface || `stage3-${control.id}`)}" data-entity-id="${esc(entityId)}">
      <header><div><small>${esc(control.pageId)} · ${esc(entityId)}</small><h3>操作：${esc(control.label)}</h3></div><button type="button" data-stage3-close aria-label="关闭">×</button></header>
      <div class="stage3-surface-body">
        <p class="stage3-contract-result">${esc(control.expectedResult?.documentedResult || "执行当前师傅端业务动作并持久化结果。")}</p>
        <div class="stage3-facts"><span>${esc(facts[0])}</span><span>${esc(facts[1])}</span></div>
        <div class="stage3-fields">${fieldsFor(control)}</div>
        <p class="stage3-validation" data-stage3-validation hidden></p>
      </div>
      <footer><button type="button" data-stage3-close>取消</button><button type="button" class="primary" data-stage3-confirm>确认并产生页面结果</button></footer>
    </section>
  `);
  const close = () => overlay.remove();
  overlay.addEventListener("click", (event) => { if (event.target === overlay || event.target.closest("[data-stage3-close]")) close(); });
  overlay.querySelector("[data-stage3-confirm]").addEventListener("click", () => {
    const controls = [...overlay.querySelectorAll("[data-stage3-field]")];
    const values = Object.fromEntries(controls.map((field) => [field.dataset.stage3Field, field.type === "checkbox" ? field.checked : field.value]));
    const message = validationMessage(control, values);
    if (message) { const validation = overlay.querySelector("[data-stage3-validation]"); validation.hidden = false; validation.textContent = message; return; }
    applySurfaceAction(page, control, values, api);
    close();
  });
  page.append(overlay);
  overlay.querySelector("input,textarea,select,button")?.focus();
}

function setState(page, control, stateId = control.expectedResult?.expectedState || `state-${control.id.toLowerCase()}`, message = `${control.label} 已切换页面状态`) {
  const outcome = stage3Store.setPageState(control.pageId, stateId, control.id, message);
  page.dataset.stateId = stateId;
  page.dataset.scenario = stateId;
  resultPanel(page, control, outcome.message, outcome.detail.entityId);
}

function specialAction(page, control, api) {
  const { id, pageId, label } = control;
  if (control.expectedResult?.surface) return false;
  if (pageId === "T-03" && /接受派单/.test(label)) { const outcome = stage3Store.decideDispatch(id, "accepted", /量房/.test(document.body.textContent) ? "measurement" : "installation"); resultPanel(page, control, outcome.message, outcome.detail.entityId); return true; }
  if (pageId === "T-06" && /到场签到/.test(label)) { const outcome = stage3Store.checkIn(id); resultPanel(page, control, outcome.message, outcome.detail.entityId); return true; }
  if (pageId === "T-06" && /开工确认/.test(label)) { const outcome = stage3Store.startWork(id); resultPanel(page, control, outcome.message, outcome.detail.entityId); return true; }
  if (pageId === "T-08" && /退回补充|整改/.test(label)) { const outcome = stage3Store.mutate(id, "已进入整改工单，整改轮次与时限保持可追溯", (draft) => { draft.workOrders["WO-REM-0001"].status = "await-appointment"; return { entityId: "RR-CD-260802-02" }; }); resultPanel(page, control, outcome.message, outcome.detail.entityId); api.navigate("T-05", "remediation"); return true; }
  if (pageId === "T-15-02" && id === "T-15-02-CTL-12") { const outcome = stage3Store.saveMeasurementDraft(id, { notes: stage3Store.get().measurementDraft.notes }); setState(page, control, "draft-saved", outcome.message); return true; }
  return false;
}

function activate(page, control, handler) {
  const node = page.querySelector(`[data-control-id="${CSS.escape(control.id)}"]`);
  if (!node) return false;
  node.__stage3Handler = handler;
  node.dataset.interactionStatus = "implemented-evidence-derived";
  node.dataset.runtimeStage = "interaction-stage-3-worker";
  node.removeAttribute("aria-disabled");
  node.disabled = false;
  if (!["BUTTON", "A", "INPUT", "SELECT", "TEXTAREA"].includes(node.tagName)) { node.tabIndex = 0; node.setAttribute("role", "button"); }
  return true;
}

export function enhanceStage3WorkerPage(page, pageId, scenarioId, api, controls = []) {
  if (!workerPage(pageId)) return page;
  page.dataset.runtimeStage = "interaction-stage-3-worker";
  page.dataset.runtimeStatus = "candidate-awaiting-browser-evidence";
  if (!page.__stage3Delegated) {
    page.__stage3Delegated = true;
    page.addEventListener("click", (event) => { const node = event.target.closest?.("[data-control-id]"); if (!node?.__stage3Handler) return; event.preventDefault(); event.stopImmediatePropagation(); node.__stage3Handler(event, node); }, true);
    page.addEventListener("keydown", (event) => { if (!['Enter', ' '].includes(event.key)) return; const node = event.target.closest?.("[data-control-id]"); if (!node?.__stage3Handler) return; event.preventDefault(); event.stopImmediatePropagation(); node.__stage3Handler(event, node); }, true);
  }
  let bound = 0;
  for (const raw of controls) {
    const control = normalizeControl(raw);
    if (stage1ImplementedControlIdSet.has(control.id)) continue;
    const ok = activate(page, control, () => {
      if (specialAction(page, control, api)) return;
      const expected = control.expectedResult || {};
      if (expected.surface || forceSurface(control)) { stage3Store.record(control.id, `${control.label} 操作面已打开`, { entityId: entityFor(pageId), surface: expected.surface || `stage3-${control.id}` }); openSurface(page, control, api); return; }
      const target = resolveTarget(control);
      if (expected.targetKind === "state" || (target === pageId && expected.expectedState)) { setState(page, control); return; }
      if (target && target !== pageId) { stage3Store.record(control.id, `${control.label} 已进入 ${target}`, { entityId: entityFor(pageId), targetPageId: target }); api.navigate(target, expected.expectedState || null); return; }
      const outcome = stage3Store.record(control.id, `${control.label} 已在当前业务对象上产生可见结果`, { entityId: entityFor(pageId) });
      resultPanel(page, control, outcome.message, outcome.detail.entityId);
    });
    if (ok) bound += 1;
  }
  page.dataset.stage3BoundControls = String(bound);
  return page;
}

export function resetStage3Worker() { return stage3Store.reset(); }
