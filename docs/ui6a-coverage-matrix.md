# UI-6A 覆盖矩阵

## 页面与场景

| 页面 | 场景 | 控件注释 | 状态 |
|---|---:|---:|---|
| C-15 我的 | 4 | 12 | ui-complete / interaction-pending |
| C-16-01 订单列表 | 5 | 10 | ui-complete / interaction-pending |
| C-16-02 订单详情 | 9 | 16 | ui-complete / interaction-pending |
| C-17 支付中心 | 5 | 12 | ui-complete / interaction-pending |
| 合计 | 23 | 50 | implemented=0 |

状态、空态和异常均使用同一页面渲染器，不进入页面树。旧 `C-16` 保留 migration/alias 并指向 `C-16-01`。

## 页面决策覆盖

- C-15：登录资料、行动提醒、订单状态入口、支付中心、收藏与最近浏览、量房/测量、找工、地址/户型、推广中心、客服与设置。
- C-16-01：主订单与多商家子单摘要、阶段款、履约节点、筛选空态、加载恢复、退款/售后标记。
- C-16-02：OrderItem 与 MeasurementSnapshot 关联、30/50/20 阶段款、费用拆分、履约时间线、退款边界、平台统一安装价和责任说明。
- C-17：待支付总览、临期与逾期、阶段款归属与后果、微信支付记录、退款记录、量房费与抵扣记录。

## 对象与未来接口

覆盖 `UserProfile`、`ActionReminder`、`MainOrder`、`MerchantSubOrder`、`OrderItem`、`FulfillmentTimeline`、`StagePayment`、`PaymentRecord`、`RefundRequest`、`MeasurementCredit`。未来接口包括个人资料、提醒、订单列表/详情、支付汇总、退款申请和客服；涉及写入的控件均说明校验、权限、幂等、副作用及失败恢复，当前全部 `interaction-pending`。

## 底部栏定向回归

根因：UI-5 的 `.ui5-bottom-nav` 使用全局 `position: fixed`，且位于页面滚动层内部，定位上下文落到浏览器/工作台视口，造成跨越页面树、画布和注释栏。

修复：

- `.ui5-page` 建立相对定位上下文，C-13 TabBar 成为页面直接子元素并改用容器内 `absolute`。
- C-14 不渲染一级 TabBar；composer 继续留在手机页面布局内部。
- 手机滚动层保留底部 padding 和 `env(safe-area-inset-bottom)`。
- 抽查 C-01、C-11-01、C-15；底栏均被手机屏幕裁切/包含，不与工作台侧栏相交。

浏览器证据：C-13 的正常、空态、加载失败与 C-14 的正常、联系方式提示、发送失败均通过；375/390/430/780 画布和 1440×1000 评审壳内均无横向溢出。390 画布下 C-13 TabBar 与屏幕均为 `x=473, width=390, right=863`，底部均为 `1068`；C-14 composer 为 `x=473, width=390, right=863, bottom=1096`，完全包含于屏幕，且 C-14 全局 TabBar 数量为 0。

## 阶段门禁

- 页面级注释：4/4。
- UI-6A 产品控件注释：50/50。
- 全项目产品控件与运行合同：289/289；运行状态全部 `not-run`。
- 未串联订单、支付、退款或客服，未进入 C-18 以后页面，未部署。
