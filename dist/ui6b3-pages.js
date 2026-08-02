const images = {
  living: "./assets/images/case-living-room.png",
  kitchen: "./assets/images/product-kitchen.png",
  bathroom: "./assets/images/case-bathroom.png"
};

function el(tag, className = "", text = null) { const node = document.createElement(tag); if (className) node.className = className; if (text !== null) node.textContent = text; return node; }
function append(parent, ...children) { parent.append(...children.filter(Boolean)); return parent; }
function material(tag, className, id, entityId = "") { const node = el(tag, className); node.dataset.controlId = id; node.dataset.interactionStatus = "interaction-pending"; if (entityId) node.dataset.entityId = entityId; return node; }
function button(label, id, className = "ui6d-button") { const node = material("button", className, id); node.type = "button"; node.textContent = label; node.setAttribute("aria-disabled", "true"); return node; }
function tag(text, tone = "soft") { return el("span", `ui6-tag is-${tone}`, text); }
function icon(text, tone = "clay") { return el("b", `ui6-icon is-${tone}`, text); }
function statusBar() { const bar = el("div", "phone-status"); append(bar, el("span", "", "09:41"), el("span", "status-icons", "▮▮ ᯤ ▰")); return bar; }
function root(pageId, scenarioId, entityId, cls = "") { const page = el("main", `ui6-page ui6d-page ${cls}`); page.dataset.pageId = pageId; page.dataset.stateId = scenarioId; page.dataset.entityId = entityId; page.append(statusBar()); return page; }
function header(title, subtitle, id, badge = "账号资产") { const head = el("header", "ui6-header ui6d-header"); const copy = el("div", "ui6-header-copy"); append(copy, el("h1", "", title), el("span", "", subtitle)); append(head, button("‹", id, "ui6-back"), copy, tag(badge, "gold")); return head; }
function sectionHead(title, meta = "") { const node = el("div", "ui6-section-head"); append(node, el("h2", "", title), meta ? el("span", "", meta) : null); return node; }
function notice(title, copy, tone = "info") { const box = el("section", `ui6d-notice is-${tone}`); const c = el("div"); append(c, el("strong", "", title), el("p", "", copy)); append(box, icon(tone === "danger" ? "!" : tone === "success" ? "✓" : "i", tone === "danger" ? "red" : tone === "success" ? "sage" : "gold"), c); return box; }
function avatar(text = "林") { return el("b", "ui6d-avatar", text); }
function field(label, value, id, options = {}) { const node = material("label", `ui6d-field${options.invalid ? " is-invalid" : ""}`, id); append(node, el("span", "", label), el("div", "", null)); append(node.lastElementChild, el("strong", "", value), options.badge ? tag(options.badge, options.tone || "soft") : el("span", "ui6-chev", "›")); if (options.help) node.append(el("small", "", options.help)); return node; }
function plainField(label, value, options = {}) { const node = el("label", `ui6d-field${options.invalid ? " is-invalid" : ""}`); append(node, el("span", "", label), el("div", "", null)); append(node.lastElementChild, el("strong", "", value), options.badge ? tag(options.badge, options.tone || "soft") : el("span", "ui6-chev", "›")); if (options.help) node.append(el("small", "", options.help)); return node; }
function settingRow(symbol, title, subtitle, id, trailing = "›", tone = "clay") { const row = material("article", "ui6d-setting-row", id); const copy = el("div"); append(copy, el("strong", "", title), el("small", "", subtitle)); append(row, icon(symbol, tone), copy, typeof trailing === "string" ? el("span", "ui6-chev", trailing) : trailing); return row; }

const loginStates = {
  "first-login": { title: "让装修决策更清楚", status: "欢迎来到爱家装", tone: "success" },
  "wechat-denied": { title: "微信授权未完成", status: "仍可游客浏览", tone: "gold" },
  "phone-conflict": { title: "手机号已有绑定", status: "需要核对身份", tone: "danger" },
  "login-failed": { title: "暂时无法登录", status: "来源任务已保留", tone: "danger" },
  "account-limited": { title: "账号部分功能受限", status: "需要平台处理", tone: "danger" }
};

