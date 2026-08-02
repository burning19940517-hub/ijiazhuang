# 爱家装本地高保真原型

> 当前最终候选：`3.0.0-interaction-complete-candidate`。Stage 5 已完成三端共享对象、25 条跨角色旅程、异常恢复与规则快照串联；全产品 203 个页面、4237 个材料控件均为 evidence-derived，4270 项正式运行测试全部通过。详见 [Stage 5 验收报告](evidence/Stage5三端全链路验收报告.md)。

当前候选版本：`3.0.0-interaction-complete-candidate`

## Stage 5 最终候选

- 三端共享确定性数据内核，支持跨角色对象持久化、刷新恢复与一键重置。
- 25/25 条跨角色旅程通过，覆盖三类商品测量、99 元量房、多商家订单与阶段款、派单履约、售后争议、二级分销、消息和规则快照。
- 203/203 页面、4237/4237 材料控件为 `implemented-evidence-derived`。
- 正式运行测试：4270 pass，fail=0，blocked=0，not-run=0；Skill strict manifest 门禁通过。
- 外部微信支付、真实地图/定位、真实文件上传、真实消息送达、银行打款、开票税务与后端服务均为明确标注的本地模拟。
- 启动与验收方法见 [3.0.0 本地候选版启动说明](docs/3.0.0本地候选版启动说明.md)。
- 跨端路径见 [Stage 5 三端旅程矩阵](docs/Stage5三端跨角色旅程矩阵.md)。

## 当前阶段

本项目在 Stage 1～4D 候选之上完成“交互阶段 4E：内容运营、权限、配置、风控与审计”。A-11/A-12 使用独立确定性本地 store，以稳定对象 ID 串联内容版本、消息模板、RBAC、审批矩阵、业务规则、协议、风险事件、不可篡改审计和跨模块配置快照；外部发布、消息、地图、支付、退款和后端服务均保持明确的本地模拟。

- 全项目：203 个持久页面，全部 `ui-complete`
- 同页 Scenario：1370 个
- 控件总数：4237；全部为 `implemented-evidence-derived`，`interaction-pending=0`
- 用户端材料控件：506 个，Stage 1 已覆盖 36 个、Stage 2 新增覆盖 470 个；另有 1 个运行内核重置控件
- 师傅端材料控件：293 个，Stage 1 已覆盖 8 个、Stage 3 新增覆盖 285 个；未降级或删除控件
- 后台 Stage 4E：17/17 页、135 个场景、479/479 个材料控件完成
- 正式运行测试：4245；全部通过，`fail=0`、`blocked=0`、`not-run=0`
- 用户端：44/44 页 `implemented` + `fully-implemented-evidence-derived`
- 师傅端：20/20 页 `implemented` + `fully-implemented-evidence-derived`
- 后台端：A-00～A-12 共 139/139 页全部 `fully-implemented-evidence-derived`
- Stage 4E：4 组内容/权限/配置流程、8 个状态机、479/479 主合同及 15/15 高风险序列通过
- Stage 4D：4 组客服/售后流程、9 个状态机、509/509 主合同及 14/14 高风险序列通过
- Stage 4C：4 组后台资金/分销流程、8 个状态机、869/869 主合同及 14/14 高风险序列通过
- Stage 4B：910/910 主合同及 12/12 高风险序列继续通过
- Stage 4A：4 组后台流程、6 个状态机、664/664 主合同及 11/11 高风险序列通过
- Stage 3：5 组师傅端流程、6 个状态机、285/285 主合同及 10/10 高风险序列通过
- Stage 2：470/470 核心合同及 18/18 高风险序列继续通过
- Stage 1：59/59 项继续通过，GS-01～GS-04 无回退
- 结构化跨端 handoff：5 组
- 当前分端：C 端 44 页、师傅端 20 页、后台端 139 页
- 历史基线完整保留：原 C 端 41 页、原师傅端 17 页、后台端 139 页均未回退

## IA-FIX 新增持久页面

| 页面 ID | 页面 | 核心对象 |
|---|---|---|
| C-08-03 | 量房报告详情 | MeasurementTask / MeasurementReport |
| C-16-03 | 物流包裹详情 | Shipment / Package |
| C-16-04 | 安装服务详情与施工进度 | InstallationDemand / WorkOrder |
| T-15-01 | 平台量房任务详情 | MeasurementOrder / MeasurementTask |
| T-15-02 | 现场量房数据与报告提交 | House / Room / Wall / MeasurementReportDraft |
| T-11-01 | 师傅提现申请与记录 | WorkerWithdrawalRequest |

