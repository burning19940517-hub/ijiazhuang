const pendingSideEffects = ["product-interaction-deferred", "no-backend-write", "no-real-auth-or-permission"];

function controls(pageId, rows) {
  return rows.map(([id, label, purpose, userAction, expectedResult, validation, dataObject, futureInterface, recovery]) => ({
    id, pageId, label, type: "material-control", purpose, userAction, expectedResult, validation, dataObject,
    futureInterface, sideEffects: pendingSideEffects, recovery, currentStatus: "interaction-pending"
  }));
}

export const ui6b3PageDefinitions = {
  "C-LOGIN-01": {
    id: "C-LOGIN-01", name: "启动、登录与微信授权", prdMapping: "PRD 启动/登录/授权", module: "启动与授权", role: "游客、待登录用户、账号异常用户", priority: "P0",
    objective: "在不一次性索取全部权限的前提下完成微信或手机号身份建立，并保留游客浏览路径。",
    entry: "小程序启动；收藏、下单、聊天、测量任务或推广等受保护动作触发", exits: ["C-01 游客浏览", "返回触发登录的业务页", "平台客服（账号受限）"],
    objects: ["AuthSession", "UserIdentity", "ConsentRecord", "PermissionGrant"],
    regions: ["品牌启动", "游客权益", "登录方式", "协议同意", "按需授权说明", "异常恢复"],
    rules: ["游客可浏览首页、案例和商品。", "头像昵称、手机号、定位、相机/相册按使用时机申请，不在首屏强索取。", "微信和手机号绑定需防止错误合并账户。", "登录失败保留来源任务与草稿。", "正式登录、授权和客服副作用均待串联。"],
    responsive: "375/390/430 使用单列品牌登录页；780 展开为品牌叙事与登录卡双栏；不得出现一级 TabBar。",
    scenarios: [
      { id: "first-login", name: "首次登录", decision: "同意协议后选择微信或手机号登录" },
      { id: "wechat-denied", name: "微信授权拒绝", decision: "以游客浏览或重新授权" },
      { id: "phone-conflict", name: "手机号已绑定其他账户", decision: "核对身份并选择平台协助，不直接合并" },
      { id: "login-failed", name: "登录失败/网络异常", decision: "保留来源任务并重试" },
      { id: "account-limited", name: "账号受限", decision: "查看原因并联系客服处理" }
    ]
  },
  "C-21-01": {
    id: "C-21-01", name: "个人资料编辑", prdMapping: "旧 C-21 个人资料职责", module: "我的与交易", role: "已登录用户", priority: "P0",
    objective: "维护头像、昵称、签名和必要身份资料，明确审核、校验与草稿恢复。",
    entry: "C-15 我的 → 头像/个人资料；C-21-04 账户信息", exits: ["返回 C-15", "C-21-04 账户与安全", "实名认证流程（后续）"],
    objects: ["UserProfile", "UserIdentity", "Draft", "ConsentRecord"],
    regions: ["资料完整度", "头像与昵称", "签名", "可选信息", "手机号与实名状态", "保存与失败恢复"],
    rules: ["头像和昵称可能进入内容审核，失败时保留原资料和草稿。", "性别、签名等非必要信息不强制。", "手机号仅脱敏展示，修改需进入安全验证。", "保存使用幂等键，未知结果先查询。"],
    responsive: "手机单列表单；780 将资料预览与编辑表单双栏，长签名不产生横向溢出。",
    scenarios: [
      { id: "complete", name: "资料完整", decision: "核对并保存本次修改" },
      { id: "incomplete", name: "资料未完善", decision: "补充头像或昵称，非必要项可跳过" },
      { id: "avatar-failed", name: "头像上传失败", decision: "保留原头像并重试或重新选择" },
      { id: "content-invalid", name: "昵称/签名不通过", decision: "按具体提示修改违规或超长内容" },
      { id: "save-failed", name: "保存失败保留草稿", decision: "重试保存且不丢失当前输入" }
    ]
  },
  "C-21-02": {
    id: "C-21-02", name: "收货与服务地址管理", prdMapping: "旧 C-21 地址职责", module: "我的与交易", role: "已登录用户", priority: "P0",
    objective: "统一管理配送、量房、安装和找工使用的地址，同时保护历史业务地址快照。",
    entry: "C-15 我的 → 地址/户型；下单、量房、安装或找工选择地址", exits: ["返回 C-15", "同页新增/编辑抽屉", "返回来源业务并选择地址"],
    objects: ["Address", "AddressSnapshot", "CityServiceScope", "Draft"],
    regions: ["地址列表", "默认与标签", "联系人与脱敏电话", "服务范围", "新增/编辑抽屉", "历史快照说明"],
    rules: ["地址可同时用于配送、量房、安装和找工，但各业务创建 AddressSnapshot。", "修改地址不得静默改写历史订单、量房或服务单。", "服务范围在保存和业务调用时分别校验。", "删除默认地址前必须重新指定或明确无默认地址。"],
    responsive: "手机地址卡纵向排列并使用同页抽屉；780 使用列表与编辑面板双栏。",
    scenarios: [
      { id: "multiple", name: "多地址", decision: "选择默认地址或管理标签" },
      { id: "empty", name: "首次空态", decision: "新增第一个收货/服务地址" },
      { id: "out-of-scope", name: "地址不在服务区", decision: "更换服务地址或咨询开通范围" },
      { id: "incomplete", name: "地址信息不完整", decision: "补充行政区、小区和门牌" },
      { id: "default-confirm", name: "默认地址修改确认", decision: "确认新默认地址并理解历史快照不变" }
    ]
  },
  "C-21-03": {
    id: "C-21-03", name: "房屋/户型档案管理", prdMapping: "旧 C-21 房屋与户型职责", module: "我的与交易", role: "已登录用户、房屋资产所有者", priority: "P0",
    objective: "管理房屋资产与测量历史，但不把房屋档案误作全局测量任务或锁死新商品。",
    entry: "C-15 我的 → 地址/户型；测量任务、订单或找工关联房屋", exits: ["同页新增/编辑房屋", "C-07/C-08 新建独立测量任务", "关联订单详情", "返回 C-15"],
    objects: ["HouseProfile", "RoomProfileSummary", "MeasurementTaskReference", "MeasurementSnapshot", "SelectionItem"],
    regions: ["房屋切换", "资产摘要", "地址与楼宇信息", "房间列表", "测量历史", "关联订单", "归档与历史保留"],
    rules: ["HouseProfile 只是用户资产容器，不等于 MeasurementTask。", "每个 SelectionItem 独立创建 MeasurementTask；同 SKU 二次购买也可新建任务。", "整装、局改和散件任务作为不同记录关联。", "房屋归档不删除历史订单和测量快照。", "地址变化需确认对未完成任务的影响。"],
    responsive: "手机以房屋卡和时间线纵向呈现；780 使用资产概览、房间/历史双栏。",
    scenarios: [
      { id: "multiple-houses", name: "多个房屋", decision: "切换当前房屋并查看独立资产" },
      { id: "new-empty", name: "新建空档案", decision: "填写最小必要房屋信息" },
      { id: "history", name: "存在历史测量快照", decision: "查看整装、局改、散件记录或为新商品新建任务" },
      { id: "address-change", name: "地址变化需确认", decision: "评估未完成任务后更新关联地址" },
      { id: "archived", name: "房屋已归档", decision: "只读查看历史订单或恢复档案" }
    ]
  },
  "C-21-04": {
    id: "C-21-04", name: "账户、安全与通用设置", prdMapping: "旧 C-21 账户设置职责", module: "我的与交易", role: "已登录用户、账号受限用户", priority: "P0",
    objective: "集中管理登录方式、隐私授权、通知和账户生命周期，并在注销前检查业务阻断。",
    entry: "C-15 我的 → 设置；C-21-01 个人资料", exits: ["C-21-01 个人资料", "授权管理组件", "客服/账号申诉", "退出登录或注销结果（后续）"],
    objects: ["AuthSession", "UserIdentity", "PermissionGrant", "ConsentRecord", "SecurityEvent", "NotificationPreference", "AccountClosureRequest"],
    regions: ["登录方式", "设备与安全记录", "隐私权限", "通知偏好", "存储说明", "协议与关于", "退出与注销"],
    rules: ["关闭权限时说明具体功能影响并提供恢复入口，不收集无关权限。", "注销前检查未完成订单、售后、待提现佣金和待追偿款。", "注销是 AccountClosureRequest 审核流程，不是一步立即删除。", "高风险安全事件需强验证或客服处理。", "退出登录不等于注销。"],
    responsive: "手机设置分组纵向排列；780 使用安全摘要与设置分组双栏；确认浮层必须位于手机容器内。",
    scenarios: [
      { id: "normal", name: "正常账户", decision: "管理登录方式、通知或隐私授权" },
      { id: "security-risk", name: "存在安全风险", decision: "核对异常设备并加强验证" },
      { id: "permissions-off", name: "部分权限关闭", decision: "理解功能影响并按需恢复" },
      { id: "closure-blocked", name: "注销存在业务阻断", decision: "先处理订单、售后和资金后再申请" },
      { id: "account-limited", name: "账号受限", decision: "查看受限范围并发起平台复核" }
    ]
  }
};