function permissionTiming() {
  const card = material("section", "ui6d-card ui6d-permission-timing", "C-LOGIN-01-CTL-07", "PG-LOGIN-PURPOSE");
  card.append(sectionHead("权限按需申请", "不会首屏一次索取"));
  [["头像昵称","微信登录时","建立公开身份"],["手机号","绑定或安全验证时","登录与联系"],["定位","选服务地址/找工时","判断服务范围"],["相机/相册","上传测量或售后证据时","仅选择的文件"]].forEach(([a,b,c])=>{const row=el("div");append(row,el("strong","",a),el("span","",b),el("small","",c));card.append(row);}); return card;
}

function loginPage(scenarioId) {
  const state = loginStates[scenarioId] || loginStates["first-login"]; const page = root("C-LOGIN-01", scenarioId, "AUTH-DRAFT-0068", "ui6d-login-page"); const scroll = el("div", "ui6-scroll ui6d-scroll"); page.append(scroll);
  const hero = el("section", "ui6d-login-hero"); append(hero, el("div", "ui6d-brand-mark", "家"), tag(state.status, state.tone), el("h1", "", state.title), el("p", "", "找真实装修案例、选装配式商品、预约测量与安装，一处管理家的每个进度。"));
  const trust = el("div", "ui6d-login-trust"); ["真实案例","统一安装价","责任清晰"].forEach((x,i)=>trust.append(el("span","",`${["⌂","¥","✓"][i]} ${x}`))); hero.append(trust); scroll.append(hero);
  if (scenarioId === "wechat-denied") scroll.append(notice("你拒绝了微信头像昵称授权", "可以继续以游客身份浏览首页、案例和商品；收藏、下单等需要时再登录。", "info"));
  if (scenarioId === "phone-conflict") scroll.append(notice("手机号 138****5268 已绑定其他微信身份", "为避免订单、佣金和售后资产错误合并，请完成身份核验或联系平台。", "danger"));
  if (scenarioId === "login-failed") scroll.append(notice("网络连接异常 · AUTH-NET-503", "刚才从“收藏奶油胡桃厨房”触发登录，来源商品和操作草稿已保留。", "danger"));
  if (scenarioId === "account-limited") scroll.append(notice("账号下单与推广功能暂不可用", "浏览、查看订单和联系客服仍可用。限制编号 SEC-260801-118。", "danger"));
  const card = el("section", "ui6d-card ui6d-login-card"); card.append(sectionHead("登录爱家装", "登录后跨设备同步资产"));
  const consent = material("label", "ui6d-consent", "C-LOGIN-01-CTL-04", "CONSENT-260801-V12"); append(consent, el("i", "", "✓"), el("span", "", "我已阅读并同意服务协议与隐私政策"));
  const policyLinks = el("div", "ui6d-inline-actions"); append(policyLinks, button("《服务协议》", "C-LOGIN-01-CTL-05", "ui6d-link"), button("《隐私政策》", "C-LOGIN-01-CTL-06", "ui6d-link"));
  append(card, button(scenarioId === "wechat-denied" ? "重新授权微信" : "微信一键登录", scenarioId === "wechat-denied" ? "C-LOGIN-01-CTL-08" : "C-LOGIN-01-CTL-02", "ui6d-wechat"), button("手机号登录 / 绑定", "C-LOGIN-01-CTL-03", "ui6d-secondary"), consent, policyLinks);
  if (scenarioId === "login-failed") card.append(button("保留来源任务并重试", "C-LOGIN-01-CTL-09", "ui6d-primary"));
  if (scenarioId === "phone-conflict") card.append(button("核对账号归属", "C-LOGIN-01-CTL-10", "ui6d-outline-danger"));
  if (scenarioId === "account-limited") { card.append(button("查看受限范围与原因", "C-LOGIN-01-CTL-11", "ui6d-outline-danger"), button("联系平台客服", "C-LOGIN-01-CTL-12", "ui6d-secondary")); }
  card.append(button("暂不登录，先逛逛", "C-LOGIN-01-CTL-01", "ui6d-text")); append(scroll, card, permissionTiming()); return page;
}

