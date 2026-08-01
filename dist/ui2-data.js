const page = (id, name, objective, entry, exits, objects, regions, rules, scenarios, responsive = "以 390px 手机画布为主；375px 保持单列与底部安全区，430px 增加卡片留白；桌面评审只扩展内容密度，不改变业务层级。") => ({
  id,
  name,
  prdMapping: "本轮 UI-2 任务边界",
  module: "选品与测量",
  role: "已登录消费者",
  priority: "P0",
  objective,
  entry,
  exits,
  objects,
  regions,
  rules,
  responsive,
  scenarios
});

export const ui2PageDefinitions = {
  "C-06": page(
    "C-06",
    "购物车/选品清单",
    "按购买会话和商家核对商品、规格、库存与测量状态，为每个选品项保留独立任务入口。",
    "商品详情加入选品、我的选品清单、未完成购买会话恢复",
    ["C-07-01 测量方式选择", "返回 C-04 商品详情", "后续 C-09 订单确认（未绘制）"],
    ["PurchaseSession", "MerchantGroup", "SelectionItem", "SKU", "MeasurementTask"],
    ["购买会话摘要", "商家分组", "选品项与规格", "库存/价格变化", "独立测量状态", "费用汇总", "下一步决策栏"],
    [
      "PurchaseSession 只聚合同一次选购意图，不形成全屋测量完成锁。",
      "每个 SelectionItem 独立关联 MeasurementTask；商品 A 完成不得阻塞商品 B。",
      "同 SKU 再次购买必须创建新的 SelectionItem 与 MeasurementTask。",
      "失效、库存不足或规格变化只阻断受影响选品项，并提供恢复路径。"
    ],
    [
      { id: "multi-merchant", name: "多商家正常选品", decision: "核对各商品独立测量状态后继续" },
      { id: "inventory-changed", name: "失效/库存/规格变化", decision: "处理受影响商品，其他商品仍可继续" }
    ]
  ),
  "C-07-01": page(
    "C-07-01",
    "测量方式选择",
    "为当前 SelectionItem 与 taskId 选择自测或 99 元平台量房，并明确责任与同 SKU 二次购买边界。",
    "C-06 当前商品的测量入口、C-04 购买前测量 CTA",
    ["C-07-02 自测说明与范围", "C-08-01 99元量房预约", "返回 C-06 选品清单"],
    ["PurchaseSession", "SelectionItem", "MeasurementTask", "MeasurementResponsibility", "ServicePolicy"],
    ["当前商品/任务上下文", "同会话任务切换", "自测方案", "平台量房方案", "责任说明", "同 SKU 新任务提示", "下一步决策"],
    [
      "测量方式绑定当前 MeasurementTask，不修改其他商品任务。",
      "商品 A 已完成时商品 B 仍可创建任务；同 SKU 再购是新 SelectionItem，不称为重新测量。",
      "自测尺寸错误由用户承担；平台 99 元量房的测量错误由平台负责。",
      "抵扣最低消费、有效期和退款规则来自后台配置，前台必须展示配置快照。"
    ],
    [
      { id: "task-isolation", name: "A已完成、B待选择", decision: "只为商品 B 建立测量路径" },
      { id: "same-sku-repeat", name: "同SKU二次购买", decision: "确认这是新选品项与新任务" },
      { id: "platform-preferred", name: "复杂空间建议平台量房", decision: "比较责任与费用后选择方式" }
    ]
  ),
  "C-07-02": page(
    "C-07-02",
    "自测说明与测量范围",
    "依据商品 measurementTemplate 确定整装、局改或散件的采集范围，避免把局部需求强制扩成整屋测量。",
    "C-07-01 选择自行测量",
    ["C-07-03 自测数据录入", "返回 C-07-01 更换方式"],
    ["SelectionItem", "MeasurementTask", "MeasurementTemplate", "House", "Room", "Wall", "ScopeBoundary"],
    ["当前商品/任务上下文", "商品类型模式", "工具与精度说明", "采集对象树", "纳入/未纳入范围", "责任提示", "开始录入"],
    [
      "整装按 House → Room[] → Wall[] → 门窗/障碍物建模。",
      "局改只采集本次施工范围内房间与墙面，并显式记录未纳入范围。",
      "散件完全按商品 measurementTemplate 动态字段采集，不强制整屋流程。",
      "范围确认只创建 MeasurementRevision 草稿，不生成最终 MeasurementSnapshot。"
    ],
    [
      { id: "whole-house", name: "整装完整房屋范围", decision: "确认房间清单与测量工具" },
      { id: "partial-renovation", name: "局改施工范围", decision: "明确纳入与未纳入空间" },
      { id: "component-template", name: "散件动态模板", decision: "仅采集商品安装所需字段" }
    ]
  ),
  "C-07-03": page(
    "C-07-03",
    "自测数据录入",
    "按当前任务的商品类型录入结构化尺寸，并在保存前识别必填缺失与高风险数值。",
    "C-07-02 已确认测量范围、未完成 MeasurementRevision 草稿恢复",
    ["C-07-04 测量照片与佐证", "返回 C-07-02 调整范围", "保存当前 Revision 草稿"],
    ["MeasurementTask", "MeasurementRevision", "MeasurementTemplate", "House", "Room", "Wall", "Opening", "Obstacle"],
    ["任务上下文", "房间/墙面导航", "动态字段表单", "门窗障碍物", "范围边界", "实时校验", "草稿与下一步"],
    [
      "数据只能写入当前 taskId 的 MeasurementRevision，不得写入 house/global 完成状态。",
      "整装可增删房间、每房可增删多堵墙，并记录门窗与障碍物。",
      "局改与散件复用同一页面渲染器，根据 MeasurementTemplate 改变字段与校验。",
      "必填缺失、非正数、单位冲突与明显超范围数值必须内联指出并阻断下一步。"
    ],
    [
      { id: "whole-house-complex", name: "整装·多房多墙", decision: "核对完整房屋对象与异常转角" },
      { id: "partial-scope", name: "局改·施工范围", decision: "只维护本次厨房墙面数据" },
      { id: "component-template", name: "散件·动态字段", decision: "按墙板模板完成净尺寸与基层字段" },
      { id: "missing-required", name: "必填字段缺失", decision: "补齐阻断字段后再继续" },
      { id: "numeric-risk", name: "数值异常待复核", decision: "确认单位或修正明显异常尺寸" }
    ]
  ),
  "C-07-04": page(
    "C-07-04",
    "测量照片与佐证",
    "按房间、墙面或测量对象组织照片，确保必拍项可追溯到具体测量数据。",
    "C-07-03 当前 Revision 的尺寸已达到可保存状态",
    ["C-07-05 测量汇总与责任确认", "返回 C-07-03 修正尺寸"],
    ["MeasurementTask", "MeasurementRevision", "MeasurementEvidence", "Room", "Wall", "MeasuredObject", "UploadJob"],
    ["任务上下文", "对象分组", "必拍/选拍清单", "照片缩略图", "缺失提示", "上传失败恢复", "下一步"],
    [
      "照片数量不固定为三张，必拍项由 MeasurementTemplate 与测量对象共同决定。",
      "每张照片必须归属 roomId、wallId 或 measuredObjectId，并保留拍摄时间与上传状态。",
      "缺少必拍项只阻断当前任务；上传失败可重试且不得丢失本地缩略图。",
      "重拍会形成新的证据版本，不覆盖已进入 MeasurementSnapshot 的历史文件。"
    ],
    [
      { id: "complete", name: "材料齐全", decision: "核对对象归属后进入汇总" },
      { id: "missing-required", name: "缺少必拍项", decision: "补拍厨房B墙插座全景" },
      { id: "upload-failed", name: "上传失败可恢复", decision: "重试失败文件且保留其他材料" }
    ]
  ),
  "C-07-05": page(
    "C-07-05",
    "测量汇总、责任确认与快照",
    "汇总当前 taskId 的范围、尺寸、照片与责任，在无阻断项时生成只读 MeasurementSnapshot。",
    "C-07-04 必拍材料校验完成、历史 Revision 查看",
    ["C-09-01 尺寸与方案确认", "返回 C-07-03/C-07-04 修订", "返回 C-06 切换商品"],
    ["SelectionItem", "MeasurementTask", "MeasurementRevision", "MeasurementSnapshot", "ResponsibilityAcknowledgement"],
    ["商品/任务上下文", "测量摘要", "阻断项", "Revision 历史", "责任四分法", "确认勾选", "只读快照", "后续入口"],
    [
      "只有当前 taskId 通过校验后才可生成 MeasurementSnapshot；快照生成后只读。",
      "修订产生新的 MeasurementRevision，不把所有商品归并成唯一“重新测量”链路。",
      "用户自测尺寸错误由用户承担；平台量房测量错误由平台承担；商品质量平台负责；安装质量工人负责。",
      "当前商品完成不改变同一 PurchaseSession 下其他 SelectionItem 的测量状态。"
    ],
    [
      { id: "ready", name: "可确认并生成快照", decision: "确认责任后冻结当前 Revision" },
      { id: "blocked", name: "存在阻断项", decision: "回到对应尺寸或照片对象修订" },
      { id: "snapshot-readonly", name: "只读快照已生成", decision: "查看历史并等待后续方案确认" }
    ]
  ),
  "C-08-01": page(
    "C-08-01",
    "99元量房预约",
    "为当前 MeasurementTask 采集地址、施工范围、时段与联系人，并展示费用及后台配置规则。",
    "C-07-01 选择平台量房、复杂空间推荐入口",
    ["C-08-02 预约详情与进度", "返回 C-07-01 更换测量方式"],
    ["SelectionItem", "MeasurementTask", "MeasurementBooking", "Address", "ServiceSlot", "PricingPolicy"],
    ["任务上下文", "服务地址", "房屋/施工范围", "可约时段", "联系人", "99元费用", "抵扣/有效期/退款配置", "预约提交"],
    [
      "99 元预约只绑定当前 MeasurementTask，不覆盖其他选品项的测量方式。",
      "地址、范围与时段必须同时处于可服务状态；无时段时保留已填信息。",
      "抵扣最低消费、有效期、退款规则均展示后台配置值与生效版本。",
      "平台对本次平台量房的测量错误负责；商品质量与安装质量责任仍分别归平台和工人。"
    ],
    [
      { id: "available", name: "可预约时段充足", decision: "核对费用规则后提交预约" },
      { id: "no-slots", name: "近期无可约时段", decision: "订阅新时段或调整日期/地址" }
    ]
  ),
  "C-08-02": page(
    "C-08-02",
    "量房预约详情、进度与取消规则",
    "在同一持久页面展示量房预约从待接单到完成或取消的进度、人员信息与取消后果。",
    "C-08-01 预约提交成功、我的 > 量房预约、服务通知",
    ["返回 C-06 当前商品", "查看量房报告", "C-09-01 尺寸与方案确认"],
    ["MeasurementTask", "MeasurementBooking", "BookingAssignment", "WorkerPublicProfile", "MeasurementReport", "CancellationPolicy"],
    ["任务上下文", "预约摘要", "状态时间线", "量房师傅公开信息", "上门信息", "取消后果", "报告摘要", "客服恢复入口"],
    [
      "待接单、已接单、上门途中、已到场、已完成、取消均是本页场景，不拆成页面节点。",
      "师傅未接单时不得伪造人员信息；已接单后仅展示业务所需公开信息。",
      "取消后果按取消时间节点和后台配置计算，提交前必须明确退款或扣费结果。",
      "量房完成只完成当前 MeasurementTask；报告可生成 MeasurementSnapshot，其他商品继续独立处理。"
    ],
    [
      { id: "awaiting-worker", name: "待接单", decision: "等待平台派单或联系客服" },
      { id: "accepted", name: "已接单", decision: "核对师傅与上门安排" },
      { id: "en-route", name: "上门途中", decision: "查看预计到达与联系入口" },
      { id: "arrived", name: "已到场", decision: "确认现场测量范围" },
      { id: "completed", name: "已完成", decision: "查看报告与平台责任快照" },
      { id: "cancel-policy", name: "不同节点取消后果", decision: "比较当前取消扣费与改约" }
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
  sideEffects: "当前页面绘制阶段不执行路由、写入、上传、支付、通知、派单、审计或资金副作用。",
  recovery,
  currentStatus: "interaction-pending"
});

export const ui2ControlAnnotations = {
  "C-06": [
    pending("C-06-CTL-01", "返回商品库", "C-06", "回到选品来源并保留购买会话。", "点击返回。", "后续返回来源页且恢复浏览位置。", "来源缺失时回 C-01。", "NavigationState", "客户端路由", "回 C-01 并保留 PurchaseSession。"),
    pending("C-06-CTL-02", "购买会话 PS-240731-08", "C-06", "查看或切换未完成购买会话。", "点击会话入口。", "后续展示当前账号的会话列表。", "只能访问本人未归档会话。", "PurchaseSession", "GET /purchase-sessions", "加载失败保留当前会话。"),
    pending("C-06-CTL-03", "成都整家严选商家组", "C-06", "批量选择同商家可用选品项。", "点击商家选择框。", "只更新当前商家组选择状态。", "失效项不可选；不能跨会话。", "MerchantGroup", "PATCH /selection-items/batch", "失败恢复逐项选择。"),
    pending("C-06-CTL-04", "厨房局改·商品A", "C-06", "核对商品 A 的 SKU、价格与已完成测量。", "点击选品卡或规格。", "后续进入商品详情或任务摘要。", "重新校验 SKU 版本与库存。", "SelectionItem", "GET /selection-items/SEL-KIT-001", "保留清单并标出变化项。"),
    pending("C-06-CTL-05", "玄关收纳·商品B", "C-06", "继续商品 B 的独立测量任务。", "点击去测量。", "后续进入 C-07-01 并携带 MT-HALL-002。", "不能因商品 A 完成而禁用。", "MeasurementTask", "GET /measurement-tasks/MT-HALL-002", "任务异常时允许新建当前商品任务。"),
    pending("C-06-CTL-06", "同SKU再买一套", "C-06", "为相同 SKU 创建新的选品项。", "点击再次购买。", "后续生成新 SelectionItem 与新 MeasurementTask。", "不得复用旧 taskId 或称为重新测量。", "SelectionItem", "POST /selection-items", "失败保留原商品且可重试。"),
    pending("C-06-CTL-07", "处理规格/库存变化", "C-06", "恢复受影响选品项。", "点击变化提示。", "后续选择替代规格、等待库存或移除该项。", "只修改受影响 SelectionItem。", "SelectionItem", "POST /selection-items/{id}/resolve", "取消后保留变化快照。"),
    pending("C-06-CTL-08", "继续测量/核对方案", "C-06", "按当前清单的未完成项进入下一步。", "点击底部主按钮。", "后续优先打开待测商品；全部测量完成才进入 C-09。", "可用选品项至少一项；阻断项需明确。", "PurchaseSession", "POST /purchase-sessions/{id}/next", "停留并定位首个阻断项。")
  ],
  "C-07-01": [
    pending("C-07-01-CTL-01", "返回选品清单", "C-07-01", "返回当前购买会话。", "点击返回。", "后续回 C-06 并保持商品 B 上下文。", "会话必须仍有效。", "NavigationState", "客户端路由", "回商品详情并保留任务草稿。"),
    pending("C-07-01-CTL-02", "切换当前商品/任务", "C-07-01", "在同会话独立任务间切换。", "点击任务上下文。", "后续列出商品 A、B 与同 SKU 新任务。", "切换不得写入当前选择。", "MeasurementTask", "GET /purchase-sessions/{id}/tasks", "失败保留当前 MT-HALL-002。"),
    pending("C-07-01-CTL-03", "商品A·已完成", "C-07-01", "查看其他商品已完成任务摘要。", "点击商品 A 状态。", "后续只读查看 MT-KIT-001 快照。", "不得锁定商品 B。", "MeasurementSnapshot", "GET /measurement-snapshots/{id}", "返回当前商品继续选择。"),
    pending("C-07-01-CTL-04", "自行测量", "C-07-01", "选择由用户采集当前商品尺寸。", "点击方式卡。", "后续将当前 task 的 responsibility 设为 customer。", "必须阅读精度与责任提示。", "MeasurementTask", "PATCH /measurement-tasks/{id}/method", "失败不改变原方式。"),
    pending("C-07-01-CTL-05", "99元平台量房", "C-07-01", "选择平台为当前任务上门测量。", "点击方式卡。", "后续进入 C-08-01 并展示配置快照。", "地址需在服务范围；不得影响其他 task。", "MeasurementTask", "PATCH /measurement-tasks/{id}/method", "超范围可改地址或回自测。"),
    pending("C-07-01-CTL-06", "查看抵扣与退款配置", "C-07-01", "理解 99 元服务费配置。", "点击规则入口。", "后续展开最低消费、有效期与退款规则。", "规则必须携带版本与生效时间。", "PricingPolicy", "GET /measurement-policies/current", "加载失败禁止确认平台量房。"),
    pending("C-07-01-CTL-07", "为同SKU创建新任务", "C-07-01", "演示同 SKU 二次购买的独立链路。", "点击新建入口。", "后续创建 SEL-KIT-003 与 MT-KIT-003。", "必须关联当前 PurchaseSession 且 ID 全新。", "SelectionItem", "POST /selection-items", "失败不复用旧任务。"),
    pending("C-07-01-CTL-08", "继续当前测量方式", "C-07-01", "按当前选中方式进入对应持久页面。", "点击主按钮。", "自测进 C-07-02，平台量房进 C-08-01。", "方式必选；责任提示已展示。", "MeasurementTask", "POST /measurement-tasks/{id}/confirm-method", "校验失败停留并定位规则。")
  ],
  "C-07-02": [
    pending("C-07-02-CTL-01", "返回方式选择", "C-07-02", "返回当前任务的测量方式选择。", "点击返回。", "后续回 C-07-01。", "草稿范围需提示保存。", "NavigationState", "客户端路由", "保留范围草稿。"),
    pending("C-07-02-CTL-02", "切换任务", "C-07-02", "切换同会话的 SelectionItem/Task。", "点击上下文入口。", "后续切换后加载对应模板。", "未保存范围需显式处理。", "MeasurementTask", "GET /purchase-sessions/{id}/tasks", "取消切换保持当前草稿。"),
    pending("C-07-02-CTL-03", "整装/局改/散件模式", "C-07-02", "展示由商品类型决定的测量范围。", "评审切换场景；产品中不可任意改商品类型。", "后续按 measurementTemplate 渲染对象树。", "类型必须与 SelectionItem 商品一致。", "MeasurementTemplate", "GET /products/{id}/measurement-template", "模板失败保留版本摘要并可重试。"),
    pending("C-07-02-CTL-04", "添加/移除房间", "C-07-02", "维护整装 House 下的 Room[]。", "点击房间管理。", "后续增删房间并更新必测对象。", "至少保留一个房间；有数据时确认删除。", "Room", "POST/DELETE /measurement-revisions/{id}/rooms", "删除失败恢复原房间。"),
    pending("C-07-02-CTL-05", "纳入本次施工范围", "C-07-02", "确认局改需采集的房间与墙面。", "勾选范围对象。", "后续写入 ScopeBoundary.included。", "必须至少纳入一个施工对象。", "ScopeBoundary", "PATCH /measurement-revisions/{id}/scope", "失败保留本地选择。"),
    pending("C-07-02-CTL-06", "未纳入范围说明", "C-07-02", "明确局改不采集的空间。", "查看或编辑排除原因。", "后续写入 excluded 对象与原因。", "不能与 included 重复。", "ScopeBoundary", "PATCH /measurement-revisions/{id}/scope", "冲突时恢复上次有效范围。"),
    pending("C-07-02-CTL-07", "动态模板字段说明", "C-07-02", "说明散件安装所需的净尺寸与基层信息。", "展开字段说明。", "后续展示 measurementTemplate 的字段、单位和示意。", "模板版本需匹配 SKU。", "MeasurementTemplate", "GET /measurement-templates/{id}", "加载失败禁止开始录入。"),
    pending("C-07-02-CTL-08", "开始录入", "C-07-02", "创建或继续当前 MeasurementRevision。", "点击主按钮。", "后续进入 C-07-03 并携带范围快照。", "范围完整且责任提示已展示。", "MeasurementRevision", "POST /measurement-revisions", "失败保留范围并允许重试。")
  ],
  "C-07-03": [
    pending("C-07-03-CTL-01", "返回测量范围", "C-07-03", "回到当前任务范围定义。", "点击返回。", "后续回 C-07-02。", "有修改时需保存或放弃。", "NavigationState", "客户端路由", "保留本地草稿。"),
    pending("C-07-03-CTL-02", "切换任务", "C-07-03", "切换独立 MeasurementTask。", "点击任务上下文。", "后续加载新任务的 Revision 草稿。", "未保存输入不能静默丢失。", "MeasurementRevision", "GET /purchase-sessions/{id}/tasks", "取消切换继续当前输入。"),
    pending("C-07-03-CTL-03", "房间导航", "C-07-03", "在整装的 Room[] 间切换。", "点击客厅/厨房/卧室。", "后续加载该房间的 Wall[]。", "当前墙输入先完成本地校验。", "Room", "GET /measurement-revisions/{id}/rooms", "加载失败保留当前房间。"),
    pending("C-07-03-CTL-04", "添加房间", "C-07-03", "向整装 House 增加房间。", "点击添加房间。", "后续创建新的 Room。", "名称不可重复；数量受模板合理上限约束。", "Room", "POST /measurement-revisions/{id}/rooms", "失败保留房间草稿。"),
    pending("C-07-03-CTL-05", "添加墙面", "C-07-03", "向当前房间增加 Wall。", "点击添加墙面。", "后续创建墙并显示尺寸字段。", "墙名唯一且需至少一堵墙。", "Wall", "POST /measurement-revisions/{id}/walls", "失败不影响既有墙。"),
    pending("C-07-03-CTL-06", "尺寸与动态字段", "C-07-03", "采集墙长、高、门窗、障碍物或散件模板字段。", "输入数值与枚举。", "后续写入当前 Revision 的字段值。", "必填、正数、单位与模板范围校验。", "MeasurementRevision", "PATCH /measurement-revisions/{id}/fields", "错误内联显示且保留输入。"),
    pending("C-07-03-CTL-07", "添加门窗/障碍物", "C-07-03", "记录影响设计与安装的开口和障碍。", "点击添加对象。", "后续绑定当前 wallId。", "边界不能超出墙面，类型必选。", "Opening", "POST /measurement-revisions/{id}/objects", "失败保留对象草稿。"),
    pending("C-07-03-CTL-08", "保存草稿", "C-07-03", "保存当前 Revision 而不生成快照。", "点击保存。", "后续持久化当前 taskId 的草稿。", "允许不完整，但记录未完成字段。", "MeasurementRevision", "PUT /measurement-revisions/{id}", "离线保存并提示稍后同步。"),
    pending("C-07-03-CTL-09", "继续上传照片", "C-07-03", "完成当前字段校验并进入证据采集。", "点击主按钮。", "后续进入 C-07-04。", "阻断级缺失与数值异常必须处理。", "MeasurementRevision", "POST /measurement-revisions/{id}/validate", "定位首个错误并保留所有值。")
  ],
  "C-07-04": [
    pending("C-07-04-CTL-01", "返回尺寸录入", "C-07-04", "回到当前 Revision 的尺寸页面。", "点击返回。", "后续回 C-07-03。", "上传队列需可恢复。", "NavigationState", "客户端路由", "保留上传队列和本地缩略图。"),
    pending("C-07-04-CTL-02", "切换任务", "C-07-04", "切换商品与 taskId。", "点击上下文入口。", "后续加载该任务的证据清单。", "上传中任务不得静默切换。", "MeasurementTask", "GET /purchase-sessions/{id}/tasks", "取消切换或后台继续上传。"),
    pending("C-07-04-CTL-03", "按对象分组", "C-07-04", "查看房间/墙面/测量对象的照片归属。", "点击分组标签。", "后续筛选对应 MeasurementEvidence。", "每条证据必须有归属 ID。", "MeasurementEvidence", "GET /measurement-revisions/{id}/evidence", "归属缺失时进入待整理组。"),
    pending("C-07-04-CTL-04", "上传必拍照片", "C-07-04", "为当前对象补充模板要求的证据。", "点击上传或拍摄。", "后续创建 UploadJob 并绑定对象。", "格式、大小、清晰度与数量规则校验。", "UploadJob", "POST /uploads", "失败保留本地预览并可重试。"),
    pending("C-07-04-CTL-05", "重拍", "C-07-04", "替换模糊或错误角度的证据。", "点击重拍。", "后续创建新证据版本。", "已进快照文件不得被覆盖。", "MeasurementEvidence", "POST /measurement-evidence/{id}/versions", "取消重拍保留旧文件。"),
    pending("C-07-04-CTL-06", "重试上传", "C-07-04", "恢复失败文件。", "点击重试。", "后续继续原 UploadJob 或新建幂等任务。", "校验文件仍在本地且网络可用。", "UploadJob", "POST /uploads/{id}/retry", "再次失败保留队列与错误原因。"),
    pending("C-07-04-CTL-07", "缺失项定位", "C-07-04", "快速定位尚未完成的必拍对象。", "点击缺失提示。", "后续滚动并高亮厨房B墙插座全景。", "缺失计算基于当前模板版本。", "MeasurementTemplate", "POST /measurement-revisions/{id}/evidence-check", "模板失效时刷新后重新核对。"),
    pending("C-07-04-CTL-08", "进入汇总确认", "C-07-04", "校验必拍项并进入汇总。", "点击主按钮。", "后续进入 C-07-05。", "无必拍缺失且无上传中/失败文件。", "MeasurementRevision", "POST /measurement-revisions/{id}/validate-evidence", "保留页面并定位阻断项。")
  ],
  "C-07-05": [
    pending("C-07-05-CTL-01", "返回照片/尺寸", "C-07-05", "回到当前 Revision 的可编辑步骤。", "点击返回。", "后续按阻断对象回 C-07-03 或 C-07-04。", "快照已生成时只能新建 Revision。", "NavigationState", "客户端路由", "保留汇总视图。"),
    pending("C-07-05-CTL-02", "切换任务", "C-07-05", "切换同会话其他商品任务。", "点击任务上下文。", "后续展示对应汇总或草稿。", "不得传播完成状态。", "MeasurementTask", "GET /purchase-sessions/{id}/tasks", "失败保持当前任务。"),
    pending("C-07-05-CTL-03", "查看 Revision 历史", "C-07-05", "追溯当前任务的修订版本。", "点击历史入口。", "后续展示版本、时间、变更人和原因。", "只能查看当前 taskId。", "MeasurementRevision", "GET /measurement-tasks/{id}/revisions", "加载失败保留当前版本。"),
    pending("C-07-05-CTL-04", "修订当前任务", "C-07-05", "针对当前商品创建新的 Revision。", "点击修订。", "后续从快照或最近草稿复制生成新版本。", "不影响其他 SelectionItem；不称全局重新测量。", "MeasurementRevision", "POST /measurement-tasks/{id}/revisions", "失败保持只读快照。"),
    pending("C-07-05-CTL-05", "处理阻断项", "C-07-05", "回到具体错误对象。", "点击阻断卡。", "后续定位缺失尺寸或照片。", "阻断项必须携带 fieldId/objectId。", "ValidationIssue", "GET /measurement-revisions/{id}/issues", "对象已删除时刷新汇总。"),
    pending("C-07-05-CTL-06", "责任确认", "C-07-05", "确认自测、平台、商品和安装责任边界。", "勾选确认。", "后续写入责任确认版本与时间。", "四类责任文案完整且用户可读。", "ResponsibilityAcknowledgement", "POST /measurement-revisions/{id}/acknowledgements", "规则版本变化时要求重新确认。"),
    pending("C-07-05-CTL-07", "生成测量快照", "C-07-05", "冻结当前可用 Revision。", "点击主按钮。", "后续生成只读 MeasurementSnapshot。", "所有阻断清零且责任已确认。", "MeasurementSnapshot", "POST /measurement-snapshots", "失败保持 Revision 可编辑并可重试。"),
    pending("C-07-05-CTL-08", "查看/导出快照", "C-07-05", "查看已生成的只读测量记录。", "点击快照编号。", "后续展示结构化数据与证据索引。", "只读；导出权限与隐私校验。", "MeasurementSnapshot", "GET /measurement-snapshots/{id}", "导出失败仍可在线查看。"),
    pending("C-07-05-CTL-09", "进入方案确认", "C-07-05", "进入当前 SelectionItem 的方案确认。", "点击后续按钮。", "后续进入 C-09-01 并携带当前只读快照。", "当前商品快照可用；不要求其他商品完成。", "SelectionItem", "POST /selection-items/{id}/next", "方案未就绪时保留快照并说明预计时间。")
  ],
  "C-08-01": [
    pending("C-08-01-CTL-01", "返回测量方式", "C-08-01", "回到当前任务的方式选择。", "点击返回。", "后续回 C-07-01。", "预约未提交前保留草稿。", "NavigationState", "客户端路由", "保存本地预约草稿。"),
    pending("C-08-01-CTL-02", "切换任务", "C-08-01", "切换独立平台量房任务。", "点击上下文入口。", "后续加载对应商品、地址与范围。", "草稿未保存时需确认。", "MeasurementTask", "GET /purchase-sessions/{id}/tasks", "取消切换继续当前预约。"),
    pending("C-08-01-CTL-03", "服务地址", "C-08-01", "选择本次上门地址。", "点击地址卡。", "后续选地址并校验服务范围。", "省市区、门牌与定位完整。", "Address", "GET /addresses、POST /service-scope/check", "超范围可改地址或回自测。"),
    pending("C-08-01-CTL-04", "房屋/施工范围", "C-08-01", "说明师傅本次需要测量的对象。", "点击编辑范围。", "后续写入 Booking.scope。", "需与 SelectionItem 类型和任务模板一致。", "MeasurementBooking", "PATCH /measurement-bookings/{id}/scope", "恢复商品默认范围。"),
    pending("C-08-01-CTL-05", "预约时段", "C-08-01", "选择可服务日期与时间窗。", "点击时段。", "后续锁定短时库存。", "时段可用且地址未变化。", "ServiceSlot", "GET /measurement-slots、POST /slots/{id}/hold", "失效后刷新并保留其他信息。"),
    pending("C-08-01-CTL-06", "联系人", "C-08-01", "提供上门联系信息。", "点击编辑姓名与手机。", "后续写入预约联系人。", "姓名 2-20 字；中国大陆手机号格式。", "Contact", "PATCH /measurement-bookings/{id}/contact", "格式错误内联提示。"),
    pending("C-08-01-CTL-07", "抵扣/有效期/退款规则", "C-08-01", "查看后台配置的量房规则快照。", "点击展开规则。", "后续展示最低消费、有效期、退款节点与版本。", "配置加载成功才可提交。", "PricingPolicy", "GET /measurement-policies/current", "加载失败禁止提交并可重试。"),
    pending("C-08-01-CTL-08", "提交99元量房预约", "C-08-01", "为当前任务提交预约并进入支付/详情。", "点击主按钮。", "后续创建预约；真实支付留到交易交互阶段。", "地址、范围、时段、联系人、规则确认完整。", "MeasurementBooking", "POST /measurement-bookings", "失败保留全部填写并释放时段占用。"),
    pending("C-08-01-CTL-09", "订阅可约时段", "C-08-01", "在无时段时登记提醒。", "点击订阅。", "后续创建新时段通知偏好。", "需有有效地址与日期范围。", "AvailabilitySubscription", "POST /measurement-slot-subscriptions", "失败允许手动刷新。")
  ],
  "C-08-02": [
    pending("C-08-02-CTL-01", "返回选品清单", "C-08-02", "回到当前购买会话。", "点击返回。", "后续回 C-06 当前商品。", "保留预约状态。", "NavigationState", "客户端路由", "回预约列表。"),
    pending("C-08-02-CTL-02", "切换任务", "C-08-02", "切换其他商品的量房任务。", "点击上下文入口。", "后续加载对应预约详情。", "不同 taskId 状态不得混用。", "MeasurementTask", "GET /purchase-sessions/{id}/tasks", "失败保持当前预约。"),
    pending("C-08-02-CTL-03", "预约状态时间线", "C-08-02", "查看待接单至完成的可追溯进度。", "点击节点查看详情。", "后续展开状态时间、操作者与说明。", "状态流转单向且取消为终止分支。", "MeasurementBooking", "GET /measurement-bookings/{id}/timeline", "加载失败显示最近同步时间。"),
    pending("C-08-02-CTL-04", "量房师傅公开信息", "C-08-02", "在已接单后核对上门人员。", "点击师傅卡。", "后续查看名称、评分、认证与服务次数。", "待接单时不得展示虚构人员；不公开手机号。", "WorkerPublicProfile", "GET /workers/{id}/public", "人员变更时展示平台重新派单。"),
    pending("C-08-02-CTL-05", "联系平台/师傅", "C-08-02", "处理迟到、范围或上门沟通。", "点击联系入口。", "后续进入聊天或拨号确认流程。", "聊天可发送电话和微信号；本阶段不执行。", "Conversation", "POST /conversations", "失败提供平台客服入口。"),
    pending("C-08-02-CTL-06", "改约", "C-08-02", "在规则允许时调整时段。", "点击改约。", "后续选择新时段并计算影响。", "已到场/已完成不可改约。", "MeasurementBooking", "POST /measurement-bookings/{id}/reschedule", "新时段锁定失败保留原预约。"),
    pending("C-08-02-CTL-07", "取消预约", "C-08-02", "按当前节点计算并确认取消后果。", "点击取消。", "后续展示退款/扣费明细并提交取消。", "完成态不可取消；规则版本必须明确。", "CancellationPolicy", "POST /measurement-bookings/{id}/cancel-preview", "放弃取消返回详情；提交失败保持原状态。"),
    pending("C-08-02-CTL-08", "查看量房报告", "C-08-02", "查看平台完成的测量结果。", "点击报告入口。", "后续展示报告、证据与平台责任。", "仅 completed 且报告可用。", "MeasurementReport", "GET /measurement-reports/{id}", "生成中显示预计完成时间。"),
    pending("C-08-02-CTL-09", "确认测量范围", "C-08-02", "师傅到场后与用户核对本次对象。", "点击确认。", "后续写入现场范围确认。", "仅 arrived；双方范围一致。", "ScopeAcknowledgement", "POST /measurement-bookings/{id}/scope-ack", "有争议时联系平台调整。")
  ]
};

export const ui2ScenarioSeeds = Object.fromEntries(
  Object.entries(ui2PageDefinitions).map(([pageId, definition]) => [
    pageId,
    Object.fromEntries(definition.scenarios.map((scenario) => [scenario.id, { reviewState: scenario.id }]))
  ])
);

export const ui2Entities = [
  { id: "PS-240731-08", type: "PurchaseSession", name: "成都暑期焕新选品会话" },
  { id: "SEL-KIT-001", type: "SelectionItem", parentId: "PS-240731-08", skuId: "SKU-KT-L-NA-20", note: "商品A；测量已完成" },
  { id: "MT-KIT-001", type: "MeasurementTask", parentId: "SEL-KIT-001", status: "snapshot-ready" },
  { id: "SEL-HALL-002", type: "SelectionItem", parentId: "PS-240731-08", skuId: "SKU-ST-HALL-01", note: "商品B；待选择测量方式" },
  { id: "MT-HALL-002", type: "MeasurementTask", parentId: "SEL-HALL-002", status: "method-pending" },
  { id: "SEL-KIT-003", type: "SelectionItem", parentId: "PS-240731-08", skuId: "SKU-KT-L-NA-20", note: "同SKU二次购买的新选品项" },
  { id: "MT-KIT-003", type: "MeasurementTask", parentId: "SEL-KIT-003", status: "new" },
  { id: "MR-HALL-002-R3", type: "MeasurementRevision", parentId: "MT-HALL-002", status: "draft" },
  { id: "MS-KIT-001-V1", type: "MeasurementSnapshot", parentId: "MT-KIT-001", status: "readonly" },
  { id: "MB-HALL-002", type: "MeasurementBooking", parentId: "MT-HALL-002", price: 99 }
];

export const ui2IdMigrations = [
  {
    legacyId: "C-07",
    replacements: ["C-07-01", "C-07-02", "C-07-03", "C-07-04", "C-07-05"],
    strategy: "alias-to-first-persistent-page",
    aliasTarget: "C-07-01",
    note: "旧粗粒度“自行测量”拆为五个持久任务页面；状态和商品模式保留为同页场景。"
  },
  {
    legacyId: "C-08",
    replacements: ["C-08-01", "C-08-02"],
    strategy: "alias-to-first-persistent-page",
    aliasTarget: "C-08-01",
    note: "旧粗粒度“预约99元量房”拆为预约与详情两个持久页面；进度状态保留为同页场景。"
  }
];
