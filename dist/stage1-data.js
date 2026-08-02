const control = (id, pageId, label, purpose, action, expectedResult, validation, object, recovery, target = {}) => ({
  id, pageId, label, purpose, userAction: action, expectedResult, validation, dataObject: object,
  futureInterface: "Stage 1 显式模拟 store；真实接口留待后端阶段。",
  sideEffects: "写入本地模拟实体、通知与审计；不调用真实支付、地图、上传或消息服务。",
  recovery, currentStatus: "interaction-pending", ...target
});

export const stage1ControlAnnotations = {
  "C-04": [
    control("S1-C04-QTY", "C-04", "购买数量", "校验 SKU 数量并保存商品选择草稿。", "输入 1–9。", "同页更新数量或展示字段错误。", "必须为 1–9 的整数。", "ProductChoice", "非法值保留并可修正。", { state: "quantity-edited" })
  ],
  "C-06": [
    control("S1-C06-SELECT-SI-0001", "C-06", "选择 SI-0001", "选择本次继续的 SelectionItem。", "点击选品项。", "同页切换 activeSelectionItemId，并显示对应 taskId。", "选品项属于当前 PurchaseSession。", "SelectionItem", "失败保持当前选择。", { state: "item-selected" })
  ],
  "C-07-03": [
    control("S1-C07-ROOM-NAME", "C-07-03", "房间名称", "保存当前 MeasurementTask 的房间草稿。", "输入房间名。", "同页保留草稿，新增房间时写入 Room。", "非空且当前任务内名称可识别。", "RoomDraft", "刷新后从 store 恢复。", { state: "room-draft" }),
    control("S1-C07-WALL-LENGTH", "C-07-03", "墙面长度", "录入当前房间墙长。", "输入米数。", "同页校验并保存墙长。", "大于0且不超过30米。", "WallDraft", "非法值不推进且可修正。", { state: "wall-draft" }),
    control("S1-C07-WALL-HEIGHT", "C-07-03", "墙面高度", "录入当前房间墙高。", "输入米数。", "同页校验并保存墙高。", "大于0且不超过10米。", "WallDraft", "非法值不推进且可修正。", { state: "wall-draft" })
  ],
  "C-08-01": [
    control("S1-C08-ADDRESS", "C-08-01", "量房服务地址", "保存99元量房地址快照草稿。", "输入地址。", "同页保留地址并用于 MeasurementOrder。", "成都服务区内的完整地址。", "AddressSnapshot", "失败保留草稿。", { state: "appointment-draft" }),
    control("S1-C08-SLOT", "C-08-01", "量房预约时段", "选择当前任务预约时段。", "选择可约时段。", "同页保存时段并用于 MeasurementOrder。", "必须选择可约时段。", "Appointment", "冲突时保留原选择。", { state: "appointment-draft" })
  ],
  "T-15-02": [
    control("S1-T1502-ROOM-NAME", "T-15-02", "现场房间名称", "记录平台量房报告中的房间。", "输入房间名。", "同页保存并允许新增房间。", "非空。", "RoomDraft", "离线草稿恢复。", { state: "room-draft" }),
    control("S1-T1502-WALL-LENGTH", "T-15-02", "现场墙面长度", "记录平台量房墙长。", "输入米数。", "同页校验并保存。", "大于0且不超过30米。", "WallDraft", "错误保留并可修正。", { state: "wall-draft" }),
    control("S1-T1502-WALL-HEIGHT", "T-15-02", "现场墙面高度", "记录平台量房墙高。", "输入米数。", "同页校验并保存。", "大于0且不超过10米。", "WallDraft", "错误保留并可修正。", { state: "wall-draft" })
  ],
  "A-05-11": [
    control("S1-A0511-RETURN", "A-05-11", "退回量房报告", "将同一 MeasurementTask 报告退回并生成 revisionNo+1。", "点击退回。", "进入 T-15-02 returned 状态并携带同一 taskId。", "报告正在审核且未被其他人锁定。", "MeasurementReport", "幂等阻止重复增加 revision。", { expectedPageId: "T-15-02", expectedState: "returned" })
  ],
  "C-10-01": [
    control("S1-PAY-SUCCESS", "C-10-01", "模拟微信支付成功", "产生可观察的阶段款、订单、通知和审计变更。", "点击成功。", "进入 C-10-02 success。", "阶段款未支付；幂等键未消费。", "StagePayment", "重复执行被阻止。", { expectedPageId: "C-10-02", expectedState: "success" }),
    control("S1-PAY-FAIL", "C-10-01", "模拟微信支付失败", "验证失败不扣款且可重试。", "点击失败。", "进入 C-10-02 failed。", "阶段款未支付。", "PaymentAttempt", "返回支付单重试。", { expectedPageId: "C-10-02", expectedState: "failed" }),
    control("S1-PAY-UNKNOWN", "C-10-01", "模拟支付结果未知", "验证未知结果必须查询，不能重复支付。", "点击未知。", "进入 C-10-02 unknown。", "阶段款未支付。", "PaymentAttempt", "通过结果查询恢复。", { expectedPageId: "C-10-02", expectedState: "unknown" })
  ],
  "C-11-02": [
    control("S1-C1102-ADDRESS", "C-11-02", "找工服务地址", "保存服务地址草稿。", "输入地址。", "同页保存，提交时创建 AddressSnapshot。", "成都服务区内且完整。", "AddressSnapshot", "失败保留草稿。", { state: "request-draft" }),
    control("S1-C1102-DESCRIPTION", "C-11-02", "找工问题描述", "描述安装/维修范围。", "输入描述。", "同页保存，提交时写入 ServiceRequest。", "非空且不含无关敏感信息。", "ServiceRequestDraft", "失败保留草稿。", { state: "request-draft" }),
    control("S1-C1102-TIME", "C-11-02", "找工期望时间", "保存可派单时段。", "输入期望时间。", "同页保存，参与候选校验。", "非空且为未来时段。", "AppointmentIntent", "冲突时保留原值。", { state: "request-draft" })
  ],
  "C-16-04": [
    control("S1-C1604-REJECT-ADDITIONAL", "C-16-04", "拒绝必要增项", "拒绝必要增项并暂停施工。", "点击拒绝。", "同页进入 paused-review，通知平台和师傅。", "增项为待用户确认。", "AdditionalWorkRequest", "可改为接受或等待平台复核。", { state: "paused-review" }),
    control("S1-C1604-ACCEPT-ADDITIONAL", "C-16-04", "接受平台内增项", "确认平台价目增项并恢复履约。", "点击接受。", "进入 T-08 completion-ready。", "增项仍有效且金额快照一致。", "AdditionalWorkRequest", "重复确认不重复计费。", { expectedPageId: "T-08", expectedState: "completion-ready" })
  ],
  "C-18": [
    control("S1-C18-ADVANCE-30D", "C-18", "推进模拟时间30天", "演示无整改/售后/争议时的自动确认。", "点击推进。", "同页进入 auto-completed 并更新 WorkOrder。", "已验收且保护期未被阻断。", "AutoCompletionClock", "有阻断项时不推进。", { state: "auto-completed" })
  ]
};