const profileStates = {
  complete:{score:"92%",title:"资料已完善",copy:"头像、昵称、手机号和城市均已设置",tone:"success"},
  incomplete:{score:"56%",title:"还差头像与昵称",copy:"签名和性别是可选项，不影响使用",tone:"gold"},
  "avatar-failed":{score:"92%",title:"头像上传失败",copy:"原头像已保留 · IMG-UP-408",tone:"danger"},
  "content-invalid":{score:"86%",title:"2 项内容需修改",copy:"昵称含特殊符号 · 签名超过60字",tone:"danger"},
  "save-failed":{score:"92%",title:"保存失败，草稿已保留",copy:"最后编辑于 09:38 · PROFILE-503",tone:"danger"}
};

function profilePage(scenarioId) {
  const state=profileStates[scenarioId]||profileStates.complete; const page=root("C-21-01",scenarioId,"UP-0068");const scroll=el("div","ui6-scroll ui6d-scroll");page.append(scroll);append(scroll,header("个人资料","设置头像、昵称和签名","C-21-01-CTL-01","资料设置"));
  const hero=material("section",`ui6d-profile-hero is-${state.tone}`,"C-21-01-CTL-02","UP-0068");append(hero,avatar(scenarioId==="incomplete"?"+":"林"),el("div","",null),el("strong","",state.score));append(hero.children[1],tag(state.title,state.tone),el("h2","","林知夏"),el("p","",state.copy));scroll.append(hero);
  if(scenarioId==="avatar-failed")scroll.append(notice("新头像未上传成功","网络恢复后可按原文件重试，也可以重新选择；当前公开头像没有变化。","danger"));
  if(scenarioId==="save-failed")scroll.append(notice("资料草稿已安全保留","重新进入本页仍可看到当前昵称、签名与城市选择。","danger"));
  const layout=el("div","ui6d-two-column");const form=el("section","ui6d-card ui6d-form");form.append(sectionHead("公开资料","头像昵称可能进入内容审核"));
  const avatarCtl=material("article","ui6d-avatar-editor","C-21-01-CTL-03","UP-0068");append(avatarCtl,avatar(),el("div","",null),el("span","ui6-chev","›"));append(avatarCtl.children[1],el("strong","","更换头像"),el("small","","JPG/PNG · 建议正方形 · 审核失败保留原图"));
  append(form,avatarCtl,field("昵称",scenarioId==="incomplete"?"请设置昵称":"林知夏 ✦","C-21-01-CTL-04",{invalid:scenarioId==="content-invalid",help:scenarioId==="content-invalid"?"请移除特殊符号 ✦":"2—20字"}),field("个性签名",scenarioId==="incomplete"?"未设置（可选）":"把家装成自己喜欢的样子。","C-21-01-CTL-05",{invalid:scenarioId==="content-invalid",help:scenarioId==="content-invalid"?"当前 68/60 字，请精简":"最多60字，可留空"}),field("性别","不公开","C-21-01-CTL-06",{badge:"可选"}),field("常住城市","成都","C-21-01-CTL-07",{help:"用于内容推荐，不等同服务地址"}));
  const side=el("aside","ui6d-side");const identity=el("section","ui6d-card");identity.append(sectionHead("身份与联系","敏感信息仅本人可见"),field("手机号","138****5268","C-21-01-CTL-08",{badge:"已绑定",tone:"success"}),field("实名认证","已认证 · 林*夏","C-21-01-CTL-09",{badge:"已认证",tone:"success"}));side.append(identity);
  if(scenarioId==="avatar-failed")side.append(button("按原文件重试头像上传","C-21-01-CTL-11","ui6d-secondary"));
  const actions=el("section","ui6d-action-card");actions.append(button(scenarioId==="content-invalid"?"修正后保存":"保存资料","C-21-01-CTL-10",scenarioId==="content-invalid"?"ui6d-disabled":"ui6d-primary"));if(scenarioId==="save-failed")actions.append(button("使用原草稿重试保存","C-21-01-CTL-12","ui6d-outline-danger"));side.append(actions);append(layout,form,side);scroll.append(layout);return page;
}

