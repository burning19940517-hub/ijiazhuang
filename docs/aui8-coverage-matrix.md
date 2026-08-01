# A-UI-8 覆盖矩阵

每页均有 8 个决策场景、29 个逐控件合同；页面级注释覆盖任务、入口/出口、角色与数据范围、对象、区域、规则、隐私、审计、失败恢复和响应式。

| 页面 | 核心对象 | 关键判断与恢复 |
|---|---|---|
| A-03-08 | PromotedProductEligibility、PromotionBudget | 整装/局改/散件资格、预算、商品下架、规则冲突 |
| A-08-06 / 11 | Merchant SettlementStatement | 子单/订单项隔离、退款售后冻结、服务费快照、舍入补差 |
| A-08-07 / 12 | Worker SettlementStatement | 工单平台价目、增项、8%快照、保护期、违规冻结 |
| A-08-08 / 13 | Adjustment、Hold、Reversal、Batch | 调账草案、双人复核、未知结果重查、失败逐项恢复 |
| A-08-14 / 15 / 16 | FinanceDashboard、Reconciliation、PlatformRevenue | 可行动指标、A-UI-5资金真源、服务费版本和退款冲减 |
| A-08-09 | InvoiceApplication | 抬头税号、红冲引用、渠道未知、原型模拟和审计 |
| A-09-01 / 09 | PromoterProfile | 身份、团队、佣金、钱包、风险、账户限制和恢复 |
| A-09-02 / 10 | ReferralBinding、RelationshipChangeRequest | 仅两级、防循环、防三级、90天锁定、关系变更审批 |
| A-09-03 / 11 | AttributionRecord、AttributionConflict | 首次有效绑定90天、链接覆盖、跨商品、自购、手工修订 |
| A-09-04 | CommissionRuleVersion | 一级5%/二级2%演示、净商品实付、费用排除、取整到分 |
| A-09-05 / 12 / 13 | CommissionRecord、Ledger、Hold、Reversal | 预估/冻结/可结算/已提现、退款冲正、余额不足转人工 |
| A-09-06 / 14 | WithdrawalRequest | 余额、费用税费、脱敏账户、双人审批、通道未知/失败恢复 |
| A-09-07 | ClawbackReceivable | 已提现后不足、应收/未来佣金/人工候选，不自动外扣 |
| A-09-08 | PromotionRiskCase | 自购、关联账户、刷佣信号、人工复核、冻结范围和申诉 |
| A-09-15 | PromotionWallet、WalletLedgerEntry | 可用/冻结/待结算/已提现/追偿、不可变来源账本 |
| A-12-11 | ServiceFee、Merchant/Worker Settlement Policy | 8%可配置、商家/师傅规则分离、快照、生效和回滚 |
| A-12-12 | Attribution/Commission/Withdrawal/Recovery Policy | 90天已定；其余口径均版本化演示并待确认 |

## 跨模块断言

- 支付退款不重复造真源；履约、验收、售后和争议只引用既有对象。
- 商家与师傅结算的计费结构、批次和冻结边界分开。
- 8%服务费是可配置基线，订单/工单级快照冻结。
- 首次有效绑定90天；只允许二级，防循环和第三级。
- 佣金按整数分计算并展示到分；退款后冲正，已提现不足只形成待确认处理候选。
- 提现关键操作双人复核，发起人不得自审；账户原值、修改和导出均受权并留痕。

