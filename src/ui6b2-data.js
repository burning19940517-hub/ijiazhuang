const pendingSideEffects = "当前页面绘制阶段不执行路由、关系绑定、归因写入、素材生成、分享、团队查询、佣金计算、提现、申诉、通知、审计、税务或资金副作用。";

function controls(pageId, rows) {
  return rows.map(([id, label, purpose, userAction, expectedResult, validation, dataObject, futureInterface, recovery]) => ({
    id, label, pageId, purpose, userAction, expectedResult, validation, dataObject, futureInterface,
    sideEffects: pendingSideEffects,
    recovery,
    currentStatus: "interaction-pending"
  }));
}

const demoRules = [
  "已确定规则：首次有效绑定的归因有效期为 90 天。",
  "V1 演示基线：90 天有效期内不被后续链接覆盖；过期后的覆盖规则由后台配置，待业务最终确认。",
  "V1 演示基线：自购默认不计佣；跨商品仅对平台标记为可推广的商品生效，最终归因规则待确认。",
  "V1 演示基线：一级佣金 5%、二级佣金 2%；基数暂为退款后净商品实付额，不含配送、安装、量房费，金额四舍五入到分；比例与口径均可配置。",
  "V1 演示基线：订单完成且售后观察期结束后转可提现；退款/售后按净额冲减。",
  "V1 演示基线：最低提现 100 元、平台手续费 0 元、预计 1—7 个工作日到账；税费按实际法规及身份处理，均为后台配置。",
  "V1 演示基线：已提现后退款且余额不足时形成待追偿金额，优先抵扣未来佣金并进入人工处理；最终追偿政策待确认。"
];

