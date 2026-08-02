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

function append(parent, ...children) {
  parent.append(...children.filter(Boolean));
  return parent;
}

function material(tag, className, id, entityId = "") {
  const node = el(tag, className);
  node.dataset.controlId = id;
  node.dataset.interactionStatus = "interaction-pending";
  if (entityId) node.dataset.entityId = entityId;
  return node;
}

function button(label, id, tone = "primary") {
  const node = material("button", `iafix-button is-${tone}`, id);
  node.type = "button";
  node.textContent = label;
  node.setAttribute("aria-disabled", "true");
  return node;
}

function tag(text, tone = "neutral") {
  return el("span", `iafix-tag is-${tone}`, text);
}

function statusBar() {
  const bar = el("div", "phone-status");
  append(bar, el("span", "", "09:41"), el("span", "status-icons", "▰◉ 5G ▮"));
  return bar;
}

function root(pageId, scenarioId, entityId, kind = "customer") {
  const page = el("main", `iafix-page is-${kind}`);
  page.dataset.pageId = pageId;
  page.dataset.stateId = scenarioId;
  page.dataset.entityId = entityId;
  page.append(statusBar());
  const scroll = el("div", "iafix-scroll");
  page.append(scroll);
  return { page, scroll };
}

function header(title, subtitle, id, eyebrow = "任务详情") {
  const head = el("header", "iafix-header");
  const copy = el("div", "iafix-header-copy");
  append(copy, el("small", "", eyebrow), el("h1", "", title), el("p", "", subtitle));
  append(head, button("‹", id, "icon"), copy);
  return head;
}

function card(title, meta = "", className = "") {
  const node = el("section", `iafix-card ${className}`);
  const head = el("div", "iafix-card-head");
  append(head, el("h2", "", title), meta ? el("span", "", meta) : null);
  node.append(head);
  return node;
}

function controlCard(id, title, copy, tone = "neutral", entityId = "") {
  const node = material("article", `iafix-action is-${tone}`, id, entityId);
  const text = el("div");
  append(text, el("strong", "", title), el("p", "", copy));
  append(node, text, el("span", "iafix-chevron", "›"));
  return node;
}

function metric(label, value, hint = "") {
  const node = el("div", "iafix-metric");
  append(node, el("span", "", label), el("strong", "", value), hint ? el("small", "", hint) : null);
  return node;
}

function timeline(items) {
  const list = el("div", "iafix-timeline");
  items.forEach(([time, title, copy, active = false]) => {
    const item = el("article", active ? "is-active" : "");
    append(item, el("i"), el("time", "", time), el("div", "", null));
    append(item.lastElementChild, el("strong", "", title), el("p", "", copy));
    list.append(item);
  });
  return list;
}

function notice(title, copy, tone = "info") {
  const node = el("section", `iafix-notice is-${tone}`);
  append(node, tag(tone === "danger" ? "需处理" : tone === "success" ? "已核验" : "规则", tone), el("div", "", null));
  append(node.lastElementChild, el("strong", "", title), el("p", "", copy));
  return node;
}

function photo(src, title, meta) {
  const node = el("figure", "iafix-photo");
  const img = document.createElement("img");
  img.src = src;
  img.alt = title;
  const caption = el("figcaption");
  append(caption, el("strong", "", title), el("small", "", meta));
  append(node, img, caption);
  return node;
}

function sticky(actions) {
  const bar = el("footer", "iafix-sticky");
  append(bar, ...actions);
  return bar;
}

