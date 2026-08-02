const image = {
  living: "./assets/images/case-living-room.png",
  bathroom: "./assets/images/case-bathroom.png",
  kitchen: "./assets/images/product-kitchen.png"
};

function el(tag, className = "", text = null) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== null) node.textContent = text;
  return node;
}

function append(parent, ...children) {
  parent.append(...children.filter(Boolean));
  return parent;
}

function button(label, id, className = "ui2-button") {
  const node = el("button", className, label);
  node.type = "button";
  node.dataset.controlId = id;
  node.dataset.interactionStatus = "interaction-pending";
  node.setAttribute("aria-disabled", "true");
  return node;
}

function statusBar() {
  const bar = el("div", "phone-status");
  append(bar, el("span", "", "09:41"), el("span", "status-icons", "▮▮ ᯤ ▰"));
  return bar;
}

function header(title, subtitle, backId) {
  const node = el("header", "mini-header");
  append(node, button("‹", backId, "icon-button"));
  const copy = el("div", "header-title");
  append(copy, el("strong", "", title), el("span", "", subtitle));
  append(node, copy, el("span", "ui2-header-mark", "爱家装"));
  return node;
}

function note(text, tone = "") {
  const node = el("div", `ui2-note${tone ? ` is-${tone}` : ""}`);
  node.innerHTML = `<span class="ui2-note-icon">${tone === "danger" ? "!" : tone === "success" ? "✓" : "i"}</span><span>${text}</span>`;
  return node;
}

function tag(text, tone = "") {
  return el("span", `ui2-tag${tone ? ` is-${tone}` : ""}`, text);
}

function section(title, subtitle = "") {
  const node = el("section", "ui2-section");
  const head = el("div", "ui2-section-head");
  append(head, el("h2", "", title), subtitle ? el("span", "", subtitle) : null);
  node.append(head);
  return node;
}

function taskContext(pageId, controlId, options = {}) {
  const {
    product = "玄关通顶收纳系统",
    sku = "奶咖木纹 · 2.4m",
    task = "MT-HALL-002",
    state = "待选择测量方式",
    imageSrc = image.living
  } = options;
  const wrap = el("section", "ui2-context");
  wrap.dataset.entityId = task;
  const photo = document.createElement("img");
  photo.src = imageSrc;
  photo.alt = product;
  const copy = el("div", "ui2-context-copy");
  append(copy, el("span", "", "当前商品 · 独立测量任务"), el("strong", "", product), el("small", "", `${sku} ｜ taskId ${task}`));
  const action = button("切换", controlId, "ui2-link");
  const status = tag(state, state.includes("完成") ? "success" : "clay");
  append(wrap, photo, copy, status, action);
  wrap.dataset.pageContext = pageId;
  return wrap;
}

function responsibility(method = "self") {
  const node = el("section", "ui2-responsibility");
  append(node, el("strong", "", "责任边界清晰可追溯"));
  const grid = el("div", "ui2-responsibility-grid");
  [
    ["自测尺寸", method === "self" ? "用户负责" : "未选择", method === "self" ? "warn" : ""],
    ["平台量房", method === "platform" ? "平台负责" : "¥99/次", method === "platform" ? "success" : ""],
    ["商品质量", "平台负责", "success"],
    ["安装质量", "工人负责", "ink"]
  ].forEach(([name, value, tone]) => {
    const item = el("div", `ui2-responsibility-item${tone ? ` is-${tone}` : ""}`);
    append(item, el("span", "", name), el("b", "", value));
    grid.append(item);
  });
  node.append(grid);
  return node;
}

function bottom(primaryLabel, primaryId, secondaryLabel = "", secondaryId = "") {
  const bar = el("div", `ui2-bottom${secondaryLabel ? "" : " is-single"}`);
  if (secondaryLabel) bar.append(button(secondaryLabel, secondaryId, "ui2-secondary"));
  bar.append(button(primaryLabel, primaryId, "ui2-primary"));
  return bar;
}

function root(pageId, scenarioId, title, subtitle, backId, entityId) {
  const page = el("main", "ui2-page");
  page.dataset.pageId = pageId;
  page.dataset.stateId = scenarioId;
  page.dataset.entityId = entityId;
  append(page, statusBar(), header(title, subtitle, backId));
  const scroll = el("div", "ui2-scroll");
  page.append(scroll);
  return { page, scroll };
}

