# UI-0 产品模型（更新至 UI-6B3）

## 价值与角色

爱家装通过装修案例、整装/局改/散件商品库、独立测量任务、平台统一安装价、阶段款和平台派单完成装配式装修交易。核心角色为 C 端消费者、量房/安装师傅和平台运营。

## 选品与测量

```text
PurchaseSession
  └─ SelectionItem
       └─ MeasurementTask
            ├─ MeasurementRevision[]
            ├─ MeasurementBooking（当前任务的99元量房）
            └─ MeasurementSnapshot（校验确认后的只读快照）
```

- 商品 A 完成不锁定商品 B；不存在 house/global measurement complete。
- 同 SKU 再次购买创建新的 SelectionItem 与 MeasurementTask，不复用旧 taskId。
- 整装模型为 House → Room[] → Wall[] → Opening[]/Obstacle[]；局改只采集施工范围并记录 excluded scope；散件按 measurementTemplate 动态字段采集。
- 照片按 roomId、wallId、measuredObjectId 归属，必拍数量由模板决定。

## 方案、报价与正式订单

```text
SelectionItem + MeasurementSnapshot
  → SolutionProposal / ProposalAcceptance
  → QuoteVersion / MerchantFulfillmentConfirmation
  → MainOrderDraft
  → 用户提交后生成 MainOrder
       ├─ MerchantSubOrder[]
       │    └─ OrderItem[]（绑定 selectionItemId + snapshotId）
       ├─ FulfillmentTimeline[]
       └─ StagePayment[]
```

禁止“先生成主订单再确认尺寸”。只有方案、报价和商家履约能力均确认的 SelectionItem 才进入订单提交，其余商品独立推进。

## UI-6A 用户、订单与支付对象

- `UserProfile`：头像、昵称、会员/认证、资料完整度和账户能力。
- `ActionReminder`：逾期阶段款、方案确认、安装验收等待处理事项。
- `MainOrder`：跨商家的聚合订单视图。
- `MerchantSubOrder`：按商家履约、物流、安装和退款追踪的子单。
- `OrderItem`：商品项，绑定 SelectionItem 与 MeasurementSnapshot。
- `FulfillmentTimeline`：确认、生产、物流、安装、验收、整改和自动完工节点。
- `StagePayment`：30/50/20 期次、触发、截止、逾期后果和主/子单归属。
- `PaymentRecord`：微信支付尝试和结果记录，需幂等防重复。
- `RefundRequest`：退款申请与平台审核状态，不等于自动到账。
- `MeasurementCredit`：99元量房费、抵扣资格、有效期及规则版本。

阶段款 V1 演示基线：30% 在正式主订单生成后触发，24 小时内支付，逾期关闭订单并释放履约资源；50% 在备货/生产完成且平台审核可发货后触发，72 小时内支付，逾期暂停发货；20% 在安装完成提交验收后触发，未处理时 30 天进入自动确认流程，争议/整改中暂停。所有比例、节点、截止和后果均为后台可配置。

## 找工与消息边界

- 1km 供给来自 ApproximateLocation 与 WorkerPublicProfile/WorkerSkill/RatingSummary，仅公开模糊位置、名称、评分和服务摘要。
- ServiceRequest → DispatchAttempt[] → MatchResult 是平台派单链路，不是用户直接雇佣或抢单市场，也不提前生成正式安装服务单。
- Conversation/Participant、Message/Attachment/Reference、UnreadCounter、Draft/SendAttempt、SafetyNotice、ComplaintEntry 支撑会话展示；电话和微信允许发送，付款与加价仍必须在平台内完成。

## UI-6B1 验收与售后闭环

```text
InstallationServiceOrder + OrderItem + MeasurementSnapshot
  → AcceptanceTask
       ├─ AcceptanceChecklistItem[]
       ├─ AcceptanceEvidence[]
       ├─ AutoCompletionClock
       └─ RatingSubmission[]（商品/平台、师傅安装分离）
  → 问题存在时 AfterSaleClaim
       → AfterSaleCase
            ├─ ResponsibilityAssessment
            ├─ RemediationRound[]
            ├─ DisputeEscalation
            └─ WarrantyPolicySnapshot
```

