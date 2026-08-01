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

function button(label, id, className = "ui3-button") {
  const node = el("button", className, label);
  node.type = "button";
  node.dataset.controlId = id;
  node.dataset.interactionStatus = "interaction-pending";
  node.setAttribute("aria-disabled", "true");
  return node;
}

function tag(text, tone = "") {
  return el("span", `ui3-tag${tone ? ` is-${tone}` : ""}`, text);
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
  append(node, copy, el("span", "ui3-header-mark", "爱家装"));
  return node;
}

function root(pageId, scenarioId, title, subtitle, backId, entityId) {
  const page = el("main", "ui3-page");
  page.dataset.pageId = pageId;
  page.dataset.stateId = scenarioId;
  page.dataset.entityId = entityId;
  append(page, statusBar(), header(title, subtitle, backId));
  const scroll = el("div", "ui3-scroll");
  page.append(scroll);
  return { page, scroll };
}

function section(title, subtitle = "") {
  const node = el("section", "ui3-section");
  const head = el("div", "ui3-section-head");
  append(head, el("h2", "", title), subtitle ? el("span", "", subtitle) : null);
  node.append(head);
  return node;
}

function note(text, tone = "") {
  const node = el("div", `ui3-note${tone ? ` is-${tone}` : ""}`);
  node.innerHTML = `<b>${tone === "danger" ? "!" : tone === "success" ? "✓" : tone === "warning" ? "△" : "i"}</b><span>${text}</span>`;
  return node;
}

function bottom(primaryLabel, primaryId, secondaryLabel = "", secondaryId = "") {
  const bar = el("div", `ui3-bottom${secondaryLabel ? "" : " is-single"}`);
  if (secondaryLabel) bar.append(button(secondaryLabel, secondaryId, "ui3-secondary"));
  bar.append(button(primaryLabel, primaryId, "ui3-primary"));
  return bar;
}

function selectionContext(pageId, controlId, options = {}) {
  const {
    product = "L型模块化厨房套装",
    selection = "SEL-KIT-001",
    snapshot = "MS-KIT-001-V1",
    status = "方案待确认",
    imageSrc = image.kitchen
  } = options;
  const node = el("section", "ui3-context");
  node.dataset.entityId = selection;
  const img = document.createElement("img");
  img.src = imageSrc;
  img.alt = product;
  const copy = el("div");
  append(copy, el("span", "", "当前商品 · 本次购买"), el("strong", "", product), el("small", "", `${selection} ｜ 测量快照 ${snapshot}`));
  append(node, img, copy, tag(status, status.includes("已") ? "success" : "clay"), button("切换", controlId, "ui3-link"));
  node.dataset.pageContext = pageId;
  return node;
}

function orderContext(pageId, controlId, options = {}) {
  const {
    payment = "SPAY-240731-016-01",
    order = "MO-240731-016",
    suborder = "MSO-240731-016-A",
    status = "首款待支付"
  } = options;
  const node = el("section", "ui3-order-context");
  node.dataset.entityId = payment;
  const icon = el("div", "ui3-pay-icon", "¥");
  const copy = el("div");
  append(copy, el("span", "", "当前阶段支付单"), el("strong", "", payment), el("small", "", `主单 ${order} ｜ 子单 ${suborder}`));
  append(node, icon, copy, tag(status, status.includes("成功") ? "success" : "clay"), button("详情", controlId, "ui3-link"));
  node.dataset.pageContext = pageId;
  return node;
}

function money(value, suffix = "") {
  const node = el("div", "ui3-money");
  append(node, el("span", "", "¥"), el("strong", "", value), suffix ? el("small", "", suffix) : null);
  return node;
}

function responsibility() {
  const node = el("section", "ui3-responsibility");
  node.innerHTML = `
    <strong>本次确认的责任边界</strong>
    <div><span>自测尺寸错误</span><b>用户承担</b><span>平台量房错误</span><b>平台承担</b><span>商品质量</span><b>平台负责</b><span>安装质量</span><b>工人负责</b></div>
    <p>安装费由平台统一定价，师傅不得线下加价。</p>`;
  return node;
}

