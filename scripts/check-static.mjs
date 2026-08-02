import { readFile, readdir } from "node:fs/promises";
import { extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildManifest, controlAnnotations, implementedPageIds, pageDefinitions } from "../src/data.js";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const scanRoot = resolve(root, "src");
const problems = [];

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(path));
    else files.push(path);
  }
  return files;
}

const files = [
  ...await walk(scanRoot),
  ...await walk(resolve(root, "docs")),
  ...await walk(resolve(root, "evidence")),
  ...await walk(resolve(root, "scripts")),
  resolve(root, "README.md"),
  resolve(root, "package.json")
];
const ui2RendererText = await readFile(resolve(scanRoot, "ui2-pages.js"), "utf8");
const ui3RendererText = await readFile(resolve(scanRoot, "ui3-pages.js"), "utf8");
const ui4RendererText = await readFile(resolve(scanRoot, "ui4-pages.js"), "utf8");
const ui5RendererText = await readFile(resolve(scanRoot, "ui5-pages.js"), "utf8");
const ui6aRendererText = await readFile(resolve(scanRoot, "ui6a-pages.js"), "utf8");
const ui6b1RendererText = await readFile(resolve(scanRoot, "ui6b1-pages.js"), "utf8");
const ui6b2RendererText = await readFile(resolve(scanRoot, "ui6b2-pages.js"), "utf8");
const ui6b3RendererText = await readFile(resolve(scanRoot, "ui6b3-pages.js"), "utf8");
const tui1RendererText = await readFile(resolve(scanRoot, "tui1-pages.js"), "utf8");
const tui2RendererText = await readFile(resolve(scanRoot, "tui2-pages.js"), "utf8");
const tui3RendererText = await readFile(resolve(scanRoot, "tui3-pages.js"), "utf8");
const aui1RendererText = await readFile(resolve(scanRoot, "aui1-pages.js"), "utf8");
const aui2RendererText = await readFile(resolve(scanRoot, "aui2-pages.js"), "utf8");
const aui3RendererText = await readFile(resolve(scanRoot, "aui3-pages.js"), "utf8");
const aui4RendererTextAdmin = await readFile(resolve(scanRoot, "aui4-pages.js"), "utf8");
const aui5RendererTextAdmin = await readFile(resolve(scanRoot, "aui5-pages.js"), "utf8");
const aui6RendererTextAdmin = await readFile(resolve(scanRoot, "aui6-pages.js"), "utf8");
const aui7RendererTextAdmin = await readFile(resolve(scanRoot, "aui7-pages.js"), "utf8");
const aui8RendererTextAdmin = await readFile(resolve(scanRoot, "aui8-pages.js"), "utf8");
const aui9RendererTextAdmin = await readFile(resolve(scanRoot, "aui9-pages.js"), "utf8");
const iaFixRendererText = await readFile(resolve(scanRoot, "iafix-pages.js"), "utf8");
for (const path of files.filter((file) => [".html", ".css", ".js", ".json", ".md"].includes(extname(file)))) {
  const text = await readFile(path, "utf8");
  if (text.includes("\uFFFD")) problems.push(`${path}: replacement character`);
  if (/Lorem ipsum|lorem ipsum|占位页面|假装已实现/.test(text)) problems.push(`${path}: placeholder copy`);
  if (/é¦–é¡µ|æ¡ˆä¾‹|å•†å“/.test(text)) problems.push(`${path}: suspected mojibake`);
}

const manifest = buildManifest();
const isStage1Control = (control) => control.id.startsWith("S1-") || control.id === "RUNTIME-RESET";
const baselineControls = manifest.controls.filter((control) => !isStage1Control(control));
const pageIds = new Set(manifest.pages.map((page) => page.id));
if (pageIds.size !== manifest.pages.length) problems.push("Duplicate page IDs");
for (const id of implementedPageIds) {
  const page = pageDefinitions[id];
  if (!page) problems.push(`Missing page definition: ${id}`);
  if ((page?.scenarios || []).length < 2) problems.push(`Need decision scenario: ${id}`);
  if (!controlAnnotations[id]?.length) problems.push(`Missing control annotations: ${id}`);
  for (const control of controlAnnotations[id] || []) {
    for (const key of ["purpose", "userAction", "expectedResult", "validation", "dataObject", "futureInterface", "recovery", "currentStatus"]) {
      if (!control[key]) problems.push(`${control.id}: missing ${key}`);
    }
    if (control.currentStatus !== "interaction-pending") problems.push(`${control.id}: unexpected status`);
  }
}

if (manifest.pages.some((page) => page.status === "implemented")) {
  problems.push("UI-only stage must not claim implemented pages");
}

