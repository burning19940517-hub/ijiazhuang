const S=(id,name,decision)=>({id,name,decision});
const commonScenarios=[
  S("empty","当前范围暂无对象","清除筛选、切换城市或查看归档记录恢复"),
  S("permission-denied","当前角色权限不足","保留脱敏摘要并转交具备数据范围的角色"),
  S("concurrent","对象版本已被其他管理员更新","刷新版本对照并保留未提交草稿"),
  S("system-failed","依赖数据源暂时失败","保留筛选和当前对象后按 traceId 重试")
];
const P=(id,name,module,objective,role,entry,exits,objects,regions,rules,scenarios)=>({
  id,name,module,priority:"P0",objective,entry,exits,role,objects,regions,rules,
  responsive:"后台独立桌面内核；1280 保留当前对象、状态、下一步、SLA 与主操作，1440 为主审画布，1600/1920 展开对照、证据、预览和审计侧栏；宽表、装修画布与配置矩阵只在业务区内部滚动。",
  privacy:"手机号、地址、联系方式、设备、定位、支付与身份资料默认脱敏；原值查看、复制、导出或配置变更需最小权限、业务目的和审计。",
  audit:"页面装修、候选替换、赔付追偿、审批策略、协议、风控规则、城市范围和集成配置均记录操作者、对象、前后值、原因、版本、审批链、幂等键、traceId 与时间。",
  recovery:"失败保留筛选、对象、排序、装修草稿、规则草稿、对照与审批意见；未知结果先重查，按幂等键安全重试，不覆盖已发布版本或既有真源。",
  scenarios:[...scenarios,...commonScenarios]
});

