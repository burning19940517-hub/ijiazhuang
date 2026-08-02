const images = {
  kitchen: "./assets/images/product-kitchen.png",
  living: "./assets/images/case-living-room.png",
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

function button(label, id, className = "tui-button") {
  const node = material("button", className, id);
  node.type = "button";
  node.setAttribute("aria-disabled", "true");
  node.textContent = label;
  return node;
}

function tag(text, tone = "") { return el("span", `tui-tag${tone ? ` is-${tone}` : ""}`, text); }

function statusBar() {
  const bar = el("div", "phone-status tui-status");
  append(bar, el("span", "", "09:41"), el("span", "status-icons", "▮▮ ᯤ ▰"));
  return bar;
}

function root(pageId, scenarioId, entityId, title = "", subtitle = "", backId = "") {
  const page = el("main", "tui-page");
  page.dataset.pageId = pageId;
  page.dataset.stateId = scenarioId;
  page.dataset.entityId = entityId;
  page.append(statusBar());
  if (title) {
    const header = el("header", "mini-header tui-header");
    const copy = el("div", "header-title");
    append(copy, el("strong", "", title), el("span", "", subtitle));
    append(header, backId ? button("‹", backId, "icon-button") : el("span", "icon-button tui-spacer", ""), copy, el("b", "tui-brand", "师傅端"));
    page.append(header);
  }
  const scroll = el("div", "tui-scroll");
  page.append(scroll);
  return { page, scroll };
}

function section(title, eyebrow = "") {
  const node = el("section", "tui-card");
  const head = el("div", "tui-section-head");
  append(head, el("h2", "", title), eyebrow ? el("span", "", eyebrow) : null);
  node.append(head);
  return node;
}

function notice(title, copy, tone = "info") {
  const node = el("div", `tui-notice is-${tone}`);
  append(node, el("b", "", tone === "danger" ? "!" : tone === "success" ? "✓" : tone === "warning" ? "!" : "i"));
  const content = el("div"); append(content, el("strong", "", title), el("p", "", copy)); append(node, content);
  return node;
}

function metric(value, label, tone = "") {
  const node = el("div", `tui-metric${tone ? ` is-${tone}` : ""}`);
  append(node, el("strong", "", value), el("span", "", label)); return node;
}

function row(label, value, helper = "") {
  const node = el("div", "tui-kv");
  const copy = el("div"); append(copy, el("span", "", label), helper ? el("small", "", helper) : null);
  append(node, copy, el("strong", "", value)); return node;
}

function bottom(primary, primaryId, secondary = "", secondaryId = "") {
  const bar = el("div", "tui-bottom-action");
  if (secondary) bar.append(button(secondary, secondaryId, "tui-secondary"));
  bar.append(button(primary, primaryId, "tui-primary")); return bar;
}

function workerNav(active) {
  const nav = el("nav", "tui-worker-nav"); nav.setAttribute("aria-label", "师傅端一级导航");
  const items = [["▦","工作台","T-02-CTL-11"],["▤","订单","T-02-CTL-12"],["◫","消息","T-02-CTL-14"],["◉","我的","T-02-CTL-15"]];
  items.forEach(([icon,label,id]) => { const item = material("div", `tui-nav-item${label === active ? " is-active" : ""}`, id); append(item, el("b", "", icon), el("span", "", label)); nav.append(item); });
  return nav;
}

const loginStates = {
  "first-login": { eyebrow: "服务者身份", title: "把好手艺，交给更多家庭", copy: "平台定向派单 · 统一定价 · 履约有记录", tone: "", primary: "微信一键登录", secondary: "手机号登录" },
  "certified-return": { eyebrow: "欢迎回来", title: "周明远师傅，今天有 3 项待办", copy: "实名与柜体安装技能已认证 · 成都服务中", tone: "success", primary: "继续进入工作台", secondary: "切换其他账号" },
  "account-limited": { eyebrow: "账号受限", title: "接单权限已暂停", copy: "限制编号 WR-260801-018 · 需核对一笔额外收费投诉", tone: "danger", primary: "联系平台申诉", secondary: "查看受限说明" },
  "login-failed": { eyebrow: "连接未完成", title: "暂时无法登录师傅端", copy: "网络响应超时，账号资料与上次入口不会丢失", tone: "warning", primary: "重试登录", secondary: "手机号登录" }
};

function loginPage(scenarioId) {
  const state = loginStates[scenarioId] || loginStates["first-login"];
  const { page, scroll } = root("T-01-01", scenarioId, "AUTH-WK-0236");
  page.classList.add("tui-login-page");
  const hero = el("section", `tui-login-hero${state.tone ? ` is-${state.tone}` : ""}`);
  append(hero, el("div", "tui-worker-logo", "匠"), tag(state.eyebrow, state.tone), el("h1", "", state.title), el("p", "", state.copy));
  if (scenarioId === "certified-return") {
    const identity = el("article", "tui-return-card"); identity.dataset.entityId = "WK-CD-0236";
    append(identity, el("div", "tui-avatar", "周"), el("div", "", null), tag("认证有效", "success"));
    append(identity.children[1], el("strong", "", "周明远 · 周*远"), el("span", "", "138****2619 · 上次登录 今天 07:18")); hero.append(identity);
  }
  scroll.append(hero);
  if (scenarioId === "account-limited") scroll.append(notice("公开资料不受影响，接单已暂停", "限制期间不可接受新派单；平台复核完成前请勿重复注册。", "danger"));
  if (scenarioId === "login-failed") scroll.append(notice("已保留身份线索", "重试将复用同一请求，不会重复创建师傅账号。", "warning"));
  const card = section("进入师傅端", "手机号与证件仅脱敏展示"); card.classList.add("tui-login-card");
  if (scenarioId === "account-limited") {
    append(card, button(state.primary, "T-01-01-CTL-10", "tui-primary"));
  } else if (scenarioId === "login-failed") {
    append(card, button(state.primary, "T-01-01-CTL-09", "tui-primary"), button(state.secondary, "T-01-01-CTL-02", "tui-secondary"));
  } else {
    append(card, button(state.primary, scenarioId === "certified-return" ? "T-01-01-CTL-08" : "T-01-01-CTL-01", "tui-primary"), button(state.secondary, "T-01-01-CTL-02", "tui-secondary"));
  }
  const consent = material("div", "tui-consent", "T-01-01-CTL-04");
  append(consent, el("span", "tui-check", "✓"), el("span", "", "我已阅读并同意师傅服务协议与隐私政策"));
  const consentLinks = el("div", "tui-actions");
  append(consentLinks, button("《师傅服务协议》", "T-01-01-CTL-05", "tui-text"), button("《隐私政策》", "T-01-01-CTL-06", "tui-text"));
  card.append(consent, consentLinks);
  const identityGuide = material("div", "tui-identity-guide", "T-01-01-CTL-03");
  identityGuide.innerHTML = "<b>身份与隐私</b><span>登录后按实际任务申请定位、相机等权限；用户端不会公开手机号、微信或精确实时位置。</span>";
  card.append(identityGuide, button("我是用户，切换到用户端", "T-01-01-CTL-07", "tui-link-button"));
  scroll.append(card, el("p", "tui-footnote", "爱家装 · 装配式装修服务平台　客服电话 400-028-6628"));
  return page;
}

const applicationStates = {
  "new-application": { step: 1, title: "完成实名信息", copy: "预计 8 分钟，支持随时保存草稿", tone: "", issue: "" },
  "draft-saved": { step: 3, title: "继续完善作品与服务能力", copy: "草稿保存于今天 08:16，证件有效期已重新校验", tone: "success", issue: "已恢复 12 项资料" },
  "ocr-failed": { step: 1, title: "身份证人像面识别失败", copy: "画面反光，其他已填资料仍在草稿中", tone: "warning", issue: "请重新拍摄，确保四角完整" },
  "qualification-missing": { step: 2, title: "水电维修缺少必需资质", copy: "可补充低压电工作业证，或移除水电维修工种", tone: "warning", issue: "1 项资质阻断提交" },
  "area-conflict": { step: 4, title: "服务范围与排班存在冲突", copy: "周三晚间从双流到锦江预计无法准时到达", tone: "warning", issue: "建议缩小半径或调整时段" },
  "validation-blocked": { step: 5, title: "还有 3 项需要处理", copy: "实名有效期、收款主体、协议版本未通过", tone: "danger", issue: "提交被阻断，草稿已保留" }
};

function stepper(current) {
  const wrap = material("div", "tui-stepper", "T-01-02-CTL-01");
  ["实名","技能","作品","服务","结算"].forEach((label,index) => { const item = el("div", `${index + 1 < current ? "is-done" : index + 1 === current ? "is-current" : ""}`); append(item, el("b", "", index + 1 < current ? "✓" : String(index + 1)), el("span", "", label)); wrap.append(item); });
  return wrap;
}

function uploadTile(icon, title, sub, id = "", tone = "") {
  const tile = id ? material("article", `tui-upload${tone ? ` is-${tone}` : ""}`, id) : el("article", `tui-upload${tone ? ` is-${tone}` : ""}`);
  append(tile, el("b", "", icon), el("div", "", null), el("span", "", tone ? "需处理" : "已添加"));
  append(tile.children[1], el("strong", "", title), el("small", "", sub)); return tile;
}

function applicationPage(scenarioId) {
  const state = applicationStates[scenarioId] || applicationStates["new-application"];
  const { page, scroll } = root("T-01-02", scenarioId, "WAPP-260801-0236", "师傅入驻申请", `申请号 WAPP-260801-0236 · 第 ${state.step}/5 步`, "");
  scroll.append(stepper(state.step));
  const intro = el("section", `tui-form-intro${state.tone ? ` is-${state.tone}` : ""}`);
  append(intro, tag(state.tone === "danger" ? "需修正" : state.tone === "warning" ? "请处理" : state.tone === "success" ? "草稿已恢复" : "当前步骤", state.tone), el("h1", "", state.title), el("p", "", state.copy), state.issue ? el("strong", "", state.issue) : null); scroll.append(intro);

  const identity = section("实名认证与证件", "敏感字段已脱敏");
  const realname = material("div", "tui-field", "T-01-02-CTL-02", "WK-CD-0236"); realname.innerHTML = "<span>真实姓名 / 人脸核验</span><strong>周*远　<em>待本人核验</em></strong>";
  const documents = material("div", "tui-upload-grid", "T-01-02-CTL-03");
  append(documents, uploadTile("证", "身份证人像面", scenarioId === "ocr-failed" ? "反光 · 识别失败" : "5101***********236", "", scenarioId === "ocr-failed" ? "danger" : ""), uploadTile("国", "身份证国徽面", "有效期至 2034-06-18"));
  append(identity, realname, documents);
  if (scenarioId === "ocr-failed") identity.append(button("重新识别 / 重拍", "T-01-02-CTL-04", "tui-secondary"));
  scroll.append(identity);

  const skills = section("工种与技能资质", "平台按审核结果派单");
  const skillPicker = material("div", "tui-chip-grid", "T-01-02-CTL-05"); ["柜体安装","快装墙板","标准量房","水电维修"].forEach((x,i)=>skillPicker.append(tag(x, i < 3 ? "selected" : scenarioId === "qualification-missing" ? "warning" : "")));
  const exp = material("div", "tui-field", "T-01-02-CTL-07"); exp.innerHTML = "<span>从业年限</span><strong>12 年　›</strong>";
  const cert = uploadTile("技", "低压电工作业证", scenarioId === "qualification-missing" ? "水电维修工种必需" : "已核验 · 2028-09 到期", "T-01-02-CTL-06", scenarioId === "qualification-missing" ? "warning" : "");
  append(skills, skillPicker, exp, cert); scroll.append(skills);

  const portfolio = section("作品与服务能力", "公开前由平台审核");
  const works = material("div", "tui-portfolio", "T-01-02-CTL-08", "PORT-0236-018");
  [images.kitchen,images.living].forEach((src,i)=>{const fig=el("figure");const img=document.createElement("img");img.src=src;img.alt=i?"墙板收口施工案例":"模块厨房安装案例";append(fig,img,el("figcaption","",i?"墙板收口 · 成品保护":"模块厨房 · 柜体安装"));works.append(fig);}); portfolio.append(works);
  const area = material("div", "tui-field", "T-01-02-CTL-09", "AREA-0236-CD"); area.innerHTML = `<span>服务区域</span><strong>成都 · 锦江/武侯/成华 ${scenarioId === "area-conflict" ? "<em>有冲突</em>" : ""}</strong>`;
  const radius = material("div", "tui-range", "T-01-02-CTL-10"); radius.innerHTML = "<div><span>平台匹配半径</span><strong>8 km</strong></div><i><b></b></i><small>用户端只展示1公里内模糊供给，不公开你的精确位置</small>";
  const schedule = material("div", "tui-schedule-chips", "T-01-02-CTL-11"); ["周一至周五 08:00–18:00","周六 09:00–16:00","周日休息"].forEach(x=>schedule.append(tag(x,"soft")));
  append(portfolio, area, radius, schedule); scroll.append(portfolio);

  const payout = section("结算账户与协议", "同实名主体");
  const account = material("div", "tui-payout", "T-01-02-CTL-12"); account.innerHTML = `<b>微信收款</b><div><strong>周*远 · 138****2619</strong><span>${scenarioId === "validation-blocked" ? "主体核验未完成" : "验证后仅脱敏展示"}</span></div><em>›</em>`;
  append(payout, account, notice("平台收费边界", "安装费由平台统一定价；师傅不得线下加价。平台服务费默认8%，以后续订单规则快照为准。", "info")); scroll.append(payout);

  if (["qualification-missing","area-conflict","validation-blocked"].includes(scenarioId)) {
    const issues = material("section", "tui-validation", "T-01-02-CTL-15");
    append(issues, el("strong", "", state.issue), el("p", "", scenarioId === "qualification-missing" ? "水电维修 → 低压电工作业证" : scenarioId === "area-conflict" ? "服务区域 → 周三晚间可达性" : "实名证件有效期 · 收款主体 · 最新师傅协议")); scroll.append(issues);
  }
  const actions = el("div", "tui-inline-actions"); append(actions, button("保存草稿", "T-01-02-CTL-13", "tui-secondary"), button("提交平台审核", "T-01-02-CTL-14", "tui-primary")); scroll.append(actions);
  return page;
}

const reviewStates = {
  reviewing: { icon:"⌛",tone:"info",label:"平台审核中",title:"预计 1 个工作日内完成",copy:"实名初审已通过，正在核验技能证书与作品。",step:2,primary:"刷新审核结果" },
  "supplement-needed": { icon:"+",tone:"warning",label:"等待补充材料",title:"请在 8月5日 18:00 前补件",copy:"快装墙板作品缺少完工全景；已通过材料不会被覆盖。",step:2,primary:"去补充材料" },
  approved: { icon:"✓",tone:"success",label:"入驻审核通过",title:"柜体安装、墙板安装已开通",copy:"成都锦江/武侯/成华服务区域已生效。",step:4,primary:"进入工作台" },
  rejected: { icon:"×",tone:"danger",label:"本次申请未通过",title:"作品真实性材料不足",copy:"可补充原始施工过程与订单证明后重新申请，或在7日内申诉。",step:4,primary:"重新申请" },
  frozen: { icon:"!",tone:"danger",label:"账号接单权限冻结",title:"违规复核中，暂不可接新单",copy:"冻结编号 WR-260801-018；现有用户联系方式不会公开展示。",step:4,primary:"发起申诉" }
};

function reviewPage(scenarioId) {
  const state = reviewStates[scenarioId] || reviewStates.reviewing;
  const { page, scroll } = root("T-01-03", scenarioId, "WAPP-260801-0236", "入驻审核", "申请号 WAPP-260801-0236", "");
  const hero = material("section", `tui-review-hero is-${state.tone}`, "T-01-03-CTL-01", "WAPP-260801-0236");
  append(hero, el("div", "tui-review-icon", state.icon), tag(state.label,state.tone), el("h1", "", state.title), el("p", "", state.copy), el("small", "", "最后更新 2026-08-01 09:26")); scroll.append(hero);
  const timeline = material("section", "tui-card tui-timeline", "T-01-03-CTL-02");
  append(timeline, el("h2", "", "审核时间线"));
  [["7月31日 18:42","资料已提交","申请版本 V1",true],["8月1日 08:55","实名初审通过","证件与本人一致",state.step>1],["8月1日 09:26",scenarioId==="supplement-needed"?"平台要求补件":"资质与作品复核",scenarioId==="supplement-needed"?"补件不覆盖已通过材料":state.step>2?"复核完成":"预计今天完成",state.step>1],["待更新",state.step>3?state.label:"最终审核结果",state.step>3?state.title:"通过后仅开通审核范围",state.step>3]].forEach(([time,title,copy,done],i)=>{const item=el("div",done?i===3?"is-current":"is-done":"");append(item,el("i","",done?"✓":String(i+1)),el("div","",null),el("time","",time));append(item.children[1],el("strong","",title),el("span","",copy));timeline.append(item);}); scroll.append(timeline);
  const materials = material("section", "tui-card", "T-01-03-CTL-03"); append(materials, el("div","tui-section-head",null)); append(materials.firstChild,el("h2","","材料审核"),el("span","",scenarioId==="supplement-needed"?"1项待补":"4项已核验"));
  [["实名与身份证","主体一致","success"],["柜体安装技能","已通过","success"],["快装墙板作品",scenarioId==="supplement-needed"?"待补全景":scenarioId==="rejected"?"真实性不足":"已通过",scenarioId==="supplement-needed"?"warning":scenarioId==="rejected"?"danger":"success"],["服务区域与账户",scenarioId==="frozen"?"权限冻结":"已核验",scenarioId==="frozen"?"danger":"success"]].forEach(([a,b,t])=>{const item=el("div","tui-material-row");append(item,el("strong","",a),tag(b,t));materials.append(item);}); scroll.append(materials);
  if (scenarioId === "supplement-needed") scroll.append(button("补充材料", "T-01-03-CTL-04", "tui-primary"));
  if (["rejected","frozen"].includes(scenarioId)) scroll.append(notice("可恢复路径", `${state.copy} 平台将保留原审核记录，新的材料或申诉形成独立版本。`, "danger"));
  const actions=el("div","tui-inline-actions");
  const actionId=scenarioId==="approved"?"T-01-03-CTL-05":scenarioId==="rejected"?"T-01-03-CTL-06":scenarioId==="frozen"?"T-01-03-CTL-07":"T-01-03-CTL-09";
  append(actions,button("联系平台客服","T-01-03-CTL-08","tui-secondary"),button(state.primary,actionId,"tui-primary"));scroll.append(actions); return page;
}

const workbenchStates = {
  "busy-normal": { online:"在线接单",tone:"success",summary:["2","3","1","¥1,284"],offer:true,alert:"",empty:false },
  "no-tasks": { online:"在线接单",tone:"success",summary:["0","0","0","¥0"],offer:false,alert:"今天暂无平台任务，可检查排班与服务范围。",empty:true },
  "location-off": { online:"在线 · 定位关闭",tone:"warning",summary:["1","2","0","¥680"],offer:true,alert:"定位关闭会降低新派单匹配，现有任务仍可查看。",empty:false },
  "permission-limited": { online:"暂停接单",tone:"danger",summary:["0","1","1","¥420"],offer:false,alert:"接单权限受限：一笔资质即将到期，请在8月4日前更新。",empty:false },
  "timeout-risk": { online:"在线接单",tone:"warning",summary:["3","2","2","¥1,284"],offer:true,alert:"1个派单剩余04:18，1个整改任务将在2小时后超时。",empty:false }
};

function taskCard(icon,title,meta,status,id,tone="") {
  const card=material("article",`tui-task-card${tone?` is-${tone}`:""}`,id);append(card,el("div","tui-task-icon",icon),el("div","",null),tag(status,tone||"soft"),el("b","","›"));append(card.children[1],el("strong","",title),el("span","",meta));return card;
}

function workbenchPage(scenarioId) {
  const state=workbenchStates[scenarioId]||workbenchStates["busy-normal"];
  const {page,scroll}=root("T-02",scenarioId,"WK-CD-0236"); page.classList.add("tui-with-nav");
  const top=el("section","tui-workbench-top");
  const identity=el("div","tui-worker-identity");append(identity,el("div","tui-avatar","周"),el("div","",null),tag("实名/技能认证","success"));append(identity.children[1],el("strong","","周明远师傅"),el("span","","柜体 · 墙板 · 标准量房　★ 4.9"));
  const online=material("button",`tui-online is-${state.tone}`,"T-02-CTL-01","WOS-0236");online.type="button";online.innerHTML=`<i></i><span>${state.online}</span><b>⌄</b>`;append(top,identity,online);scroll.append(top);
  if(state.alert) { const id=scenarioId==="location-off"?"T-02-CTL-02":"T-02-CTL-13";const alert=material("div",`tui-dashboard-alert is-${state.tone}`,id);append(alert,el("b","",state.tone==="danger"?"!":"⌁"),el("span","",state.alert),el("i","","立即处理 ›"));scroll.append(alert); }
  const overview=material("section","tui-overview","T-02-CTL-03"); [[state.summary[0],"待接派单"],[state.summary[1],"今日上门"],[state.summary[2],"异常待办"],[state.summary[3],"今日预计"]].forEach(x=>overview.append(metric(x[0],x[1])));scroll.append(overview);
  const dispatch=section("平台定向派单","不是公开抢单大厅");
  if(state.offer){ const offer=material("article","tui-offer-card","T-02-CTL-04","DO-260801-0908");append(offer,el("div","",null),el("div","tui-countdown",scenarioId==="timeout-risk"?"04:18":"18:42"));append(offer.firstChild,tag("橱柜标准安装","selected"),el("h3","","锦江区 · 模块厨房安装"),el("p","","约 3.6km · 明日 09:00 · 有电梯"),el("strong","","预计到手 ¥625.60"));dispatch.append(offer); } else { const empty=el("div","tui-empty");append(empty,el("b","","☀"),el("h3","",state.empty?"暂时没有新派单":"新派单已暂停"),el("p","",state.empty?"保持在线后，平台会按技能、区域、评分与档期匹配。":"处理限制后平台才会恢复定向派单。"));dispatch.append(empty); } scroll.append(dispatch);
  const trip=section("今日行程","2项 · 第一项 09:00");append(trip,taskCard("09","金牛区量房上门","09:00–10:30 · 约5.2km","待出发","T-02-CTL-05","warning"),taskCard("14","武侯区墙板收口","14:00–17:00 · 施工第2天","施工中","T-02-CTL-06","success"));scroll.append(trip);
  const actions=el("section","tui-action-grid");append(actions,taskCard("修","整改/售后","1项需24小时内响应","待处理","T-02-CTL-07","danger"),taskCard("信","消息","平台调度有1条未读","1","T-02-CTL-08","warning"),taskCard("¥","收入","待结算 ¥4,260.00","查看","T-02-CTL-09","success"),taskCard("我","我的","资料 · 排班 · 规则","进入","T-02-CTL-10","soft"));scroll.append(actions);
  page.append(workerNav("工作台")); return page;
}

const dispatchStates = {
  pending:{label:"待接单",tone:"warning",timer:"18:42",title:"请核对后接受或拒绝",copy:"平台已为你保留本次定向派单",conflict:"",primary:"接受派单",secondary:"拒绝"},
  "near-timeout":{label:"即将超时",tone:"danger",timer:"04:18",title:"4分钟内未处理将自动改派",copy:"超时会记录在派单响应数据中，不向用户公开内部候选。",conflict:"",primary:"接受派单",secondary:"拒绝"},
  "schedule-conflict":{label:"存在冲突",tone:"danger",timer:"12:06",title:"技能与行程校验未通过",copy:"同一时段已有金牛区量房，且水电接线不在当前认证范围。",conflict:"时间冲突 · 技能不足",primary:"确认拒绝",secondary:"选择拒绝原因"},
  accepted:{label:"已接受",tone:"success",timer:"已记录",title:"派单已接受，等待预约确认",copy:"用户联系方式将在平台允许的后续任务中按需开放。",conflict:"",primary:"查看后续安排",secondary:"返回工作台"},
  rejected:{label:"已拒绝",tone:"neutral",timer:"09:37",title:"拒绝原因已记录",copy:"原因：上门时间冲突。平台将继续改派，你不能私自转单。",conflict:"",primary:"返回工作台",secondary:"查看记录"},
  withdrawn:{label:"平台已撤回",tone:"neutral",timer:"已失效",title:"用户调整了服务时间",copy:"本派单已失效，不计入拒单；请等待平台重新匹配。",conflict:"",primary:"返回工作台",secondary:"联系平台"}
};

function dispatchPage(scenarioId) {
  const state=dispatchStates[scenarioId]||dispatchStates.pending;
  const {page,scroll}=root("T-03",scenarioId,"DO-260801-0908","平台派单详情","派单号 DO-260801-0908","T-03-CTL-01");page.classList.add("tui-with-bottom");
  const hero=material("section",`tui-dispatch-hero is-${state.tone}`,"T-03-CTL-02","DO-260801-0908");append(hero,tag(state.label,state.tone),el("div","tui-timer",state.timer),el("h1","",state.title),el("p","",state.copy));scroll.append(hero);
  if(state.conflict) scroll.append(notice("不可直接接受",`${state.conflict}。请选择真实拒绝原因，平台会自动进入改派。`,"danger"));
  const context=el("section","tui-card tui-job-context");
  const head=el("div","tui-job-title");append(head,el("div","tui-job-icon","柜"),el("div","",null),tag("安装服务","selected"));append(head.children[1],el("h2","","L型模块化厨房套装安装"),el("p","","关联主单 MO-240731-016 · 子单 A"));context.append(head);
  head.dataset.controlId="T-03-CTL-03";head.dataset.interactionStatus="interaction-pending";head.dataset.entityId="SR-260731-0826";head.tabIndex=0;head.setAttribute("role","button");
  const location=material("div","tui-detail-grid","T-03-CTL-04","APL-DO-0908");append(location,row("服务区域","成都 · 锦江区东大街片区","接单前不显示精确门牌"),row("距离区间","约 3–4 km","预计驾车 18–26 分钟"));context.append(location);
  const schedule=material("div","tui-detail-grid","T-03-CTL-05","AVAIL-0236-W31");append(schedule,row("预约时段","8月2日 09:00–12:00"),row("预计耗时","约 3 小时"));context.append(schedule);scroll.append(context);
  const requirements=section("技能与现场条件","接单前履约必要信息");
  const skill=material("div","tui-skill-match","T-03-CTL-06","WSKILL-0236-CABINET");append(skill,tag("柜体安装 · 已认证","success"),tag("台面收口 · 已认证","success"),tag(scenarioId==="schedule-conflict"?"水电接线 · 未认证":"基础调平 · 已认证",scenarioId==="schedule-conflict"?"danger":"success"));requirements.append(skill);
  const site=material("div","tui-site-facts","T-03-CTL-07");[["楼宇","电梯房 · 12层"],["停车","小区临停，步行约120m"],["到货","柜体与五金已齐，台面同日到"],["用户","王女士 · 138****8062（接单前脱敏）"]].forEach(x=>site.append(row(x[0],x[1])));requirements.append(site);scroll.append(requirements);
  const pricing=section("平台统一定价与预计收入","规则快照 PFRS-260801-V4");
  const price=material("div","tui-price-panel","T-03-CTL-08","PFRS-260801-V4");append(price,row("平台标准安装费","¥680.00","用户侧统一定价"),row("交通补贴","¥0.00","本单距离已含"),row("材料/增项","¥0.00","后续只能线上申请"));pricing.append(price);
  const income=material("div","tui-income-calc","T-03-CTL-09","IE-260801-0908");income.innerHTML="<div><span>服务收入</span><b>¥680.00</b></div><i>−</i><div><span>平台服务费 8%</span><b>¥54.40</b></div><i>=</i><div class='is-total'><span>预计到手</span><strong>¥625.60</strong></div>";pricing.append(income,notice("收费红线","师傅不得向用户线下加价或另行收费；特殊增项必须由平台定价并经用户线上确认。","warning"));scroll.append(pricing);
  if(scenarioId==="schedule-conflict") { const reasons=el("section","tui-card");append(reasons,el("h2","","选择拒绝原因"));const chips=el("div","tui-chip-grid");["上门时间冲突","技能不匹配","距离超出可达范围","个人原因"].forEach((x,i)=>chips.append(tag(x,i===0?"selected":"soft")));reasons.append(chips);scroll.append(reasons); }
  scroll.append(material("div","tui-support-line","T-03-CTL-13"));scroll.lastElementChild.innerHTML="<b>对价格或信息有疑问？</b><span>联系平台调度 · 不直接联系用户绕过平台 ›</span>";
  const accepted=scenarioId==="accepted";const rejected=scenarioId==="rejected";const withdrawn=scenarioId==="withdrawn";
  const primaryId=accepted?"T-03-CTL-16":rejected||withdrawn?"T-03-CTL-14":scenarioId==="schedule-conflict"?"T-03-CTL-11":"T-03-CTL-10";
  const secondaryId=withdrawn||rejected?"T-03-CTL-15":accepted?"T-03-CTL-14":scenarioId==="schedule-conflict"?"T-03-CTL-12":"T-03-CTL-11";
  page.append(bottom(state.primary,primaryId,state.secondary,secondaryId));return page;
}

export const tui1Renderers = {
  "T-01-01": loginPage,
  "T-01-02": applicationPage,
  "T-01-03": reviewPage,
  "T-02": workbenchPage,
  "T-03": dispatchPage
};
