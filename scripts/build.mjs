import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildManifest } from "../src/data.js";
import { stage1ImplementedControlIds } from "../src/stage1-evidence.js";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const sourceDir = resolve(projectRoot, "src");
const distDir = resolve(projectRoot, "dist");
const manifestPath = resolve(projectRoot, "prototype-manifest.json");

await rm(distDir, { recursive: true, force: true });
await mkdir(distDir, { recursive: true });
await cp(sourceDir, distDir, { recursive: true });

const manifest = buildManifest();

async function applyStage1Evidence(target) {
  const contractPath = resolve(projectRoot, "runtime-contract-stage1.json");
  const resultPath = resolve(projectRoot, "evidence", "runtime-stage1-results.json");
  let contract;
  let report;
  try {
    contract = JSON.parse(await readFile(contractPath, "utf8"));
    report = JSON.parse(await readFile(resultPath, "utf8"));
  } catch {
    return;
  }
  if (report.failed !== 0 || report.passed !== contract.tests.length) {
    throw new Error(`Stage 1 evidence is not green: ${report.passed} pass / ${report.failed} fail / ${contract.tests.length} contract tests.`);
  }

  const resultById = new Map(report.results.map((item) => [item.id, item]));
  const passedTests = contract.tests.filter((test) => resultById.get(test.id)?.status === "pass");
  const implementedIds = new Set(stage1ImplementedControlIds);
  const knownControlIds = new Set(target.controls.map((control) => control.id));

  if (!knownControlIds.has("RUNTIME-RESET")) {
    target.controls.push({
      id: "RUNTIME-RESET", pageId: "C-01", label: "重置 Stage 1", controlType: "runtime-kernel-control",
      trigger: "点击重置", guard: "仅清除 Stage 1 显式模拟数据", disabledReason: null,
      feedback: "恢复 deterministic seed SEED-STAGE1-001",
      expectedResult: { documentedResult: "所有 Stage 1 实体恢复确定性初始值", runtimeStatus: "implemented-evidence-derived", targetKind: "state", expectedPageId: "C-01", expectedRoute: "/#/page/C-01", expectedState: "normal", surface: null, resolver: {} },
      failure: "保持当前数据并允许重试", recovery: "再次执行重置", futureInterface: "localStorage Stage 1 namespace", currentStatus: "implemented-evidence-derived"
    });
    target.pages.find((page) => page.id === "C-01")?.controlIds.push("RUNTIME-RESET");
  }

  target.controls.forEach((control) => {
    if (!implementedIds.has(control.id)) return;
    control.disabledReason = null;
    control.feedback = "已由 Stage 1 runtime contract 在真实浏览器中验证。";
    control.currentStatus = "implemented-evidence-derived";
    control.expectedResult.runtimeStatus = "implemented-evidence-derived";
  });

  target.runtimeTests = target.runtimeTests.filter((test) => !implementedIds.has(test.controlId));
  const detailedTests = passedTests.map((test) => {
    const result = resultById.get(test.id);
    const pageId = test.startPath.match(/\/page\/([^?]+)/)?.[1] || result.before.pageId;
    const pageScenarios = target.scenarios.filter((scenario) => scenario.pageId === pageId);
    const requestedScenarioId = `${pageId}:${test.scenario || "normal"}`;
    const validScenarioId = pageScenarios.some((scenario) => scenario.id === requestedScenarioId)
      ? requestedScenarioId
      : pageScenarios[0]?.id;
    return {
      id: `RT-S1-${test.id}`,
      stage: "interaction-stage-1",
      flowId: test.flowId || null,
      startPath: test.startPath,
      scenarioId: validScenarioId,
      pageId,
      controlId: test.controlId,
      action: test.action,
      input: test.value ?? null,
      expect: test.expect,
      forbid: test.forbid,
      risk: "stage1-runtime-contract",
      actualResult: result.after,
      status: "pass",
      evidence: "evidence/runtime-stage1-results.json",
      validator: "deliver-complete-interactive-prototype/audit_runtime_contract.mjs + Chromium",
      timestamp: result.finishedAt
    };
  });
  target.runtimeTests.push(...detailedTests);

  // Historical drawing-stage suites keep their scope, but references to an
  // aggregate not-run test are replaced by the detailed Stage 1 evidence.
  target.acceptanceSuites.forEach((suite) => {
    const expanded = [];
    for (const runtimeTestId of suite.runtimeTestIds || []) {
      const controlId = runtimeTestId.startsWith("RT-") ? runtimeTestId.slice(3) : null;
      if (controlId && implementedIds.has(controlId)) {
        expanded.push(...detailedTests.filter((test) => test.controlId === controlId).map((test) => test.id));
      } else {
        expanded.push(runtimeTestId);
      }
    }
    suite.runtimeTestIds = [...new Set(expanded)];
  });

  target.pages.forEach((page) => {
    const implementedOnPage = page.controlIds.filter((id) => implementedIds.has(id));
    if (implementedOnPage.length) {
      page.interactionStatus = "partially-implemented-evidence-derived";
      page.limitations = [`${implementedOnPage.length} 个控件已由 Stage 1 证据验证；其余控件保持 interaction-pending。`];
    }
    page.runtimeTestIds = target.runtimeTests.filter((test) => test.pageId === page.id).map((test) => test.id);
  });

  target.flows.forEach((flow) => {
    const flowTests = detailedTests.filter((test) => test.flowId === flow.id);
    if (!flowTests.length) return;
    flow.status = "pass-evidence-derived";
    flow.runtimeTestIds = flowTests.map((test) => test.id);
    flow.evidence = ["evidence/runtime-stage1-results.json"];
  });
  target.stateMachines.forEach((machine) => {
    machine.runtimeStatus = "pass-evidence-derived";
    machine.evidence = ["evidence/runtime-stage1-results.json"];
  });
  target.acceptanceSuites.push({
    id: "AC-INTERACTION-STAGE-1",
    objective: "公共运行内核与四条跨角色黄金链在真实浏览器中完成路由、校验、持久化、失败恢复与实体变更",
    stage: "interaction-stage-1",
    runtimeTestIds: detailedTests.map((test) => test.id),
    runtimeStatus: "pass-evidence-derived",
    evidence: ["runtime-contract-stage1.json", "evidence/runtime-stage1-results.json", "evidence/交互阶段1验收报告.md"]
  });
  target.project.version = "1.9.0-interaction-stage1-candidate";
  target.project.activeStage = "交互阶段 1 已完成候选：51 个控件、59 项 runtime tests、4 条黄金链；未覆盖控件保持 interaction-pending/not-run";
}

await applyStage1Evidence(manifest);

