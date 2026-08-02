const images = {
  living: "./assets/images/case-living-room.png",
  kitchen: "./assets/images/product-kitchen.png",
  bathroom: "./assets/images/case-bathroom.png"
};

function el(tag, className = "", text = null) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== null) node.textContent = text;
  return node;
}

function append(parent, ...children) { parent.append(...children.filter(Boolean)); return parent; }

function material(tag, className, id, entityId = "") {
  const node = el(tag, className);
  node.dataset.controlId = id;
  node.dataset.interactionStatus = "interaction-pending";
  if (entityId) node.dataset.entityId = entityId;
  return node;
}

function button(label, id, className = "ui6c-button") {
  const node = material("button", className, id);
  node.type = "button";
  node.textContent = label;
  node.setAttribute("aria-disabled", "true");
  return node;
}

function tag(text, tone = "soft") { return el("span", `ui6-tag is-${tone}`, text); }
function icon(text, tone = "clay") { return el("b", `ui6-icon is-${tone}`, text); }

function statusBar() {
  const bar = el("div", "phone-status");
  append(bar, el("span", "", "09:41"), el("span", "status-icons", "▮▮ ᯤ ▰"));
  return bar;
}

function root(pageId, scenarioId, entityId) {
  const page = el("main", "ui6-page ui6c-page");
  page.dataset.pageId = pageId;
  page.dataset.stateId = scenarioId;
  page.dataset.entityId = entityId;
  page.append(statusBar());
  return page;
}

function header(title, subtitle, id, badge = "二级分销") {
  const head = el("header", "ui6-header ui6c-header");
  const copy = el("div", "ui6-header-copy");
  append(copy, el("h1", "", title), el("span", "", subtitle));
  append(head, button("‹", id, "ui6-back"), copy, tag(badge, "gold"));
  return head;
}

function sectionHead(title, meta = "") {
  const node = el("div", "ui6-section-head");
  append(node, el("h2", "", title), meta ? el("span", "", meta) : null);
  return node;
}

function notice(title, copy, tone = "info") {
  const box = el("section", `ui6c-notice is-${tone}`);
  const text = el("div");
  append(text, el("strong", "", title), el("p", "", copy));
  append(box, icon(tone === "danger" ? "!" : tone === "success" ? "✓" : "i", tone === "danger" ? "red" : tone === "success" ? "sage" : "gold"), text);
  return box;
}

function metric(label, value, note = "", tone = "") {
  const item = el("div", `ui6c-metric${tone ? ` is-${tone}` : ""}`);
  append(item, el("span", "", label), el("strong", "", value), note ? el("small", "", note) : null);
  return item;
}

function avatar(text, tone = "clay") { return el("b", `ui6c-avatar is-${tone}`, text); }

function cardImage(src, alt) {
  const img = document.createElement("img");
  img.src = src;
  img.alt = alt;
  return img;
}

function ruleCard(id = null) {
  const card = id ? material("section", "ui6c-card ui6c-rule-card", id, "CRS-260801-V1") : el("section", "ui6c-card ui6c-rule-card");
  card.append(sectionHead("归因与佣金规则", "规则快照 CRS-260801-V1"));
  const fixed = el("div", "ui6c-rule-line is-fixed");
  append(fixed, tag("已确定", "success"), el("div", "", null));
  append(fixed.children[1], el("strong", "", "首次有效绑定 90 天"), el("p", "", "有效期从首次有效绑定成功起计算。"));
  const demo = el("div", "ui6c-rule-line");
  append(demo, tag("演示基线", "gold"), el("div", "", null));
  append(demo.children[1], el("strong", "", "一级 5% · 二级 2%"), el("p", "", "90天内不覆盖、自购不计佣、跨商品仅限可推广商品；比例、口径及过期覆盖均由后台配置并待最终确认。"));
  append(card, fixed, demo);
  return card;
}

const homeStates = {
  earnings: { limited: false, total: "¥12,860.40", settling: "¥2,326.50", available: "¥1,248.00", clawback: "¥0.00" },
  "new-empty": { limited: false, total: "¥0.00", settling: "¥0.00", available: "¥0.00", clawback: "¥0.00" },
  "clawback-limited": { limited: true, total: "¥12,860.40", settling: "¥486.00", available: "¥0.00", clawback: "¥326.40" }
};