function measurementReportPage(scenarioId) {
  const reportState = {
    published: ["报告已发布", "success", "R3 · 2026-08-01 18:42"],
    "version-updated": ["发现新版本", "warning", "R3 比 R2 多 2 项修订"],
    "evidence-missing": ["证据待补充", "danger", "主卧北墙缺少全景照片"],
    reviewing: ["平台复核中", "info", "预计今天 20:00 前完成"]
  }[scenarioId] || ["报告已发布", "success", "R3 · 2026-08-01 18:42"];
  const { page, scroll } = root("C-08-03", scenarioId, "MR-HOME-006-R3");
  append(scroll, header("量房报告详情", "锦江原木家 · MT-HOME-006", "C-08-03-CTL-01", "平台量房报告"));
  const hero = card("L 型模块化厨房套装", "SKU-KT-L-NA-20", "iafix-hero-card");
  const heroBody = material("div", "iafix-product-context", "C-08-03-CTL-02", "SEL-KIT-006");
  const img = document.createElement("img"); img.src = images.kitchen; img.alt = "厨房商品";
  const copy = el("div"); append(copy, tag(reportState[0], reportState[1]), el("strong", "", "平台测量 · ¥99 服务单"), el("small", "", reportState[2]));
  append(heroBody, img, copy, el("span", "iafix-chevron", "›")); hero.append(heroBody); scroll.append(hero);
  if (scenarioId === "evidence-missing") scroll.append(notice("报告暂不能用于方案确认", "缺失项已定位到 ROOM-BED-01 / WALL-N-02，平台负责补齐，不转嫁给用户。", "danger"));
  if (scenarioId === "version-updated") scroll.append(notice("方案仍引用 R2", "请先查看 R3 的烟道尺寸与厨房东墙修订，再决定是否更新方案快照。", "info"));
  const summary = material("section", "iafix-card", "C-08-03-CTL-03", "MR-HOME-006-R3");
  summary.append(el("div", "iafix-card-head", null)); append(summary.firstElementChild, el("h2", "", "报告版本与面积"), tag("切换 R2 / R3", "info"));
  const metrics = el("div", "iafix-metrics"); append(metrics, metric("套内测量", "86.42㎡", "6 个房间"), metric("墙面净面积", "178.36㎡", "23 堵墙"), metric("门窗扣减", "18.24㎡", "9 个开口")); summary.append(metrics); scroll.append(summary);
  const tree = material("section", "iafix-card", "C-08-03-CTL-04", "HOUSE-CD-JJ-006");
  tree.append(el("div", "iafix-card-head", null)); append(tree.firstElementChild, el("h2", "", "房间与墙面"), el("span", "", "House → Room → Wall"));
  [["厨房", "4 堵墙 · 净面积 31.78㎡", "东墙 3.24×2.68m · 烟道扣减 0.84㎡"], ["客厅", "5 堵墙 · 净面积 52.16㎡", "电视墙 5.80×2.72m · 门洞扣减 2.10㎡"], ["主卧", "4 堵墙 · 净面积 36.92㎡", "北墙证据完整 · 窗洞扣减 3.24㎡"]].forEach(([a,b,c]) => { const row=el("article","iafix-tree-row"); append(row,el("b","",a),el("div","",null),el("span","iafix-chevron","›")); append(row.children[1],el("strong","",b),el("small","",c)); tree.append(row); });
  tree.append(controlCard("C-08-03-CTL-05", "门窗与洞口扣减明细", "9 项逐墙绑定 · 可追溯到原始尺寸", "soft")); scroll.append(tree);
  const evidence = material("section", "iafix-card", "C-08-03-CTL-06", "ME-HOME-006");
  evidence.append(el("div", "iafix-card-head", null)); append(evidence.firstElementChild, el("h2", "", "现场证据"), el("span", "", "26 张图片 · 2 段视频"));
  const photos=el("div","iafix-photo-grid"); append(photos,photo(images.kitchen,"厨房东墙","2026-08-01 15:26 · WALL-K-E"),photo(images.living,"客厅电视墙","15:48 · WALL-L-TV"),photo(images.bathroom,"卫浴门洞","16:12 · OPEN-B-02")); evidence.append(photos); scroll.append(evidence);
  const parties = el("div", "iafix-grid-two");
  const surveyor = material("section", "iafix-card", "C-08-03-CTL-07", "WORKER-SURVEY-031"); append(surveyor, tag("实名 / 量房认证", "success"), el("h2", "", "周明远师傅"), el("p", "", "测量人 · 服务 486 次 · 4.93 分"));
  const responsibility = material("section", "iafix-card", "C-08-03-CTL-08", "RESP-MR-R3"); append(responsibility, tag("不可变快照", "warning"), el("h2", "", "本报告尺寸由平台负责"), el("p", "", "商品质量平台负责；安装质量由实际施工师傅负责。")); append(parties,surveyor,responsibility); scroll.append(parties);
  append(scroll, controlCard("C-08-03-CTL-09", "查看 R2 → R3 版本差异", "烟道宽度 +20mm；东墙高度 -8mm；修订原因与审核人可见", "info"), controlCard("C-08-03-CTL-10", "报告有问题，联系平台", "携带 MR-HOME-006-R3 进入客服会话", "soft"), controlCard("C-08-03-CTL-12", "下载报告说明", "预览脱敏 PDF 范围；本阶段不生成文件", "soft"));
  page.append(sticky([button("返回方案确认", "C-08-03-CTL-11", scenarioId === "evidence-missing" || scenarioId === "reviewing" ? "disabled" : "primary")]));
  return page;
}