function productRow({ controlId, title, merchant, price, sku, task, status, imageSrc, danger = false, action = "" }) {
  const card = el("article", `ui2-product-row${danger ? " is-danger" : ""}`);
  card.dataset.interactionStatus = "interaction-pending";
  card.dataset.entityId = task;
  const img = document.createElement("img");
  img.src = imageSrc;
  img.alt = title;
  const copy = el("div", "ui2-product-copy");
  append(copy, el("span", "ui2-eyebrow", merchant), el("h3", "", title), el("p", "", sku), el("small", "", `taskId ${task}`));
  const meta = el("div", "ui2-product-meta");
  append(meta, el("strong", "", price), tag(status, danger ? "danger" : status.includes("完成") ? "success" : "clay"));
  if (action) meta.append(button(action, controlId, "ui2-mini-button"));
  append(card, img, copy, meta);
  return card;
}

function cartPage(scenarioId) {
  const { page, scroll } = root("C-06", scenarioId, "选品清单", "3 件商品 · 2 个商家", "C-06-CTL-01", "PS-240731-08");
  const session = el("section", "ui2-session");
  session.dataset.controlId = "C-06-CTL-02";
  append(session, el("div", "", ""), el("span", "", "购买会话"), el("strong", "", "PS-240731-08"), tag("成都 · 本周编辑", "clay"));
  scroll.append(session);

  const merchantA = section("成都整家严选", "平台认证 · 统一安装价");
  merchantA.dataset.controlId = "C-06-CTL-03";
  append(
    merchantA,
    productRow({
      controlId: "C-06-CTL-04",
      title: "L型模块化厨房套装",
      merchant: "局改 · 商品 A",
      price: "¥68,600",
      sku: "奶咖哑光 · 20mm石英石",
      task: "MT-KIT-001",
      status: "测量已完成",
      imageSrc: image.kitchen,
      action: "查看快照"
    }),
    productRow({
      controlId: "C-06-CTL-05",
      title: "玄关通顶收纳系统",
      merchant: "散件定制 · 商品 B",
      price: "¥12,980",
      sku: scenarioId === "inventory-changed" ? "原规格已停产 · 待换色" : "奶咖木纹 · 宽 2.4m",
      task: "MT-HALL-002",
      status: scenarioId === "inventory-changed" ? "规格变化" : "待测量",
      imageSrc: image.living,
      danger: scenarioId === "inventory-changed",
      action: scenarioId === "inventory-changed" ? "处理变化" : "去测量"
    })
  );
  scroll.append(merchantA);

  const merchantB = section("森居材料馆", "标准散件 · 成都仓");
  merchantB.append(productRow({
    controlId: scenarioId === "inventory-changed" ? "C-06-CTL-07" : "C-06-CTL-06",
    title: "橡木纹快装墙板",
    merchant: "散件 · 同 SKU 可再次购买",
    price: scenarioId === "inventory-changed" ? "暂时缺货" : "¥268/㎡",
    sku: scenarioId === "inventory-changed" ? "库存 0 · 预计 8 月 12 日补货" : "600×2400mm · 库存 186片",
    task: "MT-WALL-004",
    status: scenarioId === "inventory-changed" ? "库存变化" : "新任务",
    imageSrc: image.living,
    danger: scenarioId === "inventory-changed",
    action: scenarioId === "inventory-changed" ? "订阅/替换" : "再买一套"
  }));
  scroll.append(merchantB);
  if (scenarioId === "inventory-changed") {
    scroll.append(note("<b>2 个选品项需要处理</b><br>商品 A 的已完成任务不受影响；其他可用商品仍可继续。", "danger"));
  } else {
    scroll.append(note("同一 SKU 再买一套时会创建新的 SelectionItem 与 MeasurementTask，不复用旧尺寸。"));
  }
  const summary = el("section", "ui2-money-summary");
  append(summary, el("span", "", "商品预估"), el("strong", "", "¥82,116"), el("small", "", "安装费按平台统一价；最终以测量方案为准"));
  scroll.append(summary);
  scroll.append(note("<b>按 SelectionItem 独立放行</b><br>本次只提交已勾选且测量条件满足的商品；同一 PurchaseSession 中其他未完成商品继续保留，不会锁死当前商品。"));
  page.append(bottom(scenarioId === "inventory-changed" ? "处理当前选品变化" : "提交 1 个已满足条件的选品项", "C-06-CTL-08"));
  return page;
}