const addressStates={
  multiple:{title:"2 个常用地址",tone:"success"},empty:{title:"还没有地址",tone:"soft"},"out-of-scope":{title:"服务范围受限",tone:"danger"},incomplete:{title:"地址信息待补充",tone:"gold"},"default-confirm":{title:"确认默认地址变更",tone:"info"}
};

function addressCard(title,tagText,detail,phone,isDefault,id="ADDR-0068-01") {
  const card=el("article","ui6d-address-card");card.dataset.entityId=id;const top=el("div");append(top,tag(tagText,isDefault?"success":"soft"),isDefault?tag("默认","gold"):null,el("strong","",title));
  append(card,top,el("p","",detail),el("span","",phone),el("div","ui6d-address-meta",null));append(card.lastElementChild,el("small","","配送 ✓ · 量房 ✓ · 安装 ✓ · 找工 ✓"),el("span","","›"));return card;
}

function addressEditor(scenarioId){
  const panel=el("section","ui6d-card ui6d-editor");panel.append(sectionHead(scenarioId==="empty"?"新增地址":"编辑地址","同页表单 · 地址草稿 ADDR-DRAFT-09"));
  const contact=material("div","ui6d-field-group","C-21-02-CTL-07");append(contact,plainField("联系人",scenarioId==="incomplete"?"":"林女士",{invalid:scenarioId==="incomplete"}),plainField("手机号","138****5268",{help:"保存后仍脱敏展示"}));
  const detail=material("div","ui6d-field-group","C-21-02-CTL-08");append(detail,plainField("行政区 / 小区","四川省 成都市 锦江区 · 晶融汇",{invalid:scenarioId==="incomplete"}),plainField("楼栋 / 门牌",scenarioId==="incomplete"?"请补充楼栋与门牌":"2栋 18楼 1806",{invalid:scenarioId==="incomplete"}));append(panel,contact,detail);
  const scope=material("div","ui6d-scope-check","C-21-02-CTL-09","SCOPE-CD-JJ");append(scope,tag(scenarioId==="out-of-scope"?"部分不可用":"成都服务区内",scenarioId==="out-of-scope"?"danger":"success"),el("p","",scenarioId==="out-of-scope"?"配送可达；平台量房、安装和找工暂未覆盖该片区。":"配送、平台量房、安装与找工均可用。"));panel.append(scope,button("保存地址","C-21-02-CTL-10",scenarioId==="incomplete"?"ui6d-disabled":"ui6d-primary"));return panel;
}