function packageDetailPage(scenarioId) {
  const state = {
    "in-transit": ["运输中", "info", "预计 8 月 4 日送达"],
    "partial-package": ["分包到货", "warning", "台面包裹仍在途中"],
    "delivery-exception": ["配送异常", "danger", "外包装破损，等待平台处理"],
    signed: ["已签收", "success", "2026-08-03 16:28 本人签收"],
    "load-failed": ["物流同步失败", "danger", "保留 09:12 的最后节点"]
  }[scenarioId] || ["运输中", "info", "预计 8 月 4 日送达"];
  const { page, scroll } = root("C-16-03", scenarioId, "PKG-CD-260802-01");
  append(scroll, header("物流包裹详情", "主单 MO-260730-018 · 子单 MSO-A", "C-16-03-CTL-01", "商家子单包裹"));
  const hero=card("川居智造 · 包裹 1/2", "德邦 DB6821903526", "iafix-hero-card"); append(hero,tag(state[0],state[1]),el("h3","",state[2]),el("p","","8 件柜体模块 · 296kg · 成都青白江仓 → 锦江区")); scroll.append(hero);
  scroll.append(controlCard("C-16-03-CTL-02", "切换同子单包裹", "包裹 1 柜体运输中 · 包裹 2 五金已签收", "info", "MSO-260730-018-A"));
  if (scenarioId === "delivery-exception") scroll.append(notice("外包装右下角破损", "承运商已拍照，建议收货时核对柜门；需要售后时按包裹和订单项举证。", "danger"));
  const carrier=material("section","iafix-card","C-16-03-CTL-03","SHIP-CD-260802-01"); carrier.append(el("div","iafix-card-head",null)); append(carrier.firstElementChild,el("h2","","物流节点"),el("span","","更新于 10:24")); carrier.append(timeline([["08-02 18:42","青白江仓发出","商家已完成出库复核"],["08-03 07:20","成都分拨中心","干线到达，等待末端转运",true],["预计 08-04","预约派送","派送前将联系收货人"]])); scroll.append(carrier);
  const items=material("section","iafix-card","C-16-03-CTL-04","OI-KITCHEN-018"); items.append(el("div","iafix-card-head",null)); append(items.firstElementChild,el("h2","","本包裹商品"),el("span","","8 / 12 件")); const prod=el("div","iafix-product-row");const img=document.createElement("img");img.src=images.kitchen;img.alt="厨房柜体";const cp=el("div");append(cp,el("strong","","L 型模块化厨房 · 地柜模块"),el("small","","SKU-KT-L-NA-20 · 奶咖哑光 · 8 件"));append(prod,img,cp,tag("¥42,680.00","warning"));items.append(prod);scroll.append(items);
  append(scroll, controlCard("C-16-03-CTL-05", "收货地址快照", "锦江区晶融汇 · 林女士 138****5268 · 下单快照不随地址簿改写", "soft"), controlCard("C-16-03-CTL-06", "签收证据", scenarioId === "signed" ? "签收照片 2 张 · 签收人已脱敏" : "送达后显示签收时间、照片和签收人", "soft"));
  const actions=el("div","iafix-grid-two");append(actions,controlCard("C-16-03-CTL-07","报告配送异常","破损、丢失或错件进入售后申请","danger"),controlCard("C-16-03-CTL-08","联系平台客服","携带包裹号与脱敏地址进入会话","soft"));scroll.append(actions);
  append(scroll, controlCard("C-16-03-CTL-09", "查看安装依赖", "签收只是安装需求闸门之一，不等于工单已创建", "info"));
  if (scenarioId === "load-failed") scroll.append(button("重新加载物流节点", "C-16-03-CTL-10", "secondary")); else scroll.append(material("span", "iafix-hidden-contract", "C-16-03-CTL-10"));
  return page;
}