export const ui6b2PageDefinitions = {
  "C-20-01": {
    id: "C-20-01", name: "推广中心首页", prdMapping: "旧 C-20 推广总览职责", module: "我的与交易", role: "已登录且具备推广资格的消费者", priority: "P0",
    objective: "汇总一级/二级团队、推广订单与佣金状态，让推广员理解当前收益、风险和下一步任务。",
    entry: "C-15 我的 → 推广中心（二级分销）", exits: ["C-20-02 推广素材与邀请", "C-20-03 我的团队与二级关系", "C-20-04 推广订单与佣金明细", "C-20-05 佣金账户与提现", "返回 C-15"],
    objects: ["PromotionRelationship", "PromotionOrder", "CommissionLedgerEntry", "ClawbackReceivable"],
    regions: ["推广身份", "累计/待结算/可提现/待追偿", "一级与二级团队", "近30天订单", "规则摘要", "素材/团队/明细/提现入口", "风险提醒"],
    rules: [...demoRules, "推广关系仅支持一级与二级两层展示，不创建无限层级。", "推广中心是‘我的’内页，不新增底部一级导航。"],
    responsive: "390px 手机优先展示可提现和待处理风险；375px 统计卡改为双列；430px 增加金额留白；780px 将账户概览与订单/规则分栏。",
    scenarios: [
      { id: "earnings", name: "正常有收益", decision: "查看近期推广订单并选择邀请、明细或提现" },
      { id: "new-empty", name: "新推广员空数据", decision: "先理解规则并生成合规素材开始邀请" },
      { id: "clawback-limited", name: "待追偿/账户受限", decision: "查看冲减来源并发起人工申诉，提现保持受限" }
    ]
  },
  "C-20-02": {
    id: "C-20-02", name: "推广素材与邀请", prdMapping: "旧 C-20 推广素材职责", module: "我的与交易", role: "已登录推广员", priority: "P0",
    objective: "选择平台标记可推广的案例或商品，生成合规海报、小程序卡片、链接或二维码，并清楚说明归因期限与收益不承诺。",
    entry: "C-20-01 素材入口", exits: ["素材预览组件", "系统分享面板（后续）", "C-20-04 归因订单", "返回 C-20-01"],
    objects: ["PromotionMaterial", "PromotedProductEligibility", "AttributionTouch", "CommissionRuleSnapshot"],
    regions: ["内容类型筛选", "可推广内容", "资格状态", "素材格式", "预览", "分享渠道", "90天归因说明", "合规文案", "失败恢复"],
    rules: [...demoRules, "仅平台标记可推广且当前可售/可展示的内容允许生成素材。", "素材不得承诺固定收益、稳赚或暗示无限层级；合规文案版本更新后旧素材需重新生成。"],
    responsive: "手机端内容卡、格式和预览纵向排列；780px 左侧素材库、右侧预览与规则常驻。",
    scenarios: [
      { id: "materials", name: "正常素材", decision: "选择可推广内容和格式，核对预览后进入分享" },
      { id: "ineligible-offline", name: "不可推广/下架", decision: "查看原因并切换其他可推广内容" },
      { id: "generation-failed", name: "素材生成失败", decision: "保留选择并重试，不重复创建素材版本" },
      { id: "compliance-updated", name: "合规文案更新", decision: "使用新规则版本重新生成后再分享" }
    ]
  },
  "C-20-03": {
    id: "C-20-03", name: "我的团队与二级关系", prdMapping: "旧 C-20 团队关系职责", module: "我的与交易", role: "已登录推广员", priority: "P0",
    objective: "分层查看一级和二级成员的脱敏关系、绑定来源、有效期、状态和贡献，并在关系争议时通过平台申诉。",
    entry: "C-20-01 团队入口", exits: ["C-20-04 成员贡献明细", "关系申诉/客服（后续）", "C-20-02 邀请素材", "返回 C-20-01"],
    objects: ["PromotionRelationship", "AttributionTouch", "PromotionOrder", "CommissionLedgerEntry"],
    regions: ["团队统计", "一级成员", "二级成员", "脱敏用户", "绑定来源/时间/有效期", "关系状态", "贡献", "争议与空态恢复"],
    rules: [...demoRules, "用户不可自行修改、转移或覆盖推广关系；只能提交申诉，由平台依据归因记录处理。", "成员手机号、订单与身份信息按最小必要范围脱敏。"],
    responsive: "手机端一级/二级切换与成员卡单列；780px 两级团队并列，关系规则作为侧栏。",
    scenarios: [
      { id: "two-level", name: "一级和二级团队", decision: "分层查看成员有效期与贡献" },
      { id: "first-level-only", name: "仅一级无二级", decision: "理解二级形成方式，不把层级继续向下扩展" },
      { id: "expiring", name: "绑定将过期", decision: "提醒成员关系临近结束，过期覆盖规则仍待配置" },
      { id: "relationship-dispute", name: "关系争议处理中", decision: "查看平台申诉进度，禁止用户自行改绑" },
      { id: "empty-team", name: "空团队", decision: "返回素材页生成合规邀请" }
    ]
  },
  "C-20-04": {
    id: "C-20-04", name: "推广订单与佣金明细", prdMapping: "旧 C-20 订单与佣金职责", module: "我的与交易", role: "已登录推广员", priority: "P0",
    objective: "按推广订单解释归因层级、净实付基数、比例、佣金状态、退款冲减与争议路径。",
    entry: "C-20-01 近30天订单/佣金明细；C-20-03 成员贡献", exits: ["订单佣金明细组件", "归因争议入口", "C-20-05 佣金账户", "返回 C-20-01"],
    objects: ["PromotionOrder", "AttributionTouch", "CommissionLedgerEntry", "CommissionRuleSnapshot", "PromotedProductEligibility"],
    regions: ["状态筛选", "推广订单", "推广人层级", "用户脱敏信息", "归因来源", "商品资格", "净实付基数", "比例和计算", "预计/冻结/可结算/冲减/已结算", "规则解释与争议"],
    rules: [...demoRules, "同一推广订单的预计、冻结、可结算、冲减与已结算使用账本记录，不覆盖历史。", "归因争议不得由推广员直接改写，仅能发起申诉并由平台审核。"],
    responsive: "手机端订单卡先展示金额和状态，再展开归因与计算；780px 列表与规则/状态侧栏分列。",
    scenarios: [
      { id: "estimated", name: "预计佣金", decision: "核对归因和计算口径，等待订单完成" },
      { id: "frozen", name: "冻结中", decision: "等待售后观察期结束或查看冻结原因" },
      { id: "settleable", name: "可结算", decision: "确认账本已转可提现并进入佣金账户" },
      { id: "refund-deduction", name: "退款冲减", decision: "查看净实付变化和冲减账本" },
      { id: "attribution-dispute", name: "归因争议", decision: "携带触点和规则快照发起申诉" },
      { id: "load-failed", name: "数据加载失败", decision: "保留筛选与账本摘要后重试" }
    ]
  },
  "C-20-05": {
    id: "C-20-05", name: "佣金账户与提现", prdMapping: "旧 C-20 佣金账户职责", module: "我的与交易", role: "已登录推广员、提现账户本人", priority: "P0",
    objective: "查看可提现、冻结和待追偿余额，选择脱敏收款账户，理解门槛、费用、税费与到账时间，并追踪提现失败恢复。",
    entry: "C-20-01 可提现统计；C-20-04 可结算佣金", exits: ["提现确认（后续）", "历史记录", "账户审核/申诉", "返回 C-20-01"],
    objects: ["CommissionLedgerEntry", "WithdrawalAccount", "WithdrawalRequest", "ClawbackReceivable", "CommissionRuleSnapshot"],
    regions: ["可提现/冻结/待追偿", "收款账户", "提现金额", "门槛", "手续费/税费", "预计到账", "确认", "历史记录", "失败原因与重试", "账户审核"],
    rules: [...demoRules, "银行卡和微信零钱仅作界面表达，本包不校验、不绑定、不发起真实转账。", "账户异常、待追偿或身份税务信息缺失时需平台审核，禁止用成功态伪装到账。"],
    responsive: "手机端余额、账户、金额和确认纵向呈现；780px 提现表单与历史/规则双栏，金额与风险始终可见。",
    scenarios: [
      { id: "withdrawable", name: "可提现", decision: "选择账户和金额，核对费用税费后提交" },
      { id: "below-minimum", name: "低于门槛", decision: "等待余额达到示例100元或查看规则" },
      { id: "processing", name: "提现处理中", decision: "查看预计到账时间，禁止重复提交" },
      { id: "arrival-failed", name: "到账失败", decision: "核对失败原因和账户后重试" },
      { id: "account-abnormal", name: "账户异常", decision: "提交平台审核或更换合规收款账户" },
      { id: "clawback-shortfall", name: "待追偿余额不足", decision: "查看冲减与人工处理路径，提现保持受限" }
    ]
  }
};