export const stage1FlowDefinitions = [
  { id: "GS-01", name: "用户选品与独立测量任务", actorIds: ["customer"], startPageId: "C-01", terminalPageId: "C-09-01", entityTypes: ["SelectionItem", "MeasurementTask", "MeasurementSnapshot"] },
  { id: "GS-02", name: "99元平台量房跨角色闭环", actorIds: ["customer", "admin", "worker"], startPageId: "C-08-01", terminalPageId: "C-08-03", entityTypes: ["MeasurementOrder", "MeasurementTask", "MeasurementReport"] },
  { id: "GS-03", name: "方案报价、正式订单与阶段款", actorIds: ["customer", "admin"], startPageId: "C-09-01", terminalPageId: "C-16-02", entityTypes: ["SolutionProposal", "QuoteVersion", "MainOrder", "MerchantSubOrder", "StagePayment"] },
  { id: "GS-04", name: "平台派单、安装履约与用户验收", actorIds: ["customer", "admin", "worker"], startPageId: "C-11-01", terminalPageId: "C-18", entityTypes: ["ServiceRequest", "InstallationDemand", "DispatchTask", "WorkOrder", "AdditionalWorkRequest", "AcceptanceTask", "RemediationRound"] }
];

export const stage1StateMachines = [
  { id: "SM-MEASUREMENT-TASK-S1", entityType: "MeasurementTask", states: ["draft", "reviewing", "returned", "report-published", "snapshot-ready"], prohibitedTransitions: ["draft→report-published without validation", "new SelectionItem→revisionNo+1"] },
  { id: "SM-MAIN-ORDER-S1", entityType: "MainOrder", states: ["pre-order", "deposit-due", "deposit-paid", "fulfillment"], prohibitedTransitions: ["create before proposal/quote/merchant confirmation", "paid→dimension-confirmation"] },
  { id: "SM-STAGE-PAYMENT-S1", entityType: "StagePayment", states: ["not-triggered", "due", "unknown", "failed", "paid"], prohibitedTransitions: ["paid→paid duplicate charge", "unknown→new charge without query"] },
  { id: "SM-WORK-ORDER-S1", entityType: "WorkOrder", states: ["accepted", "arrival-ready", "arrived", "in-progress", "additional-pending", "paused-review", "completion-pending", "remediation", "accepted-protection", "completed"], prohibitedTransitions: ["necessary-additional-rejected→in-progress", "completion-submitted→completed without acceptance/protection"] },
  { id: "SM-ACCEPTANCE-S1", entityType: "AcceptanceTask", states: ["pending", "remediation", "reacceptance", "accepted-protection", "auto-completed"], prohibitedTransitions: ["remediation→auto-completed", "dispute→auto-completed"] }
];