function methodPage(scenarioId) {
  const isRepeat = scenarioId === "same-sku-repeat";
  const isPlatform = scenarioId === "platform-preferred";
  const task = isRepeat ? "MT-KIT-003" : "MT-HALL-002";
  const { page, scroll } = root("C-07-01", scenarioId, "选择测量方式", "仅影响当前商品", "C-07-01-CTL-01", task);
  scroll.append(taskContext("C-07-01", "C-07-01-CTL-02", {
    product: isRepeat ? "L型模块化厨房套装 · 第2套" : "玄关通顶收纳系统",
    sku: isRepeat ? "同 SKU · 新 SelectionItem SEL-KIT-003" : "奶咖木纹 · 2.4m",
    task,
    state: "待选择方式",
    imageSrc: isRepeat ? image.kitchen : image.living
  }));

  const isolation = section("同一会话的任务状态", "互不锁定");
  const tasks = el("div", "ui2-task-list");
  const done = button("商品 A · 厨房套装", "C-07-01-CTL-03", "ui2-task");
  done.innerHTML = "<span>商品 A · 厨房套装</span><small>MT-KIT-001</small><b>已完成 ✓</b>";
  const current = el("div", "ui2-task is-current");
  current.innerHTML = `<span>${isRepeat ? "商品 A · 第2套" : "商品 B · 玄关收纳"}</span><small>${task}</small><b>当前待选</b>`;
  append(tasks, done, current);
  isolation.append(tasks);
  scroll.append(isolation);

  if (isRepeat) {
    const repeat = note("<b>这是新购买，不是“重新测量”</b><br>同 SKU 已创建 SEL-KIT-003 / MT-KIT-003，旧快照 MS-KIT-001-V1 保持只读。", "success");
    repeat.dataset.controlId = "C-07-01-CTL-07";
    scroll.append(repeat);
  }

  const choices = section("选择当前任务的责任主体", "之后仍可在提交前返回");
  const grid = el("div", "ui2-choice-grid");
  const self = button("", "C-07-01-CTL-04", `ui2-choice${isPlatform ? "" : " is-selected"}`);
  self.innerHTML = "<span class='ui2-choice-icon'>⌁</span><strong>自行测量</strong><small>免费 · 约 20–40 分钟</small><p>按商品模板录入尺寸与照片。尺寸错误由用户承担。</p>";
  const platform = button("", "C-07-01-CTL-05", `ui2-choice${isPlatform ? " is-selected" : ""}`);
  platform.innerHTML = "<span class='ui2-choice-icon'>⌂</span><strong>99元平台量房</strong><small>专业上门 · 平台负责</small><p>复杂转角、非标墙体更推荐；抵扣与退款按配置。</p>";
  append(grid, self, platform);
  choices.append(grid);
  scroll.append(choices, responsibility(isPlatform ? "platform" : "self"));
  const policy = button("查看抵扣最低消费、有效期与退款配置 →", "C-07-01-CTL-06", "ui2-policy-link");
  scroll.append(policy, note("测量方式、数据与责任只绑定当前 taskId；商品 A 已完成不会锁住商品 B。"));
  page.append(bottom("继续", "C-07-01-CTL-08"));
  return page;
}