function proposalPage(scenarioId) {
  const updated = scenarioId === "version-updated";
  const risky = scenarioId === "self-measure-risk";
  const { page, scroll } = root("C-09-01", scenarioId, "尺寸与方案确认", "确认后仍不是正式订单", "C-09-01-CTL-01", "SP-KIT-2026-03-V2");
  scroll.append(selectionContext("C-09-01", "C-09-01-CTL-02", {
    status: updated ? "版本已更新" : risky ? "自测待确认" : "方案可确认"
  }));

  const lineage = el("section", "ui3-lineage");
  lineage.innerHTML = `
    <div class="is-done"><b>1</b><span>测量快照</span><small>MS-KIT-001-V1</small></div>
    <i>→</i>
    <div class="is-current"><b>2</b><span>方案确认</span><small>SP…V2</small></div>
    <i>→</i>
    <div><b>3</b><span>报价/商家</span><small>尚未完成</small></div>
    <i>→</i>
    <div><b>4</b><span>正式订单</span><small>尚未生成</small></div>`;
  scroll.append(lineage);

  if (updated) {
    const alert = note("<strong>方案已从 V1 更新至 V2</strong><br>厨房 B 墙高度修正 +12mm，吊柜数量由 3 组调整为 2 组；旧确认记录已失效。", "danger");
    alert.dataset.controlId = "C-09-01-CTL-07";
    scroll.append(alert);
  } else if (risky) {
    scroll.append(note("<strong>本方案使用用户自测快照</strong><br>烟道与窗侧转角属于高风险尺寸。确认后，因自测错误导致的改制费用由用户承担；可先申请平台复核。", "warning"));
  } else {
    scroll.append(note("<strong>方案、快照与材料版本一致</strong><br>确认只形成方案确认记录，不会直接创建正式主订单。", "success"));
  }

  const hero = section("厨房焕新方案", "Proposal V2 · 12天预计周期");
  const media = el("div", "ui3-proposal-media");
  media.dataset.controlId = "C-09-01-CTL-04";
  media.dataset.interactionStatus = "interaction-pending";
  const img = document.createElement("img");
  img.src = image.kitchen;
  img.alt = "L型模块化厨房方案效果";
  const badges = el("div");
  append(badges, tag("效果图", "active"), tag("平面布局"), tag("水电点位"));
  append(media, img, badges);
  hero.append(media);
  scroll.append(hero);

  const snapshot = section("空间与尺寸依据", "只读测量快照");
  snapshot.dataset.controlId = "C-09-01-CTL-03";
  snapshot.dataset.entityId = "MS-KIT-001-V1";
  snapshot.innerHTML += `
    <div class="ui3-snapshot-row"><div><span>厨房净尺寸</span><strong>3560 × 2680 mm</strong></div><div><span>施工墙面</span><strong>A–E 共 5 堵</strong></div><div><span>门窗/障碍</span><strong>7 个对象</strong></div><div><span>证据材料</span><strong>9 张照片</strong></div></div>
    <div class="ui3-snapshot-id"><b>MS-KIT-001-V1</b><span>生成于 2026-07-31 14:36 · 不可直接修改</span></div>`;
  scroll.append(snapshot);

  const materials = section("材料、SKU 与数量", "与当前报价版本一致");
  materials.dataset.controlId = "C-09-01-CTL-05";
  materials.innerHTML += `
    <div class="ui3-material"><b>地柜模块</b><span>SKU-KT-BASE-NA20 · 4组</span><strong>3.56延米</strong></div>
    <div class="ui3-material"><b>吊柜模块</b><span>SKU-KT-WALL-NA20 · ${updated ? "2" : "3"}组</span><strong>${updated ? "1.80" : "2.40"}延米</strong></div>
    <div class="ui3-material"><b>20mm石英石台面</b><span>SKU-ST-QZ20 · 含挡水</span><strong>3.72延米</strong></div>
    <div class="ui3-material"><b>五金与收口</b><span>铰链18套 · 收口条3支</span><strong>1批</strong></div>`;
  scroll.append(materials);

  const scope = section("包含与不含", "避免现场口径不一致");
  scope.dataset.controlId = "C-09-01-CTL-06";
  scope.innerHTML += `
    <div class="ui3-scope-grid"><div><b>✓ 已包含</b><span>柜体、台面、标准五金、配送、平台统一安装、安装辅材</span></div><div><b>— 不包含</b><span>旧柜拆除、燃气改管、物业押金、墙面基层严重修复</span></div></div>`;
  scroll.append(scope, responsibility());
  const actions = el("div", "ui3-inline-actions");
  append(actions, button(risky ? "申请平台复核" : "申请修改", "C-09-01-CTL-08", "ui3-secondary"), button(updated ? "查看差异后确认" : "确认当前方案", "C-09-01-CTL-09", "ui3-primary"));
  scroll.append(actions);
  return page;
}

