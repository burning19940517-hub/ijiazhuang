const page = (id, name, objective, entry, exits, objects, regions, rules, scenarios) => ({
  id,
  name,
  prdMapping: "本轮 UI-3 方案确认与交易起点",
  module: "选品与测量",
  role: "已登录消费者",
  priority: "P0",
  objective,
  entry,
  exits,
  objects,
  regions,
  rules,
  responsive: "以 390px 手机画布为主；375px 保持金额、截止时间与主操作可读，430px 增加卡片留白；780px 桌面预览增加横向信息密度但不改变订单层级。",
  scenarios
});

export const ui3PageDefinitions = {
  "C-09-01": page(
    "C-09-01",
    "尺寸与方案确认",
    "基于当前 SelectionItem 的只读 MeasurementSnapshot 核对空间、方案、材料与责任，并形成 ProposalAcceptance。",
    "C-07-05 自测快照完成、C-08-02 平台量房报告完成、方案更新通知",
    ["C-09-02 最终报价与商家确认进度", "返回当前测量快照", "申请方案修改"],
    ["SelectionItem", "MeasurementSnapshot", "SolutionProposal", "ProposalVersion", "ProposalAcceptance", "ResponsibilitySnapshot"],
    ["选品项与快照上下文", "版本与更新提示", "空间尺寸摘要", "方案效果", "材料/SKU/数量", "包含与不含", "责任说明", "修改与确认"],
    [
      "业务顺序必须是 SelectionItem + MeasurementSnapshot → SolutionProposal/QuoteVersion；本页不生成正式订单。",
      "用户确认只生成 ProposalAcceptance，并保留方案版本、测量快照与责任版本。",
      "快照或方案版本更新后，旧接受记录失效，用户必须重新查看差异。",
      "自测尺寸错误由用户承担；平台量房测量错误由平台负责；商品质量平台负责；安装质量工人负责。"
    ],
    [
      { id: "ready", name: "方案可确认", decision: "核对当前版本并生成 ProposalAcceptance" },
      { id: "self-measure-risk", name: "用户自测风险提示", decision: "接受尺寸责任或申请平台复核" },
      { id: "version-updated", name: "快照/方案版本已更新", decision: "重新查看差异后再确认" }
    ]
  ),
  "C-09-02": page(
    "C-09-02",
    "最终报价与商家确认进度",
    "查看 QuoteVersion 的费用拆分与量房抵扣资格，并等待商家确认履约能力或处理拒绝、超时和新报价。",
    "C-09-01 方案已接受、商家报价或确认状态通知",
    ["C-09-03 主订单确认与提交", "返回 C-09-01 查看方案", "处理商家新报价或替代方案"],
    ["SolutionProposal", "ProposalAcceptance", "QuoteVersion", "MerchantFulfillmentConfirmation", "MeasurementCreditPolicy", "RefundPolicyDraft"],
    ["报价版本", "费用拆分", "量房抵扣", "商家确认状态", "新旧报价差异", "规则不确定项", "恢复入口", "下一步"],
    [
      "QuoteVersion 仍属于方案与报价确认阶段；商家履约确认前不得生成 MainOrder。",
      "报价独立展示商品、定制、配送、安装、优惠与 99 元量房抵扣，抵扣资格来自后台配置。",
      "商家待确认、已确认、拒绝、超时、提出新报价均是本页场景。",
      "已付款项在方案未定案时的处理规则尚未正式确定，统一标注“业务规则待配置/待确认”，不得伪造自动退款政策。"
    ],
    [
      { id: "merchant-pending", name: "待商家确认", decision: "等待履约确认并查看预计时限" },
      { id: "merchant-confirmed", name: "商家已确认", decision: "核对锁定报价后进入主订单确认" },
      { id: "merchant-rejected", name: "商家拒绝履约", decision: "选择替代商家、调整方案或退出当前项" },
      { id: "merchant-timeout", name: "商家确认超时", decision: "继续催办或由平台改派商家" },
      { id: "merchant-counteroffer", name: "商家提出新报价", decision: "比较版本差异并重新确认" }
    ]
  ),
  "C-09-03": page(
    "C-09-03",
    "主订单确认与提交",
    "在尺寸方案、最终报价和商家履约能力均确认后，核对拆单、交付、责任和阶段款，提交后才生成正式 MainOrder。",
    "C-09-02 所有进入本单的选品项已满足确认条件",
    ["C-10-01 首期阶段款支付单", "返回 C-09-02 报价确认", "后续订单中心（本包不绘制）"],
    ["PurchaseSession", "SelectionItem", "MainOrderDraft", "MerchantSubOrderDraft", "OrderItemDraft", "MeasurementSnapshot", "StagePaymentPlan", "AgreementVersion"],
    ["确认条件", "MainOrder 聚合摘要", "商家子单", "订单项与快照", "收货与交付批次", "发票/协议", "责任与退款边界", "阶段款计划", "提交"],
    [
      "只有满足尺寸方案、最终报价、商家履约确认的 SelectionItem 才能进入本次 MainOrderDraft；未完成商品不被全局锁死。",
      "提交成功后才生成正式 MainOrder、MerchantSubOrder 与 OrderItem；禁止先生成主订单再确认尺寸。",
      "OrderItem 必须绑定 selectionItemId 与 MeasurementSnapshot；同 SKU 二次购买仍按 SelectionItem 区分。",
      "物流、安装、阶段款与退款按 MerchantSubOrder/OrderItem 可追踪，MainOrder 只做聚合展示。",
      "待发货前用户可提交退款申请进入平台审核；待发货及之后联系平台客服，由后台处理。"
    ],
    [
      { id: "single-merchant-ready", name: "单商家可提交", decision: "核对信息并生成正式主订单" },
      { id: "multi-merchant-split", name: "多商家拆单", decision: "理解聚合主单与分商家履约关系" },
      { id: "partial-items-unready", name: "部分商品条件未满足", decision: "仅提交已就绪商品或返回处理未完成项" },
      { id: "validation-blocked", name: "地址/协议/发票校验阻断", decision: "修正必填信息后再提交" }
    ]
  ),
  "C-10-01": page(
    "C-10-01",
    "阶段款支付单/微信支付确认",
    "展示当前 StagePayment 的所属订单、期次、金额组成、触发节点、截止时间与微信支付确认。",
    "C-09-03 正式 MainOrder 生成、支付中心具体支付任务、阶段款触发通知",
    ["C-10-02 支付结果与下一步", "返回主订单摘要", "我的 > 支付中心"],
    ["MainOrder", "MerchantSubOrder", "OrderItem", "StagePayment", "StagePaymentPolicy", "PaymentAttempt", "AgreementAcceptance"],
    ["支付单上下文", "所属主单/子单", "阶段计划", "金额计算", "优惠/抵扣", "触发节点", "截止与逾期后果", "协议", "微信支付"],
    [
      "30%/50%/20% 是 V1 可配置演示基线，比例、触发节点、截止时间和逾期结果均由后台配置。",
      "首款：主订单生成后触发，24 小时内支付；演示逾期结果为订单自动关闭并释放履约资源。",
      "中期款：备货/定制完成且平台审核可发货后触发，72 小时内支付；演示逾期结果为暂停发货。",
      "尾款：安装完成提交验收后触发；未处理时安装完成 30 天进入自动确认完工流程，争议/整改中暂停。",
      "本页是具体 StagePayment 任务，不新增底部“支付”一级导航；支付中心仍位于“我的”。"
    ],
    [
      { id: "deposit-due", name: "首款30%待支付", decision: "确认主订单与首款金额后支付" },
      { id: "midterm-due", name: "中期款50%待支付", decision: "核对可发货条件与子单后支付" },
      { id: "final-due", name: "尾款20%待支付", decision: "核对验收与争议状态后支付" },
      { id: "deadline-near", name: "支付倒计时临近", decision: "在截止前完成支付或了解逾期后果" },
      { id: "payment-overdue", name: "支付已逾期", decision: "查看订单关闭或暂停发货的处理路径" }
    ]
  ),
  "C-10-02": page(
    "C-10-02",
    "支付结果与下一步",
    "在同一支付结果页展示成功、失败、取消、处理中和重复支付拦截，并提供与结果一致的下一步。",
    "C-10-01 微信支付返回、支付中心查询支付结果、支付状态通知",
    ["返回具体订单/子单", "我的 > 支付中心", "重试或查询支付结果"],
    ["StagePayment", "PaymentAttempt", "WechatPaymentResult", "MainOrder", "MerchantSubOrder", "PaymentStatusQuery"],
    ["结果主状态", "支付单与金额", "订单影响", "结果时间线", "失败/取消恢复", "处理中查询", "重复支付保护", "下一步"],
    [
      "支付成功、失败、用户取消、结果处理中、重复支付拦截均是本页场景，不拆页面。",
      "只有确认成功的支付结果才能更新 StagePayment；处理中不得提前标记已支付。",
      "重复支付校验以 StagePayment 与有效 PaymentAttempt 为准，拦截后引导查询已有结果。",
      "支付结果页不新增支付一级导航；用户可返回具体订单或从“我的 > 支付中心”管理。"
    ],
    [
      { id: "success", name: "支付成功", decision: "查看阶段款生效结果与订单下一步" },
      { id: "failed", name: "支付失败", decision: "检查原因后安全重试" },
      { id: "cancelled", name: "用户取消支付", decision: "返回支付单或在截止前再次支付" },
      { id: "processing", name: "支付结果处理中", decision: "等待查询结果且避免重复发起" },
      { id: "duplicate-blocked", name: "重复支付被拦截", decision: "查询已有支付尝试与最终状态" }
    ]
  )
};

