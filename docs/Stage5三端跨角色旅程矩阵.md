# Stage 5 三端跨角色旅程矩阵

候选版本：`3.0.0-interaction-complete-candidate`  
确定性种子：`SEED-STAGE5-CROSS-ROLE-001`  
结论：25 条旅程全部通过，fail=0、blocked=0、not-run=0。

| 组 | 旅程 | 起点 | 终点 | 贯穿对象 | 结果 |
|---|---|---|---|---|---|
| A | S5-J01 整装自测到正式订单 | C-04 | C-09-03 | SelectionItem / MeasurementTask / MeasurementSnapshot / MainOrder | pass |
| A | S5-J02 局改与其他商品独立放行 | C-04 | C-09-03 | SelectionItem / MeasurementTask | pass |
| A | S5-J03 散件同 SKU 再购生成新任务 | C-04 | C-06 | SelectionItem / MeasurementTask | pass |
| B | S5-J04 自测非法尺寸、上传失败与草稿恢复 | C-07-03 | C-07-05 | MeasurementTask / MeasurementSnapshot | pass |
| C | S5-J05 99 元量房预约到用户报告 | C-08-01 | C-08-03 | MeasurementOrder / DispatchTask / MeasurementReport | pass |
| C | S5-J06 量房取消/失约与恢复 | C-08-01 | C-08-02 | MeasurementOrder / MeasurementTask | pass |
| C | S5-J07 平台报告退回 revisionNo+1 后通过 | A-05-11 | C-08-03 | MeasurementTask / MeasurementReport | pass |
| D | S5-J08 方案报价商家接受后生成正式订单 | C-09-01 | C-09-03 | Solution / Quote / MainOrder | pass |
| D | S5-J09 商家拒绝后替代报价重新确认 | A-05-13 | C-09-03 | Quote / MainOrder | pass |
| D | S5-J10 商家超时后替代报价恢复 | A-05-13 | C-09-03 | Quote / MainOrder | pass |
| D | S5-J11 多商家主子单金额守恒 | C-09-03 | C-16-02 | MainOrder / MerchantSubOrder | pass |
| D | S5-J12 30/50/20 阶段款完整支付 | C-10-01 | C-16-02 | StagePayment / PaymentRecord | pass |
| D | S5-J13 支付失败/未知查询与重复扣款阻断 | C-10-01 | C-10-02 | StagePayment / PaymentRecord | pass |
| D | S5-J14 多商家物流与安装需求隔离 | A-06-05 | C-16-04 | Shipment / InstallationDemand | pass |
| E | S5-J15 平台安装派单与师傅接单 | A-06-13 | T-05 | InstallationDemand / DispatchTask / WorkOrder | pass |
| E | S5-J16 师傅拒单后平台重派 | T-03 | A-07-03 | DispatchTask / WorkerAssignment | pass |
| E | S5-J17 预约到场施工与离线草稿恢复 | T-05 | T-06 | WorkOrder / WorkEvidence | pass |
| E | S5-J18 必要增项接受后继续施工 | T-07 | T-08 | AdditionOrder / WorkOrder | pass |
| E | S5-J19 必要增项拒绝后暂停运营处理 | T-07 | A-10-03 | AdditionOrder / WorkOrder | pass |
| E | S5-J20 完工验收与 30 天自动完成 | T-08 | C-18 | Acceptance / WorkOrder | pass |
| F | S5-J21 验收不通过、整改再验收与争议 | C-18 | A-10-12 | AfterSalesCase / RemediationRound / Dispute | pass |
| F | S5-J22 待发货前申请与发货后客服部分退款 | C-19-01 | A-08-05 | Refund / MainOrder | pass |
| G | S5-J23 二级归因、佣金、提现与追偿不足 | C-20-02 | A-09-12 | Referral / Attribution / Commission / Withdrawal | pass |
| H | S5-J24 三角色消息、联系方式与业务引用 | C-14 | A-10-09 | Conversation / Notification / AuditLog | pass |
| I | S5-J25 规则发布/回滚与历史快照隔离 | A-12-08 | C-16-02 | ConfigurationVersion / RuleSnapshot / MainOrder | pass |

## 关键验收断言

- 每个 SelectionItem 持有独立 MeasurementTask；同 SKU 再购生成新任务，revision 仅用于同一任务修订。
- 正式 MainOrder 只在尺寸、责任、方案、报价与商家履约能力确认后创建。
- MainOrder 金额等于 MerchantSubOrder 合计；30/50/20 合计 100%，金额使用分为最小单位。
- 支付、退款、派单、完工、提现均有幂等键；重复动作不产生重复实体或账项。
- InstallationDemand、DispatchTask、WorkOrder 分层明确；必要增项拒绝后暂停并转平台处理。
- 售后/争议阻断自动完工；30 天推进仅在无整改、售后、争议时合法。
- Referral 只允许二级，首次绑定 90 天；退款会冲减佣金并形成可见追偿状态。
- 规则发布只影响新对象，历史订单继续引用冻结快照；回滚生成新版本，不改写历史。
- 通知与审计跟随关键动作写入，共享 objectId 在 C/T/A 三端一致。

完整逐步动作、expected/actual、刷新恢复与实体断言见 `evidence/runtime-stage5-journeys.json`。