function addressPage(scenarioId){
  const state=addressStates[scenarioId]||addressStates.multiple;const page=root("C-21-02",scenarioId,"ADDRESS-BOOK-0068");const scroll=el("div","ui6-scroll ui6d-scroll");page.append(scroll);append(scroll,header("收货与服务地址","配送、量房、安装与找工共用","C-21-02-CTL-01","地址资产"));
  const summary=el("section","ui6d-summary-strip");append(summary,tag(state.title,state.tone),el("p","","业务创建时会保存独立地址快照，之后修改这里不会静默改写历史订单。"),button("查看历史快照规则","C-21-02-CTL-13","ui6d-text"));scroll.append(summary);
  const layout=el("div","ui6d-two-column");const list=material("section","ui6d-card ui6d-address-list","C-21-02-CTL-02","ADDRESS-BOOK-0068");list.append(sectionHead("我的地址",scenarioId==="empty"?"0 / 10":"2 / 10"));
  if(scenarioId==="empty"){const empty=el("div","ui6d-empty");append(empty,icon("址","sage"),el("h3","","添加第一个地址"),el("p","","可用于商品配送、平台量房、安装和找工需求。"),button("新增地址","C-21-02-CTL-05","ui6d-primary"));list.append(empty);}else{list.append(addressCard("林女士 · 家","家","成都市锦江区晶融汇 2栋18楼1806","138****5268",true));if(scenarioId!=="incomplete")list.append(addressCard("林女士 · 父母家","父母家",scenarioId==="out-of-scope"?"成都市新津区花源街道柳河苑 8号":"成都市武侯区桐梓林北路 6号","139****8102",false,"ADDR-0068-02"));
    const row=el("div","ui6d-inline-actions");append(row,button("设为默认","C-21-02-CTL-03","ui6d-text"),button("修改标签","C-21-02-CTL-04","ui6d-text"),button("编辑地址","C-21-02-CTL-06","ui6d-text"),button("删除","C-21-02-CTL-11","ui6d-text"));list.append(row);}
  if(scenarioId==="default-confirm")list.append(notice("默认地址将改为“父母家”","未完成订单和服务仍使用各自 AddressSnapshot，不会跟随修改。","info"),button("确认更换默认地址","C-21-02-CTL-12","ui6d-primary"));append(layout,list,addressEditor(scenarioId));scroll.append(layout);return page;
}

const houseStates={
  "multiple-houses":{title:"锦江原木家",status:"自住 · 使用中",tone:"success"},"new-empty":{title:"新建房屋档案",status:"未保存草稿",tone:"gold"},history:{title:"锦江原木家",status:"3 类测量历史",tone:"info"},"address-change":{title:"锦江原木家",status:"地址变更待确认",tone:"danger"},archived:{title:"天府公园旧居",status:"已归档 · 只读",tone:"soft"}
};

function houseHero(state,scenarioId){
  const hero=el("section","ui6d-house-hero");const copy=el("div");append(copy,tag(state.status,state.tone),el("h2","",state.title),el("p","",scenarioId==="new-empty"?"填写房屋名称和关联地址即可创建":"成都市锦江区晶融汇 · 89㎡ · 三室两厅一卫"));append(hero,copy,el("div","ui6d-house-stats",null));append(hero.lastElementChild,el("span","","18楼 / 有电梯"),el("span","","精装已交付"),el("span","","6 个房间"));return hero;
}

function measurementHistory(){
  const card=material("section","ui6d-card ui6d-measure-history","C-21-03-CTL-07","MTR-HOUSE-0068-01");card.append(sectionHead("测量任务历史","按 SelectionItem / taskId 独立记录"));
  [["整装","MT-260501-001","全屋 6 房间 · Snapshot V3","已完成"],["局改","MT-260618-014","仅厨房 9.6㎡ · 未纳入客厅","已完成"],["散件","MT-260720-031","电视墙板模板 · SKU-WP-OAK-60","待补照片"]].forEach(([a,b,c,d],i)=>{const row=el("article");append(row,icon(a.slice(0,1),i===0?"sage":i===1?"gold":"blue"),el("div","",null),tag(d,i===2?"gold":"success"));append(row.children[1],el("strong","",`${a} · ${b}`),el("small","",c));card.append(row);});card.append(button("查看只读测量快照","C-21-03-CTL-08","ui6d-secondary"),button("为当前新商品创建独立测量任务","C-21-03-CTL-09","ui6d-primary"));return card;
}