function scopePage(scenarioId) {
  const mode = scenarioId === "partial-renovation" ? "局改" : scenarioId === "component-template" ? "散件" : "整装";
  const product = mode === "整装" ? "89㎡原木整装方案" : mode === "局改" ? "L型模块化厨房套装" : "橡木纹快装墙板";
  const task = mode === "整装" ? "MT-HOME-006" : mode === "局改" ? "MT-KIT-007" : "MT-WALL-004";
  const { page, scroll } = root("C-07-02", scenarioId, "测量说明与范围", `${mode}模板 · 第 1/4 步`, "C-07-02-CTL-01", task);
  scroll.append(taskContext("C-07-02", "C-07-02-CTL-02", { product, task, state: `${mode}自测`, imageSrc: mode === "局改" ? image.kitchen : image.living }));
  const modeBar = el("div", "ui2-mode-bar");
  modeBar.dataset.controlId = "C-07-02-CTL-03";
  ["整装", "局改", "散件"].forEach((label) => modeBar.append(tag(label, label === mode ? "active" : "")));
  scroll.append(modeBar);
  const tools = section("开始前准备", "建议两人配合");
  tools.innerHTML += "<div class='ui2-tool-grid'><div><b>①</b><span>5m卷尺或激光尺</span></div><div><b>②</b><span>保持毫米 mm 单位</span></div><div><b>③</b><span>先画墙面顺序草图</span></div></div>";
  scroll.append(tools);

  if (mode === "整装") {
    const tree = section("完整房屋测量树", "House → Room[] → Wall[]");
    const roomList = el("div", "ui2-object-tree");
    roomList.innerHTML = `
      <div class="tree-house"><b>锦江花园 89㎡</b><span>3室2厅1厨1卫</span></div>
      <div class="tree-room"><b>客厅</b><span>4堵墙 · 2扇窗 · 1处梁柱</span></div>
      <div class="tree-room"><b>厨房</b><span>5堵墙 · 1扇门 · 烟道/燃气表</span></div>
      <div class="tree-room"><b>主卧</b><span>4堵墙 · 1飘窗</span></div>`;
    tree.append(roomList, button("＋ 管理房间", "C-07-02-CTL-04", "ui2-outline"));
    scroll.append(tree);
  } else if (mode === "局改") {
    const scope = section("本次施工范围", "只采集厨房");
    const included = el("div", "ui2-scope-card is-included");
    included.dataset.controlId = "C-07-02-CTL-05";
    included.innerHTML = "<b>✓ 已纳入</b><strong>厨房 · A/B/C/D/E 共 5 堵墙</strong><span>含门洞、窗户、烟道、燃气表与上下水点位</span>";
    const excluded = el("div", "ui2-scope-card");
    excluded.dataset.controlId = "C-07-02-CTL-06";
    excluded.innerHTML = "<b>— 未纳入范围</b><strong>客厅、卧室、卫生间、阳台</strong><span>本次局改不施工，不要求补充这些空间尺寸。</span>";
    append(scope, included, excluded);
    scroll.append(scope);
  } else {
    const template = section("墙板 measurementTemplate", "v3.2 · SKU-WP-OAK-60");
    template.dataset.controlId = "C-07-02-CTL-07";
    const fields = el("div", "ui2-template-fields");
    [
      ["安装墙净宽", "mm · 必填"],
      ["安装墙净高", "mm · 必填"],
      ["阴阳角数量", "个 · 必填"],
      ["插座/开关", "位置照片 · 必拍"],
      ["基层平整度", "枚举 · 必填"]
    ].forEach(([name, meta]) => {
      const row = el("div");
      append(row, el("strong", "", name), el("span", "", meta));
      fields.append(row);
    });
    template.append(fields);
    scroll.append(template, note("散件只采集当前墙板安装所需字段，不进入整屋房间流程。", "success"));
  }
  scroll.append(responsibility("self"));
  page.append(bottom("开始录入", "C-07-02-CTL-08"));
  return page;
}

function field(label, value, meta = "mm", state = "") {
  const wrap = el("div", `ui2-field${state ? ` is-${state}` : ""}`);
  append(wrap, el("span", "", label));
  const row = el("div");
  const valuePreview = el("div", "ui2-input-preview", value || "待填写");
  append(row, valuePreview, el("b", "", meta));
  wrap.append(row);
  if (state === "error") wrap.append(el("small", "", value ? "数值明显超出常见范围，请确认单位" : "此项必填"));
  return wrap;
}