async function applyStage2CustomerEvidence(target) {
  const contractPath = resolve(projectRoot, "runtime-contract-stage2-customer.json");
  const resultPath = resolve(projectRoot, "evidence", "runtime-stage2-customer-results.json");
  const highRiskPath = resolve(projectRoot, "evidence", "runtime-stage2-high-risk-results.json");
  let contract;
  let report;
  let highRisk;
  try {
    contract = JSON.parse(await readFile(contractPath, "utf8"));
    report = JSON.parse(await readFile(resultPath, "utf8"));
    highRisk = JSON.parse(await readFile(highRiskPath, "utf8"));
  } catch {
    return;
  }
  if (report.failed !== 0 || report.passed !== contract.tests.length) {
    throw new Error(`Stage 2 主合同未通过：${report.passed} pass / ${report.failed} fail / ${contract.tests.length} tests。`);
  }
  if (highRisk.failed !== 0 || highRisk.passed !== highRisk.results.length) {
    throw new Error(`Stage 2 高风险序列未通过：${highRisk.passed} pass / ${highRisk.failed} fail。`);
  }

  const resultById = new Map(report.results.map((item) => [item.id, item]));
  const passedTests = contract.tests.filter((test) => resultById.get(test.id)?.status === "pass");
  const implementedIds = new Set(passedTests.map((test) => test.controlId));
  const knownControlIds = new Set(target.controls.map((control) => control.id));
  for (const controlId of implementedIds) {
    if (!knownControlIds.has(controlId)) throw new Error(`Stage 2 证据引用未知控件：${controlId}`);
  }

  target.controls.forEach((control) => {
    if (!implementedIds.has(control.id)) return;
    control.disabledReason = null;
    control.feedback = "已由 Stage 2 用户端真实浏览器合同验证，具备真实路由、表单/弹层、状态或持久化实体结果。";
    control.currentStatus = "implemented-evidence-derived";
    control.expectedResult.runtimeStatus = "implemented-evidence-derived";
  });

  target.runtimeTests = target.runtimeTests.filter((test) => !implementedIds.has(test.controlId));
  const detailedTests = passedTests.map((test) => {
    const result = resultById.get(test.id);
    const pageId = test.pageId;
    const pageScenarios = target.scenarios.filter((scenario) => scenario.pageId === pageId);
    const requestedScenarioId = `${pageId}:${test.scenario || "normal"}`;
    const scenarioId = pageScenarios.some((scenario) => scenario.id === requestedScenarioId)
      ? requestedScenarioId
      : pageScenarios[0]?.id;
    return {
      id: `RT-${test.id}`,
      stage: "interaction-stage-2-customer",
      flowId: test.flowId || null,
      startPath: test.startPath,
      scenarioId,
      pageId,
      controlId: test.controlId,
      action: test.action,
      input: test.value ?? null,
      expect: test.expect,
      forbid: test.forbid,
      risk: "stage2-customer-runtime-contract",
      actualResult: result.actual || result.after,
      status: "pass",
      evidence: "evidence/runtime-stage2-customer-results.json",
      validator: result.validator || "deliver-complete-interactive-prototype/audit_runtime_contract.mjs + Chromium",
      timestamp: result.finishedAt
    };
  });
  target.runtimeTests.push(...detailedTests);

  target.acceptanceSuites.forEach((suite) => {
    const expanded = [];
    for (const runtimeTestId of suite.runtimeTestIds || []) {
      const controlId = runtimeTestId.startsWith("RT-") ? runtimeTestId.slice(3) : null;
      if (controlId && implementedIds.has(controlId)) {
        expanded.push(...detailedTests.filter((test) => test.controlId === controlId).map((test) => test.id));
      } else {
        expanded.push(runtimeTestId);
      }
    }
    suite.runtimeTestIds = [...new Set(expanded)];
  });

  const customerPageIds = new Set(target.pages.filter((page) => page.id === "C-LOGIN-01" || /^C-/.test(page.id)).map((page) => page.id));
  target.pages.forEach((page) => {
    if (!customerPageIds.has(page.id)) return;
    const pageControls = page.controlIds.map((id) => target.controls.find((control) => control.id === id)).filter(Boolean);
    const implementedCount = pageControls.filter((control) => control.currentStatus === "implemented-evidence-derived").length;
    page.interactionStatus = implementedCount === pageControls.length
      ? "fully-implemented-evidence-derived"
      : implementedCount > 0 ? "partially-implemented-evidence-derived" : "interaction-pending";
    if (implementedCount === pageControls.length) page.status = "implemented";
    page.limitations = implementedCount === pageControls.length
      ? ["本页全部材料控件已由 Stage 1/2 真实浏览器证据验证；外部微信、地图、上传与后端仍使用显式本地模拟。"]
      : [`本页 ${implementedCount}/${pageControls.length} 个材料控件已有运行证据。`];
    page.runtimeTestIds = target.runtimeTests.filter((test) => test.pageId === page.id).map((test) => test.id);
  });

  const stage2Flows = [
    ["S2-FLOW-DISCOVERY", "登录、发现、搜索、案例商品与收藏", "C-LOGIN-01", "C-05", ["AuthSession", "SearchQuery", "Favorite"]],
    ["S2-FLOW-TRANSACTION", "选品、测量、方案、订单与阶段支付", "C-06", "C-17", ["SelectionItem", "MeasurementTask", "MainOrder", "StagePayment"]],
    ["S2-FLOW-SERVICE-MESSAGE", "找工帮、平台派单与消息", "C-11-01", "C-14", ["ServiceRequest", "DispatchTask", "Conversation"]],
    ["S2-FLOW-FULFILLMENT", "订单履约、验收、售后与整改", "C-16-01", "C-19-02", ["Shipment", "WorkOrder", "AcceptanceTask", "AfterSalesCase"]],
    ["S2-FLOW-PROMOTION", "二级分销、佣金账户与提现", "C-20-01", "C-20-05", ["ReferralBinding", "CommissionRecord", "WithdrawalRequest"]],
    ["S2-FLOW-PROFILE", "个人资料、地址、房屋与安全设置", "C-21-01", "C-21-04", ["UserProfile", "Address", "HouseProfile", "ConsentRecord"]]
  ].map(([id, name, startPageId, terminalPageId, entityTypes]) => ({
    id, name, actorIds: ["customer"], startPageId, terminalPageId, entityTypes,
    status: "pass-evidence-derived", stepIds: [],
    runtimeTestIds: detailedTests.filter((test) => {
      const page = target.pages.find((item) => item.id === test.pageId);
      if (id === "S2-FLOW-DISCOVERY") return ["C-LOGIN-01", "C-01", "C-02", "C-03", "C-04", "C-05"].includes(test.pageId);
      if (id === "S2-FLOW-TRANSACTION") return /^(C-0[6-9]|C-10|C-17)/.test(test.pageId);
      if (id === "S2-FLOW-SERVICE-MESSAGE") return /^(C-11|C-12|C-13|C-14)/.test(test.pageId);
      if (id === "S2-FLOW-FULFILLMENT") return /^(C-15|C-16|C-18|C-19)/.test(test.pageId);
      if (id === "S2-FLOW-PROMOTION") return /^C-20/.test(test.pageId);
      return /^C-21/.test(test.pageId);
    }).map((test) => test.id),
    evidence: ["evidence/runtime-stage2-customer-results.json", "evidence/runtime-stage2-high-risk-results.json"]
  }));
  target.flows.push(...stage2Flows);

  [
    ["SM-AUTH-SESSION-S2", "AuthSession", ["guest", "authorizing", "signed-in", "restricted", "signed-out"]],
    ["SM-CUSTOMER-ASSET-S2", "CustomerAsset", ["draft", "validating", "saved", "archived"]],
    ["SM-REFUND-REQUEST-S2", "RefundRequest", ["draft", "pending-platform-review", "approved", "rejected", "closed"]],
    ["SM-AFTER-SALES-S2", "AfterSalesCase", ["draft", "pending-review", "remediation", "dispute", "closed"]],
    ["SM-WITHDRAWAL-S2", "WithdrawalRequest", ["draft", "pending-review", "processing", "paid", "failed"]]
  ].forEach(([id, entityType, states]) => target.stateMachines.push({
    id, entityType, states, prohibitedTransitions: ["invalid or duplicate submit→new durable entity"],
    runtimeStatus: "pass-evidence-derived",
    evidence: ["evidence/runtime-stage2-customer-results.json", "evidence/runtime-stage2-high-risk-results.json"]
  }));

  target.acceptanceSuites.push({
    id: "AC-INTERACTION-STAGE-2-CUSTOMER",
    objective: "用户端 44 个持久页面的全部材料控件在真实浏览器中产生合同一致的路由、弹层、状态或持久化实体结果",
    stage: "interaction-stage-2-customer",
    runtimeTestIds: detailedTests.map((test) => test.id),
    runtimeStatus: "pass-evidence-derived",
    evidence: [
      "runtime-contract-stage2-customer.json",
      "evidence/runtime-stage2-customer-results.json",
      "evidence/runtime-stage2-high-risk-results.json",
      "evidence/interaction-stage2-browser-qa.json",
      "evidence/interaction-stage2-static-qa.json",
      "evidence/交互阶段2用户端验收报告.md"
    ]
  });
  target.project.version = "2.0.0-interaction-stage2-customer-candidate";
  target.project.activeStage = "交互阶段 2 用户端候选：44 页、506 个材料控件全部具备浏览器证据；师傅端与后台未覆盖控件继续 pending/not-run";
  target.project.simulationBoundary = "用户端使用确定性本地模拟 store 与真实浏览器交互；微信、地图、上传、支付渠道和后端服务均为显式模拟，不宣称真实外部调用。";
  target.project.updatedTime = "2026-08-02T23:59:00+08:00";
}

await applyStage2CustomerEvidence(manifest);

async function applyStage3WorkerEvidence(target) {
  const contractPath = resolve(projectRoot, "runtime-contract-stage3-worker.json");
  const resultPath = resolve(projectRoot, "evidence", "runtime-stage3-worker-results.json");
  const highRiskPath = resolve(projectRoot, "evidence", "runtime-stage3-high-risk-results.json");
  const browserPath = resolve(projectRoot, "evidence", "interaction-stage3-browser-qa.json");
  let contract;
  let report;
  let highRisk;
  let browserQa;
  try {
    contract = JSON.parse(await readFile(contractPath, "utf8"));
    report = JSON.parse(await readFile(resultPath, "utf8"));
    highRisk = JSON.parse(await readFile(highRiskPath, "utf8"));
    browserQa = JSON.parse(await readFile(browserPath, "utf8"));
  } catch {
    return;
  }
  if (report.failed !== 0 || report.passed !== contract.tests.length || contract.tests.length !== 285) throw new Error(`Stage 3 主合同未通过：${report.passed}/${contract.tests.length}, fail=${report.failed}`);
  if (highRisk.failed !== 0 || highRisk.passed !== highRisk.results.length) throw new Error(`Stage 3 高风险序列未通过：${highRisk.passed}/${highRisk.results.length}`);
  if (browserQa.failed !== 0 || browserQa.consoleErrors.length || browserQa.pageErrors.length || browserQa.httpFailures.length) throw new Error("Stage 3 响应式/控制台证据未通过");

  const resultById = new Map(report.results.map((item) => [item.id, item]));
  const passedTests = contract.tests.filter((test) => resultById.get(test.id)?.status === "pass");
  const implementedIds = new Set(passedTests.map((test) => test.controlId));
  const workerPageIds = new Set(target.pages.filter((page) => /^T-/.test(page.id)).map((page) => page.id));
  const knownControlIds = new Set(target.controls.map((control) => control.id));
  for (const controlId of implementedIds) if (!knownControlIds.has(controlId)) throw new Error(`Stage 3 证据引用未知控件：${controlId}`);

  target.controls.forEach((control) => {
    if (!implementedIds.has(control.id)) return;
    control.disabledReason = null;
    control.feedback = "已由 Stage 3 师傅端真实浏览器合同验证，具备路由、表单、弹层、状态或持久化实体结果。";
    control.currentStatus = "implemented-evidence-derived";
    control.expectedResult.runtimeStatus = "implemented-evidence-derived";
  });

  target.runtimeTests = target.runtimeTests.filter((test) => !implementedIds.has(test.controlId));
  const detailedTests = passedTests.map((test) => {
    const result = resultById.get(test.id);
    const pageId = test.pageId;
    const pageScenarios = target.scenarios.filter((scenario) => scenario.pageId === pageId);
    const requestedScenarioId = `${pageId}:${test.scenario || "normal"}`;
    const scenarioId = pageScenarios.some((scenario) => scenario.id === requestedScenarioId) ? requestedScenarioId : pageScenarios[0]?.id;
    return {
      id: `RT-${test.id}`,
      stage: "interaction-stage-3-worker",
      flowId: test.flowId || null,
      startPath: test.startPath,
      scenarioId,
      pageId,
      controlId: test.controlId,
      action: test.action,
      input: test.value ?? null,
      expect: test.expect,
      forbid: test.forbid,
      risk: "stage3-worker-runtime-contract",
      actualResult: result.actual || result.after,
      status: "pass",
      evidence: "evidence/runtime-stage3-worker-results.json",
      validator: result.validator || "deliver-complete-interactive-prototype/audit_runtime_contract.mjs + Chromium",
      timestamp: result.finishedAt
    };
  });
  target.runtimeTests.push(...detailedTests);

  target.acceptanceSuites.forEach((suite) => {
    const expanded = [];
    for (const runtimeTestId of suite.runtimeTestIds || []) {
      const controlId = runtimeTestId.startsWith("RT-") ? runtimeTestId.slice(3) : null;
      if (controlId && implementedIds.has(controlId)) expanded.push(...detailedTests.filter((test) => test.controlId === controlId).map((test) => test.id));
      else expanded.push(runtimeTestId);
    }
    suite.runtimeTestIds = [...new Set(expanded)];
  });

  target.pages.forEach((page) => {
    if (!workerPageIds.has(page.id)) return;
    const pageControls = page.controlIds.map((id) => target.controls.find((control) => control.id === id)).filter(Boolean);
    const implementedCount = pageControls.filter((control) => control.currentStatus === "implemented-evidence-derived").length;
    page.interactionStatus = implementedCount === pageControls.length ? "fully-implemented-evidence-derived" : implementedCount > 0 ? "partially-implemented-evidence-derived" : "interaction-pending";
    if (implementedCount === pageControls.length) page.status = "implemented";
    page.limitations = implementedCount === pageControls.length
      ? ["本页全部材料控件已由 Stage 1/3 真实浏览器证据验证；地图、上传、消息和打款等外部能力仍为显式本地模拟。"]
      : [`本页 ${implementedCount}/${pageControls.length} 个材料控件已有运行证据。`];
    page.runtimeTestIds = target.runtimeTests.filter((test) => test.pageId === page.id).map((test) => test.id);
  });

  const stage3Flows = [
    ["S3-FLOW-ONBOARDING", "师傅登录、入驻与审核", "T-01-01", "T-02", ["WorkerApplication", "WorkerIdentity"]],
    ["S3-FLOW-DISPATCH-FULFILLMENT", "平台派单、安装履约、增项、完工与整改", "T-02", "T-08", ["DispatchOffer", "WorkOrder", "VariationRequest", "Acceptance", "RemediationRound"]],
    ["S3-FLOW-MEASUREMENT", "平台量房任务、多房多墙采集与报告修订", "T-15-01", "T-15-02", ["MeasurementTask", "MeasurementReport"]],
    ["S3-FLOW-MESSAGE-PROFILE", "业务会话、资料、接单设置与申诉", "T-09-01", "T-14", ["Conversation", "WorkerProfile", "AppealRequest"]],
    ["S3-FLOW-SETTLEMENT", "师傅收入结算与提现", "T-11", "T-11-01", ["SettlementBatch", "WorkerWithdrawalRequest"]]
  ].map(([id, name, startPageId, terminalPageId, entityTypes]) => ({
    id, name, actorIds: ["worker"], startPageId, terminalPageId, entityTypes, status: "pass-evidence-derived", stepIds: [],
    runtimeTestIds: detailedTests.filter((test) => {
      if (id === "S3-FLOW-ONBOARDING") return /^T-01/.test(test.pageId) || test.pageId === "T-02";
      if (id === "S3-FLOW-DISPATCH-FULFILLMENT") return ["T-02", "T-03", "T-04", "T-05", "T-06", "T-07", "T-08"].includes(test.pageId);
      if (id === "S3-FLOW-MEASUREMENT") return /^T-15/.test(test.pageId);
      if (id === "S3-FLOW-MESSAGE-PROFILE") return ["T-09-01", "T-09-02", "T-10", "T-12", "T-13", "T-14"].includes(test.pageId);
      return ["T-11", "T-11-01"].includes(test.pageId);
    }).map((test) => test.id),
    evidence: ["evidence/runtime-stage3-worker-results.json", "evidence/runtime-stage3-high-risk-results.json"]
  }));
  target.flows.push(...stage3Flows);

  [
    ["SM-WORKER-APPLICATION-S3", "WorkerApplication", ["draft", "reviewing", "supplement-required", "approved", "rejected"]],
    ["SM-DISPATCH-OFFER-S3", "DispatchOffer", ["pending", "accepted", "rejected", "expired", "reassigned"]],
    ["SM-WORK-ORDER-S3", "WorkOrder", ["await-appointment", "arrived", "working", "paused-variation", "await-acceptance", "remediation"]],
    ["SM-MEASUREMENT-REPORT-S3", "MeasurementReport", ["draft", "reviewing", "returned", "revision", "approved"]],
    ["SM-WORKER-WITHDRAWAL-S3", "WorkerWithdrawalRequest", ["draft", "pending-review", "processing", "paid", "failed"]],
    ["SM-WORKER-APPEAL-S3", "AppealRequest", ["draft", "reviewing", "supplement-required", "resolved", "rejected"]]
  ].forEach(([id, entityType, states]) => target.stateMachines.push({ id, entityType, states, prohibitedTransitions: ["invalid or duplicate submit→new durable entity", "expired/assigned offer→accepted by another worker"], runtimeStatus: "pass-evidence-derived", evidence: ["evidence/runtime-stage3-worker-results.json", "evidence/runtime-stage3-high-risk-results.json"] }));

  target.acceptanceSuites.push({
    id: "AC-INTERACTION-STAGE-3-WORKER",
    objective: "师傅端 20 个持久页的全部材料控件在真实浏览器中产生合同一致的路由、弹层、状态或持久化实体结果",
    stage: "interaction-stage-3-worker",
    runtimeTestIds: detailedTests.map((test) => test.id),
    runtimeStatus: "pass-evidence-derived",
    evidence: ["runtime-contract-stage3-worker.json", "evidence/runtime-stage3-worker-results.json", "evidence/runtime-stage3-high-risk-results.json", "evidence/interaction-stage3-browser-qa.json", "evidence/交互阶段3师傅端验收报告.md"]
  });
  target.project.version = "2.1.0-interaction-stage3-worker-candidate";
  target.project.activeStage = "交互阶段 3 师傅端候选：20 页、293 个材料控件全部具备浏览器证据；后台未覆盖控件继续 pending/not-run";
  target.project.simulationBoundary = "用户端与师傅端使用独立确定性本地 store 和真实浏览器交互；跨角色共用稳定实体 ID。微信、地图、上传、消息、支付与打款通道均为显式模拟。";
  target.project.updatedTime = "2026-08-02T23:59:30+08:00";
}