function housePage(scenarioId){
  const state=houseStates[scenarioId]||houseStates["multiple-houses"];const page=root("C-21-03",scenarioId,"HOUSE-0068-JJ");const scroll=el("div","ui6-scroll ui6d-scroll");page.append(scroll);append(scroll,header("房屋 / 户型档案","资产容器不等于全局测量任务","C-21-03-CTL-01","房屋资产"));
  const switcher=material("button","ui6d-house-switcher","C-21-03-CTL-02");switcher.type="button";append(switcher,tag("锦江原木家","active"),tag("天府公园旧居","soft"),tag("+ 新房屋","soft"));scroll.append(switcher,houseHero(state,scenarioId));
  if(scenarioId==="address-change")scroll.append(notice("地址从晶融汇 2栋变更为 3栋", "2 个未完成测量任务需重新校验服务范围；历史快照和订单地址不会被改写。", "danger"));
  if(scenarioId==="archived")scroll.append(notice("房屋已于 2026年5月归档", "历史订单、测量快照和售后记录继续保留，可恢复档案后创建新任务。", "info"));
  const layout=el("div","ui6d-two-column");const details=el("section","ui6d-card ui6d-house-detail");details.append(sectionHead("房屋资料",scenarioId==="new-empty"?"最小必要信息":"更新于 7月28日"));
  const houseFields=material("div","ui6d-field-group","C-21-03-CTL-04","HOUSE-0068-JJ");append(houseFields,plainField("房屋名称",scenarioId==="new-empty"?"请输入房屋名称":state.title,{invalid:scenarioId==="new-empty"}),plainField("面积 / 户型",scenarioId==="new-empty"?"待填写":"89㎡ · 三室两厅一卫"),plainField("楼层 / 电梯","18 / 32层 · 有电梯"));append(details,houseFields,field("关联地址",scenarioId==="new-empty"?"选择服务地址":"锦江区晶融汇 2栋1806","C-21-03-CTL-05",{invalid:scenarioId==="new-empty"}));
  const rooms=material("div","ui6d-room-grid","C-21-03-CTL-06","ROOM-SUM-LIVING-01");[["客厅","25.8㎡"],["主卧","16.2㎡"],["厨房","9.6㎡"],["卫浴","5.8㎡"]].forEach(([a,b])=>{const x=el("div");append(x,el("strong","",a),el("span","",b));rooms.append(x);});details.append(rooms,button(scenarioId==="new-empty"?"创建房屋档案":"保存房屋档案","C-21-03-CTL-11",scenarioId==="new-empty"?"ui6d-disabled":"ui6d-primary"));if(scenarioId==="address-change")details.append(button("确认地址变化与任务处理","C-21-03-CTL-13","ui6d-outline-danger"));layout.append(details);
  const side=el("aside","ui6d-side");if(scenarioId==="new-empty")side.append(button("新增房屋档案","C-21-03-CTL-03","ui6d-secondary"));else side.append(measurementHistory());
  const orders=material("section","ui6d-card ui6d-linked-order","C-21-03-CTL-10","MO-240620-008");append(orders,sectionHead("关联订单","2 笔"),el("strong","","MO-240620-008 · 客厅墙板与收纳"),el("small","","订单使用 AddressSnapshot 与 MeasurementSnapshot，不随档案修改。"));side.append(orders,button(scenarioId==="archived"?"恢复房屋档案":"归档房屋档案","C-21-03-CTL-12","ui6d-secondary"));append(layout,side);scroll.append(layout);return page;
}

const settingStates={normal:{title:"账户状态正常",tone:"success",copy:"微信、手机号已绑定 · 近30天无风险"},"security-risk":{title:"发现 1 个异常设备",tone:"danger",copy:"成都以外设备于今日 03:12 尝试登录"},"permissions-off":{title:"2 项权限已关闭",tone:"gold",copy:"定位、相册关闭；浏览和订单查看不受影响"},"closure-blocked":{title:"暂不满足注销条件",tone:"danger",copy:"存在未完成订单、售后与佣金资金事项"},"account-limited":{title:"账户部分功能受限",tone:"danger",copy:"下单与推广暂停；订单、售后和客服仍可用"}};

