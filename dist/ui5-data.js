const page = (id, name, objective, entry, exits, objects, regions, rules, scenarios) => ({
  id,
  name,
  prdMapping: "本轮 UI-5 消息与会话",
  module: "消息",
  role: "已登录消费者",
  priority: "P0",
  objective,
  entry,
  exits,
  objects,
  regions,
  rules,
  responsive: "以 390px 手机画布为主；375px 保持会话身份、消息正文与输入区可读，430px 增加列表留白；780px 采用消息主栏与会话上下文双栏，不改变信息权限。",
  scenarios
});

export const ui5PageDefinitions = {
  "C-13": page(
    "C-13",
    "消息中心 / 会话列表",
    "汇总平台通知、客服以及师傅/商家会话，让用户识别关联业务、未读与结束状态并进入正确会话。",
    "底部导航“消息”、订单/派单状态通知、平台客服入口",
    ["C-14 会话详情", "C-01 主页", "固定平台通知或客服入口"],
    ["Conversation", "ConversationParticipant", "UnreadCounter", "Message", "MessageReference", "ConversationPreference"],
    ["标题与未读总数", "搜索", "全部已读", "平台通知", "平台客服", "会话筛选", "身份与业务关联", "最后消息", "未读/置顶/免打扰", "空态与失败恢复", "底部导航"],
    [
      "固定入口为平台通知与平台客服；业务会话区分师傅、商家和客服身份，并显示关联订单或 ServiceRequest。",
      "未读数、置顶和免打扰属于 ConversationParticipant 的个人状态，不修改对方会话内容。",
      "已关闭或售后结束的会话仍可查看历史，但发送能力按 Conversation 状态只读。",
      "底部一级导航固定为主页、找工帮、消息、我的；消息高亮，不新增支付入口。"
    ],
    [
      { id: "unread-mixed", name: "多会话有未读", decision: "优先处理派单、报价和客服进展" },
      { id: "all-read", name: "全部已读", decision: "按最近业务时间继续查看会话" },
      { id: "first-use-empty", name: "首次使用空态", decision: "联系平台客服或返回主页开始服务" },
      { id: "load-failed", name: "网络加载失败", decision: "保留固定入口并重试会话列表" },
      { id: "conversation-closed", name: "会话关闭 / 售后结束", decision: "查看历史记录或从客服创建新问题" }
    ]
  ),
  "C-14": page(
    "C-14",
    "会话详情",
    "围绕当前师傅、商家或平台客服以及关联订单/需求进行可追溯沟通，并安全恢复发送、上传和历史加载失败。",
    "C-13 会话列表、C-11-03 匹配结果后续入口、订单/商品/退款/投诉客服入口",
    ["返回 C-13", "关联订单/需求详情（后续模块）", "投诉或客服处理入口"],
    ["Conversation", "ConversationParticipant", "Message", "MessageAttachment", "MessageReference", "Draft", "SendAttempt", "SafetyNotice", "ComplaintEntry"],
    ["会话身份", "关联业务与服务状态", "安全提示", "历史分页", "文字/图片/短视频", "订单/商品/测量/派单卡", "系统节点", "客服快捷入口", "草稿与失败重试", "附件面板", "长按菜单", "输入与发送"],
    [
      "平台允许在聊天中直接输入和发送电话号码、微信号；首次发送只展示非强制安全提示，不以敏感词规则阻断。",
      "线下沟通与付款风险由用户自行判断，付款和任何加价必须在平台内完成；师傅线下加价只提示风险与投诉入口，不伪造自动执法。",
      "SendAttempt 使用幂等键；发送或上传失败保留 Draft，断网恢复后先查询结果再重试，避免重复消息。",
      "撤回、删除、举报和投诉作为消息长按菜单；附件、联系方式提示和订单卡均为本页组件，不新增持久页面。",
      "Conversation 权限按参与者和业务对象控制；客服可见平台受理所需信息，师傅/商家只见与当前服务或订单有关的内容。"
    ],
    [
      { id: "worker-normal", name: "与已匹配师傅正常沟通", decision: "围绕派单需求确认上门与现场材料" },
      { id: "merchant-quote", name: "与商家确认商品 / 报价", decision: "核对商品、报价版本与生产范围" },
      { id: "support-complaint", name: "客服处理退款 / 额外收费投诉", decision: "选择问题并提交可追溯证据" },
      { id: "contact-safety", name: "首次发送手机号 / 微信号", decision: "阅读非强制提示后允许继续发送" },
      { id: "offline-surcharge", name: "师傅提出线下加价", decision: "拒绝线下付款并进入平台投诉" },
      { id: "upload-failed", name: "图片 / 视频上传失败", decision: "保留文字与成功附件，仅重试失败文件" },
      { id: "send-failed", name: "文本发送失败并保留草稿", decision: "确认网络与幂等状态后安全重试" },
      { id: "read-only", name: "会话只读 / 已结束", decision: "查看历史或通过客服创建新问题" },
      { id: "history-failed", name: "历史消息加载失败", decision: "保留当前消息并重试更早记录" }
    ]
  )
};