function homeHero(state, scenarioId) {
  const hero = el("section", `ui6c-wallet-hero${state.limited ? " is-limited" : ""}`);
  const intro = material("div", "ui6c-wallet-intro", "C-20-01-CTL-02", "CRS-260801-V1");
  append(intro, tag(state.limited ? "账户部分受限" : "推广员 · 正常", state.limited ? "danger" : "success"), el("h2", "", "林知夏的推广账户"), el("p", "", "推广员 P-0068 · 仅一级 / 二级关系 · 规则版本 V1.0"));
  const stats = material("div", "ui6c-metric-grid", "C-20-01-CTL-03", "CLE-SUMMARY-0068");
  append(stats, metric("累计佣金", state.total), metric("待结算", state.settling), metric("可提现", state.available, state.limited ? "暂不可提现" : "可进入账户"), metric("待追偿", state.clawback, state.limited ? "需人工处理" : "无追偿" , state.limited ? "danger" : ""));
  append(hero, intro, stats);
  if (scenarioId === "clawback-limited") hero.append(material("div", "ui6c-hero-alert", "C-20-01-CTL-09", "CR-260801-003"));
  if (scenarioId === "clawback-limited") append(hero.lastElementChild, el("strong", "", "退款后余额不足形成待追偿 ¥326.40"), el("span", "", "未来佣金优先抵扣并进入人工处理，不会从外部账户自动扣款。"));
  return hero;
}

function homeShortcuts() {
  const grid = el("section", "ui6c-shortcuts");
  [["推","推广素材","案例 / 商品 / 海报","C-20-01-CTL-04","sage"],["队","我的团队","一级 36 · 二级 82","C-20-01-CTL-05","gold"],["单","推广订单","近30天 18 笔","C-20-01-CTL-06","blue"],["账","佣金账户","余额与提现","C-20-01-CTL-07","clay"]].forEach(([i,t,d,id,tone]) => {
    const item = material("article", "ui6c-shortcut", id);
    const copy = el("div"); append(copy, el("strong", "", t), el("small", "", d));
    append(item, icon(i,tone), copy, el("span", "ui6-chev", "›")); grid.append(item);
  });
  return grid;
}

function recentOrders(scenarioId) {
  const card = el("section", "ui6c-card"); card.append(sectionHead("近 30 天推广订单", scenarioId === "new-empty" ? "暂无数据" : "18 笔 · 净商品实付 ¥46,530"));
  if (scenarioId === "new-empty") {
    const empty = el("div", "ui6c-empty"); append(empty, icon("芽","sage"), el("h3","","从第一份合规素材开始"), el("p","","选择平台标记为可推广的案例或商品，分享前可预览归因规则。"), button("去选择推广素材","C-20-01-CTL-08","ui6c-primary")); card.append(empty); return card;
  }
  const order = material("article", "ui6c-order-row", "C-20-01-CTL-08", "PO-260728-018");
  append(order, cardImage(images.kitchen,"L型模块化厨房推广订单"), el("div","",null), tag(scenarioId === "clawback-limited" ? "退款冲减" : "冻结中", scenarioId === "clawback-limited" ? "danger" : "gold"), el("span","ui6-chev","›"));
  append(order.children[1], el("strong","","L型模块化厨房 · 一级订单"), el("span","","用户 李** · PO-260728-018"), el("small","",scenarioId === "clawback-limited" ? "退款后净商品实付 ¥14,460.00 · 佣金 ¥723.00" : "净商品实付 ¥18,960.00 · 预计佣金 ¥948.00")); card.append(order);
  return card;
}

function promotionHomePage(scenarioId) {
  const state = homeStates[scenarioId] || homeStates.earnings;
  const page = root("C-20-01", scenarioId, "PROMOTION-ACCOUNT-0068");
  const scroll = el("div", "ui6-scroll ui6c-scroll"); page.append(scroll);
  append(scroll, header("推广中心", "二级分销收益与关系总览", "C-20-01-CTL-01"), homeHero(state, scenarioId));
  if (scenarioId === "clawback-limited") scroll.append(notice("账户提现已暂停", "待追偿金额需优先由未来佣金冲抵；最终追偿政策待业务确认，可发起人工申诉。", "danger"));
  append(scroll, homeShortcuts(), recentOrders(scenarioId), ruleCard());
  if (scenarioId === "clawback-limited") scroll.append(button("申请账户与追偿复核", "C-20-01-CTL-10", "ui6c-outline-danger"));
  return page;
}