const merchantState = {
  "merchant-pending": { label: "待商家确认", tone: "warning", title: "成都整家严选正在核对履约能力", copy: "预计 18:00 前完成。当前报价版本尚未锁定，不能进入主订单确认。" },
  "merchant-confirmed": { label: "商家已确认", tone: "success", title: "报价、产能与交期已锁定", copy: "确认有效期至 8月2日 18:00，可进入主订单确认。" },
  "merchant-rejected": { label: "商家拒绝", tone: "danger", title: "当前商家无法在约定周期履约", copy: "原因：奶咖门板批次不足。其他已确认商品不受影响。" },
  "merchant-timeout": { label: "确认超时", tone: "danger", title: "已超过商家承诺确认时间 2小时16分", copy: "可继续催办，或由平台匹配相同报价等级的替代商家。" },
  "merchant-counteroffer": { label: "新报价待确认", tone: "warning", title: "商家提出报价 V5", copy: "台面非标转角加工费增加 ¥680，预计工期增加 2 天。" }
};

function quotePage(scenarioId) {
  const state = merchantState[scenarioId] || merchantState["merchant-pending"];
  const counter = scenarioId === "merchant-counteroffer";
  const total = counter ? "89,981" : "89,301";
  const { page, scroll } = root("C-09-02", scenarioId, "最终报价与商家确认", "尚未生成正式主订单", "C-09-02-CTL-01", counter ? "QV-KIT-005" : "QV-KIT-004");
  scroll.append(selectionContext("C-09-02", "C-09-02-CTL-02", {
    status: state.label
  }));
  const version = el("section", "ui3-quote-head");
  version.dataset.controlId = "C-09-02-CTL-03";
  version.innerHTML = `<div><span>最终报价版本</span><strong>${counter ? "QV-KIT-005" : "QV-KIT-004"}</strong><small>绑定 SP-KIT-2026-03-V2 / MS-KIT-001-V1</small></div><div><span>报价有效期</span><b>8月2日 18:00</b></div>`;
  scroll.append(version);

  const amount = section("报价拆分", "每项可追溯");
  amount.dataset.controlId = "C-09-02-CTL-04";
  amount.innerHTML += `
    <div class="ui3-quote-lines">
      <div><span>商品主材</span><b>¥68,600</b></div>
      <div><span>非标定制${counter ? "（含转角加工）" : ""}</span><b>¥${counter ? "13,480" : "12,800"}</b></div>
      <div><span>配送至成都锦江区</span><b>¥1,200</b></div>
      <div><span>平台统一安装费</span><b>¥9,800</b></div>
      <div class="is-minus"><span>整家焕新优惠</span><b>-¥3,000</b></div>
      <div class="is-minus"><span>99元量房抵扣</span><b>-¥99</b></div>
      <div class="is-total"><span>报价合计</span><strong>¥${total}</strong></div>
    </div>`;
  amount.append(el("div", "ui3-text-button", "查看逐行计价依据"));
  scroll.append(amount);

  const credit = el("section", "ui3-credit");
  credit.dataset.controlId = "C-09-02-CTL-05";
  credit.innerHTML = "<div><b>✓ 量房抵扣资格已满足</b><span>实付满 ¥5,000 · 测量完成后90天内使用 · 配置 v2026.07</span></div><strong>-¥99</strong>";
  scroll.append(credit);

  const merchant = section("商家履约确认", state.label);
  merchant.dataset.controlId = "C-09-02-CTL-06";
  merchant.innerHTML += `<div class="ui3-merchant-state is-${state.tone}"><div><span>${state.tone === "success" ? "✓" : state.tone === "danger" ? "!" : "…"}</span></div><strong>${state.title}</strong><p>${state.copy}</p><small>成都整家严选 · MER-CDJJ-01</small></div>`;
  scroll.append(merchant);

  if (counter) {
    const diff = section("V4 → V5 变更", "需重新接受报价");
    diff.innerHTML += `
      <div class="ui3-diff"><span>非标加工</span><b>¥12,800</b><i>→</i><strong>¥13,480</strong><span>预计工期</span><b>12天</b><i>→</i><strong>14天</strong></div>`;
    diff.append(button("比较并接受 V5", "C-09-02-CTL-08", "ui3-primary"));
    scroll.append(diff);
  } else if (scenarioId === "merchant-rejected" || scenarioId === "merchant-timeout") {
    scroll.append(button("处理拒绝/超时", "C-09-02-CTL-07", "ui3-recovery-button"));
  }

  scroll.append(note("<strong>业务规则待配置/待确认</strong><br>方案尚未定案时如存在历史已付款项，其冻结、原路退回或转入新报价的处理方式尚未形成正式政策，本页不承诺自动到账。", "warning"));
  if (scenarioId === "merchant-confirmed") {
    page.append(bottom("进入主订单确认", "C-09-02-CTL-09"));
  }
  return page;
}