await applyStage3WorkerEvidence(manifest);

async function applyStage4AAdminEvidence(target) {
  const contractPath = resolve(projectRoot, "runtime-contract-stage4a-admin.json");
  const resultPath = resolve(projectRoot, "evidence", "runtime-stage4a-admin-results.json");
  const highRiskPath = resolve(projectRoot, "evidence", "runtime-stage4a-high-risk-results.json");
  const browserPath = resolve(projectRoot, "evidence", "interaction-stage4a-browser-qa.json");
  let contract;
  let report;
  let highRisk;
  let browserQa;
  try {
    contract = JSON.parse(await readFile(contractPath, "utf8"));
    report = JSON.parse(await readFile(resultPath, "utf8"));
    highRisk = JSON.parse(await readFile(highRiskPath, "utf8"));
    browserQa = JSON.parse(await readFile(browserPath, "utf8"));
  } catch {
    return;
  }
  if (contract.tests.length !== 664 || report.failed !== 0 || report.passed !== 664) throw new Error(`Stage 4A 主合同未通过：${report.passed}/${contract.tests.length}, fail=${report.failed}`);
  if (highRisk.failed !== 0 || highRisk.passed !== highRisk.results.length) throw new Error(`Stage 4A 高风险序列未通过：${highRisk.passed}/${highRisk.results.length}`);
  if (browserQa.failed !== 0 || browserQa.consoleErrors.length || browserQa.pageErrors.length || browserQa.httpFailures.length) throw new Error("Stage 4A 响应式/控制台证据未通过");

  const resultById = new Map(report.results.map((item) => [item.id, item]));
  const passedTests = contract.tests.filter((test) => resultById.get(test.id)?.status === "pass");
  const implementedIds = new Set(passedTests.map((test) => test.controlId));
  const stagePageIds = new Set(target.pages.filter((page) => /^A-0[0-4]-/.test(page.id)).map((page) => page.id));
  const knownControlIds = new Set(target.controls.map((control) => control.id));
  for (const controlId of implementedIds) if (!knownControlIds.has(controlId)) throw new Error(`Stage 4A 证据引用未知控件：${controlId}`);

  target.controls.forEach((control) => {
    if (!implementedIds.has(control.id)) return;
    control.disabledReason = null;
    control.feedback = "已由 Stage 4A 后台真实浏览器合同验证，具备路由、抽屉/弹层、校验、状态或持久化实体结果。";
    control.currentStatus = "implemented-evidence-derived";
    if (control.expectedResult && typeof control.expectedResult === "object") control.expectedResult.runtimeStatus = "implemented-evidence-derived";
  });

  target.runtimeTests = target.runtimeTests.filter((test) => !implementedIds.has(test.controlId));
  const detailedTests = passedTests.map((test) => {
    const result = resultById.get(test.id);
    const pageScenarios = target.scenarios.filter((scenario) => scenario.pageId === test.pageId);
    const requestedScenarioId = `${test.pageId}:${test.scenario || "normal"}`;
    const scenarioId = pageScenarios.some((scenario) => scenario.id === requestedScenarioId) ? requestedScenarioId : pageScenarios[0]?.id;
    return {
      id: `RT-${test.id}`,
      stage: "interaction-stage-4a-admin-foundation-governance",
      flowId: test.flowId || null,
      startPath: test.startPath,
      scenarioId,
      pageId: test.pageId,
      controlId: test.controlId,
      action: test.action,
      input: test.value ?? null,
      expect: test.expect,
      forbid: test.forbid,
      risk: "stage4a-admin-runtime-contract",
      actualResult: result.actual || result.after,
      status: "pass",
      evidence: "evidence/runtime-stage4a-admin-results.json",
      validator: result.validator || "deliver-complete-interactive-prototype/audit_runtime_contract.mjs + Chromium",
      timestamp: result.finishedAt
    };
  });
  target.runtimeTests.push(...detailedTests);

  target.acceptanceSuites.forEach((suite) => {
    const expanded = [];
    for (const runtimeTestId of suite.runtimeTestIds || []) {
      const controlId = runtimeTestId.startsWith("RT-") ? runtimeTestId.slice(3) : null;
      if (controlId && implementedIds.has(controlId)) expanded.push(...detailedTests.filter((test) => test.controlId === controlId).map((test) => test.id));
      else expanded.push(runtimeTestId);
    }
    suite.runtimeTestIds = [...new Set(expanded)];
  });

  target.pages.forEach((page) => {
    if (!stagePageIds.has(page.id)) return;
    const pageControls = page.controlIds.map((id) => target.controls.find((control) => control.id === id)).filter(Boolean);
    const implementedCount = pageControls.filter((control) => control.currentStatus === "implemented-evidence-derived").length;
    page.interactionStatus = implementedCount === pageControls.length ? "fully-implemented-evidence-derived" : implementedCount > 0 ? "partially-implemented-evidence-derived" : "interaction-pending";
    if (implementedCount === pageControls.length) page.status = "implemented";
    page.limitations = implementedCount === pageControls.length
      ? ["本页全部材料控件已由 Stage 4A 真实浏览器证据验证；上传、导出、外部通知与第三方服务仍为显式本地模拟。"]
      : [`本页 ${implementedCount}/${pageControls.length} 个材料控件已有运行证据。`];
    page.runtimeTestIds = target.runtimeTests.filter((test) => test.pageId === page.id).map((test) => test.id);
  });

  const stage4AFlows = [
    ["S4A-FLOW-ADMIN-ENTRY", "后台安全登录、经营总览、全局待办与审批", "A-00-01", "A-01-05", ["AdminSession", "ApprovalTask", "RiskAlert"]],
    ["S4A-FLOW-USER-GOVERNANCE", "用户检索、详情、资产关系与账号处置", "A-02-01", "A-02-05", ["UserAccount", "MainOrder", "RiskDisposition"]],
    ["S4A-FLOW-MERCHANT-CONTENT", "商家入驻、商品案例、版本审核与发布", "A-03-01", "A-03-19", ["MerchantApplication", "Product", "SKU", "BOM", "Case"]],
    ["S4A-FLOW-WORKER-GOVERNANCE", "师傅入驻、能力范围、评分违规与治理", "A-04-01", "A-04-06", ["WorkerApplication", "WorkerProfile", "ViolationRecord"]]
  ].map(([id, name, startPageId, terminalPageId, entityTypes]) => ({
    id, name, actorIds: ["admin"], startPageId, terminalPageId, entityTypes, status: "pass-evidence-derived", stepIds: [],
    runtimeTestIds: detailedTests.filter((test) => id === "S4A-FLOW-ADMIN-ENTRY" ? /^A-0[01]-/.test(test.pageId) : id === "S4A-FLOW-USER-GOVERNANCE" ? /^A-02-/.test(test.pageId) : id === "S4A-FLOW-MERCHANT-CONTENT" ? /^A-03-/.test(test.pageId) : /^A-04-/.test(test.pageId)).map((test) => test.id),
    evidence: ["evidence/runtime-stage4a-admin-results.json", "evidence/runtime-stage4a-high-risk-results.json"]
  }));
  target.flows.push(...stage4AFlows);

  [
    ["SM-ADMIN-AUTH-S4A", "AdminSession", ["signed-out", "challenged", "signed-in", "locked", "expired"]],
    ["SM-APPROVAL-TASK-S4A", "ApprovalTask", ["pending", "locked", "returned", "approved", "rejected", "withdrawn"]],
    ["SM-USER-DISPOSITION-S4A", "UserAccount", ["active", "restricted", "frozen", "restored", "closed"]],
    ["SM-MERCHANT-APPLICATION-S4A", "MerchantApplication", ["reviewing", "supplement", "approved", "rejected"]],
    ["SM-PRODUCT-VERSION-S4A", "ProductVersion", ["draft", "validating", "reviewing", "published", "rejected", "rolled-back"]],
    ["SM-WORKER-GOVERNANCE-S4A", "WorkerGovernance", ["active", "restricted", "settlement-frozen", "appeal-reviewing", "restored", "terminated"]]
  ].forEach(([id, entityType, states]) => target.stateMachines.push({ id, entityType, states, prohibitedTransitions: ["invalid or duplicate submit→second durable mutation", "initiator→self-approval", "stale version→approved"], runtimeStatus: "pass-evidence-derived", evidence: ["evidence/runtime-stage4a-admin-results.json", "evidence/runtime-stage4a-high-risk-results.json"] }));

  target.acceptanceSuites.push({
    id: "AC-INTERACTION-STAGE-4A-ADMIN",
    objective: "A-00～A-04 共 36 个后台持久页的全部 664 个材料控件产生合同一致的路由、弹层、校验、状态或持久化实体结果",
    stage: "interaction-stage-4a-admin-foundation-governance",
    runtimeTestIds: detailedTests.map((test) => test.id),
    runtimeStatus: "pass-evidence-derived",
    evidence: ["runtime-contract-stage4a-admin.json", "evidence/runtime-stage4a-admin-results.json", "evidence/runtime-stage4a-high-risk-results.json", "evidence/interaction-stage4a-browser-qa.json", "evidence/交互阶段4A后台基础与治理验收报告.md"]
  });
  target.project.version = "2.2.0-interaction-stage4a-admin-candidate";
  target.project.activeStage = "交互阶段 4A 后台候选：A-00～A-04 共 36 页、664 个材料控件具备浏览器证据；A-05～A-12 未覆盖控件继续 pending/not-run";
  target.project.simulationBoundary = "后台使用独立确定性本地 store，跨角色复用稳定实体 ID；上传、导出、外部通知、支付和第三方服务均为显式模拟。";
  target.project.updatedTime = "2026-08-02T23:59:45+08:00";
}