function installationDetailPage(scenarioId) {
  const states = {
    "gate-pending": ["待满足可安装条件", "warning", "台面包裹未签收 · 预约待确认"],
    matched: ["已匹配师傅", "success", "周明远 · 4.93 分 · 8 月 6 日上门"],
    "en-route": ["师傅上门途中", "info", "预计 09:18 到达 · 仅显示区间位置"],
    "in-progress": ["施工中", "info", "柜体安装 · 今日 10:02 开工"],
    "completion-pending": ["完工待验收", "success", "已提交 18 张完工证据"],
    remediation: ["整改进行中", "danger", "第 1 轮 · 柜门缝隙需调整"]
  }[scenarioId] || ["待满足可安装条件", "warning", "台面包裹未签收 · 预约待确认"];
  const { page, scroll } = root("C-16-04", scenarioId, "IWO-CD-260806-09");
  append(scroll, header("安装服务详情", "安装需求 ID-CD-260802-09", "C-16-04-CTL-01", "预约与施工进度"));
  const hero=card("L 型模块化厨房安装", "子单 MSO-260730-018-A", "iafix-hero-card");append(hero,tag(states[0],states[1]),el("h3","",states[2]),el("p","","安装范围：地柜、吊柜、台面与五金 · 锦江区晶融汇"));scroll.append(hero);
  scroll.append(controlCard("C-16-04-CTL-02","订单项与测量快照","OI-KITCHEN-018 · MeasurementSnapshot MS-HOME-006-R3","soft"));
  const gate=material("section","iafix-card","C-16-04-CTL-03","GATE-IWO-V4");gate.append(el("div","iafix-card-head",null));append(gate.firstElementChild,el("h2","","工单创建 / 可派单闸门"),tag(scenarioId==="gate-pending"?"2 项阻断":"条件已满足",scenarioId==="gate-pending"?"warning":"success"));[["商品配送可确认",scenarioId==="gate-pending"?"台面未签收":"已签收"],["预约时间","8 月 6 日 09:00—12:00"],["地址 / 技能 / 价目快照","已冻结 V4"]].forEach(([a,b])=>gate.append(metric(a,b)));scroll.append(gate);
  const worker=material("section","iafix-card","C-16-04-CTL-04","WORKER-CD-031");append(worker,tag("平台匹配","success"),el("h2","","周明远 · 定制柜安装"),el("p","","综合 4.93 · 486 次服务 · 距离约 0.8km；公开页不展示联系方式。"));scroll.append(worker);
  append(scroll, controlCard("C-16-04-CTL-05","预约与改约记录","8 月 6 日 09:00—12:00 · 用户已确认","info"), controlCard("C-16-04-CTL-06","平台统一安装费","¥2,680.00 · 价目 V4 · 师傅不得线下加价或收费","warning"));
  const progress=material("section","iafix-card","C-16-04-CTL-07","IWO-CD-260806-09");progress.append(el("div","iafix-card-head",null));append(progress.firstElementChild,el("h2","","履约时间线"),el("span","","等待方与下一步"));progress.append(timeline([["08-02","安装需求建立","等待配送与预约条件"],["08-04","平台派单","技能、区域、档期校验"],["08-06 09:18","到场核验","签到与现场条件证据",scenarioId==="en-route"],["08-06 10:02","施工 / 完工","日志、增项与验收证据",scenarioId==="in-progress"||scenarioId==="completion-pending"]]));scroll.append(progress);
  append(scroll, controlCard("C-16-04-CTL-08","施工日志与证据","前中后照片、材料、暂停与异常均绑定工单","soft"), controlCard("C-16-04-CTL-09","增项与平台确认","增项必须使用平台价目和用户确认，禁止线下收款","warning"), controlCard("C-16-04-CTL-10","完工与验收","完工不等于订单完成；进入 C-18 验收与 30 天规则","success"), controlCard("C-16-04-CTL-11","联系师傅 / 平台","进入业务会话，允许联系方式但付款必须平台内","soft"), controlCard("C-16-04-CTL-12","报告问题或线下收费","进入售后申请并携带工单与证据引用","danger"));
  return page;
}