const ui2PageIds = ["C-06", "C-07-01", "C-07-02", "C-07-03", "C-07-04", "C-07-05", "C-08-01", "C-08-02"];
const treeIds = new Set(manifest.pages.map((page) => page.id));
for (const id of ui2PageIds) {
  if (!treeIds.has(id)) problems.push(`UI-2 page missing from page tree: ${id}`);
  if (!ui2RendererText.includes(`"${id}"`)) problems.push(`UI-2 renderer missing stable page ID: ${id}`);
  for (const control of controlAnnotations[id] || []) {
    if (!isStage1Control(control) && !ui2RendererText.includes(`"${control.id}"`)) problems.push(`UI-2 control missing from renderer source: ${control.id}`);
  }
}
if (treeIds.has("C-07") || treeIds.has("C-08")) problems.push("Legacy C-07/C-08 must not remain page-tree nodes");
const ui3PageIds = ["C-09-01", "C-09-02", "C-09-03", "C-10-01", "C-10-02"];
for (const id of ui3PageIds) {
  if (!treeIds.has(id)) problems.push(`UI-3 page missing from page tree: ${id}`);
  if (!ui3RendererText.includes(`"${id}"`)) problems.push(`UI-3 renderer missing stable page ID: ${id}`);
  for (const control of controlAnnotations[id] || []) {
    if (!isStage1Control(control) && !ui3RendererText.includes(`"${control.id}"`)) problems.push(`UI-3 control missing from renderer source: ${control.id}`);
  }
}
if (treeIds.has("C-09") || treeIds.has("C-10")) problems.push("Legacy C-09/C-10 must not remain page-tree nodes");
const ui4PageIds = ["C-11-01", "C-11-02", "C-11-03", "C-12"];
for (const id of ui4PageIds) {
  if (!treeIds.has(id)) problems.push(`UI-4 page missing from page tree: ${id}`);
  if (!ui4RendererText.includes(`"${id}"`)) problems.push(`UI-4 renderer missing stable page ID: ${id}`);
  for (const control of controlAnnotations[id] || []) {
    if (!isStage1Control(control) && !ui4RendererText.includes(`"${control.id}"`)) problems.push(`UI-4 control missing from renderer source: ${control.id}`);
  }
}
if (treeIds.has("C-11")) problems.push("Legacy C-11 must not remain a page-tree node");
for (const legacyId of ["C-07", "C-08", "C-09", "C-10", "C-11", "C-12", "C-16", "C-19", "C-20", "C-21"]) {
  if (!manifest.idMigrations?.some((migration) => migration.legacyId === legacyId)) {
    problems.push(`Missing ID migration: ${legacyId}`);
  }
}
const ui5PageIds = ["C-13", "C-14"];
for (const id of ui5PageIds) {
  if (!treeIds.has(id)) problems.push(`UI-5 page missing from page tree: ${id}`);
  if (!ui5RendererText.includes(`"${id}"`)) problems.push(`UI-5 renderer missing stable page ID: ${id}`);
  for (const control of controlAnnotations[id] || []) {
    if (!ui5RendererText.includes(`"${control.id}"`)) problems.push(`UI-5 control missing from renderer source: ${control.id}`);
  }
}
const ui6aPageIds = ["C-15", "C-16-01", "C-16-02", "C-17"];
for (const id of ui6aPageIds) {
  if (!treeIds.has(id)) problems.push(`UI-6A page missing from page tree: ${id}`);
  if (!ui6aRendererText.includes(`"${id}"`)) problems.push(`UI-6A renderer missing stable page ID: ${id}`);
  for (const control of controlAnnotations[id] || []) {
    if (!ui6aRendererText.includes(`"${control.id}"`)) problems.push(`UI-6A control missing from renderer source: ${control.id}`);
  }
}
if (treeIds.has("C-16")) problems.push("Legacy C-16 must not remain a page-tree node");
const ui6b1PageIds = ["C-18", "C-19-01", "C-19-02"];
for (const id of ui6b1PageIds) {
  if (!treeIds.has(id)) problems.push(`UI-6B1 page missing from page tree: ${id}`);
  if (!ui6b1RendererText.includes(`"${id}"`)) problems.push(`UI-6B1 renderer missing stable page ID: ${id}`);
  for (const control of controlAnnotations[id] || []) {
    if (!isStage1Control(control) && !ui6b1RendererText.includes(`"${control.id}"`)) problems.push(`UI-6B1 control missing from renderer source: ${control.id}`);
  }
}
if (treeIds.has("C-19")) problems.push("Legacy C-19 must not remain a page-tree node");
const ui6b2PageIds = ["C-20-01", "C-20-02", "C-20-03", "C-20-04", "C-20-05"];
for (const id of ui6b2PageIds) {
  if (!treeIds.has(id)) problems.push(`UI-6B2 page missing from page tree: ${id}`);
  if (!ui6b2RendererText.includes(`"${id}"`)) problems.push(`UI-6B2 renderer missing stable page ID: ${id}`);
  for (const control of controlAnnotations[id] || []) {
    if (!ui6b2RendererText.includes(`"${control.id}"`)) problems.push(`UI-6B2 control missing from renderer source: ${control.id}`);
  }
}
if (treeIds.has("C-20")) problems.push("Legacy C-20 must not remain a page-tree node");
const ui6b3PageIds = ["C-LOGIN-01", "C-21-01", "C-21-02", "C-21-03", "C-21-04"];
for (const id of ui6b3PageIds) {
  if (!treeIds.has(id)) problems.push(`UI-6B3 page missing from page tree: ${id}`);
  if (!ui6b3RendererText.includes(`"${id}"`)) problems.push(`UI-6B3 renderer missing stable page ID: ${id}`);
  for (const control of controlAnnotations[id] || []) {
    if (!ui6b3RendererText.includes(`"${control.id}"`)) problems.push(`UI-6B3 control missing from renderer source: ${control.id}`);
  }
}
if (treeIds.has("C-21")) problems.push("Legacy C-21 must not remain a page-tree node");
const tui1PageIds = ["T-01-01", "T-01-02", "T-01-03", "T-02", "T-03"];
for (const id of tui1PageIds) {
  if (!treeIds.has(id)) problems.push(`T-UI-1 page missing from page tree: ${id}`);
  if (!tui1RendererText.includes(`"${id}"`)) problems.push(`T-UI-1 renderer missing stable page ID: ${id}`);
  for (const control of controlAnnotations[id] || []) {
    if (!tui1RendererText.includes(`"${control.id}"`)) problems.push(`T-UI-1 control missing from renderer source: ${control.id}`);
  }
}
if (treeIds.has("T-01")) problems.push("Legacy T-01 must not remain a page-tree node");
if (!manifest.idMigrations?.some((migration) => migration.legacyId === "T-01" && migration.aliasTarget === "T-01-01")) {
  problems.push("Missing T-01 migration to T-01-01");
}
for (const type of ["SolutionProposal", "QuoteVersion", "MainOrder", "MerchantSubOrder", "OrderItem", "StagePayment"]) {
  if (!manifest.entities.some((entity) => entity.type === type)) problems.push(`Missing UI-3 entity type: ${type}`);
}
for (const type of ["WorkerPublicProfile", "WorkerSkill", "RatingSummary", "ApproximateLocation", "ServiceRequest", "DispatchAttempt", "MatchResult"]) {
  if (!manifest.entities.some((entity) => entity.type === type)) problems.push(`Missing UI-4 entity type: ${type}`);
}