await applyStage4AAdminEvidence(manifest);

async function applyStage4BAdminEvidence(target) {
  const contractPath = resolve(projectRoot, "runtime-contract-stage4b-admin.json");
  const resultPath = resolve(projectRoot, "evidence", "runtime-stage4b-admin-results.json");
  const highRiskPath = resolve(projectRoot, "evidence", "runtime-stage4b-high-risk-results.json");
  const browserPath = resolve(projectRoot, "evidence", "interaction-stage4b-browser-qa.json");
  let contract; let report; let highRisk; let browserQa;
  try {
    contract = JSON.parse(await readFile(contractPath, "utf8"));
    report = JSON.parse(await readFile(resultPath, "utf8"));
    highRisk = JSON.parse(await readFile(highRiskPath, "utf8"));
    browserQa = JSON.parse(await readFile(browserPath, "utf8"));
  } catch { return; }
  if (contract.tests.length !== 910 || report.failed !== 0 || report.passed !== 910) throw new Error(`Stage 4B main contract failed: ${report.passed}/${contract.tests.length}, fail=${report.failed}`);
  if (highRisk.failed !== 0 || highRisk.passed !== 12) throw new Error(`Stage 4B high-risk sequences failed: ${highRisk.passed}/12`);
  if (browserQa.checkedPages !== 39 || browserQa.viewportChecks !== 156 || browserQa.failed !== 0 || browserQa.consoleErrors.length || browserQa.pageErrors.length || browserQa.httpFailures.length) throw new Error("Stage 4B responsive/console evidence failed");

  const inScope = (id) => /^A-05-(?:0[1-9]|1[0-3])$/.test(id) || /^A-06-(?:0[1-9]|1[0-8])$/.test(id) || /^A-07-0[1-8]$/.test(id);
  const resultById = new Map(report.results.map((item) => [item.id, item]));
  const passedTests = contract.tests.filter((test) => resultById.get(test.id)?.status === "pass");
  const implementedIds = new Set(passedTests.map((test) => test.controlId));
  const stagePageIds = new Set(target.pages.filter((page) => inScope(page.id)).map((page) => page.id));
  const knownControlIds = new Set(target.controls.map((control) => control.id));
  for (const id of implementedIds) if (!knownControlIds.has(id)) throw new Error(`Stage 4B evidence references unknown control: ${id}`);

  target.controls.forEach((control) => {
    if (!implementedIds.has(control.id)) return;
    control.disabledReason = null;
    control.feedback = "Stage 4B real-browser contract verified: navigation or product-contained surface, validation, durable entity mutation, permission, idempotency, notification and audit are observable.";
    control.currentStatus = "implemented-evidence-derived";
    if (control.expectedResult && typeof control.expectedResult === "object") control.expectedResult.runtimeStatus = "implemented-evidence-derived";
  });

  target.runtimeTests = target.runtimeTests.filter((test) => !implementedIds.has(test.controlId));
  const detailedTests = passedTests.map((test) => {
    const result = resultById.get(test.id); const pageScenarios = target.scenarios.filter((scenario) => scenario.pageId === test.pageId); const requested = `${test.pageId}:${test.scenario || "normal"}`; const scenarioId = pageScenarios.some((scenario) => scenario.id === requested) ? requested : pageScenarios[0]?.id;
    return { id: `RT-${test.id}`, stage: "interaction-stage-4b-admin-measurement-order-dispatch", flowId: test.flowId || null, startPath: test.startPath, scenarioId, pageId: test.pageId, controlId: test.controlId, action: test.action, input: test.value ?? null, expect: test.expect, forbid: test.forbid, risk: "stage4b-admin-runtime-contract", actualResult: result.actual || result.after, status: "pass", evidence: "evidence/runtime-stage4b-admin-results.json", validator: result.validator || "deliver-complete-interactive-prototype/audit_runtime_contract.mjs + Chromium", timestamp: result.finishedAt };
  });
  target.runtimeTests.push(...detailedTests);

  target.acceptanceSuites.forEach((suite) => {
    const expanded = [];
    for (const runtimeTestId of suite.runtimeTestIds || []) {
      const controlId = runtimeTestId.startsWith("RT-") ? runtimeTestId.slice(3) : null;
      if (controlId && implementedIds.has(controlId)) expanded.push(...detailedTests.filter((test) => test.controlId === controlId).map((test) => test.id)); else expanded.push(runtimeTestId);
    }
    suite.runtimeTestIds = [...new Set(expanded)];
  });

  target.pages.forEach((page) => {
    if (!stagePageIds.has(page.id)) return;
    const pageControls = page.controlIds.map((id) => target.controls.find((control) => control.id === id)).filter(Boolean);
    const implementedCount = pageControls.filter((control) => control.currentStatus === "implemented-evidence-derived").length;
    page.interactionStatus = implementedCount === pageControls.length ? "fully-implemented-evidence-derived" : implementedCount > 0 ? "partially-implemented-evidence-derived" : "interaction-pending";
    if (implementedCount === pageControls.length) page.status = "implemented";
    page.limitations = implementedCount === pageControls.length ? ["All material controls on this page have Stage 1/4B browser evidence. Payment, maps, uploads, logistics carrier and external notifications remain explicit local simulations."] : [`${implementedCount}/${pageControls.length} material controls have browser evidence.`];
    page.runtimeTestIds = target.runtimeTests.filter((test) => test.pageId === page.id).map((test) => test.id);
  });

  const flowDefs = [
    ["S4B-FLOW-MEASUREMENT-SOLUTION", "Measurement review, report revision, solution, quotation and merchant confirmation", "A-05-01", "A-05-13", ["SelectionItem", "MeasurementTask", "MeasurementReport", "Solution", "Quote", "MerchantConfirmation"]],
    ["S4B-FLOW-FORMAL-ORDER-PAYMENT", "Formal order precheck, merchant suborders, staged payment and shipping", "A-05-06", "A-06-12", ["MainOrder", "MerchantSubOrder", "OrderItem", "StagePayment", "Shipment"]],
    ["S4B-FLOW-INSTALLATION-FULFILLMENT", "Installation demand gate, work order, onsite evidence, variation, completion and remediation", "A-06-12", "A-06-18", ["InstallationDemand", "InstallationWorkOrder", "VariationRequest", "Acceptance", "RemediationRound"]],
    ["S4B-FLOW-PLATFORM-DISPATCH", "Measurement and installation dispatch, candidate qualification, assignment and redispatch", "A-07-01", "A-07-08", ["DispatchTask", "WorkerCandidate", "WorkerAssignment", "DispatchRuleSnapshot"]]
  ];
  for (const [id, name, startPageId, terminalPageId, entityTypes] of flowDefs) {
    const prefix = id.includes("MEASUREMENT") ? /^A-05-/ : id.includes("FORMAL") ? /^A-0[56]-/ : id.includes("INSTALLATION") ? /^A-06-1[2-8]/ : /^A-07-/;
    target.flows.push({ id, name, actorIds: ["admin"], startPageId, terminalPageId, entityTypes, status: "pass-evidence-derived", stepIds: [], runtimeTestIds: detailedTests.filter((test) => prefix.test(test.pageId)).map((test) => test.id), evidence: ["evidence/runtime-stage4b-admin-results.json", "evidence/runtime-stage4b-high-risk-results.json"] });
  }
  [
    ["SM-MEASUREMENT-REPORT-S4B", "MeasurementReport", ["draft", "review", "returned", "revision-required", "approved", "snapshot-confirmed"]],
    ["SM-MERCHANT-CONFIRMATION-S4B", "MerchantConfirmation", ["pending", "accepted", "rejected", "timeout", "requote", "replacement-review"]],
    ["SM-MAIN-ORDER-S4B", "MainOrder", ["pre-order", "precheck-passed", "pending-first-stage-payment", "fulfilling", "cancelled"]],
    ["SM-STAGE-PAYMENT-S4B", "StagePayment", ["untriggered", "pending", "overdue", "pending-extended", "paid", "closed"]],
    ["SM-INSTALLATION-DEMAND-S4B", "InstallationDemand", ["gating", "blocked", "work-order-created", "cancelled"]],
    ["SM-WORK-ORDER-S4B", "InstallationWorkOrder", ["not-created", "pending-dispatch", "appointed", "onsite", "paused-platform-review", "completion-reviewed", "remediation", "completed"]],
    ["SM-DISPATCH-TASK-S4B", "DispatchTask", ["pending", "assigned", "rejected", "timeout", "pending-redispatch", "withdrawn"]],
    ["SM-ACCEPTANCE-REMEDIATION-S4B", "Acceptance", ["pending-evidence", "awaiting-user-acceptance", "remediation-required", "dispute-blocked", "completed"]]
  ].forEach(([id, entityType, states]) => target.stateMachines.push({ id, entityType, states, prohibitedTransitions: ["different SelectionItem→same MeasurementTask", "precheck blocked→formal MainOrder", "InstallationDemand→same object as WorkOrder", "invalid candidate→Assignment", "duplicate submit→second durable mutation"], runtimeStatus: "pass-evidence-derived", evidence: ["evidence/runtime-stage4b-admin-results.json", "evidence/runtime-stage4b-high-risk-results.json"] }));

  target.acceptanceSuites.push({ id: "AC-INTERACTION-STAGE-4B-ADMIN", objective: "A-05～A-07 39 durable backend pages: 916/916 material controls have evidence (6 inherited Stage 1 + 910 Stage 4B).", stage: "interaction-stage-4b-admin-measurement-order-dispatch", runtimeTestIds: target.runtimeTests.filter((test) => stagePageIds.has(test.pageId) && test.status === "pass").map((test) => test.id), runtimeStatus: "pass-evidence-derived", evidence: ["runtime-contract-stage4b-admin.json", "evidence/runtime-stage4b-admin-results.json", "evidence/runtime-stage4b-high-risk-results.json", "evidence/interaction-stage4b-browser-qa.json", "evidence/交互阶段4B测量订单履约派单验收报告.md"] });
  target.project.version = "2.3.0-interaction-stage4b-admin-candidate";
  target.project.activeStage = "交互阶段 4B 后台候选：A-05～A-07 共39页、916个材料控件全部具备浏览器证据；A-08～A-12继续 pending/not-run。";
  target.project.simulationBoundary = "后台使用独立确定性本地 store，以稳定 ID 串联测量、订单、物流、安装和派单；支付、地图、上传、承运商与外部通知均为显式本地模拟。";
  target.project.updatedTime = "2026-08-02T23:59:55+08:00";
}