export const ui6b3ControlAnnotations = {
  "C-LOGIN-01": controls("C-LOGIN-01", [
    ["C-LOGIN-01-CTL-01","游客浏览","不登录继续浏览首页、案例和商品。","点击游客浏览。","后续进入 C-01，不创建 AuthSession。","来源业务若必须登录则只允许公共浏览。","AuthSession","客户端路由","返回登录页仍保留来源任务。"],
    ["C-LOGIN-01-CTL-02","微信一键登录","使用微信身份建立或恢复平台会话。","点击微信登录。","后续请求头像昵称授权并创建 AuthSession。","已同意协议；微信授权有效；幂等防重复。","UserIdentity","POST /auth/wechat/sessions","拒绝时保留游客路径并可重试。"],
    ["C-LOGIN-01-CTL-03","手机号登录/绑定","通过手机号验证码登录或绑定。","点击手机号登录。","后续进入验证码组件并核对账号归属。","号码格式、验证码、风控和账号冲突校验。","UserIdentity","POST /auth/phone/sessions","冲突时禁止直接合并并进入人工核验。"],
    ["C-LOGIN-01-CTL-04","协议同意","记录服务协议与隐私政策版本。","勾选同意。","后续创建 ConsentRecord 后才可登录。","协议版本有效且用户主动选择。","ConsentRecord","POST /consents","失败保留选择并重新获取版本。"],
    ["C-LOGIN-01-CTL-05","服务协议","查看当前服务协议。","点击协议链接。","后续打开协议组件。","展示版本和生效日期。","ConsentRecord","GET /agreements/service","失败保留摘要和重试。"],
    ["C-LOGIN-01-CTL-06","隐私政策","查看隐私用途和最小收集范围。","点击隐私政策。","后续打开政策组件。","展示版本、用途和撤回方式。","ConsentRecord","GET /agreements/privacy","失败保留摘要和客服入口。"],
    ["C-LOGIN-01-CTL-07","按需权限说明","了解头像、手机号、定位、相机/相册何时申请。","点击权限说明。","后续展开权限与功能对应关系。","不得在首屏一次性请求所有权限。","PermissionGrant","GET /permissions/purpose","失败只展示本地通用说明。"],
    ["C-LOGIN-01-CTL-08","重新授权微信","从授权拒绝状态恢复。","点击重新授权。","后续再次发起微信授权。","用户主动触发且不循环强制。","PermissionGrant","POST /auth/wechat/authorize","再次拒绝保留游客浏览。"],
    ["C-LOGIN-01-CTL-09","重试登录","从网络或服务失败恢复。","点击重试。","后续使用原来源任务和幂等键重试。","禁止重复创建账号或会话。","AuthSession","POST /auth/sessions:retry","继续失败时保留手机号/来源任务。"],
    ["C-LOGIN-01-CTL-10","账号冲突核验","处理手机号已绑定其他身份。","点击核验账号。","后续进入身份核验/客服流程。","不得未验证直接合并身份。","UserIdentity","POST /auth/identity-conflicts","失败保留冲突编号。"],
    ["C-LOGIN-01-CTL-11","账号受限说明","查看账号受限范围与原因。","点击查看详情。","后续展示可见原因和申诉材料。","仅本人可见，敏感风控规则不外泄。","SecurityEvent","GET /account/restrictions","失败保留通用受限提示。"],
    ["C-LOGIN-01-CTL-12","联系平台客服","处理登录、冲突或受限问题。","点击联系客服。","后续创建携带错误编号的客服会话。","防重复创建且信息最小化。","Conversation","POST /support-conversations","失败显示服务热线和错误编号。"]
  ]),
  "C-21-01": controls("C-21-01", [
    ["C-21-01-CTL-01","返回我的","返回 C-15。","点击返回。","后续返回我的并保留未保存草稿提示。","有草稿时需确认。","Draft","客户端路由","路由失败保留当前表单。"],
    ["C-21-01-CTL-02","资料完整度","查看必要与可选资料完成情况。","点击完整度。","后续展开缺失项说明。","不将性别、签名等非必要项设为阻断。","UserProfile","GET /profile/completeness","失败保留上次快照。"],
    ["C-21-01-CTL-03","头像设置","上传或更换头像。","点击头像。","后续选择相机/相册并创建上传草稿。","图片格式、大小、审核及权限校验。","UserProfile","POST /profile/avatar-upload","上传失败保留原头像并可重试。"],
    ["C-21-01-CTL-04","昵称","编辑公开昵称。","输入昵称。","后续保存到资料草稿并进入审核。","2—20字，不得含违规内容。","UserProfile","PATCH /profile/draft","校验失败定位字段并保留输入。"],
    ["C-21-01-CTL-05","个性签名","编辑主页签名。","输入签名。","后续保存可选签名草稿。","最多60字；可为空；内容合规。","UserProfile","PATCH /profile/draft","失败保留签名草稿。"],
    ["C-21-01-CTL-06","性别","选择可选性别信息或不公开。","点击选择。","后续更新草稿。","非必填，支持不公开。","UserProfile","PATCH /profile/draft","失败恢复原选择。"],
    ["C-21-01-CTL-07","常住城市","设置内容和服务推荐城市。","选择城市。","后续更新推荐上下文。","城市有效；不等同服务地址。","UserProfile","GET /regions; PATCH /profile/draft","失败保留当前城市。"],
    ["C-21-01-CTL-08","手机号","查看脱敏号码并进入修改验证。","点击手机号。","后续进入安全验证流程。","仅本人可见，修改需二次验证。","UserIdentity","POST /identity/phone-change-intents","失败不显示完整号码。"],
    ["C-21-01-CTL-09","实名认证","查看实名状态或进入认证。","点击认证状态。","后续进入实名认证流程。","最小展示，不在资料页收集证件。","UserIdentity","GET /identity/verification","失败保留状态摘要。"],
    ["C-21-01-CTL-10","保存资料","保存本次资料修改。","点击保存。","后续提交幂等更新并展示持久结果。","字段、审核、版本冲突和权限通过。","UserProfile","PUT /profile","未知结果先查询版本，禁止重复提交。"],
    ["C-21-01-CTL-11","头像上传重试","从上传失败恢复。","点击重试。","后续按原上传任务继续。","文件仍可用且未重复创建。","UserProfile","POST /profile/avatar-upload:retry","再次失败保留原头像和错误码。"],
    ["C-21-01-CTL-12","保存失败重试","从保存失败恢复草稿。","点击重试保存。","后续使用原幂等键提交。","草稿版本未过期。","Draft","POST /profile:retry","冲突时提供重新加载与复制草稿。"]
  ]),
  "C-21-02": controls("C-21-02", [
    ["C-21-02-CTL-01","返回我的","返回 C-15。","点击返回。","后续回到我的。","编辑草稿未保存时需确认。","Address","客户端路由","失败保留地址列表。"],
    ["C-21-02-CTL-02","地址列表","查看收货与服务地址。","点击地址卡。","后续选中地址或打开同页编辑面板。","只展示本人地址和脱敏电话。","Address","GET /addresses","失败保留最近快照。"],
    ["C-21-02-CTL-03","默认地址","设置配送与服务默认地址。","点击设为默认。","后续更新默认标识。","地址完整且未停用。","Address","PUT /addresses/{id}/default","失败恢复原默认。"],
    ["C-21-02-CTL-04","地址标签","编辑家、父母家等标签。","点击标签。","后续更新地址草稿。","标签长度和重复校验。","Address","PATCH /addresses/{id}","失败保留原标签。"],
    ["C-21-02-CTL-05","新增地址","打开同页新增表单。","点击新增。","后续展示空地址抽屉。","地址数量和账号权限有效。","Address","POST /address-drafts","失败保留列表并可重试。"],
    ["C-21-02-CTL-06","编辑地址","打开同页编辑表单。","点击编辑。","后续载入当前地址草稿。","版本一致且地址属于本人。","Address","GET /addresses/{id}","失败保留地址摘要。"],
    ["C-21-02-CTL-07","联系人与电话","编辑联系人和脱敏电话。","输入信息。","后续写入地址草稿。","姓名、手机号格式和隐私校验。","Address","PATCH /address-drafts/{id}","失败保留输入。"],
    ["C-21-02-CTL-08","行政区与门牌","编辑行政区、小区和详细门牌。","选择/输入地址。","后续形成结构化地址。","行政区有效，门牌不得为空。","Address","PATCH /address-drafts/{id}","定位失败允许手动填写。"],
    ["C-21-02-CTL-09","服务范围校验","检查配送、量房、安装和找工服务范围。","点击校验。","后续显示分业务可用结果。","业务类型、城市和模糊位置完整。","CityServiceScope","POST /service-scope/check","失败保留地址并可联系客服。"],
    ["C-21-02-CTL-10","保存地址","保存新增或编辑地址。","点击保存。","后续写入 Address，业务调用时另存快照。","必填、范围、版本和幂等通过。","Address","PUT /addresses/{id}","失败保留地址草稿。"],
    ["C-21-02-CTL-11","删除地址","删除未被当前流程锁定的地址。","点击删除。","后续打开同页确认。","默认地址和进行中任务需额外确认。","Address","DELETE /addresses/{id}","失败恢复列表，不影响历史快照。"],
    ["C-21-02-CTL-12","确认默认地址变更","确认删除/修改默认地址。","点击确认。","后续更新默认并记录操作。","必须明确新的默认或无默认状态。","Address","POST /addresses/default-change","失败保持原默认。"],
    ["C-21-02-CTL-13","历史快照说明","查看地址修改对历史订单的影响。","点击说明。","后续展示 AddressSnapshot 列表和不可静默改写规则。","仅显示本人业务对象。","AddressSnapshot","GET /address-snapshots?addressId={id}","失败保留规则摘要。"]
  ]),
  "C-21-03": controls("C-21-03", [
    ["C-21-03-CTL-01","返回我的","返回 C-15。","点击返回。","后续回到我的。","房屋草稿未保存时需确认。","HouseProfile","客户端路由","失败保留当前档案。"],
    ["C-21-03-CTL-02","房屋切换","切换本人不同房屋资产。","选择房屋。","后续载入对应档案、历史和订单。","不得混合不同房屋数据。","HouseProfile","GET /houses/{id}","失败保留当前房屋。"],
    ["C-21-03-CTL-03","新增房屋","创建空房屋档案草稿。","点击新增。","后续打开同页编辑面板。","房屋名称和关联地址为最小信息。","HouseProfile","POST /house-drafts","失败保留当前列表。"],
    ["C-21-03-CTL-04","编辑房屋","维护面积、户型、楼层、电梯和状态。","点击编辑。","后续载入房屋草稿。","字段范围与版本校验。","HouseProfile","PATCH /house-drafts/{id}","失败保留原档案。"],
    ["C-21-03-CTL-05","关联地址","选择或更换房屋地址。","点击关联地址。","后续选择 Address 并检查未完成任务影响。","地址属于本人且结构完整。","Address","GET /addresses","变更冲突时进入确认场景。"],
    ["C-21-03-CTL-06","房间列表","查看房间名称、面积和用途摘要。","点击房间。","后续展开 RoomProfileSummary。","房间数据不替代具体任务测量。","RoomProfileSummary","GET /houses/{id}/rooms","失败保留数量摘要。"],
    ["C-21-03-CTL-07","测量历史","查看整装、局改、散件任务与快照。","点击历史记录。","后续展开 MeasurementTaskReference。","按 SelectionItem/taskId 区分。","MeasurementTaskReference","GET /houses/{id}/measurement-references","失败保留任务号与状态。"],
    ["C-21-03-CTL-08","查看测量快照","查看只读快照详情。","点击快照。","后续打开快照组件。","快照不可被档案编辑覆盖。","MeasurementSnapshot","GET /measurement-snapshots/{id}","失败保留快照摘要。"],
    ["C-21-03-CTL-09","为新商品新建测量","为当前 SelectionItem 建立独立任务。","点击新建测量。","后续进入 C-07-01 并生成新 task 上下文。","必须携带 selectionItemId，不使用房屋全局完成锁。","MeasurementTaskReference","POST /measurement-tasks","失败不锁死其他商品。"],
    ["C-21-03-CTL-10","关联订单","查看引用该房屋/快照的订单。","点击订单。","后续进入 C-16-02。","只展示本人订单且使用订单快照。","MainOrder","GET /orders?houseId={id}","失败保留订单号。"],
    ["C-21-03-CTL-11","保存房屋档案","保存档案资料。","点击保存。","后续更新 HouseProfile。","字段、版本和幂等通过。","HouseProfile","PUT /houses/{id}","失败保留草稿。"],
    ["C-21-03-CTL-12","归档/恢复房屋","归档闲置房屋或恢复。","点击归档/恢复。","后续变更档案可见状态。","进行中任务需提示，历史不得删除。","HouseProfile","POST /houses/{id}/archive","失败保持原状态。"],
    ["C-21-03-CTL-13","确认地址变化","确认地址变化对未完成任务的处理。","点击确认。","后续仅更新档案，任务按规则重新校验或保持原快照。","必须列出受影响任务，禁止静默改写。","HouseProfile","POST /houses/{id}/address-change","失败恢复原地址。"]
  ]),
  "C-21-04": controls("C-21-04", [
    ["C-21-04-CTL-01","返回我的","返回 C-15。","点击返回。","后续回到我的。","设置草稿需保存或放弃。","NotificationPreference","客户端路由","失败保留当前设置。"],
    ["C-21-04-CTL-02","登录方式","查看微信和手机号绑定状态。","点击登录方式。","后续展开身份与绑定详情。","仅本人可见且信息脱敏。","UserIdentity","GET /identity/bindings","失败保留摘要。"],
    ["C-21-04-CTL-03","绑定/更换手机号","发起手机号安全变更。","点击手机号。","后续进入二次验证。","旧身份验证、冲突和风控校验。","UserIdentity","POST /identity/phone-change-intents","失败不修改现有绑定。"],
    ["C-21-04-CTL-04","设备与登录记录","查看近期设备和登录活动。","点击设备记录。","后续展示 SecurityEvent。","敏感位置模糊化。","SecurityEvent","GET /security/events","失败保留风险摘要。"],
    ["C-21-04-CTL-05","处理安全风险","处理异常设备或修改验证方式。","点击立即处理。","后续进入强验证/客服流程。","高风险操作需二次验证。","SecurityEvent","POST /security/incidents/{id}/actions","失败保留风险状态。"],
    ["C-21-04-CTL-06","隐私授权管理","查看定位、相机、相册等权限。","点击权限项。","后续打开权限用途与系统设置入口。","只列业务需要权限。","PermissionGrant","GET /permissions","失败显示本地用途说明。"],
    ["C-21-04-CTL-07","恢复权限","按需恢复已关闭权限。","点击去开启。","后续打开系统授权入口。","用户主动触发，不循环强制。","PermissionGrant","POST /permissions/intents","返回后重新校验状态。"],
    ["C-21-04-CTL-08","消息通知","设置订单、服务、消息和营销通知。","切换通知偏好。","后续保存 NotificationPreference。","交易必要通知与营销通知需区分。","NotificationPreference","PUT /notification-preferences","失败恢复原值并说明影响。"],
    ["C-21-04-CTL-09","清理缓存","查看并清理本地缓存。","点击清理。","后续仅删除可恢复缓存，不删除订单/草稿。","区分缓存与业务数据。","LocalStorageSummary","客户端存储管理","失败说明未清理项目。"],
    ["C-21-04-CTL-10","协议与政策","查看服务协议、隐私政策和版本。","点击协议。","后续打开协议列表。","展示版本、生效日和历史同意记录。","ConsentRecord","GET /agreements","失败保留当前版本摘要。"],
    ["C-21-04-CTL-11","关于爱家装","查看版本、主体与联系方式。","点击关于。","后续打开关于组件。","主体信息来源可靠。","PlatformInfo","GET /platform/about","失败保留本地版本信息。"],
    ["C-21-04-CTL-12","退出登录","结束当前 AuthSession。","点击退出。","后续打开确认并清理会话。","保留服务器业务数据，不等于注销。","AuthSession","DELETE /auth/sessions/current","失败保持登录并可重试。"],
    ["C-21-04-CTL-13","申请注销账户","创建账户注销申请。","点击注销账户。","后续打开同页确认和阻断检查。","未完成订单、售后、待提现和待追偿必须检查。","AccountClosureRequest","POST /account-closure/precheck","失败保留检查结果。"],
    ["C-21-04-CTL-14","联系客服/申诉","处理账号受限或注销阻断争议。","点击客服/申诉。","后续创建携带安全上下文的会话。","防重复提交且信息最小化。","Conversation","POST /support-conversations","失败保留事件编号与帮助信息。"]
  ])
};