const pending = (id, label, pageId, purpose, userAction, expectedResult, validation, dataObject, futureInterface, recovery) => ({
  id,
  label,
  pageId,
  purpose,
  userAction,
  expectedResult,
  validation,
  dataObject,
  futureInterface,
  sideEffects: "当前页面绘制阶段不执行路由、会话查询、已读写入、消息发送、上传、撤回、举报、投诉、客服受理、通知、审计或 WebSocket 副作用。",
  recovery,
  currentStatus: "interaction-pending"
});

export const ui5ControlAnnotations = {
  "C-13": [
    pending("C-13-CTL-01", "搜索会话与业务对象", "C-13", "按姓名、订单号、需求号或消息关键词定位会话。", "输入搜索词。", "后续筛选本人可见 Conversation 并高亮匹配字段。", "关键词长度、权限与分页游标有效。", "Conversation", "GET /conversations?query={keyword}", "失败保留关键词并可清除或重试。"),
    pending("C-13-CTL-02", "全部标为已读", "C-13", "批量清除当前用户的未读计数。", "点击全部已读。", "后续按会话更新已读游标与总数。", "仅更新本人 ConversationParticipant；幂等执行。", "UnreadCounter", "POST /conversations/read-all", "部分失败显示剩余未读并可重试。"),
    pending("C-13-CTL-03", "平台通知", "C-13", "查看支付、订单、派单和规则类系统消息。", "点击固定入口。", "后续进入 C-14 平台通知会话。", "只展示与本人业务对象关联的通知。", "Conversation", "GET /conversations/platform-notices", "失败保留未读数与最近摘要。"),
    pending("C-13-CTL-04", "平台客服", "C-13", "从消息中心发起或继续平台客服会话。", "点击固定入口。", "后续进入 C-14 客服会话并携带来源。", "登录有效；新会话防重复创建。", "Conversation", "POST /support-conversations", "失败保留入口并显示电话规则摘要。"),
    pending("C-13-CTL-05", "会话筛选", "C-13", "按全部、未读、师傅、商家或客服收敛列表。", "选择筛选标签。", "后续更新列表、数量和空态原因。", "筛选不改变未读状态。", "ConversationFilter", "GET /conversations?type={type}", "无结果时可恢复全部会话。"),
    pending("C-13-CTL-06", "师傅会话", "C-13", "打开与已匹配师傅及 ServiceRequest 关联的会话。", "点击周明远会话。", "后续进入 C-14 并加载派单上下文。", "参与者、MatchResult 和会话权限有效。", "Conversation", "GET /conversations/CONV-WORKER-0826", "关闭时以只读模式打开历史。"),
    pending("C-13-CTL-07", "商家会话", "C-13", "打开与商品、报价或订单相关的商家会话。", "点击成都整家严选会话。", "后续进入 C-14 并加载 QuoteVersion/Order 引用。", "仅显示当前用户关联订单。", "Conversation", "GET /conversations/CONV-MERCHANT-016", "加载失败保留订单摘要。"),
    pending("C-13-CTL-08", "客服会话", "C-13", "继续退款、量房或额外收费问题。", "点击平台客服会话。", "后续进入 C-14 并加载 SupportCase。", "客服会话对本人和授权客服可见。", "Conversation", "GET /conversations/CONV-SUPPORT-209", "结束后可查看历史或创建新问题。"),
    pending("C-13-CTL-09", "已关闭会话", "C-13", "查看已关闭服务或售后会话的历史与结束原因。", "点击关闭状态会话。", "后续以只读方式进入 C-14。", "不得恢复已关闭 Conversation；新问题需新建客服会话。", "Conversation", "GET /conversations/{id}", "历史失败时保留关闭原因与客服入口。"),
    pending("C-13-CTL-10", "C端底部导航", "C-13", "切换主页、找工帮、消息、我的。", "点击底部导航。", "后续进入对应一级入口并高亮消息。", "未登录时需授权；不得新增支付一级入口。", "NavigationState", "客户端路由", "返回消息时恢复筛选和滚动位置。")
  ],
  "C-14": [
    pending("C-14-CTL-01", "返回消息中心", "C-14", "返回 C-13 并保持列表位置与未读状态。", "点击返回。", "后续回消息中心。", "发送中的草稿先保存；不丢失失败附件。", "NavigationState", "客户端路由", "来源缺失时回 C-13 默认列表。"),
    pending("C-14-CTL-02", "会话身份与参与者", "C-14", "核验当前对象是师傅、商家还是平台客服。", "点击头像或身份区。", "后续展示脱敏参与者与认证说明。", "不展示非参与者信息；公开字段按角色脱敏。", "ConversationParticipant", "GET /conversations/{id}/participants", "失败保留身份摘要并禁止高风险操作。"),
    pending("C-14-CTL-03", "关联订单 / 需求上下文", "C-14", "查看当前会话关联的订单、商品、测量任务或服务需求。", "点击顶部业务卡。", "后续进入相应详情页。", "引用对象属于本人且 Conversation 有权限。", "MessageReference", "GET /conversations/{id}/context", "目标模块未开放时保留摘要。"),
    pending("C-14-CTL-04", "加载更早消息", "C-14", "按游标获取历史记录并保持当前阅读位置。", "点击加载历史。", "后续向上追加消息。", "游标有效；结果去重且顺序稳定。", "Message", "GET /conversations/{id}/messages?before={cursor}", "失败保留当前消息并可再次重试。"),
    pending("C-14-CTL-05", "消息引用卡片", "C-14", "从订单、商品、测量任务或派单结果卡回到业务上下文。", "点击消息卡片。", "后续进入引用对象详情。", "引用类型、对象权限与快照版本有效。", "MessageReference", "GET /message-references/{id}", "对象失效时显示历史快照。"),
    pending("C-14-CTL-06", "联系方式安全提示", "C-14", "首次发送手机号或微信号时提示线下风险但不阻断。", "查看提示并选择继续发送。", "后续记录提示已展示并允许原消息继续。", "提示非强制；不得以敏感词规则拦截联系方式。", "SafetyNotice", "POST /safety-notices/contact/ack", "记录失败不应吞掉草稿，可稍后再提示。"),
    pending("C-14-CTL-07", "重试文本发送", "C-14", "恢复发送失败且仍保留的文本草稿。", "点击重试。", "后续查询原幂等键后复用或创建 SendAttempt。", "先确认原发送结果，禁止重复消息。", "SendAttempt", "POST /messages/send-attempts/{id}/retry", "未知结果保持失败待查，不清空草稿。"),
    pending("C-14-CTL-08", "重试失败附件", "C-14", "只重试上传失败的图片或短视频。", "点击失败附件。", "后续续传该 MessageAttachment。", "格式、大小、会话权限与上传分片有效。", "MessageAttachment", "POST /message-attachments/{id}/retry", "保留文字和已成功附件。"),
    pending("C-14-CTL-09", "消息输入与草稿", "C-14", "输入文字、手机号或微信号并持续保存草稿。", "在输入框编辑。", "后续更新当前 Conversation 的 Draft。", "会话可发送；允许联系方式；限制长度与恶意文件链接。", "Draft", "PATCH /conversation-drafts/{id}", "弱网本地保存并在恢复后合并。"),
    pending("C-14-CTL-10", "表情面板", "C-14", "为文字消息插入表情。", "点击表情。", "后续打开内嵌表情面板并写入 Draft。", "会话可发送且输入长度未超限。", "Draft", "客户端草稿状态", "关闭面板不清空文字。"),
    pending("C-14-CTL-11", "图片 / 视频附件面板", "C-14", "选择图片、短视频或现场拍摄材料。", "点击附件。", "后续打开本页附件面板并创建上传草稿。", "权限、格式、大小、数量和隐私内容校验。", "MessageAttachment", "POST /message-attachments", "单文件失败独立重试。"),
    pending("C-14-CTL-12", "插入订单 / 商品卡片", "C-14", "把订单、商品、测量任务或派单结果作为结构化引用发送。", "点击订单卡。", "后续打开本页引用选择器。", "只列本人且当前角色可见的对象。", "MessageReference", "GET /message-references/options", "对象加载失败仍可发送文字。"),
    pending("C-14-CTL-13", "发送消息", "C-14", "提交当前文字、联系方式或附件消息。", "点击发送。", "后续以幂等键创建 SendAttempt 和 Message。", "会话可发送、内容非空；联系方式提示不得强制阻断。", "SendAttempt", "POST /messages", "失败保留 Draft 并展示重试，不重复提交。"),
    pending("C-14-CTL-14", "消息长按菜单", "C-14", "对单条消息执行撤回、删除、举报或投诉。", "长按消息气泡。", "后续打开本页上下文菜单。", "按消息归属、时间窗和会话状态显示可用项。", "Message", "POST /messages/{id}/actions", "失败保留消息并解释不可执行原因。"),
    pending("C-14-CTL-15", "线下加价风险与投诉", "C-14", "在师傅提出线下加价时说明平台规则并提供投诉。", "点击查看规则或投诉。", "后续展示收费依据或创建 ComplaintEntry。", "只提示风险，不伪造自动执法；投诉需关联消息证据。", "ComplaintEntry", "POST /complaints", "提交失败保留证据草稿并可联系客服。"),
    pending("C-14-CTL-16", "平台客服快捷问题", "C-14", "快速选择订单、退款、量房或额外收费投诉。", "点击问题标签。", "后续把问题类型写入客服 Draft 并带入相关对象。", "仅客服会话显示；引用对象属于本人。", "SupportTopic", "GET /support-topics", "加载失败保留人工描述输入。")
  ]
};