await applyStage4BAdminEvidence(manifest);

async function applyStage4CAdminEvidence(target) {
  const contractPath = resolve(projectRoot, "runtime-contract-stage4c-admin.json");
  const resultPath = resolve(projectRoot, "evidence", "runtime-stage4c-admin-results.json");
  const highRiskPath = resolve(projectRoot, "evidence", "runtime-stage4c-high-risk-results.json");
  const browserPath = resolve(projectRoot, "evidence", "interaction-stage4c-browser-qa.json");
  let contract; let report; let highRisk; let browserQa;
  try { [contract, report, highRisk, browserQa] = await Promise.all([contractPath, resultPath, highRiskPath, browserPath].map(async (file) => JSON.parse(await readFile(file, "utf8")))); } catch { return; }
  const stagePageIds = new Set(target.pages.filter((page) => /^A-08-(?:0[1-9]|1[0-6])$/.test(page.id) || /^A-09-(?:0[1-9]|1[0-5])$/.test(page.id)).map((page) => page.id));
  const stageControls = target.controls.filter((control) => stagePageIds.has(control.pageId) && control.controlType === "material-control");
  if (stagePageIds.size !== 31 || stageControls.length !== 869) throw new Error(`Stage 4C scope drift: ${stagePageIds.size} pages / ${stageControls.length} controls.`);
  if (report.failed !== 0 || report.passed !== contract.tests.length || contract.tests.length !== 869) throw new Error(`Stage 4C runtime evidence is not green: ${report.passed} pass / ${report.failed} fail / ${contract.tests.length} tests.`);
  if (highRisk.failed !== 0 || highRisk.passed < 13) throw new Error(`Stage 4C high-risk evidence is not green: ${highRisk.passed} pass / ${highRisk.failed} fail.`);
  if (!browserQa.passed || browserQa.pageCount !== 31 || browserQa.failedChecks.length || browserQa.consoleErrors.length || browserQa.pageErrors.length || browserQa.httpFailures.length) throw new Error("Stage 4C browser/responsive evidence is not green.");
  const resultById = new Map(report.results.map((item) => [item.id, item]));
  const passedTests = contract.tests.filter((test) => resultById.get(test.id)?.status === "pass");
  const implementedIds = new Set(passedTests.map((test) => test.controlId));
  if (implementedIds.size !== 869) throw new Error(`Stage 4C implemented control mismatch: ${implementedIds.size}.`);
  target.controls.forEach((control) => {
    if (!implementedIds.has(control.id)) return;
    control.disabledReason = null;
    control.feedback = "已由 Stage 4C runtime contract 在真实 Chromium 浏览器中验证；外部支付、打款、开票、导出与通知为显式本地模拟。";
    control.currentStatus = "implemented-evidence-derived";
    if (control.expectedResult && typeof control.expectedResult === "object") control.expectedResult.runtimeStatus = "implemented-evidence-derived";
  });
  target.runtimeTests = target.runtimeTests.filter((test) => !implementedIds.has(test.controlId));
  const detailedTests = passedTests.map((test) => {
    const result = resultById.get(test.id); const pageScenarios = target.scenarios.filter((scenario) => scenario.pageId === test.pageId); const requested = `${test.pageId}:${test.scenario || "normal"}`; const scenarioId = pageScenarios.some((scenario) => scenario.id === requested) ? requested : pageScenarios[0]?.id;
    return { id: `RT-${test.id}`, stage: "interaction-stage-4c-admin-finance-referral", flowId: test.flowId || null, startPath: test.startPath, scenarioId, pageId: test.pageId, controlId: test.controlId, action: test.action, input: test.value ?? null, expect: test.expect, forbid: test.forbid, risk: "stage4c-admin-runtime-contract", actualResult: result.actual || result.after, status: "pass", evidence: "evidence/runtime-stage4c-admin-results.json", validator: result.validator || "deliver-complete-interactive-prototype/audit_runtime_contract.mjs + Chromium", timestamp: result.finishedAt };
  });
  target.runtimeTests.push(...detailedTests);
  target.acceptanceSuites.forEach((suite) => {
    const expanded = [];
    for (const runtimeTestId of suite.runtimeTestIds || []) { const controlId = runtimeTestId.startsWith("RT-") ? runtimeTestId.slice(3) : null; if (controlId && implementedIds.has(controlId)) expanded.push(...detailedTests.filter((test) => test.controlId === controlId).map((test) => test.id)); else expanded.push(runtimeTestId); }
    suite.runtimeTestIds = [...new Set(expanded)];
  });
  target.pages.forEach((page) => {
    if (!stagePageIds.has(page.id)) return;
    const pageControls = page.controlIds.map((id) => target.controls.find((control) => control.id === id)).filter(Boolean);
    const implementedCount = pageControls.filter((control) => control.currentStatus === "implemented-evidence-derived").length;
    page.interactionStatus = implementedCount === pageControls.length ? "fully-implemented-evidence-derived" : implementedCount > 0 ? "partially-implemented-evidence-derived" : "interaction-pending";
    if (implementedCount === pageControls.length) page.status = "implemented";
    page.limitations = implementedCount === pageControls.length ? ["All material controls on this page have Stage 4C browser evidence. Payment, payout, invoicing, export, external notifications and anti-fraud are explicit local simulations."] : [`${implementedCount}/${pageControls.length} material controls have browser evidence.`];
    page.runtimeTestIds = target.runtimeTests.filter((test) => test.pageId === page.id).map((test) => test.id);
  });
  const flowDefs = [
    ["S4C-FLOW-PAYMENT-REFUND", "Payment, staged allocation, channel reconciliation and itemized refund", "A-08-01", "A-08-05", ["StagePayment", "PaymentOrder", "Reconciliation", "RefundCase"]],
    ["S4C-FLOW-SETTLEMENT-INVOICE", "Merchant/worker settlement, batch payout, invoice and platform income", "A-08-06", "A-08-16", ["SettlementStatement", "SettlementBatch", "Invoice", "PlatformIncome"]],
    ["S4C-FLOW-REFERRAL-ATTRIBUTION", "Promoter review, two-level relationship and 90-day attribution", "A-09-01", "A-09-11", ["Promoter", "ReferralBinding", "PromotionRelationship", "AttributionRecord"]],
    ["S4C-FLOW-COMMISSION-WITHDRAWAL", "Commission snapshot, clawback, receivable, wallet and withdrawal", "A-09-04", "A-09-15", ["CommissionRecord", "CommissionRuleSnapshot", "WalletLedger", "WithdrawalRequest", "ClawbackReceivable"]]
  ];
  for (const [id, name, startPageId, terminalPageId, entityTypes] of flowDefs) { const prefix = id.includes("PAYMENT") ? /^A-08-0[1-5]$/ : id.includes("SETTLEMENT") ? /^A-08-(?:0[6-9]|1[0-6])$/ : id.includes("REFERRAL") ? /^A-09-(?:0[1-3]|09|10|11)$/ : /^A-09-/; target.flows.push({ id, name, actorIds: ["admin"], startPageId, terminalPageId, entityTypes, status: "pass-evidence-derived", stepIds: [], runtimeTestIds: detailedTests.filter((test) => prefix.test(test.pageId)).map((test) => test.id), evidence: ["evidence/runtime-stage4c-admin-results.json", "evidence/runtime-stage4c-high-risk-results.json"] }); }
  [
    ["SM-PAYMENT-ORDER-S4C", "PaymentOrder", ["pending", "channel-unknown", "paid", "failed-retryable", "closed"]],
    ["SM-REFUND-CASE-S4C", "RefundCase", ["draft", "calculated", "approved", "failed-retryable", "refunded", "closed"]],
    ["SM-SETTLEMENT-S4C", "SettlementStatement", ["pending", "frozen", "reversed", "payout-failed-retryable", "paid"]],
    ["SM-INVOICE-S4C", "Invoice", ["issue-pending-simulation", "issued-simulation", "red-invoice-pending-simulation"]],
    ["SM-REFERRAL-BINDING-S4C", "ReferralBinding", ["pending", "active-90-days", "expired", "conflict-review"]],
    ["SM-ATTRIBUTION-S4C", "AttributionRecord", ["conflict-review", "risk-review", "attributed", "rejected"]],
    ["SM-COMMISSION-S4C", "CommissionRecord", ["estimated", "frozen", "available", "settled", "withdrawn", "clawback", "frozen-risk"]],
    ["SM-WITHDRAWAL-S4C", "WithdrawalRequest", ["draft", "pending-approval", "payout-failed-retryable", "paid", "rejected", "frozen-investigation"]]
  ].forEach(([id, entityType, states]) => target.stateMachines.push({ id, entityType, states, prohibitedTransitions: ["unknown payment→duplicate charge/refund", "same refund→second refund", "frozen settlement→payout", "promoter relationship→cycle/level 3", "self approver→financial approval", "same withdrawal→second payout"], runtimeStatus: "pass-evidence-derived", evidence: ["evidence/runtime-stage4c-admin-results.json", "evidence/runtime-stage4c-high-risk-results.json"] }));
  target.acceptanceSuites.push({ id: "AC-INTERACTION-STAGE-4C-ADMIN", objective: "A-08～A-09 31 durable backend pages: 869/869 material controls have browser evidence.", stage: "interaction-stage-4c-admin-finance-referral", runtimeTestIds: detailedTests.map((test) => test.id), runtimeStatus: "pass-evidence-derived", evidence: ["runtime-contract-stage4c-admin.json", "evidence/runtime-stage4c-admin-results.json", "evidence/runtime-stage4c-high-risk-results.json", "evidence/interaction-stage4c-browser-qa.json", "evidence/交互阶段4C支付退款结算分销验收报告.md"] });
  target.project.version = "2.4.0-interaction-stage4c-admin-candidate";
  target.project.activeStage = "交互阶段 4C 后台候选：A-08～A-09 共31页、869个材料控件全部具备浏览器证据；A-10～A-12继续 pending/not-run。";
  target.project.simulationBoundary = "后台使用独立确定性本地 store 串联支付、退款、结算、发票、归因、佣金和提现；微信渠道、打款、开票、导出、通知与反欺诈均为显式本地模拟。";
  target.project.updatedTime = "2026-08-03T00:45:00+08:00";
}