function readinessItem(name, meta, state = "done") {
  const node = el("div", `ui3-readiness-item is-${state}`);
  append(node, el("b", "", state === "done" ? "✓" : "!"), el("span", "", name), el("small", "", meta));
  return node;
}

function suborderCard(id, merchant, amount, items, status, imageSrc) {
  const node = el("article", "ui3-suborder-card");
  node.dataset.entityId = id;
  const img = document.createElement("img");
  img.src = imageSrc;
  img.alt = merchant;
  const copy = el("div");
  append(copy, el("span", "", merchant), el("strong", "", id), el("small", "", items));
  append(node, img, copy, el("div", "ui3-suborder-meta", ""));
  node.lastChild.innerHTML = `<b>${amount}</b><span>${status}</span>`;
  return node;
}

function orderConfirmPage(scenarioId) {
  const multi = scenarioId === "multi-merchant-split";
  const unready = scenarioId === "partial-items-unready";
  const blocked = scenarioId === "validation-blocked";
  const { page, scroll } = root("C-09-03", scenarioId, "确认并提交主订单", "提交后才生成正式订单", "C-09-03-CTL-01", "MOD-240731-016");
  const eligibility = section("进入正式订单的确认条件", unready ? "2/3 商品就绪" : "当前订单项均已就绪");
  eligibility.dataset.controlId = "C-09-03-CTL-02";
  const readiness = el("div", "ui3-readiness");
  append(readiness,
    readinessItem("尺寸与方案", "方案确认已完成"),
    readinessItem("最终报价", "QV-KIT-004 已接受"),
    readinessItem("商家履约能力", "MER-CDJJ-01 已确认"),
    unready ? readinessItem("玄关收纳商品 B", "测量快照尚未生成", "blocked") : null
  );
  eligibility.append(readiness);
  scroll.append(eligibility);
  if (unready) {
    scroll.append(note("<strong>商品 B 不进入本次订单</strong><br>可先提交已就绪的商品 A；商品 B 继续独立测量，不被全局锁定。", "warning"));
  }

  const aggregate = el("section", "ui3-order-aggregate");
  aggregate.dataset.controlId = "C-09-03-CTL-03";
  aggregate.innerHTML = `<div><span>主订单草稿</span><strong>MOD-240731-016</strong><small>${multi ? "2个商家子单 · 3个订单项" : "1个商家子单 · 1个订单项"}</small></div>${money(multi ? "95,733" : "89,301", "待提交").outerHTML}`;
  scroll.append(aggregate);

  const suborders = section("按商家拆分履约", "主订单仅聚合展示");
  suborders.dataset.controlId = "C-09-03-CTL-04";
  append(suborders,
    suborderCard("MSO-…-A", "成都整家严选", "¥89,301", "厨房套装 · SEL-KIT-001 · 快照 V1", "定制14天 · 配送安装一批", image.kitchen),
    multi ? suborderCard("MSO-…-B", "森居材料馆", "¥6,432", "墙板散件 · SEL-WALL-004 · 快照 V2", "成都仓现货 · 单独物流", image.living) : null
  );
  const item = button("查看商品项与测量快照绑定", "C-09-03-CTL-05", "ui3-text-button");
  suborders.append(item);
  scroll.append(suborders);

  const delivery = section("收货与交付", blocked ? "地址需要补充门牌" : "锦江区服务范围内");
  delivery.dataset.controlId = "C-09-03-CTL-06";
  delivery.innerHTML += `<div class="ui3-form-row${blocked ? " is-error" : ""}"><span>收货地址</span><strong>${blocked ? "成都市锦江区海棠路 88 号（缺少门牌）" : "成都市锦江区海棠路88号 2栋1602"}</strong><b>›</b></div><div class="ui3-form-row"><span>联系人</span><strong>林女士 · 138****6218</strong><b>›</b></div><div class="ui3-form-row"><span>交付批次</span><strong>${multi ? "商家A定制批次 + 商家B现货批次" : "定制完成后统一配送安装"}</strong><b>›</b></div>`;
  scroll.append(delivery);

  const invoice = section("发票与协议", blocked ? "还有 2 项待完成" : "已完成");
  const invoiceRow = button("", "C-09-03-CTL-07", `ui3-form-button${blocked ? " is-error" : ""}`);
  invoiceRow.innerHTML = `<span>发票信息</span><strong>${blocked ? "企业税号格式不正确" : "个人电子普通发票 · 按商家开具"}</strong><b>›</b>`;
  const agreement = button("", "C-09-03-CTL-08", `ui3-agreement${blocked ? " is-error" : ""}`);
  agreement.innerHTML = `<span>${blocked ? "□" : "✓"}</span><p>我已阅读交易协议、阶段款规则、责任与退款边界；安装费平台统一定价，师傅不得线下加价。</p>`;
  append(invoice, invoiceRow, agreement);
  scroll.append(invoice);

  const payments = section("阶段款演示计划", "比例与节点后台可配置");
  payments.dataset.controlId = "C-09-03-CTL-09";
  payments.innerHTML += `<div class="ui3-payment-plan"><div class="is-current"><b>30%</b><span>主订单生成后</span><small>24小时内支付</small></div><div><b>50%</b><span>可发货审核后</span><small>72小时内支付</small></div><div><b>20%</b><span>安装验收时</span><small>争议/整改暂停自动确认</small></div></div>`;
  scroll.append(payments, note("<strong>退款入口边界</strong><br>待发货前可提交退款申请进入平台审核；待发货及之后请联系平台客服，由后台处理。"));
  page.append(bottom(blocked ? "完成校验后提交" : unready ? "仅提交已就绪商品" : "提交并生成正式主订单", "C-09-03-CTL-10"));
  return page;
}