export const aui9PageDefinitions={
  "A-01-03":P("A-01-03","异常预警","运营工作台","聚合可行动的交易、履约、售后、资金、内容与系统异常，按影响、SLA、责任人和业务真源完成分派与恢复。","运营主管、风控、客服、调度、财务；按组织、城市和业务域分权","经营总览、全局搜索、各业务异常入口",["A-01-04 跨端履约监控","A-01-02 待办中心","各业务真源详情"],["OperationalAlert","AlertRuleSnapshot","BusinessObjectReference","SlaClock","OwnerAssignment"],["异常指标与口径","风险/SLA筛选","异常对象表","影响用户与金额","真源引用","分派与协同","恢复路径","审计时间线"],["异常预警必须可下钻到唯一业务真源，不能成为装饰性大屏。","相同对象与规则命中可归并，但不得吞掉原事件与 traceId。","支付未知、自动确认阻断、线下收费等高风险异常优先升级。"],[S("normal","多业务异常待处理","按影响与SLA分派并下钻真源"),S("risk-spike","线下收费与退款异常激增","提升优先级并通知风控/财务"),S("source-delay","履约数据延迟","标注口径时间并暂停错误结论"),S("duplicate-merged","同对象重复告警已归并","保留每个原事件和解除条件")]),
  "A-01-04":P("A-01-04","跨端履约监控","运营工作台","从主单、商家子单、物流、安装需求、平台派单、工单、验收和售后观察全链路定位阻断与等待方。","履约运营、调度、客服、城市负责人；财务金额按权限脱敏","经营总览、异常预警、订单详情",["A-06-02 主订单详情","A-07-08 履约异常","A-10-10 售后详情"],["FulfillmentMonitorSnapshot","MainOrder","MerchantSubOrder","Shipment","InstallationDemand","InstallationWorkOrder","AcceptanceReference"],["链路指标","城市/商品类型筛选","主子单泳道","物流与安装依赖","派单与预约","验收保护期","等待方与SLA","异常下钻"],["多商家子单状态必须隔离，主单只聚合。","InstallationDemand 不等于 InstallationWorkOrder，创建和可派单依规则闸门。","完工不等于订单完成；验收后30天保护期内售后/争议阻断自动确认。"],[S("normal","跨端履约链路正常","按等待方跟进临近SLA节点"),S("partial-suborder","多商家部分子单物流延迟","只标记受影响子单与订单项"),S("dispatch-delay","安装需求已就绪但派单超时","进入平台派单真源处理"),S("protection-blocked","保护期内出现售后争议","阻断自动确认并引用售后案件")]),
  "A-05-05":P("A-05-05","替代商家/商品推荐","预订单中心","在商家拒绝、超时或不可供货时，对照替代商家/商品的价格、交期、尺寸、BOM、服务城市与责任，形成需用户重新确认的候选。","预订单运营、商品运营、商家运营；价格与资金信息分权","A-05-04 商家确认队列、A-05-13 商家确认详情",["A-05-11 方案编辑","A-05-03 报价工作区","C端重新确认合同"],["SubstitutionCase","ReplacementCandidate","QuoteVersion","SolutionProposal","MeasurementSnapshot","MerchantConfirmation"],["原方案上下文","拒绝/超时原因","候选商家商品","尺寸与BOM适配","价格交期对照","服务责任差异","用户重新确认","审计与消息预览"],["不得自动替换商品、商家、方案、报价或正式订单。","替代候选必须绑定原 SelectionItem 与 MeasurementSnapshot，同SKU再购仍按 selectionItemId 隔离。","已付资金如何处理未定时只引用订单规则并标待确认，不能伪造退款结论。"],[S("merchant-rejected","原商家拒绝履约","比较候选并准备用户重新确认"),S("confirmation-timeout","商家确认超时","保留原报价快照并启动替代评估"),S("sku-unavailable","原SKU不可供货","寻找尺寸/BOM兼容替代而非自动换货"),S("no-candidate","当前城市无合格替代","转人工协商并保留原上下文")]),
  "A-10-07":P("A-10-07","赔付与责任方追偿","客服与售后","在售后责任判定后统筹用户补偿、责任方追偿、退款/结算/佣金冻结引用和已提现不足候选，保持资金与案件真源唯一。","售后主管、财务、风控、法务协同；发起与审批分离","A-10-10 售后详情、A-10-11 处理方案、A-08-08 结算调整",["A-08-05 退款详情","A-08-08 结算调整","A-09-07 推广追偿不足"],["CompensationCase","RecoveryClaim","ResponsibilityAssessment","RefundReference","SettlementHoldReference","ClawbackReference"],["案件与责任快照","用户补偿方案","责任方追偿对象","退款真源引用","结算/佣金冻结","已履约与金额拆解","审批与无自审","追偿时间线"],["退款结果引用 A-UI-5，不在本页创建第二套退款真源。","用户补偿、商家/师傅追偿、推广佣金追偿必须分对象和责任依据。","已提现后余额不足只形成追偿候选与人工方案，最终政策待业务确认。"],[S("compensation-draft","用户补偿草案待审","核对责任、金额与退款引用"),S("multi-party","平台/商家/师傅多方责任","按证据形成比例候选并人工复核"),S("paid-out-shortfall","责任款已结算且余额不足","形成应收候选并引用财务策略"),S("refund-reference-blocked","退款结果未知","先重查A-08-05，阻断重复资金动作")]),
  "A-11-01":P("A-11-01","首页装修","运营内容","配置C端首页导航、广告位、整装/局改/散件入口、案例与商品推荐槽位，完成城市预览、版本发布与回滚。","内容运营、商品运营、城市运营；发布需复核","运营内容导航、活动需求、C端首页反馈",["A-11-02 广告专题","A-11-03 热词排序","C-01 前台预览"],["HomeLayoutVersion","NavigationSlot","ContentSlot","ProductReference","CaseReference","CityScope"],["页面版本与城市","导航槽位树","首屏布局画布","广告位引用","三类商品入口","案例/商品卡引用","前台响应式预览","发布回滚审计"],["C端首页必须包含导航、广告位和产品库，首屏可见真实产品内容。","案例与商品真源只引用 A-UI-3，不复制内容资产。","装修草稿与已发布版本分离，发布失败不得覆盖线上版本。"],[S("normal","成都首页草稿完整","预览四档并提交发布复核"),S("missing-first-screen","首屏缺少真实商品内容","阻断发布并补充商品/案例槽位"),S("offline-reference","引用商品或案例已下架","标记槽位并选择合规替代"),S("version-conflict","草稿基于旧版布局","对照差异后合并或放弃")]),
  "A-11-02":P("A-11-02","广告、专题与频道","运营内容","管理首页广告、专题页入口与频道卡的排期、城市、人群、素材授权、落地真源、频控和发布记录。","内容运营、品牌审核、城市运营；商业内容发布分权","首页装修、营销活动排期",["A-11-01 首页装修","A-03-18 素材库","C端落地页预览"],["CampaignSlot","TopicChannel","MediaAssetReference","ScheduleWindow","AudienceScope","PublicationRecord"],["广告排期指标","槽位与频道筛选","素材与落地校验","城市/人群范围","开始结束时间","版权与合规","多端预览","发布记录"],["广告和专题必须有真实落地页引用，不能使用空灰占位。","素材版权与授权引用 A-UI-3，过期素材自动阻断新发布。","发送/发布均为本阶段原型合同，不声称已触达用户。"],[S("normal","广告专题排期正常","核对素材、落地和城市后提交"),S("copyright-expired","主视觉授权已过期","阻断发布并进入素材替换"),S("schedule-conflict","同槽位排期重叠","对照优先级和频控后调整"),S("landing-offline","关联商品或专题不可用","停止新曝光并保留历史记录")]),
  "A-11-03":P("A-11-03","热词与推荐排序","运营内容","按城市、商品类型与频道配置搜索热词、案例/商品推荐排序、人工置顶、时效和可解释影响。","搜索运营、内容运营、商品运营；人工干预留痕","首页装修、搜索数据下钻",["A-11-01 首页装修","A-03-04 商品列表","A-03-03 案例列表"],["SearchTermRule","RecommendationSlot","RankingOverride","ProductReference","CaseReference","CityScope"],["搜索与点击口径","热词榜单","推荐位排序","整装/局改/散件分组","城市与频道","人工干预原因","前台预览","版本审计"],["推荐排序必须区分整装、局改、散件并保持商品可售校验。","人工置顶需理由、期限和审计，不修改内容真源。","无行动价值的虚荣指标不得替代搜索恢复与曝光判断。"],[S("normal","热词和推荐位正常","按城市与类型发布排序版本"),S("sensitive-term","热词命中敏感或误导风险","暂停展示并提交内容复核"),S("ranking-offline","置顶商品已下架","自动失效槽位并选择候选"),S("data-delay","搜索数据延迟","显示口径时间并暂停趋势结论")]),
  "A-11-04":P("A-11-04","城市差异化运营","运营内容","按城市编排首页槽位、可售商品、案例、服务说明、活动与预约提示，并对照全局默认和本地覆盖。","城市运营、内容运营、商品运营；仅可管理授权城市","首页装修、城市开通、服务范围配置",["A-11-01 首页装修","A-12-07 城市服务范围","C-01 城市前台预览"],["CityContentOverride","HomeLayoutVersion","ServiceScopeReference","ProductReference","CaseReference","CampaignSlot"],["城市开通状态","全局/本地对照","首页槽位覆盖","商品案例可用性","服务说明","预约与活动","发布影响预览","回滚审计"],["城市内容覆盖不得突破 A-12-07 服务范围真源。","未开通城市可浏览内容，但不得伪造量房、安装或派单可用。","本地覆盖失效时回落到合规全局默认，并保留版本记录。"],[S("chengdu-active","成都本地配置完整","发布本地版本并保留全局回落"),S("service-closed","目标区域服务未开通","只允许内容浏览提示"),S("scope-mismatch","槽位商品超出城市可售范围","阻断发布并校验服务真源"),S("fallback-active","本地版本失效已回落全局","核对差异并修复本地配置")]),
  "A-12-02":P("A-12-02","审批矩阵","风控与系统","版本化配置退款、改价、结算、关系修改、内容发布等事项的角色、金额/风险阈值、双人复核和禁止自审。","超级管理员、风控、审计；策略发布需独立复核","角色权限矩阵、审批中心、规则变更",["A-01-02 待办中心","A-01-05 审批详情","A-12-06 审计日志"],["ApprovalPolicy","ApprovalRoute","ThresholdRule","AdminRole","TemporaryGrant","ApprovalPolicyVersion"],["策略版本与范围","业务类型矩阵","金额/风险阈值","发起与审批角色","双人复核","禁止自审校验","影响试算","发布回滚"],["关键退款、改价、结算、提现、推广关系等操作至少双人复核。","发起人不得审批本人事项，最后一个超级管理员受保护。","阈值均为可配置演示值，发布仅影响新审批实例，历史任务保留快照。"],[S("normal","审批策略草稿完整","影响试算后提交独立复核"),S("self-approval","策略允许发起人自审","强制阻断并提示职责分离"),S("role-gap","高风险事项无可用终审角色","阻断发布并补充分工"),S("threshold-overlap","金额/风险阈值路由重叠","对照优先级并消除歧义")]),
  "A-12-04":P("A-12-04","协议与版本","风控与系统","管理用户、师傅、商家与平台协议、隐私政策、责任说明的草稿、审核、生效、前台确认和历史快照。","法务、合规、产品运营、审计；发布分权","系统配置、业务规则变更、合规要求",["C/T端授权说明","商家/师傅入驻","A-12-06 审计日志"],["AgreementDocument","AgreementVersion","ConsentRequirement","ActorScope","PublicationRecord","AcceptanceSnapshot"],["协议类型与状态","角色/城市范围","版本差异对照","责任与隐私条款","生效/过渡期","前台确认要求","引用对象统计","发布回滚审计"],["历史订单、入驻和授权记录引用当时协议快照，不随新版改写。","联系方式允许发送、定位按需申请、责任边界等文案必须与三端一致。","协议发布失败不替换现行版本；重大变更是否需重新确认以配置版本展示。"],[S("normal","协议新版本待复核","对照差异和影响后发布"),S("missing-consent","重大变更缺少重新确认策略","阻断生效并补充过渡方案"),S("scope-conflict","角色或城市适用范围冲突","修正范围后重新试算"),S("expired-reference","页面仍引用已废止版本","保留历史快照并修复新入口")]),
  "A-12-05":P("A-12-05","风控规则与命中记录","风控与系统","配置账号、支付退款、线下收费、刷佣、敏感访问等风险规则，并在命中队列中完成证据复核、处置引用与恢复。","风控、审计、业务复核；规则配置与案件终审分离","风险事件、业务异常、配置变更",["A-12-06 风险日志","A-01-03 异常预警","各业务风险对象"],["RiskRule","RiskRuleVersion","RiskHit","RiskEvidence","BusinessObjectReference","RiskDisposition"],["规则版本与口径","风险类型筛选","命中记录表","证据与关联对象","分值/阈值","人工复核结论","冻结/解除引用","审计与回溯"],["风险命中只作候选，不宣称真实反欺诈或自动定罪。","线下额外收费、支付未知、频繁改价、刷佣与敏感导出分别引用业务真源。","冻结与限制必须明确对象范围、解除条件、申诉和审批。"],[S("normal","规则与命中队列正常","按证据完成人工复核"),S("offline-charge","师傅线下收费高风险命中","关联聊天/工单/投诉并升级"),S("false-positive","命中被复核为误报","解除明确范围并记录理由"),S("rule-spike","新规则命中量异常激增","暂停自动影响并回看版本")]),
  "A-12-07":P("A-12-07","城市、服务范围与地图隐私","风控与系统","版本化配置城市、行政区、服务半径、预约时段、业务字典和微信/地图/消息集成模拟状态，统一前后台隐私边界。","系统管理员、城市运营、隐私合规、集成运维；分域授权","城市开通、地图/派单、量房与安装配置",["A-11-04 城市运营","A-07 派单中心","C/T端服务范围说明"],["CityServiceScope","AdministrativeRegion","ServiceRadiusRule","AppointmentSlotRule","BusinessDictionary","IntegrationHealthSnapshot","PrivacyDisplayPolicy"],["城市/区域树","服务半径规则","量房安装时段","业务字典","地图隐私策略","微信/地图/消息健康","前后台字段对照","版本发布审计"],["前台找工帮只展示1公里内师傅数量、名称、评分与模糊距离，不公开手机号、微信或精确轨迹。","平台量房、安装、商品可售和派单范围引用同一城市服务范围版本。","微信、地图、消息仅展示模拟配置与健康，不宣称真实连接或送达。"],[S("normal","成都服务范围和集成模拟正常","影响试算后发布配置版本"),S("radius-conflict","商品/派单服务半径冲突","阻断发布并对照同一真源"),S("privacy-unsafe","前台字段策略暴露精确位置或联系方式","强制阻断并恢复脱敏模板"),S("integration-degraded","地图或消息模拟健康异常","标记降级路径与恢复责任人")])
};