await applyStage4CAdminEvidence(manifest);

async function applyStage4DAdminEvidence(target) {
  const contractPath = resolve(projectRoot, "runtime-contract-stage4d-admin.json");
  const resultPath = resolve(projectRoot, "evidence", "runtime-stage4d-admin-results.json");
  const highRiskPath = resolve(projectRoot, "evidence", "runtime-stage4d-high-risk-results.json");
  const browserPath = resolve(projectRoot, "evidence", "interaction-stage4d-browser-qa.json");
  let contract; let report; let highRisk; let browserQa;
  try { [contract, report, highRisk, browserQa] = await Promise.all([contractPath, resultPath, highRiskPath, browserPath].map(async (file) => JSON.parse(await readFile(file, "utf8")))); } catch { return; }
  const stagePageIds = new Set(target.pages.filter((page) => /^A-10-(?:0[1-3]|0[5-9]|1[0-7])$/.test(page.id)).map((page) => page.id));
  const stageControls = target.controls.filter((control) => stagePageIds.has(control.pageId) && control.controlType === "material-control");
  if (stagePageIds.size !== 16 || stageControls.length !== 509) throw new Error(`Stage 4D scope drift: ${stagePageIds.size} pages / ${stageControls.length} controls.`);
  if (report.failed !== 0 || report.passed !== contract.tests.length || contract.tests.length !== 509) throw new Error(`Stage 4D runtime evidence is not green: ${report.passed} pass / ${report.failed} fail / ${contract.tests.length} tests.`);
  if (highRisk.failed !== 0 || highRisk.passed < 12) throw new Error(`Stage 4D high-risk evidence is not green: ${highRisk.passed} pass / ${highRisk.failed} fail.`);
  if (!browserQa.passed || browserQa.pageCount !== 16 || browserQa.failedChecks.length || browserQa.consoleErrors.length || browserQa.pageErrors.length || browserQa.httpFailures.length) throw new Error("Stage 4D browser/responsive evidence is not green.");
  const resultById = new Map(report.results.map((item) => [item.id, item]));
  const passedTests = contract.tests.filter((test) => resultById.get(test.id)?.status === "pass");
  const implementedIds = new Set(passedTests.map((test) => test.controlId));
  if (implementedIds.size !== 509) throw new Error(`Stage 4D implemented control mismatch: ${implementedIds.size}.`);
  target.controls.forEach((control) => {
    if (!implementedIds.has(control.id)) return;
    control.disabledReason = null;
    control.feedback = "已由 Stage 4D runtime contract 在真实 Chromium 浏览器中验证；外部消息送达、上传、退款、赔付打款与通知均为显式本地模拟。";
    control.currentStatus = "implemented-evidence-derived";
    if (control.expectedResult && typeof control.expectedResult === "object") control.expectedResult.runtimeStatus = "implemented-evidence-derived";
  });
  target.runtimeTests = target.runtimeTests.filter((test) => !implementedIds.has(test.controlId));
  const detailedTests = passedTests.map((test) => {
    const result = resultById.get(test.id); const pageScenarios = target.scenarios.filter((scenario) => scenario.pageId === test.pageId); const requested = `${test.pageId}:${test.scenario || "normal"}`; const scenarioId = pageScenarios.some((scenario) => scenario.id === requested) ? requested : pageScenarios[0]?.id;
    return { id: `RT-${test.id}`, stage: "interaction-stage-4d-admin-support-after-sales", flowId: test.flowId || null, startPath: test.startPath, scenarioId, pageId: test.pageId, controlId: test.controlId, action: test.action, input: test.value ?? null, expect: test.expect, forbid: test.forbid, risk: "stage4d-admin-runtime-contract", actualResult: result.actual || result.after, status: "pass", evidence: "evidence/runtime-stage4d-admin-results.json", validator: result.validator || "deliver-complete-interactive-prototype/audit_runtime_contract.mjs + Chromium", timestamp: result.finishedAt };
  });
  target.runtimeTests.push(...detailedTests);
  target.acceptanceSuites.forEach((suite) => {
    const expanded = [];
    for (const runtimeTestId of suite.runtimeTestIds || []) { const controlId = runtimeTestId.startsWith("RT-") ? runtimeTestId.slice(3) : null; if (controlId && implementedIds.has(controlId)) expanded.push(...detailedTests.filter((test) => test.controlId === controlId).map((test) => test.id)); else expanded.push(runtimeTestId); }
    suite.runtimeTestIds = [...new Set(expanded)];
  });
  target.pages.forEach((page) => {
    if (!stagePageIds.has(page.id)) return;
    const pageControls = page.controlIds.map((id) => target.controls.find((control) => control.id === id)).filter(Boolean);
    const implementedCount = pageControls.filter((control) => control.currentStatus === "implemented-evidence-derived").length;
    page.interactionStatus = implementedCount === pageControls.length ? "fully-implemented-evidence-derived" : implementedCount > 0 ? "partially-implemented-evidence-derived" : "interaction-pending";
    if (implementedCount === pageControls.length) page.status = "implemented";
    page.limitations = implementedCount === pageControls.length ? ["All material controls on this page have Stage 4D browser evidence. External messaging, uploads, refunds, compensation payouts, exports and notifications remain explicit local simulations."] : [`${implementedCount}/${pageControls.length} material controls have browser evidence.`];
    page.runtimeTestIds = target.runtimeTests.filter((test) => test.pageId === page.id).map((test) => test.id);
  });
  const flowDefs = [
    ["S4D-FLOW-CONVERSATION-TICKET", "Conversation assignment, messaging, support ticket and closure/reopen", "A-10-01", "A-10-15", ["Conversation", "Message", "SupportTicket"]],
    ["S4D-FLOW-AFTERSALES-RESPONSIBILITY", "After-sales intake, evidence, responsibility snapshot and remedy proposal", "A-10-02", "A-10-11", ["AfterSalesCase", "ResponsibilityAssessment", "RemedyProposal"]],
    ["S4D-FLOW-REMEDIATION-REACCEPTANCE", "Remediation rounds, SLA escalation, evidence and reacceptance", "A-10-05", "A-10-17", ["RemediationRound", "InstallationWorkOrder", "Acceptance"]],
    ["S4D-FLOW-DISPUTE-COMPENSATION", "Dispute evidence freeze, warranty version, compensation and recovery", "A-10-06", "A-10-13", ["WarrantyPolicy", "DisputeCase", "CompensationCase", "RecoveryReceivable"]]
  ];
  for (const [id, name, startPageId, terminalPageId, entityTypes] of flowDefs) {
    const prefix = id.includes("CONVERSATION") ? /^A-10-(?:01|09|14|15)$/ : id.includes("AFTERSALES") ? /^A-10-(?:02|03|10|11|16)$/ : id.includes("REMEDIATION") ? /^A-10-(?:05|12|17)$/ : /^A-10-(?:06|07|08|13)$/;
    target.flows.push({ id, name, actorIds: ["admin"], startPageId, terminalPageId, entityTypes, status: "pass-evidence-derived", stepIds: [], runtimeTestIds: detailedTests.filter((test) => prefix.test(test.pageId)).map((test) => test.id), evidence: ["evidence/runtime-stage4d-admin-results.json", "evidence/runtime-stage4d-high-risk-results.json"] });
  }
  [
    ["SM-CONVERSATION-S4D", "Conversation", ["open", "assigned", "sending", "failed-retryable", "closed", "reopened"]],
    ["SM-SUPPORT-TICKET-S4D", "SupportTicket", ["open", "in-progress", "resolved", "closed", "reopened"]],
    ["SM-AFTER-SALES-CASE-S4D", "AfterSalesCase", ["evidence-review", "responsibility-review", "remediation", "dispute", "closure-review", "closed"]],
    ["SM-RESPONSIBILITY-S4D", "ResponsibilityAssessment", ["draft", "evidence-insufficient", "pending-review", "approved", "appealed"]],
    ["SM-REMEDIATION-S4D", "RemediationRound", ["assigned", "working", "awaiting-reacceptance", "needs-next-round", "escalated-dispute", "completed"]],
    ["SM-REACCEPTANCE-S4D", "Acceptance", ["pending-review", "failed-next-round", "escalated-dispute", "passed"]],
    ["SM-DISPUTE-S4D", "DisputeCase", ["draft", "evidence-collection", "reviewing", "pending-dual-approval", "closed", "reopened"]],
    ["SM-WARRANTY-S4D", "WarrantyPolicy", ["draft", "pending-approval", "published", "rolled-back", "retired"]],
    ["SM-COMPENSATION-RECOVERY-S4D", "CompensationRecovery", ["draft", "pending-review", "receivable-manual-review", "recovered", "reversed"]]
  ].forEach(([id, entityType, states]) => target.stateMachines.push({ id, entityType, states, prohibitedTransitions: ["duplicate send→second message", "insufficient evidence→responsibility approval", "remediation max round→new round", "unfrozen evidence→dispute decision", "self approver→high-risk approval", "non-conserved amount→compensation/recovery"], runtimeStatus: "pass-evidence-derived", evidence: ["evidence/runtime-stage4d-admin-results.json", "evidence/runtime-stage4d-high-risk-results.json"] }));
  target.acceptanceSuites.push({ id: "AC-INTERACTION-STAGE-4D-ADMIN", objective: "A-10 16 durable backend pages: 509/509 material controls have browser evidence; A-10-04 remains retired and migrated to A-08-05.", stage: "interaction-stage-4d-admin-support-after-sales", runtimeTestIds: detailedTests.map((test) => test.id), runtimeStatus: "pass-evidence-derived", evidence: ["runtime-contract-stage4d-admin.json", "evidence/runtime-stage4d-admin-results.json", "evidence/runtime-stage4d-high-risk-results.json", "evidence/interaction-stage4d-browser-qa.json", "evidence/交互阶段4D客服售后整改争议验收报告.md"] });
  target.project.version = "2.5.0-interaction-stage4d-admin-candidate";
  target.project.activeStage = "交互阶段 4D 后台候选：A-10 共 16 页、509 个材料控件全部具备浏览器证据；A-11～A-12 继续 pending/not-run。";
  target.project.simulationBoundary = "后台使用独立确定性本地 store 串联会话、客服工单、售后、责任、整改、再次验收、质保、争议、赔付与追偿；外部消息送达、上传、退款、真实赔付打款、导出和通知均为显式本地模拟。";
  target.project.updatedTime = "2026-08-03T02:00:00+08:00";
}