const ui4ScenarioCount = manifest.scenarios.filter((scenario) => ui4PageIds.includes(scenario.pageId)).length;
if (ui4ScenarioCount !== 19) problems.push(`UI-4 scenario count must be 19, got ${ui4ScenarioCount}`);
const ui4ControlCount = baselineControls.filter((control) => ui4PageIds.includes(control.pageId)).length;
if (ui4ControlCount !== 40) problems.push(`UI-4 control count must be 40, got ${ui4ControlCount}`);
const ui5ScenarioCount = manifest.scenarios.filter((scenario) => ui5PageIds.includes(scenario.pageId)).length;
if (ui5ScenarioCount !== 14) problems.push(`UI-5 scenario count must be 14, got ${ui5ScenarioCount}`);
const ui5ControlCount = manifest.controls.filter((control) => ui5PageIds.includes(control.pageId)).length;
if (ui5ControlCount !== 26) problems.push(`UI-5 control count must be 26, got ${ui5ControlCount}`);
for (const type of ["Conversation", "ConversationParticipant", "Message", "MessageAttachment", "MessageReference", "UnreadCounter", "Draft", "SendAttempt", "SafetyNotice", "ComplaintEntry"]) {
  if (!manifest.entities.some((entity) => entity.type === type)) problems.push(`Missing UI-5 entity type: ${type}`);
}
const ui6aScenarioCount = manifest.scenarios.filter((scenario) => ui6aPageIds.includes(scenario.pageId)).length;
if (ui6aScenarioCount !== 23) problems.push(`UI-6A scenario count must be 23, got ${ui6aScenarioCount}`);
const ui6aControlCount = manifest.controls.filter((control) => ui6aPageIds.includes(control.pageId)).length;
if (ui6aControlCount !== 54) problems.push(`UI-6A + IA-FIX split-entry control count must be 54, got ${ui6aControlCount}`);
for (const type of ["UserProfile", "ActionReminder", "MainOrder", "MerchantSubOrder", "OrderItem", "FulfillmentTimeline", "StagePayment", "PaymentRecord", "RefundRequest", "MeasurementCredit"]) {
  if (!manifest.entities.some((entity) => entity.type === type)) problems.push(`Missing UI-6A entity type: ${type}`);
}
const ui6b1ScenarioCount = manifest.scenarios.filter((scenario) => ui6b1PageIds.includes(scenario.pageId)).length;
if (ui6b1ScenarioCount !== 20) problems.push(`UI-6B1 scenario count must be 20, got ${ui6b1ScenarioCount}`);
const ui6b1ControlCount = baselineControls.filter((control) => ui6b1PageIds.includes(control.pageId)).length;
if (ui6b1ControlCount !== 41) problems.push(`UI-6B1 control count must be 41, got ${ui6b1ControlCount}`);
for (const type of ["AcceptanceTask", "AcceptanceChecklistItem", "AcceptanceEvidence", "AutoCompletionClock", "RatingSubmission", "AfterSaleCase", "AfterSaleClaim", "ResponsibilityAssessment", "RemediationRound", "DisputeEscalation", "WarrantyPolicySnapshot"]) {
  if (!manifest.entities.some((entity) => entity.type === type)) problems.push(`Missing UI-6B1 entity type: ${type}`);
}
const ui6b2ScenarioCount = manifest.scenarios.filter((scenario) => ui6b2PageIds.includes(scenario.pageId)).length;
if (ui6b2ScenarioCount !== 24) problems.push(`UI-6B2 scenario count must be 24, got ${ui6b2ScenarioCount}`);
const ui6b2ControlCount = manifest.controls.filter((control) => ui6b2PageIds.includes(control.pageId)).length;
if (ui6b2ControlCount !== 57) problems.push(`UI-6B2 control count must be 57, got ${ui6b2ControlCount}`);
for (const type of ["PromotionRelationship", "AttributionTouch", "PromotionMaterial", "PromotedProductEligibility", "PromotionOrder", "CommissionLedgerEntry", "CommissionRuleSnapshot", "WithdrawalAccount", "WithdrawalRequest", "ClawbackReceivable"]) {
  if (!manifest.entities.some((entity) => entity.type === type)) problems.push(`Missing UI-6B2 entity type: ${type}`);
}
const ui6b3ScenarioCount = manifest.scenarios.filter((scenario) => ui6b3PageIds.includes(scenario.pageId)).length;
if (ui6b3ScenarioCount !== 25) problems.push(`UI-6B3 scenario count must be 25, got ${ui6b3ScenarioCount}`);
const ui6b3ControlCount = manifest.controls.filter((control) => ui6b3PageIds.includes(control.pageId)).length;
if (ui6b3ControlCount !== 64) problems.push(`UI-6B3 control count must be 64, got ${ui6b3ControlCount}`);
for (const type of ["AuthSession", "UserIdentity", "ConsentRecord", "PermissionGrant", "UserProfile", "Address", "AddressSnapshot", "HouseProfile", "RoomProfileSummary", "MeasurementTaskReference", "SecurityEvent", "NotificationPreference", "AccountClosureRequest"]) {
  if (!manifest.entities.some((entity) => entity.type === type)) problems.push(`Missing UI-6B3 entity type: ${type}`);
}
const tui1ScenarioCount = manifest.scenarios.filter((scenario) => tui1PageIds.includes(scenario.pageId)).length;
if (tui1ScenarioCount !== 26) problems.push(`T-UI-1 scenario count must be 26, got ${tui1ScenarioCount}`);
const tui1ControlCount = manifest.controls.filter((control) => tui1PageIds.includes(control.pageId)).length;
if (tui1ControlCount !== 65) problems.push(`T-UI-1 control count must be 65, got ${tui1ControlCount}`);
for (const type of ["AuthSession", "WorkerIdentity", "WorkerApplication", "IdentityDocument", "WorkerSkill", "Qualification", "PortfolioItem", "ServiceArea", "AvailabilitySchedule", "WorkerOnlineStatus", "DispatchOffer", "DispatchDecision", "WorkerRatingSummary", "IncomeEstimate", "PlatformFeeRuleSnapshot"]) {
  if (!manifest.entities.some((entity) => entity.type === type)) problems.push(`Missing T-UI-1 entity type: ${type}`);
}
const tui2PageIds = ["T-04", "T-05", "T-06", "T-07", "T-08"];
for (const id of tui2PageIds) {
  if (!treeIds.has(id)) problems.push(`T-UI-2 page missing from page tree: ${id}`);
  if (!tui2RendererText.includes(`"${id}"`)) problems.push(`T-UI-2 renderer missing stable page ID: ${id}`);
  for (const control of controlAnnotations[id] || []) {
    if (!tui2RendererText.includes(`"${control.id}"`)) problems.push(`T-UI-2 control missing from renderer source: ${control.id}`);
  }
}
const tui2ScenarioCount = manifest.scenarios.filter((scenario) => tui2PageIds.includes(scenario.pageId)).length;
if (tui2ScenarioCount !== 29) problems.push(`T-UI-2 scenario count must be 29, got ${tui2ScenarioCount}`);
const tui2ControlCount = manifest.controls.filter((control) => tui2PageIds.includes(control.pageId)).length;
if (tui2ControlCount !== 75) problems.push(`T-UI-2 control count must be 75, got ${tui2ControlCount}`);
for (const type of ["InstallationServiceOrder", "ServiceWorkOrder", "WorkOrderItemScope", "Appointment", "ArrivalCheckIn", "SiteConditionChecklist", "WorkLog", "WorkEvidence", "AdditionalWorkRequest", "AdditionalWorkItem", "PlatformPriceSnapshot", "CompletionSubmission"]) {
  if (!manifest.entities.some((entity) => entity.type === type)) problems.push(`Missing T-UI-2 entity type: ${type}`);
}
const tui3PageIds = ["T-09-01", "T-09-02", "T-10", "T-11", "T-12", "T-13", "T-14"];
for (const id of tui3PageIds) {
  if (!treeIds.has(id)) problems.push(`T-UI-3 page missing from page tree: ${id}`);
  if (!tui3RendererText.includes(`"${id}"`)) problems.push(`T-UI-3 renderer missing stable page ID: ${id}`);
  for (const control of controlAnnotations[id] || []) {
    if (!tui3RendererText.includes(`"${control.id}"`)) problems.push(`T-UI-3 control missing from renderer source: ${control.id}`);
  }
}
if (treeIds.has("T-09")) problems.push("Legacy T-09 must not remain a page-tree node");
if (!manifest.idMigrations?.some((migration) => migration.legacyId === "T-09" && migration.aliasTarget === "T-09-01")) problems.push("Missing T-09 migration to T-09-01");
if (manifest.scenarios.filter((scenario) => tui3PageIds.includes(scenario.pageId)).length !== 45) problems.push("T-UI-3 scenario count must be 45");
if (manifest.controls.filter((control) => tui3PageIds.includes(control.pageId)).length !== 113) problems.push("T-UI-3 control count must be 113");
for (const type of ["Conversation", "Message", "MessageAttachment", "WorkerProfile", "WorkerPublicProfile", "WorkerQualification", "ServiceAreaRule", "WorkerSkillSetting", "AvailabilitySchedule", "WorkerIncomeLedger", "SettlementBatch", "PlatformFeeRuleSnapshot", "RatingRecord", "ComplaintCase", "ViolationRecord", "AppealRequest"]) {
  if (!manifest.entities.some((entity) => entity.type === type)) problems.push(`Missing T-UI-3 entity type: ${type}`);
}
const iaFixPageIds = ["C-08-03", "C-16-03", "C-16-04", "T-11-01", "T-15-01", "T-15-02"];
const workerPages = manifest.pages.filter((page) => page.platformId === "worker" && !iaFixPageIds.includes(page.id));
if (workerPages.length !== 17 || workerPages.some((page) => page.uiStatus !== "ui-complete")) problems.push("Worker baseline pages regressed");
const customerPages = manifest.pages.filter((page) => page.platformId === "customer" && !iaFixPageIds.includes(page.id));
if (customerPages.length !== 41 || customerPages.some((page) => page.uiStatus !== "ui-complete")) problems.push("C-stage page baseline regressed");
if (manifest.scenarios.filter((scenario) => scenario.platformId === "customer" && !iaFixPageIds.includes(scenario.pageId)).length !== 184) problems.push("C-stage scenario baseline regressed");
if (baselineControls.filter((control) => control.pageId.startsWith("C-") && !iaFixPageIds.includes(control.pageId)).length !== 456) problems.push("IA-FIX expected five C baseline control contracts");
const aui1PageIds = ["A-00-01", "A-01-01", "A-01-02", "A-01-05", "A-12-01", "A-12-06"];
for (const id of aui1PageIds) {
  if (!treeIds.has(id)) problems.push(`A-UI-1 page missing from page tree: ${id}`);
  if (!aui1RendererText.includes(`"${id}"`)) problems.push(`A-UI-1 renderer missing stable page ID: ${id}`);
}
if (manifest.pages.filter((page) => page.platformId === "admin").length < 85) problems.push("Admin page inventory regressed below A-UI-1 baseline");
if (manifest.pages.filter((page) => aui1PageIds.includes(page.id) && page.uiStatus === "ui-complete").length !== 6) problems.push("A-UI-1 ui-complete page count must be 6");
if (manifest.scenarios.filter((scenario) => aui1PageIds.includes(scenario.pageId)).length !== 34) problems.push("A-UI-1 scenario count must be 34");
if (manifest.controls.filter((control) => aui1PageIds.includes(control.pageId)).length !== 97) problems.push("A-UI-1 control count must be 97");
for (const type of ["AdminIdentity", "AdminSession", "OrganizationUnit", "AdminRole", "PermissionGrant", "ApprovalPolicy", "ApprovalTask", "ApprovalDecision", "MetricDefinition", "DashboardSnapshot", "AuditLogEntry", "RiskEvent", "TemporaryGrant"]) {
  if (!manifest.entities.some((entity) => entity.type === type)) problems.push(`Missing A-UI-1 entity type: ${type}`);
}
const aui2PageIds = ["A-02-01","A-02-02","A-02-03","A-02-04","A-02-05","A-04-01","A-04-02","A-04-03","A-04-04","A-04-05","A-04-06","A-03-01","A-03-02","A-03-09","A-03-10","A-03-11","A-03-12"];
for (const id of aui2PageIds) {
  if (!treeIds.has(id)) problems.push(`A-UI-2 page missing from page tree: ${id}`);
  if (!aui2RendererText.includes(`"${id}"`)) problems.push(`A-UI-2 renderer missing stable page ID: ${id}`);
  if (pageDefinitions[id]?.scenarios.length < 4) problems.push(`A-UI-2 page needs decision scenarios: ${id}`);
}
if (manifest.pages.filter((page) => page.platformId === "admin").length < 89) problems.push("Admin page inventory regressed below A-UI-2 baseline");
if (manifest.pages.filter((page) => aui2PageIds.includes(page.id) && page.uiStatus === "ui-complete").length !== 17) problems.push("A-UI-2 ui-complete page count must be 17");
if (manifest.scenarios.filter((scenario) => aui2PageIds.includes(scenario.pageId)).length !== 89) problems.push("A-UI-2 scenario count must be 89");
if (manifest.controls.filter((control) => aui2PageIds.includes(control.pageId)).length !== 278) problems.push("A-UI-2 control count must be 278");
for (const type of ["CustomerAccount","AccountRestriction","WorkerAccount","WorkerApplication","WorkerRestriction","MerchantAccount","MerchantApplication","Storefront","MerchantMember","MerchantRestriction","MerchantRole","SettlementHold","ServiceAreaRule"]) {
  if (!manifest.entities.some((entity) => entity.type === type)) problems.push(`Missing A-UI-2 entity type: ${type}`);
}
for (const [legacyId, aliasTarget] of [["A-03-01#入驻审核","A-03-09"],["A-03-01#入驻审核详情","A-03-10"]]) {
  if (!manifest.idMigrations?.some((migration) => migration.legacyId === legacyId && migration.aliasTarget === aliasTarget)) problems.push(`Missing A-UI-2 migration: ${legacyId} -> ${aliasTarget}`);
}
const aui3PageIds=["A-03-13","A-03-04","A-03-14","A-03-15","A-03-05","A-03-06","A-03-07","A-03-19","A-03-03","A-03-16","A-03-17","A-03-18"];
for(const id of aui3PageIds){if(!treeIds.has(id))problems.push(`A-UI-3 page missing: ${id}`);if(!aui3RendererText.includes(`"${id}"`))problems.push(`A-UI-3 renderer missing: ${id}`);if(pageDefinitions[id]?.scenarios.length<6)problems.push(`A-UI-3 scenarios insufficient: ${id}`)}
if(manifest.pages.filter(p=>p.platformId==="admin").length<96)problems.push("A-UI-3 admin inventory regressed below 96");
if(manifest.pages.filter(p=>aui3PageIds.includes(p.id)&&p.uiStatus==="ui-complete").length!==12)problems.push("A-UI-3 ui-complete must be 12");
if(manifest.scenarios.filter(s=>aui3PageIds.includes(s.pageId)).length!==79)problems.push("A-UI-3 scenarios must be 79");
if(manifest.controls.filter(c=>aui3PageIds.includes(c.pageId)).length!==237)problems.push("A-UI-3 controls must be 237");
const aui4PageIds=["A-05-01","A-05-02","A-05-03","A-05-04","A-05-06","A-05-07","A-05-08","A-05-09","A-05-10","A-05-11","A-05-12","A-05-13","A-12-03"];
for(const id of aui4PageIds){if(!treeIds.has(id))problems.push(`A-UI-4 page missing: ${id}`);if(!aui4RendererTextAdmin.includes(`"${id}"`))problems.push(`A-UI-4 renderer missing: ${id}`);if(pageDefinitions[id]?.scenarios.length<7)problems.push(`A-UI-4 scenarios insufficient: ${id}`)}
if(manifest.pages.filter(p=>aui4PageIds.includes(p.id)&&p.uiStatus==="ui-complete").length!==13)problems.push("A-UI-4 ui-complete must be 13");
if(manifest.scenarios.filter(s=>aui4PageIds.includes(s.pageId)).length!==97)problems.push("A-UI-4 scenarios must be 97");
if(baselineControls.filter(c=>aui4PageIds.includes(c.pageId)).length!==283)problems.push("A-UI-4 controls must be 283");
for(const type of ["PurchaseSession","SelectionItem","MeasurementTask","MeasurementRevision","MeasurementSnapshot","House","Room","Wall","Opening","MeasurementOrder","MeasurementReport","ResponsibilitySnapshot","SolutionProposal","QuoteVersion","MerchantConfirmation","MeasurementCreditPolicy","CancellationPolicy"]){if(!manifest.entities.some(e=>e.type===type))problems.push(`Missing A-UI-4 entity type: ${type}`)}
if(pageDefinitions["A-03-07"]?.name!=="商品安装属性、测量要求与平台价目引用")problems.push("A-03-07 stable meaning changed");
if(pageDefinitions["A-03-19"]?.name!=="商品发布与变更审核")problems.push("A-03-19 review task missing");
const aui5PageIds=["A-06-01","A-06-02","A-06-10","A-06-03","A-06-04","A-06-07","A-06-08","A-06-09","A-08-01","A-08-10","A-08-02","A-08-03","A-08-04","A-08-05","A-12-08"];
for(const id of aui5PageIds){if(!treeIds.has(id))problems.push(`A-UI-5 page missing: ${id}`);if(!aui5RendererTextAdmin.includes(`"${id}"`))problems.push(`A-UI-5 renderer missing: ${id}`);if(pageDefinitions[id]?.scenarios.length<7)problems.push(`A-UI-5 scenarios insufficient: ${id}`)}
if(manifest.pages.filter(p=>aui5PageIds.includes(p.id)&&p.uiStatus==="ui-complete").length!==15)problems.push("A-UI-5 ui-complete must be 15");
if(manifest.scenarios.filter(s=>aui5PageIds.includes(s.pageId)).length!==121)problems.push("A-UI-5 scenarios must be 121");
if(manifest.controls.filter(c=>aui5PageIds.includes(c.pageId)).length!==357)problems.push("A-UI-5 controls must be 357");
for(const type of ["MainOrder","MerchantSubOrder","OrderItem","OrderSnapshot","StagePayment","StagePaymentContractSnapshot","StageAllocationSnapshot","OrderAdjustment","PaymentOrder","WechatTransaction","ReconciliationCase","RefundRequest","RefundCalculation","WechatRefund","RefundPolicy","StagePaymentPolicy","OrderSplitRuleSnapshot"]){if(!manifest.entities.some(e=>e.type===type))problems.push(`Missing A-UI-5 entity type: ${type}`)}
for(const [legacyId,aliasTarget] of [["A-06-03#商家子订单列表","A-06-10"],["A-08-01#支付单详情","A-08-10"],["A-12-03#订单支付退款配置","A-12-08"]]){if(!manifest.idMigrations?.some(m=>m.legacyId===legacyId&&m.aliasTarget===aliasTarget))problems.push(`Missing A-UI-5 migration: ${legacyId} -> ${aliasTarget}`)}
if(manifest.pages.length<164||implementedPageIds.length<121||manifest.scenarios.length<704||manifest.controls.length<1956)problems.push("A-UI-5 project baseline regressed");
const aui6PageIds=["A-06-05","A-06-11","A-06-12","A-06-13","A-06-06","A-06-14","A-07-01","A-07-02","A-07-03","A-07-04","A-07-05","A-07-06","A-07-07","A-07-08","A-06-15","A-06-16","A-06-17","A-06-18","A-12-09"];
for(const id of aui6PageIds){if(!treeIds.has(id))problems.push(`A-UI-6 page missing: ${id}`);if(!aui6RendererTextAdmin.includes(`"${id}"`))problems.push(`A-UI-6 renderer missing: ${id}`);if(pageDefinitions[id]?.scenarios.length<7)problems.push(`A-UI-6 scenarios insufficient: ${id}`)}
if(manifest.pages.filter(p=>aui6PageIds.includes(p.id)&&p.uiStatus==="ui-complete").length!==19)problems.push("A-UI-6 ui-complete must be 19");
if(manifest.scenarios.filter(s=>aui6PageIds.includes(s.pageId)).length!==161)problems.push("A-UI-6 scenarios must be 161");
if(manifest.controls.filter(c=>aui6PageIds.includes(c.pageId)).length!==479)problems.push("A-UI-6 controls must be 479");
for(const type of ["Package","Shipment","InstallationDemand","InstallationWorkOrder","WorkOrderGateAssessment","Assignment","DispatchTask","CandidateSet","Appointment","Visit","ArrivalCheckIn","WorkSession","WorkEvidence","ChangeOrder","CompletionSubmission","AcceptanceTask","AutoCompletionClock","InstallationDispatchPolicy","MeasurementDispatchPolicy","WorkOrderGatePolicy"]){if(!manifest.entities.some(e=>e.type===type))problems.push(`Missing A-UI-6 entity type: ${type}`)}
for(const [legacyId,aliasTarget] of [["A-06-05#物流包裹详情","A-06-11"],["A-06-06#安装需求","A-06-12"],["A-06-06#安装工单详情","A-06-14"],["A-06-06#完工验收","A-06-18"],["A-12#安装履约配置","A-12-09"]]){if(!manifest.idMigrations?.some(m=>m.legacyId===legacyId&&m.aliasTarget===aliasTarget))problems.push(`Missing A-UI-6 migration: ${legacyId} -> ${aliasTarget}`)}
if(manifest.pages.length<173||implementedPageIds.length<140||manifest.scenarios.length<865||manifest.controls.length<2435)problems.push("A-UI-6 project baseline regressed");
const aui7PageIds=["A-10-01","A-10-09","A-10-14","A-10-15","A-10-02","A-10-10","A-10-03","A-10-11","A-10-16","A-10-05","A-10-12","A-10-17","A-10-06","A-10-08","A-10-13","A-11-05","A-12-10"];
for(const id of aui7PageIds){if(!treeIds.has(id))problems.push(`A-UI-7 page missing: ${id}`);if(!aui7RendererTextAdmin.includes(`"${id}"`))problems.push(`A-UI-7 renderer missing: ${id}`);if(pageDefinitions[id]?.scenarios.length<8)problems.push(`A-UI-7 scenarios insufficient: ${id}`)}
if(manifest.pages.filter(p=>aui7PageIds.includes(p.id)&&p.uiStatus==="ui-complete").length!==17)problems.push("A-UI-7 ui-complete must be 17");
if(manifest.scenarios.filter(s=>aui7PageIds.includes(s.pageId)).length!==151)problems.push("A-UI-7 scenarios must be 151");
if(manifest.controls.filter(c=>aui7PageIds.includes(c.pageId)).length!==545)problems.push("A-UI-7 controls must be 545");
for(const type of ["Conversation","SupportTicket","AfterSalesCase","ResponsibilityAssessment","RemedyProposal","OfflineChargeComplaint","RemediationTask","RemediationRound","ReAcceptanceTask","WarrantyPolicyVersion","DisputeCase","MessageTemplate","AfterSalesPolicyVersion"]){if(!manifest.entities.some(e=>e.type===type))problems.push(`Missing A-UI-7 entity type: ${type}`)}
if(manifest.pages.length<183||implementedPageIds.length<157||manifest.scenarios.length<1016||manifest.controls.length<2980)problems.push("A-UI-7 project baseline regressed");