const pending = (id, label, pageId, purpose, userAction, expectedResult, validation, dataObject, futureInterface, recovery) => ({
  id,
  label,
  pageId,
  purpose,
  userAction,
  expectedResult,
  validation,
  dataObject,
  futureInterface,
  sideEffects: "当前页面绘制阶段不执行路由、方案接受、报价确认、商家确认、订单创建、支付、退款、通知、库存、审计或资金副作用。",
  recovery,
  currentStatus: "interaction-pending"
});

export const ui3ControlAnnotations = {
  "C-09-01": [
    pending("C-09-01-CTL-01", "返回测量快照", "C-09-01", "返回当前 SelectionItem 的测量结果。", "点击返回。", "后续回 C-07-05 或 C-08-02。", "快照与来源必须属于当前 selectionItemId。", "NavigationState", "客户端路由", "来源缺失时回 C-06 当前选品项。"),
    pending("C-09-01-CTL-02", "切换当前选品项", "C-09-01", "在已达到方案阶段的商品间切换。", "点击选品项上下文。", "后续加载对应 Snapshot 和 Proposal。", "未完成商品只显示状态，不得被全局锁定。", "SelectionItem", "GET /purchase-sessions/{id}/proposal-eligible-items", "加载失败保留当前 SEL-KIT-001。"),
    pending("C-09-01-CTL-03", "查看只读测量快照", "C-09-01", "核对方案依据的空间与尺寸。", "点击快照编号。", "后续展示 MS-KIT-001-V1 的只读明细与证据。", "Snapshot 必须冻结且与 ProposalVersion 绑定。", "MeasurementSnapshot", "GET /measurement-snapshots/{id}", "无法加载时禁止确认并可重试。"),
    pending("C-09-01-CTL-04", "方案效果图/空间视图", "C-09-01", "查看当前方案在真实空间的效果与布局。", "滑动媒体或选择空间。", "后续切换效果、平面和关键节点图。", "媒体版本必须与 SP-KIT-2026-03-V2 一致。", "SolutionProposal", "GET /solution-proposals/{id}/media", "加载失败保留平面摘要。"),
    pending("C-09-01-CTL-05", "材料/SKU/数量清单", "C-09-01", "核对方案包含的商品与定制数量。", "展开材料清单。", "后续显示 SKU、规格、数量与替代限制。", "清单必须与 QuoteVersion 的计价对象一致。", "ProposalMaterialLine", "GET /solution-proposals/{id}/materials", "差异时刷新版本并阻断确认。"),
    pending("C-09-01-CTL-06", "包含与不含", "C-09-01", "明确方案服务边界。", "展开包含/不含项。", "后续展示主材、辅材、拆旧、物业和额外工程边界。", "不得把未报价项目写成已包含。", "ProposalScope", "GET /solution-proposals/{id}/scope", "规则不清时联系平台顾问。"),
    pending("C-09-01-CTL-07", "版本差异", "C-09-01", "在 Snapshot 或 Proposal 更新后重新核对变化。", "点击更新提示。", "后续展示前后尺寸、材料和金额影响。", "旧 ProposalAcceptance 必须失效。", "ProposalVersion", "GET /solution-proposals/{id}/diff", "差异加载失败不得沿用旧确认。"),
    pending("C-09-01-CTL-08", "申请修改/平台复核", "C-09-01", "对尺寸、布局或材料提出修改。", "点击申请修改。", "后续创建方案修改请求或平台复核任务。", "需选择具体对象和原因；不修改只读 Snapshot。", "ProposalChangeRequest", "POST /proposal-change-requests", "失败保留意见草稿。"),
    pending("C-09-01-CTL-09", "确认当前方案", "C-09-01", "接受当前方案版本并进入报价确认。", "点击主按钮。", "后续仅生成 ProposalAcceptance，不创建正式订单。", "版本最新、材料完整、责任提示已确认。", "ProposalAcceptance", "POST /proposal-acceptances", "校验失败停留并定位变化项。")
  ],
  "C-09-02": [
    pending("C-09-02-CTL-01", "返回方案确认", "C-09-02", "返回当前 QuoteVersion 对应方案。", "点击返回。", "后续回 C-09-01。", "保持商家确认状态与倒计时。", "NavigationState", "客户端路由", "回 C-06 当前选品项。"),
    pending("C-09-02-CTL-02", "切换报价选品项", "C-09-02", "切换可独立报价的 SelectionItem。", "点击上下文入口。", "后续加载对应 QuoteVersion。", "同 SKU 按 selectionItemId 区分。", "SelectionItem", "GET /purchase-sessions/{id}/quotes", "失败保留当前 QV-KIT-004。"),
    pending("C-09-02-CTL-03", "报价版本", "C-09-02", "查看报价版本、有效期与方案绑定关系。", "点击版本编号。", "后续展示 QuoteVersion 历史与变更原因。", "版本必须绑定 ProposalAcceptance 与 Snapshot。", "QuoteVersion", "GET /quotes/{id}/versions", "过期时刷新报价而不自动接受。"),
    pending("C-09-02-CTL-04", "费用明细", "C-09-02", "核对商品、定制、配送、安装、优惠和抵扣。", "展开明细。", "后续显示逐行计价依据。", "合计必须等于各项加减总和。", "QuoteLine", "GET /quotes/{id}/lines", "金额不一致时阻断并联系平台。"),
    pending("C-09-02-CTL-05", "量房抵扣资格", "C-09-02", "查看 99 元抵扣条件及是否满足。", "点击抵扣明细。", "后续展示最低消费、有效期、退款配置与规则版本。", "资格必须来自后台配置，不得写死。", "MeasurementCreditPolicy", "GET /measurement-credit/eligibility", "加载失败暂不计抵扣并允许刷新。"),
    pending("C-09-02-CTL-06", "商家确认时间线", "C-09-02", "追踪履约确认、拒绝、超时或新报价。", "点击状态节点。", "后续展示时间、商家原因与平台处理。", "只允许当前商家更新自己的确认记录。", "MerchantFulfillmentConfirmation", "GET /merchant-confirmations/{id}/timeline", "状态冲突时刷新最新记录。"),
    pending("C-09-02-CTL-07", "处理拒绝/超时", "C-09-02", "恢复无法履约的当前商品。", "点击处理入口。", "后续选择替代商家、调整方案或退出该项。", "不影响其他已确认 SelectionItem。", "FulfillmentRecovery", "POST /merchant-confirmations/{id}/recover", "失败保留当前报价与方案。"),
    pending("C-09-02-CTL-08", "比较并接受新报价", "C-09-02", "处理商家提出的 QuoteVersion 新版本。", "点击版本差异或接受。", "后续重新生成报价接受记录。", "必须展示金额、范围与交期差异；旧接受失效。", "QuoteAcceptance", "POST /quote-acceptances", "放弃后保留旧版本但不得进入订单确认。"),
    pending("C-09-02-CTL-09", "进入主订单确认", "C-09-02", "在方案、报价和商家履约均确认后继续。", "点击主按钮。", "后续进入 C-09-03 的 MainOrderDraft。", "三个确认条件全部满足；本操作不直接创建正式订单。", "MainOrderDraft", "POST /main-order-drafts", "条件变化时停留并说明。")
  ],
  "C-09-03": [
    pending("C-09-03-CTL-01", "返回最终报价", "C-09-03", "返回报价与商家确认页。", "点击返回。", "后续回 C-09-02。", "保留订单草稿填写。", "NavigationState", "客户端路由", "草稿失败时保留本地信息。"),
    pending("C-09-03-CTL-02", "查看确认条件", "C-09-03", "核对进入正式订单前的三项门槛。", "点击条件状态。", "后续展示方案、报价、履约确认的来源记录。", "只允许全部通过的 item 进入草稿。", "OrderEligibility", "GET /purchase-sessions/{id}/order-eligibility", "失效项移出当前草稿但不锁死。"),
    pending("C-09-03-CTL-03", "MainOrder聚合摘要", "C-09-03", "查看本次准备提交的总金额与商家数。", "点击聚合摘要。", "后续展示主单草稿下的子单结构。", "聚合金额等于全部子单与优惠分摊。", "MainOrderDraft", "GET /main-order-drafts/{id}", "不一致时刷新报价快照。"),
    pending("C-09-03-CTL-04", "商家子单", "C-09-03", "查看 MerchantSubOrder 的独立履约范围。", "点击商家分组。", "后续展开交付批次、安装、阶段款与退款追踪。", "每个 OrderItem 只属于一个商家子单。", "MerchantSubOrderDraft", "GET /main-order-drafts/{id}/suborders", "单个商家异常不覆盖其他子单。"),
    pending("C-09-03-CTL-05", "订单项与快照", "C-09-03", "核对 selectionItemId、SKU 与 MeasurementSnapshot。", "点击订单项。", "后续显示方案、报价和快照来源。", "同 SKU 二次购买必须展示不同 selectionItemId。", "OrderItemDraft", "GET /order-item-drafts/{id}", "映射错误时阻断提交。"),
    pending("C-09-03-CTL-06", "收货地址与交付批次", "C-09-03", "确认每个子单的收货和预计交付。", "点击编辑。", "后续选择有效地址与批次。", "地址在配送/安装服务范围内。", "DeliveryPlan", "PATCH /main-order-drafts/{id}/delivery", "校验失败保留草稿并提示改址。"),
    pending("C-09-03-CTL-07", "发票信息", "C-09-03", "选择不开票、个人或企业发票。", "点击发票入口。", "后续写入抬头与税号。", "企业税号格式校验；开票对象按商家拆分。", "InvoiceProfile", "PATCH /main-order-drafts/{id}/invoice", "错误内联显示。"),
    pending("C-09-03-CTL-08", "协议与责任确认", "C-09-03", "确认交易协议、安装统一定价与责任边界。", "勾选协议。", "后续记录 AgreementVersion 与时间。", "协议最新；禁止师傅线下加价提示可见。", "AgreementAcceptance", "POST /agreement-acceptances", "版本变化时要求重新确认。"),
    pending("C-09-03-CTL-09", "阶段款计划", "C-09-03", "在提交前理解 30/50/20 演示计划。", "展开阶段款。", "后续展示触发、截止与逾期结果。", "比例和节点标注后台可配置。", "StagePaymentPlan", "GET /stage-payment-plans/preview", "配置加载失败不得提交。"),
    pending("C-09-03-CTL-10", "提交并生成正式主订单", "C-09-03", "提交完整草稿并生成正式订单结构。", "点击主按钮。", "后续才创建 MainOrder、MerchantSubOrder、OrderItem 和首期 StagePayment。", "门槛、地址、协议、发票与配置全部通过；防重复提交。", "MainOrder", "POST /main-orders", "失败保持草稿与幂等键，可安全重试。")
  ],
  "C-10-01": [
    pending("C-10-01-CTL-01", "返回主订单", "C-10-01", "返回当前 StagePayment 所属 MainOrder。", "点击返回。", "后续回主单摘要或支付中心来源。", "支付尝试处理中时提示查询结果。", "NavigationState", "客户端路由", "回我的支付中心。"),
    pending("C-10-01-CTL-02", "支付单上下文", "C-10-01", "核对支付单、主单、子单与期次。", "点击上下文。", "后续展示关联订单和 OrderItem。", "只能访问本人订单；关联关系不可变。", "StagePayment", "GET /stage-payments/{id}", "加载失败禁止发起支付。"),
    pending("C-10-01-CTL-03", "阶段计划", "C-10-01", "查看 30/50/20 全期次与当前阶段。", "点击阶段节点。", "后续展示触发条件、截止和状态。", "比例总和为100%，配置版本一致。", "StagePaymentPolicy", "GET /stage-payment-policies/{id}", "配置变化时刷新金额预览。"),
    pending("C-10-01-CTL-04", "金额计算明细", "C-10-01", "核对基数、比例、优惠/抵扣和应付。", "展开金额明细。", "后续显示逐项公式与分摊。", "应付金额与 StagePayment 快照一致。", "PaymentAmountBreakdown", "GET /stage-payments/{id}/breakdown", "不一致时阻断支付。"),
    pending("C-10-01-CTL-05", "所属商家子单", "C-10-01", "查看当前阶段款覆盖哪些 MerchantSubOrder。", "点击子单标签。", "后续展示分商家金额与履约状态。", "不得把不同商家的金额混成不可追踪项。", "MerchantSubOrder", "GET /stage-payments/{id}/allocations", "单个子单异常显示独立恢复。"),
    pending("C-10-01-CTL-06", "截止倒计时", "C-10-01", "理解当前支付时限与逾期后果。", "点击倒计时或规则。", "后续展示配置的截止时间和自动动作。", "服务器时间、支付状态和政策版本一致。", "PaymentDeadline", "GET /stage-payments/{id}/deadline", "时间不同步时刷新服务端时间。"),
    pending("C-10-01-CTL-07", "逾期处理", "C-10-01", "在已逾期时查看订单关闭或暂停发货。", "点击处理入口。", "后续按当前期次展示客服或恢复路径。", "自动动作来自后台配置，不得客户端私自执行。", "StagePayment", "GET /stage-payments/{id}/overdue-result", "状态未同步时查询订单最新状态。"),
    pending("C-10-01-CTL-08", "支付协议", "C-10-01", "确认支付服务、阶段款与订单规则。", "勾选并查看协议。", "后续记录协议版本。", "协议最新且金额未变化。", "AgreementAcceptance", "POST /payment-agreements", "版本变化时重新确认。"),
    pending("C-10-01-CTL-09", "微信支付", "C-10-01", "为当前 StagePayment 创建微信支付尝试。", "点击主按钮。", "后续调用微信支付并进入 C-10-02。", "防重复提交、支付单可支付、金额和截止有效。", "PaymentAttempt", "POST /stage-payments/{id}/wechat-attempts", "失败保留支付单并可安全重试。"),
    pending("C-10-01-CTL-10", "我的支付中心", "C-10-01", "说明支付中心的真实主入口。", "点击辅助入口。", "后续进入我的 > 支付中心。", "不新增底部支付一级导航。", "NavigationState", "客户端路由", "返回当前支付单。")
  ],
  "C-10-02": [
    pending("C-10-02-CTL-01", "返回支付单", "C-10-02", "返回当前 StagePayment 详情。", "点击返回。", "后续回 C-10-01 或支付中心。", "成功态返回只读支付单；处理中先查询。", "NavigationState", "客户端路由", "回我的支付中心。"),
    pending("C-10-02-CTL-02", "支付结果主状态", "C-10-02", "查看当前 PaymentAttempt 的权威结果。", "点击状态卡。", "后续展示渠道状态、时间和流水摘要。", "以服务端查询结果为准；处理中不标已支付。", "WechatPaymentResult", "GET /payment-attempts/{id}", "查询失败保留未知态并可刷新。"),
    pending("C-10-02-CTL-03", "订单影响", "C-10-02", "了解本次结果对订单和履约的影响。", "点击订单摘要。", "后续显示 StagePayment 与 MerchantSubOrder 状态。", "失败/取消不得推进订单；成功只推进当前期次。", "MainOrder", "GET /stage-payments/{id}/effects", "状态冲突时刷新订单。"),
    pending("C-10-02-CTL-04", "结果时间线", "C-10-02", "追踪创建、渠道返回与平台确认。", "点击时间线。", "后续显示各节点与最近查询时间。", "记录按 PaymentAttempt 隔离且不可篡改。", "PaymentStatusQuery", "GET /payment-attempts/{id}/timeline", "缺少渠道结果时保持处理中。"),
    pending("C-10-02-CTL-05", "重新支付", "C-10-02", "在失败或取消后创建安全的新尝试。", "点击重试。", "后续回 C-10-01 或创建新 PaymentAttempt。", "原尝试已终态、支付单仍可支付、未过期。", "PaymentAttempt", "POST /stage-payments/{id}/retry", "创建失败保留原结果。"),
    pending("C-10-02-CTL-06", "查询支付结果", "C-10-02", "处理中或重复拦截时查询权威状态。", "点击查询。", "后续刷新 PaymentAttempt 与 StagePayment。", "查询节流且防重复。", "PaymentStatusQuery", "POST /payment-attempts/{id}/query", "超时保持处理中并提示稍后再查。"),
    pending("C-10-02-CTL-07", "查看主订单/下一步", "C-10-02", "在成功后返回订单查看下一阶段。", "点击主按钮。", "后续进入具体主单或子单。", "仅成功态开放；本包不绘制订单中心页面。", "MainOrder", "客户端路由 + GET /main-orders/{id}", "订单页未开放时回支付中心。"),
    pending("C-10-02-CTL-08", "我的支付中心", "C-10-02", "管理全部待付与历史支付单。", "点击辅助入口。", "后续进入我的 > 支付中心。", "不新增支付一级导航。", "NavigationState", "客户端路由", "返回当前支付结果。")
  ]
};

