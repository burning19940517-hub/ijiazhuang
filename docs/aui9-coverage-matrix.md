# A-UI-9 覆盖矩阵

| 模块 | 页面 | 场景数 | 控件数 | 核心对象 | 决策与责任 |
|---|---|---:|---:|---|---|
| 运营工作台 | A-01-03 异常预警 | 8 | 29 | OperationalAlert、SlaClock | 异常可下钻真源、归并保留原事件、高风险升级 |
| 运营工作台 | A-01-04 跨端履约监控 | 8 | 29 | MainOrder、Shipment、InstallationDemand、WorkOrder | 多商家隔离；需求≠工单；售后阻断自动确认 |
| 预订单 | A-05-05 替代商家/商品推荐 | 8 | 29 | SubstitutionCase、ReplacementCandidate、QuoteVersion | 不自动替换；原测量快照隔离；用户重新确认 |
| 售后/财务 | A-10-07 赔付与责任方追偿 | 8 | 29 | CompensationCase、RecoveryClaim、RefundReference | 退款唯一真源；多方责任；追偿不足待配置 |
| 运营内容 | A-11-01 首页装修 | 8 | 29 | HomeLayoutVersion、NavigationSlot、ContentSlot | 导航+广告+产品库；首屏真实产品；版本发布/回滚 |
| 运营内容 | A-11-02 广告、专题与频道 | 8 | 29 | CampaignSlot、MediaAssetReference、ScheduleWindow | 素材版权、落地、排期冲突、城市/频控 |
| 运营内容 | A-11-03 热词与推荐排序 | 8 | 29 | SearchTermRule、RankingOverride | 三商品类型分组、人工置顶期限、下架恢复 |
| 运营内容 | A-11-04 城市差异化运营 | 8 | 29 | CityContentOverride、ServiceScopeReference | 未开通城市只浏览；本地覆盖不突破服务范围 |
| 风控与系统 | A-12-02 审批矩阵 | 8 | 29 | ApprovalPolicy、ApprovalRoute、ThresholdRule | 双人复核、禁止自审、阈值版本化 |
| 风控与系统 | A-12-04 协议与版本 | 8 | 29 | AgreementVersion、AcceptanceSnapshot | 责任/隐私跨端一致；历史快照不改写 |
| 风控与系统 | A-12-05 风控规则与命中记录 | 8 | 29 | RiskRule、RiskHit、RiskDisposition | 命中只作候选；冻结范围与恢复审计 |
| 风控与系统 | A-12-07 城市、服务范围与地图隐私 | 8 | 29 | CityServiceScope、IntegrationHealthSnapshot、PrivacyDisplayPolicy | 前台1km模糊展示；集成仅模拟；原值受权审计 |

合计：12 页、96 个同页场景、348 个 `interaction-pending` 控件合同。

