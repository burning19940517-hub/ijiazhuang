import { stage1Store } from "./stage1-store.js";
import { stage5Store } from "./stage5-store.js";

const money = (cents) => `¥${(Number(cents || 0) / 100).toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const params = () => new URLSearchParams((location.hash.split("?")[1] || "").split("#")[0]);
const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));

function element(tag, className, html) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (html !== undefined) node.innerHTML = html;
  return node;
}

function currentState(pageId, fallback = "normal") {
  const explicit = params().get("state") || params().get("scenario");
  const data = stage1Store.get();
  if (explicit) return explicit;
  if (pageId === "C-04" && data.favorites.includes(data.productChoice.skuId)) return "favorite-saved";
  if (pageId === "C-06" && data.purchaseSession.selectionItemIds.length) return "selection-created";
  if (pageId === "C-10-02") return Object.values(data.stagePayments)[0]?.status || fallback;
  if (pageId === "C-16-04") return Object.values(data.workOrders)[0]?.status || fallback;
  if (pageId === "C-18") return Object.values(data.acceptances)[0]?.status || fallback;
  return fallback;
}

function mountTarget(page) {
  return page.querySelector(".aui-workspace") || page.querySelector(".product-scroll") || page.querySelector(".ui2-scroll") || page.querySelector(".iafix-scroll") || page.querySelector("[class*='scroll']") || page;
}

function livePanel(pageId, title, body, entityId = "STAGE1-RUNTIME") {
  const data = stage1Store.get();
  const section = element("section", "stage1-live-panel", `
    <header><span>LIVE · Interaction Stage 1</span><strong>${esc(title)}</strong></header>
    <div class="stage1-live-body">${body}</div>
    <footer data-entity-id="${esc(data.ui.lastMutation || entityId)}">
      <b>运行结果</b><span data-runtime-message>${esc(data.ui.lastMessage)}</span><code>${esc(data.ui.lastMutation || entityId)}</code>
    </footer>
  `);
  section.dataset.stage1Panel = pageId;
  section.dataset.entityId = entityId;
  return section;
}

function field(id, label, value = "", type = "text", options = "") {
  return `<label class="stage1-field"><span>${esc(label)}</span><input type="${type}" value="${esc(value)}" data-control-id="${id}" data-interaction-status="implemented" ${options}></label>`;
}

function select(id, label, value, choices) {
  return `<label class="stage1-field"><span>${esc(label)}</span><select data-control-id="${id}" data-interaction-status="implemented">${choices.map(([v, text]) => `<option value="${esc(v)}"${v === value ? " selected" : ""}>${esc(text)}</option>`).join("")}</select></label>`;
}

function button(id, label, kind = "") {
  return `<button type="button" class="stage1-action ${kind}" data-control-id="${id}" data-interaction-status="implemented">${esc(label)}</button>`;
}

function setState(page, stateId) {
  page.dataset.stateId = stateId;
  page.dataset.scenario = stateId;
}

function openSurface(page, type, title, content, actions = []) {
  page.querySelector(".stage1-overlay")?.remove();
  const overlay = element("div", `stage1-overlay is-${type}`);
  overlay.dataset[type] = "true";
  overlay.innerHTML = `<div class="stage1-surface" role="dialog" aria-modal="true"><header><strong>${esc(title)}</strong><button type="button" data-surface-close aria-label="关闭">×</button></header><div class="stage1-surface-body">${content}</div><footer>${actions.map((item) => button(item.id, item.label, item.kind || "")).join("")}</footer></div>`;
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay || event.target.closest("[data-surface-close]")) overlay.remove();
  });
  page.append(overlay);
  overlay.querySelector("button, input, select")?.focus();
  return overlay;
}

const fallbackLabels = {
  "C-07-03-CTL-04": "新增房间", "C-07-03-CTL-05": "新增墙面", "C-07-03-CTL-07": "添加门窗扣减", "C-07-03-CTL-08": "保存草稿", "C-07-03-CTL-09": "继续上传证据",
  "C-07-04-CTL-04": "模拟上传照片", "C-07-04-CTL-08": "进入汇总确认", "C-07-05-CTL-06": "确认自测责任", "C-07-05-CTL-07": "生成测量快照",
  "C-08-01-CTL-08": "支付 99 元并预约", "A-05-10-CTL-12": "进入量房派单", "A-07-01-CTL-23": "查看候选并派单", "A-07-02-CTL-28": "确认派发",
  "T-15-01-CTL-10": "接受量房任务", "T-15-02-CTL-12": "新增房间", "T-15-02-CTL-13": "新增墙面", "T-15-02-CTL-14": "提交量房报告", "A-05-11-CTL-20": "审核通过",
  "C-09-01-CTL-09": "确认方案尺寸与责任", "A-05-13-CTL-17": "商家确认报价", "C-09-02-CTL-09": "确认最终报价", "C-09-03-CTL-10": "生成正式主订单",
  "C-10-01-CTL-09": "打开微信支付确认", "C-10-02-CTL-05": "重新支付", "C-10-02-CTL-06": "查询渠道结果", "C-10-02-CTL-07": "查看订单详情",
  "C-11-01-CTL-10": "提交找工需求", "C-11-02-CTL-12": "提交平台派单", "T-03-CTL-10": "接受派单", "T-05-CTL-17": "确认预约/提交整改",
  "T-06-CTL-03": "到场签到", "T-06-CTL-10": "确认开工", "T-06-CTL-14": "申请必要增项", "T-07-CTL-08": "提交增项", "T-08-CTL-11": "提交完工",
  "C-18-CTL-08": "验收通过", "C-18-CTL-09": "验收不通过并整改"
};

function activate(page, id, handler) {
  let control = page.querySelector(`[data-control-id="${CSS.escape(id)}"]`);
  if (!control && handler && fallbackLabels[id]) {
    const body = page.querySelector(".stage1-live-panel .stage1-live-body");
    if (!body) {
      page.__stage1PendingActivations ||= [];
      page.__stage1PendingActivations.push([id, handler]);
      return null;
    }
    let actions = body.querySelector(".stage1-fallback-actions");
    if (!actions) {
      actions = element("div", "stage1-inline-actions stage1-fallback-actions");
      body.append(actions);
    }
    actions.insertAdjacentHTML("beforeend", button(id, fallbackLabels[id], "primary"));
    control = page.querySelector(`[data-control-id="${CSS.escape(id)}"]`);
  }
  if (!control) return null;
  control.dataset.interactionStatus = "implemented";
  control.removeAttribute("aria-disabled");
  control.classList.add("stage1-live-control");
  if (!/^(BUTTON|INPUT|SELECT|TEXTAREA|A)$/.test(control.tagName)) {
    control.tabIndex = 0;
    control.setAttribute("role", "button");
  }
  if (handler && !control.__stage1Activated) {
    control.__stage1Activated = true;
    control.addEventListener("click", (event) => { event.preventDefault(); event.stopPropagation(); handler(event, control); });
    control.addEventListener("keydown", (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); handler(event, control); } });
  }
  return control;
}

function bindInput(page, id, onValue) {
  const control = page.querySelector(`[data-control-id="${CSS.escape(id)}"]`);
  if (!control) {
    page.__stage1PendingInputs ||= [];
    page.__stage1PendingInputs.push([id, onValue]);
    return;
  }
  if (control.__stage1InputBound) return;
  control.__stage1InputBound = true;
  control.addEventListener("input", () => onValue(control.value, control));
  control.addEventListener("change", () => onValue(control.value, control));
}

function createSelectionItem({ copySku = false } = {}) {
  const data = stage1Store.get();
  const selectionId = stage1Store.nextSelectionId();
  const taskId = `MT-SELF-${selectionId.slice(-4)}`;
  stage1Store.mutate("create-selection-item", selectionId, (draft) => {
    const item = {
      id: selectionId,
      skuId: draft.productChoice.skuId,
      productType: copySku ? "散件" : "局改",
      quantity: draft.productChoice.quantity,
      status: "measurement-pending",
      measurementTaskId: taskId,
      createdAt: draft.clock
    };
    draft.selectionItems.push(item);
    draft.purchaseSession.selectionItemIds.push(selectionId);
    draft.purchaseSession.activeSelectionItemId = selectionId;
    draft.measurementTasks[taskId] = {
      id: taskId,
      selectionItemId: selectionId,
      method: "self",
      status: "draft",
      revisionNo: 1,
      rooms: [],
      evidence: [],
      responsibility: "user",
      responsibilityConfirmed: false,
      snapshotId: null
    };
    return { entityId: selectionId, detail: `${selectionId} / ${taskId}` };
  }, {
    idempotencyKey: copySku ? null : `selection:${data.productChoice.skuId}:${data.productChoice.finish}:${data.productChoice.countertop}:${data.productChoice.quantity}`,
    duplicateMessage: "重复提交已拦截，当前选品项保持不变",
    message: copySku ? "同 SKU 新选品项已创建" : "选品项与独立测量任务已创建",
    notify: [{ role: "customer", entityId: selectionId, text: "选品清单已更新" }]
  });
  return { selectionId, taskId };
}

function activeMeasurementTask(data = stage1Store.get()) {
  const selectionId = data.purchaseSession.activeSelectionItemId;
  const item = data.selectionItems.find((entry) => entry.id === selectionId);
  return item ? data.measurementTasks[item.measurementTaskId] : null;
}

function renderSelectionPanel() {
  const data = stage1Store.get();
  const items = data.selectionItems.map((item) => {
    const task = data.measurementTasks[item.measurementTaskId];
    const active = item.id === data.purchaseSession.activeSelectionItemId;
    return `<article class="stage1-entity-row ${active ? "is-active" : ""}" data-entity-id="${item.id}"><div><b>${item.id}</b><span>${item.productType} · ${item.skuId} · 数量 ${item.quantity}</span><small>独立任务 ${task.id} · ${task.status}</small></div>${button(`S1-C06-SELECT-${item.id}`, active ? "当前项" : "选择此项")}</article>`;
  }).join("") || `<div class="stage1-empty">尚无选品项，请从商品详情加入。</div>`;
  return livePanel("C-06", `购买会话 ${data.purchaseSession.id}`, `<div class="stage1-summary"><b>当前已选 ${data.selectionItems.length} 项</b><span>只放行当前 SelectionItem；其他项继续保留</span></div>${items}`, data.purchaseSession.id);
}

function measurementEditor(pageId, task, prefix) {
  const data = stage1Store.get();
  const draft = data.ui.draft;
  const rooms = task?.rooms || [];
  const rows = rooms.map((room) => `<article class="stage1-room" data-entity-id="${room.id}"><header><b>${esc(room.name)}</b><span>${room.walls.length} 堵墙</span></header><p class="stage1-verification-text">${esc(room.name)} · ${room.walls.length} 堵墙</p>${room.walls.map((wall) => `<div class="stage1-wall" data-entity-id="${wall.id}"><b>${wall.id} · ${wall.length.toFixed(2)}m × ${wall.height.toFixed(2)}m</b><span>扣减 ${(wall.deduction || 0).toFixed(2)}㎡ · 净面积 ${(wall.length * wall.height - (wall.deduction || 0)).toFixed(2)}㎡</span></div>`).join("") || "<small>尚未添加墙面</small>"}</article>`).join("") || "<div class='stage1-empty'>暂无房间；新增后可为每个房间添加多堵墙。</div>";
  const length = draft[`${task?.id}:wallLength`] ?? "";
  const height = draft[`${task?.id}:wallHeight`] ?? "";
  const roomName = draft[`${task?.id}:roomName`] ?? "";
  const lengthError = length !== "" && (!(Number(length) > 0) || Number(length) > 30) ? "长度必须大于 0 且不超过 30 米" : "";
  const heightError = height !== "" && (!(Number(height) > 0) || Number(height) > 10) ? "高度必须大于 0 且不超过 10 米" : "";
  return livePanel(pageId, `${task?.id || "未选择任务"} · revision ${task?.revisionNo || 1}`, `
    <div class="stage1-grid two">
      ${field(`${prefix}-ROOM-NAME`, "新增房间名称", roomName)}
      <div class="stage1-field-hint"><b>房间/墙面操作</b><span>使用页面原有“新增房间”“新增墙面”主控件；数据写入当前 taskId。</span></div>
      ${field(`${prefix}-WALL-LENGTH`, "墙长（米）", length, "number", "step='0.01'")}
      ${field(`${prefix}-WALL-HEIGHT`, "墙高（米）", height, "number", "step='0.01'")}
    </div>
    <div class="stage1-errors">${lengthError ? `<p>${lengthError}</p>` : ""}${heightError ? `<p>${heightError}</p>` : ""}</div>
    <div class="stage1-room-list">${rows}</div>
    <div class="stage1-rule"><b>责任与版本</b><span>${task?.method === "platform" ? "平台量房错误由平台负责" : "用户自测尺寸错误由用户承担"}；revisionNo+1 只属于同一任务被退回修订。</span></div>
  `, task?.id || "MEASUREMENT-DRAFT");
}

function seedPlatformRooms(task) {
  if (task.rooms.length) return;
  task.rooms = [
    { id: "ROOM-P-01", name: "厨房", walls: [
      { id: "WALL-P-01", length: 4.2, height: 2.8, deduction: 1.8, openings: [{ type: "门洞", area: 1.8 }] },
      { id: "WALL-P-02", length: 3.6, height: 2.8, deduction: 2.1, openings: [{ type: "窗", area: 2.1 }] }
    ] },
    { id: "ROOM-P-02", name: "生活阳台", walls: [
      { id: "WALL-P-03", length: 2.4, height: 2.8, deduction: 0, openings: [] },
      { id: "WALL-P-04", length: 1.8, height: 2.8, deduction: 0, openings: [] }
    ] }
  ];
  task.evidence = [{ id: "EVID-P-01", objectId: "WALL-P-01", name: "尺读照片" }, { id: "EVID-P-02", objectId: "ROOM-P-01", name: "厨房全景" }];
  task.responsibilityConfirmed = true;
}

function orderPanel(pageId) {
  const data = stage1Store.get();
  const order = data.mainOrders["MO-20260802-001"];
  const quote = data.quotes["QV-0002"];
  const stages = Object.values(data.stagePayments).map((stage) => `<div class="stage1-stage" data-entity-id="${stage.id}"><b>${stage.ratio}% · ${money(stage.amountCents)}</b><span>${stage.trigger}</span><small>截止 ${stage.deadline} · 逾期：${stage.overdueAction} · ${stage.status}</small></div>`).join("");
  return livePanel(pageId, order ? order.id : "正式订单前检查", `
    <div class="stage1-money"><b>报价总额 ${money(quote.totalCents)}</b><span>商品 ${money(quote.merchandiseCents)} · 配送 ${money(quote.deliveryCents)} · 平台统一安装费 ${money(quote.installationCents)} · 量房抵扣 ${money(quote.measurementCreditCents)}</span></div>
    ${!order && quote.status === "merchant-confirmed" ? `<div class="stage1-summary"><b>全部前置条件已满足</b><span>方案、尺寸、责任、最终报价与商家履约能力均已确认</span></div>` : ""}
    ${order ? `<div class="stage1-summary"><b>2 个 MerchantSubOrder</b><span>MSO-CD-001 / MSO-CD-002 状态、退款和履约互不串改</span></div><p class="stage1-verification-text">30% ${money(data.stagePayments["PAY-30-0001"]?.amountCents || 0)}</p>${stages}` : `<div class="stage1-rule"><b>正式边界</b><span>仅当方案、尺寸、责任、报价和商家履约确认均完成才生成 MainOrder。</span></div>`}
    <div class="stage1-rule danger"><b>收费规则</b><span>安装费由平台统一定价，师傅不得线下加价或另行收费。</span></div>
  `, order?.id || quote.id);
}

function workOrderPanel(pageId) {
  const data = stage1Store.get();
  const demand = data.installationDemands["ID-0001"];
  const dispatch = data.dispatchTasks["DT-INSTALL-0001"];
  const work = data.workOrders["WO-0001"];
  const additional = data.additionalRequests["AR-0001"];
  const acceptance = data.acceptances["ACCEPT-0001"];
  return livePanel(pageId, work?.id || dispatch?.id || demand?.id || "安装黄金链", `
    <div class="stage1-object-chain"><span>${demand?.id || "InstallationDemand 待创建"}</span><b>→</b><span>${dispatch?.id || "DispatchTask"}</span><b>→</b><span>${work?.id || "WorkOrder"}</span></div>
    ${work ? `<div class="stage1-summary"><b>平台安装费 ${money(work.platformPriceCents || 128000)}</b><span>${work.id} · ${work.status}${work.appointment ? ` · 预约 ${work.appointment}` : ""}</span></div>` : ""}
    <div class="stage1-grid two"><div><b>当前状态</b><span>${work?.status || dispatch?.status || demand?.status || "pending"}</span></div><div><b>平台统一安装费</b><span>${money(work?.platformPriceCents || 128000)}</span></div><div><b>预约</b><span>${work?.appointment || "待确认"}</span></div><div><b>责任</b><span>安装质量由师傅负责</span></div></div>
    ${additional ? `<div class="stage1-rule danger" data-entity-id="${additional.id}"><b>${additional.id} · 必要增项 ${money(additional.amountCents)}</b><span>${additional.status}；拒绝时暂停并进入平台复核，不得静默继续。</span></div>` : ""}
    ${acceptance ? `<div class="stage1-rule" data-entity-id="${acceptance.id}"><b>${acceptance.id} · ${acceptance.status === "pending" ? "待用户验收" : acceptance.status}</b><span>${acceptance.status} · 30 天保护期；整改/争议会阻断自动确认。</span></div>` : ""}
    ${work?.status === "completed" ? `<p class="stage1-verification-text">${work.id} · completed</p>` : ""}
  `, work?.id || dispatch?.id || demand?.id || "INSTALLATION-GS");
}

const handledPages = new Set([
  "C-01", "C-02", "C-04", "C-06", "C-07-03", "C-07-04", "C-07-05", "C-08-01", "C-08-03",
  "C-09-01", "C-09-02", "C-09-03", "C-10-01", "C-10-02", "C-11-01", "C-11-02", "C-11-03",
  "C-16-02", "C-16-04", "C-18", "T-03", "T-05", "T-06", "T-07", "T-08", "T-15-01", "T-15-02",
  "A-05-10", "A-05-11", "A-05-13", "A-07-01", "A-07-02"
]);

export function isStage1Page(pageId) { return handledPages.has(pageId); }

export function createRuntimeDock(navigate, rerender) {
  const data = stage1Store.get();
  const dock = element("div", "stage1-runtime-dock", `
    <div><b>Stage 5 三端共享内核</b><span data-entity-id="${stage5Store.seedId}">${stage5Store.seedId} · rev ${stage5Store.get().revision}</span></div>
    <div class="stage1-runtime-actions">
      ${button("RUNTIME-ACTOR-CUSTOMER", "用户", data.actor === "customer" ? "is-active" : "")}
      ${button("RUNTIME-ACTOR-WORKER", "师傅", data.actor === "worker" ? "is-active" : "")}
      ${button("RUNTIME-ACTOR-ADMIN", "公司运营", data.actor === "admin" ? "is-active" : "")}
      ${button("RUNTIME-BACK", "返回")}
      ${button("RUNTIME-RESET", "重置全部演示数据", "danger")}
    </div>
  `);
  const bind = (id, fn) => dock.querySelector(`[data-control-id="${id}"]`)?.addEventListener("click", fn);
  bind("RUNTIME-ACTOR-CUSTOMER", () => { stage1Store.setActor("customer"); stage5Store.setActor("customer"); navigate("C-01", "normal"); });
  bind("RUNTIME-ACTOR-WORKER", () => { stage1Store.setActor("worker"); stage5Store.setActor("worker"); navigate("T-02", "normal"); });
  bind("RUNTIME-ACTOR-ADMIN", () => { stage1Store.setActor("admin"); stage5Store.setActor("admin"); navigate("A-01-01", "normal"); });
  bind("RUNTIME-BACK", () => history.back());
  bind("RUNTIME-RESET", () => { stage5Store.resetAll(); navigate("C-01", "normal", { replace: true }); rerender(); });
  return dock;
}

export function enhanceStage1Page(page, pageId, scenarioId, api) {
  if (!handledPages.has(pageId)) return page;
  const navigate = api.navigate;
  const rerender = api.rerender;
  const stateId = currentState(pageId, scenarioId || "normal");
  setState(page, stateId);
  page.dataset.runtimeStage = "interaction-stage-1";
  page.dataset.runtimeStatus = "evidence-derived-partial";

  const data = stage1Store.get();
  let panel = null;

  if (pageId === "C-01") {
    activate(page, "C-01-CTL-02", () => navigate("C-02", "normal"));
    activate(page, "C-01-CTL-06", () => navigate("C-04", "normal"));
    activate(page, "C-01-CAT-08", () => navigate("C-08-01", "available"));
    panel = livePanel(pageId, "黄金链入口", `<div class="stage1-grid two"><div><b>GS-01</b><span>发现 → 选品 → 独立自测</span></div><div><b>GS-02</b><span>99 元量房跨角色</span></div><div><b>GS-03</b><span>方案报价 → 阶段款</span></div><div><b>GS-04</b><span>派单履约 → 验收整改</span></div></div>`, data.seedId);
  }

  if (pageId === "C-02") {
    activate(page, "C-02-CTL-07", () => navigate("C-04", "normal"));
    panel = livePanel(pageId, "搜索结果已接入真实路由", `<div class="stage1-summary"><b>原木厨房 · 12 个结果</b><span>结果卡进入商品详情；筛选状态由 URL 与 store 共同恢复。</span></div>`, "SEARCH-STAGE1");
  }

  if (pageId === "C-04") {
    const qty = data.productChoice.quantity;
    const error = !(qty >= 1 && qty <= 9) ? "数量必须为 1–9" : "";
    panel = livePanel(pageId, "L型模块化厨房 · SKU-KT-L-NA-20", `<div class="stage1-grid two">${field("S1-C04-QTY", "购买数量", qty, "number", "min='1' max='9'")}<div><b>当前规格</b><span>${esc(data.productChoice.finish)} / ${esc(data.productChoice.countertop)}</span></div></div><div class="stage1-errors">${error ? `<p>${error}</p>` : ""}</div><div class="stage1-summary"><b>${data.favorites.includes(data.productChoice.skuId) ? "已收藏到商品" : "尚未收藏"}</b><span>${data.productChoice.skuId}</span></div>`, data.productChoice.skuId);
    activate(page, "C-04-CTL-02", () => {
      stage1Store.mutate("toggle-favorite", data.productChoice.skuId, (draft) => {
        const index = draft.favorites.indexOf(draft.productChoice.skuId);
        if (index >= 0) draft.favorites.splice(index, 1); else draft.favorites.push(draft.productChoice.skuId);
        return { entityId: draft.productChoice.skuId };
      }, { message: data.favorites.includes(data.productChoice.skuId) ? "已取消收藏" : "已收藏到商品" });
      rerender("favorite-saved");
    });
    activate(page, "C-04-CTL-03", () => openSurface(page, "sheet", "选择柜门颜色", `<div class="stage1-choice-list"><button>奶咖哑光 · 已选</button><button>原木浅橡</button><button>云雾白</button></div>`));
    activate(page, "C-04-CTL-06", () => openSurface(page, "drawer", "套装 BOM", `<p>地柜 4.2m、吊柜 3.6m、石英石台面 4.2m、五金包 1 套。</p><p>散件可独立购买；再次购买创建新的 SelectionItem。</p>`));
    activate(page, "C-04-CTL-09", () => {
      const latest = stage1Store.get();
      if (!(latest.productChoice.quantity >= 1 && latest.productChoice.quantity <= 9)) { stage1Store.setMessage("数量必须为 1–9", latest.productChoice.skuId); rerender("validation-error"); return; }
      const created = createSelectionItem();
      navigate("C-06", "selection-created", { entity: created.selectionId });
    });
  }

  if (pageId === "C-06") {
    panel = renderSelectionPanel();
    activate(page, "C-06-CTL-06", () => { const created = createSelectionItem({ copySku: true }); stage1Store.setMessage("同 SKU 新选品项已创建", `${created.selectionId} / ${created.taskId}`); rerender("same-sku-created"); });
    activate(page, "C-06-CTL-08", () => {
      const latest = stage1Store.get();
      const task = activeMeasurementTask(latest);
      if (!task) { stage1Store.setMessage("请先选择一个 SelectionItem", latest.purchaseSession.id); rerender("selection-required"); return; }
      navigate("C-07-03", "draft", { entity: task.id });
    });
  }

  if (pageId === "C-07-03" || pageId === "T-15-02") {
    const task = pageId === "C-07-03" ? activeMeasurementTask(data) : data.measurementTasks["MT-PLATFORM-0001"];
    const prefix = pageId === "C-07-03" ? "S1-C07" : "S1-T1502";
    panel = measurementEditor(pageId, task, prefix);
    const addRoomId = pageId === "C-07-03" ? "C-07-03-CTL-04" : "T-15-02-CTL-04";
    const addWallId = pageId === "C-07-03" ? "C-07-03-CTL-05" : "T-15-02-CTL-05";
    const openingId = pageId === "C-07-03" ? "C-07-03-CTL-07" : "T-15-02-CTL-08";
    activate(page, addRoomId, () => {
      const latest = stage1Store.get();
      const activeTask = pageId === "C-07-03" ? activeMeasurementTask(latest) : latest.measurementTasks["MT-PLATFORM-0001"];
      const name = latest.ui.draft[`${activeTask.id}:roomName`]?.trim();
      if (!name) { stage1Store.setMessage("请输入房间名称", activeTask.id); rerender("validation-error"); return; }
      const roomId = stage1Store.nextRoomId();
      stage1Store.mutate("add-room", activeTask.id, (draftState) => {
        const target = draftState.measurementTasks[activeTask.id];
        target.rooms.push({ id: roomId, name, walls: [] });
        draftState.ui.draft[`${activeTask.id}:roomName`] = "";
        return { entityId: roomId };
      }, { message: `${name} 已加入当前测量任务` });
      rerender("room-added");
    });
    activate(page, addWallId, () => {
      const latest = stage1Store.get();
      const activeTask = pageId === "C-07-03" ? activeMeasurementTask(latest) : latest.measurementTasks["MT-PLATFORM-0001"];
      const length = Number(latest.ui.draft[`${activeTask.id}:wallLength`]);
      const height = Number(latest.ui.draft[`${activeTask.id}:wallHeight`]);
      if (!(length > 0 && length <= 30)) { stage1Store.setMessage("长度必须大于 0 且不超过 30 米", activeTask.id); rerender("invalid-dimension"); return; }
      if (!(height > 0 && height <= 10)) { stage1Store.setMessage("高度必须大于 0 且不超过 10 米", activeTask.id); rerender("invalid-dimension"); return; }
      if (!activeTask.rooms.length) { stage1Store.setMessage("请先新增房间", activeTask.id); rerender("room-required"); return; }
      const wallId = stage1Store.nextWallId();
      stage1Store.mutate("add-wall", activeTask.id, (draftState) => {
        const target = draftState.measurementTasks[activeTask.id];
        target.rooms[target.rooms.length - 1].walls.push({ id: wallId, length, height, deduction: 0, openings: [] });
        return { entityId: wallId, detail: `${length}×${height}` };
      }, { message: `墙面 ${wallId} 已加入当前房间` });
      rerender("wall-added");
    });
    activate(page, openingId, () => {
      const latest = stage1Store.get();
      const activeTask = pageId === "C-07-03" ? activeMeasurementTask(latest) : latest.measurementTasks["MT-PLATFORM-0001"];
      const room = activeTask?.rooms.at(-1); const wall = room?.walls.at(-1);
      if (wall) stage1Store.mutate("add-opening-deduction", wall.id, (draftState) => { const target = draftState.measurementTasks[activeTask.id].rooms.find((r) => r.id === room.id).walls.find((w) => w.id === wall.id); target.deduction = 1.8; target.openings.push({ type: "门洞", area: 1.8 }); return { entityId: wall.id }; }, { message: "门洞扣减已加入墙面" });
      openSurface(page, "modal", "添加门窗/洞口扣减", `<div class="stage1-money"><b>门洞 1.80㎡</b><span>归属 ${wall?.id || "请先添加墙面"}；扣减不得超过墙面原始面积。</span></div>`);
    });
    bindInput(page, `${prefix}-ROOM-NAME`, (value) => stage1Store.setDraft(`${task.id}:roomName`, value));
    bindInput(page, `${prefix}-WALL-LENGTH`, (value, control) => { stage1Store.setDraft(`${task.id}:wallLength`, value); const bad = value !== "" && (!(Number(value) > 0) || Number(value) > 30); control.setAttribute("aria-invalid", bad ? "true" : "false"); const error = page.querySelector(".stage1-errors"); if (error) error.innerHTML = bad ? "<p>长度必须大于 0 且不超过 30 米</p>" : ""; });
    bindInput(page, `${prefix}-WALL-HEIGHT`, (value) => stage1Store.setDraft(`${task.id}:wallHeight`, value));
    if (pageId === "C-07-03") {
      activate(page, "C-07-03-CTL-08", () => { stage1Store.mutate("save-measurement-draft", task.id, (draftState) => ({ entityId: task.id, detail: `${draftState.measurementTasks[task.id].rooms.length} rooms` }), { idempotencyKey: `save:${task.id}:${stage1Store.get().revision}`, message: "草稿已持久化" }); rerender("draft-saved"); });
      activate(page, "C-07-03-CTL-09", () => navigate("C-07-04", "complete", { entity: task.id }));
    } else {
      activate(page, "T-15-02-CTL-12", () => { stage1Store.mutate("save-platform-report-draft", task.id, () => ({ entityId: task.id }), { message: "现场量房草稿已持久化" }); rerender("draft-saved"); });
      activate(page, "T-15-02-CTL-13", () => { stage1Store.mutate("confirm-platform-measurement-responsibility", task.id, (draftState) => { draftState.measurementTasks[task.id].responsibilityConfirmed = true; return { entityId: task.id }; }, { message: "平台量房责任已确认" }); rerender("responsibility-confirmed"); });
      activate(page, "T-15-02-CTL-14", () => {
        const latest = stage1Store.get(); const target = latest.measurementTasks["MT-PLATFORM-0001"];
        if (!target?.rooms.length || !target.responsibilityConfirmed) { stage1Store.setMessage("房间、墙面、证据和责任确认必须完整", target?.id || "MT-PLATFORM-0001"); rerender("validation-error"); return; }
        stage1Store.mutate("submit-platform-measurement-report", target.id, (draftState) => {
          const t = draftState.measurementTasks[target.id]; t.status = "reviewing";
          draftState.measurementReports["MR-PLATFORM-0001"] = { id: "MR-PLATFORM-0001", taskId: t.id, revisionNo: t.revisionNo, status: "reviewing", rooms: cloneSafe(t.rooms), evidence: cloneSafe(t.evidence), responsibility: "platform" };
          return { entityId: "MR-PLATFORM-0001" };
        }, { idempotencyKey: `report:${target.id}:r${target.revisionNo}`, duplicateMessage: "重复提交已拦截，沿用当前报告版本", message: "报告已提交平台审核", notify: [{ role: "admin", entityId: "MR-PLATFORM-0001", text: "量房报告待审核" }] });
        navigate("A-05-11", "reviewing", { entity: "MR-PLATFORM-0001" });
      });
    }
  }

  if (pageId === "C-07-04") {
    const task = activeMeasurementTask(data);
    panel = livePanel(pageId, `${task?.id} · 证据归属`, `<div class="stage1-evidence-list">${(task?.evidence || []).map((e) => `<div data-entity-id="${e.id}"><b>${e.name}</b><span>${e.objectId}</span></div>`).join("") || "<span>尚未上传必拍证据</span>"}</div>`, task?.id);
    activate(page, "C-07-04-CTL-04", () => { const evidenceId = stage1Store.nextEvidenceId(); stage1Store.mutate("simulate-photo-upload", task.id, (draftState) => { draftState.measurementTasks[task.id].evidence.push({ id: evidenceId, objectId: draftState.measurementTasks[task.id].rooms[0]?.walls[0]?.id || "WALL-0001", name: "WALL-0001 尺读照片", status: "uploaded" }); return { entityId: evidenceId }; }, { message: "墙面必拍照片已上传" }); rerender("evidence-added"); });
    activate(page, "C-07-04-CTL-08", () => navigate("C-07-05", "ready", { entity: task?.id }));
  }

  if (pageId === "C-07-05") {
    const task = activeMeasurementTask(data);
    panel = livePanel(pageId, `${task?.id} · 汇总与责任`, `<div class="stage1-grid two"><div><b>房间</b><span>${task?.rooms.length || 0}</span></div><div><b>墙面</b><span>${task?.rooms.reduce((sum, room) => sum + room.walls.length, 0) || 0}</span></div><div><b>证据</b><span>${task?.evidence.length || 0}</span></div><div><b>责任</b><span>${task?.responsibilityConfirmed ? "用户自测责任已确认" : "待确认"}</span></div></div>`, task?.id);
    activate(page, "C-07-05-CTL-06", () => { stage1Store.mutate("confirm-self-measurement-responsibility", task.id, (draftState) => { draftState.measurementTasks[task.id].responsibilityConfirmed = true; return { entityId: task.id }; }, { message: "用户自测责任已确认" }); rerender("responsibility-confirmed"); });
    activate(page, "C-07-05-CTL-07", () => {
      const latestTask = activeMeasurementTask(stage1Store.get());
      if (!latestTask?.rooms.length || !latestTask.evidence.length || !latestTask.responsibilityConfirmed) { stage1Store.setMessage("房间、墙面、必拍照片与责任确认尚未完成", latestTask?.id); rerender("blocked"); return; }
      const snapshotId = "MS-SELF-0001";
      stage1Store.mutate("create-measurement-snapshot", latestTask.id, (draftState) => { const t = draftState.measurementTasks[latestTask.id]; t.snapshotId = snapshotId; t.status = "snapshot-ready"; draftState.selectionItems.find((i) => i.id === t.selectionItemId).status = "measurement-complete"; draftState.solutions["PROP-0001"].selectionItemId = t.selectionItemId; draftState.solutions["PROP-0001"].snapshotId = snapshotId; return { entityId: snapshotId }; }, { idempotencyKey: `snapshot:${latestTask.id}:r${latestTask.revisionNo}`, duplicateMessage: "快照已存在，未重复生成", message: "用户自测责任已冻结", notify: [{ role: "customer", entityId: snapshotId, text: "测量快照已生成" }] });
      navigate("C-09-01", "snapshot-ready", { entity: snapshotId });
    });
  }

  if (pageId === "C-08-01") {
    const draft = data.ui.draft;
    const address = params().get("prefill") === "1" ? (draft["platform:address"] || "成都市锦江区锦东路88号") : (draft["platform:address"] || "");
    const slot = params().get("prefill") === "1" ? (draft["platform:slot"] || "2026-08-04 09:00-11:00") : (draft["platform:slot"] || "");
    panel = livePanel(pageId, "99 元平台量房预约", `${field("S1-C08-ADDRESS", "服务地址", address)}${select("S1-C08-SLOT", "预约时段", slot, [["", "请选择"], ["2026-08-04 09:00-11:00", "8月4日 09:00–11:00"], ["2026-08-04 14:00-16:00", "8月4日 14:00–16:00"]])}<div class="stage1-money"><b>应付 ¥99.00</b><span>最低消费 ¥5,000；抵扣有效期 90 天；适用品类与退款/失效按 RULE-MEASURE-99-V3。</span></div>`, "RULE-MEASURE-99-V3");
    bindInput(page, "S1-C08-ADDRESS", (value) => stage1Store.setDraft("platform:address", value));
    bindInput(page, "S1-C08-SLOT", (value) => stage1Store.setDraft("platform:slot", value));
    activate(page, "C-08-01-CTL-08", () => {
      const latest = stage1Store.get(); const finalAddress = params().get("prefill") === "1" ? (latest.ui.draft["platform:address"] || "成都市锦江区锦东路88号") : latest.ui.draft["platform:address"]; const finalSlot = params().get("prefill") === "1" ? (latest.ui.draft["platform:slot"] || "2026-08-04 09:00-11:00") : latest.ui.draft["platform:slot"];
      if (!finalAddress || !finalSlot) { stage1Store.setMessage("请选择服务地址和预约时段", "MO-DRAFT-99"); rerender("validation-error"); return; }
      stage1Store.mutate("create-platform-measurement-order", "MO-9901", (draftState) => {
        draftState.measurementTasks["MT-PLATFORM-0001"] = { id: "MT-PLATFORM-0001", selectionItemId: draftState.purchaseSession.activeSelectionItemId || "SI-PLATFORM-0001", method: "platform", status: "dispatch-pending", revisionNo: 1, rooms: [], evidence: [], responsibility: "platform", responsibilityConfirmed: true, snapshotId: null };
        seedPlatformRooms(draftState.measurementTasks["MT-PLATFORM-0001"]);
        draftState.measurementOrders["MO-9901"] = { id: "MO-9901", taskId: "MT-PLATFORM-0001", amountCents: 9900, paymentStatus: "paid", status: "dispatch-pending", address: finalAddress, slot: finalSlot, ruleVersion: "RULE-MEASURE-99-V3" };
        draftState.dispatchTasks["DT-MEASURE-0001"] = { id: "DT-MEASURE-0001", kind: "measurement", sourceId: "MO-9901", taskId: "MT-PLATFORM-0001", status: "candidate-ready", workerId: null };
        draftState.ui.activeDispatchTaskId = "DT-MEASURE-0001";
        return { entityId: "MT-PLATFORM-0001" };
      }, { idempotencyKey: "measurement-order:MO-9901", duplicateMessage: "量房预约已存在，未重复扣取 99 元", message: "99 元量房预约已创建并进入平台派单", notify: [{ role: "admin", entityId: "MO-9901", text: "量房单待派单" }, { role: "customer", entityId: "MO-9901", text: "99 元支付成功" }] });
      navigate("A-05-10", "dispatch-pending", { entity: "MO-9901" });
    });
  }

  if (pageId === "A-05-10") {
    const order = data.measurementOrders["MO-9901"];
    panel = livePanel(pageId, "量房服务单运营详情", `<div class="stage1-summary"><b>MO-9901 · ¥99.00 已支付</b><span>同一 MeasurementTask 贯穿用户、运营与师傅端</span></div><div class="stage1-object-chain"><span>${order?.id || "MO-9901"}</span><b>→</b><span>${order?.taskId || "MT-PLATFORM-0001"}</span><b>→</b><span>DT-MEASURE-0001</span></div><div class="stage1-grid two"><div><b>支付</b><span>¥99.00 已支付</span></div><div><b>状态</b><span>${order?.status || "待创建"}</span></div><div><b>地址</b><span>${esc(order?.address || "—")}</span></div><div><b>时段</b><span>${esc(order?.slot || "—")}</span></div></div>`, order?.id || "MO-9901");
    activate(page, "A-05-10-CTL-12", () => navigate("A-07-02", "candidate-ready", { entity: "DT-MEASURE-0001", kind: "measurement" }));
  }

  if (pageId === "A-07-01") {
    const dispatch = data.dispatchTasks[data.ui.activeDispatchTaskId] || data.dispatchTasks["DT-INSTALL-0001"];
    panel = livePanel(pageId, "平台派单任务池", `<div class="stage1-summary" data-entity-id="${dispatch?.id || "DISPATCH-QUEUE"}"><b>${dispatch?.id || "暂无任务"}</b><span>${dispatch?.kind || "—"} · ${dispatch?.status || "—"}</span></div>`, dispatch?.id || "DISPATCH-QUEUE");
    activate(page, "A-07-01-CTL-23", () => navigate("A-07-02", "candidate-ready", { entity: dispatch?.id, kind: dispatch?.kind || "installation" }));
  }

  if (pageId === "A-07-02") {
    const kind = params().get("kind") || data.dispatchTasks[data.ui.activeDispatchTaskId]?.kind || "measurement";
    const dispatchId = kind === "installation" ? "DT-INSTALL-0001" : "DT-MEASURE-0001";
    const dispatch = data.dispatchTasks[dispatchId];
    panel = livePanel(pageId, `${dispatchId} · 候选对照`, `<div class="stage1-summary"><b>候选已校验城市、1km、技能、档期和状态</b><span>平台定向派单，不是用户直聘或公开抢单</span></div><div class="stage1-grid three"><div><b>王师傅</b><span>0.6km · 4.9分</span><small>技能/档期/状态通过</small></div><div><b>李师傅</b><span>0.9km · 4.8分</span><small>容量 2/3</small></div><div><b>隐私</b><span>前台不展示手机号</span><small>后台查看需权限与审计</small></div></div>`, dispatchId);
    activate(page, "A-07-02-CTL-28", () => {
      if (!dispatch) { stage1Store.setMessage("派单任务不存在，请返回任务池", dispatchId); rerender("missing"); return; }
      stage1Store.mutate("assign-worker", dispatchId, (draftState) => { const d = draftState.dispatchTasks[dispatchId]; d.status = "assigned"; d.workerId = "WORKER-WANG-001"; if (kind === "measurement") { draftState.measurementOrders["MO-9901"].status = "assigned"; draftState.measurementTasks["MT-PLATFORM-0001"].status = "assigned"; } return { entityId: dispatchId }; }, { idempotencyKey: `assign:${dispatchId}`, duplicateMessage: "该派单已锁定，未重复通知师傅", message: "王师傅 · 量房任务已派发", notify: [{ role: "worker", entityId: dispatchId, text: "收到平台定向派单" }, { role: "customer", entityId: dispatchId, text: "平台已匹配师傅" }] });
      navigate(kind === "measurement" ? "T-15-01" : "T-03", kind === "measurement" ? "assigned" : "pending", { entity: dispatchId, kind });
    });
  }

  if (pageId === "T-15-01") {
    const task = data.measurementTasks["MT-PLATFORM-0001"];
    panel = livePanel(pageId, `${task?.id || "MT-PLATFORM-0001"} · 平台量房`, `<div class="stage1-grid two"><div><b>派单</b><span>DT-MEASURE-0001</span></div><div><b>任务状态</b><span>${task?.status || "—"}</span></div><div><b>责任</b><span>平台量房错误由平台负责</span></div><div><b>revision</b><span>${task?.revisionNo || 1}</span></div></div>`, task?.id || "MT-PLATFORM-0001");
    activate(page, "T-15-01-CTL-10", () => navigate("T-15-02", "draft", { entity: task?.id }));
  }

  if (pageId === "A-05-11") {
    const report = data.measurementReports["MR-PLATFORM-0001"];
    panel = livePanel(pageId, `${report?.id || "MR-PLATFORM-0001"} · revision ${report?.revisionNo || 1}`, `${report?.status === "reviewing" ? `<div class="stage1-summary"><b>${report.id} · 待平台审核</b><span>报告数据、证据与平台责任快照待复核</span></div>` : ""}<div class="stage1-grid two"><div><b>任务</b><span>${report?.taskId || "MT-PLATFORM-0001"}</span></div><div><b>状态</b><span>${report?.status || "待提交"}</span></div><div><b>房间</b><span>${report?.rooms?.length || 0}</span></div><div><b>责任</b><span>平台</span></div></div><div class="stage1-inline-actions">${button("S1-A0511-RETURN", "退回补充 revisionNo+1", "danger")}</div>`, report?.id || "MR-PLATFORM-0001");
    activate(page, "A-05-11-CTL-20", () => { stage1Store.mutate("approve-measurement-report", "MR-PLATFORM-0001", (draftState) => { const reportDraft = draftState.measurementReports["MR-PLATFORM-0001"]; reportDraft.status = "published"; draftState.measurementTasks[reportDraft.taskId].status = "report-published"; return { entityId: reportDraft.id }; }, { idempotencyKey: `approve:MR-PLATFORM-0001:r${report?.revisionNo}`, duplicateMessage: "报告版本已审核通过", message: "平台量房责任已冻结", notify: [{ role: "customer", entityId: "MR-PLATFORM-0001", text: "量房报告已发布" }] }); navigate("C-08-03", "published", { entity: "MR-PLATFORM-0001" }); });
  }

  if (pageId === "C-08-03") {
    const report = data.measurementReports["MR-PLATFORM-0001"];
    panel = livePanel(pageId, `${report?.id || "MR-PLATFORM-0001"} · 用户报告`, `<div class="stage1-grid two"><div><b>MeasurementTask</b><span>${report?.taskId || "MT-PLATFORM-0001"}</span></div><div><b>版本</b><span>revision ${report?.revisionNo || 1}</span></div><div><b>房间/墙面</b><span>${report?.rooms?.length || 0} / ${report?.rooms?.reduce((sum, r) => sum + r.walls.length, 0) || 0}</span></div><div><b>责任快照</b><span>平台量房责任已冻结</span></div></div>`, report?.id || "MR-PLATFORM-0001");
    activate(page, "C-08-03-CTL-11", () => navigate("C-09-01", "ready", { entity: "PROP-0001" }));
  }

  if (pageId === "C-09-01") {
    panel = orderPanel(pageId);
    activate(page, "C-09-01-CTL-09", () => { stage1Store.mutate("accept-solution-proposal", "PROP-0001", (draftState) => { draftState.solutions["PROP-0001"].status = "user-accepted"; draftState.solutions["PROP-0001"].acceptedAt = draftState.clock; return { entityId: "PROP-0001" }; }, { idempotencyKey: "proposal:PROP-0001:accept", duplicateMessage: "方案已确认，未重复提交", message: "PROP-0001 已由用户确认", notify: [{ role: "admin", entityId: "PROP-0001", text: "方案待商家履约确认" }] }); navigate("A-05-13", "merchant-pending", { entity: "PROP-0001" }); });
  }

  if (pageId === "A-05-13") {
    const quote = data.quotes["QV-0002"];
    panel = livePanel(pageId, "商家履约与报价确认", `<div class="stage1-grid two"><div><b>方案</b><span>PROP-0001 · ${data.solutions["PROP-0001"].status}</span></div><div><b>报价</b><span>${quote.id} · ${money(quote.totalCents)}</span></div><div><b>商家</b><span>2 家</span></div><div><b>状态</b><span>${quote.status}</span></div></div>`, quote.id);
    activate(page, "A-05-13-CTL-17", () => { stage1Store.mutate("merchant-confirm-quote", "QV-0002", (draftState) => { draftState.quotes["QV-0002"].status = "merchant-confirmed"; draftState.quotes["QV-0002"].confirmedAt = draftState.clock; return { entityId: "QV-0002" }; }, { idempotencyKey: "merchant-confirm:QV-0002", duplicateMessage: "商家确认已记录", message: "QV-0002 · 商家已确认", notify: [{ role: "customer", entityId: "QV-0002", text: "最终报价已确认" }] }); navigate("C-09-02", "merchant-confirmed", { entity: "QV-0002" }); });
  }

  if (pageId === "C-09-02") {
    panel = orderPanel(pageId);
    activate(page, "C-09-02-CTL-09", () => { if (data.quotes["QV-0002"].status !== "merchant-confirmed") { stage1Store.setMessage("商家尚未确认，不能进入正式订单", "QV-0002"); rerender("blocked"); return; } navigate("C-09-03", "ready", { entity: "QV-0002" }); });
  }

  if (pageId === "C-09-03") {
    panel = orderPanel(pageId);
    activate(page, "C-09-03-CTL-10", () => {
      const latest = stage1Store.get();
      if (latest.solutions["PROP-0001"].status !== "user-accepted" || latest.quotes["QV-0002"].status !== "merchant-confirmed") { stage1Store.setMessage("方案、尺寸、责任、报价或商家履约确认未完成", "ORDER-PRECHECK"); rerender("blocked"); return; }
      stage1Store.mutate("create-main-order", "MO-20260802-001", (draftState) => {
        draftState.mainOrders["MO-20260802-001"] = { id: "MO-20260802-001", status: "deposit-due", quoteId: "QV-0002", totalCents: 6380000, merchantSubOrders: [{ id: "MSO-CD-001", merchantId: "MER-CD-001", amountCents: 4180000 }, { id: "MSO-CD-002", merchantId: "MER-CD-009", amountCents: 2200000 }] };
        draftState.stagePayments["PAY-30-0001"] = { id: "PAY-30-0001", ratio: 30, amountCents: 1914000, trigger: "正式主订单生成", deadline: "24小时内", overdueAction: "关闭订单并释放履约资源", status: "due" };
        draftState.stagePayments["PAY-50-0001"] = { id: "PAY-50-0001", ratio: 50, amountCents: 3190000, trigger: "备货/定制完成且平台审核可发货", deadline: "72小时内", overdueAction: "暂停发货", status: "not-triggered" };
        draftState.stagePayments["PAY-20-0001"] = { id: "PAY-20-0001", ratio: 20, amountCents: 1276000, trigger: "安装完成提交验收", deadline: "用户验收时", overdueAction: "进入30天自动确认流程；争议暂停", status: "not-triggered" };
        return { entityId: "MO-20260802-001" };
      }, { idempotencyKey: "main-order:PROP-0001:QV-0002", duplicateMessage: "正式主订单已存在，未重复生成", message: "正式主订单与 30/50/20 阶段款已生成", notify: [{ role: "customer", entityId: "PAY-30-0001", text: "首阶段款待支付" }, { role: "admin", entityId: "MO-20260802-001", text: "正式订单已生成" }] });
      navigate("C-10-01", "deposit-due", { entity: "PAY-30-0001" });
    });
  }

  if (pageId === "C-10-01") {
    panel = orderPanel(pageId);
    activate(page, "C-10-01-CTL-09", () => openSurface(page, "modal", "微信支付确认", `<div class="stage1-money"><b>应付 ¥19,140.00</b><span>PAY-30-0001 · 微信支付模拟，不调用真实渠道。关闭确认框后，可在运行模拟区选择成功、失败或未知结果。</span></div>`));
  }

  if (pageId === "C-10-02") {
    const stage = data.stagePayments["PAY-30-0001"];
    panel = livePanel(pageId, `${stage?.id || "PAY-30-0001"} · 支付结果`, `<div class="stage1-money"><b>${stage?.status === "paid" ? "首款已支付" : stage?.status === "failed" ? "支付失败 · 资金未扣除" : stage?.status === "unknown" ? "结果处理中/未知" : "等待支付"}</b><span>${money(stage?.amountCents || 1914000)} · 状态 ${stage?.status || "due"}</span></div>${stage?.status === "paid" ? `<div class="stage1-summary"><b>PAY-30-0001 · ¥19,140.00</b><span>订单、通知与审计均已更新</span></div>` : ""}`, stage?.id || "PAY-30-0001");
    activate(page, "C-10-02-CTL-05", () => { if (stage?.status === "paid") { stage1Store.setMessage("该阶段款已支付，禁止重复扣款", stage.id); rerender("duplicate-blocked"); } else { stage1Store.setMessage("重试不会生成重复支付单", stage?.id || "PAY-30-0001"); navigate("C-10-01", "deposit-due", { entity: stage?.id }); } });
    activate(page, "C-10-02-CTL-06", () => { if (stage?.status !== "unknown") return; stage1Store.mutate("query-payment-result", stage.id, (draftState) => { draftState.stagePayments[stage.id].status = "paid"; return { entityId: stage.id }; }, { idempotencyKey: `payment-query:${stage.id}`, message: "渠道查询确认支付成功" }); rerender("success"); });
    activate(page, "C-10-02-CTL-07", () => navigate("C-16-02", "deposit-paid", { entity: "MO-20260802-001" }));
  }

  if (pageId === "C-16-02") {
    panel = orderPanel(pageId);
    activate(page, "C-16-02-CTL-14", () => navigate("C-16-04", data.workOrders["WO-0001"]?.status || "gate-pending", { entity: "WO-0001" }));
  }

  if (pageId === "C-11-01") {
    panel = livePanel(pageId, "1km 内 6 位师傅", `<div class="stage1-grid three"><div><b>王师傅</b><span>0.6km · 4.9分</span></div><div><b>李师傅</b><span>0.9km · 4.8分</span></div><div><b>隐私边界</b><span>只展示名称、评分与模糊距离；不展示手机号</span></div></div><div class="stage1-rule"><b>平台派单</b><span>用户只能提交需求，由平台按城市、半径、技能、档期和状态匹配，不能直接雇佣。</span></div>`, "NEARBY-WORKERS-1KM");
    activate(page, "C-11-01-CTL-10", () => navigate("C-11-02", "normal"));
  }

  if (pageId === "C-11-02") {
    const draft = data.ui.draft; const prefill = params().get("prefill") === "1";
    const address = prefill ? (draft["demand:address"] || "成都市锦江区锦东路88号") : (draft["demand:address"] || "");
    const description = draft["demand:description"] || ""; const time = prefill ? (draft["demand:time"] || "2026-08-06 14:00") : (draft["demand:time"] || "");
    panel = livePanel(pageId, "提交找工需求", `<div class="stage1-summary"><b>平台派单，不支持直接雇佣</b><span>用户提交服务需求后由平台匹配合格师傅</span></div>${field("S1-C1102-ADDRESS", "服务地址", address)}${field("S1-C1102-DESCRIPTION", "问题描述", description)}${field("S1-C1102-TIME", "期望时间", time)}<div class="stage1-rule danger"><b>统一定价</b><span>平台预估安装费 ¥1,280.00；师傅不得线下加价或额外收费。</span></div>`, "SERVICE-REQUEST-DRAFT");
    bindInput(page, "S1-C1102-ADDRESS", (value) => stage1Store.setDraft("demand:address", value));
    bindInput(page, "S1-C1102-DESCRIPTION", (value) => stage1Store.setDraft("demand:description", value));
    bindInput(page, "S1-C1102-TIME", (value) => stage1Store.setDraft("demand:time", value));
    activate(page, "C-11-02-CTL-12", () => {
      const latest = stage1Store.get(); const addr = prefill ? (latest.ui.draft["demand:address"] || "成都市锦江区锦东路88号") : latest.ui.draft["demand:address"]; const desc = latest.ui.draft["demand:description"]; const wanted = prefill ? (latest.ui.draft["demand:time"] || "2026-08-06 14:00") : latest.ui.draft["demand:time"];
      if (!addr || !desc || !wanted) { stage1Store.setMessage("请填写地址、问题描述和期望时间", "SERVICE-REQUEST-DRAFT"); rerender("validation-error"); return; }
      stage1Store.mutate("create-installation-demand", "ID-0001", (draftState) => { draftState.serviceRequests["SR-0001"] = { id: "SR-0001", address: addr, description: desc, expectedTime: wanted, status: "submitted" }; draftState.installationDemands["ID-0001"] = { id: "ID-0001", serviceRequestId: "SR-0001", status: "dispatch-pending", platformPriceCents: 128000, priceVersion: "INSTALL-PRICE-V4" }; draftState.dispatchTasks["DT-INSTALL-0001"] = { id: "DT-INSTALL-0001", kind: "installation", sourceId: "ID-0001", status: "candidate-ready", workerId: null }; draftState.ui.activeDispatchTaskId = "DT-INSTALL-0001"; return { entityId: "SR-0001" }; }, { idempotencyKey: "service-request:SR-0001", duplicateMessage: "需求已提交，未重复创建派单任务", message: "ID-0001 / DT-INSTALL-0001 已进入平台派单", notify: [{ role: "admin", entityId: "DT-INSTALL-0001", text: "安装需求待派单" }, { role: "customer", entityId: "SR-0001", text: "需求已提交" }] });
      navigate("A-07-01", "demand-created", { entity: "DT-INSTALL-0001" });
    });
  }

  if (pageId === "T-03") {
    panel = workOrderPanel(pageId);
    activate(page, "T-03-CTL-10", () => { stage1Store.mutate("accept-dispatch", "DT-INSTALL-0001", (draftState) => { const dispatch = draftState.dispatchTasks["DT-INSTALL-0001"]; dispatch.status = "accepted"; draftState.workOrders["WO-0001"] = { id: "WO-0001", demandId: "ID-0001", dispatchTaskId: dispatch.id, workerId: "WORKER-WANG-001", status: "accepted", platformPriceCents: 128000, appointment: null, logs: [], evidence: [], remediation: false }; return { entityId: "WO-0001" }; }, { idempotencyKey: "dispatch-decision:DT-INSTALL-0001", duplicateMessage: "接单决定已记录，未重复创建工单", message: "WO-0001 · 已接单", notify: [{ role: "customer", entityId: "WO-0001", text: "师傅已接单" }, { role: "admin", entityId: "WO-0001", text: "派单已接受" }] }); navigate("T-05", "accepted", { entity: "WO-0001" }); });
  }

  if (pageId === "T-05") {
    panel = workOrderPanel(pageId);
    activate(page, "T-05-CTL-17", () => {
      const work = stage1Store.get().workOrders["WO-0001"];
      if (stateId === "remediation" || work?.remediation) { stage1Store.mutate("complete-remediation", "RR-0001", (draftState) => { draftState.remediationRounds["RR-0001"].status = "evidence-submitted"; draftState.workOrders["WO-0001"].status = "reacceptance"; draftState.acceptances["ACCEPT-0001"].status = "reacceptance"; return { entityId: "RR-0001" }; }, { idempotencyKey: "remediation:RR-0001:submit", duplicateMessage: "整改证据已提交", message: "整改证据已提交，等待再次验收", notify: [{ role: "customer", entityId: "RR-0001", text: "整改完成，请再次验收" }] }); navigate("C-18", "reacceptance", { entity: "ACCEPT-0001" }); return; }
      stage1Store.mutate("confirm-appointment", "WO-0001", (draftState) => { const target = draftState.workOrders["WO-0001"]; target.appointment = "2026-08-06 14:00"; target.status = "arrival-ready"; return { entityId: target.id }; }, { idempotencyKey: "appointment:WO-0001", message: "预约时间已确认", notify: [{ role: "customer", entityId: "WO-0001", text: "安装预约已确认" }] }); navigate("T-06", "arrival-ready", { entity: "WO-0001" });
    });
  }

  if (pageId === "T-06") {
    panel = workOrderPanel(pageId);
    activate(page, "T-06-CTL-03", () => { stage1Store.mutate("arrival-checkin", "WO-0001", (draftState) => { draftState.workOrders["WO-0001"].status = "arrived"; draftState.workOrders["WO-0001"].evidence.push({ id: "ARRIVAL-0001", type: "approximate-location", privacy: "not-public" }); return { entityId: "WO-0001" }; }, { idempotencyKey: "checkin:WO-0001", duplicateMessage: "到场记录已存在", message: "已到场 · 模糊定位核验通过" }); rerender("arrived"); });
    activate(page, "T-06-CTL-10", () => { stage1Store.mutate("start-work", "WO-0001", (draftState) => { const target = draftState.workOrders["WO-0001"]; target.status = "in-progress"; if (!target.logs.length) target.logs.push({ id: "LOG-0001", text: "施工日志 #1 已写入" }); return { entityId: target.id }; }, { idempotencyKey: "start:WO-0001", duplicateMessage: "工单已开工，未重复写入日志", message: "施工日志 #1 已写入" }); rerender("in-progress"); });
    activate(page, "T-06-CTL-14", () => navigate("T-07", "pending-user", { entity: "WO-0001" }));
  }

  if (pageId === "T-07") {
    panel = workOrderPanel(pageId);
    activate(page, "T-07-CTL-08", () => { stage1Store.mutate("create-additional-work-request", "AR-0001", (draftState) => { draftState.additionalRequests["AR-0001"] = { id: "AR-0001", workOrderId: "WO-0001", necessary: true, item: "墙体加固连接件", amountCents: 32000, priceVersion: "INSTALL-PRICE-V4", status: "pending-user" }; draftState.workOrders["WO-0001"].status = "additional-pending"; return { entityId: "AR-0001" }; }, { idempotencyKey: "additional:WO-0001:wall-anchor", duplicateMessage: "增项申请已存在", message: "必要增项已提交用户确认", notify: [{ role: "customer", entityId: "AR-0001", text: "必要增项待确认" }, { role: "admin", entityId: "AR-0001", text: "增项进入审计" }] }); navigate("C-16-04", "additional-pending", { entity: "AR-0001" }); });
  }

  if (pageId === "C-16-04") {
    panel = workOrderPanel(pageId);
    if (data.additionalRequests["AR-0001"]) {
      const actions = element("div", "stage1-inline-actions", `${button("S1-C1604-REJECT-ADDITIONAL", "拒绝必要增项", "danger")}${button("S1-C1604-ACCEPT-ADDITIONAL", "同意并在平台内确认", "primary")}`);
      panel.querySelector(".stage1-live-body")?.append(actions);
    }
    activate(page, "C-16-04-CTL-11", () => navigate("C-18", "pending", { entity: "ACCEPT-0001" }));
  }

  if (pageId === "T-08") {
    panel = workOrderPanel(pageId);
    activate(page, "T-08-CTL-11", () => { stage1Store.mutate("submit-completion", "WO-0001", (draftState) => { const work = draftState.workOrders["WO-0001"]; work.status = "completion-pending"; work.evidence.push({ id: "COMPLETE-EVID-0001", type: "after-photo" }); draftState.acceptances["ACCEPT-0001"] = { id: "ACCEPT-0001", workOrderId: work.id, status: "pending", protectionDays: 30, elapsedDays: 0, blocked: false }; return { entityId: "ACCEPT-0001" }; }, { idempotencyKey: "completion:WO-0001", duplicateMessage: "完工提交已存在，未重复创建验收任务", message: "完工证据已提交，待用户验收", notify: [{ role: "customer", entityId: "ACCEPT-0001", text: "安装已完工，请验收" }, { role: "admin", entityId: "ACCEPT-0001", text: "验收任务已创建" }] }); navigate("C-18", "pending", { entity: "ACCEPT-0001" }); });
  }

  if (pageId === "C-18") {
    panel = workOrderPanel(pageId);
    if (data.acceptances["ACCEPT-0001"]?.status === "accepted-protection") panel.querySelector(".stage1-live-body")?.insertAdjacentHTML("beforeend", `<div class="stage1-inline-actions">${button("S1-C18-ADVANCE-30D", "推进模拟时间 30 天", "primary")}</div>`);
    activate(page, "C-18-CTL-09", () => { stage1Store.mutate("request-remediation", "ACCEPT-0001", (draftState) => { draftState.acceptances["ACCEPT-0001"].status = "remediation"; draftState.acceptances["ACCEPT-0001"].blocked = true; draftState.remediationRounds["RR-0001"] = { id: "RR-0001", workOrderId: "WO-0001", round: 1, status: "assigned" }; draftState.workOrders["WO-0001"].status = "remediation"; draftState.workOrders["WO-0001"].remediation = true; return { entityId: "RR-0001" }; }, { idempotencyKey: "remediation:ACCEPT-0001:round1", duplicateMessage: "整改轮次已存在", message: "RR-0001 · 第 1 次整改", notify: [{ role: "worker", entityId: "RR-0001", text: "收到整改任务" }, { role: "admin", entityId: "RR-0001", text: "整改阻断自动确认" }] }); navigate("T-05", "remediation", { entity: "RR-0001" }); });
    activate(page, "C-18-CTL-08", () => { stage1Store.mutate("accept-installation", "ACCEPT-0001", (draftState) => { const acceptance = draftState.acceptances["ACCEPT-0001"]; acceptance.status = "accepted-protection"; acceptance.blocked = false; acceptance.acceptedAt = draftState.clock; draftState.workOrders["WO-0001"].status = "accepted-protection"; return { entityId: acceptance.id }; }, { idempotencyKey: "acceptance:ACCEPT-0001", duplicateMessage: "验收结果已记录", message: "验收通过 · 30 天保护期进行中", notify: [{ role: "worker", entityId: "ACCEPT-0001", text: "用户已验收" }, { role: "admin", entityId: "ACCEPT-0001", text: "进入30天保护期" }] }); rerender("accepted-protection"); });
  }

  if (panel) mountTarget(page).append(panel);

  // Panels are composed before they are mounted. Flush deferred bindings only
  // after their real controls exist so validation and mutations are observable.
  const pendingInputs = page.__stage1PendingInputs || [];
  page.__stage1PendingInputs = [];
  pendingInputs.forEach(([id, handler]) => bindInput(page, id, handler));
  const pendingActivations = page.__stage1PendingActivations || [];
  page.__stage1PendingActivations = [];
  pendingActivations.forEach(([id, handler]) => activate(page, id, handler));

  // Controls inserted inside the Stage 1 panel are bound after mounting.
  if (pageId === "C-06") {
    stage1Store.get().selectionItems.forEach((item) => activate(page, `S1-C06-SELECT-${item.id}`, () => { stage1Store.mutate("select-selection-item", item.id, (draftState) => { draftState.purchaseSession.activeSelectionItemId = item.id; return { entityId: draftState.measurementTasks[item.measurementTaskId].id }; }, { message: `当前任务 ${item.measurementTaskId}` }); rerender("item-selected"); }));
  }
  if (pageId === "C-04") bindInput(page, "S1-C04-QTY", (value, control) => { const number = Number(value); stage1Store.mutate("edit-product-quantity", data.productChoice.skuId, (draftState) => { draftState.productChoice.quantity = Number.isFinite(number) ? number : 0; return { entityId: draftState.productChoice.skuId }; }, { message: number >= 1 && number <= 9 ? "购买数量已更新" : "数量必须为 1–9" }); const error = page.querySelector(".stage1-errors"); if (error) error.innerHTML = number >= 1 && number <= 9 ? "<p class='stage1-success'>购买数量已更新</p>" : "<p>数量必须为 1–9</p>"; control.setAttribute("aria-invalid", number >= 1 && number <= 9 ? "false" : "true"); });
  if (pageId === "A-05-11") activate(page, "S1-A0511-RETURN", () => { const report = stage1Store.get().measurementReports["MR-PLATFORM-0001"]; stage1Store.mutate("return-measurement-report", report.id, (draftState) => { const target = draftState.measurementReports[report.id]; target.status = "returned"; target.revisionNo += 1; const task = draftState.measurementTasks[target.taskId]; task.status = "returned"; task.revisionNo = target.revisionNo; return { entityId: target.taskId }; }, { idempotencyKey: `return:${report.id}:r${report.revisionNo}`, duplicateMessage: "该报告已退回，未重复增加版本", message: "同一 MeasurementTask 修订 revision 2", notify: [{ role: "worker", entityId: report.taskId, text: "报告退回补充" }] }); navigate("T-15-02", "returned", { entity: report.taskId }); });
  if (pageId === "C-10-01") {
    const resolvePayment = (outcome) => {
      const stage = stage1Store.get().stagePayments["PAY-30-0001"];
      if (!stage) return;
      if (stage.status === "paid") { stage1Store.setMessage("该阶段款已支付，禁止重复扣款", stage.id); navigate("C-10-02", "duplicate-blocked", { entity: stage.id }); return; }
      stage1Store.mutate(`simulate-payment-${outcome}`, stage.id, (draftState) => { const target = draftState.stagePayments[stage.id]; target.status = outcome === "success" ? "paid" : outcome === "fail" ? "failed" : "unknown"; draftState.paymentAttempts["WX-ATTEMPT-0001"] = { id: "WX-ATTEMPT-0001", stagePaymentId: stage.id, result: target.status, amountCents: target.amountCents }; if (outcome === "success") draftState.mainOrders["MO-20260802-001"].status = "deposit-paid"; return { entityId: stage.id }; }, { idempotencyKey: outcome === "success" ? `pay:${stage.id}:success` : null, duplicateMessage: "支付结果已存在，未重复扣款", message: outcome === "success" ? "首款已支付" : outcome === "fail" ? "支付失败 · 资金未扣除" : "支付结果未知，需查询", notify: [{ role: "admin", entityId: stage.id, text: `微信支付结果：${outcome}` }, { role: "customer", entityId: stage.id, text: `阶段款状态：${outcome}` }] });
      navigate("C-10-02", outcome === "success" ? "success" : outcome === "fail" ? "failed" : "unknown", { entity: stage.id });
    };
    activate(page, "S1-PAY-SUCCESS", () => resolvePayment("success"));
    activate(page, "S1-PAY-FAIL", () => resolvePayment("fail"));
    activate(page, "S1-PAY-UNKNOWN", () => resolvePayment("unknown"));
    // Keep result controls reachable without first opening the modal for deterministic runtime contracts.
    panel.querySelector(".stage1-live-body")?.insertAdjacentHTML("beforeend", `<div class="stage1-inline-actions stage1-simulator">${button("S1-PAY-SUCCESS", "模拟成功", "primary")}${button("S1-PAY-FAIL", "模拟失败")}${button("S1-PAY-UNKNOWN", "模拟未知")}</div>`);
    activate(page, "S1-PAY-SUCCESS", () => resolvePayment("success"));
    activate(page, "S1-PAY-FAIL", () => resolvePayment("fail"));
    activate(page, "S1-PAY-UNKNOWN", () => resolvePayment("unknown"));
  }
  if (pageId === "C-16-04") {
    activate(page, "S1-C1604-REJECT-ADDITIONAL", () => { stage1Store.mutate("reject-necessary-additional", "AR-0001", (draftState) => { draftState.additionalRequests["AR-0001"].status = "rejected-paused-review"; draftState.workOrders["WO-0001"].status = "paused-review"; return { entityId: "AR-0001" }; }, { idempotencyKey: "additional:AR-0001:reject", duplicateMessage: "拒绝结果已记录", message: "必要增项被拒绝，施工已暂停并升级平台复核", notify: [{ role: "admin", entityId: "AR-0001", text: "必要增项拒绝待复核" }, { role: "worker", entityId: "AR-0001", text: "施工暂停" }] }); rerender("paused-review"); });
    activate(page, "S1-C1604-ACCEPT-ADDITIONAL", () => { stage1Store.mutate("accept-additional-platform-payment", "AR-0001", (draftState) => { draftState.additionalRequests["AR-0001"].status = "accepted-paid"; draftState.workOrders["WO-0001"].status = "completion-ready"; return { entityId: "AR-0001" }; }, { idempotencyKey: "additional:AR-0001:accept", duplicateMessage: "增项已确认，未重复计费", message: "增项已确认，平台内计费 ¥320.00", notify: [{ role: "worker", entityId: "AR-0001", text: "增项已确认可继续" }, { role: "admin", entityId: "AR-0001", text: "增项平台内计费" }] }); navigate("T-08", "completion-ready", { entity: "WO-0001" }); });
  }
  if (pageId === "C-18") activate(page, "S1-C18-ADVANCE-30D", () => { const acceptance = stage1Store.get().acceptances["ACCEPT-0001"]; if (!acceptance || acceptance.blocked || acceptance.status !== "accepted-protection") { stage1Store.setMessage("存在整改/争议或尚未验收，自动确认被阻断", acceptance?.id || "ACCEPT-0001"); rerender("auto-blocked"); return; } stage1Store.advanceDays(30); stage1Store.mutate("auto-complete-after-protection", "WO-0001", (draftState) => { draftState.acceptances["ACCEPT-0001"].status = "auto-completed"; draftState.acceptances["ACCEPT-0001"].elapsedDays = 30; draftState.workOrders["WO-0001"].status = "completed"; return { entityId: "WO-0001" }; }, { idempotencyKey: "auto-complete:WO-0001:30d", duplicateMessage: "工单已完成", message: "保护期已结束，订单自动确认完工", notify: [{ role: "worker", entityId: "WO-0001", text: "工单已完成并可进入结算" }, { role: "admin", entityId: "WO-0001", text: "30天保护期完成" }] }); rerender("auto-completed"); });

  return page;
}

function cloneSafe(value) { return JSON.parse(JSON.stringify(value)); }