const materialStates = {
  materials: { tone:"success", title:"可生成并分享", copy:"该整装商品已开启推广资格", blocked:false },
  "ineligible-offline": { tone:"danger", title:"商品已下架，不可推广", copy:"资格快照 PPE-KIT-NA-20 已失效，可选择替代商品", blocked:true },
  "generation-failed": { tone:"danger", title:"素材生成失败", copy:"错误 PM-GEN-503 · 已保留内容、格式与合规版本", blocked:true },
  "compliance-updated": { tone:"gold", title:"合规文案已更新", copy:"旧素材仅可查看，重新生成后才可继续分享", blocked:true }
};

function productPicker(state, scenarioId) {
  const card = el("section","ui6c-card");
  const filters = material("div","ui6c-chip-row","C-20-02-CTL-02");
  ["案例","整装","局改","散件"].forEach((name,index) => filters.append(tag(name,index===1 ? "active":"soft")));
  card.append(sectionHead("选择可推广内容","平台资格随内容版本校验"),filters);
  const product = material("article",`ui6c-product-card${state.blocked ? " is-blocked":""}`,"C-20-02-CTL-03","PPE-KIT-NA-20");
  append(product,cardImage(images.kitchen,"奶油胡桃 L 型模块化厨房"),el("div","",null));
  append(product.children[1],tag(scenarioId === "ineligible-offline" ? "不可推广":"可推广","success"),el("h3","","奶油胡桃 L 型模块化厨房"),el("p","","整装 · 适配 8–14㎡ · 成都 21 日交付"),el("strong","","¥68,800 起"));
  const eligibility = material("div","ui6c-eligibility","C-20-02-CTL-04","PPE-KIT-NA-20");
  append(eligibility,tag(state.title,state.tone),el("span","",state.copy));
  append(card,product,eligibility); return card;
}

function materialStudio(state, scenarioId) {
  const card = el("section","ui6c-card ui6c-studio");
  const formats = material("div","ui6c-format-tabs","C-20-02-CTL-05");
  [["海报","1080×1440"],["小程序卡","微信内打开"],["链接","带归因参数"],["二维码","适合线下"]].forEach(([a,b],i)=>{const item=el("div",i===0?"is-active":"");append(item,el("strong","",a),el("small","",b));formats.append(item);});
  const preview = material("figure","ui6c-poster","C-20-02-CTL-06","PM-260801-KIT-01");
  append(preview,cardImage(images.kitchen,"模块化厨房推广海报预览"),el("figcaption","",null));
  append(preview.lastElementChild,tag("爱家装严选","gold"),el("h3","","奶油胡桃模块化厨房"),el("p","","方案、商品与平台服务真实可查"),el("strong","","¥68,800 起"),el("small","","分享不代表收益承诺 · 以实际订单和规则为准"));
  const channel = material("div","ui6c-channel-row","C-20-02-CTL-08"); ["微信好友","朋友圈","复制链接"].forEach(x=>channel.append(tag(x,"soft")));
  append(card,sectionHead("素材工作台","合规版本 COPY-2026.08.01"),formats,preview,channel);
  if (scenarioId === "generation-failed") card.append(notice("生成服务暂不可用","使用原幂等键查询或重试，不会重复创建二维码与链接。","danger"));
  if (scenarioId === "compliance-updated") card.append(notice("旧版合规文案已停用","新文案增加“不承诺收益”和规则版本信息，旧素材可追溯但不可分享。","info"));
  const actions=el("div","ui6c-actions");
  if (scenarioId === "generation-failed") actions.append(button("按原任务重试","C-20-02-CTL-11","ui6c-primary"));
  else if (scenarioId === "compliance-updated") actions.append(button("重新生成合规素材","C-20-02-CTL-10","ui6c-primary"));
  else actions.append(button(state.blocked ? "当前内容不可生成":"生成合规素材","C-20-02-CTL-07","ui6c-primary"));
  card.append(actions); return card;
}

