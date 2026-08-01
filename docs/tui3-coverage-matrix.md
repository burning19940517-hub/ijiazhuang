# T-UI-3 页面、场景与规则覆盖矩阵

| 页面 | 任务 | 场景 | 控件 | 核心对象 |
|---|---|---:|---:|---|
| T-09-01 | 消息中心/会话列表 | 5 | 13 | Conversation、UnreadCounter、MessageReference |
| T-09-02 | 会话详情 | 8 | 17 | Message、MessageAttachment、Draft、SendAttempt、SafetyNotice |
| T-10 | 我的 | 5 | 14 | WorkerProfile、WorkerOnlineStatus、ActionReminder |
| T-11 | 收入与结算 | 7 | 18 | WorkerIncomeLedger、SettlementBatch、PlatformFeeRuleSnapshot |
| T-12 | 个人资料、公开主页与资质 | 6 | 17 | WorkerPublicProfile、WorkerQualification、PortfolioItem |
| T-13 | 服务区域、技能与接单设置 | 7 | 17 | ServiceAreaRule、WorkerSkillSetting、AvailabilitySchedule |
| T-14 | 评价、投诉/违规与申诉 | 7 | 17 | RatingRecord、ComplaintCase、ViolationRecord、AppealRequest |

合计：7页、45个同页场景、113个 `interaction-pending` 控件。

| 规则 | 页面证据 |
|---|---|
| 消息允许手机号/微信号，首次仅非强制提醒 | T-09-02 联系方式提示场景 |
| 安装与增项平台内定价/付款，线下加价可投诉 | T-09-02 风险提示；T-14 投诉案件 |
| 消息/上传失败保留草稿并幂等重试 | T-09-02 上传失败、发送失败、历史失败 |
| 收入与C端推广佣金分离；默认8%服务费可配置 | T-11 收入账本与规则快照 |
| 验收或30天自动确认且无争议后才可结算 | T-11 结算资格与冻结场景 |
| 公开主页脱敏；敏感资料仅审核可见 | T-12 公开资料与平台审核资料分区 |
| 1公里仅模糊展示，定位按需，不公开轨迹 | T-13 服务区域与定位权限 |
| 平台按区域/技能/评分/档期/约束派单，设置不保证有单 | T-13 页面规则与容量场景 |
| 用户评价不可编辑，师傅只能解释/申诉 | T-14 评价与申诉控件 |

正式消息、上传、资料保存、资质、区域、定位、接单状态、结算、评价解释、投诉和申诉均未串联，产品交互测试为 `not-run`。
