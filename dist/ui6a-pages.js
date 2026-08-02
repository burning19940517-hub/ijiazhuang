const images = {
  kitchen: "./assets/images/product-kitchen.png",
  bathroom: "./assets/images/case-bathroom.png",
  living: "./assets/images/case-living-room.png"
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

function material(tagName, className, id, entityId = "") {
  const node = el(tagName, className);
  node.dataset.controlId = id;
  node.dataset.interactionStatus = "interaction-pending";
  if (entityId) node.dataset.entityId = entityId;
  return node;
}

function button(label, id, className = "ui6-button") {
  const node = material("button", className, id);
  node.type = "button";
  node.textContent = label;
  node.setAttribute("aria-disabled", "true");
  return node;
}

function tag(text, tone = "") {
  return el("span", `ui6-tag${tone ? ` is-${tone}` : ""}`, text);
}

function icon(text, tone = "clay") {
  return el("b", `ui6-icon is-${tone}`, text);
}

function statusBar() {
  const node = el("div", "phone-status");
  append(node, el("span", "", "09:41"), el("span", "status-icons", "▮▮ ᯤ ▰"));
  return node;
}

function pageRoot(pageId, scenarioId, className, entityId = "") {
  const page = el("main", `ui6-page ${className}`);
  page.dataset.pageId = pageId;
  page.dataset.stateId = scenarioId;
  if (entityId) page.dataset.entityId = entityId;
  page.append(statusBar());
  return page;
}

function miniHeader(title, subtitle, backId, right = null) {
  const header = el("header", "ui6-header");
  if (backId) header.append(button("‹", backId, "ui6-back"));
  const copy = el("div", "ui6-header-copy");
  append(copy, el("h1", "", title), subtitle ? el("span", "", subtitle) : null);
  append(header, copy, right);
  return header;
}

function bottomNav() {
  const nav = material("nav", "ui6-bottom-nav", "C-15-CTL-12");
  nav.setAttribute("aria-label", "C端底部导航");
  [["⌂","主页"],["⌖","找工帮"],["◫","消息"],["◉","我的"]].forEach(([glyph, label]) => {
    const item = el("div", label === "我的" ? "is-active" : "");
    append(item, el("b", "", glyph), el("span", "", label));
    nav.append(item);
  });
  return nav;
}

function stateCard(title, copy, action, id, tone = "") {
  const card = material("section", `ui6-state-card${tone ? ` is-${tone}` : ""}`, id);
  append(card, icon(tone === "danger" ? "!" : tone === "success" ? "✓" : "i", tone === "danger" ? "red" : "sage"));
  const text = el("div"); append(text, el("strong", "", title), el("p", "", copy));
  append(card, text, el("span", "ui6-state-action", action));
  return card;
}

function staticStateCard(title, copy, action, tone = "") {
  const card = el("section", `ui6-state-card${tone ? ` is-${tone}` : ""}`);
  append(card, icon(tone === "danger" ? "!" : "i", tone === "danger" ? "red" : "sage"));
  const text = el("div"); append(text, el("strong", "", title), el("p", "", copy));
  append(card, text, el("span", "ui6-state-action", action));
  return card;
}

function myPage(scenarioId) {
  const incomplete = scenarioId === "profile-incomplete";
  const overdue = scenarioId === "overdue-actions";
  const limited = scenarioId === "account-limited";
  const page = pageRoot("C-15", scenarioId, "ui6-my-page", "USER-CD-0068");
  const scroll = el("div", "ui6-scroll");
  page.append(scroll);

  const hero = el("section", "ui6-profile-hero");
  const top = el("div", "ui6-profile-top");
  const avatar = el("div", "ui6-profile-avatar", "林");
  const identity = el("div", "ui6-profile-identity");
  append(identity, el("h1", "", "林知夏"), el("p", "", incomplete ? "资料完成度 62% · 常用地址待补充" : "把家装成喜欢的样子，也把过程掌握在手里"));
  const badges = el("div", "ui6-profile-badges");
  append(badges, tag("暖家会员", "gold"), tag(incomplete ? "待实名认证" : "已实名", incomplete ? "warn" : "verified"), tag("成都 · 锦江区", "soft"));
  identity.append(badges);
  append(top, avatar, identity, button("设置", "C-15-CTL-01", "ui6-settings"));
  hero.append(top);
  const completion = material("section", "ui6-profile-completion", "C-15-CTL-02", "USER-CD-0068");
  const completionHead = el("div"); append(completionHead, el("strong", "", incomplete ? "再完成 3 项，订单更顺畅" : "个人资料已完善 86%"), el("span", "", incomplete ? "去完善" : "查看资料"));
  const meter = el("div", "ui6-meter"); const fill = el("i"); fill.style.width = incomplete ? "62%" : "86%"; meter.append(fill);
  append(completion, completionHead, meter, el("small", "", incomplete ? "缺少实名认证、常用地址、默认户型" : "已保存实名、地址和常用户型"));
  hero.append(completion);
  scroll.append(hero);

  if (limited) scroll.append(stateCard("账户部分功能暂不可用", "推广中心与大额退款申请已暂停。订单查看、支付与平台客服仍可使用。", "查看限制原因", "C-15-CTL-03", "danger"));
  else if (overdue) scroll.append(stateCard("3 项需要今天处理", "首款将在 2 小时后逾期；卫浴子单中期款已逾期并暂停发货；另有 1 项待验收。", "立即处理", "C-15-CTL-03", "danger"));
  else scroll.append(stateCard("今天有 2 项家装进展", "厨房子单已发货；明日 09:00 周明远师傅上门安装。", "查看全部待办", "C-15-CTL-03", "success"));

  const order = material("section", "ui6-my-orders", "C-15-CTL-04", "MO-240731-016");
  const orderHead = el("div", "ui6-section-head"); append(orderHead, el("h2", "", "我的订单"), el("span", "", "全部订单 ›"));
  order.append(orderHead);
  const statuses = [
    ["¥", "待付款", overdue ? "2" : "1"], ["案", "方案确认中", "1"], ["商", "商家确认中", "1"],
    ["产", "待发货/生产中", "2"], ["装", "待安装", "1"], ["验", "待验收", overdue ? "1" : "0"], ["售", "售后", "1"]
  ];
  const statusGrid = el("div", "ui6-order-shortcuts");
  statuses.forEach(([glyph, label, count]) => { const item=el("div"); append(item, icon(glyph, label === "售后" ? "gold" : "clay"), el("span", "", label), count !== "0" ? el("b", "", count) : null); statusGrid.append(item); });
  order.append(statusGrid);
  scroll.append(order);

  const pay = material("section", "ui6-payment-teaser", "C-15-CTL-05", "SPAY-240731-016-01");
  append(pay, icon("¥", overdue ? "red" : "gold"));
  const payCopy = el("div"); append(payCopy, el("strong", "", overdue ? "阶段款逾期 ¥44,558" : "待支付阶段款 ¥31,758"), el("span", "", overdue ? "中期款逾期已暂停发货 · 进入平台处理" : "30% 首款 · 还剩 12:18:36"));
  append(pay, payCopy, el("span", "ui6-chev", "›"));
  scroll.append(pay);

  const groups = el("section", "ui6-function-groups");
  const blocks = [
    { title: "内容与房屋", items: [
      ["♡", "收藏与最近浏览", "案例 12 · 商品 8", "C-15-CTL-06", "clay"],
      ["量", "量房与测量任务", "2 个进行中", "C-15-CTL-07", "sage"],
      ["工", "找工需求", "1 个派单中", "C-15-CTL-08", "gold"],
      ["址", "地址、户型与资料", incomplete ? "3 项待补充" : "已保存 2 套", "C-15-CTL-11", "blue"]
    ]},
    { title: "权益与支持", items: [
      ["推", "推广中心", limited ? "功能暂受限" : "二级分销 · 独立账本", "C-15-CTL-09", "gold"],
      ["服", "客服与帮助", "退款 · 量房 · 收费投诉", "C-15-CTL-10", "sage"]
    ]}
  ];
  blocks.forEach((block) => {
    const section = el("div", "ui6-function-block"); section.append(el("h2", "", block.title));
    block.items.forEach(([glyph,title,meta,id,tone]) => { const row=material("article","ui6-function-row",id); append(row,icon(glyph,tone),el("div","",null),el("span","ui6-chev","›")); append(row.children[1],el("strong","",title),el("small","",meta)); section.append(row); });
    groups.append(section);
  });
  const assetRoutes = el("div", "ui6-function-block ui6-iafix-routes");
  assetRoutes.append(el("h2", "", "资料与资产设置"));
  [
    ["人", "个人资料", "头像、昵称与签名", "C-15-CTL-13", "clay"],
    ["址", "地址管理", "收货与服务地址", "C-15-CTL-14", "blue"],
    ["房", "房屋档案", "户型与测量历史", "C-15-CTL-15", "sage"],
    ["安", "账户与安全", "授权、设备与注销", "C-15-CTL-16", "gold"]
  ].forEach(([glyph, title, meta, id, tone]) => {
    const row = material("article", "ui6-function-row", id);
    const copy = el("div");
    append(copy, el("strong", "", title), el("small", "", meta));
    append(row, icon(glyph, tone), copy, el("span", "ui6-chev", "›"));
    assetRoutes.append(row);
  });
  groups.append(assetRoutes);
  scroll.append(groups);
  page.append(bottomNav());
  return page;
}

const orderFixtures = {
  due: { id:"MO-240731-016", status:"待支付首款", tone:"danger", merchant:"成都整家严选", title:"L型模块化厨房套装", type:"局改 · 奶咖哑光", amount:"¥105,860", stage:"30% 首款 ¥31,758", node:"24小时内支付 · 剩余 12:18:36", image:images.kitchen },
  production: { id:"MO-240725-011", status:"生产/备货中", tone:"warn", merchant:"蜀居卫浴工厂店", title:"轻法式卫浴整装", type:"整装 · 2 个订单项", amount:"¥36,200", stage:"中期款已支付", node:"镜柜生产完成 72%", image:images.bathroom },
  acceptance: { id:"MO-240620-008", status:"待验收", tone:"success", merchant:"蓉城装配服务", title:"客厅墙板与收纳散件", type:"散件 · 同SKU新任务 SEL-WALL-008", amount:"¥14,680", stage:"20% 尾款 ¥2,936", node:"安装完成 · 自动确认剩 27 天", image:images.living }
};

function orderCard(item, options = {}) {
  const card = options.annotated ? material("article", "ui6-order-card", "C-16-01-CTL-04", item.id) : el("article", "ui6-order-card");
  card.dataset.entityId = item.id;
  const head = el("div", "ui6-order-card-head"); append(head, el("span", "", `主订单 ${item.id}`), tag(item.status, item.tone));
  const body = el("div", "ui6-order-product"); const img=document.createElement("img"); img.src=item.image; img.alt=item.title;
  const copy=el("div"); append(copy,el("small","",item.merchant),el("strong","",item.title),el("span","",item.type)); append(body,img,copy,el("b","",item.amount));
  const progress=el("div","ui6-order-progress"); append(progress,el("strong","",item.stage),el("span","",item.node));
  append(card,head,body,progress);
  if (options.multi) {
    const split = material("section", "ui6-suborder-summary", "C-16-01-CTL-05", "MSO-240731-016-A");
    append(split, el("strong", "", "2 个商家子单"));
    [["成都整家严选","已发货 1/1","success"],["蜀居卫浴工厂店","生产中 72%","warn"]].forEach(([name,status,tone])=>{const row=el("div");append(row,el("span","",name),tag(status,tone));split.append(row);});
    card.append(split);
  }
  const actions=el("div","ui6-order-actions");
  if(options.pay) actions.append(button("去支付", "C-16-01-CTL-06", "ui6-primary-small"));
  if(options.detail) actions.append(button("查看详情", "C-16-01-CTL-07", "ui6-secondary-small"));
  if(options.refund) actions.append(material("span","ui6-refund-chip","C-16-01-CTL-08","RF-260730-019"));
  if(options.refund) actions.lastChild.textContent = options.refund;
  if(actions.children.length) card.append(actions);
  return card;
}

function orderListPage(scenarioId) {
  const page=pageRoot("C-16-01",scenarioId,"ui6-order-list-page","MO-240731-016");
  const scroll=el("div","ui6-scroll"); page.append(scroll);
  scroll.append(miniHeader("我的订单","跨商家履约分别追踪","C-16-01-CTL-01",tag("共 8 单","soft")));
  const search=material("label","ui6-search","C-16-01-CTL-02"); delete search.dataset.controlId; delete search.dataset.interactionStatus; append(search,el("span","","⌕")); const input=el("input");input.type="search";input.placeholder="搜索订单号、商品或商家";input.setAttribute("aria-label","搜索订单");input.dataset.controlId="C-16-01-CTL-02";input.dataset.interactionStatus="interaction-pending";search.append(input);scroll.append(search);
  const filters=material("section","ui6-filter-row","C-16-01-CTL-03"); ["全部","待付款","履约中","待验收","已完成","售后"].forEach((x,i)=>filters.append(tag(x,i===0?"active":"soft"))); scroll.append(filters);
  const list=el("section","ui6-order-list");
  if(scenarioId==="filter-empty") {
    list.append(stateCard("当前筛选没有订单","“已完成 · 最近30天”暂无结果，历史订单不会被删除。","查看全部订单","C-16-01-CTL-10"));
  } else if(scenarioId==="load-failed") {
    list.append(stateCard("订单暂未加载","筛选条件和搜索词已保留，重新加载不会改变订单状态。","重新加载订单","C-16-01-CTL-09","danger"));
  } else if(scenarioId==="multi-merchant-partial") {
    const multi={...orderFixtures.due,status:"部分子单已发货",tone:"warn",stage:"2 个商家 · 3 个订单项",node:"厨房已发货 · 卫浴生产中"};
    list.append(orderCard(multi,{annotated:true,multi:true,detail:true}));
  } else if(scenarioId==="refund-after-sale") {
    const refund={...orderFixtures.acceptance,status:"退款审核中",tone:"danger",stage:"退款申请 RF-260730-019",node:"平台审核中 · 已提交现场照片"};
    list.append(orderCard(refund,{annotated:true,refund:"退款审核中",detail:true}));
    const after={...orderFixtures.production,status:"售后处理中",tone:"warn",stage:"售后 AS-260728-011",node:"商家将在明日 12:00 前回复"}; list.append(orderCard(after,{}));
  } else {
    list.append(orderCard(orderFixtures.due,{annotated:true,pay:true,detail:true}),orderCard(orderFixtures.production,{}),orderCard(orderFixtures.acceptance,{}));
  }
  scroll.append(list);
  return page;
}

const detailStates = {
  "await-first-payment": { title:"待支付 30% 首款", meta:"订单将在 12:18:36 后关闭并释放履约资源", tone:"danger", action:"支付 ¥31,758", phase:0, beforeShip:true },
  "merchant-confirming": { title:"商家履约确认中", meta:"2 个商家已确认 1 个 · 最晚明日 18:00", tone:"warn", action:"等待商家确认", phase:1, beforeShip:true },
  production: { title:"生产与备货中", meta:"厨房已完成质检 · 卫浴镜柜生产 72%", tone:"warn", action:"查看生产进度", phase:2, beforeShip:true },
  "partial-shipped": { title:"部分子单已发货", meta:"厨房 1 个包裹运输中 · 卫浴仍在生产", tone:"info", action:"追踪物流", phase:3, afterShip:true },
  "await-install": { title:"待预约安装", meta:"商品已签收 · 平台安装价 ¥3,680", tone:"info", action:"确认安装预约", phase:4, afterShip:true },
  "await-acceptance": { title:"待验收与尾款", meta:"安装完成 3 天 · 争议/整改会暂停自动确认", tone:"success", action:"验收或申请整改", phase:5, afterShip:true },
  dispute: { title:"整改 / 争议处理中", meta:"自动确认已暂停 · 平台客服 209 跟进", tone:"danger", action:"补充问题证据", phase:5, afterShip:true },
  completed: { title:"订单已完成", meta:"2026-07-28 用户确认 · 协议快照已归档", tone:"success", action:"评价或查看售后", phase:6, afterShip:true },
  "after-sale": { title:"售后处理中", meta:"平台已受理 AS-260728-011 · 等待商家方案", tone:"warn", action:"查看售后进度", phase:6, afterShip:true }
};

function detailHero(state, scenarioId) {
  const hero=el("section",`ui6-detail-hero is-${state.tone}`);
  const title=el("div"); append(title,tag(scenarioId==="completed"?"已完成":"处理中",state.tone),el("h2","",state.title),el("p","",state.meta));
  append(hero,title,el("strong","ui6-detail-total","¥105,860"),el("small","","主订单 MO-240731-016 · 2 个商家 / 3 个订单项"));
  hero.append(el("div","ui6-hero-action",`下一步：${state.action}`));
  return hero;
}

function suborders(scenarioId) {
  const group=material("section","ui6-detail-section ui6-suborders","C-16-02-CTL-02","MO-240731-016");
  const head=el("div","ui6-section-head");append(head,el("h2","","商家子单"),el("span","","分别履约 ›"));group.append(head);
  const partial=scenarioId==="partial-shipped";
  [["整","成都整家严选","MSO-240731-016-A",partial?"已发货":"备货完成",partial?"success":"info"],["蜀","蜀居卫浴工厂店","MSO-240731-016-B",partial?"生产 72%":"生产中","warn"]].forEach(([glyph,name,id,status,tone])=>{const row=el("article","ui6-suborder-row");row.dataset.entityId=id;append(row,icon(glyph,tone==="warn"?"gold":"sage"),el("div","",null),tag(status,tone));append(row.children[1],el("strong","",name),el("small","",`${id} · 安装/物流独立追踪`));group.append(row);});
  return group;
}

function orderItemSection() {
  const section=material("section","ui6-detail-section","C-16-02-CTL-03","OI-240731-016-01");
  const head=el("div","ui6-section-head");append(head,el("h2","","订单项与尺寸快照"),tag("签约只读","verified"));section.append(head);
  const item=el("article","ui6-detail-product");const img=document.createElement("img");img.src=images.kitchen;img.alt="L型模块化厨房套装";const copy=el("div");append(copy,el("strong","","L型模块化厨房套装"),el("span","","奶咖哑光 · 数量 1"),el("small","","SEL-KIT-001 · MS-KIT-001-V1"));append(item,img,copy,el("b","","¥89,301"));section.append(item);
  section.append(el("p","ui6-snapshot-note","测量来源：99元平台量房 · 平台对尺寸负责；同 SKU 再次购买需创建新的 SelectionItem 与 MeasurementTask。"));
  return section;
}

function paymentsSection(scenarioId) {
  const section=material("section","ui6-detail-section","C-16-02-CTL-04","SPAY-240731-016-01");
  const head=el("div","ui6-section-head");append(head,el("h2","","阶段款计划"),tag("后台可配置","soft"));section.append(head);
  const states=detailStates[scenarioId];
  [["30%","¥31,758","主订单生成 · 24小时",states.phase===0?"待支付":"已支付"],["50%","¥52,930","可发货审核后 · 72小时",states.phase<2?"未触发":states.phase===2?"待触发":"已支付"],["20%","¥21,172","安装完成提交验收",states.phase<5?"未触发":states.phase===5?"待支付":"已支付"]].forEach(([ratio,amount,trigger,status],i)=>{const row=el("div",`ui6-stage-row${i===states.phase|| (states.phase===5&&i===2)?" is-current":""}`);append(row,el("b","",ratio),el("div","",null),tag(status,status==="已支付"?"success":status.includes("待")?"warn":"soft"));append(row.children[1],el("strong","",amount),el("span","",trigger));section.append(row);});
  section.append(el("small","ui6-config-note","演示基线：首款逾期关闭订单；中期款逾期暂停发货；尾款在验收时支付，安装完成30天自动确认规则可配置，争议/整改中暂停。"));
  return section;
}

function amountSection() {
  const section=material("section","ui6-detail-section ui6-amount","C-16-02-CTL-05","MO-240731-016");
  const head=el("div","ui6-section-head");append(head,el("h2","","费用明细"),el("span","","已含税"));section.append(head);
  [["商品金额","¥96,500"],["定制加工","¥4,280"],["配送费","¥680"],["平台统一安装费","¥3,680"],["优惠","−¥1,500"],["99元量房抵扣","−¥99"],["非标补差","¥2,319"]].forEach(([k,v])=>{const row=el("div");append(row,el("span","",k),el("b","",v));section.append(row);});
  const total=el("div","ui6-amount-total");append(total,el("strong","","订单总额"),el("b","","¥105,860"));section.append(total);
  return section;
}

function timelineSection(state, scenarioId) {
  const section=material("section","ui6-detail-section","C-16-02-CTL-06","FTL-240731-016");
  const head=el("div","ui6-section-head");append(head,el("h2","","履约时间线"),el("span","","按子单追踪"));section.append(head);
  const steps=["尺寸与方案已确认","商家履约确认","生产 / 备货","物流与签收","预约安装 / 施工","验收与尾款","完成 / 售后"];
  steps.forEach((label,index)=>{const row=el("div",`ui6-timeline-row${index<state.phase?" is-done":index===state.phase?" is-current":""}`);append(row,el("i","",index<state.phase?"✓":String(index+1)),el("div","",null),el("span","",index<state.phase?"已完成":index===state.phase?"当前节点":"待开始"));append(row.children[1],el("strong","",label),el("small","",scenarioId==="dispute"&&index===5?"争议处理中 · 自动确认暂停":index===state.phase?state.meta:"节点记录与责任方可追溯"));section.append(row);});
  return section;
}

function serviceInfo(scenarioId) {
  const wrap=el("section","ui6-info-grid");
  const address=material("article","ui6-info-card","C-16-02-CTL-07");append(address,icon("址","blue"),el("div","",null));append(address.children[1],el("strong","","收货与安装地址"),el("span","","成都市锦江区东大街片区 · 林女士 138****5268"));
  const invoice=material("article","ui6-info-card","C-16-02-CTL-08");append(invoice,icon("票","gold"),el("div","",null));append(invoice.children[1],el("strong","","电子普通发票"),el("span","","个人 · 完成后开具"));
  const agreement=material("article","ui6-info-card","C-16-02-CTL-09");append(agreement,icon("约","sage"),el("div","",null));append(agreement.children[1],el("strong","","协议与确认快照"),el("span","","方案 V2 · 报价 V4 · 责任确认 V1"));
  append(wrap,address,invoice,agreement);
  if(scenarioId==="partial-shipped") {const logistics=material("article","ui6-info-card is-accent","C-16-02-CTL-13");append(logistics,icon("运","blue"),el("div","",null));append(logistics.children[1],el("strong","","厨房子单运输中"),el("span","","顺丰重货 SF1539**** · 明日送达"));wrap.append(logistics);}
  if(scenarioId==="await-install") {const install=material("article","ui6-info-card is-accent","C-16-02-CTL-14");append(install,icon("装","clay"),el("div","",null));append(install.children[1],el("strong","","预约 8月3日 09:00–12:00"),el("span","","安装费 ¥3,680 · 师傅不得线下加价"));wrap.append(install);}
  return wrap;
}

function responsibilitySection(state, scenarioId) {
  const section=material("section","ui6-detail-section ui6-responsibility","C-16-02-CTL-16");
  append(section,el("h2","","收费、质量与责任"));
  [["尺寸","平台99元量房由平台对测量负责"],["商品","商品质量问题由平台先行受理"],["安装","安装质量由师傅负责；安装费平台统一定价"],["加价","禁止师傅线下加价或另行收费，可保留证据投诉"]].forEach(([k,v])=>{const row=el("div");append(row,tag(k,k==="加价"?"danger":"soft"),el("span","",v));section.append(row);});
  const actions=el("div","ui6-detail-actions");
  actions.append(button("联系商家 / 平台客服","C-16-02-CTL-10","ui6-secondary-wide"));
  if(state.beforeShip) actions.append(button("申请退款（平台审核）","C-16-02-CTL-11","ui6-danger-outline"));
  else actions.append(button("发货后退款请联系客服","C-16-02-CTL-12","ui6-danger-outline"));
  if(["await-acceptance","dispute","completed","after-sale"].includes(scenarioId)) actions.append(button(state.action,"C-16-02-CTL-15","ui6-primary-wide"));
  section.append(actions);
  return section;
}

function orderDetailPage(scenarioId) {
  const state=detailStates[scenarioId]||detailStates["await-first-payment"];
  const page=pageRoot("C-16-02",scenarioId,"ui6-order-detail-page","MO-240731-016");
  const scroll=el("div","ui6-scroll");page.append(scroll);
  scroll.append(miniHeader("订单详情","主单聚合 · 子单分别履约","C-16-02-CTL-01",tag("主订单","soft")),detailHero(state,scenarioId));
  const layout=el("div","ui6-detail-layout");
  const main=el("div","ui6-detail-main");append(main,suborders(scenarioId),orderItemSection(),timelineSection(state,scenarioId),serviceInfo(scenarioId));
  const side=el("aside","ui6-detail-side");append(side,paymentsSection(scenarioId),amountSection(),responsibilitySection(state,scenarioId));
  append(layout,main,side);scroll.append(layout);
  return page;
}

function paymentCard(config, controlId, annotatedAction = false) {
  const card=material("article","ui6-payment-card",controlId,config.id);
  const top=el("div","ui6-payment-card-top");append(top,tag(config.ratio,config.tone),el("span","",config.order),tag(config.status,config.tone));
  const amount=el("div","ui6-payment-amount");append(amount,el("strong","",config.amount),el("span","",config.title));
  const details=el("div","ui6-payment-details");[["所属",config.owner],["触发",config.trigger],["截止",config.deadline],["逾期",config.consequence]].forEach(([k,v])=>{const row=el("div");append(row,el("span","",k),el("b","",v));details.append(row);});
  append(card,top,amount,details);
  if(annotatedAction) card.append(button(config.action||"去支付","C-17-CTL-06","ui6-pay-action"));
  return card;
}

function recordRow(glyph,title,meta,amount,id,tone="sage") {
  const row=material("article","ui6-record-row",id);append(row,icon(glyph,tone),el("div","",null),el("b","",amount),el("span","ui6-chev","›"));append(row.children[1],el("strong","",title),el("small","",meta));return row;
}

function paymentCenterPage(scenarioId) {
  const near=scenarioId==="deadline-near";const overdue=scenarioId==="overdue";const empty=scenarioId==="nothing-due";const refund=scenarioId==="refund-processing";
  const page=pageRoot("C-17",scenarioId,"ui6-payment-center-page","SPAY-240731-016-01");const scroll=el("div","ui6-scroll");page.append(scroll);
  scroll.append(miniHeader("支付中心","阶段款、支付与退款记录","C-17-CTL-01",button("帮助","C-17-CTL-11","ui6-help")));
  const summary=material("section","ui6-pay-summary","C-17-CTL-02");
  [["待支付",empty?"¥0":overdue?"¥44,558":"¥84,688",empty?"0 笔":"2 笔"],["临近截止",near?"¥31,758":"¥0",near?"2 小时":"0 笔"],["已逾期",overdue?"¥44,558":"¥0",overdue?"暂停发货":"0 笔"],["本月已支付","¥42,618","3 笔"]].forEach(([label,value,meta],i)=>{const item=el("div",i===2&&overdue?"is-danger":i===1&&near?"is-warn":"");append(item,el("span","",label),el("strong","",value),el("small","",meta));summary.append(item);});scroll.append(summary);
  const filters=material("section","ui6-filter-row","C-17-CTL-03");["待支付","已支付","退款","量房/抵扣"].forEach((x,i)=>filters.append(tag(x,i===0?"active":"soft")));scroll.append(filters);
  const layout=el("div","ui6-pay-layout");const due=el("section","ui6-due-list");const head=el("div","ui6-section-head");append(head,el("h2","",empty?"当前没有待支付":"当前阶段款"),el("span","",empty?"订单均无到期款":"按截止时间排序"));due.append(head);
  if(empty) due.append(stateCard("暂无待支付阶段款","新的阶段款会在订单达到配置触发节点后出现。","返回订单中心","C-17-CTL-12","success"));
  else if(overdue) {
    due.append(paymentCard({id:"SPAY-240725-011-02",ratio:"50%",tone:"danger",order:"MO-240725-011",status:"已逾期",amount:"¥18,100",title:"卫浴子单中期款",owner:"蜀居卫浴工厂店",trigger:"平台审核可发货",deadline:"昨日 18:00",consequence:"暂停发货",action:"查看处理方式"},"C-17-CTL-05",true));
    due.append(staticStateCard("逾期结果已生效","卫浴子单暂停发货；首款订单若逾期会关闭并释放履约资源。","可从右上角帮助联系平台","danger"));
  } else {
    due.append(paymentCard({id:"SPAY-240731-016-01",ratio:"30%",tone:near?"danger":"warn",order:"MO-240731-016",status:near?"2小时后截止":"待支付",amount:"¥31,758",title:"主订单首款",owner:"主单 · 2个商家",trigger:"正式主订单生成",deadline:near?"今天 18:00":"明天 18:00",consequence:"关闭订单并释放资源"},"C-17-CTL-04",true));
    due.append(paymentCard({id:"SPAY-240725-011-02",ratio:"50%",tone:"info",order:"MO-240725-011",status:"待支付",amount:"¥18,100",title:"卫浴子单中期款",owner:"蜀居卫浴工厂店",trigger:"生产完成且审核可发货",deadline:"8月3日 18:00",consequence:"暂停发货"},"C-17-CTL-05"));
  }
  const records=el("section","ui6-records");const rhead=el("div","ui6-section-head");append(rhead,el("h2","","支付与退款记录"),el("span","","不含推广佣金"));records.append(rhead);
  records.append(recordRow("微","微信支付成功","MO-240725-011 · 30%首款 · 7月25日","−¥10,860","C-17-CTL-07","sage"));
  records.append(recordRow("退",refund?"退款处理中":"退款已完成",refund?"RF-260730-019 · 平台审核中":"RF-260618-008 · 原路退回","¥2,499","C-17-CTL-08",refund?"gold":"sage"));
  records.append(recordRow("量","99元量房抵扣资格","MT-KIT-001 · 关联 MO-240731-016","−¥99","C-17-CTL-09","blue"));
  if(refund) records.append(stateCard("部分支付记录未加载","退款摘要已保留。重试只查询记录，不会再次扣款。","重新加载记录","C-17-CTL-10","danger"));
  append(layout,due,records);scroll.append(layout);
  return page;
}

export const ui6aRenderers = {
  "C-15": myPage,
  "C-16-01": orderListPage,
  "C-16-02": orderDetailPage,
  "C-17": paymentCenterPage
};