export const ui5ScenarioSeeds = Object.fromEntries(
  Object.entries(ui5PageDefinitions).map(([pageId, definition]) => [
    pageId,
    Object.fromEntries(definition.scenarios.map((scenario) => [scenario.id, { reviewState: scenario.id }]))
  ])
);

export const ui5Entities = [
  { id: "CONV-WORKER-0826", type: "Conversation", conversationType: "worker", referenceId: "SR-260731-0826", status: "active" },
  { id: "CP-CUSTOMER-0826", type: "ConversationParticipant", parentId: "CONV-WORKER-0826", role: "customer", unread: 2 },
  { id: "MSG-WORKER-0826-018", type: "Message", parentId: "CONV-WORKER-0826", messageType: "text", status: "delivered" },
  { id: "ATT-WORKER-0826-004", type: "MessageAttachment", parentId: "MSG-WORKER-0826-018", attachmentType: "image", status: "uploaded" },
  { id: "REF-DISPATCH-0826", type: "MessageReference", parentId: "CONV-WORKER-0826", referenceType: "MatchResult", referenceId: "MR-260731-0826" },
  { id: "UNREAD-C-13", type: "UnreadCounter", ownerId: "customer", count: 6 },
  { id: "DRAFT-WORKER-0826", type: "Draft", parentId: "CONV-WORKER-0826", status: "saved" },
  { id: "SEND-WORKER-0826-019", type: "SendAttempt", parentId: "CONV-WORKER-0826", idempotencyKey: "msg-worker-0826-019", status: "not-started" },
  { id: "NOTICE-CONTACT-001", type: "SafetyNotice", noticeType: "contact-first-send", blocking: false },
  { id: "COMPLAINT-SURCHARGE-001", type: "ComplaintEntry", parentId: "CONV-WORKER-0826", status: "draft" }
];
