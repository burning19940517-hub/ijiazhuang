# Stage 5 三端跨角色全链路验收报告

候选版本：`3.0.0-interaction-complete-candidate`  
项目：爱家装本地高保真原型  
验收日期：2026-08-02  
结论：通过，可作为本地评审候选；未部署、未推送 Git。

## 1. 最终结论

三端已围绕同一业务对象连续演示，不再只是逐页控件可用。203 个持久页面全部 implemented，4237 个材料控件全部 evidence-derived，正式运行测试 4270/4270 通过，fail=0、blocked=0、not-run=0。25 条 Stage 5 跨角色旅程全部到达业务终态，并验证了刷新恢复、幂等、异常恢复、金额守恒、规则快照、通知与审计。

## 2. 精确计数

| 指标 | 结果 |
|---|---:|
| 持久页面 | 203/203 implemented |
| Scenario | 1370 |
| 材料控件 | 4237/4237 implemented-evidence-derived |
| 历史主合同 | 4245/4245 pass |
| 历史高风险序列 | 94/94 pass |
| Stage 5 跨端旅程 | 25/25 pass |
| Manifest 正式运行测试 | 4270 pass / 0 fail / 0 blocked / 0 not-run |
| Stage 5 聚合门禁 | 30/30 pass |
| 浏览器与响应式检查 | 290/290 pass |
| console.error / page error / HTTP failure | 0 / 0 / 0 |
| Stage 5 Flow / StateMachine | 9 / 10 |

## 3. 历史回归

| 阶段 | 主合同 | 高风险 | 结果 |
|---|---:|---:|---|
| Stage 1 | 59/59 | — | pass |
| Stage 2 | 470/470 | 18/18 | pass |
| Stage 3 | 285/285 | 10/10 | pass |
| Stage 4A | 664/664 | 11/11 | pass |
| Stage 4B | 910/910 | 12/12 | pass |
| Stage 4C | 869/869 | 14/14 | pass |
| Stage 4D | 509/509 | 14/14 | pass |
| Stage 4E | 479/479 | 15/15 | pass |

四档桌面、用户/师傅移动端、评审/体验壳的历史响应式证据均继续通过。

## 4. A–I 跨角色旅程

- A：整装、局改、散件独立 SelectionItem/MeasurementTask；同 SKU 新任务；无 house/global 锁。
- B：多房间、多墙面、门窗扣减、照片、非法尺寸、上传失败、草稿和责任确认。
- C：99 元预约、支付引用、后台派单、师傅填报、报告退回 revisionNo+1、用户报告与抵扣。
- D：方案报价、商家接受/拒绝/超时、替代报价、正式主单、多商家子单、30/50/20、支付异常、物流安装拆分。
- E：InstallationDemand → DispatchTask → WorkOrder，接单/拒单/重派、预约、到场、施工、增项、完工、30 天自动完成。
- F：待发货前退款、发货后客服处理、部分履约扣费、整改、再次验收与争议。
- G：首次绑定 90 天、二级归因、自购识别、净额佣金、提现与追偿不足。
- H：用户、师傅、商家、客服消息，联系方式允许发送，业务引用回跳，通知与审计可恢复。
- I：配置发布/回滚，新单使用新版本，历史单保留旧快照。

逐旅程页面、控件、输入、expected/actual、实体 ID 与刷新断言见 `docs/Stage5三端跨角色旅程矩阵.md` 和 `evidence/runtime-stage5-journeys.json`。

## 5. 异常与恢复结果

- 空值、非法尺寸、缺照片、责任未确认均阻断，数据不推进。
- 重复创建、支付、派单、完工、退款和提现由幂等键阻断，不重复生成实体或账项。
- 支付失败/未知可重查；未知结果禁止重复支付或退款。
- 师傅拒单/超时可重派；并发接单不串单。
- 必要增项拒绝后 WorkOrder 进入暂停/运营处理，不静默继续。
- 售后、整改或争议会阻断 30 天自动确认；解除后按合法状态继续。
- 刷新、重新打开、前进后退保持 objectId、状态、金额、消息与审计。
- 一键重置后 25 条旅程可从相同确定性种子再次运行。

## 6. 金额、责任、隐私与权限

- 主单金额等于子单合计；阶段款比例合计 100%；所有金额按最小货币单位计算并展示到分。
- 商品质量平台负责；平台量房错误平台负责；用户自测错误用户负责；安装质量师傅负责。
- 平台安装费统一定价，师傅不得线下加价；增项与付款必须走平台。
- 用户端地图仅展示 1km 内数量、公开名称与评分，不展示手机号或精确轨迹；聊天允许主动发送电话与微信号。
- 关键资金、账号、审批和规则动作执行权限、原因、并发版本、二次确认、通知与审计合同。

## 7. 定向缺陷与修复映射

| 缺陷 | 根因 | 最小修复 | 复验 |
|---|---|---|---|
| C-13 Stage 5 底部四栏按钮超出手机画布下边界约 24–26px | 交互运行层把四个按钮包进 `.stage2-nav-choices`，该包装器成为原导航的第五个网格子项并落入第二行 | 在 `src/styles.css` 将 `.ui5-bottom-nav/.ui6-bottom-nav > .stage2-nav-choices` 绝对定位于底栏内部并覆盖完整安全区 | C-13/C-01/C-11-01/C-15 四栏均 4/4 contained；C-14 TabBar=0、composer contained；console=0；290/290 响应式门禁通过 |

未发现其他 Stage 5 回归缺陷。

## 8. 浏览器与结构证据

- 全量 203 页加载检查通过。
- 移动端代表页 375/390/430/780 与后台 1280/1440/1600/1920 检查通过。
- 评审壳、体验模式、404、横向溢出、破图、遮挡与控制台检查通过。
- 应用内浏览器人工抽查验证：C-04 创建 `SI-S5-0001` / `MT-S5-0001`，切换运营端后同 ID 与 rev 1 在 A-05-01/A-01-01 可恢复。
- Skill manifest 非 strict 与 strict 均通过。

## 9. 外部模拟边界

原型真实执行本地路由、校验、状态迁移、金额、幂等、跨角色承接、通知、审计与恢复；微信支付/退款渠道、真实地图定位、真实文件上传、消息外部送达、银行打款、开票税务、反欺诈与后端服务仍为明确的本地模拟。这些边界不影响本候选作为产品交互评审与研发合同样板，但不能被解释为生产系统已接通。

## 10. 证据索引

- `runtime-contract-stage5-cross-role.json`
- `evidence/runtime-stage5-journeys.json`
- `evidence/interaction-stage5-static-qa.json`
- `evidence/interaction-stage5-browser-qa.json`
- `evidence/interaction-stage5-manual-browser-qa.json`
- `evidence/interaction-stage5-trace.zip`
- `evidence/interaction-stage5-screenshots/`
- `prototype-manifest.json`

恢复包：`evidence/baselines/2.6.0-interaction-stage4e-admin-candidate-source.zip`，SHA-256 `6702d1ea0b78d19e5d98075908b6d98e7cdc160f9ecb223bbf8542d03aa013ff`。

本地候选包：`evidence/packages/aijiazhuang-3.0.0-interaction-complete-candidate.zip`，341,777,397 bytes，SHA-256 `C7B33F9F951B4A58E218FE32052AFDB0B61B78BB1A267254255DCE0421BD9389`。