const paymentStage = {
  "deposit-due": { ratio: "30%", label: "首款", amount: "26,790.30", trigger: "正式主订单生成", deadline: "23:46:18", due: "8月1日 18:00", consequence: "逾期订单自动关闭并释放履约资源", current: 0 },
  "midterm-due": { ratio: "50%", label: "中期款", amount: "44,650.50", trigger: "定制完成且平台审核可发货", deadline: "68:12:36", due: "8月18日 12:00", consequence: "逾期暂停发货", current: 1 },
  "final-due": { ratio: "20%", label: "尾款", amount: "17,860.20", trigger: "安装完成提交验收", deadline: "等待用户验收", due: "验收时支付", consequence: "安装完成30天进入自动确认；争议/整改中暂停", current: 2 },
  "deadline-near": { ratio: "30%", label: "首款", amount: "26,790.30", trigger: "正式主订单生成", deadline: "00:18:42", due: "今天 18:00", consequence: "逾期订单自动关闭并释放履约资源", current: 0 },
  "payment-overdue": { ratio: "50%", label: "中期款", amount: "44,650.50", trigger: "定制完成且平台审核可发货", deadline: "已逾期 06:24:16", due: "昨天 12:00", consequence: "当前子单已暂停发货，等待平台处理", current: 1 }
};