await applyStage4DAdminEvidence(manifest);

async function applyStage4EAdminEvidence(target) {
  const contractPath = resolve(projectRoot, "runtime-contract-stage4e-admin.json");
  const resultPath = resolve(projectRoot, "evidence", "runtime-stage4e-admin-results.json");
  const highRiskPath = resolve(projectRoot, "evidence", "runtime-stage4e-high-risk-results.json");
  const browserPath = resolve(projectRoot, "evidence", "interaction-stage4e-browser-qa.json");
  let contract; let report; let highRisk; let browserQa;
  try { [contract, report, highRisk, browserQa] = await Promise.all([contractPath, resultPath, highRiskPath, browserPath].map(async (file) => JSON.parse(await readFile(file, "utf8")))); } catch { return; }
  const stagePageIds = new Set(target.pages.filter((page) => /^A-(?:11-0[1-5]|12-(?:0[1-9]|1[0-2]))$/.test(page.id)).map((page) => page.id));
  const stageControls = target.controls.filter((control) => stagePageIds.has(control.pageId) && control.controlType === "material-control");
  if (stagePageIds.size !== 17 || stageControls.length !== 479) throw new Error(`Stage 4E scope drift: ${stagePageIds.size} pages / ${stageControls.length} controls.`);
  if (report.failed !== 0 || report.passed !== contract.tests.length || contract.tests.length !== 479) throw new Error(`Stage 4E runtime evidence is not green: ${report.passed} pass / ${report.failed} fail / ${contract.tests.length} tests.`);
  if (highRisk.failed !== 0 || highRisk.passed < 15) throw new Error(`Stage 4E high-risk evidence is not green: ${highRisk.passed} pass / ${highRisk.failed} fail.`);
  if (!browserQa.passed || browserQa.pageCount !== 17 || browserQa.failedChecks.length || browserQa.consoleErrors.length || browserQa.pageErrors.length || browserQa.httpFailures.length) throw new Error("Stage 4E browser/responsive evidence is not green.");
  const resultById = new Map(report.results.map((item) => [item.id, item])); const passedTests = contract.tests.filter((test) => resultById.get(test.id)?.status === "pass"); const implementedIds = new Set(passedTests.map((test) => test.controlId));
  if (implementedIds.size !== 479) throw new Error(`Stage 4E implemented control mismatch: ${implementedIds.size}.`);
  target.controls.forEach((control) => { if (!implementedIds.has(control.id)) return; control.disabledReason = null; control.feedback = "已由 Stage 4E runtime contract 在真实 Chromium 浏览器中验证；外部发布、消息送达、测试发送、地图与导出均为显式本地模拟。"; control.currentStatus = "implemented-evidence-derived"; if (control.expectedResult && typeof control.expectedResult === "object") control.expectedResult.runtimeStatus = "implemented-evidence-derived"; });
  target.runtimeTests = target.runtimeTests.filter((test) => !implementedIds.has(test.controlId));
  const detailedTests = passedTests.map((test) => { const result = resultById.get(test.id); const pageScenarios = target.scenarios.filter((scenario) => scenario.pageId === test.pageId); const requested = `${test.pageId}:${test.scenario || "normal"}`; const scenarioId = pageScenarios.some((scenario) => scenario.id === requested) ? requested : pageScenarios[0]?.id; return { id: `RT-${test.id}`, stage: "interaction-stage-4e-admin-content-system", flowId: test.flowId || null, startPath: test.startPath, scenarioId, pageId: test.pageId, controlId: test.controlId, action: test.action, input: test.value ?? null, expect: test.expect, forbid: test.forbid, risk: "stage4e-admin-runtime-contract", actualResult: result.actual || result.after, status: "pass", evidence: "evidence/runtime-stage4e-admin-results.json", validator: result.validator || "deliver-complete-interactive-prototype/audit_runtime_contract.mjs + Chromium", timestamp: result.finishedAt }; });
  target.runtimeTests.push(...detailedTests);
  target.acceptanceSuites.forEach((suite) => { const expanded = []; for (const runtimeTestId of suite.runtimeTestIds || []) { const controlId = runtimeTestId.startsWith("RT-") ? runtimeTestId.slice(3) : null; if (controlId && implementedIds.has(controlId)) expanded.push(...detailedTests.filter((test) => test.controlId === controlId).map((test) => test.id)); else expanded.push(runtimeTestId); } suite.runtimeTestIds = [...new Set(expanded)]; });
  target.pages.forEach((page) => { if (!stagePageIds.has(page.id)) return; const pageControls = page.controlIds.map((id) => target.controls.find((control) => control.id === id)).filter(Boolean); const implementedCount = pageControls.filter((control) => control.currentStatus === "implemented-evidence-derived").length; page.interactionStatus = implementedCount === pageControls.length ? "fully-implemented-evidence-derived" : implementedCount > 0 ? "partially-implemented-evidence-derived" : "interaction-pending"; if (implementedCount === pageControls.length) page.status = "implemented"; page.limitations = implementedCount === pageControls.length ? ["All material controls on this page have Stage 4E browser evidence. External publication, notification, test delivery, maps, exports and third-party integrations remain explicit local simulations."] : [`${implementedCount}/${pageControls.length} material controls have browser evidence.`]; page.runtimeTestIds = target.runtimeTests.filter((test) => test.pageId === page.id).map((test) => test.id); });
  const flowDefs = [
    ["S4E-FLOW-CONTENT-PUBLISH", "Home layout, campaign, ranking and city override draft, review, schedule, publish and rollback", "A-11-01", "A-11-04", /^A-11-0[1-4]$/],
    ["S4E-FLOW-MESSAGE-TEMPLATE", "Message template variables, channel preview, simulated test delivery, review and publish", "A-11-05", "A-11-05", /^A-11-05$/],
    ["S4E-FLOW-PERMISSION-AUDIT", "RBAC, approval threshold, immutable audit and risk rule governance", "A-12-01", "A-12-06", /^A-12-0[1-6]$/],
    ["S4E-FLOW-RULE-VERSIONS", "City privacy, payment, fulfillment, after-sales, settlement and promotion rule version lifecycle", "A-12-07", "A-12-12", /^A-12-(?:0[7-9]|1[0-2])$/]
  ];
  for (const [id, name, startPageId, terminalPageId, matcher] of flowDefs) target.flows.push({ id, name, actorIds: ["admin"], startPageId, terminalPageId, entityTypes: ["ConfigurationVersion", "ApprovalPolicy", "AuditLogEntry", "ContentPublication"], status: "pass-evidence-derived", stepIds: [], runtimeTestIds: detailedTests.filter((test) => matcher.test(test.pageId)).map((test) => test.id), evidence: ["evidence/runtime-stage4e-admin-results.json", "evidence/runtime-stage4e-high-risk-results.json"] });
  [
    ["SM-CONTENT-PUBLICATION-S4E", "ContentPublication", ["draft", "pending-review", "scheduled", "published", "withdrawn", "rolled-back"]],
    ["SM-MESSAGE-TEMPLATE-S4E", "MessageTemplate", ["draft", "validation-failed", "pending-review", "published", "test-failed-retryable", "rolled-back"]],
    ["SM-PERMISSION-CHANGE-S4E", "PermissionChange", ["draft", "conflict", "pending-approval", "effective", "expired", "revoked"]],
    ["SM-APPROVAL-POLICY-S4E", "ApprovalPolicy", ["draft", "validated", "pending-dual-review", "scheduled", "published", "rolled-back"]],
    ["SM-RISK-RULE-S4E", "RiskRule", ["draft", "published", "hit", "manual-review", "released", "frozen"]],
    ["SM-CONFIG-VERSION-S4E", "ConfigurationVersion", ["draft", "validation-failed", "pending-approval", "scheduled", "published", "rolled-back"]],
    ["SM-AUDIT-LOG-S4E", "AuditLogEntry", ["recorded", "immutable", "masked-view", "authorized-export"]],
    ["SM-RULE-SNAPSHOT-S4E", "RuleSnapshot", ["frozen", "referenced", "historical", "reconciled"]]
  ].forEach(([id, entityType, states]) => target.stateMachines.push({ id, entityType, states, prohibitedTransitions: ["unauthorized actor→sensitive field", "role conflict→effective", "self approver→high-risk approval", "invalid configuration→publish", "stale version→overwrite", "immutable log→mutated", "map privacy→phone exposed", "new rule→historical snapshot mutated", "promotion relationship→level 3"], runtimeStatus: "pass-evidence-derived", evidence: ["evidence/runtime-stage4e-admin-results.json", "evidence/runtime-stage4e-high-risk-results.json"] }));
  target.acceptanceSuites.push({ id: "AC-INTERACTION-STAGE-4E-ADMIN", objective: "A-11/A-12 17 durable backend pages: 479/479 material controls have browser evidence; all 203 product pages and 4237 material controls are evidence-derived.", stage: "interaction-stage-4e-admin-content-system", runtimeTestIds: detailedTests.map((test) => test.id), runtimeStatus: "pass-evidence-derived", evidence: ["runtime-contract-stage4e-admin.json", "evidence/runtime-stage4e-admin-results.json", "evidence/runtime-stage4e-high-risk-results.json", "evidence/interaction-stage4e-browser-qa.json", "evidence/交互阶段4E内容配置权限风控验收报告.md"] });
  target.project.version = "2.6.0-interaction-stage4e-admin-candidate";
  target.project.activeStage = "交互阶段 4E 后台候选：A-11/A-12 共17页、479个材料控件全部具备浏览器证据；全203页/4237个材料控件已 evidence-derived，等待 Stage 5 跨端全量验收。";
  target.project.simulationBoundary = "三端交互已全部接入确定性本地运行内核；外部支付、消息送达、地图、上传、发布、打款、开票、导出与第三方集成继续为显式本地模拟。";
  target.project.updatedTime = "2026-08-03T03:30:00+08:00";
}