发票信息继续由 `C-16-02` 的同页 `invoice-drawer` 承载，不新增重复耐久页。`T-11` 保留 SettlementBatch、收入账本与结算批次，`T-11-01` 单独承载 WorkerWithdrawalRequest。

## 本地运行与检查

```powershell
cd C:\Users\admin\Documents\Codex\2026-07-29\new-chat\outputs\aijiazhuang-prototype
npm.cmd run build
npm.cmd run check
npm.cmd run audit:ia
npm.cmd run audit:runtime:stage1
npm.cmd run contract:stage2
npm.cmd run audit:runtime:stage2
npm.cmd run audit:stage2
node scripts/audit-stage2-high-risk.mjs
node scripts/audit-stage2-responsive.mjs
npm.cmd run contract:stage3
npm.cmd run map:stage3
npm.cmd run audit:runtime:stage3
npm.cmd run audit:stage3:high-risk
npm.cmd run audit:stage3:responsive
npm.cmd run audit:stage3
npm.cmd run contract:stage4a
npm.cmd run map:stage4a
npm.cmd run audit:runtime:stage4a
npm.cmd run audit:stage4a:high-risk
npm.cmd run audit:stage4a:responsive
npm.cmd run audit:stage4a
npm.cmd run contract:stage4d
npm.cmd run map:stage4d
npm.cmd run audit:runtime:stage4d
npm.cmd run audit:stage4d:high-risk
npm.cmd run audit:stage4d:responsive
npm.cmd run audit:stage4d
npm.cmd run contract:stage4e
npm.cmd run map:stage4e
npm.cmd run audit:runtime:stage4e
npm.cmd run audit:stage4e:high-risk
npm.cmd run audit:stage4e:responsive
npm.cmd run audit:stage4e
npm.cmd run serve
```

打开 `http://127.0.0.1:4173/`。评审模式提供 Project 页面树、Scenario 和逐页注释；体验模式隐藏内部评审信息。手机产品页支持 375 / 390 / 430 / 780 画布，后台桌面页继续使用既有四档桌面画布。

## IA-FIX 证据

- [页面路径治理矩阵](docs/IA-FIX页面路径治理矩阵.md)
- [页面补齐验收报告](evidence/IA-FIX页面补齐验收报告.md)
- [机器可读结构 QA](evidence/IA-FIX-static-qa.json)
- [机器可读浏览器 QA](evidence/IA-FIX-browser-qa.json)
- [原三端页面路径完整性矩阵](docs/三端页面路径完整性矩阵.md)
- [原三端页面路径回归报告](evidence/三端页面路径回归报告.md)
- [原三端页面路径回归结果](evidence/三端页面路径回归结果.json)

## 交互阶段 1 证据

- [运行验收合同](runtime-contract-stage1.json)
- [阶段验收报告](evidence/交互阶段1验收报告.md)
- [运行测试结果](evidence/runtime-stage1-results.json)
- [静态/结构 QA](evidence/interaction-stage1-static-qa.json)
- [浏览器/响应式 QA](evidence/interaction-stage1-browser-qa.json)
- [内核与黄金链说明](docs/交互阶段1运行内核与黄金链说明.md)

## 交互阶段 2 证据

- [用户端运行合同](runtime-contract-stage2-customer.json)
- [用户端控件分类与合同索引](docs/交互阶段2用户端控件分类与合同索引.md)
- [用户端运行内核与全量交互说明](docs/交互阶段2用户端运行内核与全量交互说明.md)
- [阶段验收报告](evidence/交互阶段2用户端验收报告.md)
- [470 项逐控件浏览器结果](evidence/runtime-stage2-customer-results.json)
- [18 条高风险序列结果](evidence/runtime-stage2-high-risk-results.json)
- [响应式、评审壳与截图 QA](evidence/interaction-stage2-browser-qa.json)
- [机器可读静态 QA](evidence/interaction-stage2-static-qa.json)
- [代表截图](evidence/interaction-stage2-screenshots/)

## 交互阶段 3 证据

- [师傅端运行合同](runtime-contract-stage3-worker.json)
- [师傅端控件母集与合同索引](docs/交互阶段3师傅端控件母集与合同索引.md)
- [师傅端运行内核与全量交互说明](docs/交互阶段3师傅端运行内核与全量交互说明.md)
- [阶段验收报告](evidence/交互阶段3师傅端验收报告.md)
- [285 项逐控件浏览器结果](evidence/runtime-stage3-worker-results.json)
- [10 条高风险序列结果](evidence/runtime-stage3-high-risk-results.json)
- [响应式、评审壳与截图 QA](evidence/interaction-stage3-browser-qa.json)
- [机器可读静态 QA](evidence/interaction-stage3-static-qa.json)
- [代表截图](evidence/interaction-stage3-screenshots/)