function dataEntryPage(scenarioId) {
  const mode = scenarioId === "partial-scope" ? "局改" : scenarioId === "component-template" ? "散件" : "整装";
  const task = mode === "整装" ? "MT-HOME-006" : mode === "局改" ? "MT-KIT-007" : "MT-WALL-004";
  const { page, scroll } = root("C-07-03", scenarioId, "录入测量数据", `${mode} · Revision R3`, "C-07-03-CTL-01", task);
  scroll.append(taskContext("C-07-03", "C-07-03-CTL-02", {
    product: mode === "整装" ? "89㎡原木整装方案" : mode === "局改" ? "L型模块化厨房套装" : "橡木纹快装墙板",
    task,
    state: "草稿已保存 14:28",
    imageSrc: mode === "局改" ? image.kitchen : image.living
  }));
  const errorMissing = scenarioId === "missing-required";
  const errorRisk = scenarioId === "numeric-risk";
  if (errorMissing || errorRisk) scroll.append(note(errorMissing ? "<b>还有 2 项必填尺寸未完成</b><br>厨房 B 墙高度、烟道深度会阻断下一步。" : "<b>1 项数值需要复核</b><br>墙高 28,000mm 可能误把厘米输入为毫米。", "danger"));

  if (mode === "整装") {
    const roomNav = el("div", "ui2-room-tabs");
    roomNav.dataset.controlId = "C-07-03-CTL-03";
    ["客厅 4墙", "厨房 5墙", "主卧 4墙", "次卧 4墙"].forEach((label, index) => roomNav.append(tag(label, index === 1 ? "active" : "")));
    scroll.append(roomNav);
    const actions = el("div", "ui2-inline-actions");
    append(actions, button("＋ 房间", "C-07-03-CTL-04", "ui2-outline"), button("＋ 墙面", "C-07-03-CTL-05", "ui2-outline"));
    scroll.append(actions);
  } else {
    const scoped = note(mode === "局改" ? "<b>仅本次范围：</b>厨房 A–E 墙。客厅、卧室、卫生间明确未纳入。" : "<b>散件模板：</b>只填写 SKU-WP-OAK-60 安装墙净尺寸与基层字段。", "success");
    scoped.dataset.controlId = "C-07-03-CTL-03";
    scroll.append(scoped);
  }

  const form = section(mode === "散件" ? "安装墙 · 动态字段" : mode === "局改" ? "厨房 B 墙" : "厨房 · B墙（窗侧）", mode === "整装" ? "第 2/5 堵墙" : "当前施工对象");
  form.dataset.controlId = "C-07-03-CTL-06";
  const fields = el("div", "ui2-field-grid");
  if (mode === "散件") {
    append(fields, field("净宽", "3280"), field("净高", "2680"), field("阴角", "2", "个"), field("阳角", "1", "个"));
    const choice = el("div", "ui2-enum");
    choice.innerHTML = "<span>基层平整度</span><div><b class='is-selected'>≤3mm</b><b>3–5mm</b><b>＞5mm</b></div>";
    form.append(fields, choice);
  } else {
    append(fields,
      field("墙面长度", "3560"),
      field("墙面高度", errorMissing ? "" : errorRisk ? "28000" : "2680", "mm", errorMissing || errorRisk ? "error" : ""),
      field("踢脚线高度", "80"),
      field("烟道深度", errorMissing ? "" : "420", "mm", errorMissing ? "error" : "")
    );
    const object = el("div", "ui2-object-summary");
    object.innerHTML = "<span><b>窗户 W-02</b> 宽 1460 × 高 1380 · 离地 920</span><span><b>障碍物 O-04</b> 燃气表 · 距左 680</span>";
    form.append(fields, object, button("＋ 门窗 / 障碍物", "C-07-03-CTL-07", "ui2-outline"));
  }
  scroll.append(form, note("单位统一为毫米。所有值只写入当前 taskId 的 MR-…-R3，不更新任何全屋完成锁。"));
  const actions = el("div", "ui2-inline-actions");
  append(actions, button("保存草稿", "C-07-03-CTL-08", "ui2-secondary"), button("继续上传照片", "C-07-03-CTL-09", "ui2-primary"));
  scroll.append(actions);
  return page;
}

function evidenceCard(id, title, meta, src, state = "done") {
  const card = el("article", `ui2-evidence-card is-${state}`);
  card.dataset.entityId = id;
  const img = document.createElement("img");
  img.src = src;
  img.alt = title;
  const copy = el("div");
  append(copy, el("strong", "", title), el("span", "", meta));
  const badge = tag(state === "done" ? "已上传" : state === "missing" ? "必拍缺失" : "上传失败", state === "done" ? "success" : "danger");
  append(card, img, copy, badge);
  return card;
}