const shell=["后台业务导航","全局对象搜索","组织与城市数据范围","运营待办消息","管理员账号菜单"];
const standard=["保存当前视图","筛选对象与状态","查看对象详情","查看版本/真源对照","预览影响范围","打开证据抽屉","分配负责人","提交复核","驳回或退回补充","恢复失败草稿","查看敏感字段","导出当前范围","通知对象预览","审计时间线","分页或内部滚动","刷新当前对象"];
const labelsFor=(def)=>[...def.regions.map(x=>`查看${x}`),...standard].slice(0,24);
const control=(pageId,index,label)=>({
  id:`${pageId}-CTL-${String(index+1).padStart(2,"0")}`,pageId,label,controlType:"material-control",
  purpose:`用于${label}，帮助授权角色在${aui9PageDefinitions[pageId].name}中完成业务判断、版本治理、恢复或审计。`,
  userAction:`用户选择“${label}”。`,
  expectedResult:"未来打开对应耐久路由、抽屉、弹窗或产生可见的对象/状态/版本/审批变更；本阶段只绘制目标界面与合同。",
  validation:"校验对象版本、唯一真源引用、角色和城市数据范围、敏感字段目的、状态守卫、审批分工、发起人不得自审、并发锁与幂等键。",
  dataObject:aui9PageDefinitions[pageId].objects.join(" / "),
  futureInterface:`POST /admin/closure-content-system/${pageId.toLowerCase()}/actions`,
  sideEffects:"未来可能写入运营分派、替代候选、赔付追偿草案、首页槽位、内容排期、配置版本、审批任务、通知与审计；既有商品、订单、退款、履约、售后和财务对象只引用真源，本阶段不执行。",
  recovery:"失败保留筛选、对象、对照、装修/规则草稿和审批意见；未知结果先重查，按幂等键安全重试，不覆盖已发布版本。",
  permission:"按运营、商品、预订单、售后、财务、法务、风控、城市、系统和审计岗位及组织/城市/业务范围校验；发布、终审、敏感原值和导出独立授权。",
  notification:"未来按对象状态通知用户、商家、师傅、运营、客服、财务、法务、风控或审批人；本阶段不发送。",
  audit:"未来记录操作者、对象、前后值、理由、规则/内容版本、审批链、敏感访问、幂等键、traceId和时间。",
  privacy:"手机号、地址、定位、支付、身份和设备信息默认脱敏；查看、复制、修改、导出均需最小权限、明确目的与审计。",
  crossRoleImpact:"未来只同步当前对象和授权范围；不自动改订单/报价，不重复创建退款/支付/履约/售后/财务真源，不向前台泄露联系方式或精确位置。",
  currentStatus:"interaction-pending"
});
export const aui9ControlAnnotations=Object.fromEntries(Object.entries(aui9PageDefinitions).map(([id,def])=>[id,[...shell,...labelsFor(def)].map((x,i)=>control(id,i,x))]));
export const aui9ScenarioSeeds=Object.fromEntries(Object.entries(aui9PageDefinitions).map(([id,def])=>[id,Object.fromEntries(def.scenarios.map(s=>[s.id,{scenario:s.name,decision:s.decision,reviewOnly:true}]))]));
export const aui9Entities=["OperationalAlert","AlertRuleSnapshot","FulfillmentMonitorSnapshot","SubstitutionCase","ReplacementCandidate","CompensationCase","RecoveryClaim","HomeLayoutVersion","NavigationSlot","ContentSlot","CampaignSlot","TopicChannel","SearchTermRule","RecommendationSlot","RankingOverride","CityContentOverride","ApprovalPolicy","ApprovalRoute","ApprovalPolicyVersion","AgreementDocument","AgreementVersion","ConsentRequirement","RiskRule","RiskRuleVersion","RiskHit","RiskDisposition","CityServiceScope","ServiceRadiusRule","AppointmentSlotRule","BusinessDictionary","IntegrationHealthSnapshot","PrivacyDisplayPolicy"].map(type=>({type,stage:"A-UI-9",description:`${type} 后台收口、内容运营与系统配置评审对象；正式读写接口待后续交互串联。`}));
export const aui9IdMigrations=[
  {legacyId:"A-10-04",aliasTarget:"A-08-05",type:"retired-duplicate",note:"待发货后退款不再作为独立客服页面；退款审核、执行、失败恢复与渠道结果唯一真源为A-08-05，售后页仅保留引用。"}
];
export const aui9DeferredScopes=[
  {id:"DEFER-A-CONTENT-FEED",name:"知识视频/图文信息流内容运营",status:"deferred",reason:"用户明确属于后续增加，不影响V1首页导航、广告位与产品库交易发现闭环。",entryCriteria:"确认知识内容作者体系、发布审核、推荐分发、互动安全、版权和商业目标后再建立稳定页面树。",countedInV1:false}
];