export const ui6b3ScenarioSeeds = Object.fromEntries(Object.entries(ui6b3PageDefinitions).map(([pageId, page]) => [pageId, Object.fromEntries(page.scenarios.map((scenario) => [scenario.id, { pageId, scenarioId: scenario.id, reviewDecision: scenario.decision }]))]));

export const ui6b3Entities = [
  { id: "AUTH-260801-0068", type: "AuthSession", name: "林知夏微信登录会话" },
  { id: "UID-0068", type: "UserIdentity", name: "林知夏平台身份" },
  { id: "CONSENT-260801-V12", type: "ConsentRecord", name: "服务协议与隐私政策同意记录" },
  { id: "PG-0068-LOCATION", type: "PermissionGrant", name: "定位权限授权记录" },
  { id: "UP-0068", type: "UserProfile", name: "林知夏个人资料" },
  { id: "ADDR-0068-01", type: "Address", name: "锦江区东大街收货与服务地址" },
  { id: "ADDR-SNAP-MO-008", type: "AddressSnapshot", name: "订单 MO-240620-008 地址快照" },
  { id: "HOUSE-0068-JJ", type: "HouseProfile", name: "锦江原木家房屋档案" },
  { id: "ROOM-SUM-LIVING-01", type: "RoomProfileSummary", name: "客厅房间摘要" },
  { id: "MTR-HOUSE-0068-01", type: "MeasurementTaskReference", name: "房屋历史测量任务引用" },
  { id: "SEC-260801-DEV-03", type: "SecurityEvent", name: "异地设备登录风险事件" },
  { id: "NP-0068", type: "NotificationPreference", name: "林知夏消息通知偏好" },
  { id: "ACR-DRAFT-0068", type: "AccountClosureRequest", name: "账户注销预检查草稿" }
];

export const ui6b3IdMigrations = [{
  legacyId: "C-21",
  replacements: ["C-21-01", "C-21-02", "C-21-03", "C-21-04"],
  strategy: "alias-to-first-persistent-page",
  aliasTarget: "C-21-01",
  note: "旧‘个人资料/地址/户型’拆为资料、地址、房屋资产、账户安全四个持久任务页；空态、权限拒绝、地址校验、归档和注销确认继续作为同页场景或组件。"
}];