## 交互阶段 4A 证据

- [后台运行合同](runtime-contract-stage4a-admin.json)
- [36 页控件母集与场景合同索引](docs/交互阶段4A后台控件母集与合同索引.md)
- [后台运行内核与治理模式说明](docs/交互阶段4A后台运行内核与治理模式说明.md)
- [阶段验收报告](evidence/交互阶段4A后台基础与治理验收报告.md)
- [664 项逐控件浏览器结果](evidence/runtime-stage4a-admin-results.json)
- [11 条高风险语义序列](evidence/runtime-stage4a-high-risk-results.json)
- [36 页四档桌面与评审壳 QA](evidence/interaction-stage4a-browser-qa.json)
- [机器可读静态 QA](evidence/interaction-stage4a-static-qa.json)
- [Manifest 门禁结果](evidence/interaction-stage4a-manifest-validation.json)
- [代表截图](evidence/interaction-stage4a-screenshots/)

## 阶段边界

全部 4237 个材料控件均具有浏览器通过证据；没有把页面可加载、目标 ID 存在、静态 handler 或 toast 计为完成。本候选未部署、未推送 Git、未开发后端。

## 交互阶段 4C 证据

- [后台运行合同](runtime-contract-stage4c-admin.json)
- [31 页控件母集与场景合同索引](docs/交互阶段4C后台控件母集与合同索引.md)
- [阶段验收报告](evidence/交互阶段4C支付退款结算分销验收报告.md)
- [869 项逐控件浏览器结果](evidence/runtime-stage4c-admin-results.json)
- [14 条高风险资金/分销序列](evidence/runtime-stage4c-high-risk-results.json)
- [31 页四档桌面与评审壳 QA](evidence/interaction-stage4c-browser-qa.json)
- [机器可读静态门禁](evidence/interaction-stage4c-static-qa.json)
- [代表截图](evidence/interaction-stage4c-screenshots/)

Stage 4C 后的诚实边界：3249 个控件为 `implemented-evidence-derived`，988 个 A-10～A-12 控件仍为 `interaction-pending` / `not-run`。微信支付、退款通道、结算打款、开票、导出、通知与反欺诈均为显式本地模拟；本候选未部署、未推送 Git、未开发后端。

## 交互阶段 4D 证据

- [后台运行合同](runtime-contract-stage4d-admin.json)
- [16 页控件母集与场景合同索引](docs/交互阶段4D后台控件母集与合同索引.md)
- [运行内核与客服售后模式说明](docs/交互阶段4D后台运行内核与客服售后模式说明.md)
- [阶段验收报告](evidence/交互阶段4D客服售后整改争议验收报告.md)
- [聚合机器结果](evidence/interaction-stage4d-results.json)
- [509 项逐控件浏览器结果](evidence/runtime-stage4d-admin-results.json)
- [14 条高风险语义序列](evidence/runtime-stage4d-high-risk-results.json)
- [16 页四档桌面与复杂工作区 QA](evidence/interaction-stage4d-browser-qa.json)
- [机器可读静态门禁](evidence/interaction-stage4d-static-qa.json)
- [代表截图](evidence/interaction-stage4d-screenshots/)

Stage 4D 后的诚实边界：3758 个控件为 `implemented-evidence-derived`，479 个 A-11/A-12 控件仍为 `interaction-pending` / `not-run`。消息送达、上传、退款通道、赔付打款与外部通知均为显式本地模拟；本候选未部署、未推送 Git、未开发后端。

## 交互阶段 4E 证据

- [后台运行合同](runtime-contract-stage4e-admin.json)
- [运行内核与规则版本模式说明](docs/交互阶段4E后台运行内核与规则版本模式说明.md)
- [阶段验收报告](evidence/交互阶段4E内容配置权限风控验收报告.md)
- [聚合机器结果](evidence/interaction-stage4e-results.json)
- [479 项逐控件浏览器结果](evidence/runtime-stage4e-admin-results.json)
- [15 条高风险语义序列](evidence/runtime-stage4e-high-risk-results.json)
- [17 页四档桌面与复杂工作区 QA](evidence/interaction-stage4e-browser-qa.json)
- [机器可读静态门禁](evidence/interaction-stage4e-static-qa.json)
- [代表截图](evidence/interaction-stage4e-screenshots/)

Stage 4E 后的诚实边界：三端 203 页、4237 个材料控件和 4245 项正式运行测试均为 evidence-derived / pass。微信支付、退款通道、结算打款、开票、地图、上传、消息送达和反欺诈仍是明确的确定性本地模拟；本候选未进入 Stage 5、未部署、未推送 Git、未开发后端。