function photosPage(scenarioId) {
  const { page, scroll } = root("C-07-04", scenarioId, "测量照片与佐证", "按对象归属 · 第 3/4 步", "C-07-04-CTL-01", "MT-KIT-007");
  scroll.append(taskContext("C-07-04", "C-07-04-CTL-02", { product: "L型模块化厨房套装", task: "MT-KIT-007", state: "Revision R3", imageSrc: image.kitchen }));
  const tabs = el("div", "ui2-room-tabs");
  tabs.dataset.controlId = "C-07-04-CTL-03";
  ["厨房全景 2/2", "A墙 2/2", "B墙 2/3", "烟道 2/2"].forEach((label, index) => tabs.append(tag(label, index === 2 ? "active" : "")));
  scroll.append(tabs);
  if (scenarioId !== "complete") {
    const alert = note(scenarioId === "missing-required" ? "<b>缺少 1 个必拍项</b><br>厨房 B 墙 · 插座与开关全景。" : "<b>1 个文件上传失败</b><br>本地缩略图已保留，不影响另外 8 张照片。", "danger");
    alert.dataset.controlId = "C-07-04-CTL-07";
    scroll.append(alert);
  }
  const group = section("厨房 B 墙", "wallId WALL-KIT-B · 必拍 3 项");
  const list = el("div", "ui2-evidence-list");
  append(
    list,
    evidenceCard("EV-KIT-B-01", "墙面正视全景", "14:16 · 2.8MB · 清晰度通过", image.kitchen),
    evidenceCard("EV-KIT-B-02", "卷尺贴墙读数", "14:18 · 2.1MB · 与 3560mm 关联", image.living),
    evidenceCard("EV-KIT-B-03", "插座与开关全景", scenarioId === "missing-required" ? "尚未拍摄" : scenarioId === "upload-failed" ? "网络中断 · 已保留本地文件" : "14:21 · 1.9MB · 位置可见", image.bathroom, scenarioId === "missing-required" ? "missing" : scenarioId === "upload-failed" ? "failed" : "done")
  );
  group.append(list);
  const actions = el("div", "ui2-inline-actions");
  if (scenarioId === "upload-failed") {
    append(actions, button("重试上传", "C-07-04-CTL-06", "ui2-primary"), button("重新拍摄", "C-07-04-CTL-05", "ui2-secondary"));
  } else if (scenarioId === "missing-required") {
    append(actions, button("拍摄必拍项", "C-07-04-CTL-04", "ui2-primary"));
  } else {
    append(actions, button("补充选拍", "C-07-04-CTL-04", "ui2-secondary"), button("重拍", "C-07-04-CTL-05", "ui2-outline"));
  }
  group.append(actions);
  scroll.append(group, note("照片数量由房间、墙面和对象模板共同决定，不固定为 3 张。快照中的历史文件不会被重拍覆盖。"));
  page.append(bottom("进入汇总确认", "C-07-04-CTL-08"));
  return page;
}

function summaryPage(scenarioId) {
  const readonly = scenarioId === "snapshot-readonly";
  const blocked = scenarioId === "blocked";
  const { page, scroll } = root("C-07-05", scenarioId, "测量汇总与确认", readonly ? "只读快照" : "第 4/4 步", "C-07-05-CTL-01", "MT-KIT-007");
  scroll.append(taskContext("C-07-05", "C-07-05-CTL-02", {
    product: "L型模块化厨房套装",
    task: "MT-KIT-007",
    state: readonly ? "快照已生成" : blocked ? "2项待处理" : "可确认",
    imageSrc: image.kitchen
  }));
  if (readonly) {
    const snapshot = el("section", "ui2-snapshot");
    snapshot.dataset.controlId = "C-07-05-CTL-08";
    snapshot.dataset.entityId = "MS-KIT-007-V1";
    snapshot.innerHTML = "<span>只读 MeasurementSnapshot</span><strong>MS-KIT-007-V1</strong><small>生成于 2026-07-31 14:36 · 基于 Revision R3</small><b>✓ 数据与照片已冻结</b>";
    scroll.append(snapshot);
  } else if (blocked) {
    const issues = section("2 个阻断项", "处理后才能生成快照");
    const one = el("article", "ui2-issue");
    one.innerHTML = "<b>尺寸缺失</b><span>厨房 B 墙 · 烟道深度</span><strong>待补充</strong>";
    const two = el("article", "ui2-issue");
    two.innerHTML = "<b>必拍缺失</b><span>厨房 B 墙 · 插座全景</span><strong>待补拍</strong>";
    append(issues, one, two);
    scroll.append(issues);
  } else {
    scroll.append(note("<b>所有必填项与必拍材料已通过</b><br>确认责任后可生成当前商品的只读快照。", "success"));
  }
  const stats = section("测量摘要", "当前 taskId");
  const grid = el("div", "ui2-stat-grid");
  [["范围", "厨房 5墙"], ["尺寸", "28项"], ["门窗/障碍", "7个"], ["照片", blocked ? "8/9张" : "9/9张"]].forEach(([name, value]) => {
    const item = el("div");
    append(item, el("span", "", name), el("strong", "", value));
    grid.append(item);
  });
  stats.append(grid);
  scroll.append(stats);
  const history = section("修订记录", "只属于 MT-KIT-007");
  history.dataset.controlId = "C-07-05-CTL-03";
  history.innerHTML += "<div class='ui2-history'><b>R3 · 当前版本</b><span>补充 B 墙插座与烟道 · 14:28</span><b>R2</b><span>修正墙高单位 · 13:42</span><b>R1</b><span>首次草稿 · 昨天 20:16</span></div>";
  if (readonly) history.append(button("为当前商品创建新修订", "C-07-05-CTL-04", "ui2-outline"));
  scroll.append(history, responsibility("self"));
  if (!readonly) {
    const ack = button("", "C-07-05-CTL-06", "ui2-ack");
    ack.innerHTML = "<span>□</span><p>我已核对本次自测数据，并理解：自测尺寸错误由我承担；商品质量由平台负责；安装质量由工人负责。</p>";
    scroll.append(ack);
  }
  page.append(bottom(readonly ? "等待方案确认" : blocked ? "处理阻断项" : "确认并生成快照", readonly ? "C-07-05-CTL-09" : blocked ? "C-07-05-CTL-05" : "C-07-05-CTL-07"));
  return page;
}