function stagePaymentPage(scenarioId) {
  const stage = paymentStage[scenarioId] || paymentStage["deposit-due"];
  const overdue = scenarioId === "payment-overdue";
  const near = scenarioId === "deadline-near";
  const paymentId = stage.current === 0 ? "SPAY-240731-016-01" : stage.current === 1 ? "SPAY-240731-016-02" : "SPAY-240731-016-03";
  const { page, scroll } = root("C-10-01", scenarioId, "阶段款支付确认", `${stage.label} ${stage.ratio} · 微信支付`, "C-10-01-CTL-01", paymentId);
  scroll.append(orderContext("C-10-01", "C-10-01-CTL-02", {
    payment: paymentId,
    status: overdue ? "已逾期" : `${stage.label}待支付`
  }));

  const deadline = el("section", `ui3-deadline${overdue ? " is-overdue" : near ? " is-near" : ""}`);
  deadline.dataset.controlId = overdue ? "C-10-01-CTL-07" : "C-10-01-CTL-06";
  deadline.innerHTML = `<span>${overdue ? "逾期状态" : "支付剩余时间"}</span><strong>${stage.deadline}</strong><small>截止：${stage.due}</small><p>${stage.consequence}</p>`;
  scroll.append(deadline);

  const amount = section(`本期应付 · ${stage.label}`, `总订单金额 ¥89,301 × ${stage.ratio}`);
  amount.dataset.controlId = "C-10-01-CTL-04";
  amount.append(money(stage.amount, "人民币"));
  amount.innerHTML += `<div class="ui3-pay-breakdown"><div><span>报价基数</span><b>¥89,301.00</b></div><div><span>本期比例</span><b>${stage.ratio}</b></div><div><span>优惠/量房抵扣</span><b>已计入报价基数</b></div><div><span>本期应付</span><strong>¥${stage.amount}</strong></div></div>`;
  scroll.append(amount);

  const plan = section("三期阶段款", "V1 可配置演示基线");
  plan.dataset.controlId = "C-10-01-CTL-03";
  const track = el("div", "ui3-stage-track");
  [["30%", "首款", "订单生成", "24小时"], ["50%", "中期款", "可发货审核", "72小时"], ["20%", "尾款", "安装验收", "验收时"]].forEach((item, index) => {
    const node = el("div", `${index === stage.current ? "is-current" : index < stage.current ? "is-done" : ""}`);
    append(node, el("b", "", item[0]), el("strong", "", item[1]), el("span", "", item[2]), el("small", "", item[3]));
    track.append(node);
  });
  plan.append(track);
  scroll.append(plan);

  const allocation = section("本期所属订单", "按商家子单可追踪");
  allocation.dataset.controlId = "C-10-01-CTL-05";
  allocation.innerHTML += `<div class="ui3-allocation"><div><span>主订单</span><b>MO-240731-016</b></div><div><span>成都整家严选子单</span><b>MSO-…-A · ¥${stage.amount}</b></div><div><span>覆盖订单项</span><b>OI-…-01 · SEL-KIT-001</b></div></div>`;
  scroll.append(allocation);

  const rules = note(`<strong>配置说明</strong><br>${stage.label}${stage.ratio}、触发节点、截止时间和逾期结果来自后台配置。尾款自动确认规则在争议或整改中暂停。`, "warning");
  scroll.append(rules);
  const agreement = button("", "C-10-01-CTL-08", "ui3-agreement");
  agreement.innerHTML = "<span>✓</span><p>我已阅读《阶段款支付协议》与当前支付单金额、触发节点和截止规则。</p>";
  scroll.append(agreement, button("我的 > 支付中心", "C-10-01-CTL-10", "ui3-text-button"));
  if (!overdue) page.append(bottom(`微信支付 ¥${stage.amount}`, "C-10-01-CTL-09"));
  return page;
}

const resultState = {
  success: { icon: "✓", title: "支付成功", tone: "success", copy: "首款已生效，商家履约资源已锁定。", attempt: "PAYATTEMPT-WX-016-01", time: "2026-07-31 17:42:08" },
  failed: { icon: "×", title: "支付失败", tone: "danger", copy: "微信返回：银行卡余额不足。订单与支付单仍有效，可安全重试。", attempt: "PAYATTEMPT-WX-016-02", time: "2026-07-31 17:44:21" },
  cancelled: { icon: "—", title: "已取消支付", tone: "warning", copy: "用户在微信收银台取消。本次没有扣款，支付截止时间不变。", attempt: "PAYATTEMPT-WX-016-03", time: "2026-07-31 17:46:05" },
  processing: { icon: "…", title: "支付结果处理中", tone: "processing", copy: "已收到微信受理结果，平台正在查询最终状态。请勿重复发起支付。", attempt: "PAYATTEMPT-WX-016-04", time: "最近查询 17:47:36" },
  "duplicate-blocked": { icon: "▣", title: "已拦截重复支付", tone: "warning", copy: "该阶段款已有有效支付尝试，未再次调起微信。请先查询已有结果。", attempt: "PAYATTEMPT-WX-016-04", time: "拦截于 17:48:12" }
};