function workerMeasurementTaskPage(scenarioId) {
  const states={assigned:["待上门","warning","今天 14:00—16:00"],"appointment-changed":["用户已改约","info","明天 09:00—11:00"],"en-route":["上门途中","info","预计 18 分钟到达"],"customer-absent":["用户不在场","danger","等待平台核验"],cancelled:["任务已取消","neutral","仅保留记录与规则快照"],"report-returned":["报告退回补充","danger","2 个墙面证据不完整"]};
  const s=states[scenarioId]||states.assigned;const {page,scroll}=root("T-15-01",scenarioId,"MO-SURVEY-260802-018","worker");append(scroll,header("平台量房任务","MO-SURVEY-260802-018","T-15-01-CTL-01","师傅量房服务"));
  const hero=card("锦江原木家 · 整装量房","距服务片区约 0.8km","iafix-hero-card");append(hero,tag(s[0],s[1]),el("h3","",s[2]),el("p","","用户 林女士 · 89㎡ · 三室两厅一卫 · 平台量房服务费 ¥99"));scroll.append(hero);
  scroll.append(controlCard("T-15-01-CTL-02","商品与任务上下文","SEL-KIT-006 → MT-HOME-006；不可替换成全屋全局完成状态","soft"));
  append(scroll,controlCard("T-15-01-CTL-03","预约与改约","确认时段、变更来源与通知对象","info"),controlCard("T-15-01-CTL-04","地址与路线","接单且临近上门才显示必要门牌；定位按需授权","soft"),controlCard("T-15-01-CTL-05","房屋与测量范围","6 房间 · 23 墙面候选 · 门窗/洞口逐墙记录","soft"));
  const checklist=material("section","iafix-card","T-15-01-CTL-06","TPL-WHOLE-V7");checklist.append(el("div","iafix-card-head",null));append(checklist.firstElementChild,el("h2","","工具与必拍清单"),tag("模板 V7","info"));[["激光测距仪","已准备"],["每房间全景","6 项必拍"],["每堵墙正视图","23 项动态生成"],["门窗 / 障碍物","9 项待现场确认"]].forEach(([a,b])=>checklist.append(metric(a,b)));scroll.append(checklist);
  append(scroll,controlCard("T-15-01-CTL-07","取消与失约规则","按到场节点引用配置快照，不预先承诺补偿金额","warning"),controlCard("T-15-01-CTL-08","联系用户","进入量房业务会话，公开资料不显示联系方式","soft"));
  if(scenarioId==="customer-absent")scroll.append(notice("无法正常入场","保留到场时间、定位授权状态和现场照片，提交平台人工核验。","danger"));
  if(scenarioId==="report-returned")scroll.append(controlCard("T-15-01-CTL-11","查看退回原因","主卧北墙全景缺失；厨房烟道尺寸异常未说明","danger"));else scroll.append(material("span","iafix-hidden-contract","T-15-01-CTL-11"));
  append(scroll,controlCard("T-15-01-CTL-09","到场状态与人工核验","定位拒绝时可使用平台允许的证据申诉","info"),controlCard("T-15-01-CTL-12","平台支持","范围、取消和责任争议进入平台客服","soft"));
  page.append(sticky([button(scenarioId==="cancelled"?"任务已取消":"开始现场量房","T-15-01-CTL-10",scenarioId==="cancelled"?"disabled":"primary")]));return page;
}

