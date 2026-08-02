import fs from "node:fs";
import path from "node:path";
import { stage5Journeys, stage5Flows } from "./stage5-journeys.mjs";

const root = process.cwd();
const contract = {
  schemaVersion: "1.0",
  id: "runtime-contract-stage5-cross-role",
  stage: "interaction-stage-5-cross-role-final-candidate",
  seedId: "SEED-STAGE5-CROSS-ROLE-001",
  version: "3.0.0-interaction-complete-candidate",
  boundary: "支付、微信回调、地图、定位、上传、通知送达、打款和第三方集成均为显式本地模拟；跨角色实体、状态、金额、消息、审计和历史快照为真实持久化演示。",
  forbiddenResults: ["toast-only", "url-only", "target-id-only", "handler-exists-only", "duplicate-entity", "illegal-state-mutation", "cross-order-contamination"],
  flows: Object.entries(stage5Flows).map(([id, name]) => ({ id: `S5-FLOW-${id}`, name, status: "requires-browser-evidence" })),
  tests: stage5Journeys.map((journey) => ({
    id: journey.id,
    flowId: `S5-FLOW-${journey.group}`,
    name: journey.name,
    startPath: `/#/page/${journey.startPageId}?scenario=normal&seed=stage5`,
    terminalPageId: journey.terminalPageId,
    entityTypes: journey.entityTypes,
    action: "execute cross-role browser journey with persisted shared entities",
    expect: "页面动作改变同一共享对象，并能在对应角色页面、刷新恢复、通知和审计中观察到一致结果",
    forbid: "仅跳转、仅提示、重复实体、非法状态、跨单污染或刷新丢失",
    status: "not-run"
  }))
};
fs.writeFileSync(path.resolve(root, "runtime-contract-stage5-cross-role.json"), `${JSON.stringify(contract, null, 2)}\n`, "utf8");
console.log(JSON.stringify({ output: "runtime-contract-stage5-cross-role.json", flows: contract.flows.length, tests: contract.tests.length }, null, 2));