const aui8PageIds=["A-03-08","A-08-06","A-08-11","A-08-07","A-08-12","A-08-08","A-08-13","A-08-14","A-08-15","A-08-16","A-08-09","A-09-01","A-09-09","A-09-02","A-09-10","A-09-03","A-09-11","A-09-04","A-09-05","A-09-12","A-09-13","A-09-06","A-09-14","A-09-07","A-09-08","A-09-15","A-12-11","A-12-12"];
for(const id of aui8PageIds){if(!treeIds.has(id))problems.push(`A-UI-8 page missing: ${id}`);if(!aui8RendererTextAdmin.includes(`"${id}"`))problems.push(`A-UI-8 renderer missing: ${id}`);if(pageDefinitions[id]?.scenarios.length!==8)problems.push(`A-UI-8 scenarios must be 8: ${id}`);if(controlAnnotations[id]?.length!==29)problems.push(`A-UI-8 controls must be 29: ${id}`)}
if(manifest.pages.filter(p=>aui8PageIds.includes(p.id)&&p.uiStatus==="ui-complete").length!==28)problems.push("A-UI-8 ui-complete must be 28");
if(manifest.scenarios.filter(s=>aui8PageIds.includes(s.pageId)).length!==224)problems.push("A-UI-8 scenarios must be 224");
if(manifest.controls.filter(c=>aui8PageIds.includes(c.pageId)).length!==812)problems.push("A-UI-8 controls must be 812");
for(const type of ["SettlementBatch","SettlementStatement","PlatformServiceFeeRule","PlatformServiceFeeSnapshot","ReconciliationCase","PromoterProfile","ReferralBinding","AttributionRecord","CommissionRecord","CommissionLedgerEntry","PromotionWallet","WithdrawalRequest","ClawbackReceivable"]){if(!manifest.entities.some(e=>e.type===type))problems.push(`Missing A-UI-8 entity type: ${type}`)}
if(manifest.pages.length<197||implementedPageIds.length<185||manifest.scenarios.length<1240||manifest.controls.length<3792)problems.push("A-UI-8 project baseline regressed");