export const ui6b2ControlAnnotations = {
  "C-20-01": controls("C-20-01", [
    ["C-20-01-CTL-01","返回我的","回到 C-15 推广中心入口。","点击返回。","后续回 C-15 并保留推广提醒。","推广身份有效。","PromotionAccount","客户端路由","来源缺失时仍回 C-15。"],
    ["C-20-01-CTL-02","推广身份与规则","查看推广员编号、层级上限和规则版本。","点击身份/规则卡。","后续展示 CommissionRuleSnapshot。","仅本人可见；明确仅两级。","CommissionRuleSnapshot","GET /promotion/rule-snapshot","失败保留版本号和更新时间。"],
    ["C-20-01-CTL-03","收益统计","查看累计、待结算、可提现和待追偿。","点击统计项。","后续进入对应账本筛选。","金额精确到分且币种一致。","CommissionLedgerEntry","GET /promotion/summary","失败保留最近快照。"],
    ["C-20-01-CTL-04","推广素材入口","开始选择可推广内容。","点击去推广。","后续进入 C-20-02。","推广资格和内容权限有效。","PromotionMaterial","GET /promotion/materials","失败保留规则入口。"],
    ["C-20-01-CTL-05","团队入口","查看一级与二级关系。","点击我的团队。","后续进入 C-20-03。","仅展示两级和脱敏数据。","PromotionRelationship","GET /promotion/team","失败保留人数摘要。"],
    ["C-20-01-CTL-06","推广订单入口","查看订单与佣金计算。","点击订单/明细。","后续进入 C-20-04。","仅本人归因范围。","PromotionOrder","GET /promotion/orders","失败保留近30天统计。"],
    ["C-20-01-CTL-07","佣金账户入口","查看余额与提现。","点击可提现或提现。","后续进入 C-20-05。","账户受限时只读展示。","WithdrawalAccount","GET /promotion/wallet","失败保留余额快照。"],
    ["C-20-01-CTL-08","近30天订单卡","查看最新推广订单。","点击订单卡。","后续进入 C-20-04 并定位订单。","用户信息脱敏。","PromotionOrder","GET /promotion/orders/{id}","失败保留订单号和金额。"],
    ["C-20-01-CTL-09","待追偿说明","解释退款后余额不足的冲减来源。","点击待追偿卡。","后续展示 ClawbackReceivable 明细。","不得自动扣款或伪造结清。","ClawbackReceivable","GET /promotion/clawbacks","失败保留金额与人工处理入口。"],
    ["C-20-01-CTL-10","账户申诉/客服","处理资格、冻结或追偿争议。","点击申诉。","后续创建客服/申诉草稿。","防重复提交并携带账本快照。","PromotionAppeal","POST /promotion/appeals","失败保留理由草稿。"]
  ]),
  "C-20-02": controls("C-20-02", [
    ["C-20-02-CTL-01","返回推广中心","返回总览。","点击返回。","后续回 C-20-01。","保留筛选和素材选择。","PromotionMaterial","客户端路由","来源缺失时回推广首页。"],
    ["C-20-02-CTL-02","内容类型筛选","筛选案例、整装、局改、散件。","选择类型。","后续刷新可推广内容。","筛选不改变资格。","PromotedProductEligibility","GET /promotion/eligible-content?type={type}","无结果时可清除筛选。"],
    ["C-20-02-CTL-03","可推广内容卡","选择案例或商品。","点击内容卡。","后续加载资格、佣金规则和素材预览。","内容可推广且未下架。","PromotedProductEligibility","GET /promotion/eligible-content/{id}","失效时展示原因与替代。"],
    ["C-20-02-CTL-04","推广资格说明","查看商品是否可推广及跨商品限制。","点击资格标识。","后续展示资格快照。","不将不可推广内容生成素材。","PromotedProductEligibility","GET /promotion/eligibility/{id}","失败时禁止生成并可重试。"],
    ["C-20-02-CTL-05","素材格式","选择海报、小程序卡片、链接或二维码。","点击格式。","后续切换同一内容预览。","格式在当前渠道可用。","PromotionMaterial","PATCH /promotion/material-drafts/{id}","失败保留内容选择。"],
    ["C-20-02-CTL-06","素材预览","核对图片、标题、价格和合规文案。","点击预览。","后续打开预览组件。","版本和内容资格仍有效。","PromotionMaterial","GET /promotion/materials/{id}/preview","失败保留缩略预览。"],
    ["C-20-02-CTL-07","生成素材","生成带归因标识的素材。","点击生成。","后续创建 PromotionMaterial 版本。","幂等键防重复；合规版本最新。","PromotionMaterial","POST /promotion/materials","未知结果先查询素材版本。"],
    ["C-20-02-CTL-08","分享渠道","选择微信好友、朋友圈或复制链接。","点击分享。","后续打开系统分享面板。","不自动发送；敏感信息最小化。","AttributionTouch","POST /promotion/share-intents","失败保留素材，不创建重复触点。"],
    ["C-20-02-CTL-09","90天归因说明","解释首次有效绑定和覆盖规则。","点击规则说明。","后续展示已确定与待配置项。","不得把过期覆盖规则写成确定政策。","CommissionRuleSnapshot","GET /promotion/attribution-rule","失败保留已确定的90天规则。"],
    ["C-20-02-CTL-10","重新生成合规素材","使用新文案版本替换旧素材。","点击重新生成。","后续创建新版本并停用旧分享入口。","旧素材版本可追溯。","PromotionMaterial","POST /promotion/materials/{id}/regenerate","失败保留旧版本并阻止分享。"],
    ["C-20-02-CTL-11","生成失败重试","从生成错误恢复。","点击重试。","后续按原幂等键查询或重试。","不得重复创建二维码/链接。","PromotionMaterial","POST /promotion/materials:retry","再次失败保留选择和错误码。"]
  ]),
  "C-20-03": controls("C-20-03", [
    ["C-20-03-CTL-01","返回推广中心","返回总览。","点击返回。","后续回 C-20-01。","保留层级筛选。","PromotionRelationship","客户端路由","来源缺失时回推广首页。"],
    ["C-20-03-CTL-02","团队层级切换","查看一级或二级成员。","选择层级。","后续刷新对应成员列表。","仅一级和二级，不出现三级。","PromotionRelationship","GET /promotion/team?level={level}","失败保留当前层级。"],
    ["C-20-03-CTL-03","搜索成员","按脱敏昵称或关系编号查找。","输入关键词。","后续过滤本人可见关系。","禁止按完整手机号搜索。","PromotionRelationship","GET /promotion/team?query={query}","失败保留关键词。"],
    ["C-20-03-CTL-04","成员关系卡","查看来源、时间、有效期和状态。","点击成员卡。","后续展开关系详情。","成员信息脱敏。","PromotionRelationship","GET /promotion/relationships/{id}","失败保留摘要。"],
    ["C-20-03-CTL-05","绑定来源与触点","查看首次有效触点。","点击来源。","后续展示 AttributionTouch 快照。","仅展示必要渠道与时间。","AttributionTouch","GET /promotion/relationships/{id}/touch","失败保留渠道摘要。"],
    ["C-20-03-CTL-06","有效期说明","查看90天到期和覆盖待配置说明。","点击有效期。","后续展示规则版本。","不得承诺自动续期。","CommissionRuleSnapshot","GET /promotion/relationships/{id}/expiry-rule","失败保留到期日。"],
    ["C-20-03-CTL-07","成员贡献","查看订单数与佣金贡献。","点击贡献数据。","后续进入 C-20-04 并筛选成员。","金额按本人层级权限展示。","PromotionOrder","GET /promotion/team/{id}/contribution","失败保留汇总。"],
    ["C-20-03-CTL-08","关系申诉","对绑定来源或状态发起平台复核。","点击申诉。","后续创建申诉草稿。","用户不能直接改绑；防重复。","PromotionAppeal","POST /promotion/relationship-appeals","失败保留证据和理由。"],
    ["C-20-03-CTL-09","邀请成员","从空态或仅一级状态生成邀请。","点击邀请。","后续进入 C-20-02。","推广资格有效。","PromotionMaterial","GET /promotion/materials","失败保留团队状态。"],
    ["C-20-03-CTL-10","隐私说明","解释团队信息脱敏范围。","点击隐私说明。","后续展示可见字段和用途。","遵循最小必要原则。","PromotionRelationship","GET /promotion/privacy-policy","失败仅展示通用脱敏说明。"]
  ]),
  "C-20-04": controls("C-20-04", [
    ["C-20-04-CTL-01","返回推广中心","返回总览。","点击返回。","后续回 C-20-01。","保留订单筛选。","PromotionOrder","客户端路由","来源缺失时回推广首页。"],
    ["C-20-04-CTL-02","佣金状态筛选","筛选预计、冻结、可结算、冲减和已结算。","选择状态。","后续刷新订单与账本。","筛选不改变账本状态。","CommissionLedgerEntry","GET /promotion/orders?status={status}","无结果可查看全部。"],
    ["C-20-04-CTL-03","推广订单卡","查看订单、用户和佣金摘要。","点击订单卡。","后续展开订单佣金详情。","用户信息脱敏。","PromotionOrder","GET /promotion/orders/{id}","失败保留摘要。"],
    ["C-20-04-CTL-04","归因来源","查看层级、素材和首次有效触点。","点击归因信息。","后续展示 AttributionTouch。","90天规则和触点版本一致。","AttributionTouch","GET /promotion/orders/{id}/attribution","失败保留来源摘要。"],
    ["C-20-04-CTL-05","商品推广资格","确认商品可推广和跨商品范围。","点击资格标识。","后续展示资格快照。","订单商品在下单时具备资格。","PromotedProductEligibility","GET /promotion/orders/{id}/eligibility","失败不计算新佣金。"],
    ["C-20-04-CTL-06","净实付基数","查看退款后商品净实付。","点击基数。","后续展示排除配送、安装、量房费的明细。","金额精确到分。","PromotionOrder","GET /promotion/orders/{id}/commission-base","不一致时标记待核对。"],
    ["C-20-04-CTL-07","佣金计算","解释一级5%或二级2%演示计算。","点击计算式。","后续展示比例、四舍五入和结果。","比例和口径取规则快照。","CommissionRuleSnapshot","GET /promotion/orders/{id}/calculation","失败保留规则版本。"],
    ["C-20-04-CTL-08","佣金状态时间线","追踪预计、冻结、可结算、结算与冲减。","点击状态。","后续展示账本事件。","历史不可覆盖。","CommissionLedgerEntry","GET /promotion/ledger?orderId={id}","失败保留当前状态。"],
    ["C-20-04-CTL-09","退款冲减明细","查看退款导致的净额变化。","点击冲减。","后续展示正负账本项。","不得用负数覆盖原佣金。","CommissionLedgerEntry","GET /promotion/orders/{id}/deductions","失败保留冲减金额。"],
    ["C-20-04-CTL-10","归因争议","对触点或层级发起申诉。","点击争议。","后续创建携带规则快照的申诉草稿。","禁止直接改写归因。","PromotionAppeal","POST /promotion/attribution-appeals","失败保留理由。"],
    ["C-20-04-CTL-11","重新加载","从数据错误恢复。","点击重试。","后续保留筛选重新查询。","只读请求幂等。","PromotionOrder","GET /promotion/orders","再次失败保留快照。"],
    ["C-20-04-CTL-12","进入佣金账户","从可结算状态查看可提现余额。","点击去账户。","后续进入 C-20-05。","账本已转可提现。","CommissionLedgerEntry","GET /promotion/wallet","失败保留可结算状态。"]
  ]),
  "C-20-05": controls("C-20-05", [
    ["C-20-05-CTL-01","返回推广中心","返回总览。","点击返回。","后续回 C-20-01。","保留账户摘要。","WithdrawalRequest","客户端路由","来源缺失时回推广首页。"],
    ["C-20-05-CTL-02","余额账户卡","查看可提现、冻结和待追偿。","点击余额。","后续展开对应账本。","金额精确到分。","CommissionLedgerEntry","GET /promotion/wallet","失败保留快照。"],
    ["C-20-05-CTL-03","选择收款账户","选择微信零钱或银行卡。","点击账户。","后续加载脱敏账户和审核状态。","账户属于本人且通过审核。","WithdrawalAccount","GET /promotion/withdrawal-accounts","失败保留原选择。"],
    ["C-20-05-CTL-04","添加/审核账户","提交新账户或修复异常。","点击添加/审核。","后续进入账户审核表单。","实名一致、敏感字段加密、不可重复。","WithdrawalAccount","POST /promotion/withdrawal-accounts","失败保留草稿且不显示完整账号。"],
    ["C-20-05-CTL-05","提现金额","输入提现金额。","填写金额。","后续计算可用余额与规则。","大于0、不超可提现且满足门槛，精确到分。","WithdrawalRequest","PATCH /promotion/withdrawal-drafts/{id}","失败保留输入。"],
    ["C-20-05-CTL-06","全部提现","将可提现余额填入金额。","点击全部。","后续填入扣除限制后的最大值。","待追偿或冻结金额不可用。","WithdrawalRequest","客户端金额计算","失败不改变原值。"],
    ["C-20-05-CTL-07","费用税费明细","查看手续费、税费和预计到账。","点击明细。","后续展示配置与身份相关说明。","不把税费示例写成最终值。","CommissionRuleSnapshot","GET /promotion/withdrawal-rule","失败保留门槛与到账范围。"],
    ["C-20-05-CTL-08","提交提现","提交提现申请。","点击确认提现。","后续创建 WithdrawalRequest。","账户、金额、权限、追偿、幂等校验通过。","WithdrawalRequest","POST /promotion/withdrawals","未知结果先查询幂等键，禁止重复。"],
    ["C-20-05-CTL-09","提现记录","查看处理中、成功和失败。","点击历史记录。","后续展开提现详情。","仅本人可见。","WithdrawalRequest","GET /promotion/withdrawals","失败保留最近记录。"],
    ["C-20-05-CTL-10","失败重试","处理到账失败。","点击重试。","后续先核对账户和原请求再提交。","不得重复扣减余额。","WithdrawalRequest","POST /promotion/withdrawals/{id}/retry","失败保留错误码。"],
    ["C-20-05-CTL-11","账户异常申诉","请求平台审核异常账户。","点击申诉。","后续创建账户复核草稿。","携带脱敏账户和审核原因。","PromotionAppeal","POST /promotion/account-appeals","失败保留材料。"],
    ["C-20-05-CTL-12","待追偿明细","查看余额不足形成的追偿。","点击待追偿。","后续展示退款来源和未来佣金抵扣。","不得自动从外部账户扣款。","ClawbackReceivable","GET /promotion/clawbacks","失败保留金额。"],
    ["C-20-05-CTL-13","提现规则","查看门槛、费用、到账和税费规则。","点击规则。","后续展示 CommissionRuleSnapshot。","明确全部可配置。","CommissionRuleSnapshot","GET /promotion/withdrawal-rule","失败保留版本号。"],
    ["C-20-05-CTL-14","提现帮助","获取资金和账户支持。","点击帮助。","后续进入平台客服并携带账户上下文。","防重复创建会话。","Conversation","POST /support-conversations","失败保留帮助说明。"]
  ])
};