function promotionMaterialPage(scenarioId) {
  const state=materialStates[scenarioId]||materialStates.materials;
  const page=root("C-20-02",scenarioId,"PM-DRAFT-260801-KIT"); const scroll=el("div","ui6-scroll ui6c-scroll");page.append(scroll);
  append(scroll,header("推广素材与邀请","从可推广内容生成合规素材","C-20-02-CTL-01","素材工作台"),productPicker(state,scenarioId));
  const layout=el("div","ui6c-two-column");append(layout,materialStudio(state,scenarioId),ruleCard("C-20-02-CTL-09"));scroll.append(layout);return page;
}

const teamStates={
  "two-level":{first:36,second:82,note:"两级关系正常",mode:"normal"},
  "first-level-only":{first:12,second:0,note:"暂无二级成员",mode:"normal"},
  expiring:{first:36,second:82,note:"3 个关系 7 天内到期",mode:"expiring"},
  "relationship-dispute":{first:35,second:82,note:"1 个关系复核中",mode:"dispute"},
  "empty-team":{first:0,second:0,note:"尚未建立推广关系",mode:"empty"}
};

function teamMember(name,level,source,expiry,amount,tone="success"){
  const row=el("article","ui6c-member");
  row.dataset.entityId=`PR-260501-0068-${level}`;
  append(row,avatar(name.slice(0,1),level==="01"?"sage":"gold"),el("div","",null),tag(level==="01"?"一级":"二级",tone));
  append(row.children[1],el("strong","",name),el("span","",`关系 PR-260501-0068-${level} · ${source}`),el("small","",`${expiry} · 贡献 ${amount}`));return row;
}

function teamPage(scenarioId){
  const state=teamStates[scenarioId]||teamStates["two-level"];const page=root("C-20-03",scenarioId,"TEAM-0068");const scroll=el("div","ui6-scroll ui6c-scroll");page.append(scroll);
  append(scroll,header("我的团队","只展示一级和二级推广关系","C-20-03-CTL-01","隐私脱敏"));
  const summary=el("section","ui6c-team-hero");append(summary,metric("一级成员",String(state.first),"本人直接邀请"),metric("二级成员",String(state.second),"由一级成员邀请"),el("p","",state.note));scroll.append(summary);
  if(state.mode==="expiring")scroll.append(notice("关系即将到期","首次有效绑定90天为已确定规则；到期后的覆盖规则仍待后台配置。","info"));
  if(state.mode==="dispute")scroll.append(notice("关系复核中","用户不能自行改绑，平台正在核对首次有效触点与规则快照。","danger"));
  const card=material("section","ui6c-card","C-20-03-CTL-04","TEAM-0068");const tabs=material("div","ui6c-team-tabs","C-20-03-CTL-02");append(tabs,tag(`一级 ${state.first}`,"active"),tag(`二级 ${state.second}`,"soft"));
  const search=material("div","ui6c-search","C-20-03-CTL-03");append(search,el("span","","⌕"),el("span","","搜索脱敏昵称 / 关系编号"));append(card,sectionHead("成员关系","不提供第三级"),tabs,search);
  if(state.mode==="empty") {const empty=el("div","ui6c-empty");append(empty,icon("人","sage"),el("h3","","团队还是空的"),el("p","","邀请好友完成首次有效绑定，关系有效期为90天。"),button("生成邀请素材","C-20-03-CTL-09","ui6c-primary"));card.append(empty);} else {
    card.append(teamMember("李**","01","微信小程序卡片","有效至 8月29日", "¥2,460.00",state.mode==="dispute"?"danger":"success"));
    if(state.second>0)card.append(teamMember("周**","02","由李**邀请",state.mode==="expiring"?"还有 5 天到期":"有效至 9月16日","¥686.40",state.mode==="expiring"?"gold":"success"));
  }
  scroll.append(card);
  const detail=el("section","ui6c-card ui6c-relation-detail");detail.append(sectionHead("关系可追溯","仅本人可见必要字段"));
  const source=material("div","ui6c-detail-row","C-20-03-CTL-05","AT-260501-WX-001");append(source,el("span","","首次有效触点"),el("strong","","微信小程序卡片 · 5月31日 20:18"));
  const expiry=material("div","ui6c-detail-row","C-20-03-CTL-06","CRS-260801-V1");append(expiry,el("span","","有效期"),el("strong","","90天 · 不自动续期"));
  const contribution=material("div","ui6c-detail-row","C-20-03-CTL-07","PO-TEAM-0068");append(contribution,el("span","","团队贡献"),el("strong","","近30天 18 单 · ¥3,146.40"));
  append(detail,source,expiry,contribution,button("关系有误，申请平台复核","C-20-03-CTL-08","ui6c-secondary"),button("查看隐私与脱敏说明","C-20-03-CTL-10","ui6c-text"));scroll.append(detail);return page;
}