await applyStage4EAdminEvidence(manifest);

async function applyStage5CrossRoleEvidence(target) {
  const contractPath = resolve(projectRoot, "runtime-contract-stage5-cross-role.json");
  const resultPath = resolve(projectRoot, "evidence", "runtime-stage5-journeys.json");
  const browserPath = resolve(projectRoot, "evidence", "interaction-stage5-browser-qa.json");
  let contract; let report; let browserQa;
  try { [contract, report, browserQa] = await Promise.all([contractPath, resultPath, browserPath].map(async (file) => JSON.parse(await readFile(file, "utf8")))); } catch { return; }
  if (contract.tests.length !== 25 || report.total !== 25 || report.passed !== 25 || report.failed !== 0 || report.notRun !== 0) throw new Error(`Stage 5 journeys are not green: ${report.passed} pass / ${report.failed} fail / ${report.notRun} not-run.`);
  if (!browserQa.passed || browserQa.counts.pages !== 203 || browserQa.failedChecks.length || browserQa.consoleErrors.length || browserQa.pageErrors.length || browserQa.httpFailures.length) throw new Error("Stage 5 full-page/browser/responsive evidence is not green.");
  if (target.pages.length !== 203 || target.controls.length !== 4237 || target.pages.some((page) => page.status !== "implemented") || target.controls.some((control) => control.currentStatus !== "implemented-evidence-derived")) throw new Error("Stage 5 baseline drift: expected 203 implemented pages and 4237 evidence-derived controls.");
  const representativeControls = {
    "S5-J01":"C-04-CTL-09","S5-J02":"C-04-CTL-09","S5-J03":"C-06-CTL-06","S5-J04":"C-07-03-CTL-05","S5-J05":"C-08-01-CTL-08","S5-J06":"C-08-02-CTL-07","S5-J07":"S1-A0511-RETURN","S5-J08":"C-09-03-CTL-10","S5-J09":"A-05-13-CTL-18","S5-J10":"A-05-13-CTL-21","S5-J11":"C-09-03-CTL-10","S5-J12":"S1-PAY-SUCCESS","S5-J13":"C-10-02-CTL-06","S5-J14":"A-06-05-CTL-20","S5-J15":"A-06-13-CTL-23","S5-J16":"T-03-CTL-11","S5-J17":"T-06-CTL-15","S5-J18":"T-07-CTL-08","S5-J19":"S1-C1604-REJECT-ADDITIONAL","S5-J20":"S1-C18-ADVANCE-30D","S5-J21":"A-10-12-CTL-30","S5-J22":"A-08-05-CTL-22","S5-J23":"C-20-02-CTL-07","S5-J24":"C-14-CTL-13","S5-J25":"A-12-08-CTL-30"
  };
  const resultById = new Map(report.results.map((item) => [item.id, item]));
  const tests = contract.tests.map((item) => { const result = resultById.get(item.id); const controlId = representativeControls[item.id]; const control = target.controls.find((entry) => entry.id === controlId); return { id: `RT-${item.id}`, stage: "interaction-stage-5-cross-role-final-candidate", flowId: item.flowId, startPath: item.startPath, scenarioId: target.scenarios.find((entry) => entry.pageId === control?.pageId)?.id || null, pageId: control?.pageId || item.startPath.match(/page\/([^?]+)/)?.[1], controlId, action: item.action, input: null, expect: { terminalPageId: item.terminalPageId, sharedEntityTypes: item.entityTypes, persistedAfterRefresh: true, notificationsAndAudit: true }, forbid: { toastOnly: true, urlOnly: true, duplicateEntity: true, illegalStateMutation: true, crossOrderContamination: true }, risk: "cross-role-shared-entity-journey", actualResult: result.actual, status: "pass", evidence: "evidence/runtime-stage5-journeys.json", validator: result.validator, timestamp: result.finishedAt }; });
  target.runtimeTests.push(...tests);
  for (const flow of contract.flows) {
    const journeyIds = contract.tests.filter((item) => item.flowId === flow.id).map((item) => `RT-${item.id}`);
    const journeyDefs = contract.tests.filter((item) => item.flowId === flow.id);
    target.flows.push({ id: flow.id, name: flow.name, actorIds: ["customer", "worker", "admin"], startPageId: journeyDefs[0]?.startPath.match(/page\/([^?]+)/)?.[1] || "C-01", terminalPageId: journeyDefs.at(-1)?.terminalPageId || "A-12-08", entityTypes: [...new Set(journeyDefs.flatMap((item) => item.entityTypes))], status: "pass-evidence-derived", stepIds: [], runtimeTestIds: journeyIds, evidence: ["runtime-contract-stage5-cross-role.json", "evidence/runtime-stage5-journeys.json", "evidence/interaction-stage5-trace.zip"] });
  }
  [
    ["SM-SELECTION-MEASUREMENT-S5","SelectionItem/MeasurementTask",["draft","measuring","snapshot-confirmed","solution-ready"]],
    ["SM-PLATFORM-REPORT-S5","MeasurementReport",["draft","pending-admin-review","returned-frozen","revision-required","approved"]],
    ["SM-ORDER-PAYMENT-S5","MainOrder/StagePayment",["pre-order","pending-first-payment","unknown-query-required","paid","fulfillment"]],
    ["SM-DISPATCH-WORK-S5","DispatchTask/WorkOrder",["pending","pending-redispatch","accepted","working","paused-platform-review","await-acceptance","completed"]],
    ["SM-ACCEPTANCE-REMEDIATION-S5","Acceptance/RemediationRound",["pending-customer","accepted-protection","remediation-required","disputed","completed"]],
    ["SM-REFUND-S5","Refund",["pending-approval","failed-retryable","unknown-query-required","succeeded","closed"]],
    ["SM-REFERRAL-COMMISSION-S5","Referral/Commission",["active","estimated","available","clawed-back","receivable-manual-review"]],
    ["SM-WITHDRAWAL-S5","Withdrawal",["draft","processing","failed-retryable","succeeded","recovery-required"]],
    ["SM-CONVERSATION-S5","Conversation",["open","failed-draft-preserved","sent-local-simulation","closed","reopened"]],
    ["SM-RULE-SNAPSHOT-S5","ConfigurationVersion/RuleSnapshot",["draft","published","retired","rolled-back","historical-frozen"]]
  ].forEach(([id, entityType, states]) => target.stateMachines.push({ id, entityType, states, prohibitedTransitions: ["duplicate submit→duplicate entity", "invalid state→mutation", "cross object id→contamination", "new rule→historical snapshot mutation"], runtimeStatus: "pass-evidence-derived", evidence: ["evidence/runtime-stage5-journeys.json"] }));
  target.acceptanceSuites.push({ id: "AC-INTERACTION-STAGE-5-CROSS-ROLE", objective: "25/25 cross-role journeys pass with shared entity IDs, persistent state, recovery, notifications, audit and historical snapshots; 203 pages and 4237 controls remain evidence-derived.", stage: "interaction-stage-5-cross-role-final-candidate", runtimeTestIds: tests.map((item) => item.id), runtimeStatus: "pass-evidence-derived", evidence: ["runtime-contract-stage5-cross-role.json", "evidence/runtime-stage5-journeys.json", "evidence/interaction-stage5-browser-qa.json", "evidence/interaction-stage5-trace.zip", "evidence/Stage5三端全链路验收报告.md"] });
  target.project.version = "3.0.0-interaction-complete-candidate";
  target.project.activeStage = "Stage 5 三端跨角色全链路候选：203/203 页面、4237/4237 材料控件、4270/4270 正式运行测试与 25/25 跨角色旅程全部 evidence-derived。";
  target.project.simulationBoundary = "三端共享对象、状态、金额、通知、审计与规则快照由确定性本地 store 持久化；微信支付/退款通道、地图定位、上传、外部消息送达、打款、开票、导出和第三方集成为显式本地模拟，不代表生产后端完成。";
  target.project.updatedTime = "2026-08-02T16:30:00+08:00";
}

await applyStage5CrossRoleEvidence(manifest);
const manifestText = `${JSON.stringify(manifest, null, 2)}\n`;
await writeFile(manifestPath, manifestText, "utf8");
await writeFile(resolve(distDir, "prototype-manifest.json"), manifestText, "utf8");

const html = await readFile(resolve(distDir, "index.html"), "utf8");
if (!html.includes('charset="UTF-8"')) {
  throw new Error("index.html 必须声明 UTF-8。");
}

console.log(`Build complete: ${distDir}`);
console.log(`Manifest: ${manifestPath}`);
console.log(`Pages: ${manifest.pages.length}; UI complete: ${manifest.pages.filter((page) => page.uiStatus === "ui-complete").length}`);