- 验收通过不得绕过不合格项；售后、整改或争议暂停自动确认。
- 责任初判不是最终裁决，历史证据、响应和整改轮次不得覆盖。
- 第 1/2 轮整改分别保留结果，再次验收绑定当前轮次。
- 用户拒绝必要增项时默认保持暂停；只有确认原方案可履约时才能继续。
- 结案不删除质保快照，超期或不支持方案仍保留人工复核入口。

## 责任与退款

- 用户自测尺寸错误由用户承担；99元平台量房的测量错误由平台负责。
- 商品质量由平台负责；安装质量由实际施工工人负责。
- 安装费平台统一定价，师傅不得线下加价或另行收费。
- 待发货前只提供“申请退款并进入平台审核”；待发货及之后联系平台客服，由后台处理。
- 量房抵扣最低消费、有效期、退款和取消规则均保存后台配置版本快照。

## 导航

- C端一级导航：主页、找工帮、消息、我的。支付和推广中心均在“我的”内，不增加一级 TabBar。
- C-13 显示一级 TabBar；C-14 仅显示会话 composer，二者都必须被手机屏幕容器完整包含。

## UI-6B2 二级分销与佣金账户

```text
PromotionMaterial → AttributionTouch → PromotionRelationship（一级/二级）
  → PromotionOrder + PromotedProductEligibility + CommissionRuleSnapshot
    → CommissionLedgerEntry[]
      → WithdrawalAccount → WithdrawalRequest
      → 退款后余额不足时 ClawbackReceivable
```

- 首次有效绑定 90 天为已确定规则；覆盖、自购、跨商品资格、比例和佣金口径保存为可配置规则快照。
- 佣金基数示例为退款后净商品实付，不含配送、安装与量房费，金额精确到分。
- 原预计/结算账本不被退款覆盖；冲减以独立负向账本项追加。
- 用户不能直接修改推广关系，只能携带触点和规则快照发起平台复核。
- 提现请求使用幂等键；未知结果先查原请求，不重复扣减余额。
- ClawbackReceivable 只表达内部追偿和未来佣金抵扣，不自动从外部账户扣款。

## UI-6B3 身份、资料与用户资产

```text
ConsentRecord + PermissionGrant
  → UserIdentity → AuthSession
  → UserProfile
  → Address[] → 业务创建时 AddressSnapshot
  → HouseProfile[]
       ├─ RoomProfileSummary[]
       ├─ MeasurementTaskReference[]（按 SelectionItem/taskId）
       └─ MainOrder 引用
  → SecurityEvent + NotificationPreference
  → AccountClosureRequest（通过业务预检查后才可提交）
```

- 游客身份与已登录身份共享公共浏览入口，但受保护动作才创建登录意图。
- ConsentRecord 保存协议版本；PermissionGrant 保存权限、用途和状态，不把同意协议等同于授予全部系统权限。
- Address 是用户地址簿资产，AddressSnapshot 是订单/量房/安装/找工等业务对象的不可静默覆盖快照。
- HouseProfile 不替代 MeasurementTask；每个 SelectionItem 仍独立关联任务，同 SKU 二次购买可形成新任务。
- 账户注销先创建预检查草稿，未完成订单、售后、待提现佣金或待追偿款均可阻断提交。

## 当前阶段边界

UI-0、UI-1、UI-2、UI-3、UI-4、UI-5、UI-6A、UI-6B1、UI-6B2、UI-6B3 的 C 端页面与 T-UI-1、T-UI-2、T-UI-3 的师傅端17个持久页面均已完成视觉、真实内容、同页场景和注释；后台端仍为 `not-started`。所有正式 CTA、表单、订单、支付、退款、验收、评价、上传、售后、整改、仲裁、派单、会话、客服、结算、资料、接单设置、分享、绑定、归因、佣金、提现、登录、授权、地址、房屋和注销副作用保持 `interaction-pending`，运行验收为 `not-run`。