function settingsPage(scenarioId){
  const state=settingStates[scenarioId]||settingStates.normal;const page=root("C-21-04",scenarioId,"ACCOUNT-0068");const scroll=el("div","ui6-scroll ui6d-scroll");page.append(scroll);append(scroll,header("账户、安全与设置","登录、隐私和账户生命周期","C-21-04-CTL-01","安全设置"));
  const hero=el("section",`ui6d-security-hero is-${state.tone}`);append(hero,icon(state.tone==="danger"?"!":"盾",state.tone==="danger"?"red":"sage"),el("div","",null),tag(state.tone==="danger"?"需处理":"已保护",state.tone));append(hero.children[1],el("h2","",state.title),el("p","",state.copy));scroll.append(hero);
  if(scenarioId==="closure-blocked")scroll.append(notice("注销预检查发现 4 项阻断", "待验收订单 1 笔、售后 1 单、待提现 ¥1,248.00、待追偿 ¥326.40。处理完成后才可提交注销申请。", "danger"));
  const layout=el("div","ui6d-two-column");const main=el("div","ui6d-settings-groups");
  const login=el("section","ui6d-card");append(login,sectionHead("登录与安全","身份信息脱敏"),settingRow("微","微信登录","已绑定 · 林知夏","C-21-04-CTL-02","已绑定","sage"),settingRow("手","手机号","138****5268 · 可更换","C-21-04-CTL-03","›","gold"),settingRow("设","设备与登录记录",scenarioId==="security-risk"?"3 台设备 · 1 项异常":"3 台设备 · 最近 7月31日 21:16","C-21-04-CTL-04",scenarioId==="security-risk"?"有风险":"›","blue"));if(scenarioId==="security-risk")login.append(button("立即处理异常设备","C-21-04-CTL-05","ui6d-outline-danger"));main.append(login);
  const privacy=el("section","ui6d-card");privacy.append(sectionHead("隐私授权","按使用时机申请"));const permissions=material("div","ui6d-permissions","C-21-04-CTL-06","PG-0068-LOCATION");[["定位","选择服务地址和1km找工",scenarioId==="permissions-off"?"已关闭":"使用时询问"],["相机","拍摄测量/售后证据","使用时询问"],["相册","上传已选图片",scenarioId==="permissions-off"?"已关闭":"使用时询问"],["麦克风","当前版本不需要","未申请"]].forEach(([a,b,c])=>{const row=el("div");append(row,el("div","",null),tag(c,c==="已关闭"?"gold":"soft"));append(row.children[0],el("strong","",a),el("small","",b));permissions.append(row);});privacy.append(permissions);if(scenarioId==="permissions-off")privacy.append(button("按需恢复权限","C-21-04-CTL-07","ui6d-secondary"));main.append(privacy);
  const side=el("aside","ui6d-side");const common=el("section","ui6d-card");append(common,sectionHead("通用设置","可随时调整"),settingRow("讯","消息通知","订单与服务开启 · 营销关闭","C-21-04-CTL-08","›","blue"),settingRow("存","缓存与存储","可清理 86.4 MB · 不删除业务数据","C-21-04-CTL-09","›","gold"),settingRow("约","协议与政策","隐私政策 V1.2 · 2026-07-01 生效","C-21-04-CTL-10"),settingRow("家","关于爱家装","版本 0.6.3 · 平台主体与联系信息","C-21-04-CTL-11"));side.append(common);
  const danger=el("section","ui6d-card ui6d-danger-zone");danger.append(sectionHead("账户操作","退出登录不等于注销"),button("退出当前账号","C-21-04-CTL-12","ui6d-secondary"),button(scenarioId==="closure-blocked"?"查看注销阻断项":"申请注销账户","C-21-04-CTL-13","ui6d-outline-danger"));if(scenarioId==="account-limited"||scenarioId==="closure-blocked")danger.append(button("联系客服 / 发起复核","C-21-04-CTL-14","ui6d-text"));side.append(danger);append(layout,main,side);scroll.append(layout);return page;
}

export const ui6b3Renderers = {
  "C-LOGIN-01": loginPage,
  "C-21-01": profilePage,
  "C-21-02": addressPage,
  "C-21-03": housePage,
  "C-21-04": settingsPage
};
