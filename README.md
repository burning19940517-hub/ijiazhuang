# 爱家装 · 本地高保真原型

当前候选版本：`1.8.0-a-ui-9-admin-stage-gate`

## 当前基线

- 全项目：197 个持久页面，全部 `ui-complete`；1336 个同页 Scenario；4140 个 `interaction-pending` 控件。
- C端保持 41 页 / 184 场景 / 451 控件；师傅端保持 17 页 / 100 场景 / 253 控件。
- 后台页面绘制阶段完成：139 页 / 1052 场景 / 3436 控件，`not-started=0`。
- A-UI-1～A-UI-9：6/34/97、17/89/278、12/79/237、13/97/283、15/121/357、19/161/479、17/151/545、28/224/812、12/96/348。
- `A-10-04` 已作为重复退款页退场并迁移到 `A-08-05`；完整知识视频/图文信息流延期且不计 V1。
- `implemented=0`；4140 项正式产品交互测试全部 `not-run`。本地交付，不开发后端、不部署。

## 本地运行

```powershell
cd C:\Users\admin\Documents\Codex\2026-07-29\new-chat\outputs\aijiazhuang-prototype
npm.cmd run build
npm.cmd run check
npm.cmd run audit:admin:aui9
npm.cmd run audit:admin:stage
npm.cmd run serve
```

打开 `http://127.0.0.1:4173/#/page/A-11-01`。后台产品画布支持 1280 / 1440 / 1600 / 1920；宽画布在评审中栏内部承载。体验模式隐藏页面树、Scenario、注释和内部评审术语。

## A-UI-9 页面

| 业务域 | 页面 |
|---|---|
| 运营工作台 | A-01-03、A-01-04 |
| 预订单替代 | A-05-05 |
| 赔付与追偿 | A-10-07 |
| 首页与内容运营 | A-11-01、A-11-02、A-11-03、A-11-04 |
| 审批、协议、风控与城市系统 | A-12-02、A-12-04、A-12-05、A-12-07 |

详细证据：[13项处置与树审计](docs/aui9-page-tree-audit.md)、[A-UI-9覆盖矩阵](docs/aui9-coverage-matrix.md)、[后台全模块矩阵](docs/后台全模块覆盖矩阵.md)、[A-UI-9验收报告](evidence/A-UI-9验收报告.md)、[后台阶段总报告](evidence/后台页面绘制阶段验收报告.md)、[机器 QA](evidence/A-UI-9-static-qa.json)、[manifest](prototype-manifest.json)。