function bookingPage(scenarioId) {
  const { page, scroll } = root("C-08-01", scenarioId, "预约99元平台量房", "当前任务独立预约", "C-08-01-CTL-01", "MT-HALL-002");
  scroll.append(taskContext("C-08-01", "C-08-01-CTL-02", { task: "MT-HALL-002", state: "平台量房", imageSrc: image.living }));
  scroll.append(note("<b>平台对本次测量结果负责</b><br>商品质量仍由平台负责，后续安装质量由施工工人负责。", "success"));
  const form = section("上门信息", "成都市区服务");
  const rows = [
    ["C-08-01-CTL-03", "服务地址", "成都市锦江区海棠路 88 号 · 2栋1602"],
    ["C-08-01-CTL-04", "施工范围", "玄关收纳墙 · 宽约2.4m · 含强弱电箱"],
    ["C-08-01-CTL-06", "联系人", "林女士 · 138****6218"]
  ];
  rows.forEach(([id, name, value]) => {
    const row = button("", id, "ui2-form-row");
    row.innerHTML = `<span>${name}</span><strong>${value}</strong><b>›</b>`;
    form.append(row);
  });
  scroll.append(form);
  const slots = section("选择上门时段", scenarioId === "no-slots" ? "未来 7 天已约满" : "预计用时 40–60 分钟");
  if (scenarioId === "no-slots") {
    slots.append(note("<b>当前地址近期暂无可约时段</b><br>已填地址、范围和联系人会保留，可调整日期或订阅提醒。", "danger"));
    slots.append(button("有新时段时提醒我", "C-08-01-CTL-09", "ui2-outline"));
  } else {
    const slotGrid = el("div", "ui2-slot-grid");
    slotGrid.dataset.controlId = "C-08-01-CTL-05";
    slotGrid.dataset.interactionStatus = "interaction-pending";
    ["8月1日 周六｜09:00–11:00", "8月1日 周六｜14:00–16:00", "8月2日 周日｜10:00–12:00", "8月3日 周一｜18:00–20:00"].forEach((label, index) => {
      const slot = el("div", `ui2-slot${index === 1 ? " is-selected" : ""}`, label);
      slotGrid.append(slot);
    });
    slots.append(slotGrid);
  }
  scroll.append(slots);
  const fee = section("费用与配置快照", "后台配置 v2026.07");
  fee.innerHTML += `
    <div class="ui2-fee"><span>平台量房服务费</span><strong>¥99</strong></div>
    <div class="ui2-policy"><span>抵扣条件</span><b>商品实付满 ¥5,000 可抵 ¥99</b><span>有效期</span><b>测量完成后 90 天</b><span>退款规则</span><b>未接单前可全退；其后按节点计算</b></div>`;
  fee.append(button("查看完整规则", "C-08-01-CTL-07", "ui2-policy-link"));
  scroll.append(fee);
  if (!scenarioId.includes("no-slots")) page.append(bottom("提交预约 · ¥99", "C-08-01-CTL-08"));
  return page;
}

const progressSteps = [
  ["awaiting-worker", "待接单"],
  ["accepted", "已接单"],
  ["en-route", "上门途中"],
  ["arrived", "已到场"],
  ["completed", "已完成"]
];