function roomBlock(name, roomId, walls, active = false) {
  const block=el("section",`iafix-room${active?" is-active":""}`);append(block,el("div","iafix-room-head",null));append(block.firstElementChild,el("div","",null),tag(`${walls.length} 堵墙`,active?"info":"neutral"));append(block.firstElementChild.firstElementChild,el("strong","",name),el("small","",roomId));
  walls.forEach(([id,size,deduct,net])=>{const row=el("article","iafix-wall-row");append(row,el("b","",id),el("div","",null),el("strong","",net));append(row.children[1],el("span","",size),el("small","",deduct));block.append(row);});return block;
}

function workerMeasurementReportPage(scenarioId) {
  const {page,scroll}=root("T-15-02",scenarioId,"MR-DRAFT-HOME-006-R3","worker");append(scroll,header("现场量房数据","MT-HOME-006 · 草稿 R3","T-15-02-CTL-01","完整房屋测量报告"));
  if(scenarioId==="missing-required")scroll.append(notice("3 项必填 / 必拍缺失","主卧北墙高度、厨房烟道深度、卫生间门洞照片未完成。","danger"));
  if(scenarioId==="abnormal-value")scroll.append(notice("发现异常尺寸","厨房东墙高度 0.26m 低于模板阈值，请复核或填写异常说明。","danger"));
  if(scenarioId==="upload-failed")scroll.append(notice("2 张照片上传失败","本地草稿和文件索引已保留；网络恢复后按幂等键重试。","danger"));
  if(scenarioId==="submitted")scroll.append(notice("报告 R3 已提交平台审核","提交不等于发布；用户方案继续等待平台复核结果。","success"));
  const context=material("section","iafix-card iafix-hero-card","T-15-02-CTL-02","MT-HOME-006");append(context,tag("SelectionItem SEL-KIT-006","info"),el("h2","","锦江原木家 · 整装量房"),el("p","","Revision 只用于本任务纠错；同 SKU 再购必须创建新的 MeasurementTask。"));scroll.append(context);
  const house=material("section","iafix-card","T-15-02-CTL-03","HOUSE-CD-JJ-006");house.append(el("div","iafix-card-head",null));append(house.firstElementChild,el("h2","","房屋与房间"),tag("6 房间 · 86.42㎡","success"));const metrics=el("div","iafix-metrics");append(metrics,metric("套内面积","86.42㎡"),metric("层高","2.68—2.72m"),metric("电梯","有 · 18F"));house.append(metrics);scroll.append(house);
  const rooms=material("section","iafix-card iafix-room-tree","T-15-02-CTL-04","ROOM-KITCHEN-01");rooms.append(el("div","iafix-card-head",null));append(rooms.firstElementChild,el("h2","","房间 / 多墙面数据"),el("span","","可增删房间和墙面"));append(rooms,roomBlock("厨房","ROOM-K-01",[["W-E","3.24×2.68m","烟道 0.84㎡","7.84㎡"],["W-S","2.96×2.68m","窗洞 1.62㎡","6.31㎡"],["W-W","3.18×2.68m","门洞 1.89㎡","6.63㎡"],["W-N","2.88×2.68m","无扣减","7.72㎡"]],true),roomBlock("客厅","ROOM-L-01",[["W-TV","5.80×2.72m","门洞 2.10㎡","13.68㎡"],["W-SOFA","4.92×2.72m","窗洞 3.24㎡","10.14㎡"],["W-N","3.62×2.72m","无扣减","9.85㎡"]]));scroll.append(rooms);
  const editGrid=el("div","iafix-grid-two");append(editGrid,button("添加房间","T-15-02-CTL-05","secondary"),button("添加墙面","T-15-02-CTL-06","secondary"));scroll.append(editGrid);
  append(scroll,controlCard("T-15-02-CTL-07","门窗 / 洞口 / 障碍物","9 项扣减逐一绑定 roomId + wallId，自动汇总净面积","soft"));
  const fields=material("section","iafix-card","T-15-02-CTL-08","WALL-K-E");fields.append(el("div","iafix-card-head",null));append(fields.firstElementChild,el("h2","","当前墙面 · W-E"),tag(scenarioId==="abnormal-value"?"异常待说明":"校验通过",scenarioId==="abnormal-value"?"danger":"success"));const fieldGrid=el("div","iafix-field-grid");[["长度","3.24 m"],["高度",scenarioId==="abnormal-value"?"0.26 m":"2.68 m"],["烟道扣减","0.84㎡"],["净面积","7.84㎡"]].forEach(([a,b])=>fieldGrid.append(metric(a,b)));fields.append(fieldGrid);scroll.append(fields);
  const media=material("section","iafix-card","T-15-02-CTL-09","ME-WALL-K-E");media.append(el("div","iafix-card-head",null));append(media.firstElementChild,el("h2","","照片与证据"),tag(scenarioId==="upload-failed"?"2 项失败":"26/26 完整",scenarioId==="upload-failed"?"danger":"success"));const photos=el("div","iafix-photo-grid");append(photos,photo(images.kitchen,"厨房东墙正视","W-E · 必拍"),photo(images.living,"客厅全景","ROOM-L-01 · 必拍"),photo(images.bathroom,"门洞与水位","OPEN-B-02"));media.append(photos);scroll.append(media);
  append(scroll,controlCard("T-15-02-CTL-10","现场备注与异常说明",scenarioId==="abnormal-value"?"需说明异常尺寸与复核方法":"烟道不规则；已拍近景与全景","soft"),controlCard("T-15-02-CTL-11","保存离线草稿","最后本地保存 16:42 · DraftKey MR-HOME-006-R3","info"),controlCard("T-15-02-CTL-12","版本与修订原因","R3：修正厨房烟道；同一任务复测才递增 revisionNo","warning"),controlCard("T-15-02-CTL-13","责任确认","本次为平台量房，发布报告中的测量错误由平台负责","warning"));
  page.append(sticky([button(scenarioId==="missing-required"||scenarioId==="abnormal-value"?"补齐后提交":"提交平台审核","T-15-02-CTL-14",scenarioId==="submitted"?"disabled":"primary")]));return page;
}