function paymentResultPage(scenarioId) {
  const result = resultState[scenarioId] || resultState.success;
  const isSuccess = scenarioId === "success";
  const canRetry = scenarioId === "failed" || scenarioId === "cancelled";
  const shouldQuery = scenarioId === "processing" || scenarioId === "duplicate-blocked";
  const { page, scroll } = root("C-10-02", scenarioId, "支付结果", "阶段款结果任务", "C-10-02-CTL-01", result.attempt);
  const hero = el("section", `ui3-result-hero is-${result.tone}`);
  hero.dataset.controlId = "C-10-02-CTL-02";
  hero.dataset.entityId = result.attempt;
  hero.innerHTML = `<div>${result.icon}</div><strong>${result.title}</strong><p>${result.copy}</p><small>${result.time}</small>`;
  scroll.append(hero);

  const receipt = section("本次支付", "微信支付");
  receipt.innerHTML += `<div class="ui3-result-amount"><span>支付金额</span><strong>${isSuccess ? "¥26,790.30" : "¥26,790.30"}</strong></div><div class="ui3-receipt"><div><span>支付单</span><b>SPAY-240731-016-01</b></div><div><span>支付尝试</span><b>${result.attempt}</b></div><div><span>主订单</span><b>MO-240731-016</b></div><div><span>当前期次</span><b>首款 30%</b></div></div>`;
  scroll.append(receipt);

  const effect = section("订单影响", isSuccess ? "当前期次已支付" : shouldQuery ? "等待权威结果" : "订单状态未推进");
  effect.dataset.controlId = "C-10-02-CTL-03";
  effect.innerHTML += isSuccess
    ? "<div class='ui3-effect is-success'><b>✓ 本期阶段款：已支付</b><span>商家子单：待排产 · 履约资源已锁定</span><span>下一期：定制完成并通过可发货审核后触发50%</span></div>"
    : "<div class='ui3-effect'><b>本期阶段款：仍待确认/待支付</b><span>商家子单未因本次结果推进</span><span>截止时间仍按当前支付单配置计算</span></div>";
  scroll.append(effect);

  const timeline = section("结果时间线", "每次支付尝试独立记录");
  timeline.dataset.controlId = "C-10-02-CTL-04";
  timeline.innerHTML += `<div class="ui3-result-timeline"><div class="is-done"><b>✓</b><span>创建支付尝试</span><small>17:41:36</small></div><div class="is-done"><b>✓</b><span>微信受理</span><small>17:41:42</small></div><div class="${isSuccess || canRetry ? "is-done" : "is-current"}"><b>${isSuccess || canRetry ? "✓" : "…"}</b><span>${isSuccess ? "平台确认成功" : canRetry ? result.title : "查询最终结果"}</span><small>${result.time}</small></div></div>`;
  scroll.append(timeline);
  if (shouldQuery) scroll.append(note("<strong>请勿重复支付</strong><br>处理中不会提前把本期阶段款标为已支付；查询失败时保持未知态。", "warning"));
  const actions = el("div", "ui3-result-actions");
  if (isSuccess) {
    append(actions, button("查看主订单与下一步", "C-10-02-CTL-07", "ui3-primary"));
  } else if (canRetry) {
    append(actions, button("重新支付", "C-10-02-CTL-05", "ui3-primary"));
  } else {
    append(actions, button("查询支付结果", "C-10-02-CTL-06", "ui3-primary"));
  }
  actions.append(button("我的 > 支付中心", "C-10-02-CTL-08", "ui3-secondary"));
  scroll.append(actions);
  return page;
}

export const ui3Renderers = {
  "C-09-01": proposalPage,
  "C-09-02": quotePage,
  "C-09-03": orderConfirmPage,
  "C-10-01": stagePaymentPage,
  "C-10-02": paymentResultPage
};
