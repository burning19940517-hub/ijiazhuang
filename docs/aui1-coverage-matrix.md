# A-UI-1 页面、场景与业务规则覆盖矩阵

| 页面 | 场景 | 核心对象 | 关键规则覆盖 | 控件 |
|---|---|---|---|---:|
| A-00-01 | 首次登录、新设备二次验证、登录失败、账号受限、设备风险 | AdminIdentity、AdminSession、SecurityEvent | 按需二次验证、设备/IP脱敏审计、最小权限会话 | 12 |
| A-01-01 | 正常、数据延迟、异常激增、财务无权限、部分源失败 | MetricDefinition、DashboardSnapshot、RiskEvent | 指标口径/更新时间/范围；整装/局改/散件分开；无权限不以0替代 | 16 |
| A-01-02 | 正常、SLA风险、权限受限、来源失败、我的队列为空 | ApprovalTask、ApprovalPolicy、AdminRole | 跨业务队列、SLA、角色可见性、批量边界、并发锁 | 16 |
| A-01-05 | 正常、证据不足、冲突锁、通过、驳回、撤回、无权限 | ApprovalTask、ApprovalDecision、ApprovalLock、AuditLogEntry | 可配置演示阈值、双人复核、禁止自审、版本/证据/traceId留痕 | 18 |
| A-12-01 | 正常、角色冲突、升级待审、临时授权到期、最后超管保护、账号冻结 | OrganizationUnit、AdminRole、PermissionGrant、TemporaryGrant | RBAC+数据范围、查看/创建/编辑/审批/导出/配置粒度、高风险权限独立 | 18 |
| A-12-06 | 正常、风险待处理、脱敏、无权限、加载失败、导出审计中 | AuditLogEntry、RiskEvent、SecurityEvent | 日志只读、前后值摘要、敏感访问与导出权限、调查证据链 | 17 |

6/6页面均有页面目标、入口/出口、角色、对象、内容区、规则、响应式和场景注释；97/97控件均有目的、动作、预期、校验、对象、未来接口、副作用、失败恢复与 `interaction-pending` 状态。