function workerWithdrawalPage(scenarioId) {
  const states={eligible:["可申请提现","success","¥3,286.40"],"below-minimum":["未达到门槛","warning","¥68.40"],processing:["提现处理中","info","¥2,000.00"],failed:["到账失败","danger","¥1,280.00"],"account-review":["收款账户审核中","warning","暂不可申请"],history:["提现记录","neutral","本月已到账 ¥4,680.00"]};const s=states[scenarioId]||states.eligible;
  const {page,scroll}=root("T-11-01",scenarioId,"WWR-CD-260802-009","worker");append(scroll,header("提现申请与记录","师傅收入账户 · 周明远","T-11-01-CTL-01","WorkerWithdrawalRequest"));
  const wallet=material("section","iafix-card iafix-wallet","T-11-01-CTL-02","WALLET-WORKER-031");append(wallet,tag(s[0],s[1]),el("small","","当前可提现"),el("strong","",s[2]));const metrics=el("div","iafix-metrics");append(metrics,metric("履约冻结","¥6,842.00","待验收/保护期"),metric("待结算","¥1,264.80","结算批次 SB-0805"),metric("售后扣减","-¥320.00","争议中冻结"));wallet.append(metrics);scroll.append(wallet);
  append(scroll,controlCard("T-11-01-CTL-03","查看 SettlementBatch","平台统一结算：工单收入、增项、8%服务费和售后扣减形成批次","soft"),controlCard("T-11-01-CTL-04","选择收款账户","微信零钱 · 周*远 · 账户尾号 2031；敏感信息脱敏","soft"));
  const amount=material("section","iafix-card","T-11-01-CTL-05","WWR-DRAFT-260802");amount.append(el("div","iafix-card-head",null));append(amount.firstElementChild,el("h2","","提现金额"),tag("规则示例可配置","warning"));append(amount,metric("本次申请",scenarioId==="below-minimum"?"¥68.40":"¥2,000.00"),el("p","","示例最低提现 ¥100.00 · 手续费 ¥0.00 · 预计 1—7 个工作日；最终以后台规则版本为准。"));scroll.append(amount);
  append(scroll,controlCard("T-11-01-CTL-06","费用、税费与到账说明","费用到分；税费按身份和法规实际处理，不承诺固定到账日","warning"),controlCard("T-11-01-CTL-07","提现协议与二次确认","核对金额、账户、规则快照和不可逆提示","soft"));
  if(scenarioId==="failed")scroll.append(notice("微信账户状态异常 · PAYOUT-ACCOUNT-REJECTED","原金额退回可用余额；更换或重新核验账户后可重试。","danger"));
  if(scenarioId==="account-review")scroll.append(notice("收款账户变更正在人工审核","审核完成前不允许提交新提现，但收入结算和账本查询不受影响。","info"));
  const history=material("section","iafix-card","T-11-01-CTL-08","WWR-CD-260731-004");history.append(el("div","iafix-card-head",null));append(history.firstElementChild,el("h2","","提现记录"),el("span","","近 90 天"));[["WWR-260731-004","¥2,680.00","已到账","07-31"],["WWR-260720-011","¥2,000.00",scenarioId==="failed"?"到账失败":"已到账","07-20"],["WWR-260802-009","¥2,000.00","处理中","08-02"]].forEach(([a,b,c,d])=>{const row=el("article","iafix-ledger-row");append(row,el("div","",null),el("strong","",b),tag(c,c==="已到账"?"success":c==="到账失败"?"danger":"info"));append(row.firstElementChild,el("strong","",a),el("small","",d));history.append(row);});scroll.append(history);
  append(scroll,controlCard("T-11-01-CTL-09","查看失败原因与重试条件","保留原请求、通道状态和退回余额审计","danger"),controlCard("T-11-01-CTL-10","联系财务客服","携带提现单号，不暴露完整收款账户","soft"));
  page.append(sticky([button(scenarioId==="eligible"?"申请提现":scenarioId==="failed"?"修复账户后重试":"当前不可申请","T-11-01-CTL-11",scenarioId==="eligible"?"primary":"disabled")]));return page;
}

export const iaFixRenderers = {
  "C-08-03": measurementReportPage,
  "C-16-03": packageDetailPage,
  "C-16-04": installationDetailPage,
  "T-15-01": workerMeasurementTaskPage,
  "T-15-02": workerMeasurementReportPage,
  "T-11-01": workerWithdrawalPage
};