function bookingDetailPage(scenarioId) {
  const effective = scenarioId === "cancel-policy" ? "accepted" : scenarioId;
  const currentIndex = Math.max(0, progressSteps.findIndex(([id]) => id === effective));
  const { page, scroll } = root("C-08-02", scenarioId, "量房预约详情", "预约单 MB-HALL-002", "C-08-02-CTL-01", "MB-HALL-002");
  scroll.append(taskContext("C-08-02", "C-08-02-CTL-02", { task: "MT-HALL-002", state: progressSteps[currentIndex][1], imageSrc: image.living }));
  const summary = el("section", "ui2-booking-summary");
  append(summary, el("span", "", "8月1日 周六 14:00–16:00"), el("strong", "", "成都市锦江区海棠路 88 号"), el("small", "", "玄关收纳墙 · 平台量房 ¥99"));
  scroll.append(summary);
  const timeline = section("服务进度", scenarioId === "awaiting-worker" ? "平台正在匹配量房师傅" : "最近状态已同步");
  timeline.dataset.controlId = "C-08-02-CTL-03";
  const track = el("div", "ui2-timeline");
  progressSteps.forEach(([id, label], index) => {
    const item = el("div", `${index <= currentIndex ? "is-done" : ""}${index === currentIndex ? " is-current" : ""}`);
    append(item, el("b", "", index < currentIndex ? "✓" : index === currentIndex ? "●" : "○"), el("span", "", label), el("small", "", index < currentIndex ? "已完成" : index === currentIndex ? (id === "awaiting-worker" ? "预计 30 分钟内派单" : "当前状态") : "待进行"));
    track.append(item);
  });
  timeline.append(track);
  scroll.append(timeline);
  if (scenarioId === "awaiting-worker") {
    scroll.append(note("师傅尚未接单，因此不展示虚构人员信息。超过预计时间可联系平台客服。"));
  } else {
    const worker = el("section", "ui2-worker");
    worker.dataset.controlId = "C-08-02-CTL-04";
    worker.innerHTML = "<div class='ui2-avatar'>周</div><div><span>平台认证量房师</span><strong>周师傅 · 4.9分</strong><small>已完成 326 次量房 · 身份已核验</small></div><b>已接单</b>";
    scroll.append(worker);
    if (scenarioId === "en-route") scroll.append(note("<b>预计 14:26 到达 · 距离 3.2km</b><br>如交通延误，平台会同步新的预计时间。", "success"));
    if (scenarioId === "arrived") {
      const scope = button("", "C-08-02-CTL-09", "ui2-scope-confirm");
      scope.innerHTML = "<b>现场测量范围待确认</b><span>玄关收纳墙、强弱电箱、踢脚线与顶面梁位</span><strong>与师傅确认范围 →</strong>";
      scroll.append(scope);
    }
  }
  if (scenarioId === "completed") {
    const report = section("平台量房报告", "平台承担本次测量责任");
    report.innerHTML += "<div class='ui2-report'><b>MBR-HALL-002-V1</b><span>净宽 2386mm · 净高 2678mm</span><span>强电箱 1处 · 顶梁 1处 · 照片 12张</span></div>";
    report.append(button("查看完整报告", "C-08-02-CTL-08", "ui2-primary"));
    scroll.append(report);
  }
  if (scenarioId === "cancel-policy") {
    const cancel = section("当前取消后果", "已接单 · 距上门 18 小时");
    cancel.innerHTML += `
      <div class="ui2-cancel-current"><span>当前规则</span><strong>退款 ¥79 · 扣除调度费 ¥20</strong><small>若距上门不足 2 小时取消：退款 ¥49；师傅到场后取消：不退款。</small></div>
      <div class="ui2-cancel-grid"><div><b>待接单</b><span>全额退 ¥99</span></div><div><b>已接单 &gt;2h</b><span>退 ¥79</span></div><div><b>不足2h</b><span>退 ¥49</span></div><div><b>已到场</b><span>不退款</span></div></div>`;
    scroll.append(cancel);
  }
  const actions = el("div", "ui2-inline-actions");
  append(actions,
    button("联系平台", "C-08-02-CTL-05", "ui2-secondary"),
    scenarioId === "completed" ? null : button("改约", "C-08-02-CTL-06", "ui2-outline"),
    scenarioId === "completed" ? null : button("取消", "C-08-02-CTL-07", "ui2-danger-button")
  );
  scroll.append(actions);
  return page;
}

export const ui2Renderers = {
  "C-06": cartPage,
  "C-07-01": methodPage,
  "C-07-02": scopePage,
  "C-07-03": dataEntryPage,
  "C-07-04": photosPage,
  "C-07-05": summaryPage,
  "C-08-01": bookingPage,
  "C-08-02": bookingDetailPage
};