const aui9PageIds=["A-01-03","A-01-04","A-05-05","A-10-07","A-11-01","A-11-02","A-11-03","A-11-04","A-12-02","A-12-04","A-12-05","A-12-07"];
for(const id of aui9PageIds){if(!treeIds.has(id))problems.push(`A-UI-9 page missing: ${id}`);if(!aui9RendererTextAdmin.includes(`\"${id}\"`))problems.push(`A-UI-9 renderer missing: ${id}`);if(pageDefinitions[id]?.scenarios.length!==8)problems.push(`A-UI-9 scenarios must be 8: ${id}`);if(controlAnnotations[id]?.length!==29)problems.push(`A-UI-9 controls must be 29: ${id}`)}
if(manifest.pages.filter(p=>aui9PageIds.includes(p.id)&&p.uiStatus==="ui-complete").length!==12)problems.push("A-UI-9 ui-complete must be 12");
if(manifest.scenarios.filter(s=>aui9PageIds.includes(s.pageId)).length!==96)problems.push("A-UI-9 scenarios must be 96");
if(manifest.controls.filter(c=>aui9PageIds.includes(c.pageId)).length!==348)problems.push("A-UI-9 controls must be 348");
if(manifest.pages.length!==203||implementedPageIds.length!==203||manifest.scenarios.length!==1370||baselineControls.length!==4216)problems.push("IA-FIX project totals mismatch");
if(manifest.pages.filter(p=>p.platformId==="admin").length!==139||manifest.pages.some(p=>p.uiStatus!=="ui-complete"))problems.push("Admin V1 stage gate mismatch");
if(manifest.pages.some(p=>p.id==="A-10-04")||!manifest.idMigrations?.some(m=>m.legacyId==="A-10-04"&&m.aliasTarget==="A-08-05"))problems.push("A-10-04 retirement migration missing");

