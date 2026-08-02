import { stage4dStore } from "./stage4d-store.js";

const esc = (value) => String(value ?? "").replace(/[&<>'"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[char]));
const make = (tag, className = "", html = "") => { const element = document.createElement(tag); element.className = className; element.innerHTML = html; return element; };
const inScope = (pageId) => /^A-10-(?:0[1-3]|0[5-9]|1[0-7])$/.test(pageId);
const asControl = (control, pageId) => ({ ...control, pageId, expectedResult: typeof control.expectedResult === "object" ? control.expectedResult : { documentedResult: control.expectedResult, expectedPageId: control.expectedPageId || null } });
const expectedPage = (control) => control.expectedResult?.expectedPageId || control.expectedPageId || null;

function entityFor(pageId) {
  if (["A-10-01", "A-10-09"].includes(pageId)) return "CONV-CD-001";
  if (["A-10-14", "A-10-15"].includes(pageId)) return "TICKET-CD-001";
  if (["A-10-02", "A-10-10", "A-10-11", "A-10-16"].includes(pageId)) return "AF-CD-0001";
  if (pageId === "A-10-03") return "RESP-CD-001";
  if (["A-10-05", "A-10-12"].includes(pageId)) return "RR-CD-260802-02";
  if (pageId === "A-10-17") return "ACCEPT-REM-0001";
  if (pageId === "A-10-06") return "WARRANTY-V3";
  if (["A-10-08", "A-10-13"].includes(pageId)) return "DSP-CD-001";
  if (pageId === "A-10-07") return "COMPEN-CD-001";
  return pageId;
}

function factsFor(pageId) {
  if (["A-10-01", "A-10-09", "A-10-14", "A-10-15"].includes(pageId)) return [
    "Conversation 是消息线程，SupportTicket 与 AfterSalesCase 是耐久处理对象；三者通过稳定 ID 关联而不混为一个状态。",
    "手机号和微信号允许发送；内部列表与导出按权限脱敏，查看原文、转派和导出均记录审计。",
    "关闭的会话仍可查看历史；发送失败保留草稿与幂等重试，不用提示条冒充消息送达。"
  ];
  if (["A-10-03", "A-10-10", "A-10-11", "A-10-16"].includes(pageId)) return [
    "商品质量由平台负责；平台量房尺寸由平台负责；用户自测尺寸由用户承担；安装质量由师傅负责；配送按包裹证据判断。",
    "售后阻断 30 天自动确认；退款引用 A-08-05 唯一真源，整改引用 WO-REM-0001，价目引用 A-03-07。",
    "必要增项被拒绝时默认暂停并进入运营复核，不能静默继续施工或线下收款。"
  ];
  if (["A-10-05", "A-10-12", "A-10-17"].includes(pageId)) return [
    "整改任务 RR-CD-260802-02 与师傅端 T-05(remediation)、用户端 C-18/C-19 使用同一 WorkOrder、Acceptance 与轮次。",
    "演示基线为 24 小时响应、72 小时完成、最多 2 轮；数值来自版本化配置并待业务最终确认。",
    "再次验收失败时进入下一轮或争议升级；整改/争议期间 30 天自动确认持续阻断。"
  ];
  if (pageId === "A-10-06") return [
    "质保期限、范围、证据与除外条款按品类/商品/安装服务版本化；历史订单继续引用下单时快照。",
    "用户自测尺寸错误不是商品质量问题，可进入付费重制或改造建议，但不能改写责任来源。",
    "发布、回滚与生效时间需要权限和审计；本地只模拟规则版本，不代表最终法务政策。"
  ];
  if (["A-10-08", "A-10-13"].includes(pageId)) return [
    "争议案卷冻结多方证据、责任版本、整改历史与资金/结算引用；冻结后新增材料另建版本留痕。",
    "平台复核是内部运营建议，不使用法律终局性文案；关键结论双人复核且发起人不得自审。",
    "解除冻结、关闭或重开必须有权限、原因、通知和完整审计。"
  ];
  return [
    "用户补偿与责任方追偿引用同一金额来源；退款、结算、佣金只引用 A-08/A-09 真源。",
    "金额使用分作为最小单位；责任比例、赔付、维修、冻结与冲正必须守恒并防重复执行。",
    "已追偿不足形成应收候选并进入人工复核，不擅自宣称已真实扣款。"
  ];
}

const field = (name, label, value = "", type = "text", extra = "") => `<label><span>${esc(label)}</span><input data-stage4d-field="${esc(name)}" type="${type}" value="${esc(value)}" ${extra}></label>`;
const check = (name, label, checked = true) => `<label class="stage4d-check"><input data-stage4d-field="${esc(name)}" type="checkbox" ${checked ? "checked" : ""}><span>${esc(label)}</span></label>`;
const select = (name, label, options, selected) => `<label><span>${esc(label)}</span><select data-stage4d-field="${esc(name)}">${options.map(([value, text]) => `<option value="${esc(value)}" ${value === selected ? "selected" : ""}>${esc(text)}</option>`).join("")}</select></label>`;
const reason = (value = "依据订单、责任快照与证据处理，记录通知、权限和审计。") => `<label class="stage4d-wide"><span>处理原因 / 复核意见</span><textarea data-stage4d-field="reason" rows="3">${esc(value)}</textarea></label>`;

function listFields(pageId, label) {
  return field("query", "搜索对象", entityFor(pageId))
    + select("status", "状态范围", [["all", "全部"], ["pending", "待处理"], ["risk", "高风险 / 超时"], ["closed", "已关闭"]], "all")
    + select("sort", "排序", [["sla-asc", "SLA 临近优先"], ["updated-desc", "更新时间倒序"], ["risk-desc", "风险等级倒序"]], "sla-asc")
    + field("page", "页码", "1", "number", 'min="1"')
    + (/保存/.test(label) ? check("saveView", "保存为当前角色视图", true) : "");
}

function fieldsFor(control, scenarioId) {
  const { id, pageId } = control; const label = control.label || control.name || id; let html = field("query", "对象搜索 / 处理关键词", entityFor(pageId));
  if (/列表|搜索|筛选|排序|分页|视图|刷新|队列|工作台|选择/.test(label)) html = listFields(pageId, label);

  if (["A-10-01-CTL-17", "A-10-01-CTL-19", "A-10-09-CTL-28"].includes(id)) html = select("target", "转派对象", [["conversation", "会话 CONV-CD-001"]], "conversation") + field("assignee", "新负责人", "ADM-CS-026") + field("expectedVersion", "当前对象版本", "3", "number") + check("permission", "具备会话认领/转派权限", true) + reason("成都售后组重新分配，保持 SLA 与未读状态。 ");
  if (["A-10-02-CTL-18", "A-10-10-CTL-28"].includes(id)) html = select("target", "转派对象", [["case", "售后案件 AF-CD-0001"]], "case") + field("assignee", "新负责人", "ADM-AS-018") + field("expectedVersion", "当前对象版本", "4", "number") + check("permission", "具备售后分配权限", true) + reason();
  if (["A-10-05-CTL-20", "A-10-12-CTL-25"].includes(id)) html = select("target", "转派对象", [["remediation", "整改 RR-CD-260802-02"]], "remediation") + field("assignee", "新负责人", "WRK-CD-0207") + field("expectedVersion", "当前对象版本", "2", "number") + check("permission", "具备整改调度权限", true) + reason();
  if (["A-10-14-CTL-17", "A-10-14-CTL-19", "A-10-15-CTL-17"].includes(id)) html = select("target", "转派对象", [["ticket", "客服工单 TICKET-CD-001"]], "ticket") + field("assignee", "新负责人", "ADM-CS-026") + field("expectedVersion", "当前对象版本", "2", "number") + check("permission", "具备工单转派权限", true) + reason();
  if (id === "A-10-16-CTL-21") html = select("target", "转派对象", [["risk", "风险 RISK-AS-CD-001"]], "risk") + field("assignee", "新负责人", "ADM-RISK-021") + field("expectedVersion", "当前对象版本", "1", "number") + check("permission", "具备风险处置权限", true) + reason();

  if (["A-10-09-CTL-18", "A-10-09-CTL-20", "A-10-09-CTL-21", "A-10-09-CTL-22", "A-10-09-CTL-23", "A-10-09-CTL-24", "A-10-09-CTL-25"].includes(id)) {
    html = select("type", "消息类型", [["text", "文字"], ["image", "图片附件（本地模拟）"], ["file", "文件附件（本地模拟）"]], /附件|上传|图片|文件/.test(label) ? "image" : "text")
      + field("text", "消息 / 草稿内容", "电话 13800136721，微信 ajz_worker_207；付款和增项必须走平台。")
      + select("result", "本地发送模拟", [["success", "成功写入时间线"], ["failed", "失败并保留草稿"]], /失败|重试/.test(label) ? "failed" : "success")
      + field("idempotencyKey", "幂等键", `MSG-${id}`) + reason("联系方式允许发送，敏感查看与导出仍按权限留痕。 ");
  }
  if (["A-10-09-CTL-32", "A-10-09-CTL-33", "A-10-09-CTL-26", "A-10-09-CTL-29", "A-10-01-CTL-20", "A-10-01-CTL-21"].includes(id)) html = select("conversationAction", "会话动作", [["close", "关闭会话"], ["reopen", "重开会话"], ["read", "标记已读"], ["priority", "设为紧急"], ["note", "添加内部备注"]], /重开/.test(label) ? "reopen" : /关闭/.test(label) ? "close" : /已读/.test(label) ? "read" : /优先/.test(label) ? "priority" : "note") + reason("记录客户已知情与后续恢复路径。 ");
  if (["A-10-01-CTL-25", "A-10-09-CTL-30"].includes(id)) html = field("summary", "客服工单摘要", "安装柜门错位与线下收费风险核查") + reason();
  if (["A-10-14-CTL-24", "A-10-15-CTL-23", "A-10-01-CTL-26", "A-10-09-CTL-31"].includes(id)) html = select("issueType", "问题类型", [["product-quality", "商品质量"], ["platform-measurement", "平台量房尺寸"], ["user-self-measurement", "用户自测尺寸"], ["installation-quality", "安装质量"], ["delivery-damage", "配送破损"], ["offline-extra-charge", "线下额外收费"]], "installation-quality") + reason("柜门安装错位，用户已上传照片；阻断自动确认并进入售后证据审核。 ");

  if (pageId === "A-10-03" && /责任|比例|校验|初判|复核|审批|补证|规则/.test(label)) {
    html = select("issueType", "问题类型", [["product-quality", "商品质量 / 平台"], ["platform-measurement", "平台量房尺寸 / 平台"], ["user-self-measurement", "用户自测尺寸 / 用户"], ["installation-quality", "安装质量 / 师傅"], ["delivery-damage", "配送破损 / 承运"]], "installation-quality")
      + check("useRule", "使用责任快照规则自动分配", true) + field("platform", "平台责任 %", "0", "number") + field("worker", "师傅责任 %", "100", "number") + field("customer", "用户责任 %", "0", "number") + field("carrier", "承运责任 %", "0", "number")
      + check("evidenceComplete", "商品/测量/安装/聊天证据齐全", !/补证/.test(label)) + check("permission", "具备责任判定权限", true) + check("selfApprove", "模拟发起人自审（应阻断）", false) + check("finalize", "形成最终双人复核结论", /双人审批|形成复核/.test(label)) + reason();
  }

  if (["A-10-10", "A-10-11"].includes(pageId) && /方案|退款|补发|换货|重测|重新测量|重装|整改|补偿|结案|责任|金额|组合|有效期|确认/.test(label)) {
    const defaultType = /退款/.test(label) ? "refund" : /补发/.test(label) ? "replacement" : /重测/.test(label) ? "remeasurement" : /重装/.test(label) ? "reinstall" : /补偿/.test(label) ? "compensation" : "remediation";
    html = select("remedyType", "处理方案", [["refund", "退款（引用 A-08-05）"], ["replacement", "补发 / 换货"], ["remeasurement", "重新测量"], ["reinstall", "重新安装"], ["remediation", "整改"], ["compensation", "用户补偿"]], defaultType)
      + field("sourceAmount", "责任来源金额（元）", "680.00", "number", 'step="0.01"') + field("refund", "退款引用金额（元）", defaultType === "refund" ? "300.00" : "0.00", "number", 'step="0.01"') + field("compensation", "补偿金额（元）", defaultType === "compensation" ? "300.00" : "0.00", "number", 'step="0.01"') + field("repair", "维修/整改金额（元）", defaultType === "refund" || defaultType === "compensation" ? "380.00" : "680.00", "number", 'step="0.01"') + reason("处理方案引用责任快照；必要增项被拒绝后暂停并进入运营复核。 ");
  }

  if (["A-10-05", "A-10-12"].includes(pageId) && /催办|超时|轮次|上限|再次验收|验收|补充证据|争议|处理/.test(label)) {
    html = select("remediationAction", "整改动作", [["remind", "催办责任方"], ["timeout", "超时升级平台复核"], ["new-round", "新增整改轮次"], ["reaccept", "发起再次验收"]], /超时|争议/.test(label) ? "timeout" : /新增|轮次/.test(label) ? "new-round" : /验收/.test(label) ? "reaccept" : "remind")
      + check("permission", "具备整改调度权限", true) + check("evidenceComplete", "整改证据完整", !/补充证据/.test(label)) + reason();
  }
  if (pageId === "A-10-17" && /结果|备注|补充证据|通过|不通过|下一轮|上限|争议|复核|未响应|失败/.test(label)) {
    html = select("decision", "再次验收结论", [["pass", "通过并进入结案复核"], ["fail", "不通过并回流整改"], ["no-response", "用户未响应 / 保持阻断"]], /不通过|下一轮|争议|失败/.test(label) ? "fail" : /未响应/.test(label) ? "no-response" : "pass") + check("evidenceComplete", "整改前后证据完整", !/补充证据|加载失败/.test(label)) + reason();
  }

  if (pageId === "A-10-06" && /规则|版本|期限|范围|证据|责任|说明|发布|回滚|校验|草稿|生效/.test(label)) {
    html = select("warrantyAction", "版本动作", [["draft", "保存 V4 草稿"], ["publish", "发布新版本"], ["rollback", "回滚上一版本"]], /发布/.test(label) ? "publish" : /回滚/.test(label) ? "rollback" : "draft")
      + field("effectiveAt", "生效时间", "2026-09-01T00:00:00+08:00") + field("productMonths", "商品质保（月）", "24", "number") + field("installationMonths", "安装质保（月）", "12", "number") + check("permission", "具备质保发布权限", true) + reason("调整装配式柜体质保说明，历史订单继续引用旧快照。 ");
  }

  if (["A-10-08", "A-10-13"].includes(pageId) && /证据|冻结|复核|审批|自审|关闭|重开|争议|意见|结论|升级|补证/.test(label)) {
    html = select("disputeAction", "争议动作", [["freeze", "冻结证据"], ["decide", "形成平台复核建议"], ["close", "关闭争议"], ["reopen", "重开争议"]], /关闭/.test(label) ? "close" : /重开/.test(label) ? "reopen" : /建议|复核|审批|结论/.test(label) ? "decide" : "freeze")
      + check("permission", "具备争议复核权限", true) + check("selfApprove", "模拟发起人自审（应阻断）", /自审/.test(label)) + reason("根据冻结证据、责任版本与整改历史形成内部运营复核建议。 ");
  }

  if (pageId === "A-10-07" && /赔付|追偿|金额|复核|驳回|恢复|冻结|责任|处理|对象|影响/.test(label)) {
    html = field("sourceAmount", "责任来源金额（元）", "680.00", "number", 'step="0.01"') + field("compensation", "用户补偿（元）", "300.00", "number", 'step="0.01"') + field("repair", "维修/整改（元）", "380.00", "number", 'step="0.01"') + field("collected", "已追偿（元）", "0.00", "number", 'step="0.01"') + check("permission", "具备赔付/追偿复核权限", true) + reason("线下收费风险与安装质量责任导致的补偿及责任方追偿候选。 ");
  }

  if (["A-10-14", "A-10-15"].includes(pageId) && /摘要|备注|协同|优先级|SLA|补证|方案|通知|解决|关闭|重开|并发|重复|合并/.test(label)) {
    html = select("ticketAction", "工单动作", [["update", "更新摘要/协同"], ["resolve", "标记已解决"], ["close", "关闭工单"], ["reopen", "重开工单"]], /重开/.test(label) ? "reopen" : /关闭/.test(label) ? "close" : /解决/.test(label) ? "resolve" : "update") + check("permission", "具备客服工单处置权限", true) + reason("同步客户诉求、SLA 与售后处理进展。 ");
  }

  if (/批量/.test(label)) html += check("permission", "具备批量处理权限", true) + `<p class="stage4d-inline-note">已选 4 项：2 项合格，2 项因并发认领或证据不足失败；结果需逐项可回看。</p>`;
  if (/导出/.test(label)) html += check("masked", "敏感字段脱敏并记录导出审计", true);
  if (/权限|敏感|手机号|微信号|原文|联系方式/.test(label)) html += check("permission", "具备最小必要敏感信息查看权限", true) + reason("仅为当前售后处理目的查看，访问原文与复制行为写入审计。 ");
  if (/并发/.test(label)) html += field("expectedVersion", "操作时对象版本", "1", "number") + `<p class="stage4d-inline-note">若对象版本已变化，将阻断覆盖并要求刷新。</p>`;
  if (/审批|复核|冻结|处置|赔付|追偿|责任|关闭|重开|发布|回滚/.test(label) && !html.includes('data-stage4d-field="reason"')) html += reason();
  html += `<input type="hidden" data-stage4d-field="scenarioId" value="${esc(scenarioId)}"><input type="hidden" data-stage4d-field="controlId" value="${esc(id)}">`;
  return html;
}

function valuesFrom(root) {
  const values = {};
  for (const item of root.querySelectorAll("[data-stage4d-field]")) values[item.dataset.stage4dField] = item.type === "checkbox" ? item.checked : item.value;
  return values;
}

function genericAction(control, values) {
  const label = control.label || control.name || control.id;
  if (/列表|搜索|筛选|排序|分页|视图|刷新|队列|工作台|选择/.test(label)) return stage4dStore.setListState(control.id, control.pageId, { ...values, saveView: /保存/.test(label) || values.saveView });
  if (/批量/.test(label)) return stage4dStore.bulkAction(control.id, values.permission !== false);
  if (/导出/.test(label)) return stage4dStore.exportSimulation(control.id, control.pageId);
  return stage4dStore.record(control.id, `${label} 已形成可见并可持久化的客服/售后结果，关联对象、权限、通知与审计均可回看。`, { entityId: entityFor(control.pageId), action: label, scenarioId: values.scenarioId });
}

function perform(control, values) {
  const { id, pageId } = control; const label = control.label || control.name || id;
  if (values.target && values.assignee && values.expectedVersion) return stage4dStore.assign(id, values.target, values.assignee, values.expectedVersion, values.permission !== false);
  if (["A-10-09-CTL-18", "A-10-09-CTL-20", "A-10-09-CTL-21", "A-10-09-CTL-22", "A-10-09-CTL-23", "A-10-09-CTL-24", "A-10-09-CTL-25"].includes(id)) return stage4dStore.sendMessage(id, values);
  if (values.conversationAction) return stage4dStore.conversationAction(id, values.conversationAction, values.reason);
  if (["A-10-01-CTL-25", "A-10-09-CTL-30"].includes(id)) return stage4dStore.createTicket(id, values);
  if (["A-10-14-CTL-24", "A-10-15-CTL-23", "A-10-01-CTL-26", "A-10-09-CTL-31"].includes(id)) return stage4dStore.createAfterSales(id, values);
  if (pageId === "A-10-03" && /责任|比例|校验|初判|复核|审批|补证|规则/.test(label)) return stage4dStore.assessResponsibility(id, { ...values, permission: values.permission !== false });
  if (["A-10-10", "A-10-11"].includes(pageId) && values.remedyType) return stage4dStore.setRemedy(id, values);
  if (["A-10-05", "A-10-12"].includes(pageId) && values.remediationAction) return stage4dStore.remediationAction(id, { ...values, permission: values.permission !== false });
  if (pageId === "A-10-17" && values.decision) return stage4dStore.reaccept(id, values);
  if (pageId === "A-10-06" && values.warrantyAction) return stage4dStore.warrantyAction(id, { ...values, permission: values.permission !== false });
  if (["A-10-08", "A-10-13"].includes(pageId) && values.disputeAction) return stage4dStore.disputeAction(id, { ...values, permission: values.permission !== false });
  if (pageId === "A-10-07" && values.sourceAmount) return stage4dStore.compensationAction(id, { ...values, permission: values.permission !== false });
  if (["A-10-14", "A-10-15"].includes(pageId) && values.ticketAction) return stage4dStore.ticketAction(id, { ...values, permission: values.permission !== false });
  return genericAction(control, values);
}

function resultPanel(page, control, result) {
  page.querySelector(".stage4d-action-result")?.remove(); const entityId = result.detail?.entityId || entityFor(control.pageId);
  const panel = make("section", "stage4d-action-result", `<div><span>${result.blocked ? "操作已阻断" : "耐久业务结果"}</span><b>${esc(control.label || control.name || control.id)}</b></div><p>${esc(result.message)}</p><small data-entity-id="${esc(entityId)}">${esc(entityId)} · ${result.blocked ? "对象未改变，可按提示恢复" : "已持久化，可刷新恢复，并已记录通知与审计"}</small>`);
  panel.dataset.result = result.blocked ? "blocked" : "success"; (page.querySelector("[class*='scroll']") || page).prepend(panel);
}

function openSurface(page, control, scenarioId) {
  page.querySelector(".stage4d-overlay")?.remove(); const snapshot = stage4dStore.get();
  const overlay = make("div", "stage4d-overlay", `<section class="stage4d-surface" role="dialog" aria-modal="true" aria-labelledby="stage4d-title">
    <header><div><small>${esc(control.pageId)} · ${esc(scenarioId)} · ${esc(snapshot.actor.role)}</small><h3 id="stage4d-title">操作：${esc(control.label || control.name || control.id)}</h3></div><button type="button" data-stage4d-close aria-label="关闭">×</button></header>
    <div class="stage4d-object"><b data-entity-id="${esc(entityFor(control.pageId))}">${esc(entityFor(control.pageId))}</b><span>状态修订 ${snapshot.revision}</span><span>操作人 ${esc(snapshot.actor.adminId)}</span></div>
    <div class="stage4d-facts">${factsFor(control.pageId).map((fact) => `<p>✓ ${esc(fact)}</p>`).join("")}</div>
    <div class="stage4d-fields">${fieldsFor(control, scenarioId)}</div>
    <p class="stage4d-validation" data-stage4d-validation aria-live="polite"></p>
    <footer><button type="button" data-stage4d-close>取消</button><button type="button" class="stage4d-primary" data-stage4d-confirm>确认执行</button></footer>
  </section>`);
  page.append(overlay); const close = () => overlay.remove();
  overlay.querySelectorAll("[data-stage4d-close]").forEach((button) => button.addEventListener("click", close));
  overlay.addEventListener("click", (event) => { if (event.target === overlay) close(); });
  overlay.addEventListener("keydown", (event) => { if (event.key === "Escape") close(); });
  overlay.querySelector("[data-stage4d-confirm]").addEventListener("click", (event) => {
    const button = event.currentTarget; const before = stage4dStore.get().revision; const result = perform(control, valuesFrom(overlay)); const after = stage4dStore.get().revision;
    overlay.querySelector("[data-stage4d-validation]").textContent = result.message; overlay.dataset.result = result.blocked || before === after ? "blocked" : "success";
    resultPanel(page, control, { ...result, blocked: result.blocked || before === after }); button.disabled = true;
    if (after > before) setTimeout(close, 100); else setTimeout(() => { button.disabled = false; }, 120);
  });
  requestAnimationFrame(() => overlay.querySelector("input,select,textarea,button")?.focus());
}

export function enhanceStage4DAdminPage(page, pageId, scenarioId, api, controls = []) {
  if (!inScope(pageId)) return page;
  const query = location.hash.includes("?") ? new URLSearchParams(location.hash.split("?")[1]) : new URLSearchParams(); const resetToken = query.get("reset");
  if (resetToken && globalThis.__AIJIAZHUANG_STAGE4D_RESET_TOKEN__ !== resetToken) { stage4dStore.reset(); globalThis.__AIJIAZHUANG_STAGE4D_RESET_TOKEN__ = resetToken; }
  page.classList.add("stage4d-admin-runtime"); page.dataset.stage4dSeed = stage4dStore.seedId; page.dataset.runtimeStage = "interaction-stage-4d-admin"; page.dataset.runtimeStatus = "candidate-awaiting-browser-evidence";
  const activeControls = controls.map((control) => asControl(control, pageId)); const byId = new Map(activeControls.map((control) => [control.id, control])); let bound = 0;
  for (const control of activeControls) {
    const target = page.querySelector(`[data-control-id="${CSS.escape(control.id)}"]`); if (!target) continue;
    target.dataset.interactionStatus = "interaction-stage4d-candidate"; target.dataset.runtimeStage = "interaction-stage-4d-admin"; target.removeAttribute("aria-disabled"); target.removeAttribute("disabled"); if ("disabled" in target) target.disabled = false;
    if (!["BUTTON", "A", "INPUT", "SELECT", "TEXTAREA"].includes(target.tagName)) { target.tabIndex = 0; target.setAttribute("role", "button"); } bound += 1;
  }
  page.dataset.stage4dBoundControls = String(bound);
  page.addEventListener("click", (event) => {
    const target = event.target.closest("[data-control-id]"); if (!target || !page.contains(target)) return; const control = byId.get(target.dataset.controlId); if (!control) return;
    event.preventDefault(); event.stopImmediatePropagation(); const destination = expectedPage(control);
    if (destination) { stage4dStore.record(control.id, `${control.label || control.id} 已导航到唯一耐久页面 ${destination}`, { entityId: destination, fromPageId: pageId }); api.navigate(destination, "normal"); return; }
    openSurface(page, control, scenarioId);
  }, true);
  return page;
}
