# T-UI-1 覆盖矩阵

| 页面 | 场景 | 控件 | 核心覆盖 |
|---|---:|---:|---|
| T-01-01 师傅登录与身份选择 | 4 | 10 | 微信/手机号、认证回流、用户端切换、账号受限与失败恢复 |
| T-01-02 入驻申请与实名认证/资质 | 6 | 15 | 实名证件、技能证书、作品、服务区域/时间、收款、草稿与校验 |
| T-01-03 入驻审核进度与结果 | 5 | 9 | 审核时间线、补件、通过、拒绝、冻结、申诉 |
| T-02 工作台 | 5 | 15 | 在线/定位、定向派单、今日行程、施工、整改、消息、收入、我的 |
| T-03 平台派单详情与接单确认 | 6 | 16 | 脱敏用户、距离/时间/技能、统一价格、8%快照、接受/拒绝/失效 |

合计：5 个页面、26 个同页场景、65 个逐项注释控件。

## 规则到页面

| 规则 | 页面证据 |
|---|---|
| 平台入驻与最小必要敏感信息 | T-01-01、T-01-02、T-01-03 |
| 平台定向派单，不是公开抢单 | T-02 平台定向派单区；T-03 派单号与决定对象 |
| 不公开手机号/微信/精确位置 | T-01-02 服务范围说明；T-03 脱敏用户与距离区间 |
| 可设置在线、休息、暂停接单和定位授权 | T-02 在线状态、定位关闭/受限场景 |
| 平台统一安装费、禁止线下加价 | T-03 价格明细与收费红线 |
| 默认8%服务费后台可配置 | T-03 `PlatformFeeRuleSnapshot` 与 `IncomeEstimate` |
| 师傅可接受或带原因拒绝，不得转单 | T-03 待接、冲突、接受、拒绝、撤回场景 |

## 未来数据与接口

对象覆盖 AuthSession、WorkerIdentity、WorkerApplication、IdentityDocument、WorkerSkill、Qualification、PortfolioItem、ServiceArea、AvailabilitySchedule、WorkerOnlineStatus、DispatchOffer、DispatchDecision、WorkerRatingSummary、IncomeEstimate、PlatformFeeRuleSnapshot。登录、认证、上传、定位、工作状态、派单和客服接口全部记录在逐控件注释中，本阶段不调用。