export const ui3ScenarioSeeds = Object.fromEntries(
  Object.entries(ui3PageDefinitions).map(([pageId, definition]) => [
    pageId,
    Object.fromEntries(definition.scenarios.map((scenario) => [scenario.id, { reviewState: scenario.id }]))
  ])
);

export const ui3Entities = [
  { id: "SP-KIT-2026-03-V2", type: "SolutionProposal", parentId: "SEL-KIT-001", snapshotId: "MS-KIT-001-V1", status: "review-ready" },
  { id: "PA-KIT-2026-03-V2", type: "ProposalAcceptance", parentId: "SP-KIT-2026-03-V2", status: "pending" },
  { id: "QV-KIT-004", type: "QuoteVersion", parentId: "SP-KIT-2026-03-V2", amount: 89301, status: "merchant-pending" },
  { id: "MFC-CDJJ-004", type: "MerchantFulfillmentConfirmation", parentId: "QV-KIT-004", status: "pending" },
  { id: "MOD-240731-016", type: "MainOrderDraft", parentId: "PS-240731-08", note: "提交前草稿，不是正式主订单" },
  { id: "MO-240731-016", type: "MainOrder", parentId: "PS-240731-08", status: "created-after-submit" },
  { id: "MSO-240731-016-A", type: "MerchantSubOrder", parentId: "MO-240731-016", merchantId: "MER-CDJJ-01" },
  { id: "OI-240731-016-01", type: "OrderItem", parentId: "MSO-240731-016-A", selectionItemId: "SEL-KIT-001", snapshotId: "MS-KIT-001-V1" },
  { id: "SPAY-240731-016-01", type: "StagePayment", parentId: "MO-240731-016", ratio: 0.3, amount: 26790.3, status: "due" },
  { id: "PAYATTEMPT-WX-016-01", type: "PaymentAttempt", parentId: "SPAY-240731-016-01", channel: "wechat", status: "not-started" }
];

export const ui3IdMigrations = [
  {
    legacyId: "C-09",
    replacements: ["C-09-01", "C-09-02", "C-09-03"],
    strategy: "alias-to-first-persistent-page",
    aliasTarget: "C-09-01",
    note: "旧“订单确认”拆为方案确认、报价/商家确认、主订单提交三个持久任务页；异常与确认状态保留为同页场景。"
  },
  {
    legacyId: "C-10",
    replacements: ["C-10-01", "C-10-02"],
    strategy: "alias-to-first-persistent-page",
    aliasTarget: "C-10-01",
    note: "旧“微信支付结果”拆为具体阶段支付单与支付结果两个持久任务页；支付结果状态保留为同页场景。"
  }
];
