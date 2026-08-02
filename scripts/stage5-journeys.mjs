export const stage5Journeys = [
  ["S5-J01", "整装自测到正式订单", "A", "C-04", "C-09-03", ["SelectionItem", "MeasurementTask", "MeasurementSnapshot", "MainOrder"]],
  ["S5-J02", "局改与其他商品独立放行", "A", "C-04", "C-09-03", ["SelectionItem", "MeasurementTask"]],
  ["S5-J03", "散件同 SKU 再购生成新任务", "A", "C-04", "C-06", ["SelectionItem", "MeasurementTask"]],
  ["S5-J04", "自测非法尺寸、上传失败与草稿恢复", "B", "C-07-03", "C-07-05", ["MeasurementTask", "MeasurementSnapshot"]],
  ["S5-J05", "99 元量房预约到用户报告", "C", "C-08-01", "C-08-03", ["MeasurementOrder", "DispatchTask", "MeasurementReport"]],
  ["S5-J06", "量房取消/失约与恢复", "C", "C-08-01", "C-08-02", ["MeasurementOrder", "MeasurementTask"]],
  ["S5-J07", "平台报告退回 revisionNo+1 后通过", "C", "A-05-11", "C-08-03", ["MeasurementTask", "MeasurementReport"]],
  ["S5-J08", "方案报价商家接受后生成正式订单", "D", "C-09-01", "C-09-03", ["Solution", "Quote", "MainOrder"]],
  ["S5-J09", "商家拒绝后替代报价重新确认", "D", "A-05-13", "C-09-03", ["Quote", "MainOrder"]],
  ["S5-J10", "商家超时后替代报价恢复", "D", "A-05-13", "C-09-03", ["Quote", "MainOrder"]],
  ["S5-J11", "多商家主子单金额守恒", "D", "C-09-03", "C-16-02", ["MainOrder", "MerchantSubOrder"]],
  ["S5-J12", "30/50/20 阶段款完整支付", "D", "C-10-01", "C-16-02", ["StagePayment", "PaymentRecord"]],
  ["S5-J13", "支付失败/未知查询与重复扣款阻断", "D", "C-10-01", "C-10-02", ["StagePayment", "PaymentRecord"]],
  ["S5-J14", "多商家物流与安装需求隔离", "D", "A-06-05", "C-16-04", ["Shipment", "InstallationDemand"]],
  ["S5-J15", "平台安装派单与师傅接单", "E", "A-06-13", "T-05", ["InstallationDemand", "DispatchTask", "WorkOrder"]],
  ["S5-J16", "师傅拒单后平台重派", "E", "T-03", "A-07-03", ["DispatchTask", "WorkerAssignment"]],
  ["S5-J17", "预约到场施工与离线草稿恢复", "E", "T-05", "T-06", ["WorkOrder", "WorkEvidence"]],
  ["S5-J18", "必要增项接受后继续施工", "E", "T-07", "T-08", ["AdditionOrder", "WorkOrder"]],
  ["S5-J19", "必要增项拒绝后暂停运营处理", "E", "T-07", "A-10-03", ["AdditionOrder", "WorkOrder"]],
  ["S5-J20", "完工验收与 30 天自动完成", "E", "T-08", "C-18", ["Acceptance", "WorkOrder"]],
  ["S5-J21", "验收不通过、整改再验收与争议", "F", "C-18", "A-10-12", ["AfterSalesCase", "RemediationRound", "Dispute"]],
  ["S5-J22", "待发货前申请与发货后客服部分退款", "F", "C-19-01", "A-08-05", ["Refund", "MainOrder"]],
  ["S5-J23", "二级归因、佣金、提现与追偿不足", "G", "C-20-02", "A-09-12", ["Referral", "Attribution", "Commission", "Withdrawal"]],
  ["S5-J24", "三角色消息、联系方式与业务引用", "H", "C-14", "A-10-09", ["Conversation", "Notification", "AuditLog"]],
  ["S5-J25", "规则发布/回滚与历史快照隔离", "I", "A-12-08", "C-16-02", ["ConfigurationVersion", "RuleSnapshot", "MainOrder"]]
].map(([id, name, group, startPageId, terminalPageId, entityTypes]) => ({ id, name, group, startPageId, terminalPageId, entityTypes }));

export const stage5Flows = {
  A: "三类商品独立选品、测量、方案与订单",
  B: "用户自测多房间多墙面与失败恢复",
  C: "99 元平台量房跨角色闭环",
  D: "多商家订单、阶段款与物流拆分",
  E: "平台派单、安装履约与验收",
  F: "退款、售后、整改与争议",
  G: "二级分销、佣金、提现与追偿",
  H: "三角色消息、通知与审计",
  I: "规则版本、历史快照与回滚"
};