export const ui6b2ScenarioSeeds = Object.fromEntries(Object.entries(ui6b2PageDefinitions).map(([pageId, page]) => [pageId, Object.fromEntries(page.scenarios.map((scenario) => [scenario.id, { pageId, scenarioId: scenario.id, reviewDecision: scenario.decision }]))]));

export const ui6b2Entities = [
  { id: "PR-260501-0068-01", type: "PromotionRelationship", name: "林知夏与一级成员李女士推广关系" },
  { id: "AT-260501-WX-001", type: "AttributionTouch", name: "微信小程序卡片首次有效触点" },
  { id: "PM-260801-KIT-01", type: "PromotionMaterial", name: "模块化厨房推广海报" },
  { id: "PPE-KIT-NA-20", type: "PromotedProductEligibility", name: "L型模块化厨房可推广资格" },
  { id: "PO-260728-018", type: "PromotionOrder", name: "一级成员模块化厨房推广订单" },
  { id: "CLE-260728-018-E", type: "CommissionLedgerEntry", name: "预计一级佣金账本项" },
  { id: "CRS-260801-V1", type: "CommissionRuleSnapshot", name: "V1二级分销演示规则快照" },
  { id: "WA-0068-WX", type: "WithdrawalAccount", name: "林知夏微信零钱收款账户" },
  { id: "WR-260731-009", type: "WithdrawalRequest", name: "佣金提现申请" },
  { id: "CR-260801-003", type: "ClawbackReceivable", name: "退款后余额不足待追偿款" }
];

export const ui6b2IdMigrations = [{
  legacyId: "C-20",
  replacements: ["C-20-01", "C-20-02", "C-20-03", "C-20-04", "C-20-05"],
  strategy: "alias-to-first-persistent-page",
  aliasTarget: "C-20-01",
  note: "旧‘推广中心’拆为首页、素材邀请、二级团队、推广订单佣金、佣金账户提现五个持久任务页；绑定、空态、冻结、冲减和提现失败继续作为同页场景。"
}];