const ledgerStates={
  estimated:{status:"预计佣金",tone:"info",amount:"¥948.00",base:"¥18,960.00",rate:"5%",copy:"订单履约中，暂未进入冻结期"},
  frozen:{status:"冻结中",tone:"gold",amount:"¥948.00",base:"¥18,960.00",rate:"5%",copy:"订单已完成，等待售后观察期结束"},
  settleable:{status:"可结算",tone:"success",amount:"¥948.00",base:"¥18,960.00",rate:"5%",copy:"观察期已结束，可转入佣金账户"},
  "refund-deduction":{status:"退款冲减",tone:"danger",amount:"¥723.00",base:"¥14,460.00",rate:"5%",copy:"退款 ¥4,500.00，佣金冲减 ¥225.00"},
  "attribution-dispute":{status:"归因争议",tone:"danger",amount:"¥948.00",base:"¥18,960.00",rate:"5%",copy:"佣金冻结，平台复核首次有效触点"},
  "load-failed":{status:"数据加载失败",tone:"danger",amount:"—",base:"—",rate:"—",copy:"保留最近账本快照与当前筛选"}
};

function ledgerPage(scenarioId){
  const state=ledgerStates[scenarioId]||ledgerStates.estimated;const page=root("C-20-04",scenarioId,"PO-260728-018");const scroll=el("div","ui6-scroll ui6c-scroll");page.append(scroll);
  append(scroll,header("推广订单与佣金","归因、基数与账本全程可追溯","C-20-04-CTL-01","佣金明细"));
  const filters=material("div","ui6c-chip-row","C-20-04-CTL-02");["全部","预计","冻结","可结算","冲减","已结算"].forEach((x,i)=>filters.append(tag(x,i===0?"active":"soft")));scroll.append(filters);
  if(scenarioId==="load-failed"){append(scroll,notice("订单与账本暂时无法加载","最近快照生成于 8月1日 09:18。重试保留当前筛选。","danger"),button("重新加载","C-20-04-CTL-11","ui6c-primary"));return page;}
  const order=material("section","ui6c-card ui6c-ledger-order","C-20-04-CTL-03","PO-260728-018");
  append(order,sectionHead("推广订单 PO-260728-018","主单 MO-240728-061"),el("div","ui6c-order-title",null));append(order.lastElementChild,cardImage(images.kitchen,"模块化厨房订单"),el("div","",null),tag(state.status,state.tone));append(order.lastElementChild.children[1],el("h3","","奶油胡桃 L 型模块化厨房"),el("p","","被推广用户 李** · 一级关系 · 7月28日下单"),el("small","","平台标记可推广商品 · 下单时资格快照已保存"));
  const attribution=material("div","ui6c-ledger-line","C-20-04-CTL-04","AT-260501-WX-001");append(attribution,el("span","","归因来源"),el("strong","","首次有效触点 · 微信小程序卡片"));
  const eligibility=material("div","ui6c-ledger-line","C-20-04-CTL-05","PPE-KIT-NA-20");append(eligibility,el("span","","推广资格"),el("strong","","可推广 · 跨商品规则已匹配"));
  append(order,attribution,eligibility);scroll.append(order);
  const calc=el("section","ui6c-card ui6c-calculation");calc.append(sectionHead("佣金计算","金额四舍五入到分"));
  const base=material("div","ui6c-calc-row","C-20-04-CTL-06","PO-260728-018");append(base,el("span","","退款后净商品实付"),el("strong","",state.base));
  const excluded=el("div","ui6c-excluded");append(excluded,tag("不计入","soft"),el("span","","配送 ¥600 · 安装 ¥2,400 · 量房 ¥99"));
  const rate=material("div","ui6c-formula","C-20-04-CTL-07","CRS-260801-V1");append(rate,el("strong","",`${state.base} × ${state.rate}`),el("span","","="),el("b","",state.amount));append(calc,base,excluded,rate,el("p","ui6c-caption","一级 5% / 二级 2% 及净商品实付口径均为 V1 演示基线，后台可配置且待业务最终确认。"));
  if(scenarioId==="refund-deduction"){const deduction=material("div","ui6c-deduction","C-20-04-CTL-09","CLE-260728-018-D");append(deduction,el("strong","","退款冲减 −¥225.00"),el("span","","原佣金 ¥948.00 保留为历史账本项，新增负向冲减，不覆盖原记录。"));calc.append(deduction);}scroll.append(calc);
  const timeline=material("section","ui6c-card ui6c-ledger-timeline","C-20-04-CTL-08","CLE-260728-018-E");timeline.append(sectionHead("佣金状态时间线",state.copy));["归因成立","预计佣金","订单完成","售后观察期","可结算 / 冲减"].forEach((x,i)=>{const row=el("div",i<3?"is-done":i===3?"is-current":"");append(row,el("i","",i<3?"✓":String(i+1)),el("span","",x));timeline.append(row);});scroll.append(timeline);
  const actions=el("div","ui6c-actions");actions.append(scenarioId==="attribution-dispute"?button("提交归因争议材料","C-20-04-CTL-10","ui6c-outline-danger"):button("查看归因规则解释","C-20-04-CTL-10","ui6c-secondary"));if(scenarioId==="settleable")actions.append(button("进入佣金账户","C-20-04-CTL-12","ui6c-primary"));scroll.append(actions);return page;
}