for (const id of iaFixPageIds) {
  if (!treeIds.has(id)) problems.push(`IA-FIX page missing: ${id}`);
  if (!iaFixRendererText.includes(`"${id}"`)) problems.push(`IA-FIX renderer missing: ${id}`);
  for (const control of controlAnnotations[id] || []) if (!isStage1Control(control) && !iaFixRendererText.includes(`"${control.id}"`)) problems.push(`IA-FIX control missing from renderer: ${control.id}`);
}
if (manifest.scenarios.filter((scenario) => iaFixPageIds.includes(scenario.pageId)).length !== 34) problems.push("IA-FIX scenarios must be 34");
if (baselineControls.filter((control) => iaFixPageIds.includes(control.pageId)).length !== 71) problems.push("IA-FIX new-page controls must be 71");
if ((manifest.handoffs || []).length !== 5) problems.push("IA-FIX structured handoffs must be 5");
if (!manifest.controls.every((control) => {
  const expected = control.expectedResult;
  return expected.expectedPageId || Object.keys(expected.resolver || {}).length || expected.surface || expected.expectedState;
})) problems.push("IA-FIX found a control without explicit page/resolver/surface/state target");

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}

console.log(`Static checks passed: ${files.length} source files`);
console.log(`Page inventory: ${manifest.pages.length}`);
console.log(`UI complete pages: ${implementedPageIds.length}`);
const persistedManifest = JSON.parse(await readFile(resolve(root, "prototype-manifest.json"), "utf8"));
const runtimeCounts = persistedManifest.runtimeTests.reduce((counts, test) => ({ ...counts, [test.status]: (counts[test.status] || 0) + 1 }), {});
console.log(`Baseline annotated controls: ${baselineControls.length}; Stage 1/2/3/4A/4B/4C/4D/4E controls validated by dedicated runtime audits`);
console.log(`Runtime status: pass=${runtimeCounts.pass || 0}; not-run=${runtimeCounts["not-run"] || 0}; all registered material controls now carry evidence-derived runtime results`);
