# A-UI-8 后台财务结算、二级分销、佣金与提现验收报告

候选版本：`1.7.0-a-ui-8`  
阶段：页面绘制与注释合同；正式资金和业务交互未串联。

## 结论

A-UI-8 完成 28 个真实持久页面、224 个同页决策场景和 812 个逐控件合同。全项目为 198 个持久页面、185 个 `ui-complete`、1240 个场景、3792 个 `interaction-pending` 控件；`implemented=0`，3792 项正式产品交互测试全部 `not-run`。

后台当前 140 个持久页面，其中 127 个 `ui-complete`、13 个 `not-started`。未进入知识信息流、剩余系统配置或任何后端开发，未部署。

## 业务验收

- Transaction、Payment、Refund 继续引用 A-UI-5；A-08-03 是支付回调与对账队列真源。
- 商家结算按 MerchantSubOrder/OrderItem；师傅结算按 InstallationWorkOrder、平台价目、增项、验收与售后冻结，二者结构和批次分开。
- 平台服务费以8%为可配置基线，支持业务类型、城市、商家、师傅和生效时间扩展；订单/工单冻结快照。
- 首次有效绑定90天为已定基线；关系仅到二级，循环与第三级强制阻断。
- 覆盖、跨商品、自购、一级5%/二级2%、净商品实付、取整、提现和追偿均明确为版本化演示配置、待业务确认。
- 佣金覆盖预估、冻结、可结算、已结算、已提现、退款冲正和追偿不足；金额按整数分计算并展示到分。
- 提现展示余额、冻结、费用税费、脱敏账户、双人审批、通道未知、失败重试与退回余额；真实打款不执行。
- 已提现后追偿不足只展示应收、未来佣金抵扣、账户冻结和人工处理候选，不自动外扣、不擅自定案。
- 自购/刷佣/关联账户只作风险信号和人工复核，不宣称自动反欺诈能力。

## 浏览器与响应式证据

- 28 页 × 8 场景，共 224/224 通过真实 Scenario 按钮逐一加载。
- 28 页 × 1280/1440/1600/1920，共 112/112 组合通过；产品画布在中栏内部滚动，三栏不覆盖。
- 每场景均核对 `data-page-id`、`data-state-id`、29 个页面控件联合覆盖、缺失/重复 ID、破图和横向溢出。
- 跨包抽查 C-14、C-20-05、T-11、T-14、A-08-03、A-06-14、A-10-10、A-08-14、A-09-02、A-09-14，共 10/10 通过。
- 新浏览器页无运行错误、Promise错误或 `console.error`。
- 体验模式隐藏树、Scenario、页面评审标题和注释；修复产品画布内 `interaction-pending` 文案后，内部评审术语计数为0。评审模式三栏恢复。

## 门禁

- 生产构建、静态合同、manifest、编号/alias、UTF-8/JSON：通过。
- A-UI-1～A-UI-8 分包回归：全部通过；C端 41/184/451、师傅端 17/100/253 未回退。
- Skill manifest 非严格校验：通过。
- Skill strict：因页面绘制阶段全部控件仍 `interaction-pending` 而按预期拒绝；未误报交互完成。

## 主要修改文件

`src/aui8-data.js`、`src/aui8-pages.js`、`src/data.js`、`src/app.js`、`src/styles.css`、`src/index.html`、`scripts/audit-admin-aui8.mjs`、`scripts/audit-admin-aui7.mjs`、`scripts/check-static.mjs`、`package.json`、`README.md`、`docs/aui8-page-tree-audit.md`、`docs/aui8-coverage-matrix.md`、`evidence/A-UI-8-static-qa.json`、`evidence/A-UI-8验收报告.md`、`evidence/acceptance-report.md`。

## 未串联交互

结算生成/冻结/解冻/冲正、模拟打款、开票、红冲、支付重查、调账、推广身份审核、关系修改、归因修订、佣金计算/冻结/冲正/结算、钱包入账、提现审核/打款、追偿处理、风险复核、规则发布/回滚、敏感原值查看和导出均未执行。所有可见业务控件仅供评审。