const walletStates={
  withdrawable:{available:"¥1,248.00",frozen:"¥2,326.50",clawback:"¥0.00",status:"可提现",tone:"success",amount:"1,000.00",blocked:false},
  "below-minimum":{available:"¥86.40",frozen:"¥420.00",clawback:"¥0.00",status:"低于 ¥100 门槛",tone:"gold",amount:"86.40",blocked:true},
  processing:{available:"¥248.00",frozen:"¥2,326.50",clawback:"¥0.00",status:"提现处理中",tone:"info",amount:"1,000.00",blocked:true},
  "arrival-failed":{available:"¥1,248.00",frozen:"¥2,326.50",clawback:"¥0.00",status:"到账失败",tone:"danger",amount:"1,000.00",blocked:true},
  "account-abnormal":{available:"¥1,248.00",frozen:"¥2,326.50",clawback:"¥0.00",status:"账户异常",tone:"danger",amount:"",blocked:true},
  "clawback-shortfall":{available:"¥0.00",frozen:"¥486.00",clawback:"¥326.40",status:"存在待追偿",tone:"danger",amount:"",blocked:true}
};

function walletPage(scenarioId){
  const state=walletStates[scenarioId]||walletStates.withdrawable;const page=root("C-20-05",scenarioId,"WA-0068-WX");const scroll=el("div","ui6-scroll ui6c-scroll");page.append(scroll);
  append(scroll,header("佣金账户与提现","佣金资金与提现记录独立管理","C-20-05-CTL-01","资金账户"));
  const hero=material("section",`ui6c-account-hero is-${state.tone}`,"C-20-05-CTL-02","CLE-WALLET-0068");append(hero,tag(state.status,state.tone),metric("可提现余额",state.available,"已扣除不可用金额"),el("div","ui6c-account-sub",null));append(hero.lastElementChild,metric("冻结",state.frozen),metric("待追偿",state.clawback));scroll.append(hero);
  if(scenarioId==="clawback-shortfall")scroll.append(material("section","ui6c-notice is-danger","C-20-05-CTL-12","CR-260801-003"));
  if(scenarioId==="clawback-shortfall")append(scroll.lastElementChild,icon("!","red"),el("div","",null)),append(scroll.lastElementChild.lastElementChild,el("strong","","余额不足，形成待追偿 ¥326.40"),el("p","","优先抵扣未来佣金并进入人工处理，最终追偿政策待确认。"));
  const layout=el("div","ui6c-two-column");const form=el("section","ui6c-card ui6c-withdraw-form");form.append(sectionHead("发起提现","当前为界面演示，不会提交"));
  const accounts=material("div","ui6c-account-choice","C-20-05-CTL-03","WA-0068-WX");append(accounts,avatar("微","sage"),el("div","",null),tag(scenarioId==="account-abnormal"?"待审核":"已验证",scenarioId==="account-abnormal"?"danger":"success"));append(accounts.children[1],el("strong","","微信零钱 · 林*夏"),el("small","",scenarioId==="account-abnormal"?"实名信息需平台复核":"收款账户 WA-0068-WX"));form.append(accounts);
  if(scenarioId==="account-abnormal")form.append(button("补充账户材料并申请审核","C-20-05-CTL-04","ui6c-outline-danger"));else form.append(button("管理收款账户","C-20-05-CTL-04","ui6c-text"));
  const amount=material("label","ui6c-amount-field","C-20-05-CTL-05","WR-DRAFT-0068");append(amount,el("span","","提现金额"),el("div","",null));append(amount.lastElementChild,el("b","","¥"),el("strong","",state.amount||"0.00"),button("全部","C-20-05-CTL-06","ui6c-text"));form.append(amount);
  const fee=material("div","ui6c-fee-lines","C-20-05-CTL-07","CRS-260801-V1");[["申请金额",state.amount?`¥${state.amount}`:"¥0.00"],["平台手续费","¥0.00（演示）"],["税费","按身份和实际法规处理"],["预计到账","1—7 个工作日（演示）"]].forEach(([a,b])=>{const row=el("div");append(row,el("span","",a),el("strong","",b));fee.append(row);});form.append(fee);
  form.append(button(state.blocked?state.status:"确认提现","C-20-05-CTL-08",state.blocked?"ui6c-disabled":"ui6c-primary"));layout.append(form);
  const side=el("aside","ui6c-side");
  if(scenarioId==="arrival-failed"){append(side,notice("微信零钱到账失败","原请求 WR-260731-009 未重复扣减余额，请先核对账户再重试。","danger"),button("核对后重试原请求","C-20-05-CTL-10","ui6c-primary"));}
  if(scenarioId==="account-abnormal")append(side,notice("账户审核未通过","姓名与实名账户信息不一致，资金不会被转出。","danger"),button("申请平台复核","C-20-05-CTL-11","ui6c-outline-danger"));
  const rules=material("section","ui6c-card ui6c-withdraw-rules","C-20-05-CTL-13","CRS-260801-V1");append(rules,sectionHead("提现演示规则","全部后台可配置"),el("p","","最低提现 ¥100 · 平台手续费 ¥0 · 预计 1—7 个工作日到账 · 税费按实际法规及身份处理。"),el("small","","这些数值是 V1 演示基线，不代表永久政策。"));side.append(rules);
  const history=material("section","ui6c-card ui6c-history","C-20-05-CTL-09","WR-260731-009");history.append(sectionHead("提现记录","仅本人可见"));const row=el("div");append(row,el("div","",null),el("strong","","¥1,000.00"),tag(scenarioId==="processing"?"处理中":scenarioId==="arrival-failed"?"到账失败":"已到账",scenarioId==="arrival-failed"?"danger":scenarioId==="processing"?"info":"success"));append(row.children[0],el("strong","","微信零钱 · WR-260731-009"),el("small","","7月31日 09:20 · 账户尾号已脱敏"));history.append(row);side.append(history,button("提现与资金帮助","C-20-05-CTL-14","ui6c-text"));layout.append(side);scroll.append(layout);return page;
}

export const ui6b2Renderers={
  "C-20-01":promotionHomePage,
  "C-20-02":promotionMaterialPage,
  "C-20-03":teamPage,
  "C-20-04":ledgerPage,
  "C-20-05":walletPage
};
