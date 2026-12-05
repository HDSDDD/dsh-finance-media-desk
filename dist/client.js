/**
 * dsh-finance-media-desk · 财经自媒体工作台（浏览器半片，由 scripts/build-client.mjs 生成）
 * 不要直接编辑本文件；改 client/*.js 后重新构建。
 */
window.__ModuleLoader__.load({
  id: 'dsh-finance-media-desk',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useMemo, useRef, useCallback, useSyncExternalStore } = React

/* ===== 00-i18n.js ===== */
/* 财经自媒体工作台 · 文案字典（客户端 locale 服务）
 * 全部可见文案走 T()，zh 为主、en 兜底。 */

const FM_NS = 'finance-media-desk'

const FM_DICT = {
  zh: {
    'app.title': '财经自媒体工作台',
    'app.subtitle': '一期一条生产线 · 从选题到发布',
    'app.sidebar': '财经自媒体工作台',
    'view.projects': '项目',
    'view.board': '看板',
    'view.schedule': '排期',

    'action.new': '新建一期',
    'action.import': '扫描导入',
    'action.save': '保存',
    'action.cancel': '取消',
    'action.confirm': '确定',
    'action.delete': '删除',
    'action.close': '关闭',
    'action.refresh': '刷新',
    'action.copy': '复制',
    'action.add': '添加',
    'action.retry': '重试',
    'action.undo': '撤销',
    'action.redo': '重做',
    'action.more': '更多',
    'action.pickFolder': '选择目录',

    'save.saving': '保存中…',
    'save.saved': '已保存',
    'save.error': '保存失败，点击重试',
    'save.offline': '未连接工作台服务',
    'save.pending': '有改动待保存',
    'save.conflict': '另一个窗口保存过，已用当前窗口覆盖',
    'save.conflictTitle': '另一个窗口保存过这份数据',
    'save.conflictHint': '可以载入服务器最近版本，或明确用本机内容覆盖。',
    'save.loadServer': '载入服务器版本',
    'save.useLocal': '用本机覆盖',
    'save.reconnect': '重新连接',
    'save.overwriteWarning': '已用本机内容覆盖服务器',
    'save.offlineHint': '服务不可用时改动只写在本机缓存，重新连接后可选择覆盖服务器。',

    'list.search': '搜索期标题、话题、编号…',
    'list.filter.all': '全部',
    'list.filter.progress': '制作中',
    'list.filter.scheduled': '待发布',
    'list.filter.published': '已发布',
    'list.filter.sponsored': '商单',
    'list.empty.title': '还没有任何一期',
    'list.empty.body': '可以扫描你的期目录导入历史期，或者新建一期从选题开始。',
    'list.empty.import': '扫描导入历史期',
    'list.empty.new': '新建一期',
    'list.count': '共 {n} 期',
    'list.progress': '{n}/{total}',
    'list.sponsor': '商单',
    'list.noMatch': '没有匹配的期',
    'list.delete': '删除这一期',
    'list.stage': '当前：{stage}',

    'detail.titlePh': '输入本期标题',
    'detail.episode': '第 {n} 期',
    'detail.date': '日期',
    'detail.platforms': '平台',
    'detail.publishAt': '发布时间',
    'detail.publishStatus': '发布状态',
    'detail.publishStatus.draft': '未排期',
    'detail.publishStatus.scheduled': '已排期',
    'detail.publishStatus.published': '已发布',
    'detail.sponsor': '商单',
    'detail.flag': '加急',
    'detail.more': '更多',
    'detail.duplicate': '复制本期',
    'detail.archive': '存档版本',
    'detail.versions': '版本历史',
    'detail.export': '导出 Markdown',
    'detail.deleteProject': '删除这一期',
    'detail.deleteConfirm': '删除「{title}」？删除后无法恢复（版本存档仍保留在磁盘）。',
    'detail.folder': '目录',
    'detail.folder.none': '未绑定目录，可在「更多」里选择或新建时指定。',
    'detail.folder.scan': '重新扫描',
    'detail.folder.scanning': '扫描中…',
    'detail.overview': '本期速览',
    'overview.words': '文案字数',
    'overview.parts': '段落',
    'overview.shots': '镜头',
    'overview.assets': '素材',
    'overview.voice': '录音',
    'overview.countdown': '距发布',
    'overview.days': '{n} 天',
    'overview.today': '今天',
    'overview.overdue': '已过 {n} 天',
    'overview.unscheduled': '未排期',
    'overview.seconds': '{n} 秒',
    'detail.prev': '上一阶段',
    'detail.next': '下一阶段',
    'detail.markDone': '标记完成',
    'detail.markUndo': '取消完成',
    'detail.scanHint': '只读取目录与文件名，不会修改原文件。',
    'detail.docs': '目录文档',
    'detail.subdirs': '子目录',
    'detail.noDocs': '目录里没有发现文档。',
    'detail.chooseFolder': '选择目录',
    'detail.clearFolder': '解除绑定',
    'detail.folder.bind': '绑定',
    'detail.folder.clear': '解除绑定',
    'detail.folder.ph': '粘贴期目录路径，如 D:\\视频\\20261114 标题',
    'detail.folder.scannedAt': '扫描于 {time}',

    'stage.topic': '选题',
    'stage.script': '文案',
    'stage.board': '分镜',
    'stage.assets': '素材',
    'stage.clips': '切片',
    'stage.voice': '配音',
    'stage.publish': '排期发布',
    'phase.pre': '前期',
    'phase.research': '研究',
    'phase.create': '创作',
    'phase.produce': '制作',
    'phase.release': '发布',
    'boardCol.research': '前期研究',
    'boardCol.create': '内容创作',
    'boardCol.produce': '制作',
    'boardCol.release': '发布',

    'topic.event': '新闻由头',
    'topic.event.ph': '触发这一期的事件、文件或数据发布（写清日期与出处）。',
    'topic.question': '核心问题',
    'topic.question.ph': '观众跟着哪一个问题走完全片？',
    'topic.audience': '目标观众',
    'topic.audience.ph': '面向有财经基础的观众，还是大众？需要先交代什么？',
    'topic.hook': '开场钩子',
    'topic.hook.ph': '前 20 秒用什么反差、悬念或画面把人留住？',
    'topic.conclusion': '核心结论 / 预判',
    'topic.conclusion.ph': '这期的判断是什么？哪些是分析、哪些是已知事实，分开写。',
    'topic.riskNotes': '口径与证据边界',
    'topic.riskNotes.ph': '不能说的话、需要保留的「待核」、权限与许可提醒。',
    'topic.angle': '切入角度',
    'topic.angle.ph': '同样的新闻，为什么用这个角度讲？和已有视频的区别在哪。',
    'topic.titleIdeas': '标题候选',
    'topic.titleIdea.ph': '一个标题候选',
    'topic.addIdea': '添加标题候选',
    'topic.emptyIdeas': '还没有标题候选。',
    'topic.deleteIdea': '删除这个标题候选',

    'ai.title': 'AI 选题助手',
    'ai.intro': '把几个链接的正文交给当前模型，产出可直接采纳的选题方向。只发送下面这些链接的正文给你配置的模型。',
    'ai.status.model': '当前模型：{model}',
    'ai.status.noModel': '没有可用的默认模型',
    'ai.status.checking': '正在检查模型…',
    'ai.urls': '链接（每行一个，最多 6 个）',
    'ai.urls.ph': '每行一个链接，例如 https://…',
    'ai.brief': '补充要求（可选）',
    'ai.brief.ph': '例如：想从日本视角切入；避开已经做烂的角度；控制在 12 分钟内',
    'ai.text': '或粘贴原文 / 摘录（可选）',
    'ai.text.ph': '研报、公告、新闻原文都可以直接贴进来分析。',
    'ai.run': '分析链接，给我选题建议',
    'ai.running': '正在抓取链接并让模型分析，通常 10—40 秒…',
    'ai.unavailable': 'AI 接口还没加载到宿主：请重启 DeepSeek Harness 桌面端，再刷新页面。',
    'ai.noModel': '当前没有可用的默认模型，请先在设置里选择模型。',
    'ai.noInput': '先粘贴至少一个链接，或一段原文。',
    'ai.error': '分析失败：{msg}',
    'ai.sources': '本次抓取',
    'ai.sourceOk': '{chars} 字',
    'ai.sourceFail': '失败：{msg}',
    'ai.lastRun': '上次分析 {time} · {model}',
    'ai.suggestions': '选题建议',
    'ai.empty': '还没有分析结果。粘贴链接后点上面的按钮。',
    'ai.adopt': '采纳为选题',
    'ai.adoptTitle': '只加标题',
    'ai.adopted': '已写入选题字段',
    'ai.adoptedTitle': '已加入标题候选',
    'ai.done': '已生成 {n} 条选题建议',
    'ai.field.event': '新闻由头',
    'ai.field.question': '核心问题',
    'ai.field.angle': '切入角度',
    'ai.field.hook': '开场钩子',
    'ai.field.conclusion': '核心结论',
    'ai.field.evidence': '支撑证据',
    'ai.field.risk': '口径边界',
    'ai.field.fit': '频道适配',
    'ai.titles': '备选标题',
    'ai.promptVersion': '提示词 {v}',
    'ai.priority.high': '优先',
    'ai.model': '模型',
    'ai.modelFollow': '跟随默认模型',
    'ai.modelFollowWith': '跟随默认（{model}）',
    'ai.modelLoading': '模型加载中…',
    'ai.modelEmpty': '没读到模型目录，可继续用默认模型',
    'ai.modelError': '模型列表加载失败：{msg}',
    'ai.modelRefresh': '刷新模型列表',
    'ai.modelChanged': '工作台 AI 模型已切换',
    'ai.modelHint': '只影响工作台内的 AI 调用，不改变聊天默认模型',
    'ai.modelFallback': '所选模型不可用，已回退到默认模型',
    'ai.feedback': '创作者反馈（不满意的地方）',
    'ai.feedbackPh': '例如：角度太常规，换成日本视角；标题太长；证据不够硬；只要一条最强的',
    'ai.feedbackRequired': '先写一句反馈，再让 AI 改稿。',
    'ai.refine': '按反馈再出一版',
    'ai.refining': '正在按反馈重写…',
    'ai.rerun': '重新分析',
    'ai.round': '第 {n} 稿',
    'ai.roundTooltip': '反馈：{feedback}',
    'ai.reuseHint': '这轮不用再贴链接：会复用上一轮抓取的正文；要补充新材料再贴。',
    'ai.reusedTag': '复用上轮素材',
    'ai.cachedSource': '缓存',
    'ai.webSearchOn': '联网补充素材 · 开',
    'ai.webSearchOff': '联网补充素材 · 关',
    'ai.webSearchHint': '开启后自动生成检索词、联网搜索并抓取正文，与你的链接合并；大约多 10—30 秒。',
    'ai.webSearchUnavailable': '当前没有可用的搜索提供方，这一轮会跳过联网补充。',
    'ai.searchQuery': '自定义搜索词（可选，逗号分隔）',
    'ai.searchQueryPh': '例如：美联储 缩表 2026，财政部 quarterly refunding',
    'ai.searchQueries': '联网搜索：{queries}',
    'ai.searchSkipped': '搜索已跳过',
    'ai.searchFetched': '抓取 {n} 篇',
    'ai.baseRound': '基于第 {n} 稿',
    'ai.refineBase': '以第 {n} 稿为基线修改，其他条保持不变',
    'ai.changeLabel': '本稿变化',
    'ai.chip.angle': '角度换一个',
    'ai.chip.title': '标题更短更直接',
    'ai.chip.evidence': '证据要更硬，少推测',
    'ai.chip.plain': '更通俗，少术语',
    'ai.chip.one': '只要最强的一条',

    'plan.title': '下一步：研究提纲',
    'plan.intro': '把本期选题拆成要回答的问题、要查的数据、要找的资料与研报方向；可一键写入「数据 / 资料 / 研报」三个阶段，后续创作都带着这个选题上下文。',
    'plan.generate': '生成研究提纲',
    'plan.regen': '重新生成',
    'plan.generating': '正在生成研究提纲…',
    'plan.done': '研究提纲已生成',
    'plan.error': '生成失败：{msg}',
    'plan.empty': '还没有研究提纲。点「生成研究提纲」，AI 会按本期选题拆出研究任务。',
    'plan.needTopic': '先写清选题的核心问题或角度，再生成研究提纲。',
    'plan.apply': '写入数据/资料/研报',
    'plan.applied': '已写入 {n} 条',
    'plan.written': '已写入',
    'plan.questions': '要回答的问题',
    'plan.dataPoints': '数据点',
    'plan.sources': '资料与检索方向',
    'plan.reports': '研报方向',
    'plan.risks': '待核与边界',
    'plan.openData': '去数据阶段',
    'plan.openEvidence': '去资料阶段',
    'plan.openReport': '去研报阶段',

    'context.back': '回到选题',

    'data.metric': '指标',
    'data.value': '数值',
    'data.unit': '单位',
    'data.period': '期间',
    'data.source': '来源',
    'data.url': '链接',
    'data.note': '备注',
    'data.add': '添加数据点',
    'data.empty': '还没有数据点。把要出图或口播的数字逐条放进来。',

    'evidence.code': '编号',
    'evidence.title': '标题',
    'evidence.kind': '类型',
    'evidence.status': '状态',
    'evidence.url': '链接',
    'evidence.excerpt': '关键摘录',
    'evidence.add': '添加来源',
    'evidence.empty': '还没有来源条目。建议编号 S01、S02…，在分镜里引用。',
    'evidenceKind.official': '公告',
    'evidenceKind.media': '报道',
    'evidenceKind.report': '研报',
    'evidenceKind.social': '社媒',
    'evidenceKind.data': '数据',
    'evidenceStatus.confirmed': '已确认',
    'evidenceStatus.unverified': '待核',
    'evidenceStatus.limited': '受限',

    'report.org': '机构',
    'report.title': '标题',
    'report.date': '日期',
    'report.keyPoints': '核心观点',
    'report.url': '链接',
    'report.file': '本地文件',
    'report.add': '添加研报',
    'report.empty': '还没有研报。把机构、日期和核心观点记下来，PDF 文件路径可另存。',

    'script.part': '段落',
    'script.partPh': '段落名（如「开头」「董事会为什么愿意等」）',
    'script.paragraphPh': '这一段的口播内容…',
    'script.addPart': '添加段落',
    'script.addParagraph': '添加一段',
    'script.words': '{n} 字',
    'script.targetMinutes': '目标时长（分钟）',
    'script.notes': '录音前口径校准',
    'script.notes.ph': '需要改的说法、要向上屏核对的数据与来源。',
    'script.empty': '还没有文案。先加一个段落，按 Parts / Content 的结构写。',
    'script.deletePart': '删除段落',
    'script.deleteParagraph': '删除这一段',
    'script.paragraph': '第 {n} 段',

    /* 0.5.0 文案（共写） */
    'script.subtitle': '大纲已经在前面定好；这里逐节写正文，右边跟着给参考、点评和思维链。',
    'script.outline': '口播大纲',
    'script.outlineModel': '大纲模型',
    'script.outlineHint': '每节写清任务、要点、证据与目标字数；改大纲不会丢已写的稿。',
    'script.outlineEmptyTitle': '先把这一期的口播大纲定下来',
    'script.outlineEmptyBody': '让 AI 根据研究底稿拟一版 6—9 节的叙事结构，或者自己先写第一节。右边会随你写的内容自动找相关研究材料。',
    'script.outlineNeedFirst': '先有一版大纲，才能按反馈修改',
    'script.generateOutline': 'AI 拟大纲',
    'script.regenOutline': '重拟大纲',
    'script.outlineLoading': '正在拟大纲…',
    'script.outlineDone': '已生成 {n} 节口播大纲',
    'script.droppedEvidence': '已剔除 {n} 个资料库里不存在的证据编号',
    'script.outlineRefine': '按反馈重拟大纲',
    'script.refineOutline': '按反馈重拟',
    'script.outlineFeedbackPh': '告诉 AI 这版大纲哪里不对：节奏、顺序、删哪节、加哪节…',
    'script.outlineReply': '大纲说明',
    'script.outlineVersion': '提示词 {v}',
    'script.outlineHistory': '历史大纲',
    'script.outlineRestore': '恢复这版',
    'script.outlineRestored': '已恢复第 {n} 版大纲（逐节稿保留）',
    'script.thesis': '全片主张',
    'script.thesis.ph': '一句话说清这期要让观众带走什么判断',
    'script.hook': '开场策略',
    'script.hook.ph': '前 30 秒怎么抓人',
    'script.editOutline': '编辑大纲',
    'script.outlineSummary': '{n} 节 · 目标 {chars} 字',
    'script.addSection': '添加小节',
    'script.deleteSection': '删除小节',
    'script.moveUp': '上移',
    'script.moveDown': '下移',
    'script.sectionTitle.ph': '小节标题（口语化）',
    'script.sectionBrief.ph': '这一节必须完成什么',
    'script.sectionKeyPoints.ph': '必须讲到的点，用；分隔',
    'script.sectionEvidence.ph': '应挂证据，如 M01；F03',
    'script.sectionTarget': '目标字数',
    'script.kind.hook': '开场',
    'script.kind.context': '背景',
    'script.kind.question': '问题',
    'script.kind.data': '数据',
    'script.kind.turn': '转折',
    'script.kind.counter': '反方',
    'script.kind.conclusion': '结论',
    'script.kind.close': '收尾',
    'script.status.open': '待写',
    'script.status.doing': '写作中',
    'script.status.done': '已完成',
    'script.status.cut': '已删',
    'script.untitledSection': '未命名小节',
    'script.draftPh': '在这里写这一节的口播稿…',
    'script.sectionWords': '{n} / {target} 字',
    'script.sectionWordsNoTarget': '{n} 字',
    'script.sectionFootHint': '写到一半也能点评；选中句子后再点，AI 会看到光标位置之外的整节内容。',
    'script.sectionEvidenceLabel': '应挂证据',
    'script.reviewSection': '点评本段',
    'script.checkEvidence': '核对证据',
    'script.checkSelected': '核对选中',
    'script.organizeThoughts': '整理思路',
    'script.adjustOutline': '回大纲调整',
    'script.adjustOutlineHint': '结构性意见回大纲阶段改；文案阶段不再单独生成大纲',
    'script.outlineNeedFeedback': '先在输入框写一句想怎么改大纲',
    'script.collapse': '收起',
    'script.expand': '展开',
    'script.needSelection': '先在正文里选中要改写的句子',
    'script.selectedChars': '已选 {n} 字',
    'script.clearSelection': '取消选中',
    'script.rewriteSelected': '改写选中',
    'script.applyRewrite': '替换选中',
    'script.rewriteApplied': '已替换选中句',
    'script.rewriteStale': '原文已变化，请重新选中要改写的句子',
    'script.rewriteEmpty': '模型没有返回可用的改写文本',
    'script.searchPh': '在本期研究资料里搜…',
    'script.searchHint': '全库搜索（本期所有研究资料）',
    'script.clearSearch': '清除搜索',
    'script.writeManually': '自己写第一节',
    'script.orphanTitle': '未挂到大纲的稿',
    'script.orphanHint': '大纲改题后，这些稿没有对应小节；可以复制内容或删除。',
    'script.orphanDelete': '删除未挂载的稿',
    'script.legacyTitle': '旧版分段稿',
    'script.legacyHint': '0.4.x 的分段文案还在；可以一键并入新的写作区。',
    'script.mergeLegacy': '并入写作区',
    'script.legacyMerged': '旧稿已并入写作区',
    'script.legacySection': '旧稿（迁移）',
    'script.legacyBrief': '从旧版分段文案迁移，可自行拆到新小节。',
    'script.sideContext': '相关资料',
    'script.sideContextHint': '随当前小节自动检索（停笔 2.5 秒）',
    'script.contextFocus': '当前：{title}',
    'script.contextRefresh': '重新检索',
    'script.contextLoading': '正在检索…',
    'script.contextEmpty': '没有检索到直接相关的材料；继续写，或换一节试试。',
    'script.noResearch': '这期还没有研究资料；小助手只能基于选题和大纲点评，证据核对会很弱。',
    'script.contextError': '检索失败：{msg}',
    'script.contextStats': '{findings} 条结论 · {materials} 份资料 · {drafts} 段研究稿',
    'script.refKind.finding': '结论',
    'script.refKind.material': '资料',
    'script.refKind.draft': '研究稿',
    'script.refAll': '全部',
    'script.refView': '看全文',
    'script.refHide': '收起',
    'script.refCopy': '复制',
    'script.refInsert': '插入引用',
    'script.refInserted': '已插入引用标记',
    'script.refUnverified': '引文待核',
    'script.sideAssistant': 'AI 小助手',
    'script.assistantHint': '查底稿、评稿、给改法；每次都会带当前节与相关资料。',
    'script.assistantEmpty': '还没有对话。先写一段，或点「点评本段」；也可以让我「整理思路」或「按输入改大纲」。最新回复在最上面。',
    'script.chatSectionHint': '每个小节独立对话',
    'script.askPh': '问它：这句数据准不准？这段怎么改得更口语？（Enter 发送）',
    'script.send': '发送',
    'script.stop': '停止',
    'script.thinking': '正在思考…',
    'script.reasoning': '思维链',
    'script.reasoningChars': '{n} 字',
    'script.reasoningNote': '思维链由模型返回，可能被提供方摘要；它不代表最终答案。',
    'script.assistantModel': '小助手模型',
    'script.modelFollow': '跟随工作台',
    'script.effort': '思考强度',
    'script.effortDefault': '默认',
    'script.effortUnsupported': '该模型不提供思考强度',
    'script.modelInfoLoading': '读取模型能力…',
    'script.autoCheck': '停笔自动检查',
    'script.autoCheckHint': '停笔 12 秒后自动点评当前节；默认关闭',
    'script.webSearch': '联网查证',
    'script.webSearchHint': '回答前先联网检索最新资料；关掉就只用研究底稿',
    'script.webUnavailable': '没有配置联网搜索服务',
    'script.searchingWeb': '正在联网查证：{q}',
    'script.webFound': '联网补充 {n} 条',
    'script.webFailed': '联网没有结果：{msg}',
    'script.webSources': '联网来源',
    'script.clearChat': '清空本节对话',
    'script.chatCleared': '对话已清空',
    'script.chatSaved': '小助手回复',
    'script.assistEmpty': '模型只返回了思维链，没有正文',
    'script.assistFailed': 'AI 小助手调用失败',
    'script.errorHint': '可以换模型、降低思考强度，或直接重试。',
    'script.needQuestion': '先把问题写出来',
    'script.needOutline': '先有口播大纲，再让小助手点评',
    'script.streamUnsupported': '当前浏览器不支持流式读取',
    'script.cancelled': '已停止',
    'script.you': '你',
    'script.assistant': '小助手',
    'script.autoReview': '自动检查',
    'script.usedRefs': '用到的依据',
    'script.runningOther': '正在为「{title}」生成回复',
    'script.quick.hook': '开头钩子',
    'script.quick.plain': '更口语',
    'script.quick.trim': '删冗余',
    'script.quick.counter': '补反方',
    'script.quick.hook.q': '这一节的开头怎么改得更抓人？给我 2 个可直接用的开头。',
    'script.quick.plain.q': '把这一节里最书面的 3 句改得更像口播，给可直接替换的句子。',
    'script.quick.trim.q': '这一节哪里可以删？按删除后损失最小排序，说明为什么。',
    'script.quick.counter.q': '这一节最容易被评论区反驳的点是什么？怎么补一句反方，而不削弱主结论？',

    'board.no': '序号',
    'board.timeIn': '入点',
    'board.timeOut': '出点',
    'board.desc': '画面 / 动效 / 镜号',
    'board.desc.ph': '【画面】… / 【动效】… / 【镜号】V13-001',
    'board.narration': '口播台词',
    'board.narration.ph': '这一镜对应的口播，可直接念。',
    'board.assets': '素材编号',
    'board.evidence': '来源编号',
    'board.status': '状态',
    'shotStatus.todo': '待制作',
    'shotStatus.generating': '已生成',
    'shotStatus.done': '已合成',
    'board.add': '添加镜头',
    'board.summary': '{shots} 镜 · {seconds} 秒',
    'board.empty': '还没有分镜。可按粗剪脚本的段落逐条添加镜头。',
    'board.delete': '删除这一镜',

    'asset.code': '编号',
    'asset.kind': '类型',
    'asset.usage': '用途说明',
    'asset.source': '来源',
    'asset.file': '本地文件',
    'asset.status': '状态',
    'asset.add': '添加素材',
    'asset.empty': '还没有素材条目。可按《素材索引》的编号逐条登记。',
    'assetKind.video': '视频',
    'assetKind.image': '图片',
    'assetKind.chart': '图卡',
    'assetKind.ai': 'AI 生成',
    'assetKind.audio': '音频',
    'assetKind.news': '新闻',
    'assetStatus.todo': '待找',
    'assetStatus.downloaded': '已下载',
    'assetStatus.used': '已采用',
    'assetStatus.verify': '待核',

    'clip.code': '编号',
    'clip.file': '文件',
    'clip.start': '入点',
    'clip.end': '出点',
    'clip.use': '用途',
    'clip.add': '添加切片',
    'clip.empty': '还没有切片窗口。把精选片段与时间码登记在这里。',
    'clipUse.main': '正片',
    'clipUse.clip': '切片',
    'clipUse.cover': '封面',

    'voice.status': '状态',
    'voiceStatus.todo': '未录',
    'voiceStatus.trial': '试听',
    'voiceStatus.done': '已录',
    'voice.scriptVersion': '稿件版本',
    'voice.segment': '分段',
    'voice.file': '文件',
    'voice.seconds': '秒',
    'voice.note': '备注',
    'voice.add': '添加录音分段',
    'voice.total': '合计 {n} 秒',
    'voice.empty': '还没有录音分段。按录音软件导出的 wav 逐段登记。',

    // 分镜三轴 / 图表 / 时间 / 警告（0.6.0）
    'board.kind.data': '数字/图表',
    'board.kind.broll': '空镜/实景',
    'board.kind.icon': '意象/新闻',
    'board.kind.document': '文件/证据',
    'board.kind.diagram': '机制/时间线',
    'board.kind.portrait': '人物/引语',
    'board.kind.transition': '转场',
    'board.route.chart': '动态图表',
    'board.route.card': '图卡模板',
    'board.route.aiImage': 'AI 生图',
    'board.route.aiVideo': 'AI 视频',
    'board.route.stock': '素材库/实拍',
    'board.route.archive': '新闻原片',
    'board.route.screenshot': '原页截图',
    'board.nature.official': '公告/文件',
    'board.nature.media': '报道',
    'board.nature.report': '研报',
    'board.nature.data': '数据',
    'board.nature.social': '社媒',
    'board.nature.analysis': '作者分析',
    'board.nature.gap': '研究缺口',
    'board.nature.none': '未标性质',
    'board.kind': '内容类型',
    'board.route': '制作路线',
    'board.nature': '证据性质',
    'board.chart.stat': '单个数字',
    'board.chart.bar': '分类对比',
    'board.chart.line': '趋势',
    'board.chart.composition': '构成/占比',
    'board.chart.waterfall': '增减拆解',
    'board.chart.calendar': '到期/时间表',
    'board.chart.table': '明细表',
    'board.chart.needData': '待补数据',
    'board.chart.needDataHint': '补上口径、期间与来源后再填数值；不要把估算写成实测。',
    'board.chart.emptyPreview': '还没有数据点',
    'board.chart.empty': '还没有图表规格',
    'board.chart.add': '添加图表规格',
    'board.chart.remove': '删除图表',
    'board.chart.type': '图表类型',
    'board.chart.title': '图表标题',
    'board.chart.unit': '单位',
    'board.chart.period': '期间',
    'board.chart.source': '来源',
    'board.chart.status': '数据状态',
    'board.chart.ready': '有数据',
    'board.chart.label': '横轴/分类',
    'board.chart.value': '数值',
    'board.chart.display': '完整显示文本',
    'board.chart.increase': '增加',
    'board.chart.decrease': '减少',
    'board.chart.total': '合计',
    'board.chart.removePoint': '删除数据点',
    'board.chart.addPoint': '添加数据点',
    'board.chart.dataHintPh': '要补什么数据、去哪里找、期间与口径…',
    'board.size.wide': '远景',
    'board.size.medium': '中景',
    'board.size.close': '近景',
    'board.size.detail': '特写',
    'board.cam.static': '固定',
    'board.cam.push': '推',
    'board.cam.pull': '拉',
    'board.cam.pan': '摇',
    'board.cam.tilt': '俯仰',
    'board.cam.follow': '跟',
    'board.cam.zoom': '变焦',
    'board.granularity': '分镜粒度',
    'board.granularity.coarse': '粗（20—35 秒/组）',
    'board.granularity.normal': '标准（12—22 秒/组）',
    'board.granularity.fine': '细（6—12 秒/组）',
    'board.timing.estimate': '按字数估算',
    'board.timing.voice': '按配音对齐',
    'board.timing.manual': '手动时间码',
    'board.timing.mixed': '部分按配音',
    'board.none': '不指定',
    'board.tab.content': '内容',
    'board.tab.numbers': '数字/图表',
    'board.tab.evidence': '素材与证据',
    'board.shot': '镜头组',
    'board.status': '状态',
    'board.warnCount': '{n} 条警告',
    'board.section.stats': '{chars} 字 · {seconds} · {shots} 组',
    'board.section.coverage': '覆盖 {pct}%',
    'board.section.addShot': '添加镜头组',
    'board.section.generate': '生成本节',
    'board.section.refine': '按反馈重拟',
    'board.section.clear': '清空本节',
    'board.section.clearConfirm': '清空「{title}」的全部镜头组？可用 Ctrl+Z 撤销。',
    'board.section.jump': '跳到这一组',
    'board.section.feedbackPh': '例如：把 1.1 万亿做成独立数字卡；少用空镜；这一节再紧凑一点',
    'board.section.refineStart': '开始重拟',
    'board.section.noShots': '这一节还没有镜头组，可以先生成或手动添加。',
    'board.header.shots': '镜头组 {n}',
    'board.header.seconds': '总时长 {time}',
    'board.header.coverage': '覆盖 {pct}%',
    'board.header.offscreen': '数字 {n} 待上屏',
    'board.header.missingFindings': '{n} 条数据结论未上屏',
    'board.header.warnings': '{n} 条提醒',
    'board.action.generateAll': '重拟全部分镜',
    'board.action.generateMissing': '补齐缺失分镜',
    'board.action.align': '按配音对齐',
    'board.action.audit': '重新检查',
    'board.action.exportMd': '导出 Markdown',
    'board.action.exportCsv': '导出 CSV',
    'board.action.saveFolder': '保存到本期目录',
    'board.action.cancel': '取消生成',
    'board.filter.all': '全部',
    'board.filter.warn': '只看警告',
    'board.filter.none': '当前过滤下没有镜头',
    'board.banner.estimate': '时间码按 {rate} 字/分估算；录音后在配音页打点，回来一键对齐。',
    'board.banner.voice': '时间码已按配音对齐，总长 {time}。',
    'board.banner.mixed': '部分小节已按配音对齐，其余按字数估算。',
    'board.banner.audited': '审计已是最新',
    'board.banner.staleScript': '文案改过，建议重新对齐/重拟',
    'board.banner.staleVoice': '配音更新过，建议重新对齐',
    'board.generate.progress': '正在生成 {done}/{total} 节',
    'board.confirm.regenerate': '重新生成会替换这一范围已有的镜头组（可用 Ctrl+Z 撤销）。继续？',
    'board.empty.noScript': '先写完文案，再来拆镜头',
    'board.empty.noScriptBody': '分镜需要逐节口播稿；写完一节就可以先生成一节。',
    'board.empty.gotoScript': '去写文案',
    'board.empty.noSelection': '从左边选一个镜头组',
    'board.empty.noSelectionBody': '选中后在这里改旁白、画面、数字、图表、来源和提示词。',
    'board.orphans': '未挂到小节的镜头',
    'board.orphansHint': '这些镜头组对应的文案小节不在当前大纲里；可以删除或重新生成。',
    'board.noTargets': '没有可生成的文案小节',
    'board.needScript': '先写完文案大纲和逐节稿',
    'board.needFeedback': '先写一句重拟意见',
    'board.partialFailed': '有 {n} 节生成失败，已完成的节保留',
    'board.generated': '分镜生成完成，正在对齐并检查',
    'board.cancelled': '已取消生成，完成的节已保留',
    'board.generateFailed': '分镜生成失败',
    'board.sectionGenerated': '生成分镜',
    'board.aligned': '按配音对齐时间码',
    'board.audited': '重新检查分镜',
    'board.alignedDone': '已对齐：总长 {time}',
    'board.exportSaved': '已保存到 {path}',
    'board.exportFailed': '保存失败：{msg}',
    'board.detail.time': '修改时间码',
    'board.detail.narration': '旁白',
    'board.detail.narrationHint': '在文案中的位置：第 {start}—{end} 字',
    'board.detail.narrationEmpty': '（旁白未填）',
    'board.detail.noScreen': '（无上屏文字）',
    'board.detail.visual': '画面与切点',
    'board.detail.visualPh': '① 白宫外景 3s → ② 记者会原片 2s → ③ 问题卡；写清每幅拍什么',
    'board.detail.motion': '动效/运镜',
    'board.detail.audio': '声音提示',
    'board.detail.shotSize': '景别',
    'board.detail.camera': '运镜',
    'board.detail.visualGroup': '复用画面组',
    'board.detail.note': '备注',
    'board.detail.onScreenText': '完整上屏文字',
    'board.detail.onScreenPh': '1.1 万亿美元｜算力相关债务规模｜2026｜来源 F01',
    'board.detail.numbers': '数字表',
    'board.detail.numbersHint': '口播里的金额/百分比/数量必须在这里或图表里完整出现。',
    'board.detail.chart': '图表规格',
    'board.detail.chartHint': '数字由规格决定；没有数据就标待补数据。',
    'board.detail.evidence': '证据编号',
    'board.detail.assetCodes': '素材编号',
    'board.detail.sourceNote': '来源与证据性质说明',
    'board.detail.sourceNotePh': '如：公告原页；资料画面，不表示事件当晚；作者分析…',
    'board.detail.prompt': 'AI / 图表提示词',
    'board.detail.promptPh': '中文：主体、构图、光线、运镜、时长、16:9、风格、负面词；不生成真实人物。',
    'board.detail.negative': '负面提示词',
    'board.detail.assetHint': '素材检索建议',
    'board.detail.assetHintPh': '检索：白宫外景 2026；优先通讯社/官方画面',
    'board.detail.copyPrompt': '复制提示词',
    'board.detail.copyAssetHint': '复制检索建议',
    'board.num.label': '指标',
    'board.num.value': '数值',
    'board.num.unit': '单位',
    'board.num.period': '期间',
    'board.num.display': '完整显示',
    'board.num.evidence': '证据',
    'board.num.remove': '删除数字',
    'board.num.empty': '还没有结构化数字；口播数字也要在这里登记。',
    'board.num.add': '添加数字',
    'board.warn.number_offscreen': '数字未上屏',
    'board.warn.number_unsourced': '数字无来源',
    'board.warn.finding_not_on_screen': '数据结论未上屏',
    'board.warn.chart_need_data': '图表待补数据',
    'board.warn.chart_value_unsourced': '图表数值无来源',
    'board.warn.chart_value_mismatch': '图表数值与来源不一致',
    'board.warn.chart_empty': '图表没有数据点',
    'board.warn.chart_unsourced': '图表没有来源',
    'board.warn.chart_meta_missing': '图表缺单位/期间',
    'board.warn.narration_missing': '旁白不在文案里',
    'board.warn.coverage_gap': '文案有未覆盖段落',
    'board.warn.no_visual': '没有画面描述',
    'board.warn.unknown_evidence': '未知证据编号',
    'board.warn.unknown_asset': '未知素材编号',
    'board.warn.source_missing': '缺来源备注',
    'board.warn.data_empty': '数字镜头为空',
    'board.warn.missing_nature': '未标证据性质',
    'board.warn.shot_short': '镜头组过短',
    'board.warn.shot_long': '镜头组过长',
    'board.warn.orphan_shot': '镜头组未挂小节',
    'board.warn.orphan_shots': '有未挂小节的镜头',
    'board.warn.voice_total_mismatch': '配音总长与分节不一致',
    'board.help.button': '分类说明',
    'board.help.title': '镜头三轴：内容 / 路线 / 证据性质',
    'board.help.rules': '数字必须完整上屏；本节应挂的数值结论即使不念也要有数据镜头；真人/政府优先新闻原片，AI 只做象征物；作者分析必须标 analysis，不伪造文件、会议、台词与现场。',
    'board.help.kind.data': '金额、比例、趋势、排名；数字由图表规格保证',
    'board.help.kind.broll': '换气、地理、行业氛围；不承载数字与论证',
    'board.help.kind.icon': '国家、政府、机构、人物、历史、文化符号',
    'board.help.kind.document': '公告、财报、法案、研报、网页原页',
    'board.help.kind.diagram': '机制、关系、流程、时间线',
    'board.help.kind.portrait': '人物身份、职务、一句原话',
    'board.help.kind.transition': '章节切换与时间跳跃，≤1.5 秒',
    'board.help.route.chart': '动态图表/图卡，数字由规格决定',
    'board.help.route.card': '图卡模板：机制图、人物卡、转场',
    'board.help.route.aiImage': 'AI 生图，只做象征物/背景',
    'board.help.route.aiVideo': 'AI 视频，空镜/氛围，不画数字',
    'board.help.route.stock': '素材库/实拍空镜',
    'board.help.route.archive': '新闻原片/官方图片，真人优先',
    'board.help.route.screenshot': '文件/网页原页截图 + 高亮',
    'board.help.nature.official': '公告/文件原文',
    'board.help.nature.media': '媒体报道，保留「据 X 报道」',
    'board.help.nature.report': '研报观点',
    'board.help.nature.data': '数据/统计口径',
    'board.help.nature.social': '社媒，不能当事实',
    'board.help.nature.analysis': '作者分析，不能伪装成事实',
    'board.help.nature.gap': '研究缺口，明确标缺什么',
    'voice.mode.single': '单条录音打点',
    'voice.mode.segments': '分段录音',
    'voice.missing': '缺稿',
    'voice.pickAudio': '选择/拖入录音',
    'voice.markStart': '用当前时间作起点',
    'voice.playFrom': '从本节播放',
    'voice.saveTiming': '保存配音时间点',
    'voice.needAudioDuration': '先拖入录音或填总长，才能按字数分配',
    'voice.audioLoaded': '记录录音时长',
    'voice.needScript': '还没有配音稿；先写完文案',
    'voice.lockVersion': '锁定稿件版本',
    'voice.versionLocked': '已把当前稿件版本写入配音',
    'voice.rate': '语速（字/分）',
    'voice.refresh': '刷新配音稿',
    'voice.downloadScript': '下载配音稿',
    'voice.saveToFolder': '保存到本期目录',
    'voice.gotoBoard': '去分镜 →',
    'voice.gotoAudio': '上传录音 ↓',
    'voice.scriptChanged': '配音稿在录音后改过；时间点可能不再对应，请重新核对。',
    'voice.scriptTitle': '配音稿',
    'voice.scriptHint': '只读；引用标记和 Markdown 已去掉，可直接念。',
    'voice.copyAll': '复制全部',
    'voice.loading': '正在整理配音稿…',
    'voice.noScript': '还没有可录的配音稿',
    'voice.noScriptBody': '先在文案阶段写出口播大纲和逐节稿。',
    'voice.gotoScript': '去写文案',
    'voice.sectionEmpty': '（本节还没有稿）',
    'voice.timingTitle': '录音与分节',
    'voice.timingHint': '录音只在浏览器本地播放，不上传；只保存文件名、时长与时间点。',
    'voice.noAudio': '还没有录音文件（可先手动填时长）',
    'voice.autoDistribute': '按字数均分',
    'voice.audioTotal': '录音总长（秒）',
    'voice.audioNotSaved': '刷新页面后需重新拖入录音；时间点不会丢。',
    'voice.segmentsHint': '分段录音：每节挂一个文件，自动读时长并累加起点。',
    'voice.pickAudioFirst': '先拖入整条录音，才能播放',
    'voice.markHint': '播放录音，在每节开头点「用当前时间作起点」；最后一节会自动用录音总长收尾。',
    'voice.unassigned': '未分配的录音片段',
    'voice.unassignedHint': '旧数据或改了文案后没挂上的段；选一个小节把它接进去。',
    'voice.assignNone': '选择小节',
    'voice.assign': '把录音片段挂到小节',
    'voice.totalChars': '{n} 字',
    'voice.estimateTotal': '预计 {time}',
    'voice.markedTotal': '已排 {time}',
    'voice.totalDelta': '差值 {value}',
    'voice.chars': '{n} 字',
    'voice.estimate': '预计 {time}',
    'voice.delta': '差值 {value}',
    'voice.currentTime': '当前 {time} / {total}',
    'voice.saved': '已保存到 {path}',
    'voice.saveFailed': '保存失败：{msg}',
    'voice.audioSaved': '已记录：{name}',
    'voice.fingerprint': '录音对应稿件指纹：{code}',
    'voice.currentScript': '当前配音稿：{version} · {code}',


    'publish.platform': '平台',
    'publish.at': '发布时间',
    'publish.url': '作品链接',
    'publish.cover': '封面',
    'publish.review': '送审',
    'publish.review.none': '无',
    'publish.review.sponsor': '广告 / 商单',
    'publish.metrics': '发布后数据',
    'publish.note': '备注',
    'metric.views': '播放',
    'metric.likes': '点赞',
    'metric.comments': '评论',
    'metric.coins': '投币',
    'metric.favorites': '收藏',
    'metric.shares': '分享',

    'versions.title': '版本历史',
    'versions.empty': '还没有存档。点「存档当前版本」保存一份快照。',
    'versions.save': '存档当前版本',
    'versions.labelPh': '版本说明（如「定稿前」）',
    'versions.defaultLabel': '存档',
    'versions.restore': '恢复',
    'versions.restoreConfirm': '用「{label}」覆盖当前内容？当前内容会先自动存档一份。',
    'versions.at': '存档于 {time}',
    'versions.size': '{n} KB',
    'versions.loading': '读取中…',

    'import.title': '扫描导入历史期',
    'import.root': '扫描目录',
    'import.scan': '开始扫描',
    'import.scanning': '正在扫描…',
    'import.selectRecent': '最近 10 期',
    'import.selectAll': '全选',
    'import.selectNone': '清空',
    'import.selected': '已选 {n} 期',
    'import.confirm': '导入所选',
    'import.empty': '该目录下没有找到期目录。',
    'import.exists': '已在工作台',
    'import.error': '扫描失败：{msg}',
    'import.hint': '只读取目录与文件名，不会修改原文件。',
    'import.episodes': '期',
    'import.files': '图片 {i} · 视频 {v} · 音频 {a} · 文案 {d}',
    'import.hasXlsx': '有文案表',
    'import.hasMd': '有文稿',
    'import.truncated': '目录超过 400 个，只列出前 400 个。',
    'import.errors': '有 {n} 个目录读取不完整，详见目录卡。',

    'new.title': '新建一期',
    'new.titleField': '期标题',
    'new.titlePh': '例如：一份季报里的三个反常',
    'new.date': '日期',
    'new.folder': '期目录（可选）',
    'new.folder.none': '未选择',
    'new.platforms': '平台',
    'new.create': '创建',
    'new.invalid': '请先填写期标题。',

    'toast.savedVersion': '已存档',
    'toast.restored': '已恢复',
    'toast.deleted': '已删除',
    'toast.copied': '已复制',
    'toast.imported': '已导入 {n} 期',
    'toast.exported': '已导出 Markdown',
    'toast.linked': '已绑定目录',
    'toast.scanned': '目录已扫描',
    'toast.error': '出错了：{msg}',
    'toast.unsupported': '当前环境不支持目录选择，请手动粘贴路径。',

    'misc.loading': '正在加载工作台…',
    'misc.offline': '无法连接工作台服务，改动暂存在本机缓存。',
    'misc.none': '未填写',
    'misc.untitled': '未命名',
    'misc.copiedTip': '已复制路径',
    'misc.total': '合计',
    'misc.month': '{y} 年 {m} 月',
    'misc.prevMonth': '上个月',
    'misc.nextMonth': '下个月',
    'misc.today': '回到今天',
    'misc.weekday.1': '一',
    'misc.weekday.2': '二',
    'misc.weekday.3': '三',
    'misc.weekday.4': '四',
    'misc.weekday.5': '五',
    'misc.weekday.6': '六',
    'misc.weekday.0': '日',
    'misc.exportTable': '生成于财经自媒体工作台',

    /* 研究阶段 */
    'stage.research': '研究',
    'research.subtitle': '可编辑的研究大纲 + 三类资料 + 结论与引用，最后写成研究稿（不是口播）',
    'research.goalTitle': '研究标题',
    'research.goalQuestion': '核心问题',
    'research.goalScope': '范围与边界',
    'research.goalSuccess': '完成标准',
    'research.goalTitle.ph': '这份研究要回答什么，一句话',
    'research.goalQuestion.ph': '要回答的主问题（可以被推翻的那种）',
    'research.goalScope.ph': '只研究什么、不研究什么',
    'research.goalSuccess.ph': '拿到什么证据算研究完成',
    'research.outline': '研究大纲',
    'research.outlineHint': '每节一个可判定是否回答的问题；大纲可随时手改，也可以让 AI 生成后按反馈反复修订。',
    'research.generateOutline': '生成大纲',
    'research.regenOutline': '重新生成',
    'research.refineOutline': '按反馈改大纲',
    'research.outlineFeedbackPh': '例如：删掉政策那一节，把「董事会为什么改主意」拆成两节，补一个反方视角',
    'research.outlineLoading': '正在生成研究大纲…',
    'research.outlineNeedFirst': '还没有大纲：先直接生成一版，再按反馈修改',
    'research.outlineDone': '大纲已更新（{n} 节）',
    'research.outlineEmpty': '还没有研究大纲。可以先手写几节，或点「生成大纲」让 AI 按选题和多视角搭一版。',
    'research.outlineRestore': '恢复此稿',
    'research.outlineRestored': '已切到第 {n} 稿大纲',
    'research.outlineHistory': '大纲历史稿',
    'research.outlineVersion': '大纲 v{v}',
    'research.angles': '研究视角',
    'research.gaps': '资料缺口',
    'research.gapsEmpty': '还没有发现缺口。',
    'research.addSection': '加一节',
    'research.sectionTitle.ph': '这一节要回答的问题',
    'research.sectionNote.ph': '要查什么、怎么算回答清楚',
    'research.sectionQueries': '检索词',
    'research.sectionQuery.ph': '检索词（可留空）',
    'research.moveUp': '上移',
    'research.moveDown': '下移',
    'research.deleteSection': '删除这一节',
    'research.sectionNeedTitle': '先写小节标题',
    'research.outlineReply': '研究员建议',
    'research.outlineChange': '本稿改动',
    'research.changeLatest': '最新一稿',
    'research.changeFirst': '首版',
    'research.materials': '资料收件箱',
    'research.materialsHint': '三类来源：网页链接 / 摘抄段落 / 上传文件。Host 会把内容下载或复制到本期目录的「研究资料」里，并生成本地索引。',
    'research.materialUrl': '网页链接',
    'research.materialExcerpt': '摘抄段落',
    'research.materialFile': '上传文件',
    'research.urlPh': '每行一个链接，例如 https://www.sec.gov/…',
    'research.urlNotePh': '备注（可选）：这份链接为什么重要',
    'research.excerptTitlePh': '标题（可选）',
    'research.excerptTextPh': '把原文段落粘贴到这里；保留原文措辞，方便后面逐字引用',
    'research.excerptNotePh': '备注（可选）',
    'research.fileNotePh': '备注（可选）：这批文件是什么',
    'research.pickFiles': '选择文件',
    'research.dropHint': '也可以把文件拖到这里（支持 txt/md/csv/html/docx/xlsx/pptx/pdf 等）',
    'research.filesSelected': '已选择 {n} 个文件：{names}',
    'research.addMaterial': '加入资料库',
    'research.materialLoading': '正在保存 / 抓取资料…',
    'research.materialEmpty': '还没有资料。先丢一份进来，AI 才有东西可提炼。',
    'research.materialAdded': '已加入 {n} 份资料',
    'research.materialSkipped': '{n} 份资料已存在，跳过',
    'research.materialFailed': '{n} 份失败',
    'research.materialNoop': '没有新增资料',
    'research.materialTrashed': '资料已移到「研究资料/_删除」',
    'research.materialRemoved': '资料已从工作台移除',
    'research.removeMaterial': '删除资料',
    'research.removeConfirm': '删除资料「{title}」？文件会移到本地 _删除 文件夹，不会真的删掉。',
    'research.viewText': '看正文',
    'research.textEmpty': '这条资料没有本地正文。',
    'research.chars': '字数',
    'research.code': '编号',
    'research.materialTitle': '标题',
    'research.materialKind': '类型',
    'research.materialStatus': '状态',
    'research.materialSection': '归类',
    'research.materialFrom': '来源',
    'research.sectionAll': '不归类',
    'research.addToSection': '归到小节',
    'research.folder': '本地文件夹',
    'research.folderHint': '资料与大纲、研究稿都保存在本期目录；工作台只写「研究资料」「研究」两个子目录。',
    'research.folderNotBound': '本期还没绑定期目录，资料先存到工作台数据目录。绑定期目录后新资料会自动落到期目录里。',
    'research.folderCounts': '网页 {url} · 摘抄 {excerpt} · 文件 {file} · 笔记 {notes}',
    'research.notesFiles': '研究笔记',
    'research.refreshFolder': '刷新目录',
    'research.lastReply': '研究员的回话',
    'research.findings': '结论与引用',
    'research.findingsHint': '按小节从资料里提炼事实，每条都带来源编号和原文引文；引文没能在原文里逐字定位的会自动降为待核。',
    'research.runFindings': '提炼全部小节',
    'research.runSection': '提炼这一节',
    'research.findingsLoading': '正在读资料、提炼结论…',
    'research.findingsDone': '提炼出 {n} 条结论',
    'research.needOutline': '先在研究大纲里加几节',
    'research.findingEmpty': '还没有提炼出结论。丢入资料后点「提炼全部小节」。',
    'research.finding': '结论',
    'research.findingPh': '一条可引用的事实或结论',
    'research.noSection': '未归类',
    'research.confidence': '置信度',
    'research.status': '核对状态',
    'research.sourceCode': '来源',
    'research.quote': '原文引文',
    'research.quoteUnverified': '引文未能在资料原文中定位，已降为待核',
    'research.note': '口径 / 备注',
    'research.deleteFinding': '删除结论',
    'research.editFinding': '修改结论',
    'research.findingEdit': '编辑',
    'research.findingDone': '完成',
    'research.webSearch': '联网补充',
    'research.webSearchHint': '打开后会按小节检索词搜索、抓取网页并自动存进资料库（需要 DSH 配置搜索提供方）。',
    'research.searchQueryPh': '自定义检索词（可留空，留空则用大纲里的检索词）',
    'research.focusAll': '全部小节',
    'research.focusSection': '只研究这一节',
    'research.conflicts': '矛盾与差异',
    'research.gapsFound': '这轮发现的缺口',
    'research.findingsReply': '研究员的回话',
    'research.sectionDone': '已研究',
    'research.sectionPending': '待研究',
    'research.draft': '研究稿',
    'research.draftHint': '把结论写成一份可核查的研究备忘：结论先行、分节论证、数据表、反方与边界、引用清单。不是口播稿。',
    'research.generateDraft': '写研究稿',
    'research.regenDraft': '重新生成',
    'research.refineDraft': '按反馈改稿',
    'research.draftFeedbackPh': '例如：主结论太弱，把「治理风险」和「政策压力」分开下结论；补一张数据表；反方那节要给出可证伪条件',
    'research.draftLoading': '正在写研究稿…',
    'research.draftDone': '研究稿已更新，并保存到本地「研究」目录',
    'research.draftEmpty': '还没有研究稿。先提炼结论，再点「写研究稿」。',
    'research.needFindings': '先提炼结论，再写研究稿',
    'research.draftNeedFirst': '还没有上一版研究稿，先直接生成一版',
    'research.needDraft': '还没有研究稿',
    'research.depth': '篇幅',
    'research.thesis': '主结论',
    'research.conclusions': '结论清单',
    'research.adoptConclusion': '回填到选题',
    'research.conclusionAdopted': '已把结论回填到选题',
    'research.citations': '引用清单',
    'research.openQuestions': '未解问题',
    'research.coverage': '覆盖情况',
    'research.coverage.answered': '已回答',
    'research.coverage.partial': '部分回答',
    'research.coverage.missing': '未回答',
    'research.draftHistory': '历史稿',
    'research.draftRestore': '恢复此稿',
    'research.draftRestored': '已恢复历史研究稿',
    'research.draftRecovered': '已从本地文件恢复上次生成的研究稿（上次生成时页面刷新/宿主重载，结果没存进工作台）',
    'research.draftReply': '研究员的回话',
    'research.draftWarnings': '引用校验提示',
    'research.draftVersion': '研究稿第 {n} 版',
    'research.exportDraft': '导出 Markdown',
    'research.openFolder': '本地目录',
    'research.folderOpenHint': '资料、索引、大纲和研究稿都在这个目录里，可以直接在资源管理器里看。',
    'research.outlineSaved': '大纲已同步到本地',
    'research.draftSaved': '研究稿已保存到本地',
    'context.research': '研究结论',
    'context.researchBack': '回到研究',
    'overview.research': '研究',
    'overview.sections': '大纲小节',
    'overview.materials': '资料',
    'overview.findings': '结论',
    'overview.thesis': '主结论',
    'sectionKind.question': '问题',
    'sectionKind.background': '背景',
    'sectionKind.data': '数据',
    'sectionKind.policy': '政策',
    'sectionKind.company': '公司',
    'sectionKind.industry': '产业',
    'sectionKind.view': '观点',
    'sectionKind.risk': '风险/反方',
    'sectionStatus.open': '待研究',
    'sectionStatus.doing': '进行中',
    'sectionStatus.done': '已完成',
    'sectionStatus.cut': '已删',
    'priority.high': '高',
    'priority.normal': '中',
    'priority.low': '低',
    'materialKind.url': '网页',
    'materialKind.excerpt': '摘抄',
    'materialKind.file': '文件',
    'materialTab.url': '网页链接',
    'materialTab.excerpt': '摘抄段落',
    'materialTab.file': '上传文件',
    'materialStatus.ok': '已就绪',
    'materialStatus.partial': '部分解析',
    'materialStatus.unparsed': '未解析',
    'materialStatus.failed': '失败',
    'confidence.high': '高',
    'confidence.medium': '中',
    'confidence.low': '低',
    'findingStatus.todo': '待核',
    'findingStatus.verified': '已核实',
    'findingStatus.doubt': '存疑',
    'depth.brief': '简要',
    'depth.normal': '标准',
    'depth.deep': '深入',
    'research.depthHint': '简要约 2000 字，标准约 6000 字，深入约 20000 字（按大纲分节生成）',
    'research.deepNotice': '深入版会按研究大纲逐节写正文，再用信息表统一装配结论、数据表、反方与引用清单（约 3—8 分钟），请勿关闭页面或重复点击。',
    'research.quoteVerified': '引文已校验',
    'research.openSource': '打开来源',
    'research.addSectionHint': '把研究问题拆到可以逐条查证的程度。',
    'research.needModel': '先在设置里配置模型',
    'research.model': '研究 AI 模型',
    'research.modelHint': '研究阶段所有 AI 动作（大纲 / 整理 / 摘要 / 提炼 / 研究稿）都用这个模型；可在任意面板切换，默认跟随 DSH 设置。',
    'research.modelHintShort': '模型额度用完或不可用时，在这里换一个再重试。',
    'research.modelSwitchHint': '如果是模型额度用完 / 不可用，在这里切换模型后重试：',
    'research.pingModel': '测试模型',
    'research.pinging': '测试中…',
    'research.pingOk': '模型可用：{model} · {ms}ms · 回复 {text}',
    'research.pingToolOk': '模型可用，结构化提交（工具调用）正常：{model} · {ms}ms',
    'research.pingToolWarn': '模型可用，但这次没走工具调用（会退回文本 JSON，容易格式出错，建议换一个模型）：{model}',
    'research.pingFail': '模型不可用：{msg}',
    'research.needUrl': '先贴一个网页链接',
    'research.needExcerpt': '先把要摘抄的段落粘贴进来',
    'research.needFile': '先选择要上传的文件',
    'research.findingsFeedbackPh': '可选：告诉 AI 这一轮要挖什么，例如「把 2024 和 2025 的口径分开」「找一条反例」',
    'research.nextTitle': '研究',
    'research.nextHint': '选题定了，下一步把问题拆成大纲、丢资料、提炼结论',
    'research.nextBody': '研究阶段不再分「数据 / 资料 / 研报」三块，而是：可编辑大纲 + 三类资料（网页链接 / 摘抄段落 / 文件）+ 结论与引用，最后写成研究稿。',
    'research.open': '进入研究',
    'research.outlineRefine': '按反馈改大纲',
    'research.draftRefine': '按反馈改稿',
    'research.url': '链接',
    'research.organize': 'AI 整理资料',
    'research.organizing': '正在整理资料…',
    'research.organized': '已整理 {n} 份资料',
    'research.organizeEmpty': '资料库还是空的，先丢资料',
    'research.reliability': '来源性质',
    'research.fileTooBig': '这些文件超过 12MB，请拆分或改用摘抄：{names}',
    'research.fixMaterials': '修复资料文件',
    'research.repaired': '已修复 {n} 份资料的扩展名并重新抽取正文',
    'research.digestMissing': '生成摘要（{n} 份）',
    'research.digesting': '正在生成摘要：{done}/{total} {code}',
    'research.digestOne': '生成摘要（分段精读）',
    'research.digestBadge': '摘要 {n} 段',
    'research.digestBadgePartial': '摘要 {n} 段（覆盖部分）',
    'research.digestPartialTip': '文件过长，摘要只覆盖前面部分；完整正文可在「看正文」里读。',
    'research.digestCancelled': '已因切换模型取消摘要任务；请重新点「生成摘要」用新模型继续',
    'research.digestOnly': '只用有摘要的资料（推荐，prompt 更短更稳）',
    'research.digestDone': '已生成 {n} 份资料摘要',
    'research.digestDoneFailed': '摘要生成：成功 {ok} 份，失败 {failed} 份',
    'research.digestNothing': '所有长资料都已有摘要',
    'research.digestingBusy': '摘要任务正在进行，稍后再试',
    'research.digestError': '摘要生成失败：{msg}',
    'research.digestHint': '研究时先读摘要挑选分段，只精读用得到的地方；下面是全文。',
    'research.dataPoints': '数据指向',
    'research.segments': '分段',
    'research.selectionInfo': '本轮先读摘要，挑出 {segments} 个分段精读（{chars} 字）',
    'research.selectionGaps': '摘要显示还缺',

    /* ---------- 0.7.0 大纲阶段 ---------- */
    'stage.outline': '大纲',
    'phase.outline': '大纲',
    'boardCol.outline': '大纲',
    'outline.title': '本期大纲',
    'outline.subtitle': '先把这一期讲什么、按什么顺序讲定下来；文案阶段直接按这里的小节写。',
    'outline.stats': '{n} 节 · 目标 {chars} 字 · 参考 {refs} 条',
    'outline.baseTitle': '全片主张与开场',
    'outline.baseHint': '一句话主张决定整期取舍；开场策略只写前 30 秒怎么抓人。',
    'outline.thesis': '全片主张',
    'outline.thesisPh': '这期视频要让观众带走的一句话判断。',
    'outline.hook': '开场策略',
    'outline.hookPh': '前 30 秒用什么画面 / 问题 / 反差抓住观众。',
    'outline.sectionsTitle': '章节',
    'outline.addSection': '加一节',
    'outline.addSectionHint': '改完大纲再回文案；已写的小节稿按小节保留。',
    'outline.addSectionManual': '手写一节',
    'outline.emptyTitle': '先把这一期的大纲梳理出来',
    'outline.emptyBody': '让 AI 按选题梳理一版章节骨架，或者自己手写第一版。文案阶段会直接按这些小节写作。',
    'outline.generate': 'AI 梳理大纲',
    'outline.regen': '重新梳理大纲',
    'outline.generating': '正在梳理…',
    'outline.refine': '按反馈修改',
    'outline.feedbackPh': '告诉 AI 这版大纲哪里不对：节奏、顺序、删哪节、加哪节…',
    'outline.needFeedback': '先写一句想怎么改大纲',
    'outline.needFirst': '先有一版大纲，才能按反馈修改',
    'outline.done': '已梳理出 {n} 节大纲',
    'outline.droppedRefs': '有 {n} 个参考编号不在本期参考资料里，已忽略',
    'outline.aiTitle': 'AI 大纲助手',
    'outline.aiHint': '只出结构，不写正文',
    'outline.aiIntro': 'AI 会根据选题和下面的参考资料梳理章节；改完随时可以继续按反馈调整。',
    'outline.aiUnavailable': '当前宿主没有可用的 AI 模型，先手动写大纲。',
    'outline.replyLabel': 'AI 说明',
    'outline.changeLabel': '本版变化',
    'outline.history': '历史大纲',
    'outline.restore': '恢复这版',
    'outline.restored': '已恢复第 {n} 版大纲（逐节稿保留）',
    'outline.status.open': '待写',
    'outline.status.doing': '在写',
    'outline.status.done': '写完',
    'outline.status.cut': '不用',
    'outline.sectionTitlePh': '小节标题',
    'outline.sectionBriefPh': '这一节必须完成什么、推进到哪一步',
    'outline.sectionPointsPh': '按回车加一个必须讲到的点',
    'outline.pointAddPh': '再加一个要点',
    'outline.targetChars': '目标字数',
    'outline.moveSection': '调整小节顺序',
    'outline.moveUp': '上移',
    'outline.moveDown': '下移',
    'outline.deleteSection': '删除这一节',
    'outline.untitledSection': '未命名小节',
    'outline.collapse': '收起',
    'outline.expand': '展开',
    'outline.sectionRefs': '本节参考',
    'outline.noRefs': '还没有参考资料；在右侧「参考资料」里加一条',
    'outline.refsTitle': '参考资料',
    'outline.refsHint': '可选：链接 / 摘抄 / 备注，只给 AI 当事实参考，不建资料库。',
    'outline.refsEmpty': '还没有参考资料。可以先贴一条链接抓正文，或直接写一段摘抄。',
    'outline.refUrlPh': '粘贴网页链接…',
    'outline.refFetch': '抓取正文',
    'outline.refFetching': '抓取中…',
    'outline.refFetchFailed': '抓取失败：{msg}',
    'outline.refChars': '{n} 字',
    'outline.refSave': '存为参考',
    'outline.refManualTitlePh': '摘抄 / 备注标题（可选）',
    'outline.refManualTextPh': '把要参考的段落、数据或备注贴在这里',
    'outline.refManualEmpty': '先写标题或正文',
    'outline.refAddManual': '添加摘抄',
    'outline.refAdded': '已添加参考',
    'outline.addRef': '添加参考',
    'outline.refTitlePh': '参考标题',
    'outline.refTextPh': '参考正文（可编辑）',
    'outline.refUntitled': '未命名参考',
    'outline.refExpand': '编辑这条参考',
    'outline.removeRef': '删除这条参考',
    'outline.refKind.url': '链接',
    'outline.refKind.excerpt': '摘抄',
    'outline.refKind.note': '备注',
    'outline.written': '已写 {n} 字',
    'outline.writtenHint': '文案阶段已经写了这一节的一部分',
    'outline.toScript': '去写文案',
    'outline.open': '进入大纲阶段',
    'outline.nextTitle': '下一步：梳理大纲',
    'outline.nextHint': '把选题变成章节骨架；文案阶段直接照着写。',
    'outline.nextBody': '大纲只有一份：在这里定章节和要点，写文案时逐节展开；不用再单独拟口播大纲。',
    'context.outline': '大纲主张',
    'context.outlineBack': '回大纲',
    'overview.outline': '大纲',
    'overview.refs': '参考资料',
    'overview.targetChars': '目标字数',
    'script.navTitle': '大纲导航',
    'script.navHint': '点小节切换写作；字数是已写 / 目标。',
    'script.navSummary': '{n} 节 · 目标 {target} 字 · 参考 {refs} 条',
    'script.navChars': '{n} / {target}',
    'script.navCharsNoTarget': '{n} 字',
    'script.navProgress': '进度 {n}/{total}',
    'script.addInOutline': '加节（回大纲）',
    'script.toOutline': '回大纲调整',
    'script.prevSection': '上一节',
    'script.nextSection': '下一节',
    'script.needOutlineTitle': '还没有大纲',
    'script.needOutlineBody': '先去大纲阶段把章节梳理出来，这里就会直接按小节写作。',
    'script.goOutline': '去大纲梳理',
    'script.sectionRefsLabel': '本节参考',
    'script.noRefs': '还没有参考资料；可以在大纲阶段添加，或让 AI 联网查证。',
    'script.contextStats': '{refs} 条参考 · {sections} 节大纲',
    'script.refsFromOutline': '参考来自大纲阶段的「参考资料」。',
  },
  en: {
    'app.title': 'Finance media desk',
    'app.subtitle': 'One production line per episode, from topic to publish',
    'app.sidebar': 'Finance media desk',
    'view.projects': 'Projects',
    'view.board': 'Board',
    'view.schedule': 'Schedule',

    'action.new': 'New episode',
    'action.import': 'Import',
    'action.save': 'Save',
    'action.cancel': 'Cancel',
    'action.confirm': 'Confirm',
    'action.delete': 'Delete',
    'action.close': 'Close',
    'action.refresh': 'Refresh',
    'action.copy': 'Copy',
    'action.add': 'Add',
    'action.retry': 'Retry',
    'action.undo': 'Undo',
    'action.redo': 'Redo',
    'action.more': 'More',
    'action.pickFolder': 'Choose folder',

    'save.saving': 'Saving…',
    'save.saved': 'Saved',
    'save.error': 'Save failed, click to retry',
    'save.offline': 'Desk service unavailable',
    'save.pending': 'Unsaved changes',
    'save.conflict': 'Another window saved first; this window overwrote it',
    'save.conflictTitle': 'Another window saved this desk',
    'save.conflictHint': 'Load the server version, or overwrite it with this window explicitly.',
    'save.loadServer': 'Load server version',
    'save.useLocal': 'Overwrite with this window',
    'save.reconnect': 'Reconnect',
    'save.overwriteWarning': 'This window overwrote the server',
    'save.offlineHint': 'While the service is unavailable, changes go to a local cache only; reconnect to overwrite the server.',

    'list.search': 'Search title, topic, number…',
    'list.filter.all': 'All',
    'list.filter.progress': 'In progress',
    'list.filter.scheduled': 'To publish',
    'list.filter.published': 'Published',
    'list.filter.sponsored': 'Sponsored',
    'list.empty.title': 'No episodes yet',
    'list.empty.body': 'Import existing episode folders, or create one from a topic.',
    'list.empty.import': 'Import episodes',
    'list.empty.new': 'New episode',
    'list.count': '{n} episodes',
    'list.progress': '{n}/{total}',
    'list.sponsor': 'Sponsored',
    'list.noMatch': 'No matching episodes',
    'list.delete': 'Delete episode',
    'list.stage': 'Now: {stage}',

    'detail.titlePh': 'Episode title',
    'detail.episode': 'Ep. {n}',
    'detail.date': 'Date',
    'detail.platforms': 'Platforms',
    'detail.publishAt': 'Publish at',
    'detail.publishStatus': 'Status',
    'detail.publishStatus.draft': 'Not scheduled',
    'detail.publishStatus.scheduled': 'Scheduled',
    'detail.publishStatus.published': 'Published',
    'detail.sponsor': 'Sponsored',
    'detail.flag': 'Priority',
    'detail.more': 'More',
    'detail.duplicate': 'Duplicate',
    'detail.archive': 'Snapshot',
    'detail.versions': 'Versions',
    'detail.export': 'Export Markdown',
    'detail.deleteProject': 'Delete episode',
    'detail.deleteConfirm': 'Delete "{title}"? This cannot be undone (snapshots stay on disk).',
    'detail.folder': 'Folder',
    'detail.folder.none': 'No folder bound. Pick one in More, or when creating.',
    'detail.folder.scan': 'Rescan',
    'detail.folder.scanning': 'Scanning…',
    'detail.overview': 'At a glance',
    'overview.words': 'Script',
    'overview.parts': 'Parts',
    'overview.shots': 'Shots',
    'overview.assets': 'Assets',
    'overview.voice': 'Voice',
    'overview.countdown': 'To publish',
    'overview.days': '{n}d',
    'overview.today': 'Today',
    'overview.overdue': '{n}d late',
    'overview.unscheduled': 'Unscheduled',
    'overview.seconds': '{n}s',
    'detail.prev': 'Previous stage',
    'detail.next': 'Next stage',
    'detail.markDone': 'Mark done',
    'detail.markUndo': 'Mark undone',
    'detail.scanHint': 'Reads folder and file names only; never modifies files.',
    'detail.docs': 'Documents',
    'detail.subdirs': 'Subfolders',
    'detail.noDocs': 'No documents found in this folder.',
    'detail.chooseFolder': 'Choose folder',
    'detail.clearFolder': 'Unbind folder',
    'detail.folder.bind': 'Bind',
    'detail.folder.clear': 'Unbind',
    'detail.folder.ph': 'Paste the episode folder path, e.g. D:\\Videos\\20261114 Title',
    'detail.folder.scannedAt': 'Scanned {time}',

    'stage.topic': 'Topic',
    'stage.script': 'Script',
    'stage.board': 'Storyboard',
    'stage.assets': 'Assets',
    'stage.clips': 'Clips',
    'stage.voice': 'Voice',
    'stage.publish': 'Publish',
    'phase.pre': 'Setup',
    'phase.research': 'Research',
    'phase.create': 'Writing',
    'phase.produce': 'Production',
    'phase.release': 'Release',
    'boardCol.research': 'Research',
    'boardCol.create': 'Writing',
    'boardCol.produce': 'Production',
    'boardCol.release': 'Release',

    'topic.event': 'Trigger',
    'topic.event.ph': 'The event, filing or data release behind this episode (with date and source).',
    'topic.question': 'Core question',
    'topic.question.ph': 'Which question carries the audience through the whole piece?',
    'topic.audience': 'Audience',
    'topic.audience.ph': 'Finance-literate or general audience? What must be explained first?',
    'topic.hook': 'Opening hook',
    'topic.hook.ph': 'What contrast, suspense or visual holds viewers for the first 20 seconds?',
    'topic.conclusion': 'Conclusion / forecast',
    'topic.conclusion.ph': 'The judgement of this episode; separate analysis from confirmed facts.',
    'topic.riskNotes': 'Wording and evidence limits',
    'topic.riskNotes.ph': 'What cannot be said, what stays unverified, rights and permissions.',
    'topic.angle': 'Angle',
    'topic.angle.ph': 'Why tell this news from this angle? How is it different from existing videos?',
    'topic.titleIdeas': 'Title candidates',
    'topic.titleIdea.ph': 'A title candidate',
    'topic.addIdea': 'Add title candidate',
    'topic.emptyIdeas': 'No title candidates yet.',
    'topic.deleteIdea': 'Delete this candidate',

    'ai.title': 'AI topic assistant',
    'ai.intro': 'Send the text of a few links to your configured model and get topic directions you can adopt directly. Only the text of the links below is sent.',
    'ai.status.model': 'Model: {model}',
    'ai.status.noModel': 'No default model available',
    'ai.status.checking': 'Checking model…',
    'ai.urls': 'Links (one per line, up to 6)',
    'ai.urls.ph': 'One link per line, e.g. https://…',
    'ai.brief': 'Extra requirements (optional)',
    'ai.brief.ph': 'e.g. from a Japanese angle; avoid overdone takes; under 12 minutes',
    'ai.text': 'Or paste source text / excerpts (optional)',
    'ai.text.ph': 'Research notes, filings and news text can be pasted here.',
    'ai.run': 'Analyze links for topic ideas',
    'ai.running': 'Fetching links and asking the model, usually 10–40 seconds…',
    'ai.unavailable': 'The AI endpoint is not loaded in the host yet: restart the DeepSeek Harness desktop app, then refresh.',
    'ai.noModel': 'No default model is available. Pick a model in Settings first.',
    'ai.noInput': 'Paste at least one link, or some source text.',
    'ai.error': 'Analysis failed: {msg}',
    'ai.sources': 'Fetched this time',
    'ai.sourceOk': '{chars} chars',
    'ai.sourceFail': 'Failed: {msg}',
    'ai.lastRun': 'Last run {time} · {model}',
    'ai.suggestions': 'Topic suggestions',
    'ai.empty': 'No analysis yet. Paste links and press the button above.',
    'ai.adopt': 'Adopt as topic',
    'ai.adoptTitle': 'Add title only',
    'ai.adopted': 'Topic fields updated',
    'ai.adoptedTitle': 'Added to title candidates',
    'ai.done': '{n} topic suggestions ready',
    'ai.field.event': 'Trigger',
    'ai.field.question': 'Core question',
    'ai.field.angle': 'Angle',
    'ai.field.hook': 'Hook',
    'ai.field.conclusion': 'Conclusion',
    'ai.field.evidence': 'Evidence',
    'ai.field.risk': 'Limits',
    'ai.field.fit': 'Channel fit',
    'ai.titles': 'Alternate titles',
    'ai.promptVersion': 'Prompt {v}',
    'ai.priority.high': 'Priority',
    'ai.model': 'Model',
    'ai.modelFollow': 'Follow default model',
    'ai.modelFollowWith': 'Follow default ({model})',
    'ai.modelLoading': 'Loading models…',
    'ai.modelEmpty': 'Model list unavailable; default model still works',
    'ai.modelError': 'Could not load models: {msg}',
    'ai.modelRefresh': 'Refresh model list',
    'ai.modelChanged': 'Workbench AI model switched',
    'ai.modelHint': 'Only affects AI calls inside the workbench, not the chat default',
    'ai.modelFallback': 'Selected model unavailable; fell back to the default model',
    'ai.feedback': 'Your feedback',
    'ai.feedbackPh': 'e.g. the angle is too obvious, try a Japanese view; titles too long; evidence too soft; keep only the strongest one',
    'ai.feedbackRequired': 'Write a line of feedback before asking AI to revise.',
    'ai.refine': 'Revise with feedback',
    'ai.refining': 'Revising…',
    'ai.rerun': 'Analyze again',
    'ai.round': 'Draft {n}',
    'ai.roundTooltip': 'Feedback: {feedback}',
    'ai.reuseHint': 'No links needed this round: the previous fetch is reused. Add links only if you have new material.',
    'ai.reusedTag': 'Reused materials',
    'ai.cachedSource': 'Cached',
    'ai.webSearchOn': 'Web search · on',
    'ai.webSearchOff': 'Web search · off',
    'ai.webSearchHint': 'Searches the web, fetches result pages and merges them with your links; about 10–30s longer.',
    'ai.webSearchUnavailable': 'No search provider is available; web search will be skipped this round.',
    'ai.searchQuery': 'Custom search queries (optional, comma separated)',
    'ai.searchQueryPh': 'e.g. Fed balance sheet 2026, Treasury quarterly refunding',
    'ai.searchQueries': 'Searched: {queries}',
    'ai.searchSkipped': 'Search skipped',
    'ai.searchFetched': '{n} pages fetched',
    'ai.baseRound': 'Based on draft {n}',
    'ai.refineBase': 'Revising draft {n}; other items stay unchanged',
    'ai.changeLabel': 'This draft changed',
    'ai.chip.angle': 'Change the angle',
    'ai.chip.title': 'Shorter, sharper titles',
    'ai.chip.evidence': 'Harder evidence, less speculation',
    'ai.chip.plain': 'Simpler language',
    'ai.chip.one': 'Keep only the strongest one',

    'plan.title': 'Next: research outline',
    'plan.intro': 'Turn this topic into questions to answer, data to check, source and report directions. One click writes them into Data / References / Reports stages; later stages keep this topic context.',
    'plan.generate': 'Generate research outline',
    'plan.regen': 'Regenerate',
    'plan.generating': 'Generating research outline…',
    'plan.done': 'Research outline ready',
    'plan.error': 'Generation failed: {msg}',
    'plan.empty': 'No research outline yet. Click "Generate research outline".',
    'plan.needTopic': 'Write the core question or angle first.',
    'plan.apply': 'Write to Data / References / Reports',
    'plan.applied': '{n} items written',
    'plan.written': 'Written',
    'plan.questions': 'Questions to answer',
    'plan.dataPoints': 'Data points',
    'plan.sources': 'Sources and search queries',
    'plan.reports': 'Report directions',
    'plan.risks': 'Verify and limits',
    'plan.openData': 'Open Data',
    'plan.openEvidence': 'Open References',
    'plan.openReport': 'Open Reports',

    'context.back': 'Back to topic',

    'data.metric': 'Metric',
    'data.value': 'Value',
    'data.unit': 'Unit',
    'data.period': 'Period',
    'data.source': 'Source',
    'data.url': 'Link',
    'data.note': 'Note',
    'data.add': 'Add data point',
    'data.empty': 'No data points yet. Add the numbers you will chart or read aloud.',

    'evidence.code': 'Code',
    'evidence.title': 'Title',
    'evidence.kind': 'Kind',
    'evidence.status': 'Status',
    'evidence.url': 'Link',
    'evidence.excerpt': 'Excerpt',
    'evidence.add': 'Add source',
    'evidence.empty': 'No sources yet. Use codes like S01, S02 and reference them in the storyboard.',
    'evidenceKind.official': 'Filing',
    'evidenceKind.media': 'Report',
    'evidenceKind.report': 'Research',
    'evidenceKind.social': 'Social',
    'evidenceKind.data': 'Data',
    'evidenceStatus.confirmed': 'Confirmed',
    'evidenceStatus.unverified': 'Unverified',
    'evidenceStatus.limited': 'Limited',

    'report.org': 'Institution',
    'report.title': 'Title',
    'report.date': 'Date',
    'report.keyPoints': 'Key points',
    'report.url': 'Link',
    'report.file': 'Local file',
    'report.add': 'Add report',
    'report.empty': 'No reports yet. Record institution, date and key points here.',

    'script.part': 'Part',
    'script.partPh': 'Part name (e.g. "Opening")',
    'script.paragraphPh': 'Narration for this paragraph…',
    'script.addPart': 'Add part',
    'script.addParagraph': 'Add paragraph',
    'script.words': '{n} chars',
    'script.targetMinutes': 'Target minutes',
    'script.notes': 'Pre-recording wording notes',
    'script.notes.ph': 'Phrases to change, data and sources to verify on screen.',
    'script.empty': 'No script yet. Add a part and write in Parts / Content form.',
    'script.deletePart': 'Delete part',
    'script.deleteParagraph': 'Delete paragraph',
    'script.paragraph': 'Paragraph {n}',

    /* 0.5.0 script co-writing */
    'script.subtitle': 'The outline is settled upstream; write each section here while the right side follows with references, review and reasoning.',
    'script.outline': 'Spoken outline',
    'script.outlineModel': 'Outline model',
    'script.outlineHint': 'Each section carries a task, key points, evidence and word target; revising the outline never loses written drafts.',
    'script.outlineEmptyTitle': 'Set the spoken outline for this episode first',
    'script.outlineEmptyBody': 'Let the AI turn the research memo into a 6—9 section narrative, or write the first section yourself. The right side will follow with relevant research material.',
    'script.outlineNeedFirst': 'Create an outline before refining it with feedback',
    'script.generateOutline': 'Draft outline with AI',
    'script.regenOutline': 'Redraft outline',
    'script.outlineLoading': 'Drafting outline…',
    'script.outlineDone': 'Spoken outline created with {n} sections',
    'script.droppedEvidence': 'Removed {n} evidence code(s) that do not exist in the research library',
    'script.outlineRefine': 'Refine outline with feedback',
    'script.refineOutline': 'Refine with feedback',
    'script.outlineFeedbackPh': 'Tell the AI what is wrong with this outline: pacing, order, sections to cut or add…',
    'script.outlineReply': 'Outline notes',
    'script.outlineVersion': 'Prompt {v}',
    'script.outlineHistory': 'Outline history',
    'script.outlineRestore': 'Restore this version',
    'script.outlineRestored': 'Restored outline v{n} (written drafts are kept)',
    'script.thesis': 'Thesis',
    'script.thesis.ph': 'One sentence: what should viewers take away?',
    'script.hook': 'Opening strategy',
    'script.hook.ph': 'How to grab viewers in the first 30 seconds',
    'script.editOutline': 'Edit outline',
    'script.outlineSummary': '{n} sections · target {chars} chars',
    'script.addSection': 'Add section',
    'script.deleteSection': 'Delete section',
    'script.moveUp': 'Move up',
    'script.moveDown': 'Move down',
    'script.sectionTitle.ph': 'Section title (spoken style)',
    'script.sectionBrief.ph': 'What this section must accomplish',
    'script.sectionKeyPoints.ph': 'Must-hit points, separated by ;',
    'script.sectionEvidence.ph': 'Evidence codes, e.g. M01; F03',
    'script.sectionTarget': 'Target chars',
    'script.kind.hook': 'Hook',
    'script.kind.context': 'Context',
    'script.kind.question': 'Question',
    'script.kind.data': 'Data',
    'script.kind.turn': 'Turn',
    'script.kind.counter': 'Counter',
    'script.kind.conclusion': 'Conclusion',
    'script.kind.close': 'Close',
    'script.status.open': 'To write',
    'script.status.doing': 'Writing',
    'script.status.done': 'Done',
    'script.status.cut': 'Cut',
    'script.untitledSection': 'Untitled section',
    'script.draftPh': 'Write this section of the narration here…',
    'script.sectionWords': '{n} / {target} chars',
    'script.sectionWordsNoTarget': '{n} chars',
    'script.sectionFootHint': 'You can review a half-written section; select a sentence and the AI still sees the whole section.',
    'script.sectionEvidenceLabel': 'Evidence',
    'script.reviewSection': 'Review this section',
    'script.checkEvidence': 'Check evidence',
    'script.checkSelected': 'Fact-check selection',
    'script.organizeThoughts': 'Organize thoughts',
    'script.adjustOutline': 'Back to outline',
    'script.adjustOutlineHint': 'Structural feedback belongs in the outline stage; the script stage no longer generates an outline',
    'script.outlineNeedFeedback': 'Type how you want the outline changed first',
    'script.collapse': 'Collapse',
    'script.expand': 'Expand',
    'script.needSelection': 'Select the sentence you want to rewrite first',
    'script.selectedChars': '{n} chars selected',
    'script.clearSelection': 'Clear selection',
    'script.rewriteSelected': 'Rewrite selection',
    'script.applyRewrite': 'Replace selection',
    'script.rewriteApplied': 'Selection replaced',
    'script.rewriteStale': 'The draft changed; select the sentence again',
    'script.rewriteEmpty': 'The model returned no usable rewrite',
    'script.searchPh': 'Search this episode’s research…',
    'script.searchHint': 'Full search across this episode’s research',
    'script.clearSearch': 'Clear search',
    'script.writeManually': 'Write the first section',
    'script.orphanTitle': 'Drafts not attached to the outline',
    'script.orphanHint': 'After a retitled outline these drafts have no section; copy the text or delete them.',
    'script.orphanDelete': 'Delete unattached draft',
    'script.legacyTitle': 'Legacy part-based script',
    'script.legacyHint': 'The 0.4.x script is still here; merge it into the new writing area in one click.',
    'script.mergeLegacy': 'Merge into writing area',
    'script.legacyMerged': 'Legacy script merged',
    'script.legacySection': 'Legacy script (migrated)',
    'script.legacyBrief': 'Migrated from the old part-based script; split it into new sections as needed.',
    'script.sideContext': 'Related material',
    'script.sideContextHint': 'Retrieved for the current section (2.5s after you pause)',
    'script.contextFocus': 'Now: {title}',
    'script.contextRefresh': 'Retrieve again',
    'script.contextLoading': 'Retrieving…',
    'script.contextEmpty': 'No directly related material found; keep writing or switch sections.',
    'script.noResearch': 'This episode has no research material yet; the copilot can only work from the topic and outline, so evidence checks will be weak.',
    'script.contextError': 'Retrieval failed: {msg}',
    'script.contextStats': '{findings} findings · {materials} sources · {drafts} memo sections',
    'script.refKind.finding': 'Finding',
    'script.refKind.material': 'Source',
    'script.refKind.draft': 'Memo',
    'script.refAll': 'All',
    'script.refView': 'Read',
    'script.refHide': 'Collapse',
    'script.refCopy': 'Copy',
    'script.refInsert': 'Insert citation',
    'script.refInserted': 'Citation marker inserted',
    'script.refUnverified': 'Quote unverified',
    'script.sideAssistant': 'AI copilot',
    'script.assistantHint': 'Searches the research base, reviews the draft and suggests fixes; always carries the current section and related material.',
    'script.assistantEmpty': 'No messages yet. Write a paragraph, hit Review this section, or ask for Organize thoughts / Adjust outline with input. Newest replies appear on top.',
    'script.chatSectionHint': 'Each section keeps its own thread',
    'script.askPh': 'Ask: is this figure right? how do I make this more spoken? (Enter to send)',
    'script.send': 'Send',
    'script.stop': 'Stop',
    'script.thinking': 'Thinking…',
    'script.reasoning': 'Chain of thought',
    'script.reasoningChars': '{n} chars',
    'script.reasoningNote': 'Returned by the model, possibly summarized by the provider; it is not the final answer.',
    'script.assistantModel': 'Copilot model',
    'script.modelFollow': 'Follow workbench',
    'script.effort': 'Reasoning effort',
    'script.effortDefault': 'Default',
    'script.effortUnsupported': 'This model does not expose reasoning effort',
    'script.modelInfoLoading': 'Reading model capabilities…',
    'script.autoCheck': 'Auto-check when idle',
    'script.autoCheckHint': 'After 12 seconds idle, review the current section automatically; off by default',
    'script.webSearch': 'Web check',
    'script.webSearchHint': 'Search the web for fresh material before answering; turn off to use the research base only',
    'script.webUnavailable': 'No web search provider configured',
    'script.searchingWeb': 'Searching the web: {q}',
    'script.webFound': '{n} web source(s) added',
    'script.webFailed': 'Web search returned nothing: {msg}',
    'script.webSources': 'Web sources',
    'script.clearChat': 'Clear this thread',
    'script.chatCleared': 'Thread cleared',
    'script.chatSaved': 'Copilot reply',
    'script.assistEmpty': 'The model returned chain of thought but no answer text',
    'script.assistFailed': 'AI copilot call failed',
    'script.errorHint': 'Switch model, lower reasoning effort, or retry.',
    'script.needQuestion': 'Type your question first',
    'script.needOutline': 'Create a spoken outline before asking the copilot',
    'script.streamUnsupported': 'This browser cannot read streaming responses',
    'script.cancelled': 'Stopped',
    'script.you': 'You',
    'script.assistant': 'Copilot',
    'script.autoReview': 'Auto-check',
    'script.usedRefs': 'Evidence used',
    'script.runningOther': 'Generating a reply for “{title}”',
    'script.quick.hook': 'Opening hook',
    'script.quick.plain': 'More spoken',
    'script.quick.trim': 'Cut fluff',
    'script.quick.counter': 'Add counterpoint',
    'script.quick.hook.q': 'How do I make this opening grab harder? Give me 2 openings I can use directly.',
    'script.quick.plain.q': 'Rewrite the 3 most written-sounding sentences here as spoken narration, with drop-in replacements.',
    'script.quick.trim.q': 'What can I cut from this section? Rank by least damage and explain why.',
    'script.quick.counter.q': 'What is the strongest comment-section objection to this section? Add one counterpoint without weakening the thesis.',

    'board.no': 'No.',
    'board.timeIn': 'In',
    'board.timeOut': 'Out',
    'board.desc': 'Visual / motion / shot id',
    'board.desc.ph': '[Visual] … / [Motion] … / [Shot] V13-001',
    'board.narration': 'Narration',
    'board.narration.ph': 'Narration for this shot, ready to read.',
    'board.assets': 'Assets',
    'board.evidence': 'Sources',
    'board.status': 'Status',
    'shotStatus.todo': 'To make',
    'shotStatus.generating': 'Generated',
    'shotStatus.done': 'Composited',
    'board.add': 'Add shot',
    'board.summary': '{shots} shots · {seconds}s',
    'board.empty': 'No storyboard yet. Add shots following the rough-cut script.',
    'board.delete': 'Delete this shot',

    'asset.code': 'Code',
    'asset.kind': 'Kind',
    'asset.usage': 'Usage',
    'asset.source': 'Source',
    'asset.file': 'Local file',
    'asset.status': 'Status',
    'asset.add': 'Add asset',
    'asset.empty': 'No assets yet. Register entries by the asset index codes.',
    'assetKind.video': 'Video',
    'assetKind.image': 'Image',
    'assetKind.chart': 'Chart',
    'assetKind.ai': 'AI image',
    'assetKind.audio': 'Audio',
    'assetKind.news': 'News',
    'assetStatus.todo': 'To find',
    'assetStatus.downloaded': 'Downloaded',
    'assetStatus.used': 'Used',
    'assetStatus.verify': 'Verify',

    'clip.code': 'Code',
    'clip.file': 'File',
    'clip.start': 'In',
    'clip.end': 'Out',
    'clip.use': 'Use',
    'clip.add': 'Add clip',
    'clip.empty': 'No clip windows yet. Register selected segments and timecodes here.',
    'clipUse.main': 'Main',
    'clipUse.clip': 'Short',
    'clipUse.cover': 'Cover',

    'voice.status': 'Status',
    'voiceStatus.todo': 'Not recorded',
    'voiceStatus.trial': 'Trial',
    'voiceStatus.done': 'Recorded',
    'voice.scriptVersion': 'Script version',
    'voice.segment': 'Segments',
    'voice.file': 'File',
    'voice.seconds': 'Seconds',
    'voice.note': 'Note',
    'voice.add': 'Add segment',
    'voice.total': 'Total {n}s',
    'voice.empty': 'No recording segments yet.',

    // Storyboard axes / charts / timing / warnings (0.6.0)
    'board.kind.data': 'Data / chart',
    'board.kind.broll': 'B-roll',
    'board.kind.icon': 'Icon / news',
    'board.kind.document': 'Document',
    'board.kind.diagram': 'Diagram',
    'board.kind.portrait': 'Portrait / quote',
    'board.kind.transition': 'Transition',
    'board.route.chart': 'Animated chart',
    'board.route.card': 'Card template',
    'board.route.aiImage': 'AI image',
    'board.route.aiVideo': 'AI video',
    'board.route.stock': 'Stock / footage',
    'board.route.archive': 'News archive',
    'board.route.screenshot': 'Page screenshot',
    'board.nature.official': 'Filing / official',
    'board.nature.media': 'Media report',
    'board.nature.report': 'Research',
    'board.nature.data': 'Data',
    'board.nature.social': 'Social',
    'board.nature.analysis': 'Author analysis',
    'board.nature.gap': 'Research gap',
    'board.nature.none': 'Unmarked',
    'board.kind': 'Kind',
    'board.route': 'Route',
    'board.nature': 'Evidence nature',
    'board.chart.stat': 'Stat',
    'board.chart.bar': 'Bar',
    'board.chart.line': 'Line',
    'board.chart.composition': 'Composition',
    'board.chart.waterfall': 'Waterfall',
    'board.chart.calendar': 'Calendar',
    'board.chart.table': 'Table',
    'board.chart.needData': 'Needs data',
    'board.chart.needDataHint': 'Add scope, period and source before filling values; do not pass estimates as facts.',
    'board.chart.emptyPreview': 'No data points',
    'board.chart.empty': 'No chart spec yet',
    'board.chart.add': 'Add chart spec',
    'board.chart.remove': 'Remove chart',
    'board.chart.type': 'Chart type',
    'board.chart.title': 'Chart title',
    'board.chart.unit': 'Unit',
    'board.chart.period': 'Period',
    'board.chart.source': 'Source',
    'board.chart.status': 'Data status',
    'board.chart.ready': 'Ready',
    'board.chart.label': 'Category / x',
    'board.chart.value': 'Value',
    'board.chart.display': 'Display text',
    'board.chart.increase': 'Increase',
    'board.chart.decrease': 'Decrease',
    'board.chart.total': 'Total',
    'board.chart.removePoint': 'Remove point',
    'board.chart.addPoint': 'Add point',
    'board.chart.dataHintPh': 'What data, where to find it, period and scope…',
    'board.size.wide': 'Wide',
    'board.size.medium': 'Medium',
    'board.size.close': 'Close',
    'board.size.detail': 'Detail',
    'board.cam.static': 'Static',
    'board.cam.push': 'Push',
    'board.cam.pull': 'Pull',
    'board.cam.pan': 'Pan',
    'board.cam.tilt': 'Tilt',
    'board.cam.follow': 'Follow',
    'board.cam.zoom': 'Zoom',
    'board.granularity': 'Granularity',
    'board.granularity.coarse': 'Coarse (20—35s)',
    'board.granularity.normal': 'Normal (12—22s)',
    'board.granularity.fine': 'Fine (6—12s)',
    'board.timing.estimate': 'Estimated',
    'board.timing.voice': 'Aligned to voice',
    'board.timing.manual': 'Manual',
    'board.timing.mixed': 'Partly aligned',
    'board.none': 'None',
    'board.tab.content': 'Content',
    'board.tab.numbers': 'Numbers',
    'board.tab.evidence': 'Sources',
    'board.shot': 'Shot',
    'board.status': 'Status',
    'board.warnCount': '{n} warnings',
    'board.section.stats': '{chars} chars · {seconds} · {shots} shots',
    'board.section.coverage': '{pct}% covered',
    'board.section.addShot': 'Add shot',
    'board.section.generate': 'Generate section',
    'board.section.refine': 'Refine',
    'board.section.clear': 'Clear section',
    'board.section.clearConfirm': 'Clear all shots in “{title}”? You can undo with Ctrl+Z.',
    'board.section.jump': 'Jump to this shot',
    'board.section.feedbackPh': 'e.g. make 1.1 trillion its own stat card; fewer B-rolls; tighter pacing',
    'board.section.refineStart': 'Refine',
    'board.section.noShots': 'No shots in this section yet. Generate or add one.',
    'board.header.shots': '{n} shots',
    'board.header.seconds': 'Total {time}',
    'board.header.coverage': '{pct}% covered',
    'board.header.offscreen': '{n} numbers off-screen',
    'board.header.missingFindings': '{n} data findings off-screen',
    'board.header.warnings': '{n} warnings',
    'board.action.generateAll': 'Regenerate all',
    'board.action.generateMissing': 'Fill missing',
    'board.action.align': 'Align to voice',
    'board.action.audit': 'Audit',
    'board.action.exportMd': 'Export Markdown',
    'board.action.exportCsv': 'Export CSV',
    'board.action.saveFolder': 'Save to episode folder',
    'board.action.cancel': 'Cancel',
    'board.filter.all': 'All',
    'board.filter.warn': 'Warnings only',
    'board.filter.none': 'No shots under this filter',
    'board.banner.estimate': 'Timecodes estimated at {rate} chars/min; record and mark in the voice stage, then align.',
    'board.banner.voice': 'Aligned to voice, total {time}.',
    'board.banner.mixed': 'Some sections aligned to voice; the rest estimated.',
    'board.banner.audited': 'Audit is current',
    'board.banner.staleScript': 'Script changed; realign or regenerate',
    'board.banner.staleVoice': 'Voice updated; realign',
    'board.generate.progress': 'Generating {done}/{total} sections',
    'board.confirm.regenerate': 'Regenerating replaces existing shots in this range (Ctrl+Z to undo). Continue?',
    'board.empty.noScript': 'Finish the script first',
    'board.empty.noScriptBody': 'Storyboards need per-section narration drafts. You can generate one section at a time.',
    'board.empty.gotoScript': 'Go to script',
    'board.empty.noSelection': 'Pick a shot on the left',
    'board.empty.noSelectionBody': 'Edit narration, visuals, numbers, charts, sources and prompts here.',
    'board.orphans': 'Shots without a section',
    'board.orphansHint': 'These shots belong to sections missing from the current outline. Delete or regenerate them.',
    'board.noTargets': 'No script section to generate',
    'board.needScript': 'Finish the script outline and drafts first',
    'board.needFeedback': 'Write a short refinement instruction first',
    'board.partialFailed': '{n} sections failed; completed sections were kept',
    'board.generated': 'Storyboard generated; aligning and auditing',
    'board.cancelled': 'Generation cancelled; completed sections kept',
    'board.generateFailed': 'Storyboard generation failed',
    'board.sectionGenerated': 'Generate storyboard',
    'board.aligned': 'Align timecodes to voice',
    'board.audited': 'Re-audit storyboard',
    'board.alignedDone': 'Aligned: total {time}',
    'board.exportSaved': 'Saved to {path}',
    'board.exportFailed': 'Save failed: {msg}',
    'board.detail.time': 'Edit timecode',
    'board.detail.narration': 'Narration',
    'board.detail.narrationHint': 'Position in script: chars {start}—{end}',
    'board.detail.narrationEmpty': '(no narration)',
    'board.detail.noScreen': '(no on-screen text)',
    'board.detail.visual': 'Visual / cuts',
    'board.detail.visualPh': '① White House exterior 3s → ② press conference 2s → ③ question card',
    'board.detail.motion': 'Motion',
    'board.detail.audio': 'Audio cue',
    'board.detail.shotSize': 'Shot size',
    'board.detail.camera': 'Camera',
    'board.detail.visualGroup': 'Reusable group',
    'board.detail.note': 'Note',
    'board.detail.onScreenText': 'On-screen text',
    'board.detail.onScreenPh': '1.1 trillion USD | AI-related debt | 2026 | F01',
    'board.detail.numbers': 'Numbers',
    'board.detail.numbersHint': 'Amounts/percentages/counts in narration must appear here or in the chart.',
    'board.detail.chart': 'Chart spec',
    'board.detail.chartHint': 'The spec owns the numbers; mark “needs data” when unknown.',
    'board.detail.evidence': 'Evidence codes',
    'board.detail.assetCodes': 'Asset codes',
    'board.detail.sourceNote': 'Source / evidence note',
    'board.detail.sourceNotePh': 'e.g. filing page; archive footage, not the event night; author analysis…',
    'board.detail.prompt': 'AI / chart prompt',
    'board.detail.promptPh': 'Chinese: subject, composition, light, camera, duration, 16:9, style, negatives; no real people.',
    'board.detail.negative': 'Negative prompt',
    'board.detail.assetHint': 'Asset search hint',
    'board.detail.assetHintPh': 'Search: White House exterior 2026; prefer wire/official footage',
    'board.detail.copyPrompt': 'Copy prompt',
    'board.detail.copyAssetHint': 'Copy search hint',
    'board.num.label': 'Metric',
    'board.num.value': 'Value',
    'board.num.unit': 'Unit',
    'board.num.period': 'Period',
    'board.num.display': 'Display',
    'board.num.evidence': 'Evidence',
    'board.num.remove': 'Remove number',
    'board.num.empty': 'No structured numbers yet; register spoken numbers here.',
    'board.num.add': 'Add number',
    'board.warn.number_offscreen': 'Number off-screen',
    'board.warn.number_unsourced': 'Number without source',
    'board.warn.finding_not_on_screen': 'Data finding off-screen',
    'board.warn.chart_need_data': 'Chart needs data',
    'board.warn.chart_value_unsourced': 'Chart value without source',
    'board.warn.chart_value_mismatch': 'Chart value mismatches source',
    'board.warn.chart_empty': 'Chart has no data',
    'board.warn.chart_unsourced': 'Chart has no source',
    'board.warn.chart_meta_missing': 'Chart missing unit/period',
    'board.warn.narration_missing': 'Narration not in script',
    'board.warn.coverage_gap': 'Script not fully covered',
    'board.warn.no_visual': 'No visual description',
    'board.warn.unknown_evidence': 'Unknown evidence code',
    'board.warn.unknown_asset': 'Unknown asset code',
    'board.warn.source_missing': 'Missing source note',
    'board.warn.data_empty': 'Empty data shot',
    'board.warn.missing_nature': 'Missing evidence nature',
    'board.warn.shot_short': 'Shot too short',
    'board.warn.shot_long': 'Shot too long',
    'board.warn.orphan_shot': 'Shot without section',
    'board.warn.orphan_shots': 'Shots without section',
    'board.warn.voice_total_mismatch': 'Voice total mismatches sections',
    'board.help.button': 'Classify',
    'board.help.title': 'Three axes: kind / route / evidence nature',
    'board.help.rules': 'Numbers must be fully on screen; numeric findings attached to a section need a data shot even if unspoken; real people/governments use archive footage, AI only for symbols; mark author analysis and never fake documents, meetings, quotes or scenes.',
    'board.help.kind.data': 'Amounts, percentages, trends, rankings; specs own the numbers',
    'board.help.kind.broll': 'Pacing, geography, industry mood; no numbers or argument',
    'board.help.kind.icon': 'Countries, governments, institutions, people, history, culture',
    'board.help.kind.document': 'Filings, financials, bills, research, web pages',
    'board.help.kind.diagram': 'Mechanisms, relations, flows, timelines',
    'board.help.kind.portrait': 'Identity, title, one exact quote',
    'board.help.kind.transition': 'Chapter turn or time jump, ≤1.5s',
    'board.help.route.chart': 'Animated chart/card; the spec owns numbers',
    'board.help.route.card': 'Card templates: diagrams, portraits, transitions',
    'board.help.route.aiImage': 'AI image for symbols/backgrounds only',
    'board.help.route.aiVideo': 'AI video for B-roll/mood, never numbers',
    'board.help.route.stock': 'Stock or shot B-roll',
    'board.help.route.archive': 'News archive/official images; prefer real people',
    'board.help.route.screenshot': 'Document/page screenshot with highlights',
    'board.help.nature.official': 'Filing/document original',
    'board.help.nature.media': 'Media report; keep “according to X”',
    'board.help.nature.report': 'Research view',
    'board.help.nature.data': 'Data/statistical scope',
    'board.help.nature.social': 'Social post; not a fact',
    'board.help.nature.analysis': 'Author analysis; never as fact',
    'board.help.nature.gap': 'Research gap; state what is missing',
    'voice.mode.single': 'Single recording',
    'voice.mode.segments': 'Split recording',
    'voice.missing': 'Missing draft',
    'voice.pickAudio': 'Choose / drop audio',
    'voice.markStart': 'Use current time as start',
    'voice.playFrom': 'Play from section',
    'voice.saveTiming': 'Save voice timing',
    'voice.needAudioDuration': 'Drop the recording or enter total length first',
    'voice.audioLoaded': 'Record audio duration',
    'voice.needScript': 'No voice script yet; finish the script first',
    'voice.lockVersion': 'Lock script version',
    'voice.versionLocked': 'Script version saved to voice stage',
    'voice.rate': 'Rate (chars/min)',
    'voice.refresh': 'Refresh script',
    'voice.downloadScript': 'Download script',
    'voice.saveToFolder': 'Save to episode folder',
    'voice.gotoBoard': 'Go to storyboard →',
    'voice.gotoAudio': 'Upload ↓',
    'voice.scriptChanged': 'The script changed after recording; timings may no longer match.',
    'voice.scriptTitle': 'Voice script',
    'voice.scriptHint': 'Read-only; citation markers and Markdown removed.',
    'voice.copyAll': 'Copy all',
    'voice.loading': 'Preparing voice script…',
    'voice.noScript': 'No voice script to record yet',
    'voice.noScriptBody': 'Write the spoken outline and per-section drafts in the script stage first.',
    'voice.gotoScript': 'Go to script',
    'voice.sectionEmpty': '(no draft for this section)',
    'voice.timingTitle': 'Recording & timing',
    'voice.timingHint': 'Audio plays locally only; no upload. Only file name, duration and timecodes are saved.',
    'voice.noAudio': 'No audio file yet (you can enter durations manually)',
    'voice.autoDistribute': 'Distribute by chars',
    'voice.audioTotal': 'Total (s)',
    'voice.audioNotSaved': 'Re-drop the audio after refresh; timings are kept.',
    'voice.segmentsHint': 'Split mode: attach one file per section; duration is read and starts accumulate.',
    'voice.pickAudioFirst': 'Drop the full recording first to play',
    'voice.markHint': 'Play the recording and mark each section start; the last section ends at total length.',
    'voice.unassigned': 'Unassigned recording segments',
    'voice.unassignedHint': 'Legacy or orphan segments; pick a section to attach.',
    'voice.assignNone': 'Choose section',
    'voice.assign': 'Attach segment to section',
    'voice.totalChars': '{n} chars',
    'voice.estimateTotal': 'Estimated {time}',
    'voice.markedTotal': 'Timed {time}',
    'voice.totalDelta': 'Delta {value}',
    'voice.chars': '{n} chars',
    'voice.estimate': 'Estimated {time}',
    'voice.delta': 'Delta {value}',
    'voice.currentTime': 'Current {time} / {total}',
    'voice.saved': 'Saved to {path}',
    'voice.saveFailed': 'Save failed: {msg}',
    'voice.audioSaved': 'Recorded: {name}',
    'voice.fingerprint': 'Voice fingerprint: {code}',
    'voice.currentScript': 'Current script: {version} · {code}',


    'publish.platform': 'Platform',
    'publish.at': 'Publish at',
    'publish.url': 'Post URL',
    'publish.cover': 'Cover',
    'publish.review': 'Review',
    'publish.review.none': 'None',
    'publish.review.sponsor': 'Ad / sponsored',
    'publish.metrics': 'Metrics',
    'publish.note': 'Note',
    'metric.views': 'Views',
    'metric.likes': 'Likes',
    'metric.comments': 'Comments',
    'metric.coins': 'Coins',
    'metric.favorites': 'Favorites',
    'metric.shares': 'Shares',

    'versions.title': 'Version history',
    'versions.empty': 'No snapshots yet. Click "Snapshot current version".',
    'versions.save': 'Snapshot current version',
    'versions.labelPh': 'Label (e.g. "Before final")',
    'versions.defaultLabel': 'Snapshot',
    'versions.restore': 'Restore',
    'versions.restoreConfirm': 'Replace current content with "{label}"? Current content will be snapshotted first.',
    'versions.at': 'Saved {time}',
    'versions.size': '{n} KB',
    'versions.loading': 'Loading…',

    'import.title': 'Import episode folders',
    'import.root': 'Folder to scan',
    'import.scan': 'Scan',
    'import.scanning': 'Scanning…',
    'import.selectRecent': 'Latest 10',
    'import.selectAll': 'Select all',
    'import.selectNone': 'Clear',
    'import.selected': '{n} selected',
    'import.confirm': 'Import selected',
    'import.empty': 'No episode folders found here.',
    'import.exists': 'Already imported',
    'import.error': 'Scan failed: {msg}',
    'import.hint': 'Reads folder and file names only; never modifies files.',
    'import.episodes': 'episodes',
    'import.files': 'img {i} · video {v} · audio {a} · copy {d}',
    'import.hasXlsx': 'has script xlsx',
    'import.hasMd': 'has docs',
    'import.truncated': 'More than 400 folders; only the first 400 are listed.',
    'import.errors': '{n} folders could not be read completely.',

    'new.title': 'New episode',
    'new.titleField': 'Title',
    'new.titlePh': 'e.g. three oddities in one quarterly report',
    'new.date': 'Date',
    'new.folder': 'Episode folder (optional)',
    'new.folder.none': 'Not selected',
    'new.platforms': 'Platforms',
    'new.create': 'Create',
    'new.invalid': 'Please fill in the title first.',

    'toast.savedVersion': 'Snapshot saved',
    'toast.restored': 'Restored',
    'toast.deleted': 'Deleted',
    'toast.copied': 'Copied',
    'toast.imported': 'Imported {n} episodes',
    'toast.exported': 'Markdown exported',
    'toast.linked': 'Folder bound',
    'toast.scanned': 'Folder scanned',
    'toast.error': 'Error: {msg}',
    'toast.unsupported': 'Folder picker unavailable, paste the path instead.',

    'misc.loading': 'Loading desk…',
    'misc.offline': 'Desk service unavailable; changes are cached locally.',
    'misc.none': 'Not set',
    'misc.untitled': 'Untitled',
    'misc.copiedTip': 'Path copied',
    'misc.total': 'Total',
    'misc.month': '{m}/{y}',
    'misc.prevMonth': 'Previous month',
    'misc.nextMonth': 'Next month',
    'misc.today': 'Today',
    'misc.weekday.1': 'Mon',
    'misc.weekday.2': 'Tue',
    'misc.weekday.3': 'Wed',
    'misc.weekday.4': 'Thu',
    'misc.weekday.5': 'Fri',
    'misc.weekday.6': 'Sat',
    'misc.weekday.0': 'Sun',
    'misc.exportTable': 'Generated by Finance media desk',

    /* Research stage */
    'stage.research': 'Research',
    'research.subtitle': 'Editable research outline + three kinds of sources + conclusions with citations; output is a research memo, not a script.',
    'research.goalTitle': 'Research title',
    'research.goalQuestion': 'Core question',
    'research.goalScope': 'Scope and boundaries',
    'research.goalSuccess': 'Done when',
    'research.goalTitle.ph': 'What should this research answer, in one line',
    'research.goalQuestion.ph': 'The main question — one that can be disproved',
    'research.goalScope.ph': 'What is in scope, and what is out',
    'research.goalSuccess.ph': 'What evidence would make this research done',
    'research.outline': 'Research outline',
    'research.outlineHint': 'Each section should be an answerable question. Edit by hand anytime, or generate with AI and refine with feedback.',
    'research.generateOutline': 'Generate outline',
    'research.regenOutline': 'Regenerate',
    'research.refineOutline': 'Refine with feedback',
    'research.outlineFeedbackPh': 'e.g. drop the policy section, split “why the board changed its mind” into two, add a counter-argument angle',
    'research.outlineLoading': 'Generating research outline…',
    'research.outlineNeedFirst': 'No outline yet — generate one first, then refine',
    'research.outlineDone': 'Outline updated ({n} sections)',
    'research.outlineEmpty': 'No outline yet. Write a few sections yourself, or click Generate outline.',
    'research.outlineRestore': 'Restore this version',
    'research.outlineRestored': 'Switched to outline v{n}',
    'research.outlineHistory': 'Outline history',
    'research.outlineVersion': 'Outline v{v}',
    'research.angles': 'Perspectives',
    'research.gaps': 'Evidence gaps',
    'research.gapsEmpty': 'No gaps recorded yet.',
    'research.addSection': 'Add section',
    'research.sectionTitle.ph': 'The question this section answers',
    'research.sectionNote.ph': 'What to look for; what would count as answered',
    'research.sectionQueries': 'Search queries',
    'research.sectionQuery.ph': 'Search query (optional)',
    'research.moveUp': 'Move up',
    'research.moveDown': 'Move down',
    'research.deleteSection': 'Delete section',
    'research.sectionNeedTitle': 'Give the section a title first',
    'research.outlineReply': 'Researcher notes',
    'research.outlineChange': 'Changes in this version',
    'research.changeLatest': 'Latest',
    'research.changeFirst': 'First version',
    'research.materials': 'Source inbox',
    'research.materialsHint': 'Three input types: web link / pasted excerpt / uploaded file. The host downloads or copies them into this episode’s 研究资料 folder and builds a local index.',
    'research.materialUrl': 'Web link',
    'research.materialExcerpt': 'Pasted excerpt',
    'research.materialFile': 'Upload file',
    'research.urlPh': 'One URL per line, e.g. https://www.sec.gov/…',
    'research.urlNotePh': 'Optional note: why this link matters',
    'research.excerptTitlePh': 'Title (optional)',
    'research.excerptTextPh': 'Paste the original paragraph here; keep the exact wording for literal quotes later',
    'research.excerptNotePh': 'Optional note',
    'research.fileNotePh': 'Optional note: what these files are',
    'research.pickFiles': 'Choose files',
    'research.dropHint': 'Or drop files here (txt/md/csv/html/docx/xlsx/pptx/pdf …)',
    'research.filesSelected': '{n} file(s) selected: {names}',
    'research.addMaterial': 'Add sources',
    'research.materialLoading': 'Saving / fetching sources…',
    'research.materialEmpty': 'No sources yet. Add one so the AI has something to extract.',
    'research.materialAdded': '{n} source(s) added',
    'research.materialSkipped': '{n} duplicate(s) skipped',
    'research.materialFailed': '{n} failed',
    'research.materialNoop': 'Nothing added',
    'research.materialTrashed': 'Source moved to 研究资料/_删除',
    'research.materialRemoved': 'Source removed from the desk',
    'research.removeMaterial': 'Remove',
    'research.removeConfirm': 'Remove “{title}”? The file is moved to the local _删除 folder, not deleted.',
    'research.viewText': 'View text',
    'research.textEmpty': 'No local text for this source.',
    'research.chars': 'Chars',
    'research.code': 'Code',
    'research.materialTitle': 'Title',
    'research.materialKind': 'Type',
    'research.materialStatus': 'Status',
    'research.materialSection': 'Section',
    'research.materialFrom': 'From',
    'research.sectionAll': 'Unassigned',
    'research.addToSection': 'Assign to section',
    'research.folder': 'Local folder',
    'research.folderHint': 'Sources, index, outline and draft live in this episode folder. The desk only writes the 研究资料 and 研究 subfolders.',
    'research.folderNotBound': 'No episode folder bound yet; sources go to the desk data folder.',
    'research.folderCounts': 'Web {url} · Excerpt {excerpt} · File {file} · Notes {notes}',
    'research.notesFiles': 'Research notes',
    'research.refreshFolder': 'Refresh folder',
    'research.lastReply': 'Researcher reply',
    'research.findings': 'Conclusions & citations',
    'research.findingsHint': 'Extracts facts from sources per section; every finding carries a source code and a literal quote. Quotes that cannot be located are downgraded to unverified.',
    'research.runFindings': 'Extract all sections',
    'research.runSection': 'Extract this section',
    'research.findingsLoading': 'Reading sources and extracting conclusions…',
    'research.findingsDone': '{n} conclusions extracted',
    'research.needOutline': 'Add sections to the outline first',
    'research.findingEmpty': 'No conclusions yet. Add sources, then click Extract all sections.',
    'research.finding': 'Conclusion',
    'research.findingPh': 'A quotable fact or conclusion',
    'research.noSection': 'Unassigned',
    'research.confidence': 'Confidence',
    'research.status': 'Verification',
    'research.sourceCode': 'Source',
    'research.quote': 'Quote',
    'research.quoteUnverified': 'Quote not found in the source text; downgraded to unverified',
    'research.note': 'Caveats / notes',
    'research.deleteFinding': 'Delete conclusion',
    'research.editFinding': 'Edit conclusion',
    'research.findingEdit': 'Edit',
    'research.findingDone': 'Done',
    'research.webSearch': 'Supplement from the web',
    'research.webSearchHint': 'Searches section queries, fetches pages and saves them into the source inbox (needs a DSH search provider).',
    'research.searchQueryPh': 'Custom queries (blank = use outline queries)',
    'research.focusAll': 'All sections',
    'research.focusSection': 'Research this section',
    'research.conflicts': 'Conflicts',
    'research.gapsFound': 'Gaps found in this round',
    'research.findingsReply': 'Researcher reply',
    'research.sectionDone': 'Researched',
    'research.sectionPending': 'To research',
    'research.draft': 'Research memo',
    'research.draftHint': 'Conclusion-first memo with sections, data table, counter-arguments and a citation list. Not a voice-over script.',
    'research.generateDraft': 'Write memo',
    'research.regenDraft': 'Regenerate',
    'research.refineDraft': 'Refine with feedback',
    'research.draftFeedbackPh': 'e.g. the thesis is too weak; separate governance vs policy; add a data table; give a disproof condition',
    'research.draftLoading': 'Writing research memo…',
    'research.draftDone': 'Memo updated and saved to the local 研究 folder',
    'research.draftEmpty': 'No memo yet. Extract conclusions first, then click Write memo.',
    'research.needFindings': 'Extract conclusions before writing the memo',
    'research.draftNeedFirst': 'No previous memo; generate one first',
    'research.needDraft': 'No research memo yet',
    'research.depth': 'Depth',
    'research.thesis': 'Thesis',
    'research.conclusions': 'Conclusions',
    'research.adoptConclusion': 'Copy to topic',
    'research.conclusionAdopted': 'Conclusion copied to the topic stage',
    'research.citations': 'Citations',
    'research.openQuestions': 'Open questions',
    'research.coverage': 'Coverage',
    'research.coverage.answered': 'Answered',
    'research.coverage.partial': 'Partial',
    'research.coverage.missing': 'Missing',
    'research.draftHistory': 'Memo history',
    'research.draftRestore': 'Restore this version',
    'research.draftRestored': 'Previous memo restored',
    'research.draftRecovered': 'Recovered the previous research memo from the local file (the page or host reloaded before it saved)',
    'research.draftReply': 'Researcher reply',
    'research.draftWarnings': 'Citation checks',
    'research.draftVersion': 'Memo v{n}',
    'research.exportDraft': 'Export Markdown',
    'research.openFolder': 'Local folder',
    'research.folderOpenHint': 'Sources, index, outline and memo live here; open it in Explorer.',
    'research.outlineSaved': 'Outline synced to disk',
    'research.draftSaved': 'Memo saved to disk',
    'context.research': 'Research conclusion',
    'context.researchBack': 'Back to research',
    'overview.research': 'Research',
    'overview.sections': 'Sections',
    'overview.materials': 'Sources',
    'overview.findings': 'Conclusions',
    'overview.thesis': 'Thesis',
    'sectionKind.question': 'Question',
    'sectionKind.background': 'Background',
    'sectionKind.data': 'Data',
    'sectionKind.policy': 'Policy',
    'sectionKind.company': 'Company',
    'sectionKind.industry': 'Industry',
    'sectionKind.view': 'Viewpoint',
    'sectionKind.risk': 'Risk / counter',
    'sectionStatus.open': 'Open',
    'sectionStatus.doing': 'In progress',
    'sectionStatus.done': 'Done',
    'sectionStatus.cut': 'Cut',
    'priority.high': 'High',
    'priority.normal': 'Normal',
    'priority.low': 'Low',
    'materialKind.url': 'Web',
    'materialKind.excerpt': 'Excerpt',
    'materialKind.file': 'File',
    'materialTab.url': 'Web link',
    'materialTab.excerpt': 'Excerpt',
    'materialTab.file': 'File',
    'materialStatus.ok': 'Ready',
    'materialStatus.partial': 'Partial',
    'materialStatus.unparsed': 'Not parsed',
    'materialStatus.failed': 'Failed',
    'confidence.high': 'High',
    'confidence.medium': 'Medium',
    'confidence.low': 'Low',
    'findingStatus.todo': 'Unverified',
    'findingStatus.verified': 'Verified',
    'findingStatus.doubt': 'Doubtful',
    'depth.brief': 'Brief',
    'depth.normal': 'Normal',
    'depth.deep': 'Deep',
    'research.depthHint': 'Brief ≈2000, normal ≈6000, deep ≈20000 chars (generated section by section)',
    'research.deepNotice': 'Deep mode writes each outline section as prose, then assembles conclusions, data tables, counter-arguments and citations from the findings (≈3–8 min). Do not close the page or click twice.',
    'research.quoteVerified': 'Quote verified',
    'research.openSource': 'Open source',
    'research.addSectionHint': 'Break the research question into verifiable pieces.',
    'research.needModel': 'Configure a model first',
    'research.model': 'Research AI model',
    'research.modelHint': 'Every research AI action (outline / organize / summary / extraction / memo) uses this model; switch it from any panel. Defaults to the DSH setting.',
    'research.modelHintShort': 'If your model is out of quota or unavailable, switch it here and retry.',
    'research.modelSwitchHint': 'If the model is out of quota or unavailable, switch it here and retry:',
    'research.pingModel': 'Test model',
    'research.pinging': 'Testing…',
    'research.pingOk': 'Model works: {model} · {ms}ms · reply {text}',
    'research.pingToolOk': 'Model works and structured submission (tool calling) is available: {model} · {ms}ms',
    'research.pingToolWarn': 'Model works but did not use tool calling this time (falls back to JSON text, which can break format); consider another model: {model}',
    'research.pingFail': 'Model unavailable: {msg}',
    'research.needUrl': 'Paste a web link first',
    'research.needExcerpt': 'Paste the paragraph to excerpt first',
    'research.needFile': 'Choose a file first',
    'research.findingsFeedbackPh': 'Optional: tell the AI what to dig into this round, e.g. separate 2024 and 2025 calibers, find a counter-example',
    'research.nextTitle': 'Research',
    'research.nextHint': 'Topic is set — break it into an outline, add sources, extract conclusions',
    'research.nextBody': 'The research stage now has one workspace: editable outline + three source types (web link / excerpt / file) + conclusions with citations, ending in a research memo.',
    'research.open': 'Open research',
    'research.outlineRefine': 'Refine outline with feedback',
    'research.draftRefine': 'Refine memo with feedback',
    'research.url': 'Link',
    'research.organize': 'AI organize sources',
    'research.organizing': 'Organizing sources…',
    'research.organized': '{n} sources organized',
    'research.organizeEmpty': 'Source inbox is empty — add sources first',
    'research.reliability': 'Source type',
    'research.fileTooBig': 'Files over 12 MB need splitting or an excerpt: {names}',
    'research.fixMaterials': 'Repair source file',
    'research.repaired': 'Repaired extensions and re-extracted text for {n} source(s)',
    'research.digestMissing': 'Generate summaries ({n})',
    'research.digesting': 'Summarizing: {done}/{total} {code}',
    'research.digestOne': 'Generate summary (section-by-section reading)',
    'research.digestBadge': 'Summary · {n} parts',
    'research.digestBadgePartial': 'Summary · {n} parts (partial)',
    'research.digestPartialTip': 'File too long: summary covers only the beginning; full text is in View text.',
    'research.digestOnly': 'Only use sources with summaries (recommended: shorter, more reliable prompt)',
    'research.digestCancelled': 'Summary job cancelled after model switch; click Generate summaries again with the new model',
    'research.digestDone': 'Generated summaries for {n} source(s)',
    'research.digestDoneFailed': 'Summaries: {ok} ok, {failed} failed',
    'research.digestNothing': 'All long sources already have summaries',
    'research.digestingBusy': 'A summary job is running; try again later',
    'research.digestError': 'Summary failed: {msg}',
    'research.digestHint': 'Research reads the summary first and only deep-reads the parts it picks; full text is below.',
    'research.dataPoints': 'Data pointers',
    'research.segments': 'Parts',
    'research.selectionInfo': 'Read summaries first, then deep-read {segments} part(s) ({chars} chars)',
    'research.selectionGaps': 'Summary shows gaps',

    /* ---------- 0.7.0 outline stage ---------- */
    'stage.outline': 'Outline',
    'phase.outline': 'Outline',
    'boardCol.outline': 'Outline',
    'outline.title': 'Episode outline',
    'outline.subtitle': 'Decide what this episode says and in what order; the script stage writes directly from these sections.',
    'outline.stats': '{n} sections · target {chars} chars · {refs} refs',
    'outline.baseTitle': 'Thesis and opening',
    'outline.baseHint': 'One thesis drives the whole episode; the opening note only covers the first 30 seconds.',
    'outline.thesis': 'Thesis',
    'outline.thesisPh': 'The one judgement viewers should take away from this episode.',
    'outline.hook': 'Opening strategy',
    'outline.hookPh': 'What image / question / contrast grabs viewers in the first 30 seconds.',
    'outline.sectionsTitle': 'Sections',
    'outline.addSection': 'Add section',
    'outline.addSectionHint': 'Revise the outline before returning; written drafts stay attached to their section.',
    'outline.addSectionManual': 'Write one',
    'outline.emptyTitle': 'Draft this episode outline first',
    'outline.emptyBody': 'Let the AI structure the topic into sections, or write the first version yourself. The script stage writes straight from these sections.',
    'outline.generate': 'AI outline',
    'outline.regen': 'Re-structure outline',
    'outline.generating': 'Structuring…',
    'outline.refine': 'Revise with feedback',
    'outline.feedbackPh': 'Tell the AI what is wrong with this outline: pacing, order, sections to cut or add…',
    'outline.needFeedback': 'Type how you want the outline changed first',
    'outline.needFirst': 'Create an outline before refining it with feedback',
    'outline.done': 'Outline created with {n} sections',
    'outline.droppedRefs': 'Ignored {n} reference code(s) that do not exist in this outline',
    'outline.aiTitle': 'AI outline assistant',
    'outline.aiHint': 'Structure only, no prose',
    'outline.aiIntro': 'The AI structures sections from the topic and the references below; refine it with feedback any time.',
    'outline.aiUnavailable': 'No AI model is available in this host; write the outline manually.',
    'outline.replyLabel': 'AI notes',
    'outline.changeLabel': 'What changed',
    'outline.history': 'Outline history',
    'outline.restore': 'Restore this version',
    'outline.restored': 'Restored outline v{n} (written drafts are kept)',
    'outline.status.open': 'Todo',
    'outline.status.doing': 'Writing',
    'outline.status.done': 'Done',
    'outline.status.cut': 'Cut',
    'outline.sectionTitlePh': 'Section title',
    'outline.sectionBriefPh': 'What this section must accomplish and how far it advances',
    'outline.sectionPointsPh': 'Press Enter to add a point that must be covered',
    'outline.pointAddPh': 'Add another point',
    'outline.targetChars': 'Target chars',
    'outline.moveSection': 'Reorder sections',
    'outline.moveUp': 'Move up',
    'outline.moveDown': 'Move down',
    'outline.deleteSection': 'Delete section',
    'outline.untitledSection': 'Untitled section',
    'outline.collapse': 'Collapse',
    'outline.expand': 'Expand',
    'outline.sectionRefs': 'Section refs',
    'outline.noRefs': 'No references yet; add one in the References panel',
    'outline.refsTitle': 'References',
    'outline.refsHint': 'Optional: links / excerpts / notes used as factual hints only; no research library.',
    'outline.refsEmpty': 'No references yet. Paste a link to fetch its text, or write an excerpt.',
    'outline.refUrlPh': 'Paste a web link…',
    'outline.refFetch': 'Fetch text',
    'outline.refFetching': 'Fetching…',
    'outline.refFetchFailed': 'Fetch failed: {msg}',
    'outline.refChars': '{n} chars',
    'outline.refSave': 'Save as reference',
    'outline.refManualTitlePh': 'Excerpt / note title (optional)',
    'outline.refManualTextPh': 'Paste the passage, data or note you want to reference',
    'outline.refManualEmpty': 'Write a title or text first',
    'outline.refAddManual': 'Add excerpt',
    'outline.refAdded': 'Reference added',
    'outline.addRef': 'Add reference',
    'outline.refTitlePh': 'Reference title',
    'outline.refTextPh': 'Reference text (editable)',
    'outline.refUntitled': 'Untitled reference',
    'outline.refExpand': 'Edit this reference',
    'outline.removeRef': 'Remove this reference',
    'outline.refKind.url': 'Link',
    'outline.refKind.excerpt': 'Excerpt',
    'outline.refKind.note': 'Note',
    'outline.written': '{n} chars written',
    'outline.writtenHint': 'Part of this section is already written in the script stage',
    'outline.toScript': 'Write the script',
    'outline.open': 'Open outline stage',
    'outline.nextTitle': 'Next: shape the outline',
    'outline.nextHint': 'Turn the topic into sections; the script stage writes directly from them.',
    'outline.nextBody': 'There is one outline only: define sections here, then expand them section by section in the script stage.',
    'context.outline': 'Outline thesis',
    'context.outlineBack': 'Back to outline',
    'overview.outline': 'Outline',
    'overview.refs': 'References',
    'overview.targetChars': 'Target chars',
    'script.navTitle': 'Outline nav',
    'script.navHint': 'Click a section to write; numbers are written / target chars.',
    'script.navSummary': '{n} sections · target {target} chars · {refs} refs',
    'script.navChars': '{n} / {target}',
    'script.navCharsNoTarget': '{n} chars',
    'script.navProgress': 'Progress {n}/{total}',
    'script.addInOutline': 'Add section (outline)',
    'script.toOutline': 'Back to outline',
    'script.prevSection': 'Previous',
    'script.nextSection': 'Next',
    'script.needOutlineTitle': 'No outline yet',
    'script.needOutlineBody': 'Shape the sections in the outline stage first; writing here follows them directly.',
    'script.goOutline': 'Open outline',
    'script.sectionRefsLabel': 'Section refs',
    'script.noRefs': 'No references yet; add them in the outline stage or let the AI verify online.',
    'script.contextStats': '{refs} refs · {sections} outline sections',
    'script.refsFromOutline': 'References come from the outline stage.',
  },
}

/** 当前翻译函数；apply 时替换为 locale 服务绑定的 T。 */
let T = (key, params) => {
  const dict = FM_DICT.zh
  const raw = dict[key] || FM_DICT.en[key] || key
  return fmParams(raw, params)
}

/** {name} 占位替换。 */
function fmParams(text, params) {
  if (!params) return text
  return String(text).replace(/\{(\w+)\}/g, (all, key) =>
    Object.prototype.hasOwnProperty.call(params, key) ? String(params[key]) : all,
  )
}

/** 语言切换时触发组件重渲染。 */
function useLocaleTick(locale) {
  return useSyncExternalStore(
    (fn) => locale.subscribe(fn),
    () => locale.getSnapshot().revision,
  )
}

/* ===== 10-model.js ===== */
/* 模型常量与纯函数：阶段、看板列、编号、日期、统计。 */

const FM_STAGES = [
  { id: 'topic', phase: 'pre' },
  { id: 'outline', phase: 'outline' },
  { id: 'script', phase: 'create' },
  { id: 'voice', phase: 'create' },
  { id: 'board', phase: 'create' },
  { id: 'assets', phase: 'produce' },
  { id: 'clips', phase: 'produce' },
  { id: 'publish', phase: 'release' },
]
const FM_STAGE_IDS = FM_STAGES.map((s) => s.id)
const FM_STAGE_MAP = Object.fromEntries(FM_STAGES.map((s) => [s.id, s]))
// 0.7.0 把 research 换成 outline；旧 data / evidence / report / research 在正常化时迁移到 outline。
const FM_LEGACY_RESEARCH_STAGES = ['data', 'evidence', 'report', 'research']

const FM_PHASES = [
  { id: 'pre', stages: ['topic'] },
  { id: 'outline', stages: ['outline'] },
  { id: 'create', stages: ['script', 'voice', 'board'] },
  { id: 'produce', stages: ['assets', 'clips'] },
  { id: 'release', stages: ['publish'] },
]

const FM_BOARD_COLUMNS = [
  { id: 'outline', stages: ['topic', 'outline'] },
  { id: 'create', stages: ['script', 'voice', 'board'] },
  { id: 'produce', stages: ['assets', 'clips'] },
  { id: 'release', stages: ['publish'] },
]

const FM_PLATFORMS = ['B站', '抖音', '视频号', '公众号']
const FM_PUBLISH_STATUS = ['draft', 'scheduled', 'published']
const FM_REVIEW_OPTIONS = [
  { value: '无', key: 'publish.review.none' },
  { value: '广告', key: 'publish.review.sponsor' },
]
const FM_VOICE_STATUS = [
  { value: '未录', key: 'voiceStatus.todo' },
  { value: '试听', key: 'voiceStatus.trial' },
  { value: '已录', key: 'voiceStatus.done' },
]
const FM_SHOT_STATUS = [
  { value: '待制作', key: 'shotStatus.todo' },
  { value: '已生成', key: 'shotStatus.generating' },
  { value: '已合成', key: 'shotStatus.done' },
]
// 分镜三轴：kind 干什么 / route 怎么做 / nature 证据性质（0.6.0）。
const FM_BOARD_KINDS = [
  { value: 'data', key: 'board.kind.data' },
  { value: 'broll', key: 'board.kind.broll' },
  { value: 'icon', key: 'board.kind.icon' },
  { value: 'document', key: 'board.kind.document' },
  { value: 'diagram', key: 'board.kind.diagram' },
  { value: 'portrait', key: 'board.kind.portrait' },
  { value: 'transition', key: 'board.kind.transition' },
]
const FM_BOARD_ROUTES = [
  { value: 'chart', key: 'board.route.chart' },
  { value: 'card', key: 'board.route.card' },
  { value: 'ai-image', key: 'board.route.aiImage' },
  { value: 'ai-video', key: 'board.route.aiVideo' },
  { value: 'stock', key: 'board.route.stock' },
  { value: 'archive', key: 'board.route.archive' },
  { value: 'screenshot', key: 'board.route.screenshot' },
]
const FM_BOARD_NATURES = [
  { value: 'official', key: 'board.nature.official' },
  { value: 'media', key: 'board.nature.media' },
  { value: 'report', key: 'board.nature.report' },
  { value: 'data', key: 'board.nature.data' },
  { value: 'social', key: 'board.nature.social' },
  { value: 'analysis', key: 'board.nature.analysis' },
  { value: 'gap', key: 'board.nature.gap' },
]
const FM_BOARD_CHART_TYPES = [
  { value: 'stat', key: 'board.chart.stat' },
  { value: 'bar', key: 'board.chart.bar' },
  { value: 'line', key: 'board.chart.line' },
  { value: 'composition', key: 'board.chart.composition' },
  { value: 'waterfall', key: 'board.chart.waterfall' },
  { value: 'calendar', key: 'board.chart.calendar' },
  { value: 'table', key: 'board.chart.table' },
]
const FM_BOARD_SHOT_SIZES = [
  { value: 'wide', key: 'board.size.wide' },
  { value: 'medium', key: 'board.size.medium' },
  { value: 'close', key: 'board.size.close' },
  { value: 'detail', key: 'board.size.detail' },
]
const FM_BOARD_CAMERAS = [
  { value: 'static', key: 'board.cam.static' },
  { value: 'push', key: 'board.cam.push' },
  { value: 'pull', key: 'board.cam.pull' },
  { value: 'pan', key: 'board.cam.pan' },
  { value: 'tilt', key: 'board.cam.tilt' },
  { value: 'follow', key: 'board.cam.follow' },
  { value: 'zoom', key: 'board.cam.zoom' },
]
const FM_BOARD_GRANULARITIES = [
  { value: 'coarse', key: 'board.granularity.coarse' },
  { value: 'normal', key: 'board.granularity.normal' },
  { value: 'fine', key: 'board.granularity.fine' },
]
const FM_BOARD_TIMING_SOURCES = ['estimate', 'voice', 'manual', 'mixed']
const FM_BOARD_KIND_ROUTES = {
  data: ['chart', 'card'],
  broll: ['stock', 'ai-video', 'archive'],
  icon: ['archive', 'stock', 'ai-image'],
  document: ['screenshot'],
  diagram: ['card', 'chart'],
  portrait: ['card', 'archive'],
  transition: ['card'],
}
const FM_VOICE_MODES = [
  { value: 'single', key: 'voice.mode.single' },
  { value: 'segments', key: 'voice.mode.segments' },
]
const FM_EVIDENCE_KINDS = [
  { value: '公告', key: 'evidenceKind.official' },
  { value: '报道', key: 'evidenceKind.media' },
  { value: '研报', key: 'evidenceKind.report' },
  { value: '社媒', key: 'evidenceKind.social' },
  { value: '数据', key: 'evidenceKind.data' },
]
const FM_EVIDENCE_STATUS = [
  { value: '已确认', key: 'evidenceStatus.confirmed' },
  { value: '待核', key: 'evidenceStatus.unverified' },
  { value: '受限', key: 'evidenceStatus.limited' },
]
const FM_ASSET_KINDS = [
  { value: 'video', key: 'assetKind.video' },
  { value: 'image', key: 'assetKind.image' },
  { value: 'chart', key: 'assetKind.chart' },
  { value: 'ai', key: 'assetKind.ai' },
  { value: 'audio', key: 'assetKind.audio' },
  { value: 'news', key: 'assetKind.news' },
]
const FM_ASSET_STATUS = [
  { value: '待找', key: 'assetStatus.todo' },
  { value: '已下载', key: 'assetStatus.downloaded' },
  { value: '已采用', key: 'assetStatus.used' },
  { value: '待核', key: 'assetStatus.verify' },
]
const FM_CLIP_USES = [
  { value: '正片', key: 'clipUse.main' },
  { value: '切片', key: 'clipUse.clip' },
  { value: '封面', key: 'clipUse.cover' },
]
const FM_METRIC_KEYS = ['views', 'likes', 'comments', 'coins', 'favorites', 'shares']

/* 研究阶段：大纲小节 / 资料 / 结论 / 研究稿。 */
const FM_RESEARCH_SECTION_KINDS = [
  { value: 'question', key: 'sectionKind.question' },
  { value: 'background', key: 'sectionKind.background' },
  { value: 'data', key: 'sectionKind.data' },
  { value: 'policy', key: 'sectionKind.policy' },
  { value: 'company', key: 'sectionKind.company' },
  { value: 'industry', key: 'sectionKind.industry' },
  { value: 'view', key: 'sectionKind.view' },
  { value: 'risk', key: 'sectionKind.risk' },
]
const FM_RESEARCH_SECTION_STATUS = [
  { value: 'open', key: 'sectionStatus.open' },
  { value: 'doing', key: 'sectionStatus.doing' },
  { value: 'done', key: 'sectionStatus.done' },
  { value: 'cut', key: 'sectionStatus.cut' },
]
const FM_RESEARCH_PRIORITIES = [
  { value: 'high', key: 'priority.high' },
  { value: 'normal', key: 'priority.normal' },
  { value: 'low', key: 'priority.low' },
]

// 文案阶段（0.5.0 共写）：kind 是这一节在叙事里的功能，不是研究分类。
const FM_SCRIPT_SECTION_KINDS = [
  { value: 'hook', key: 'script.kind.hook' },
  { value: 'context', key: 'script.kind.context' },
  { value: 'question', key: 'script.kind.question' },
  { value: 'data', key: 'script.kind.data' },
  { value: 'turn', key: 'script.kind.turn' },
  { value: 'counter', key: 'script.kind.counter' },
  { value: 'conclusion', key: 'script.kind.conclusion' },
  { value: 'close', key: 'script.kind.close' },
]

const FM_SCRIPT_SECTION_STATUS = [
  { value: 'open', key: 'script.status.open' },
  { value: 'doing', key: 'script.status.doing' },
  { value: 'done', key: 'script.status.done' },
  { value: 'cut', key: 'script.status.cut' },
]
const FM_RESEARCH_MATERIAL_KINDS = [
  { value: 'url', key: 'materialKind.url' },
  { value: 'excerpt', key: 'materialKind.excerpt' },
  { value: 'file', key: 'materialKind.file' },
]
const FM_RESEARCH_CONFIDENCE = [
  { value: 'high', key: 'confidence.high' },
  { value: 'medium', key: 'confidence.medium' },
  { value: 'low', key: 'confidence.low' },
]
const FM_FINDING_STATUS = [
  { value: '待核', key: 'findingStatus.todo' },
  { value: '已核实', key: 'findingStatus.verified' },
  { value: '存疑', key: 'findingStatus.doubt' },
]
const FM_RESEARCH_DEPTHS = [
  { value: 'brief', key: 'depth.brief' },
  { value: 'normal', key: 'depth.normal' },
  { value: 'deep', key: 'depth.deep' },
]
const FM_RESEARCH_TABS = [
  { value: 'url', key: 'materialTab.url' },
  { value: 'excerpt', key: 'materialTab.excerpt' },
  { value: 'file', key: 'materialTab.file' },
]

let fmIdCounter = 0
function fmNewId(prefix) {
  fmIdCounter += 1
  return (
    (prefix || 'id') +
    '_' +
    Date.now().toString(36) +
    '_' +
    fmIdCounter.toString(36) +
    Math.random().toString(36).slice(2, 6)
  )
}

function fmNowIso() {
  return new Date().toISOString()
}

function fmClone(value) {
  if (typeof structuredClone === 'function') {
    try {
      return structuredClone(value)
    } catch {
      /* fall through */
    }
  }
  return JSON.parse(JSON.stringify(value))
}

function fmStr(value) {
  return typeof value === 'string' ? value : ''
}

function fmNum(value) {
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

/* ---------- 默认结构 ---------- */

function fmEmptyResearch() {
  return {
    goal: { title: '', question: '', scope: '', success: '' },
    outline: {
      at: '', model: '', promptVersion: '', angles: [], sections: [], gaps: [],
      reply: '', change: '', rounds: [],
    },
    materials: [],
    findings: [],
    draft: {
      id: '', at: '', model: '', promptVersion: '', feedback: '', baseRoundNo: 0,
      title: '', thesis: '', markdown: '', change: '', reply: '',
      conclusions: [], citations: [], openQuestions: [], coverage: [], rounds: [],
      file: '',
    },
    ai: { at: '', model: '', promptVersion: '', reply: '' },
  }
}

function fmEmptyOutline() {
  return {
    at: '', model: '', promptVersion: '', thesis: '', hook: '',
    sections: [],
    refs: [],
    reply: '', change: '', feedback: '', rounds: [],
  }
}

function fmEmptyScript() {
  return {
    targetMinutes: 0,
    notes: '',
    outline: {
      at: '', model: '', promptVersion: '', thesis: '', hook: '',
      sections: [], reply: '', change: '', feedback: '', rounds: [],
    },
    drafts: [],
    assistant: {
      selection: { provider: '', model: '', effort: '' },
      autoCheck: false,
      webSearch: true,
      messages: [],
    },
    parts: [],
  }
}

function fmEmptyBoard() {
  return {
    shots: [],
    timing: { mode: 'estimate', rate: 245, granularity: 'normal', totalSeconds: 0, voiceSeconds: 0, at: '' },
    meta: {
      at: '', model: '', promptVersion: '', lastFeedback: '',
      bySection: {},
      audit: {
        at: '',
        summary: {
          shots: 0, seconds: 0, coverage: 0, offscreen: 0, unsourced: 0,
          missingFindings: 0, unknownEvidence: 0, unknownAssets: 0, missingVisual: 0,
          needData: 0, warnings: 0,
        },
      },
    },
  }
}

function fmEmptyVoice() {
  return {
    status: '未录', totalSeconds: 0, scriptVersion: '', scriptFingerprint: '',
    mode: '', audioName: '', audioDuration: 0, updatedAt: '', segments: [],
  }
}

function fmEmptyProject() {
  return {
    id: '',
    episodeNo: 0,
    title: '',
    folder: '',
    date: '',
    stage: 'topic',
    done: {},
    platforms: [],
    sponsor: { enabled: false, brand: '', brief: '' },
    publishAt: '',
    publishStatus: 'draft',
    priority: 'normal',
    createdAt: '',
    updatedAt: '',
    folderScan: null,
    stages: {
      topic: {
        event: '',
        question: '',
        audience: '',
        hook: '',
        conclusion: '',
        angle: '',
        riskNotes: '',
        titleIdeas: [],
        ai: { at: '', model: '', promptVersion: '', sources: [], suggestions: [], rounds: [] },
      },
      research: fmEmptyResearch(),
      outline: fmEmptyOutline(),
      script: fmEmptyScript(),
      voice: fmEmptyVoice(),
      board: fmEmptyBoard(),
      assets: [],
      clips: [],
      publish: {
        platform: 'B站',
        at: '',
        url: '',
        cover: '',
        review: '无',
        metrics: { views: 0, likes: 0, comments: 0, coins: 0, favorites: 0, shares: 0 },
        note: '',
      },
    },
  }
}

function fmEmptyState() {
  return {
    version: 1,
    createdAt: fmNowIso(),
    updatedAt: fmNowIso(),
    meta: {
      // 期目录根由用户在「扫描导入」里自己填，不预设本机盘符。
      roots: [],
      platforms: FM_PLATFORMS.slice(),
      ai: { provider: '', model: '' },
      research: { depth: 'normal' },
    },
    ui: { view: 'projects', projectId: null },
    projects: [],
  }
}

/* ---------- 归一化（容错历史数据） ---------- */

function fmNormalizeRows(list, proto) {
  if (!Array.isArray(list)) return []
  const out = []
  for (const raw of list) {
    if (!raw || typeof raw !== 'object') continue
    const row = { id: fmStr(raw.id) || fmNewId('row') }
    for (const key of Object.keys(proto)) {
      if (key === 'id') continue
      row[key] = proto[key]
      if (Object.prototype.hasOwnProperty.call(raw, key)) row[key] = raw[key]
    }
    // 保留未知字段，方便后续版本扩展
    for (const key of Object.keys(raw)) {
      if (!Object.prototype.hasOwnProperty.call(row, key)) row[key] = raw[key]
    }
    out.push(row)
  }
  return out
}

const FM_ROW_PROTO = {
  assets: { code: '', kind: 'video', usage: '', source: '', file: '', status: '待找', note: '' },
  clips: { code: '', file: '', start: '', end: '', use: '正片', note: '' },
}

/* ---------- 研究阶段的归一化与旧数据迁移 ---------- */

const FM_SECTION_KIND_VALUES = FM_RESEARCH_SECTION_KINDS.map((item) => item.value)
const FM_SECTION_STATUS_VALUES = FM_RESEARCH_SECTION_STATUS.map((item) => item.value)
const FM_MATERIAL_KIND_VALUES = FM_RESEARCH_MATERIAL_KINDS.map((item) => item.value)
const FM_MATERIAL_STATUS_VALUES = ['ok', 'partial', 'unparsed', 'failed']
const FM_CONFIDENCE_VALUES = FM_RESEARCH_CONFIDENCE.map((item) => item.value)
const FM_FINDING_STATUS_VALUES = FM_FINDING_STATUS.map((item) => item.value)

function fmText(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function fmPick(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback
}

function fmNormalizeResearchSections(value) {
  if (!Array.isArray(value)) return []
  const out = []
  for (const raw of value.slice(0, 40)) {
    if (!raw || typeof raw !== 'object') continue
    const title = fmText(raw.title).slice(0, 200)
    if (!title) continue
    out.push({
      id: fmStr(raw.id) || fmNewId('sec'),
      title,
      kind: fmPick(raw.kind, FM_SECTION_KIND_VALUES, 'question'),
      note: fmText(raw.note).slice(0, 1500),
      status: fmPick(raw.status, FM_SECTION_STATUS_VALUES, 'open'),
      priority: fmPick(raw.priority, ['high', 'normal', 'low'], 'normal'),
      queries: Array.isArray(raw.queries)
        ? raw.queries.map((q) => fmText(q).slice(0, 200)).filter(Boolean).slice(0, 6)
        : [],
    })
  }
  return out
}

function fmNormalizeDigestMeta(value) {
  const src = value && typeof value === 'object' ? value : {}
  return {
    at: fmStr(src.at),
    model: fmStr(src.model),
    promptVersion: fmStr(src.promptVersion),
    segments: fmNum(src.segments),
    chars: fmNum(src.chars),
    covered: fmNum(src.covered),
    total: fmNum(src.total),
    sidecar: fmStr(src.sidecar).slice(0, 600),
    status: ['ok', 'partial', 'failed'].includes(src.status) ? src.status : '',
  }
}

function fmNormalizeMaterials(value) {  if (!Array.isArray(value)) return []
  const out = []
  for (const raw of value.slice(0, 300)) {
    if (!raw || typeof raw !== 'object') continue
    out.push({
      id: fmStr(raw.id) || fmNewId('mat'),
      code: fmStr(raw.code) || `M${String(out.length + 1).padStart(2, '0')}`,
      kind: fmPick(raw.kind, FM_MATERIAL_KIND_VALUES, 'url'),
      title: fmText(raw.title).slice(0, 300) || fmStr(raw.url),
      url: fmStr(raw.url).slice(0, 2000),
      excerpt: fmStr(raw.excerpt).slice(0, 20000),
      note: fmText(raw.note).slice(0, 1200),
      file: fmStr(raw.file).slice(0, 600),
      bytes: fmNum(raw.bytes),
      chars: fmNum(raw.chars),
      hash: fmStr(raw.hash).slice(0, 64),
      addedAt: fmStr(raw.addedAt),
      fetchedAt: fmStr(raw.fetchedAt),
      status: fmPick(raw.status, FM_MATERIAL_STATUS_VALUES, 'ok'),
      extract: fmStr(raw.extract).slice(0, 40),
      parseNote: fmStr(raw.parseNote).slice(0, 400),
      sectionIds: Array.isArray(raw.sectionIds)
        ? raw.sectionIds.filter((id) => typeof id === 'string').slice(0, 12)
        : [],
      from: fmStr(raw.from) || 'manual',
      summary: fmStr(raw.summary).slice(0, 3000),
      keyPoints: Array.isArray(raw.keyPoints)
        ? raw.keyPoints.filter((row) => typeof row === 'string').slice(0, 12)
        : [],
      reliability: fmStr(raw.reliability).slice(0, 40),
      query: fmStr(raw.query).slice(0, 200),
      digest: fmNormalizeDigestMeta(raw.digest),
    })
  }
  return out
}

function fmNormalizeFindings(value) {
  if (!Array.isArray(value)) return []
  return value
    .slice(0, 400)
    .filter((raw) => raw && typeof raw === 'object')
    .map((raw) => ({
      id: fmStr(raw.id) || fmNewId('find'),
      sectionId: fmStr(raw.sectionId),
      sectionTitle: fmText(raw.sectionTitle).slice(0, 200),
      statement: fmText(raw.statement).slice(0, 1200),
      metric: fmText(raw.metric).slice(0, 160),
      value: fmText(raw.value).slice(0, 160),
      unit: fmText(raw.unit).slice(0, 80),
      period: fmText(raw.period).slice(0, 120),
      sourceId: fmStr(raw.sourceId),
      sourceCode: fmText(raw.sourceCode).slice(0, 40),
      quote: fmStr(raw.quote).slice(0, 2000),
      quoteVerified: raw.quoteVerified === true,
      confidence: fmPick(raw.confidence, FM_CONFIDENCE_VALUES, 'medium'),
      status: fmPick(raw.status, FM_FINDING_STATUS_VALUES, '待核'),
      note: fmText(raw.note).slice(0, 800),
      at: fmStr(raw.at),
      model: fmStr(raw.model),
      batchId: fmStr(raw.batchId),
    }))
}

function fmNormalizeDraftBody(raw, markdownLimit) {
  const src = raw && typeof raw === 'object' ? raw : {}
  const limit = markdownLimit || 200000
  return {
    id: fmStr(src.id),
    at: fmStr(src.at),
    model: fmStr(src.model),
    promptVersion: fmStr(src.promptVersion),
    feedback: fmText(src.feedback).slice(0, 1200),
    baseRoundNo: fmNum(src.baseRoundNo),
    change: fmText(src.change).slice(0, 600),
    reply: fmText(src.reply).slice(0, 1500),
    title: fmText(src.title).slice(0, 200),
    thesis: fmText(src.thesis).slice(0, 800),
    markdown: fmStr(src.markdown).slice(0, limit),
    conclusions: Array.isArray(src.conclusions)
      ? src.conclusions.filter((row) => row && typeof row === 'object').slice(0, 12).map((row) => ({
        text: fmText(row.text).slice(0, 1500),
        evidence: Array.isArray(row.evidence) ? row.evidence.filter((x) => typeof x === 'string').slice(0, 12) : [],
        confidence: fmPick(row.confidence, FM_CONFIDENCE_VALUES, 'medium'),
        caveat: fmText(row.caveat).slice(0, 600),
      }))
      : [],
    citations: Array.isArray(src.citations)
      ? src.citations.filter((row) => row && typeof row === 'object').slice(0, 80).map((row) => ({
        code: fmText(row.code).slice(0, 20),
        title: fmText(row.title).slice(0, 300),
        url: fmStr(row.url).slice(0, 2000),
        quote: fmStr(row.quote).slice(0, 3000),
      }))
      : [],
    openQuestions: Array.isArray(src.openQuestions)
      ? src.openQuestions.filter((row) => typeof row === 'string').slice(0, 20)
      : [],
    coverage: Array.isArray(src.coverage)
      ? src.coverage.filter((row) => row && typeof row === 'object').slice(0, 30)
      : [],
    file: fmStr(src.file).slice(0, 600),
  }
}

function fmNormalizeResearch(raw, stages) {
  const src = raw && typeof raw === 'object' ? raw : {}
  const out = fmEmptyResearch()
  const goal = src.goal && typeof src.goal === 'object' ? src.goal : {}
  out.goal = {
    title: fmText(goal.title).slice(0, 200),
    question: fmText(goal.question).slice(0, 600),
    scope: fmText(goal.scope).slice(0, 1200),
    success: fmText(goal.success).slice(0, 600),
  }
  const outline = src.outline && typeof src.outline === 'object' ? src.outline : {}
  out.outline = {
    at: fmStr(outline.at),
    model: fmStr(outline.model),
    promptVersion: fmStr(outline.promptVersion),
    angles: Array.isArray(outline.angles) ? outline.angles.filter((row) => typeof row === 'string').slice(0, 8) : [],
    sections: fmNormalizeResearchSections(outline.sections),
    gaps: Array.isArray(outline.gaps) ? outline.gaps.filter((row) => typeof row === 'string').slice(0, 20) : [],
    reply: fmText(outline.reply).slice(0, 1500),
    change: fmText(outline.change).slice(0, 600),
    rounds: Array.isArray(outline.rounds)
      ? outline.rounds.filter((row) => row && typeof row === 'object').slice(-8).map((row) => ({
        id: fmStr(row.id),
        at: fmStr(row.at),
        model: fmStr(row.model),
        promptVersion: fmStr(row.promptVersion),
        feedback: fmText(row.feedback).slice(0, 1200),
        baseRoundNo: fmNum(row.baseRoundNo),
        mode: row.mode === 'refine' ? 'refine' : 'fresh',
        angles: Array.isArray(row.angles) ? row.angles.filter((x) => typeof x === 'string').slice(0, 8) : [],
        sections: fmNormalizeResearchSections(row.sections),
        gaps: Array.isArray(row.gaps) ? row.gaps.filter((x) => typeof x === 'string').slice(0, 20) : [],
        reply: fmText(row.reply).slice(0, 1500),
        change: fmText(row.change).slice(0, 600),
      }))
      : [],
  }
  out.materials = fmNormalizeMaterials(src.materials)
  out.findings = fmNormalizeFindings(src.findings)
  const draftRaw = src.draft && typeof src.draft === 'object' ? src.draft : {}
  out.draft = fmNormalizeDraftBody(draftRaw)
  out.draft.rounds = Array.isArray(draftRaw.rounds)
    ? draftRaw.rounds.filter((row) => row && typeof row === 'object').slice(-5).map((row) => fmNormalizeDraftBody(row, 60000))
    : []
  const ai = src.ai && typeof src.ai === 'object' ? src.ai : {}
  out.ai = {
    at: fmStr(ai.at),
    model: fmStr(ai.model),
    promptVersion: fmStr(ai.promptVersion),
    reply: fmText(ai.reply).slice(0, 1500),
  }

  // 旧数据迁移：旧三阶段 / 选题里的研究提纲 → 新研究阶段（只迁移一次）
  const legacyStageRows = [stages.data, stages.evidence, stages.report].some((rows) => Array.isArray(rows) && rows.length > 0)
  const legacyPlan = starsHavePlan(stages)
  if ((legacyStageRows || legacyPlan) && !out.outline.sections.length && !out.materials.length && !out.findings.length) {
    const migrated = fmLegacyResearch(stages)
    if (!out.goal.title && !out.goal.question) out.goal = migrated.goal
    out.outline.sections = migrated.outline.sections
    out.outline.gaps = migrated.outline.gaps
    out.materials = migrated.materials
    out.findings = migrated.findings
  }
  return out
}

function starsHavePlan(stages) {
  const plan = stages.topic && typeof stages.topic === 'object' ? stages.topic.plan : null
  return Boolean(
    plan &&
      typeof plan === 'object' &&
      ['questions', 'dataPoints', 'sources', 'reports', 'risks'].some((key) => Array.isArray(plan[key]) && plan[key].length),
  )
}

/** 旧三阶段 + 研究提纲 → 研究阶段。 */
function fmLegacyResearch(stages) {
  const out = fmEmptyResearch()
  const topic = stages.topic && typeof stages.topic === 'object' ? stages.topic : {}
  const plan = topic.plan && typeof topic.plan === 'object' ? topic.plan : {}
  out.goal = {
    title: (fmText(topic.question) || fmText(topic.event)).slice(0, 200),
    question: fmText(topic.question).slice(0, 600),
    scope: (fmText(topic.angle) || fmText(topic.riskNotes)).slice(0, 1200),
    success: '',
  }
  out.outline.sections = (Array.isArray(plan.questions) ? plan.questions : [])
    .map((question) => fmText(question))
    .filter(Boolean)
    .slice(0, 12)
    .map((title, index) => ({
      id: `sec-legacy-${index + 1}`,
      title: title.slice(0, 200),
      kind: 'question',
      note: '',
      status: 'open',
      priority: 'normal',
      queries: [],
    }))
  const gaps = []
  for (const row of Array.isArray(plan.sources) ? plan.sources : []) {
    if (!row || typeof row !== 'object') continue
    const title = fmText(row.title) || fmText(row.query)
    if (!title) continue
    gaps.push(`待找：${title}${fmText(row.query) && fmText(row.query) !== title ? `（检索：${fmText(row.query)}）` : ''}`)
  }
  for (const row of Array.isArray(plan.reports) ? plan.reports : []) {
    if (row && typeof row === 'object' && fmText(row.focus)) gaps.push(`研报方向：${fmText(row.focus)}`)
  }
  for (const risk of Array.isArray(plan.risks) ? plan.risks : []) {
    if (fmText(risk)) gaps.push(`待核：${fmText(risk)}`)
  }
  out.outline.gaps = gaps.slice(0, 20)

  let findNo = 0
  for (const row of Array.isArray(stages.data) ? stages.data : []) {
    if (!row || typeof row !== 'object') continue
    const metric = fmText(row.metric)
    if (!metric) continue
    findNo += 1
    out.findings.push({
      id: `find-legacy-${findNo}`,
      sectionId: '',
      sectionTitle: '',
      statement: metric,
      metric,
      value: fmText(row.value),
      unit: fmText(row.unit),
      period: fmText(row.period),
      sourceId: '',
      sourceCode: '',
      quote: '',
      quoteVerified: false,
      confidence: 'medium',
      status: '待核',
      note: [fmText(row.source), fmText(row.note)].filter(Boolean).join(' · ').slice(0, 800),
      at: '',
      model: '',
      batchId: 'legacy',
    })
  }

  let matNo = 0
  for (const row of Array.isArray(stages.evidence) ? stages.evidence : []) {
    if (!row || typeof row !== 'object') continue
    if (!fmText(row.title) && !fmText(row.url)) continue
    matNo += 1
    const url = fmStr(row.url)
    out.materials.push({
      id: `mat-legacy-${matNo}`,
      code: `M${String(matNo).padStart(2, '0')}`,
      kind: url ? 'url' : 'excerpt',
      title: fmText(row.title) || url,
      url,
      excerpt: fmStr(row.excerpt),
      note: `迁移自旧「资料」阶段${fmText(row.code) ? `（原编号 ${fmText(row.code)}）` : ''}`,
      file: '',
      bytes: 0,
      chars: fmStr(row.excerpt).length,
      hash: '',
      addedAt: '',
      fetchedAt: '',
      status: 'ok',
      extract: 'text',
      parseNote: '',
      sectionIds: [],
      from: 'legacy',
      summary: '',
      keyPoints: [],
      reliability: '',
      query: '',
      digest: fmNormalizeDigestMeta(),
    })
  }
  for (const row of Array.isArray(stages.report) ? stages.report : []) {
    if (!row || typeof row !== 'object') continue
    const title = fmText(row.title) || fmText(row.keyPoints) || fmText(row.org)
    if (!title) continue
    matNo += 1
    out.materials.push({
      id: `mat-legacy-${matNo}`,
      code: `M${String(matNo).padStart(2, '0')}`,
      kind: fmStr(row.url) ? 'url' : 'file',
      title,
      url: fmStr(row.url),
      excerpt: '',
      note: ['迁移自旧「研报」阶段', fmText(row.org), fmText(row.date), fmText(row.keyPoints)].filter(Boolean).join(' · ').slice(0, 1200),
      file: fmStr(row.file),
      bytes: 0,
      chars: fmText(row.keyPoints).length,
      hash: '',
      addedAt: '',
      fetchedAt: '',
      status: 'ok',
      extract: 'none',
      parseNote: '旧研报记录，需要重新上传文件或贴链接',
      sectionIds: [],
      from: 'legacy',
      summary: '',
      keyPoints: [],
      reliability: '',
      query: '',
      digest: fmNormalizeDigestMeta(),
    })
  }
  return out
}

/* ---------- 文案阶段（共写）归一化 ---------- */

const FM_SCRIPT_SECTION_KIND_VALUES = FM_SCRIPT_SECTION_KINDS.map((item) => item.value)
const FM_SCRIPT_SECTION_STATUS_VALUES = FM_RESEARCH_SECTION_STATUS.map((item) => item.value)
const FM_SCRIPT_MESSAGE_LIMIT = 30

function fmNormalizeScriptEvidence(value) {
  const rows = Array.isArray(value)
    ? value
    : typeof value === 'string' && value.trim()
      ? [value]
      : []
  const out = []
  for (const raw of rows) {
    for (const token of String(raw || '').split(/[、,，;；\s]+/)) {
      const code = token.replace(/^\[|\]$/g, '').toUpperCase()
      if (/^[MF]\d{1,3}$/.test(code) && !out.includes(code)) out.push(code)
    }
  }
  return out.slice(0, 12)
}

function fmNormalizeScriptSections(value) {
  if (!Array.isArray(value)) return []
  const out = []
  for (const raw of value.slice(0, 20)) {
    if (!raw || typeof raw !== 'object') continue
    const title = fmText(raw.title).slice(0, 200) || T('script.untitledSection')
    out.push({
      id: fmStr(raw.id) || fmNewId('sc'),
      title,
      brief: fmText(raw.brief).slice(0, 1200),
      keyPoints: (Array.isArray(raw.keyPoints)
        ? raw.keyPoints
        : typeof raw.keyPoints === 'string'
          ? raw.keyPoints.split(/[；;、]/)
          : []
      ).map((item) => fmText(item).slice(0, 200)).filter(Boolean).slice(0, 8),
      evidence: fmNormalizeScriptEvidence(raw.evidence),
      targetChars: Math.max(0, Math.min(8000, Math.round(fmNum(raw.targetChars)))),
      kind: fmPick(raw.kind, FM_SCRIPT_SECTION_KIND_VALUES, 'question'),
      status: fmPick(raw.status, FM_SCRIPT_SECTION_STATUS_VALUES, 'open'),
    })
  }
  return out
}

function fmNormalizeScriptOutlineRow(raw) {
  const src = raw && typeof raw === 'object' ? raw : {}
  return {
    id: fmStr(src.id),
    at: fmStr(src.at),
    model: fmStr(src.model),
    promptVersion: fmStr(src.promptVersion),
    feedback: fmText(src.feedback).slice(0, 1200),
    mode: src.mode === 'refine' ? 'refine' : 'fresh',
    thesis: fmText(src.thesis).slice(0, 1000),
    hook: fmText(src.hook).slice(0, 1000),
    sections: fmNormalizeScriptSections(src.sections),
    reply: fmText(src.reply).slice(0, 1500),
    change: fmText(src.change).slice(0, 600),
  }
}

function fmNormalizeScriptOutline(value) {
  const src = value && typeof value === 'object' ? value : {}
  return {
    at: fmStr(src.at),
    model: fmStr(src.model),
    promptVersion: fmStr(src.promptVersion),
    thesis: fmText(src.thesis).slice(0, 1000),
    hook: fmText(src.hook).slice(0, 1000),
    sections: fmNormalizeScriptSections(src.sections),
    reply: fmText(src.reply).slice(0, 1500),
    change: fmText(src.change).slice(0, 600),
    feedback: fmText(src.feedback).slice(0, 1200),
    rounds: Array.isArray(src.rounds) ? src.rounds.filter((row) => row && typeof row === 'object').slice(-8).map(fmNormalizeScriptOutlineRow) : [],
  }
}

function fmNormalizeScriptDrafts(value) {
  if (!Array.isArray(value)) return []
  return value
    .slice(0, 40)
    .filter((raw) => raw && typeof raw === 'object')
    .map((raw) => ({
      id: fmStr(raw.id) || fmNewId('sd'),
      outlineId: fmStr(raw.outlineId).slice(0, 60),
      text: typeof raw.text === 'string' ? raw.text.slice(0, 40000) : '',
      updatedAt: fmStr(raw.updatedAt),
    }))
}

function fmNormalizeScriptAssistant(value) {
  const src = value && typeof value === 'object' ? value : {}
  const selection = src.selection && typeof src.selection === 'object' ? src.selection : {}
  return {
    selection: {
      provider: fmStr(selection.provider).slice(0, 120),
      model: fmStr(selection.model).slice(0, 120),
      effort: fmStr(selection.effort).slice(0, 40),
    },
    autoCheck: src.autoCheck === true,
    webSearch: src.webSearch !== false,
    messages: Array.isArray(src.messages)
      ? src.messages
        .filter((row) => row && typeof row === 'object')
        .slice(-FM_SCRIPT_MESSAGE_LIMIT)
        .map((row) => ({
          id: fmStr(row.id) || fmNewId('sm'),
          at: fmStr(row.at),
          role: row.role === 'user' ? 'user' : 'assistant',
          sectionId: fmStr(row.sectionId).slice(0, 60),
          mode: fmStr(row.mode).slice(0, 20),
          question: fmText(row.question).slice(0, 2000),
          text: typeof row.text === 'string' ? row.text.slice(0, 40000) : '',
          reasoning: typeof row.reasoning === 'string' ? row.reasoning.slice(0, 30000) : '',
          model: fmStr(row.model).slice(0, 120),
          provider: fmStr(row.provider).slice(0, 120),
          refs: Array.isArray(row.refs)
            ? row.refs.filter((ref) => ref && typeof ref === 'object').slice(0, 16).map((ref) => ({
              kind: fmStr(ref.kind).slice(0, 20),
              code: fmStr(ref.code).slice(0, 40),
              title: fmText(ref.title).slice(0, 200),
              sourceId: fmStr(ref.sourceId).slice(0, 60),
              sourceCode: fmStr(ref.sourceCode).slice(0, 40),
            }))
            : [],
          target: row.target && typeof row.target === 'object'
            ? {
                start: Math.max(0, Math.round(fmNum(row.target.start))),
                end: Math.max(0, Math.round(fmNum(row.target.end))),
                text: fmStr(row.target.text).slice(0, 4000),
              }
            : null,
          web: Array.isArray(row.web)
            ? row.web.filter((ref) => ref && typeof ref === 'object').slice(0, 6).map((ref) => ({
              id: fmStr(ref.id).slice(0, 20),
              title: fmText(ref.title).slice(0, 200),
              url: fmStr(ref.url).slice(0, 1200),
              snippet: fmStr(ref.snippet).slice(0, 1200),
              query: fmStr(ref.query).slice(0, 120),
            }))
            : [],
          usage: row.usage && typeof row.usage === 'object'
            ? { inputTokens: fmNum(row.usage.inputTokens), outputTokens: fmNum(row.usage.outputTokens) }
            : null,
          elapsedMs: fmNum(row.elapsedMs),
        }))
      : [],
  }
}

function fmNormalizeScript(value) {
  const script = value && typeof value === 'object' ? value : {}
  const parts = []
  for (const rawPart of Array.isArray(script.parts) ? script.parts : []) {
    if (!rawPart || typeof rawPart !== 'object') continue
    const paragraphs = []
    for (const rawP of Array.isArray(rawPart.paragraphs) ? rawPart.paragraphs : []) {
      if (!rawP || typeof rawP !== 'object') continue
      paragraphs.push({ id: fmStr(rawP.id) || fmNewId('p'), text: fmStr(rawP.text) })
    }
    parts.push({ id: fmStr(rawPart.id) || fmNewId('pt'), part: fmStr(rawPart.part), paragraphs })
  }
  return {
    targetMinutes: fmNum(script.targetMinutes),
    notes: fmStr(script.notes),
    outline: fmNormalizeScriptOutline(script.outline),
    drafts: fmNormalizeScriptDrafts(script.drafts),
    assistant: fmNormalizeScriptAssistant(script.assistant),
    parts,
  }
}

/* ---------- 大纲阶段归一化（0.7.0，与 Host src/schema.js 保持同形） ---------- */

const FM_OUTLINE_REF_KINDS = ['url', 'excerpt', 'note']
// 旧研究大纲的小节类型 → 文案叙事类型。
const FM_RESEARCH_TO_OUTLINE_KIND = {
  background: 'context',
  question: 'question',
  data: 'data',
  policy: 'context',
  company: 'context',
  industry: 'context',
  view: 'conclusion',
  risk: 'counter',
}

function fmNormalizeOutlineSections(value) {
  if (!Array.isArray(value)) return []
  const out = []
  for (const raw of value.slice(0, 20)) {
    if (!raw || typeof raw !== 'object') continue
    const title = fmText(raw.title).slice(0, 200) || '未命名小节'
    out.push({
      id: fmStr(raw.id) || fmNewId('sc'),
      title,
      brief: fmText(raw.brief).slice(0, 1200),
      keyPoints: (Array.isArray(raw.keyPoints)
        ? raw.keyPoints
        : typeof raw.keyPoints === 'string'
          ? raw.keyPoints.split(/[；;、]/)
          : []
      ).map((item) => fmText(item).slice(0, 200)).filter(Boolean).slice(0, 8),
      targetChars: Math.max(0, Math.min(20000, Math.round(fmNum(raw.targetChars)))),
      kind: fmPick(raw.kind, FM_SCRIPT_SECTION_KIND_VALUES, 'question'),
      status: fmPick(raw.status, FM_SCRIPT_SECTION_STATUS_VALUES, 'open'),
    })
  }
  return out
}

function fmNormalizeOutlineRound(row) {
  const src = row && typeof row === 'object' ? row : {}
  return {
    id: fmStr(src.id),
    at: fmStr(src.at),
    model: fmStr(src.model),
    promptVersion: fmStr(src.promptVersion),
    feedback: fmText(src.feedback).slice(0, 1200),
    mode: src.mode === 'refine' ? 'refine' : 'fresh',
    thesis: fmText(src.thesis).slice(0, 1000),
    hook: fmText(src.hook).slice(0, 1000),
    sections: fmNormalizeOutlineSections(src.sections),
    reply: fmText(src.reply).slice(0, 1500),
    change: fmText(src.change).slice(0, 600),
  }
}

function fmNormalizeOutlineRefs(value) {
  if (!Array.isArray(value)) return []
  return value
    .slice(0, 30)
    .filter((row) => row && typeof row === 'object')
    .map((row, index) => ({
      id: fmStr(row.id) || fmNewId('ref'),
      kind: fmPick(row.kind, FM_OUTLINE_REF_KINDS, 'note'),
      title: fmText(row.title).slice(0, 200),
      url: fmStr(row.url).slice(0, 1200),
      text: typeof row.text === 'string' ? row.text.slice(0, 8000) : '',
      at: fmStr(row.at),
    }))
}

/** 大纲为空时，从旧口播大纲 / 研究大纲 / 选题 plan 迁移一次（与 Host 一致）。 */
function fmLegacyOutlineFrom(stages) {
  const src = stages && typeof stages === 'object' ? stages : {}
  const scriptOutline = src.script && typeof src.script === 'object' && src.script.outline && typeof src.script.outline === 'object'
    ? src.script.outline
    : {}
  const scriptSections = fmNormalizeScriptSections(scriptOutline.sections)
  if (scriptSections.length) {
    return {
      thesis: fmText(scriptOutline.thesis).slice(0, 1000),
      hook: fmText(scriptOutline.hook).slice(0, 1000),
      sections: scriptSections.map((row) => ({
        id: row.id,
        title: row.title,
        brief: row.brief,
        keyPoints: row.keyPoints,
        targetChars: row.targetChars,
        kind: row.kind,
        status: row.status,
      })),
      reply: fmText(scriptOutline.reply).slice(0, 1500),
      change: fmText(scriptOutline.change).slice(0, 600) || '从旧口播大纲迁移',
      rounds: Array.isArray(scriptOutline.rounds)
        ? scriptOutline.rounds.filter((row) => row && typeof row === 'object').slice(-8).map(fmNormalizeOutlineRound)
        : [],
    }
  }
  const researchOutline = src.research && typeof src.research === 'object' && src.research.outline && typeof src.research.outline === 'object'
    ? src.research.outline
    : {}
  const researchSections = Array.isArray(researchOutline.sections)
    ? researchOutline.sections.filter((row) => row && typeof row === 'object').slice(0, 40)
    : []
  if (researchSections.length) {
    return {
      thesis: '',
      hook: '',
      sections: researchSections.map((row, index) => ({
        id: fmStr(row.id) || fmNewId('sc'),
        title: fmText(row.title).slice(0, 200) || '未命名小节',
        brief: fmText(row.note).slice(0, 1200),
        keyPoints: [],
        targetChars: 0,
        kind: FM_RESEARCH_TO_OUTLINE_KIND[row.kind] || 'question',
        status: row.status === 'cut' ? 'cut' : row.status === 'done' ? 'done' : 'open',
      })),
      reply: fmText(researchOutline.reply).slice(0, 1500),
      change: '从旧研究大纲迁移',
      rounds: [],
    }
  }
  const topic = src.topic && typeof src.topic === 'object' ? src.topic : {}
  const plan = topic.plan && typeof topic.plan === 'object' ? topic.plan : {}
  const questions = Array.isArray(plan.questions)
    ? plan.questions.filter((row) => typeof row === 'string' && row.trim()).slice(0, 12)
    : []
  if (!questions.length) return null
  return {
    thesis: fmText(topic.conclusion).slice(0, 1000),
    hook: fmText(topic.hook).slice(0, 1000),
    sections: questions.map((title, index) => ({
      id: fmNewId('sc'),
      title: fmText(title).slice(0, 200),
      brief: '',
      keyPoints: [],
      targetChars: 0,
      kind: 'question',
      status: 'open',
    })),
    reply: '',
    change: '从旧选题研究提纲迁移',
    rounds: [],
  }
}

function fmNormalizeOutline(value, stages) {
  const src = value && typeof value === 'object' ? value : {}
  const out = {
    at: fmStr(src.at),
    model: fmStr(src.model),
    promptVersion: fmStr(src.promptVersion),
    thesis: fmText(src.thesis).slice(0, 1000),
    hook: fmText(src.hook).slice(0, 1000),
    sections: fmNormalizeOutlineSections(src.sections),
    refs: fmNormalizeOutlineRefs(src.refs),
    reply: fmText(src.reply).slice(0, 1500),
    change: fmText(src.change).slice(0, 600),
    feedback: fmText(src.feedback).slice(0, 1200),
    rounds: Array.isArray(src.rounds)
      ? src.rounds.filter((row) => row && typeof row === 'object').slice(-8).map(fmNormalizeOutlineRound)
      : [],
  }
  if (!out.sections.length) {
    const migrated = fmLegacyOutlineFrom(stages)
    if (migrated) {
      out.thesis = out.thesis || migrated.thesis
      out.hook = out.hook || migrated.hook
      out.sections = migrated.sections
      out.reply = out.reply || migrated.reply
      out.change = out.change || migrated.change
      if (!out.rounds.length) out.rounds = migrated.rounds
    }
  }
  return out
}

/* ---------- 分镜 / 配音归一化（与 Host src/schema.js 保持同形） ---------- */

const FM_BOARD_KIND_VALUES = FM_BOARD_KINDS.map((item) => item.value)
const FM_BOARD_ROUTE_VALUES = FM_BOARD_ROUTES.map((item) => item.value)
const FM_BOARD_NATURE_VALUES = FM_BOARD_NATURES.map((item) => item.value)
const FM_BOARD_CHART_TYPE_VALUES = FM_BOARD_CHART_TYPES.map((item) => item.value)
const FM_BOARD_SHOT_SIZE_VALUES = FM_BOARD_SHOT_SIZES.map((item) => item.value)
const FM_BOARD_CAMERA_VALUES = FM_BOARD_CAMERAS.map((item) => item.value)
const FM_BOARD_GRANULARITY_VALUES = FM_BOARD_GRANULARITIES.map((item) => item.value)
const FM_VOICE_MODE_VALUES = FM_VOICE_MODES.map((item) => item.value)

function fmRound2(value) {
  return Math.round((Number.isFinite(value) ? value : 0) * 100) / 100
}

/** 宽松数值：'46'、'1,200'、'2.83%' 都能读出数字；读不出返回 0。 */
function fmNumberValue(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  const raw = String(value === undefined || value === null ? '' : value)
    .replace(/[,，\s%]/g, '')
    .replace(/[^0-9.\-]/g, '')
  const parsed = Number(raw)
  return Number.isFinite(parsed) ? parsed : 0
}

/** 旧分镜把「画面 / 动效 / 镜号」塞在 desc 里；拆不出来就整段当画面。 */
function fmSplitLegacyShotDesc(value) {
  const source = fmText(value)
  if (!source) return { visual: '', motion: '', code: '', sourceNote: '' }
  const field = (name) => {
    const match = new RegExp(`【${name}】([\\s\\S]*?)(?=【|$)`, 'u').exec(source)
    return match ? match[1].trim() : ''
  }
  const visual = field('画面')
  const motion = field('动效')
  const code = field('镜号')
  if (visual || motion || code) return { visual, motion, code, sourceNote: '' }
  return { visual: source, motion: '', code: '', sourceNote: '' }
}

function fmSplitLegacyCodes(value) {
  const rows = Array.isArray(value) ? value : String(value || '').split(/[\s、,，;；|｜]+/u)
  const codes = []
  const others = []
  for (const raw of rows) {
    const token = String(raw || '').trim().replace(/^\[|\]$/g, '').toUpperCase()
    if (!token) continue
    if (/^[A-Z]{1,2}\d{1,3}[A-Z]?$/.test(token)) {
      if (!codes.includes(token)) codes.push(token)
    } else if (token.length > 1) {
      others.push(token)
    }
  }
  return { codes: codes.slice(0, 16), others: others.join('；').slice(0, 800) }
}

function fmNormalizeBoardNumbers(value) {
  if (!Array.isArray(value)) return []
  return value.slice(0, 12).filter((row) => row && typeof row === 'object').map((row, index) => ({
    id: fmStr(row.id) || `num-${index + 1}`,
    label: fmText(row.label).slice(0, 120),
    value: fmNumberValue(row.value),
    unit: fmText(row.unit).slice(0, 60),
    period: fmText(row.period).slice(0, 120),
    display: fmText(row.display).slice(0, 160),
    evidence: fmText(row.evidence).replace(/^\[|\]$/g, '').toUpperCase().slice(0, 20),
  }))
}

function fmNormalizeBoardChart(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const chart = value
  return {
    type: fmPick(chart.type, FM_BOARD_CHART_TYPE_VALUES, 'stat'),
    title: fmText(chart.title).slice(0, 240),
    unit: fmText(chart.unit).slice(0, 60),
    period: fmText(chart.period).slice(0, 120),
    source: fmText(chart.source).slice(0, 300),
    status: chart.status === 'need_data' ? 'need_data' : 'ready',
    data: (Array.isArray(chart.data) ? chart.data : [])
      .slice(0, 24)
      .filter((row) => row && typeof row === 'object')
      .map((row, index) => ({
        id: fmStr(row.id) || `pt-${index + 1}`,
        label: fmText(row.label).slice(0, 160),
        value: fmNumberValue(row.value),
        display: fmText(row.display).slice(0, 160),
        kind: ['increase', 'decrease', 'total'].includes(row.kind) ? row.kind : '',
        note: fmText(row.note).slice(0, 200),
      })),
    dataHint: fmText(chart.dataHint).slice(0, 600),
  }
}

function fmGuessBoardKind(row) {
  const source = `${fmText(row.desc)} ${fmText(row.visual)} ${fmText(row.narration)}`
  if (/公告|文件|原页|申报|财报|截图|法案|网页/u.test(source)) return 'document'
  if (/图表|柱状|折线|图卡|数字|占比|bps?|%|\d+\s*(?:亿|万|万亿)/iu.test(source)) return 'data'
  if (/白宫|国会|总统|特朗普|政府|美联储|街景|地图|美元|历史/u.test(source)) return 'icon'
  if (/时间线|流程|机制|传导|关系图|结构/u.test(source)) return 'diagram'
  return 'broll'
}

function fmNormalizeBoardShot(row, index) {
  const src = row && typeof row === 'object' ? row : {}
  const legacy = fmSplitLegacyShotDesc(src.desc)
  const kind = fmPick(src.kind, FM_BOARD_KIND_VALUES, fmGuessBoardKind(src))
  const allowedRoutes = FM_BOARD_KIND_ROUTES[kind] || [FM_BOARD_ROUTE_VALUES[0]]
  const route = allowedRoutes.includes(src.route) ? src.route : allowedRoutes[0]
  const assetSplit = fmSplitLegacyCodes(Array.isArray(src.assetCodes) ? src.assetCodes : src.assets)
  const evidenceSplit = fmSplitLegacyCodes(Array.isArray(src.evidence) ? src.evidence : src.evidence)
  const sourceNote = fmText(src.sourceNote) || [legacy.sourceNote, evidenceSplit.others].filter(Boolean).join('；')
  const narration = typeof src.narration === 'string' ? src.narration.slice(0, 2000) : fmText(src.narration).slice(0, 2000)
  const startChar = Math.max(0, Math.round(fmNumberValue(src.startChar)))
  let endChar = Math.max(0, Math.round(fmNumberValue(src.endChar)))
  if (endChar < startChar) endChar = 0
  const seconds = fmRound2(fmNumberValue(src.seconds) || Math.max(0, fmNumberValue(src.timeOut) - fmNumberValue(src.timeIn)))
  return {
    id: fmStr(src.id) || `shot-${index + 1}`,
    no: Math.round(fmNumberValue(src.no)) || index + 1,
    code: fmText(src.code) || legacy.code.slice(0, 40),
    sectionId: fmText(src.sectionId).slice(0, 60),
    visualGroup: fmText(src.visualGroup).slice(0, 40),
    timeIn: fmText(src.timeIn).slice(0, 20),
    timeOut: fmText(src.timeOut).slice(0, 20),
    seconds,
    timingSource: fmPick(src.timingSource, FM_BOARD_TIMING_SOURCES, 'estimate'),
    narration,
    startChar,
    endChar,
    weight: Math.max(0, fmNumberValue(src.weight)),
    kind,
    route,
    shotSize: fmPick(src.shotSize, FM_BOARD_SHOT_SIZE_VALUES, ''),
    camera: fmPick(src.camera, FM_BOARD_CAMERA_VALUES, ''),
    visual: fmText(src.visual) || legacy.visual.slice(0, 2000),
    motion: fmText(src.motion) || legacy.motion.slice(0, 600),
    audio: fmText(src.audio).slice(0, 300),
    prompt: fmText(src.prompt).slice(0, 2000),
    negative: fmText(src.negative).slice(0, 500),
    assetHint: fmText(src.assetHint).slice(0, 600),
    onScreenText: fmText(src.onScreenText).slice(0, 4000),
    numbers: fmNormalizeBoardNumbers(src.numbers),
    chart: fmNormalizeBoardChart(src.chart),
    assetCodes: assetSplit.codes,
    evidence: evidenceSplit.codes,
    evidenceNature: fmPick(src.evidenceNature, FM_BOARD_NATURE_VALUES, ''),
    sourceNote: sourceNote.slice(0, 1200),
    status: fmPick(src.status, FM_SHOT_STATUS.map((item) => item.value), '待制作'),
    note: fmText(src.note).slice(0, 800),
  }
}

function fmNormalizeBoardSectionMeta(value) {
  const src = value && typeof value === 'object' ? value : {}
  return {
    at: fmText(src.at),
    mode: src.mode === 'refine' ? 'refine' : 'fresh',
    model: fmText(src.model).slice(0, 120),
    promptVersion: fmText(src.promptVersion).slice(0, 40),
    plan: fmText(src.plan).slice(0, 800),
    reply: fmText(src.reply).slice(0, 1500),
    change: fmText(src.change).slice(0, 600),
    scriptUpdatedAt: fmText(src.scriptUpdatedAt),
    voiceUpdatedAt: fmText(src.voiceUpdatedAt),
    shotCount: Math.max(0, Math.round(fmNumberValue(src.shotCount))),
    coverage: Math.max(0, Math.min(1, fmNumberValue(src.coverage))),
    seconds: fmRound2(fmNumberValue(src.seconds)),
    timingSource: fmPick(src.timingSource, FM_BOARD_TIMING_SOURCES, 'estimate'),
  }
}

function fmNormalizeBoardMeta(value) {
  const meta = value && typeof value === 'object' ? value : {}
  const bySection = {}
  const source = meta.bySection && typeof meta.bySection === 'object' ? meta.bySection : {}
  for (const [key, row] of Object.entries(source).slice(0, 20)) {
    const id = fmText(key).slice(0, 60)
    if (id) bySection[id] = fmNormalizeBoardSectionMeta(row)
  }
  const audit = meta.audit && typeof meta.audit === 'object' ? meta.audit : {}
  const summary = audit.summary && typeof audit.summary === 'object' ? audit.summary : {}
  const count = (value2) => Math.max(0, Math.round(fmNumberValue(value2)))
  return {
    at: fmText(meta.at),
    model: fmText(meta.model).slice(0, 120),
    promptVersion: fmText(meta.promptVersion).slice(0, 40),
    lastFeedback: fmText(meta.lastFeedback).slice(0, 1200),
    bySection,
    audit: {
      at: fmText(audit.at),
      summary: {
        shots: count(summary.shots),
        seconds: fmRound2(fmNumberValue(summary.seconds)),
        coverage: Math.max(0, Math.min(1, fmNumberValue(summary.coverage))),
        offscreen: count(summary.offscreen),
        unsourced: count(summary.unsourced),
        missingFindings: count(summary.missingFindings),
        unknownEvidence: count(summary.unknownEvidence),
        unknownAssets: count(summary.unknownAssets),
        missingVisual: count(summary.missingVisual),
        needData: count(summary.needData),
        warnings: count(summary.warnings),
      },
    },
  }
}

function fmNormalizeBoard(value) {
  const raw = Array.isArray(value) ? { shots: value } : value && typeof value === 'object' ? value : {}
  const rows = []
  const perSection = new Map()
  for (const rawShot of Array.isArray(raw.shots) ? raw.shots : []) {
    if (!rawShot || typeof rawShot !== 'object') continue
    if (rows.length >= 300) break
    const sectionId = fmText(rawShot.sectionId).slice(0, 60)
    const count = perSection.get(sectionId) || 0
    if (sectionId && count >= 40) continue
    perSection.set(sectionId, count + 1)
    rows.push(fmNormalizeBoardShot(rawShot, rows.length))
  }
  rows.forEach((row, index) => {
    row.no = index + 1
  })
  const timing = raw.timing && typeof raw.timing === 'object' ? raw.timing : {}
  const rate = fmNumberValue(timing.rate)
  return {
    shots: rows,
    timing: {
      mode: fmPick(timing.mode, FM_BOARD_TIMING_SOURCES, 'estimate'),
      rate: rate >= 120 && rate <= 400 ? Math.round(rate) : 245,
      granularity: fmPick(timing.granularity, FM_BOARD_GRANULARITY_VALUES, 'normal'),
      totalSeconds: fmRound2(fmNumberValue(timing.totalSeconds)),
      voiceSeconds: fmRound2(fmNumberValue(timing.voiceSeconds)),
      at: fmText(timing.at),
    },
    meta: fmNormalizeBoardMeta(raw.meta),
  }
}

function fmNormalizeVoice(value) {
  const voice = value && typeof value === 'object' ? value : {}
  const segments = (Array.isArray(voice.segments) ? voice.segments : [])
    .slice(0, 40)
    .filter((row) => row && typeof row === 'object')
    .map((row, index) => {
      const duration = fmNumberValue(row.durationSeconds) || fmNumberValue(row.seconds)
      const hasStart = row.startSeconds !== undefined && row.startSeconds !== null && row.startSeconds !== ''
      const hasEnd = row.endSeconds !== undefined && row.endSeconds !== null && row.endSeconds !== ''
      const start = fmNumberValue(row.startSeconds)
      let end = fmNumberValue(row.endSeconds)
      // 旧数据只有 seconds、没有起点/终点：保留 0/0，由 fmVoiceTimeline 按顺序累加。
      if (!hasEnd && hasStart && duration) end = start + duration
      if (end < start) end = start
      const finalDuration = fmRound2(duration || Math.max(0, end - start))
      return {
        id: fmStr(row.id) || `vo-${index + 1}`,
        no: Math.round(fmNumberValue(row.no)) || index + 1,
        sectionId: fmText(row.sectionId).slice(0, 60),
        title: fmText(row.title).slice(0, 200),
        file: fmText(row.file).slice(0, 260),
        startSeconds: fmRound2(start),
        endSeconds: fmRound2(end),
        durationSeconds: finalDuration,
        seconds: finalDuration,
        note: fmText(row.note).slice(0, 600),
      }
    })
  const sum = fmRound2(segments.reduce((total, row) => total + row.durationSeconds, 0))
  const mode = fmPick(voice.mode, FM_VOICE_MODE_VALUES, '')
  const audioDuration = fmRound2(fmNumberValue(voice.audioDuration))
  return {
    status: fmPick(voice.status, ['未录', '试听', '已录'], '未录'),
    totalSeconds: fmRound2(fmNumberValue(voice.totalSeconds)) || audioDuration || sum,
    scriptVersion: fmText(voice.scriptVersion).slice(0, 120),
    scriptFingerprint: fmText(voice.scriptFingerprint).slice(0, 64),
    mode: mode || (fmText(voice.audioName) ? 'single' : segments.length ? 'segments' : ''),
    audioName: fmText(voice.audioName).slice(0, 260),
    audioDuration,
    updatedAt: fmText(voice.updatedAt),
    segments,
  }
}

/** 逐节稿的查找/写入：大纲 id 是唯一键。 */
function fmScriptDraft(script, outlineId) {
  return (script.drafts || []).find((draft) => draft.outlineId === outlineId) || null
}

/** 可朗读字数：引用标记 [Mxx]/[Fxx]/[Rxx]/[Wx] 不算口播内容。 */
function fmReadableChars(value) {
  return String(value || '').replace(/\[[MFWR]\d{1,3}\]/gi, '').replace(/\s+/g, '').length
}

function fmScriptSectionWords(script, outlineId) {
  const draft = fmScriptDraft(script, outlineId)
  return draft ? fmReadableChars(draft.text) : 0
}

function fmNormalizeProject(raw) {
  const project = fmEmptyProject()
  if (!raw || typeof raw !== 'object') return project
  project.id = fmStr(raw.id) || fmNewId('ep')
  project.episodeNo = fmNum(raw.episodeNo)
  project.title = fmStr(raw.title)
  project.folder = fmStr(raw.folder)
  project.date = fmStr(raw.date)
  project.stage = FM_STAGE_IDS.includes(raw.stage)
    ? raw.stage
    : FM_LEGACY_RESEARCH_STAGES.includes(raw.stage)
      ? 'outline'
      : 'topic'
  if (raw.done && typeof raw.done === 'object') {
    for (const id of FM_STAGE_IDS) project.done[id] = Boolean(raw.done[id])
    // 旧研究阶段完成 = 大纲阶段完成
    if (raw.done.research || (raw.done.data && raw.done.evidence && raw.done.report)) project.done.outline = true
  }
  project.platforms = Array.isArray(raw.platforms) ? raw.platforms.filter((p) => typeof p === 'string') : []
  project.sponsor = {
    enabled: Boolean(raw.sponsor && raw.sponsor.enabled),
    brand: fmStr(raw.sponsor && raw.sponsor.brand),
    brief: fmStr(raw.sponsor && raw.sponsor.brief),
  }
  project.publishAt = fmStr(raw.publishAt)
  project.publishStatus = FM_PUBLISH_STATUS.includes(raw.publishStatus) ? raw.publishStatus : 'draft'
  project.priority = raw.priority === 'high' ? 'high' : 'normal'
  project.createdAt = fmStr(raw.createdAt)
  project.updatedAt = fmStr(raw.updatedAt)
  project.folderScan = raw.folderScan && typeof raw.folderScan === 'object' ? raw.folderScan : null

  const stages = raw.stages && typeof raw.stages === 'object' ? raw.stages : {}
  const topic = stages.topic && typeof stages.topic === 'object' ? stages.topic : {}
  const topicAi = topic.ai && typeof topic.ai === 'object' ? topic.ai : {}
  project.stages.topic = {
    event: fmStr(topic.event),
    question: fmStr(topic.question),
    audience: fmStr(topic.audience),
    hook: fmStr(topic.hook),
    conclusion: fmStr(topic.conclusion),
    angle: fmStr(topic.angle),
    riskNotes: fmStr(topic.riskNotes),
    titleIdeas: Array.isArray(topic.titleIdeas) ? topic.titleIdeas.filter((t) => typeof t === 'string') : [],
    ai: {
      at: fmStr(topicAi.at),
      model: fmStr(topicAi.model),
      promptVersion: fmStr(topicAi.promptVersion),
      sources: Array.isArray(topicAi.sources) ? topicAi.sources.filter((item) => item && typeof item === 'object') : [],
      suggestions: Array.isArray(topicAi.suggestions)
        ? topicAi.suggestions.filter((item) => item && typeof item === 'object')
        : [],
      rounds: Array.isArray(topicAi.rounds) ? topicAi.rounds.filter((item) => item && typeof item === 'object') : [],
    },
  }
  project.stages.research = fmNormalizeResearch(stages.research, {
    topic,
    data: stages.data,
    evidence: stages.evidence,
    report: stages.report,
  })
  project.stages.outline = fmNormalizeOutline(stages.outline, stages)
  project.stages.assets = fmNormalizeRows(stages.assets, FM_ROW_PROTO.assets)
  project.stages.clips = fmNormalizeRows(stages.clips, FM_ROW_PROTO.clips)

  const script = stages.script && typeof stages.script === 'object' ? stages.script : {}
  project.stages.script = fmNormalizeScript(script)
  project.stages.voice = fmNormalizeVoice(stages.voice)
  project.stages.board = fmNormalizeBoard(stages.board)

  const publish = stages.publish && typeof stages.publish === 'object' ? stages.publish : {}
  const metrics = publish.metrics && typeof publish.metrics === 'object' ? publish.metrics : {}
  project.stages.publish = {
    platform: fmStr(publish.platform) || 'B站',
    at: fmStr(publish.at),
    url: fmStr(publish.url),
    cover: fmStr(publish.cover),
    review: FM_REVIEW_OPTIONS.some((o) => o.value === publish.review) ? publish.review : '无',
    metrics: {
      views: fmNum(metrics.views),
      likes: fmNum(metrics.likes),
      comments: fmNum(metrics.comments),
      coins: fmNum(metrics.coins),
      favorites: fmNum(metrics.favorites),
      shares: fmNum(metrics.shares),
    },
    note: fmStr(publish.note),
  }
  return project
}

function fmNormalizeState(raw) {
  const state = fmEmptyState()
  if (!raw || typeof raw !== 'object') return state
  state.version = 1
  state.createdAt = fmStr(raw.createdAt) || state.createdAt
  state.updatedAt = fmStr(raw.updatedAt) || state.updatedAt
  const meta = raw.meta && typeof raw.meta === 'object' ? raw.meta : {}
  state.meta.roots = Array.isArray(meta.roots)
    ? meta.roots.filter((r) => typeof r === 'string' && r.trim()).map((r) => r.trim())
    : state.meta.roots.slice()
  state.meta.platforms = Array.isArray(meta.platforms)
    ? meta.platforms.filter((p) => typeof p === 'string' && p)
    : FM_PLATFORMS.slice()
  const metaAi = meta.ai && typeof meta.ai === 'object' ? meta.ai : {}
  state.meta.ai = { provider: fmStr(metaAi.provider), model: fmStr(metaAi.model) }
  const metaResearch = meta.research && typeof meta.research === 'object' ? meta.research : {}
  state.meta.research = {
    depth: FM_RESEARCH_DEPTHS.some((item) => item.value === metaResearch.depth) ? metaResearch.depth : 'normal',
  }
  const ui = raw.ui && typeof raw.ui === 'object' ? raw.ui : {}
  state.ui = {
    view: ['projects', 'board', 'schedule'].includes(ui.view) ? ui.view : 'projects',
    projectId: fmStr(ui.projectId) || null,
  }
  state.projects = Array.isArray(raw.projects) ? raw.projects.map(fmNormalizeProject) : []
  return state
}

/* ---------- 派生与统计 ---------- */

function fmStageIndex(stageId) {
  const idx = FM_STAGE_IDS.indexOf(stageId)
  return idx < 0 ? 0 : idx
}

function fmProjectProgress(project) {
  let done = 0
  for (const id of FM_STAGE_IDS) if (project && project.done && project.done[id]) done += 1
  return { done, total: FM_STAGE_IDS.length }
}

function fmFirstUndoneStage(project) {
  for (const id of FM_STAGE_IDS) {
    if (!project || !project.done || !project.done[id]) return id
  }
  return 'publish'
}

function fmBoardColumnOf(project) {
  const stage = fmFirstUndoneStage(project)
  const column = FM_BOARD_COLUMNS.find((c) => c.stages.includes(stage))
  return column ? column.id : 'release'
}

/** 拖到某列 = 把进度移到该列第一个阶段：之前的阶段标记完成，该阶段及之后的阶段标记未完成。 */
function fmAdvanceToColumn(project, columnId) {
  const column = FM_BOARD_COLUMNS.find((c) => c.id === columnId)
  if (!column) return
  const cut = FM_STAGE_IDS.indexOf(column.stages[0])
  FM_STAGE_IDS.forEach((stage, index) => {
    if (index < cut) project.done[stage] = true
    else delete project.done[stage]
  })
  project.stage = column.stages[0]
}

function fmWordCount(project) {
  const script = project && project.stages && project.stages.script
  if (!script) return 0
  let count = 0
  for (const draft of script.drafts || []) {
    count += fmReadableChars(draft.text)
  }
  for (const part of script.parts || []) {
    for (const p of part.paragraphs || []) {
      count += fmReadableChars(p.text)
    }
  }
  return count
}

function fmShotSeconds(project) {
  const shots = project && project.stages && project.stages.board ? project.stages.board.shots : []
  let total = 0
  for (const shot of shots) total += fmNum(shot.seconds)
  return Math.round(total * 10) / 10
}

function fmVoiceSeconds(project) {
  const voice = project && project.stages && project.stages.voice ? project.stages.voice : null
  if (!voice) return 0
  if (fmNum(voice.totalSeconds)) return Math.round(fmNum(voice.totalSeconds) * 10) / 10
  let total = 0
  for (const seg of voice.segments || []) total += fmNum(seg.durationSeconds || seg.seconds)
  return Math.round(total * 10) / 10
}

function fmProjectStats(project) {
  if (!project) return { words: 0, parts: 0, shots: 0, assets: 0, voiceSeconds: 0, shotSeconds: 0 }
  const script = project.stages.script
  const parts = (script.drafts || []).filter((draft) => String(draft.text || '').trim()).length + (script.parts || []).length
  return {
    words: fmWordCount(project),
    parts,
    shots: project.stages.board.shots.length,
    assets: project.stages.assets.length,
    voiceSeconds: fmVoiceSeconds(project),
    shotSeconds: fmShotSeconds(project),
  }
}

/* ---------- 时间码 / 配音时间线 / 分镜分组（0.6.0） ---------- */

/** 'mm:ss.cc' 或 'mm:ss' → 秒；不合法返回 null。 */
function fmClockValue(value) {
  const source = fmStr(value).trim().replace(/：/g, ':').replace(/[^\d:.]/g, '')
  if (!source) return null
  const match = /^(?:(\d+):)?(\d{1,2}(?:\.\d+)?)$/.exec(source)
  if (!match) return null
  const minutes = match[1] ? Number(match[1]) : 0
  const seconds = Number(match[2])
  if (!Number.isFinite(minutes) || !Number.isFinite(seconds)) return null
  return Math.round((minutes * 60 + seconds) * 100) / 100
}

/** 秒 → 'mm:ss.cc'（digits=1 时 'mm:ss.c'）。 */
function fmFormatClock(value, digits) {
  const total = Math.max(0, fmNumberValue(value))
  const places = digits === 1 ? 1 : 2
  const minutes = Math.floor(total / 60)
  const seconds = total - minutes * 60
  return `${String(minutes).padStart(2, '0')}:${seconds.toFixed(places).padStart(places === 1 ? 4 : 5, '0')}`
}

/** 配音时间线：有打点用打点；旧数据/只有时长的段按顺序累加起点。 */
function fmVoiceTimeline(project) {
  const voice = project && project.stages && project.stages.voice ? project.stages.voice : null
  if (!voice) return []
  const rows = []
  let cursor = 0
  for (const seg of voice.segments || []) {
    const duration = Math.max(0, fmNum(seg.durationSeconds || seg.seconds))
    let start = fmNum(seg.startSeconds)
    let end = fmNum(seg.endSeconds)
    if (!end && !start && duration) {
      start = cursor
      end = start + duration
    } else if (!end && duration) {
      end = start + duration
    }
    if (end < start) end = start
    const finalDuration = Math.round((duration || end - start) * 100) / 100
    rows.push({
      ...seg,
      startSeconds: Math.round(start * 100) / 100,
      endSeconds: Math.round(end * 100) / 100,
      durationSeconds: finalDuration,
      seconds: finalDuration,
    })
    cursor = Math.max(cursor, end)
  }
  return rows
}

/** 按小节汇总配音时长：{ [sectionId]: { startSeconds, endSeconds, durationSeconds } }。 */
function fmVoiceSectionTiming(project) {
  const out = {}
  for (const row of fmVoiceTimeline(project)) {
    if (!row.sectionId || out[row.sectionId]) continue
    out[row.sectionId] = {
      startSeconds: row.startSeconds,
      endSeconds: row.endSeconds,
      durationSeconds: row.durationSeconds,
    }
  }
  return out
}

/** 当前可输出的文案小节：大纲里未删的节 + 逐节稿；没有大纲时退回 0.4.x parts。 */
function fmScriptSections(project) {
  const stages = (project && project.stages) || {}
  const script = stages.script || null
  if (!script) return []
  const outline = stages.outline || (script.outline || {})
  const sections = (outline.sections || []).filter((section) => section && section.status !== 'cut')
  if (sections.length) {
    return sections.map((section, index) => {
      const draft = fmScriptDraft(script, section.id)
      const text = draft ? String(draft.text || '') : ''
      return {
        id: section.id,
        index,
        title: section.title || section.id,
        kind: section.kind || 'question',
        status: section.status || 'open',
        brief: section.brief || '',
        keyPoints: section.keyPoints || [],
        refs: section.refs || [],
        targetChars: fmNum(section.targetChars),
        text,
        chars: fmReadableChars(text),
        updatedAt: draft ? draft.updatedAt || '' : '',
      }
    })
  }
  const parts = Array.isArray(script.parts) ? script.parts : []
  return parts.map((part, index) => {
    const text = (part.paragraphs || []).map((paragraph) => fmStr(paragraph.text)).filter(Boolean).join('\n\n')
    return {
      id: `legacy-${index + 1}`,
      index,
      title: fmStr(part.part) || `旧稿 ${index + 1}`,
      kind: 'context',
      status: 'open',
      brief: '',
      keyPoints: [],
      refs: [],
      targetChars: 0,
      text,
      chars: fmReadableChars(text),
      updatedAt: '',
      legacy: true,
    }
  })
}

/** 大纲阶段的统计：小节数、已写字数、参考资料数。 */
function fmOutlineStats(project) {
  const outline = (project && project.stages && project.stages.outline) || {}
  const sections = Array.isArray(outline.sections) ? outline.sections : []
  const refs = Array.isArray(outline.refs) ? outline.refs : []
  return {
    sections: sections.length,
    sectionsDone: sections.filter((row) => row && row.status === 'done').length,
    targetChars: sections.reduce((total, row) => total + fmNum(row && row.targetChars), 0),
    refs: refs.length,
    thesis: outline.thesis || '',
    hook: outline.hook || '',
  }
}

/** 按大纲小节分组镜头；没挂上小节的镜头单独返回，不丢弃。 */
function fmBoardGroups(project) {
  const sections = fmScriptSections(project)
  const shots = project && project.stages && project.stages.board ? project.stages.board.shots : []
  const bySection = new Map(sections.map((section) => [section.id, []]))
  const orphans = []
  for (const shot of shots) {
    if (bySection.has(shot.sectionId)) bySection.get(shot.sectionId).push(shot)
    else orphans.push(shot)
  }
  const groups = sections.map((section) => {
    const rows = bySection.get(section.id) || []
    return {
      section,
      shots: rows,
      seconds: Math.round(rows.reduce((total, shot) => total + fmNum(shot.seconds), 0) * 100) / 100,
      chars: rows.reduce((total, shot) => total + String(shot.narration || '').replace(/\s+/g, '').length, 0),
      meta: (project.stages.board.meta.bySection || {})[section.id] || null,
    }
  })
  return { groups, orphans }
}

/** 分镜统计：类型/路线分布 + 汇总数字；审计摘要由 Host 返回，未审计时先按镜头算。 */
function fmBoardStats(project) {
  const board = project && project.stages && project.stages.board ? project.stages.board : null
  if (!board) return { shots: 0, seconds: 0, kinds: {}, routes: {}, numbers: 0, needData: 0, warnings: 0 }
  const kinds = {}
  const routes = {}
  let numbers = 0
  let needData = 0
  for (const shot of board.shots || []) {
    kinds[shot.kind] = (kinds[shot.kind] || 0) + 1
    routes[shot.route] = (routes[shot.route] || 0) + 1
    numbers += Array.isArray(shot.numbers) ? shot.numbers.length : 0
    if (shot.chart && shot.chart.status === 'need_data') needData += 1
  }
  return {
    shots: board.shots.length,
    seconds: Math.round(board.shots.reduce((total, shot) => total + fmNum(shot.seconds), 0) * 100) / 100,
    kinds,
    routes,
    numbers,
    needData,
    warnings: fmNum(board.meta && board.meta.audit && board.meta.audit.summary ? board.meta.audit.summary.warnings : 0),
  }
}

function fmMaxScriptUpdatedAt(project, sectionId) {
  const script = project && project.stages ? project.stages.script : null
  if (!script) return ''
  let max = ''
  for (const draft of script.drafts || []) {
    if (sectionId && draft.outlineId !== sectionId) continue
    const at = fmStr(draft.updatedAt)
    if (at && at > max) max = at
  }
  return max
}

/**
 * 把一节的新镜头合并进 board：按大纲顺序重组全片，重新编号并补镜号。
 * 只在 updateProject 的 draft 上调用；meta 为空时不更新节元数据。
 */
function fmMergeBoardShots(draftProject, sectionId, shots, meta) {
  const board = draftProject.stages.board
  const sections = fmScriptSections(draftProject)
  const order = sections.map((section) => section.id)
  const incoming = (Array.isArray(shots) ? shots : []).map((row, index) => {
    const normalized = fmNormalizeBoardShot({ ...row, sectionId }, index)
    normalized.id = fmStr(row.id) || fmNewId('shot')
    return normalized
  })
  const rest = board.shots.filter((shot) => shot.sectionId !== sectionId)
  const bySection = new Map(order.map((id) => [id, []]))
  const orphans = []
  for (const shot of rest) {
    if (bySection.has(shot.sectionId)) bySection.get(shot.sectionId).push(shot)
    else orphans.push(shot)
  }
  if (bySection.has(sectionId)) bySection.set(sectionId, incoming)
  else orphans.push(...incoming)
  const merged = []
  for (const id of order) merged.push(...(bySection.get(id) || []))
  merged.push(...orphans)
  const prefix = draftProject.episodeNo ? String(draftProject.episodeNo) : '01'
  merged.forEach((shot, index) => {
    shot.no = index + 1
    if (!shot.code) shot.code = `V${prefix}-${String(index + 1).padStart(3, '0')}`
  })
  board.shots = merged
  board.meta.at = fmNowIso()
  if (meta && typeof meta === 'object') {
    if (meta.model) board.meta.model = fmStr(meta.model)
    if (meta.promptVersion) board.meta.promptVersion = fmStr(meta.promptVersion)
    if (meta.feedback !== undefined) board.meta.lastFeedback = fmStr(meta.feedback).slice(0, 1200)
    const sectionMeta = fmNormalizeBoardSectionMeta({
      ...meta,
      at: meta.at || fmNowIso(),
      shotCount: incoming.length,
      scriptUpdatedAt: meta.scriptUpdatedAt || fmMaxScriptUpdatedAt(draftProject, sectionId),
      timingSource: meta.timingSource || 'estimate',
    })
    board.meta.bySection[sectionId] = sectionMeta
  }
  return board
}

function fmNextEpisodeNo(projects) {
  let max = 0
  for (const p of projects || []) max = Math.max(max, fmNum(p.episodeNo))
  return max + 1
}

/** 按日期重排期号：日期升序编号，没有日期的排最后。 */
function fmRenumber(projects) {
  const list = (projects || []).slice()
  list.sort((a, b) => {
    const da = fmStr(a.date)
    const db = fmStr(b.date)
    if (da && db) return da < db ? -1 : da > db ? 1 : 0
    if (da) return -1
    if (db) return 1
    return 0
  })
  list.forEach((p, index) => {
    p.episodeNo = index + 1
  })
}

/* ---------- 日期与数字 ---------- */

function fmPad2(n) {
  return String(n).padStart(2, '0')
}

function fmDateKey(value) {
  const text = fmStr(value)
  if (/^\d{4}-\d{2}-\d{2}/.test(text)) return text.slice(0, 10)
  return ''
}

function fmTodayKey() {
  const now = new Date()
  return `${now.getFullYear()}-${fmPad2(now.getMonth() + 1)}-${fmPad2(now.getDate())}`
}

function fmParseDate(value) {
  const key = fmDateKey(value)
  if (!key) return null
  const [y, m, d] = key.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  return Number.isNaN(date.getTime()) ? null : date
}

function fmDaysUntil(value) {
  const date = fmParseDate(value)
  if (!date) return null
  const today = fmParseDate(fmTodayKey())
  return Math.round((date.getTime() - today.getTime()) / 86400000)
}

function fmDateInputValue(value) {
  const key = fmDateKey(value)
  return key || ''
}

function fmPublishInputValue(value) {
  const text = fmStr(value)
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(text)) return text.slice(0, 16)
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return `${text}T20:00`
  return ''
}

function fmFromPublishInput(value) {
  return fmStr(value) ? fmStr(value) : ''
}

function fmFormatTime(value) {
  const text = fmStr(value)
  if (!text) return ''
  // 带时区的 ISO（Host 的 savedAt 是 UTC）按本地时间显示；本地 naive 时间直接截取。
  if (/T\d{2}:\d{2}/.test(text) && /(?:Z|[+-]\d{2}:?\d{2})$/.test(text)) {
    const date = new Date(text)
    if (!Number.isNaN(date.getTime())) return `${fmPad2(date.getHours())}:${fmPad2(date.getMinutes())}`
  }
  const match = /^\d{4}-\d{2}-\d{2}T(\d{2}:\d{2})/.exec(text)
  if (match) return match[1]
  return ''
}

function fmFormatDay(value) {
  const key = fmDateKey(value)
  if (!key) return ''
  const [, m, d] = key.split('-')
  return `${m}-${d}`
}

function fmFormatFullDay(value) {
  const key = fmDateKey(value)
  if (!key) return ''
  return key.replace(/-/g, '/')
}

function fmFormatDateTime(value) {
  const date = new Date(fmStr(value))
  if (Number.isNaN(date.getTime())) return ''
  return `${date.getFullYear()}/${fmPad2(date.getMonth() + 1)}/${fmPad2(date.getDate())} ${fmPad2(date.getHours())}:${fmPad2(date.getMinutes())}`
}

function fmMonthMatrix(year, month) {
  const first = new Date(year, month, 1)
  const offset = (first.getDay() + 6) % 7 // 周一为 0
  const cells = []
  for (let i = 0; i < 42; i += 1) {
    const date = new Date(year, month, 1 - offset + i)
    cells.push(date)
  }
  return cells
}

function fmInt(value) {
  const n = Math.round(fmNum(value))
  if (Math.abs(n) >= 10000) return `${Math.round(n / 1000) / 10}万`
  return String(n)
}

function fmBytes(bytes) {
  const n = fmNum(bytes)
  if (n >= 1048576) return `${(n / 1048576).toFixed(1)} MB`
  if (n >= 1024) return `${Math.round(n / 1024)} KB`
  return `${n} B`
}

/** 新建期用的空项目。 */
function fmNewProject(fields) {
  const project = fmEmptyProject()
  project.id = fmNewId('ep')
  project.title = (fields && fields.title) || ''
  project.date = (fields && fields.date) || fmTodayKey()
  project.folder = (fields && fields.folder) || ''
  project.platforms = (fields && fields.platforms) || ['B站']
  project.stage = 'topic'
  project.createdAt = fmNowIso()
  project.updatedAt = fmNowIso()
  return project
}

/* ===== 20-store.js ===== */
/* 客户端 store：载入/保存/撤销/选择/版本/扫描/导出。 */

const FM_API = 'finance-media-desk/api/'
const FM_CACHE_KEY = 'finance-media-desk:cache'

async function fmApi(path, options, timeoutMs) {
  const opts = options || {}
  const init = { method: opts.method || 'GET', headers: {} }
  if (opts.body !== undefined) {
    init.headers['content-type'] = 'application/json'
    init.body = JSON.stringify(opts.body)
  }
  let timer = null
  if (timeoutMs) {
    const controller = new AbortController()
    init.signal = controller.signal
    timer = setTimeout(() => controller.abort(), timeoutMs)
  }
  let res
  try {
    res = await fetch(FM_API + path, init)
  } catch (err) {
    if (err && err.name === 'AbortError') {
      const timeout = new Error('请求超时')
      timeout.status = 0
      throw timeout
    }
    throw err
  } finally {
    if (timer) clearTimeout(timer)
  }
  let data = {}
  try {
    data = await res.json()
  } catch {
    data = {}
  }
  if (!res.ok) {
    const error = new Error(data.error || `HTTP ${res.status}`)
    error.status = res.status
    error.data = data
    throw error
  }
  return data
}

/** 发给 Host 的文案子集：不把助手对话/思维链/messages 塞进每次配音/分镜请求。 */
function fmScriptInput(project) {
  const stages = (project && project.stages) || {}
  const source = stages.script && typeof stages.script === 'object' ? stages.script : {}
  return {
    targetMinutes: source.targetMinutes,
    notes: source.notes,
    // Host 的分镜/配音仍按 script.outline 读结构：这里把大纲阶段唯一的那份大纲映射过去。
    outline: stages.outline || { sections: [] },
    drafts: source.drafts,
    parts: source.parts,
  }
}

/** 通用 SSE 读取：event: xxx / data: {...}，兼容多行 data 与 CRLF；分镜生成用。 */
async function fmConsumeSse(res, onEvent) {
  if (!res.body || typeof res.body.getReader !== 'function') throw new Error('浏览器不支持流式响应')
  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  for (;;) {
    const read = await reader.read()
    if (read.done) break
    buffer += decoder.decode(read.value, { stream: true })
    let split = buffer.search(/\r?\n\r?\n/)
    while (split >= 0) {
      const block = buffer.slice(0, split)
      buffer = buffer.slice(split + (buffer[split] === '\r' ? 4 : 2))
      let event = 'message'
      const dataLines = []
      for (const line of block.split(/\r?\n/)) {
        if (line.startsWith('event:')) event = line.slice(6).trim()
        else if (line.startsWith('data:')) dataLines.push(line.slice(5).trimStart())
      }
      if (dataLines.length) {
        let data = {}
        try {
          data = JSON.parse(dataLines.join('\n'))
        } catch {
          data = { raw: dataLines.join('\n') }
        }
        onEvent(event, data)
      }
      split = buffer.search(/\r?\n\r?\n/)
    }
  }
}

function fmCopyText(text) {  const value = String(text || '')
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(value).catch(() => fmLegacyCopy(value))
  }
  return Promise.resolve(fmLegacyCopy(value))
}

function fmLegacyCopy(value) {
  try {
    const area = document.createElement('textarea')
    area.value = value
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    document.execCommand('copy')
    document.body.removeChild(area)
  } catch {
    /* ignore */
  }
}

function fmDownload(filename, text, type) {
  const blob = new Blob([text], { type: type || 'text/markdown;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  setTimeout(() => URL.revokeObjectURL(url), 3000)
}

/** ArrayBuffer → base64（分块，避免大文件爆栈）。 */
function fmBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  const chunk = 0x8000
  for (let index = 0; index < bytes.length; index += chunk) {
    binary += String.fromCharCode.apply(null, bytes.subarray(index, index + chunk))
  }
  return window.btoa(binary)
}

/** 浏览器 File → 上传载荷。 */
async function fmFilePayload(file) {
  const buffer = await file.arrayBuffer()
  return { fileName: file.name || '文件', dataBase64: fmBufferToBase64(buffer) }
}

function fmResearchQuery(projectId, folder) {
  const params = new URLSearchParams({ projectId })
  if (folder) params.set('folder', folder)
  return params.toString()
}

/** 期目录排序：能解析出日期的（真正的期）在前，日期新的在前；其余按名称。 */
function fmSortScanEpisodes(episodes) {
  return (episodes || []).slice().sort((a, b) => {
    const da = a.date || ''
    const db = b.date || ''
    if (da && db) return da < db ? 1 : da > db ? -1 : 0
    if (da) return -1
    if (db) return 1
    return String(a.name || '').localeCompare(String(b.name || ''), 'zh-CN')
  })
}

function fmReadCache() {
  try {
    const raw = window.localStorage.getItem(FM_CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed && parsed.state) return parsed
  } catch {
    /* ignore */
  }
  return null
}

function fmWriteCache(state, savedAt, dirty) {
  try {
    window.localStorage.setItem(FM_CACHE_KEY, JSON.stringify({ savedAt, dirty: Boolean(dirty), state }))
  } catch {
    /* 缓存写不进去（配额）时忽略，不阻塞主流程 */
  }
}

function fmCreateStore(env) {
  const services = env || {}
  let tick = 0
  let toastSeq = 0
  let saveTimer = null
  let cacheTimer = null
  let saveInFlight = false
  let saveQueued = false
  let lastTypingPush = 0
  let initStarted = false
  const listeners = new Set()

  const store = {
    tick: 0,
    state: null,
    revision: 0,
    savedAt: '',
    loaded: false,
    loading: true,
    loadError: '',
    offline: false,
    saveStatus: 'idle',
    saveError: '',
    view: 'projects',
    search: '',
    filter: 'all',
    selectedId: null,
    dialog: null,
    toastMessage: null,
    undoStack: [],
    redoStack: [],
    conflict: null,
    writable: true,
    cachedEdits: false,
    versions: { projectId: null, list: [], loading: false, saving: false, error: '' },
    scan: { open: false, root: '', loading: false, episodes: [], error: '', selected: {}, truncated: false },
    ai: {
      projectId: null,
      urls: '',
      brief: '',
      text: '',
      feedback: '',
      webSearch: true,
      searchQuery: '',
      viewRoundId: null,
      loading: false,
      error: '',
      sources: [],
      planLoading: false,
      planError: '',
      models: { loading: false, loaded: false, error: '', providers: [], defaultSelection: null },
      status: { checked: false, llm: false, web: false, webSearch: false, webFetch: false, model: '', unavailable: false, error: '' },
    },
    research: {
      projectId: null,
      tab: 'url',
      folder: null,
      folderLoading: false,
      materialLoading: false,
      materialError: '',
      materialNote: '',
      outlineLoading: false,
      outlineError: '',
      outlineFeedback: '',
      findingsLoading: false,
      findingsError: '',
      findingsReply: '',
      findingsWarnings: [],
      findingsConflicts: [],
      findingsGaps: [],
      findingsSelection: null,
      findingsDigestOnly: true,
      focusSectionId: '',
      webSearch: true,
      searchQuery: '',
      draftLoading: false,
      draftError: '',
      draftFeedback: '',
      draftWarnings: [],
      depth: 'normal',
      textModal: null,
      digesting: { running: false, code: '', done: 0, total: 0, error: '', cancelRequested: false },
      pinging: false,
    },
    outline: {
      projectId: null,
      loading: false,
      error: '',
      feedback: '',
      refLoading: false,
      refError: '',
      refDraft: null,
    },
    script: {
      projectId: null,
      context: { sectionId: '', loading: false, error: '', refs: [], stats: null, seq: 0, query: '' },
      assist: {
        running: false,
        sectionId: '',
        mode: '',
        question: '',
        auto: false,
        reasoning: '',
        text: '',
        error: '',
        startedAt: 0,
        refs: [],
        model: '',
        provider: '',
        promptVersion: '',
        usage: null,
        abort: null,
      },
      modelInfo: { loading: false, key: '', error: '', data: null },
    },
    voice: {
      projectId: null,
      script: null,
      loading: false,
      error: '',
      saving: false,
      saveNote: '',
    },
    board: {
      projectId: null,
      generating: false,
      progress: { done: 0, failed: 0, total: 0, current: '', sectionId: '' },
      failures: [],
      error: '',
      audit: null,
      auditLoading: false,
      auditError: '',
      auditAt: '',
      planSeq: 0,
      feedbackOpen: false,
      feedbackSectionId: '',
      feedback: '',
      granularity: 'normal',
      exporting: false,
      exportNote: '',
      abort: null,
    },
    uiService: services.ui || null,
    ctxRef: services.ctx || null,

    subscribe(fn) {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    getTick() {
      return store.tick
    },
    emit() {
      tick += 1
      store.tick = tick
      for (const fn of Array.from(listeners)) {
        try {
          fn()
        } catch (err) {
          console.warn('[finance-media-desk] listener failed', err)
        }
      }
    },

    /* ---------- 载入 ---------- */

    init() {
      if (initStarted) return
      initStarted = true
      store.load()
      window.addEventListener('beforeunload', store.onUnload)
    },

    onUnload() {
      if (saveTimer) {
        clearTimeout(saveTimer)
        saveTimer = null
      }
      if (cacheTimer) {
        clearTimeout(cacheTimer)
        cacheTimer = null
      }
      if (store.state) fmWriteCache(store.state, store.savedAt, store.cachedEdits)
      if (!store.state || !store.writable || store.saveStatus === 'saved' || store.saveStatus === 'idle') return
      try {
        store.state.ui = { view: store.view, projectId: store.selectedId }
        const body = JSON.stringify({ state: store.state, revision: store.revision })
        navigator.sendBeacon(FM_API + 'state', new Blob([body], { type: 'application/json' }))
      } catch {
        /* ignore */
      }
    },

    async load(options) {
      const keepLocal = Boolean(options && options.keepLocal) && Boolean(store.state)
      try {
        const data = await fmApi('state')
        if (keepLocal) {
          // 重新连接但保留本机未保存内容：只同步 revision，不覆盖本地 state
          store.revision = fmNum(data.revision)
          store.savedAt = data.savedAt || ''
        } else {
          store.state = fmNormalizeState(data.state)
          store.revision = fmNum(data.revision)
          store.savedAt = data.savedAt || ''
        }
        store.loading = false
        store.loaded = true
        store.loadError = ''
        store.offline = false
        store.writable = true
        store.conflict = null
        if (!keepLocal) store.cachedEdits = false
      } catch (err) {
        store.offline = true
        store.writable = false
        store.loadError = err.message || String(err)
        if (!keepLocal) {
          const cached = fmReadCache()
          store.state = fmNormalizeState(cached ? cached.state : null)
          store.revision = 0
          store.savedAt = cached ? cached.savedAt : ''
          store.cachedEdits = Boolean(cached && cached.dirty)
          store.saveStatus = store.cachedEdits ? 'offline' : 'error'
        }
        store.loading = false
        store.loaded = true
      }
      if (!keepLocal) {
        store.view = store.state.ui.view || 'projects'
        const wanted = store.state.ui.projectId
        store.selectedId = store.state.projects.some((p) => p.id === wanted)
          ? wanted
          : store.state.projects.length
            ? store.state.projects[0].id
            : null
      }
      store.emit()
    },

    /** 服务不可用后重新连接；本机有未保存内容时保留本地并覆盖服务器。 */
    async retryLoad() {
      const hadEdits = store.offline && store.cachedEdits
      await store.load({ keepLocal: hadEdits })
      if (store.offline) {
        store.toast({ text: T('save.offline'), kind: 'error' })
        return
      }
      if (hadEdits) {
        store.cachedEdits = false
        store.writable = true
        store.flush()
        store.toast({ text: T('save.overwriteWarning'), kind: 'warn' })
      }
    },

    /* ---------- 保存 ---------- */

    scheduleCache() {
      if (cacheTimer) clearTimeout(cacheTimer)
      cacheTimer = setTimeout(() => {
        cacheTimer = null
        if (store.state) fmWriteCache(store.state, store.savedAt, store.cachedEdits)
      }, 800)
    },

    scheduleSave() {
      if (!store.writable) {
        store.saveStatus = 'offline'
        store.cachedEdits = true
        store.scheduleCache()
        store.emit()
        return
      }
      store.saveStatus = 'pending'
      if (saveTimer) clearTimeout(saveTimer)
      saveTimer = setTimeout(() => {
        saveTimer = null
        store.flush()
      }, 600)
    },

    async flush() {
      if (!store.state || !store.writable) return
      if (saveInFlight) {
        saveQueued = true
        return
      }
      saveInFlight = true
      store.state.ui = { view: store.view, projectId: store.selectedId }
      store.state.updatedAt = fmNowIso()
      const payload = { state: store.state, revision: store.revision }
      store.saveStatus = 'saving'
      store.saveError = ''
      store.emit()
      try {
        const result = await fmApi('state', { method: 'POST', body: payload })
        store.revision = fmNum(result.revision)
        store.savedAt = result.savedAt || ''
        store.saveStatus = 'saved'
        store.offline = false
        store.cachedEdits = false
        fmWriteCache(store.state, store.savedAt, false)
      } catch (err) {
        if (err.status === 409 && err.data && err.data.state) {
          // 不静默覆盖：交给用户选择载入服务器版本或用本机覆盖
          store.conflict = {
            state: err.data.state,
            revision: fmNum(err.data.revision),
            savedAt: err.data.savedAt || '',
          }
          store.saveStatus = 'conflict'
          store.saveError = T('save.conflictTitle')
          fmWriteCache(store.state, store.savedAt, true)
          store.cachedEdits = true
        } else {
          store.saveStatus = 'error'
          store.saveError = err.message || String(err)
          store.offline = !err.status
          if (!err.status) {
            store.writable = false
            store.cachedEdits = true
            store.scheduleCache()
          }
        }
      } finally {
        saveInFlight = false
        store.emit()
        if (saveQueued) {
          saveQueued = false
          store.flush()
        }
      }
    },

    /** 409 后：放弃本机未保存改动，载入服务器最近版本。 */
    adoptServerVersion() {
      const conflict = store.conflict
      if (!conflict) return
      store.state = fmNormalizeState(conflict.state)
      store.revision = fmNum(conflict.revision)
      store.savedAt = conflict.savedAt || ''
      store.conflict = null
      store.saveStatus = 'saved'
      store.cachedEdits = false
      store.writable = true
      fmWriteCache(store.state, store.savedAt, false)
      const wanted = store.state.ui.projectId
      store.selectedId = store.state.projects.some((p) => p.id === wanted)
        ? wanted
        : store.state.projects.length
          ? store.state.projects[0].id
          : null
      store.toast({ text: T('save.loadServer'), kind: 'info' })
      store.emit()
    },

    /** 409 后：明确用本机内容覆盖服务器。 */
    overwriteWithLocal() {
      const conflict = store.conflict
      if (!conflict) return
      store.revision = fmNum(conflict.revision)
      store.conflict = null
      store.writable = true
      store.flush()
    },

    /* ---------- 修改 ---------- */

    pushUndo(label, beforeState) {
      store.undoStack.push({ label: label || '', state: beforeState })
      if (store.undoStack.length > 25) store.undoStack.shift()
      store.redoStack = []
    },

    /**
     * @param {string} label - 撤销入口上的说明；'typing' 表示连续输入（合并撤销点）。
     * @param {(draft: object) => void} mutate - 就地修改草稿。
     */
    update(label, mutate) {
      if (!store.state) return
      const before = store.state
      const draft = fmClone(before)
      mutate(draft)
      draft.updatedAt = fmNowIso()
      const isTyping = label === 'typing'
      const now = Date.now()
      if (!isTyping || now - lastTypingPush > 2000) {
        store.pushUndo(isTyping ? 'typing' : label, before)
        if (isTyping) lastTypingPush = now
      }
      store.state = draft
      store.scheduleSave()
      store.scheduleCache()
      store.emit()
    },

    updateProject(projectId, label, fn) {
      store.update(label, (draft) => {
        const project = draft.projects.find((p) => p.id === projectId)
        if (project) fn(project, draft)
      })
    },

    undo() {
      const entry = store.undoStack.pop()
      if (!entry) return
      store.redoStack.push({ label: entry.label, state: store.state })
      store.state = entry.state
      store.scheduleSave()
      store.toast({ text: T('action.undo'), kind: 'info' })
      store.emit()
    },

    redo() {
      const entry = store.redoStack.pop()
      if (!entry) return
      store.undoStack.push({ label: entry.label, state: store.state })
      store.state = entry.state
      store.scheduleSave()
      store.emit()
    },

    /* ---------- UI 状态 ---------- */

    setView(view) {
      if (store.view === view) return
      store.view = view
      store.scheduleSave()
      store.emit()
    },

    select(projectId) {
      store.selectedId = projectId
      store.scheduleSave()
      store.emit()
    },

    setSearch(text) {
      store.search = text
      store.emit()
    },

    setFilter(filter) {
      store.filter = filter
      store.emit()
    },

    openDialog(dialog) {
      store.dialog = dialog
      store.emit()
    },

    closeDialog() {
      store.dialog = null
      store.emit()
    },

    toast(input) {
      toastSeq += 1
      const seq = toastSeq
      const text = typeof input === 'string' ? input : input.text
      const kind = typeof input === 'string' ? 'info' : input.kind || 'info'
      store.toastMessage = { text, kind, seq }
      store.emit()
      setTimeout(() => {
        if (store.toastMessage && store.toastMessage.seq === seq) {
          store.toastMessage = null
          store.emit()
        }
      }, 2800)
    },

    /* ---------- 项目操作 ---------- */

    currentProject() {
      if (!store.state) return null
      return store.state.projects.find((p) => p.id === store.selectedId) || null
    },

    addProject(project) {
      store.update(T('action.new'), (draft) => {
        draft.projects.push(project)
        fmRenumber(draft.projects)
      })
      store.selectedId = project.id
      store.view = 'projects'
      store.emit()
    },

    deleteProject(projectId) {
      const index = store.state.projects.findIndex((p) => p.id === projectId)
      store.update(T('action.delete'), (draft) => {
        draft.projects = draft.projects.filter((p) => p.id !== projectId)
        fmRenumber(draft.projects)
      })
      if (store.selectedId === projectId) {
        const remaining = store.state.projects
        store.selectedId = remaining[Math.min(index, remaining.length - 1)]
          ? remaining[Math.min(index, remaining.length - 1)].id
          : null
      }
      store.emit()
      store.toast({ text: T('toast.deleted'), kind: 'info' })
    },

    duplicateProject(projectId) {
      const source = store.state.projects.find((p) => p.id === projectId)
      if (!source) return
      const copy = fmNormalizeProject(fmClone(source))
      copy.id = fmNewId('ep')
      copy.title = `${source.title}（副本）`
      copy.createdAt = fmNowIso()
      copy.updatedAt = fmNowIso()
      copy.done = {}
      copy.stage = 'topic'
      copy.publishStatus = 'draft'
      copy.publishAt = ''
      copy.folder = ''
      copy.folderScan = null
      store.addProject(copy)
      store.toast({ text: T('detail.duplicate'), kind: 'info' })
    },

    /* ---------- 目录扫描 ---------- */

    async scanRoot(root) {
      const target = String(root || '').trim()
      if (!target) return
      store.scan = { ...store.scan, root: target, loading: true, error: '' }
      store.emit()
      try {
        const data = await fmApi('scan/root', { method: 'POST', body: { root: target } })
        const episodes = fmSortScanEpisodes(Array.isArray(data.episodes) ? data.episodes : [])
        const imported = new Set(store.state.projects.map((p) => (p.folder || '').toLowerCase()))
        const available = episodes.filter((ep) => !imported.has(String(ep.path || '').toLowerCase()))
        const selected = {}
        available.slice(0, 10).forEach((ep) => {
          selected[ep.path] = true
        })
        store.scan = {
          open: true,
          root: target,
          loading: false,
          episodes,
          error: '',
          errors: Array.isArray(data.errors) ? data.errors : [],
          selected,
          truncated: Boolean(data.truncated),
        }
      } catch (err) {
        store.scan = { ...store.scan, loading: false, error: err.message || String(err) }
      }
      store.emit()
    },

    toggleScanEpisode(path) {
      const selected = { ...store.scan.selected }
      if (selected[path]) delete selected[path]
      else selected[path] = true
      store.scan = { ...store.scan, selected }
      store.emit()
    },

    selectScanEpisodes(mode) {
      const imported = new Set(store.state.projects.map((p) => (p.folder || '').toLowerCase()))
      const available = fmSortScanEpisodes(store.scan.episodes).filter(
        (ep) => !imported.has(String(ep.path || '').toLowerCase()),
      )
      const selected = {}
      if (mode === 'all') available.forEach((ep) => (selected[ep.path] = true))
      else if (mode === 'recent') available.slice(0, 10).forEach((ep) => (selected[ep.path] = true))
      store.scan = { ...store.scan, selected }
      store.emit()
    },

    importSelected() {
      const paths = Object.keys(store.scan.selected).filter((p) => store.scan.selected[p])
      if (!paths.length) return 0
      const episodes = paths
        .map((path) => store.scan.episodes.find((ep) => ep.path === path))
        .filter(Boolean)
      const created = []
      for (const ep of episodes) {
        const project = fmNewProject({
          title: ep.title || ep.name,
          date: ep.date || '',
          folder: ep.path,
        })
        project.folderScan = {
          at: fmNowIso(),
          name: ep.name,
          date: ep.date || '',
          counts: ep.counts || {},
          hasXlsx: Boolean(ep.hasXlsx),
          hasMd: Boolean(ep.hasMd),
          docs: [],
          subdirs: [],
          errors: [],
        }
        project.stage = ep.hasXlsx ? 'script' : ep.hasMd ? 'research' : 'topic'
        created.push(project)
      }
      store.update(T('import.confirm'), (draft) => {
        for (const project of created) draft.projects.push(project)
        fmRenumber(draft.projects)
      })
      store.scan = { open: false, root: store.scan.root, loading: false, episodes: [], error: '', selected: {}, truncated: false }
      if (created.length) store.selectedId = created[0].id
      store.view = 'projects'
      store.emit()
      return created.length
    },

    async scanProjectFolder(projectId) {
      const project = store.state.projects.find((p) => p.id === projectId)
      if (!project || !project.folder) return
      try {
        const data = await fmApi('scan/folder', { method: 'POST', body: { path: project.folder } })
        store.updateProject(projectId, T('detail.folder.scan'), (draft) => {
          draft.folderScan = {
            at: fmNowIso(),
            name: data.name || '',
            date: data.date || '',
            dirs: data.dirs || {},
            docs: Array.isArray(data.docs) ? data.docs.slice(0, 60) : [],
            subdirs: Array.isArray(data.subdirs) ? data.subdirs.slice(0, 40) : [],
            errors: Array.isArray(data.errors) ? data.errors : [],
          }
        })
        store.toast({ text: T('toast.scanned'), kind: 'info' })
      } catch (err) {
        store.updateProject(projectId, T('detail.folder.scan'), (draft) => {
          draft.folderScan = { ...(draft.folderScan || {}), error: err.message || String(err) }
        })
        store.toast({ text: T('toast.error', { msg: err.message || String(err) }), kind: 'error' })
      }
    },

    /* ---------- AI 选题助手（多轮迭代） ---------- */

    setAiInput(field, value) {
      if (!['urls', 'brief', 'text', 'feedback', 'searchQuery'].includes(field)) return
      store.ai = { ...store.ai, [field]: value }
      store.emit()
    },

    setAiWebSearch(enabled) {
      store.ai = { ...store.ai, webSearch: Boolean(enabled) }
      store.emit()
    },

    setAiRound(roundId) {
      store.ai = { ...store.ai, viewRoundId: roundId || null }
      store.emit()
    },

    /** 工作台自己的模型选择（只影响插件 AI，不改 DSH 聊天默认模型）。 */
    setAiModel(provider, model) {
      const next = { provider: provider || '', model: model || '' }
      store.update(T('ai.model'), (draft) => {
        draft.meta.ai = next
      })
      // 切换模型时清掉旧的模型报错，并让正在跑的摘要队列在下一份前停下（当前请求无法中断）
      const digesting = store.research && store.research.digesting
      store.setResearch({
        materialError: '',
        outlineError: '',
        findingsError: '',
        draftError: '',
        ...(digesting && digesting.running ? { digesting: { ...digesting, cancelRequested: true } } : {}),
      })
      store.setScript({
        outlineError: '',
        assist: { ...store.script.assist, error: '' },
      })
      store.toast({ text: T('ai.modelChanged'), kind: 'success' })
    },

    async refreshAiModels() {
      if (store.ai.models.loading) return
      store.ai = { ...store.ai, models: { ...store.ai.models, loading: true, error: '' } }
      store.emit()
      try {
        const data = await fmApi('ai/models', undefined, 9000)
        store.ai = {
          ...store.ai,
          models: {
            loading: false,
            loaded: true,
            error: data.error || '',
            providers: Array.isArray(data.providers) ? data.providers : [],
            defaultSelection: data.default || null,
          },
        }
      } catch (err) {
        store.ai = {
          ...store.ai,
          models: { ...store.ai.models, loading: false, error: err.message || String(err) },
        }
      }
      store.emit()
    },

    aiSelection() {
      const metaAi = store.state && store.state.meta ? store.state.meta.ai : null
      if (metaAi && metaAi.provider && metaAi.model) return { provider: metaAi.provider, model: metaAi.model }
      return { provider: '', model: '' }
    },

    /** 模型连通性测试：同时验证「结构化提交（工具调用）」这条路是否可用。 */
    async pingAiModel() {
      if (store.research.pinging) return
      store.setResearch({ pinging: true })
      try {
        const data = await fmApi('ai/ping', {
          method: 'POST',
          body: { selection: store.aiSelection(), tool: true },
        }, 45000)
        const model = `${data.provider}/${data.model}`
        if (data.ok && data.toolUsed) {
          store.toast({ text: T('research.pingToolOk', { model, ms: data.elapsedMs || 0 }), kind: 'success' })
        } else if (data.ok) {
          store.toast({
            text: T('research.pingToolWarn', { model }),
            kind: 'warn',
            duration: 9000,
          })
        } else {
          store.toast({ text: T('research.pingFail', { msg: data.error || '未知错误' }), kind: 'error' })
        }
      } catch (err) {
        store.toast({ text: T('research.pingFail', { msg: err.message || String(err) }), kind: 'error' })
      }
      store.setResearch({ pinging: false })
    },

    async refreshAiStatus() {      try {
        const data = await fmApi('ai/status', undefined, 6000)
        store.ai = {
          ...store.ai,
          status: {
            checked: true,
            llm: Boolean(data.llm),
            web: Boolean(data.web),
            webSearch: Boolean(data.webSearch),
            webFetch: Boolean(data.webFetch),
            model: data.model || '',
            unavailable: false,
            error: '',
          },
        }
      } catch (err) {
        store.ai = {
          ...store.ai,
          status: {
            checked: true,
            llm: false,
            web: false,
            webSearch: false,
            webFetch: false,
            model: '',
            unavailable: err.status === 404,
            error: err.message || String(err),
          },
        }
      }
      store.emit()
    },

    /**
     * 选题分析。
     * @param {string} projectId
     * @param {'fresh'|'refine'} [mode] - refine 时带上上一版与创作者反馈
     */
    async analyzeTopics(projectId, mode) {
      if (store.ai.loading) return
      const refine = mode === 'refine'
      const urls = store.ai.urls
        .split(/\s+/)
        .map((row) => row.trim())
        .filter(Boolean)
      const text = store.ai.text.trim()
      const feedback = store.ai.feedback.trim()
      if (!refine && !urls.length && !text) {
        store.toast({ text: T('ai.noInput'), kind: 'warn' })
        return
      }
      if (refine && !feedback) {
        store.toast({ text: T('ai.feedbackRequired'), kind: 'warn' })
        return
      }
      const project = store.state.projects.find((p) => p.id === projectId)
      if (!project) return
      const topicAi = project.stages.topic.ai || {}
      const rounds = Array.isArray(topicAi.rounds) ? topicAi.rounds : []
      // 以「当前查看的那一稿」为基线去改；没选就用最新一稿
      let base = null
      if (rounds.length) {
        base = rounds.find((round) => round.id === store.ai.viewRoundId) || rounds[rounds.length - 1]
      }
      const baseSuggestions = base ? base.suggestions || [] : topicAi.suggestions || []
      const baseRoundNo = base ? rounds.findIndex((round) => round.id === base.id) + 1 : 0
      store.ai = { ...store.ai, projectId, loading: true, error: '', sources: [] }
      store.emit()
      try {
        const data = await fmApi('ai/topic', {
          method: 'POST',
          body: {
            urls,
            text,
            brief: store.ai.brief.trim(),
            project: {
              title: project.title,
              topic: project.stages.topic.question || project.stages.topic.event,
            },
            projectId,
            previous: refine ? baseSuggestions : undefined,
            feedback: refine ? feedback : '',
            webSearch: Boolean(store.ai.webSearch),
            searchQuery: store.ai.searchQuery.trim(),
            selection: store.aiSelection(),
          },
        })
        const sources = Array.isArray(data.sources) ? data.sources : []
        const suggestions = Array.isArray(data.suggestions) ? data.suggestions : []
        const round = {
          id: fmNewId('ai'),
          at: data.at || fmNowIso(),
          model: data.model || '',
          promptVersion: data.promptVersion || '',
          mode: data.mode || (refine ? 'refine' : 'fresh'),
          feedback: refine ? feedback : '',
          baseRoundNo: refine ? baseRoundNo : 0,
          baseRoundId: refine && base ? base.id : '',
          reused: Boolean(data.materialsFromCache),
          search: data.search || null,
          sources,
          suggestions,
        }
        store.update(refine ? T('ai.refine') : T('ai.title'), (draft) => {
          const target = draft.projects.find((p) => p.id === projectId)
          if (!target) return
          const ai = target.stages.topic.ai
          const list = Array.isArray(ai.rounds) ? ai.rounds : []
          list.push(round)
          while (list.length > 10) list.shift()
          ai.rounds = list
          ai.at = round.at
          ai.model = round.model
          ai.promptVersion = round.promptVersion
          ai.sources = round.sources
          ai.suggestions = round.suggestions
        })
        store.ai = {
          ...store.ai,
          loading: false,
          error: '',
          sources,
          viewRoundId: round.id,
          feedback: refine ? '' : store.ai.feedback,
        }
        store.toast(
          data.selectionFallback
            ? { text: T('ai.modelFallback'), kind: 'warn' }
            : { text: T('ai.done', { n: suggestions.length }), kind: 'success' },
        )
      } catch (err) {
        const payload = err.data || {}
        store.ai = {
          ...store.ai,
          loading: false,
          error: err.message || String(err),
          sources: Array.isArray(payload.sources) ? payload.sources : [],
        }
        store.toast({ text: T('ai.error', { msg: err.message || String(err) }), kind: 'error' })
      }
      store.emit()
    },

    /** 把一条 AI 建议写回选题字段；mode='title' 只加标题候选。 */
    adoptSuggestion(projectId, suggestion, mode) {
      if (!suggestion) return
      const titles = [suggestion.title]
        .concat(Array.isArray(suggestion.titles) ? suggestion.titles : [])
        .map((row) => String(row || '').trim())
        .filter(Boolean)
      store.updateProject(projectId, mode === 'title' ? T('ai.adoptTitle') : T('ai.adopt'), (draft) => {
        const topic = draft.stages.topic
        const merged = []
        for (const title of titles.concat(topic.titleIdeas || [])) {
          if (title && !merged.includes(title)) merged.push(title)
        }
        topic.titleIdeas = merged
        if (mode === 'title') return
        if (suggestion.event) topic.event = suggestion.event
        if (suggestion.question) topic.question = suggestion.question
        if (suggestion.angle) topic.angle = suggestion.angle
        if (suggestion.hook) topic.hook = suggestion.hook
        if (suggestion.conclusion) topic.conclusion = suggestion.conclusion
        if (suggestion.risk) topic.riskNotes = suggestion.risk
      })
      store.toast({
        text: mode === 'title' ? T('ai.adoptedTitle') : T('ai.adopted'),
        kind: 'success',
      })
    },

    /* ---------- 研究阶段 ---------- */

    setResearch(patch) {
      store.research = { ...store.research, ...patch }
      store.emit()
    },

    researchProject(projectId) {
      if (!store.state) return null
      return store.state.projects.find((p) => p.id === projectId) || null
    },

    /** 批量把 Host 返回的资料补丁写回状态（修复扩展名、AI 整理等）。 */
    applyMaterialPatches(projectId, patches, label) {
      const rows = Array.isArray(patches) ? patches.filter((row) => row && row.id && row.patch) : []
      if (!rows.length) return
      store.updateProject(projectId, label || T('research.fixMaterials'), (draft) => {
        for (const row of rows) {
          const target = draft.stages.research.materials.find((item) => item.id === row.id)
          if (target) Object.assign(target, row.patch)
        }
      })
    },

    /** 本地研究目录概览（资料数、研究笔记文件）；顺手应用 Host 对旧文件的修复。 */
    async refreshResearchFolder(projectId) {
      const project = store.researchProject(projectId)
      if (!project) return
      store.setResearch({ projectId, folderLoading: true })
      try {
        const data = await fmApi(`research/folder?${fmResearchQuery(projectId, project.folder)}`, undefined, 30000)
        const repairs = Array.isArray(data.repairs) ? data.repairs : []
        if (repairs.length) {
          store.applyMaterialPatches(projectId, repairs)
          store.toast({ text: T('research.repaired', { n: repairs.length }), kind: 'info' })
        }
        store.setResearch({ projectId, folderLoading: false, folder: data })
        // 上次生成研究稿如果因页面刷新/宿主重载丢了 HTTP 回复：状态里没有稿，但期目录里已经写好了
        // `研究稿-rNN.md`。进入研究阶段时顺手恢复，避免用户白等几分钟。
        const current = store.researchProject(projectId)
        const hasDraft = current && String((current.stages.research.draft || {}).markdown || '').trim()
        if (!hasDraft) {
          try {
            const latest = await fmApi(
              `research/draft/latest?${fmResearchQuery(projectId, project.folder)}`,
              undefined,
              20000,
            )
            if (latest && latest.draft && String(latest.draft.markdown || '').trim()) {
              store.updateProject(projectId, T('research.draftRecovered'), (draft) => {
                const target = draft.stages.research
                if (String((target.draft || {}).markdown || '').trim()) return
                target.draft = { ...latest.draft, id: fmNewId('dr'), rounds: [] }
              })
              store.toast({ text: T('research.draftRecovered'), kind: 'info', duration: 9000 })
            }
          } catch {
            /* 恢复是尽力而为，失败不影响研究阶段 */
          }
        }
      } catch (err) {
        store.setResearch({
          projectId,
          folderLoading: false,
          folder: null,
          materialError: err.message || String(err),
        })
      }
    },

    /**
     * 丢资料：网页链接 / 摘抄段落 / 上传文件。文件先由 Host 落盘再抽正文。
     * @param {string} projectId
     * @param {{kind: 'url'|'excerpt'|'file', urls?: string[], text?: string, title?: string, files?: File[], note?: string, sectionIds?: string[]}} input
     */
    async addResearchMaterials(projectId, input) {
      const project = store.researchProject(projectId)
      if (!project) return false
      const research = project.stages.research
      const options = input || {}
      const body = {
        projectId,
        folder: project.folder,
        kind: options.kind,
        note: options.note || '',
        sectionIds: Array.isArray(options.sectionIds) ? options.sectionIds : [],
        materials: research.materials,
      }
      if (options.kind === 'url') body.urls = options.urls || []
      if (options.kind === 'excerpt') {
        body.text = options.text || ''
        body.title = options.title || ''
      }
      if (options.kind === 'file') {
        const files = Array.isArray(options.files) ? options.files : []
        const tooBig = files.filter((file) => Number(file.size) > 12 * 1024 * 1024)
        if (tooBig.length) {
          store.toast({
            text: T('research.fileTooBig', { names: tooBig.map((file) => file.name).join('、') }),
            kind: 'error',
          })
          return false
        }
        try {
          body.files = await Promise.all(files.map((file) => fmFilePayload(file)))
        } catch (err) {
          store.toast({ text: T('toast.error', { msg: err.message || String(err) }), kind: 'error' })
          return false
        }
      }
      store.setResearch({ projectId, materialLoading: true, materialError: '', materialNote: '' })
      try {
        const data = await fmApi('research/material', { method: 'POST', body }, 300000)
        const list = Array.isArray(data.materials) ? data.materials : []
        if (list.length) {
          store.updateProject(projectId, T('research.addMaterial'), (draft) => {
            const target = draft.stages.research.materials
            for (const material of list) {
              const index = target.findIndex((row) => row.id === material.id)
              if (index >= 0) target[index] = material
              else target.push(material)
            }
          })
        }
        const skipped = Array.isArray(data.skipped) ? data.skipped.length : 0
        const failed = Array.isArray(data.failed) ? data.failed : []
        const notes = []
        if (skipped) notes.push(T('research.materialSkipped', { n: skipped }))
        if (failed.length) notes.push(T('research.materialFailed', { n: failed.length }))
        store.setResearch({
          materialLoading: false,
          materialNote: notes.join('；'),
          materialError: failed.map((row) => `${row.fileName || row.url}：${row.error}`).join('；'),
          folder: data.folder || store.research.folder,
        })
        store.toast({
          text: list.length ? T('research.materialAdded', { n: list.length }) : T('research.materialNoop'),
          kind: list.length ? 'success' : 'warn',
        })
        const longOnes = list
          .filter(
            (row) => row.kind === 'file' && Number(row.chars) >= 20000 && (!row.digest || row.digest.status !== 'ok'),
          )
          .sort((a, b) => Number(a.chars) - Number(b.chars))
        if (longOnes.length) store.queueDigestMaterials(projectId, longOnes.map((row) => row.id))
        return list.length > 0
      } catch (err) {
        store.setResearch({ materialLoading: false, materialError: err.message || String(err) })
        store.toast({ text: T('toast.error', { msg: err.message || String(err) }), kind: 'error' })
        return false
      }
    },

    /** AI 整理资料：可读标题 / 一句话摘要 / 要点 / 来源性质 / 自动归类到研究大纲小节。 */
    async organizeResearchMaterials(projectId) {
      const project = store.researchProject(projectId)
      if (!project) return false
      const research = project.stages.research
      if (!research.materials.length) {
        store.toast({ text: T('research.organizeEmpty'), kind: 'warn' })
        return false
      }
      store.setResearch({ projectId, materialLoading: true, materialError: '', materialNote: '' })
      try {
        const data = await fmApi('research/organize', {
          method: 'POST',
          body: {
            projectId,
            folder: project.folder,
            topic: project.stages.topic,
            goal: research.goal,
            sections: research.outline.sections,
            materials: research.materials,
            selection: store.aiSelection(),
          },
        }, 300000)
        const updates = Array.isArray(data.updates) ? data.updates : []
        if (updates.length) {
          store.updateProject(projectId, T('research.organize'), (draft) => {
            for (const update of updates) {
              const row = draft.stages.research.materials.find((item) => item.id === update.id)
              if (row) Object.assign(row, update.patch)
            }
          })
        }
        store.setResearch({
          materialLoading: false,
          materialNote: data.reply || data.note || '',
        })
        store.toast({ text: T('research.organized', { n: updates.length }), kind: 'success' })
        return updates.length > 0
      } catch (err) {
        const payload = err.data || {}
        const detail = payload.detail ? `：${String(payload.detail).slice(0, 300)}` : ''
        store.setResearch({ materialLoading: false, materialError: `${err.message || String(err)}${detail}` })
        store.toast({ text: T('toast.error', { msg: err.message || String(err) }), kind: 'error' })
        return false
      }
    },

    /**
     * 给长资料生成摘要卡片（分段精读 + 归并）。逐个调用，界面显示进度。
     * @param {string} projectId
     * @param {string[]} materialIds
     */
    async digestMaterials(projectId, materialIds) {
      const ids = (Array.isArray(materialIds) ? materialIds : []).filter(Boolean)
      if (!ids.length) return 0
      if (store.research.digesting && store.research.digesting.running) {
        store.toast({ text: T('research.digestingBusy'), kind: 'warn' })
        return 0
      }
      const project = store.researchProject(projectId)
      if (!project) return 0
      let ok = 0
      let failed = 0
      let lastError = ''
      store.setResearch({
        projectId,
        digesting: { running: true, code: '', done: 0, total: ids.length, error: '', cancelRequested: false },
      })
      let cancelled = false
      for (let index = 0; index < ids.length; index += 1) {
        if (store.research.digesting && store.research.digesting.cancelRequested) {
          cancelled = true
          break
        }
        const id = ids[index]
        const current = store.researchProject(projectId)
        const material = current && current.stages.research.materials.find((row) => row.id === id)
        if (!material) {
          failed += 1
          continue
        }
        store.setResearch({ digesting: { ...store.research.digesting, code: material.code || '' } })
        try {
          const data = await fmApi('research/digest', {
            method: 'POST',
            body: {
              projectId,
              folder: project.folder,
              materials: current.stages.research.materials,
              materialIds: [id],
              goal: current.stages.research.goal,
              selection: store.aiSelection(),
            },
          }, 1800000)
          const result = (Array.isArray(data.results) ? data.results : [])[0]
          if (result && result.patch) {
            store.applyMaterialPatches(projectId, [{ id, patch: result.patch }])
            ok += 1
          } else {
            failed += 1
            if (result && result.error) lastError = result.error
          }
        } catch (err) {
          failed += 1
          lastError = err.message || String(err)
        }
        const nextDone = index + 1
        store.setResearch({
          digesting: { ...store.research.digesting, done: nextDone, ...(cancelled ? { cancelRequested: true } : {}) },
        })
        if (store.research.digesting && store.research.digesting.cancelRequested) {
          cancelled = true
          break
        }
      }
      if (cancelled && !lastError) lastError = T('research.digestCancelled')
      store.setResearch({
        projectId,
        digesting: {
          running: false,
          code: '',
          done: store.research.digesting.done || 0,
          total: ids.length,
          error: lastError,
          cancelRequested: false,
        },
      })
      store.toast({
        text: cancelled
          ? T('research.digestCancelled')
          : failed
            ? T('research.digestDoneFailed', { ok, failed })
            : T('research.digestDone', { n: ok }),
        kind: cancelled ? 'info' : failed ? 'warn' : 'success',
      })
      return ok
    },

    /** 上传后自动排队生成摘要；已有摘要任务在跑时等它结束。 */
    queueDigestMaterials(projectId, materialIds) {
      const ids = (Array.isArray(materialIds) ? materialIds : []).filter(Boolean)
      if (!ids.length) return
      if (store.research.digesting && store.research.digesting.running) {
        setTimeout(() => store.queueDigestMaterials(projectId, ids), 3000)
        return
      }
      store.digestMaterials(projectId, ids)
    },

    /** 给所有还没有摘要的长资料排队生成摘要。 */
    digestMissingMaterials(projectId) {
      const project = store.researchProject(projectId)
      if (!project) return Promise.resolve(0)
      const ids = project.stages.research.materials
        .filter((row) => Number(row.chars) >= 20000 && (!row.digest || row.digest.status !== 'ok'))
        // 小的先做，界面能更快看到进度；超大文件放最后
        .sort((a, b) => Number(a.chars) - Number(b.chars))
        .map((row) => row.id)
      if (!ids.length) {
        store.toast({ text: T('research.digestNothing'), kind: 'info' })
        return Promise.resolve(0)
      }
      return store.digestMaterials(projectId, ids)
    },

    /** 查看资料正文（本地文件优先，其次摘抄字段）。 */
    async openResearchText(projectId, material) {
      const project = store.researchProject(projectId)
      if (!project || !material) return
      store.setResearch({ textModal: { material, loading: true, content: '', error: '', path: '', chars: 0, digest: null } })
      try {
        const data = await fmApi('research/text', {
          method: 'POST',
          body: { projectId, folder: project.folder, material },
        }, 60000)
        if (data.material) store.applyMaterialPatches(projectId, [{ id: material.id, patch: data.material }])
        store.setResearch({
          textModal: {
            material,
            loading: false,
            content: data.text || '',
            error: data.note || '',
            path: data.path || '',
            chars: data.chars || 0,
            digest: data.digest || null,
          },
        })
      } catch (err) {
        store.setResearch({
          textModal: { material, loading: false, content: '', error: err.message || String(err), path: '', chars: 0 },
        })
      }
    },

    closeResearchText() {
      store.setResearch({ textModal: null })
    },

    async removeResearchMaterial(projectId, material) {
      const project = store.researchProject(projectId)
      if (!project || !material) return
      const remaining = project.stages.research.materials.filter((row) => row.id !== material.id)
      try {
        const data = await fmApi('research/remove', {
          method: 'POST',
          body: { projectId, folder: project.folder, material, materials: remaining },
        }, 40000)
        store.updateProject(projectId, T('research.removeMaterial'), (draft) => {
          draft.stages.research.materials = draft.stages.research.materials.filter((row) => row.id !== material.id)
        })
        store.toast({
          text: data.moved ? T('research.materialTrashed') : data.note || T('research.materialRemoved'),
          kind: 'success',
        })
      } catch (err) {
        store.toast({ text: T('toast.error', { msg: err.message || String(err) }), kind: 'error' })
      }
    },

    /** 生成 / 按反馈修订研究大纲。 */
    async generateResearchOutline(projectId, feedback) {
      const project = store.researchProject(projectId)
      if (!project) return false
      const research = project.stages.research
      const text = String(feedback || '').trim()
      if (text && !research.outline.sections.length) {
        store.toast({ text: T('research.outlineNeedFirst'), kind: 'warn' })
        return false
      }
      store.setResearch({ projectId, outlineLoading: true, outlineError: '' })
      try {
        const data = await fmApi('research/outline', {
          method: 'POST',
          body: {
            projectId,
            folder: project.folder,
            topic: project.stages.topic,
            goal: research.goal,
            sections: research.outline.sections,
            materials: research.materials,
            feedback: text,
            selection: store.aiSelection(),
          },
        }, 300000)
        const outline = data.outline || {}
        store.updateProject(projectId, text ? T('research.outlineRefine') : T('research.outline'), (draft) => {
          const target = draft.stages.research
          const previous = target.outline
          const rounds = Array.isArray(previous.rounds) ? previous.rounds.slice() : []
          rounds.push({
            id: fmNewId('ol'),
            at: data.at || '',
            model: data.model || '',
            promptVersion: data.promptVersion || '',
            feedback: text,
            baseRoundNo: rounds.length,
            mode: data.mode || (text ? 'refine' : 'fresh'),
            angles: Array.isArray(outline.angles) ? outline.angles : [],
            sections: Array.isArray(outline.sections) ? outline.sections : [],
            gaps: Array.isArray(outline.gaps) ? outline.gaps : [],
            reply: outline.reply || '',
            change: outline.change || '',
          })
          while (rounds.length > 8) rounds.shift()
          target.outline = {
            at: data.at || '',
            model: data.model || '',
            promptVersion: data.promptVersion || '',
            angles: Array.isArray(outline.angles) ? outline.angles : [],
            sections: Array.isArray(outline.sections) ? outline.sections : [],
            gaps: Array.isArray(outline.gaps) ? outline.gaps : [],
            reply: outline.reply || '',
            change: outline.change || '',
            rounds,
          }
        })
        store.setResearch({ outlineLoading: false, outlineFeedback: '' })
        store.toast({ text: T('research.outlineDone', { n: (outline.sections || []).length }), kind: 'success' })
        return true
      } catch (err) {
        store.setResearch({ outlineLoading: false, outlineError: err.message || String(err) })
        store.toast({ text: T('toast.error', { msg: err.message || String(err) }), kind: 'error' })
        return false
      }
    },

    /** 把大纲历史稿恢复为当前稿（当前稿自动进历史）。 */
    adoptOutlineRound(projectId, roundId) {
      const project = store.researchProject(projectId)
      if (!project) return
      const rounds = project.stages.research.outline.rounds || []
      const round = rounds.find((row) => row.id === roundId)
      if (!round) return
      const index = rounds.findIndex((row) => row.id === roundId) + 1
      store.updateProject(projectId, T('research.outlineRestore'), (draft) => {
        const outline = draft.stages.research.outline
        outline.angles = (round.angles || []).slice()
        outline.sections = fmClone(round.sections || [])
        outline.gaps = (round.gaps || []).slice()
        outline.reply = round.reply || ''
        outline.change = T('research.outlineRestored', { n: index })
      })
      store.toast({ text: T('research.outlineRestored', { n: index }), kind: 'success' })
    },

    /** 资料提炼：按小节从资料（＋可选联网补充）里抽结论和引用。 */
    async runResearchFindings(projectId, options) {
      const project = store.researchProject(projectId)
      if (!project) return false
      const research = project.stages.research
      if (!research.outline.sections.length) {
        store.toast({ text: T('research.needOutline'), kind: 'warn' })
        return false
      }
      const opts = options || {}
      store.setResearch({
        projectId,
        findingsLoading: true,
        findingsError: '',
        findingsReply: '',
        findingsWarnings: [],
        findingsConflicts: [],
        findingsGaps: [],
      })
      try {
        const data = await fmApi('research/findings', {
          method: 'POST',
          body: {
            projectId,
            folder: project.folder,
            topic: project.stages.topic,
            goal: research.goal,
            sections: research.outline.sections,
            materials: research.materials,
            findings: research.findings,
            focusSectionIds: Array.isArray(opts.focusSectionIds) ? opts.focusSectionIds : [],
            feedback: opts.feedback || '',
            webSearch: opts.webSearch !== false,
            digestOnly: store.research.findingsDigestOnly !== false,
            searchQuery: opts.searchQuery || '',
            selection: store.aiSelection(),
          },
        }, 360000)
        const addedMaterials = Array.isArray(data.materials) ? data.materials : []
        const findings = Array.isArray(data.findings) ? data.findings : []
        store.updateProject(projectId, T('research.findings'), (draft) => {
          const target = draft.stages.research
          if (addedMaterials.length) {
            for (const material of addedMaterials) {
              if (!target.materials.some((row) => row.id === material.id)) target.materials.push(material)
            }
          }
          const focus = new Set(Array.isArray(data.focusSectionIds) ? data.focusSectionIds : [])
          const kept = target.findings.filter((row) => !row.sectionId || !focus.has(row.sectionId))
          target.findings = kept.concat(findings)
          const gaps = Array.isArray(target.outline.gaps) ? target.outline.gaps.slice() : []
          for (const gap of Array.isArray(data.gaps) ? data.gaps : []) {
            if (!gaps.includes(gap)) gaps.push(gap)
          }
          target.outline.gaps = gaps.slice(0, 20)
          target.ai = {
            at: data.at || '',
            model: data.model || '',
            promptVersion: data.promptVersion || '',
            reply: data.reply || '',
          }
        })
        store.setResearch({
          findingsLoading: false,
          findingsReply: data.reply || '',
          findingsWarnings: Array.isArray(data.warnings) ? data.warnings : [],
          findingsConflicts: Array.isArray(data.conflicts) ? data.conflicts : [],
          findingsGaps: Array.isArray(data.gaps) ? data.gaps : [],
          findingsSelection: data.selection || null,
          folder: data.folder || store.research.folder,
        })
        store.toast({ text: T('research.findingsDone', { n: findings.length }), kind: 'success' })
        return true
      } catch (err) {
        const payload = err.data || {}
        const detail = payload.detail ? `：${String(payload.detail).slice(0, 300)}` : ''
        store.setResearch({
          findingsLoading: false,
          findingsError: `${err.message || String(err)}${detail}`,
          findingsWarnings: Array.isArray(payload.warnings) ? payload.warnings : [],
        })
        store.toast({ text: T('toast.error', { msg: err.message || String(err) }), kind: 'error' })
        return false
      }
    },

    updateResearchFinding(projectId, findingId, patch) {
      store.updateProject(projectId, T('research.editFinding'), (draft) => {
        const row = draft.stages.research.findings.find((item) => item.id === findingId)
        if (!row) return
        for (const [key, value] of Object.entries(patch || {})) row[key] = value
      })
    },

    deleteResearchFinding(projectId, findingId) {
      store.updateProject(projectId, T('research.deleteFinding'), (draft) => {
        draft.stages.research.findings = draft.stages.research.findings.filter((row) => row.id !== findingId)
      })
    },

    /** 生成 / 按反馈修订研究稿（结论 + 引用，不是口播）。 */
    async generateResearchDraft(projectId, options) {
      const project = store.researchProject(projectId)
      if (!project) return false
      const research = project.stages.research
      if (!research.findings.length) {
        store.toast({ text: T('research.needFindings'), kind: 'warn' })
        return false
      }
      const opts = options || {}
      const feedback = String(opts.feedback || '').trim()
      if (feedback && !String(research.draft.markdown || '').trim()) {
        store.toast({ text: T('research.draftNeedFirst'), kind: 'warn' })
        return false
      }
      store.setResearch({ projectId, draftLoading: true, draftError: '' })
      const depth = (store.state.meta.research && store.state.meta.research.depth) || 'normal'
      try {
        const data = await fmApi('research/draft', {
          method: 'POST',
          body: {
            projectId,
            folder: project.folder,
            topic: project.stages.topic,
            goal: research.goal,
            sections: research.outline.sections,
            materials: research.materials,
            findings: research.findings,
            feedback,
            depth,
            selection: store.aiSelection(),
          },
        }, depth === 'deep' ? 1200000 : 360000)
        const next = data.draft || {}
        store.updateProject(projectId, feedback ? T('research.draftRefine') : T('research.draft'), (draft) => {
          const target = draft.stages.research
          const history = Array.isArray(target.draft.rounds) ? target.draft.rounds.slice() : []
          if (String(target.draft.markdown || '').trim()) {
            const body = fmClone(target.draft)
            delete body.rounds
            history.push(body)
          }
          while (history.length > 5) history.shift()
          target.draft = { ...next, id: fmNewId('dr'), rounds: history }
        })
        store.setResearch({ draftLoading: false, draftFeedback: '', draftWarnings: Array.isArray(data.warnings) ? data.warnings : [] })
        store.toast({ text: T('research.draftDone'), kind: 'success' })
        return true
      } catch (err) {
        const payload = err.data || {}
        const detail = payload.detail ? `：${String(payload.detail).slice(0, 300)}` : ''
        store.setResearch({
          draftLoading: false,
          draftError: `${err.message || String(err)}${detail}`,
          draftWarnings: Array.isArray(payload.warnings) ? payload.warnings : [],
        })
        store.toast({ text: T('toast.error', { msg: err.message || String(err) }), kind: 'error' })
        return false
      }
    },

    /** 把某版历史研究稿恢复为当前稿。 */
    adoptResearchDraftRound(projectId, roundId) {
      const project = store.researchProject(projectId)
      if (!project) return
      const draft = project.stages.research.draft
      const round = (draft.rounds || []).find((row) => row.id === roundId)
      if (!round) return
      store.updateProject(projectId, T('research.draftRestore'), (target) => {
        const current = target.stages.research.draft
        const history = (current.rounds || []).filter((row) => row.id !== roundId)
        if (String(current.markdown || '').trim()) {
          const body = fmClone(current)
          delete body.rounds
          history.push(body)
        }
        target.stages.research.draft = { ...fmClone(round), rounds: history.slice(-5) }
      })
      store.toast({ text: T('research.draftRestored'), kind: 'success' })
    },

    setResearchDepth(depth) {
      store.update(T('research.depth'), (draft) => {
        draft.meta.research = { ...(draft.meta.research || {}), depth }
      })
    },

    /** 把一条研究结论回填到选题的「核心结论」，文案阶段会用到。 */
    adoptResearchConclusion(projectId, conclusion) {
      if (!conclusion || !conclusion.text) return
      store.updateProject(projectId, T('research.adoptConclusion'), (draft) => {
        draft.stages.topic.conclusion = conclusion.text
      })
      store.toast({ text: T('research.conclusionAdopted'), kind: 'success' })
    },

    exportResearchDraft(projectId) {
      const project = store.researchProject(projectId)
      if (!project) return
      const draft = project.stages.research.draft
      if (!draft || !draft.markdown) {
        store.toast({ text: T('research.needDraft'), kind: 'warn' })
        return
      }
      const title = (draft.title || project.title || T('misc.untitled')).replace(/[\\/:*?"<>|]/g, '_')
      fmDownload(`${title}-研究稿.md`, draft.markdown)
      store.toast({ text: T('toast.exported'), kind: 'success' })
    },

    /* ---------- 文案阶段（共写） ---------- */

    setScript(patch) {
      store.script = { ...store.script, ...patch }
      store.emit()
    },

    scriptProject(projectId) {
      return store.researchProject(projectId)
    },

    /* ---------- 配音阶段（0.6.0） ---------- */

    setVoice(patch) {
      store.voice = { ...store.voice, ...patch }
      store.emit()
    },

    voiceProject(projectId) {
      return store.researchProject(projectId)
    },

    /**
     * 拉取配音稿（不调模型）。save=true 时同时写进本期目录的「文案素材」。
     * 带最新 script，避免自动保存防抖导致读到旧稿。
     */
    async refreshVoiceScript(projectId, options) {
      const project = store.voiceProject(projectId)
      if (!project) return null
      const opts = options || {}
      if (store.voice.loading && !opts.force) return null
      store.setVoice({ projectId, loading: true, error: '', saveNote: '' })
      try {
        const data = await fmApi('voice/script', {
          method: 'POST',
          body: {
            projectId,
            script: fmScriptInput(project),
            rate: project.stages.board.timing.rate || 245,
            save: opts.save === true,
          },
        }, 30000)
        store.setVoice({
          projectId,
          loading: false,
          error: '',
          script: data,
          saveNote: data.saved && data.saved.relative ? data.saved.relative : '',
        })
        if (opts.save === true) {
          if (data.saved && data.saved.relative) {
            store.toast({ text: T('voice.saved', { path: data.saved.relative }), kind: 'success' })
          } else if (data.saveError) {
            store.toast({ text: T('voice.saveFailed', { msg: data.saveError }), kind: 'warn' })
          }
        }
        return data
      } catch (err) {
        store.setVoice({ projectId, loading: false, error: err.message || String(err), script: null })
        if (!opts.silent) store.toast({ text: T('toast.error', { msg: err.message || String(err) }), kind: 'error' })
        return null
      }
    },

    /** 配音稿全文复制/下载用。 */
    voiceScriptText() {
      return store.voice.script && typeof store.voice.script.markdown === 'string' ? store.voice.script.markdown : ''
    },

    /* ---------- 分镜阶段（0.6.0） ---------- */

    setBoard(patch) {
      store.board = { ...store.board, ...patch }
      store.emit()
    },

    boardProject(projectId) {
      return store.researchProject(projectId)
    },

    /** 打开分镜页时拉一次审计（不调模型、不重排时间）。 */
    async refreshBoardAudit(projectId, options) {
      return store.planBoard(projectId, { ...(options || {}), align: false, silent: true })
    },

    /**
     * 生成 / 按反馈重拟分镜（SSE）。每节完成立即合并；完成后自动对齐 + 审计。
     * @param {string} projectId
     * @param {{sectionIds?:string[], mode?:'fresh'|'refine', feedback?:string, granularity?:string}} options
     */
    async generateBoard(projectId, options) {
      const project = store.boardProject(projectId)
      if (!project) return false
      if (store.board.generating) return false
      const opts = options || {}
      const contextSections = fmScriptSections(project)
      if (!contextSections.length) {
        store.toast({ text: T('board.needScript'), kind: 'warn' })
        return false
      }
      const sectionIds = Array.isArray(opts.sectionIds) && opts.sectionIds.length
        ? opts.sectionIds
        : contextSections.filter((section) => !section.missing && section.chars > 0).map((section) => section.id)
      if (!sectionIds.length) {
        store.toast({ text: T('board.noTargets'), kind: 'warn' })
        return false
      }
      const controller = new AbortController()
      const granularity = opts.granularity || store.board.granularity || project.stages.board.timing.granularity || 'normal'
      store.setBoard({
        projectId,
        generating: true,
        error: '',
        failures: [],
        abort: () => controller.abort(),
        progress: { done: 0, failed: 0, total: sectionIds.length, current: '', sectionId: '' },
        granularity,
      })
      let emitTimer = null
      const emitSoon = () => {
        if (emitTimer) return
        emitTimer = setTimeout(() => {
          emitTimer = null
          store.emit()
        }, 80)
      }
      const handleEvent = (event, data) => {
        if (event === 'meta') {
          store.board.progress.total = fmNum(data.total) || sectionIds.length
          store.board.model = data.model || ''
          store.board.promptVersion = data.promptVersion || ''
          emitSoon()
          return
        }
        if (event === 'start') {
          store.board.progress.current = data.title || ''
          store.board.progress.sectionId = data.sectionId || ''
          store.board.progress.done = fmNum(store.board.progress.done)
          emitSoon()
          return
        }
        if (event === 'progress') {
          store.board.progress.done = fmNum(data.done)
          store.board.progress.failed = fmNum(data.failed)
          store.board.progress.total = fmNum(data.total) || store.board.progress.total
          emitSoon()
          return
        }
        if (event === 'section') {
          store.updateProject(projectId, T('board.sectionGenerated'), (draft) => {
            const board = draft.stages.board
            const meta = {
              model: data.model || '',
              promptVersion: data.promptVersion || '',
              plan: data.plan || '',
              reply: data.reply || '',
              change: data.change || '',
              mode: opts.mode === 'refine' ? 'refine' : 'fresh',
              feedback: opts.feedback || '',
              timingSource: data.timingSource || 'estimate',
              seconds: data.seconds || 0,
              scriptUpdatedAt: data.scriptUpdatedAt || '',
              voiceUpdatedAt: data.voiceUpdatedAt || '',
            }
            fmMergeBoardShots(draft, data.sectionId, data.shots || [], meta)
          })
          store.board.progress.done = fmNum(store.board.progress.done) + 1
          store.board.progress.sectionId = data.sectionId || ''
          emitSoon()
          return
        }
        if (event === 'section-error') {
          store.board.failures.push({
            sectionId: data.sectionId || '',
            title: data.title || '',
            error: data.error || T('board.generateFailed'),
          })
          store.board.progress.failed = store.board.failures.length
          emitSoon()
          return
        }
        if (event === 'error') {
          store.board.error = data.error || T('board.generateFailed')
          emitSoon()
        }
      }
      try {
        const res = await fetch(`${FM_API}board/generate`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            projectId,
            sectionIds,
            mode: opts.mode === 'refine' ? 'refine' : 'fresh',
            feedback: opts.feedback || '',
            script: fmScriptInput(project),
            previousShots: project.stages.board.shots,
            rate: project.stages.board.timing.rate || 245,
            granularity,
            selection: store.aiSelection(),
          }),
          signal: controller.signal,
        })
        if (!res.ok) {
          let data = {}
          try {
            data = await res.json()
          } catch {
            data = {}
          }
          throw new Error(data.error || `HTTP ${res.status}`)
        }
        await fmConsumeSse(res, handleEvent)
        if (emitTimer) {
          clearTimeout(emitTimer)
          emitTimer = null
        }
        store.board.generating = false
        store.board.abort = null
        const failures = store.board.failures.slice()
        if (failures.length) {
          store.board.error = T('board.partialFailed', { n: failures.length })
          store.toast({ text: T('board.partialFailed', { n: failures.length }), kind: 'warn' })
        } else {
          store.toast({ text: T('board.generated'), kind: 'success' })
        }
        store.emit()
        await store.planBoard(projectId, { align: true, silent: true })
        return failures.length === 0
      } catch (err) {
        const aborted = err && (err.name === 'AbortError' || String(err.message || '').includes('已取消'))
        store.board.generating = false
        store.board.abort = null
        if (aborted) {
          store.toast({ text: T('board.cancelled'), kind: 'info' })
        } else {
          store.board.error = err.message || String(err)
          store.toast({ text: T('toast.error', { msg: err.message || String(err) }), kind: 'error' })
        }
        store.emit()
        if (!aborted) await store.planBoard(projectId, { align: false, silent: true }).catch(() => {})
        return false
      } finally {
        if (emitTimer) clearTimeout(emitTimer)
      }
    },

    cancelBoardGeneration() {
      if (typeof store.board.abort === 'function') store.board.abort()
    },

    /**
     * 对齐/审计。align=true 时按配音重排时间码；align=false 只刷新警告。
     * 审计请求带当前 shots，避免 0.6 秒保存防抖拿到旧镜头。
     */
    async planBoard(projectId, options) {
      const project = store.boardProject(projectId)
      if (!project) return null
      const opts = options || {}
      const align = opts.align === true
      const seq = (store.board.planSeq || 0) + 1
      store.setBoard({ projectId, auditLoading: true, auditError: '', planSeq: seq })
      try {
        const data = await fmApi('board/plan', {
          method: 'POST',
          body: {
            projectId,
            shots: project.stages.board.shots,
            script: fmScriptInput(project),
            rate: project.stages.board.timing.rate || 245,
            granularity: project.stages.board.timing.granularity || 'normal',
            align,
          },
        }, 60000)
        if (store.board.planSeq !== seq) return null
        if (store.board.generating && !opts.allowDuringGeneration) return null
        store.updateProject(projectId, align ? T('board.aligned') : 'typing', (draft) => {
          const board = draft.stages.board
          board.shots = data.shots || board.shots
          if (align && data.timing) board.timing = data.timing
          board.meta.bySection = { ...board.meta.bySection, ...(data.sectionMeta || {}) }
          board.meta.audit = { at: data.at || fmNowIso(), summary: data.summary || {} }
          board.meta.at = data.at || board.meta.at
        })
        store.setBoard({ auditLoading: false, audit: data, auditAt: data.at || fmNowIso(), auditError: '' })
        if (align && !opts.silent) {
          store.toast({ text: T('board.alignedDone', { time: fmFormatClock(data.timing ? data.timing.totalSeconds : 0, 1) }), kind: 'success' })
        }
        return data
      } catch (err) {
        if (store.board.planSeq !== seq) return null
        store.setBoard({ auditLoading: false, auditError: err.message || String(err) })
        if (!opts.silent) store.toast({ text: T('toast.error', { msg: err.message || String(err) }), kind: 'error' })
        return null
      }
    },

    /**
     * 导出：format = md | csv | save。
     * - md/csv 走浏览器下载；
     * - save 写进本期目录「分镜」。
     */
    async exportBoard(projectId, format) {
      const project = store.boardProject(projectId)
      if (!project) return null
      const save = format === 'save'
      store.setBoard({ exporting: true, exportNote: '' })
      try {
        const data = await fmApi('board/export', {
          method: 'POST',
          body: {
            projectId,
            shots: project.stages.board.shots,
            script: fmScriptInput(project),
            save,
          },
        }, 30000)
        const name = (project.title || '未命名').replace(/[\\/:*?"<>|]/g, '_')
        if (save) {
          if (data.saved && data.saved.files && data.saved.files.length) {
            const paths = data.saved.files.map((row) => row.relative || row.file).join('；')
            store.setBoard({ exporting: false, exportNote: paths })
            store.toast({ text: T('board.exportSaved', { path: paths }), kind: 'success' })
          } else {
            store.setBoard({ exporting: false, exportNote: data.saveError || '' })
            store.toast({ text: T('board.exportFailed', { msg: data.saveError || '未知错误' }), kind: 'warn' })
          }
        } else if (format === 'csv') {
          fmDownload(`分镜表-${name}.csv`, data.csv || '', 'text/csv;charset=utf-8')
          store.setBoard({ exporting: false })
          store.toast({ text: T('toast.exported'), kind: 'success' })
        } else {
          fmDownload(`分镜表-${name}.md`, data.markdown || '')
          store.setBoard({ exporting: false })
          store.toast({ text: T('toast.exported'), kind: 'success' })
        }
        return data
      } catch (err) {
        store.setBoard({ exporting: false, exportNote: err.message || String(err) })
        store.toast({ text: T('toast.error', { msg: err.message || String(err) }), kind: 'error' })
        return null
      }
    },


    /** 右侧相关资料：按当前小节检索（不调模型）；传了 query 就进入本期资料全库搜索。seq 用来丢弃过期的在途请求。 */
    async refreshScriptContext(projectId, sectionId, draftText, query) {
      const project = store.scriptProject(projectId)
      if (!project) return
      const search = String(query || '').trim()
      const seq = (store.script.context.seq || 0) + 1
      store.setScript({
        context: { ...store.script.context, seq, sectionId: sectionId || '', query: search, loading: true, error: '' },
      })
      try {
        const data = await fmApi('script/context', {
          method: 'POST',
          body: {
            projectId,
            sectionId,
            draftText: typeof draftText === 'string' ? draftText : '',
            outline: project.stages.outline,
            question: search,
            searchOnly: Boolean(search),
          },
        }, 20000)
        if (store.script.context.seq !== seq) return
        store.setScript({
          context: {
            ...store.script.context,
            loading: false,
            error: '',
            sectionId: data.sectionId || sectionId || '',
            query: data.query || search,
            refs: Array.isArray(data.refs) ? data.refs : [],
            stats: data.stats || null,
          },
        })
      } catch (err) {
        if (store.script.context.seq !== seq) return
        store.setScript({ context: { ...store.script.context, loading: false, error: err.message || String(err) } })
      }
    },

    /* ---------- 大纲阶段（0.7.0） ---------- */

    setOutline(patch) {
      store.outline = { ...store.outline, ...patch }
      store.emit()
    },

    outlineProject(projectId) {
      return store.researchProject(projectId)
    },

    /** 生成 / 按反馈修订本期大纲（AI 只出结构，不写正文）。 */
    async generateOutline(projectId, feedback) {
      const project = store.outlineProject(projectId)
      if (!project) return false
      const outline = project.stages.outline
      const text = String(feedback || '').trim()
      if (text && !outline.sections.length) {
        store.toast({ text: T('outline.needFirst'), kind: 'warn' })
        return false
      }
      store.setOutline({ projectId, loading: true, error: '' })
      try {
        const data = await fmApi('outline/generate', {
          method: 'POST',
          body: {
            projectId,
            topic: project.stages.topic,
            targetMinutes: project.stages.script.targetMinutes || 0,
            sections: outline.sections,
            refs: outline.refs,
            feedback: text,
            selection: store.aiSelection(),
          },
        }, 300000)
        const result = data.outline || {}
        store.updateProject(projectId, text ? T('outline.refine') : T('outline.generate'), (draft) => {
          const target = draft.stages.outline
          const rounds = Array.isArray(target.rounds) ? target.rounds.slice() : []
          rounds.push({
            id: fmNewId('ol'),
            at: data.at || '',
            model: data.model || '',
            promptVersion: data.promptVersion || '',
            feedback: text,
            mode: data.mode || (text ? 'refine' : 'fresh'),
            thesis: result.thesis || '',
            hook: result.hook || '',
            sections: Array.isArray(result.sections) ? result.sections : [],
            reply: result.reply || '',
            change: result.change || '',
          })
          while (rounds.length > 8) rounds.shift()
          draft.stages.outline = {
            at: data.at || '',
            model: data.model || '',
            promptVersion: data.promptVersion || '',
            thesis: result.thesis || '',
            hook: result.hook || '',
            sections: Array.isArray(result.sections) ? result.sections : [],
            refs: Array.isArray(target.refs) ? target.refs : [],
            reply: result.reply || '',
            change: result.change || '',
            feedback: text,
            rounds,
          }
        })
        store.setOutline({ loading: false, error: '', feedback: '' })
        store.toast({ text: T('outline.done', { n: (result.sections || []).length }), kind: 'success' })
        if (data.droppedRefs) {
          store.toast({ text: T('outline.droppedRefs', { n: data.droppedRefs }), kind: 'warn' })
        }
        return true
      } catch (err) {
        store.setOutline({ loading: false, error: err.message || String(err) })
        store.toast({ text: T('toast.error', { msg: err.message || String(err) }), kind: 'error' })
        return false
      }
    },

    /** 恢复大纲历史稿；逐节写的稿按小节 id 保留，不会被回滚。 */
    adoptOutlineRound(projectId, roundId) {
      const project = store.outlineProject(projectId)
      if (!project) return
      const rounds = project.stages.outline.rounds || []
      const round = rounds.find((row) => row.id === roundId)
      if (!round) return
      const index = rounds.findIndex((row) => row.id === roundId) + 1
      store.updateProject(projectId, T('outline.restore'), (draft) => {
        const outline = draft.stages.outline
        outline.thesis = round.thesis || ''
        outline.hook = round.hook || ''
        outline.sections = fmClone(round.sections || [])
        outline.reply = round.reply || ''
        outline.change = T('outline.restored', { n: index })
      })
      store.toast({ text: T('outline.restored', { n: index }), kind: 'success' })
    },

    /** 手动加一节大纲（也可以在大纲页直接编辑）。 */
    addOutlineSection(projectId) {
      const project = store.outlineProject(projectId)
      if (!project) return ''
      const id = fmNewId('sc')
      store.updateProject(projectId, T('outline.addSection'), (draft) => {
        draft.stages.outline.sections.push({
          id,
          title: T('outline.untitledSection'),
          brief: '',
          keyPoints: [],
          targetChars: 0,
          kind: draft.stages.outline.sections.length ? 'question' : 'hook',
          status: 'open',
          refs: [],
        })
      })
      return id
    },

    /** 加一条参考资料（链接 / 摘抄 / 备注）。 */
    addOutlineRef(projectId, ref) {
      const source = ref && typeof ref === 'object' ? ref : {}
      if (!String(source.title || '').trim() && !String(source.url || '').trim() && !String(source.text || '').trim()) return
      store.updateProject(projectId, T('outline.addRef'), (draft) => {
        if (draft.stages.outline.refs.length >= 30) return
        draft.stages.outline.refs.push({
          id: fmNewId('ref'),
          kind: source.kind || 'note',
          title: String(source.title || '').slice(0, 200),
          url: String(source.url || '').slice(0, 1200),
          text: String(source.text || '').slice(0, 8000),
          at: fmNowIso(),
        })
      })
      store.setOutline({ refDraft: null, refError: '' })
      store.toast({ text: T('outline.refAdded'), kind: 'success' })
    },

    updateOutlineRef(projectId, refId, patch) {
      store.updateProject(projectId, 'typing', (draft) => {
        const ref = draft.stages.outline.refs.find((row) => row.id === refId)
        if (!ref) return
        for (const key of ['title', 'url', 'text']) {
          if (patch && Object.prototype.hasOwnProperty.call(patch, key)) ref[key] = String(patch[key] || '')
        }
      })
    },

    removeOutlineRef(projectId, refId) {
      store.updateProject(projectId, T('outline.removeRef'), (draft) => {
        draft.stages.outline.refs = draft.stages.outline.refs.filter((row) => row.id !== refId)
      })
    },

    /** 抓一条链接的正文（不落盘）；成功后先放进 scratch 让用户确认再加进参考资料。 */
    async fetchOutlineRef(projectId, url) {
      const target = String(url || '').trim()
      if (!target) {
        store.toast({ text: T('outline.refUrlPh'), kind: 'warn' })
        return false
      }
      store.setOutline({ refLoading: true, refError: '' })
      try {
        const data = await fmApi('outline/ref', { method: 'POST', body: { url: target } }, 30000)
        store.setOutline({
          refLoading: false,
          refError: '',
          refDraft: {
            kind: 'url',
            title: data.title || target,
            url: data.url || target,
            text: data.text || '',
            chars: fmNum(data.chars),
            truncated: Boolean(data.truncated),
          },
        })
        return true
      } catch (err) {
        store.setOutline({ refLoading: false, refError: err.message || String(err) })
        return false
      }
    },

    /** 小助手的模型与推理强度（只影响文案页，默认跟随工作台）。 */
    setScriptAssistantSelection(projectId, selection) {
      const next = selection || {}
      store.updateProject(projectId, T('script.assistantModel'), (draft) => {
        draft.stages.script.assistant.selection = {
          provider: next.provider || '',
          model: next.model || '',
          effort: next.effort || '',
        }
      })
      store.setScript({
        assist: { ...store.script.assist, error: '' },
        modelInfo: { loading: false, key: '', error: '', data: null },
      })
    },

    /** 读取当前路线支持的推理强度（模型信息缓存在 scratch 里）。 */
    async refreshScriptModelInfo(projectId) {
      const project = store.scriptProject(projectId)
      if (!project) return
      const stored = project.stages.script.assistant.selection || {}
      const effective = stored.provider && stored.model ? stored : store.aiSelection()
      if (!effective.provider || !effective.model) {
        store.setScript({ modelInfo: { loading: false, key: '', error: '', data: null } })
        return
      }
      const key = `${effective.provider}::${effective.model}`
      if (store.script.modelInfo.key === key && (store.script.modelInfo.data || store.script.modelInfo.loading)) return
      store.setScript({ modelInfo: { ...store.script.modelInfo, loading: true, key, error: '' } })
      try {
        const query = new URLSearchParams({ provider: effective.provider, model: effective.model })
        const data = await fmApi(`ai/model?${query.toString()}`, undefined, 15000)
        if (store.script.modelInfo.key !== key) return
        store.setScript({ modelInfo: { loading: false, key, error: data.ok === false ? data.error || '' : '', data } })
      } catch (err) {
        if (store.script.modelInfo.key !== key) return
        store.setScript({ modelInfo: { loading: false, key, error: err.message || String(err), data: null } })
      }
    },

    cancelScriptAssist() {
      const abort = store.script.assist && store.script.assist.abort
      if (typeof abort === 'function') abort()
    },

    clearScriptChat(projectId, sectionId) {
      store.updateProject(projectId, T('script.clearChat'), (draft) => {
        const messages = draft.stages.script.assistant.messages || []
        draft.stages.script.assistant.messages = sectionId
          ? messages.filter((message) => message.sectionId !== sectionId)
          : []
      })
      store.setScript({ assist: { ...store.script.assist, text: '', reasoning: '', error: '' } })
      store.toast({ text: T('script.chatCleared'), kind: 'success' })
    },

    /**
     * 问 AI 小助手（SSE 流式）。每次调用自动带：当前节全文、整片大纲、相关研究材料。
     * @param {string} projectId
     * @param {{sectionId?: string, mode?: 'review'|'evidence'|'ask', question?: string, auto?: boolean}} options
     */
    async askScriptAssistant(projectId, options) {
      const project = store.scriptProject(projectId)
      if (!project) return false
      if (store.script.assist.running) return false
      const script = project.stages.script
      const sections = (project.stages.outline.sections || [])
      if (!sections.length) {
        store.toast({ text: T('script.needOutline'), kind: 'warn' })
        return false
      }
      const opts = options || {}
      const sectionId = opts.sectionId || (store.script.context.sectionId || '')
      const section = sections.find((row) => row.id === sectionId) || sections[0]
      const mode = ['review', 'evidence', 'ask', 'rewrite', 'organize'].includes(opts.mode) ? opts.mode : opts.question ? 'ask' : 'review'
      const question = String(opts.question || '').trim()
      if (mode === 'ask' && !question) {
        store.toast({ text: T('script.needQuestion'), kind: 'warn' })
        return false
      }
      const target = ['rewrite', 'evidence'].includes(mode) && opts.selection && String(opts.selection.text || '').trim()
        ? {
            start: Math.max(0, Math.round(Number(opts.selection.start) || 0)),
            end: Math.max(0, Math.round(Number(opts.selection.end) || 0)),
            text: String(opts.selection.text || '').slice(0, 4000),
          }
        : null
      if (mode === 'rewrite' && !target) {
        store.toast({ text: T('script.needSelection'), kind: 'warn' })
        return false
      }
      const draft = fmScriptDraft(script, section.id)
      const stored = script.assistant.selection || {}
      const selection = stored.provider && stored.model
        ? { provider: stored.provider, model: stored.model }
        : store.aiSelection()
      const controller = new AbortController()
      const state = {
        running: true,
        sectionId: section.id,
        mode,
        question,
        auto: Boolean(opts.auto),
        target,
        web: { status: '', queries: [], sources: [], skipped: '' },
        reasoning: '',
        text: '',
        error: '',
        cancelled: false,
        startedAt: Date.now(),
        refs: [],
        model: selection.model || '',
        provider: selection.provider || '',
        promptVersion: '',
        usage: null,
        abort: () => controller.abort(),
      }
      store.setScript({ assist: state })
      let emitTimer = null
      const emitSoon = () => {
        if (emitTimer) return
        emitTimer = setTimeout(() => {
          emitTimer = null
          store.emit()
        }, 60)
      }
      const flush = () => {
        if (emitTimer) {
          clearTimeout(emitTimer)
          emitTimer = null
        }
        store.emit()
      }
      try {
        const res = await fetch(`${FM_API}script/assist`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            projectId,
            sectionId: section.id,
            draftText: draft ? draft.text : '',
            outline: project.stages.outline,
            mode,
            question,
            selection,
            selectionText: target ? target.text : '',
            effort: stored.effort || '',
            auto: Boolean(opts.auto),
            webSearch: script.assistant.webSearch !== false,
          }),
          signal: controller.signal,
        })
        if (!res.ok) {
          let data = {}
          try {
            data = await res.json()
          } catch {
            data = {}
          }
          throw new Error(data.error || `HTTP ${res.status}`)
        }
        if (!res.body || typeof res.body.getReader !== 'function') throw new Error(T('script.streamUnsupported'))
        const reader = res.body.getReader()
        const decoder = new TextDecoder()
        let buffer = ''
        let done = null
        let failure = ''
        for (;;) {
          const read = await reader.read()
          if (read.done) break
          buffer += decoder.decode(read.value, { stream: true })
          let index = buffer.indexOf('\n\n')
          while (index >= 0) {
            const block = buffer.slice(0, index)
            buffer = buffer.slice(index + 2)
            const event = { type: '', data: '' }
            for (const line of block.split('\n')) {
              if (line.startsWith('event:')) event.type = line.slice(6).trim()
              else if (line.startsWith('data:')) event.data += line.slice(5).trim()
            }
            let payload = {}
            if (event.data) {
              try {
                payload = JSON.parse(event.data)
              } catch {
                payload = {}
              }
            }
            if (event.type === 'meta') {
              state.refs = Array.isArray(payload.refs) ? payload.refs : state.refs
              state.promptVersion = payload.promptVersion || state.promptVersion
              state.sectionId = payload.sectionId || state.sectionId
              flush()
            } else if (event.type === 'search') {
              if (payload.status === 'start') {
                state.web = { status: 'start', queries: payload.queries || [], sources: [], skipped: '' }
              } else if (payload.status === 'done') {
                state.web = {
                  status: 'done',
                  queries: state.web.queries,
                  sources: Array.isArray(payload.sources) ? payload.sources : [],
                  skipped: payload.skipped || '',
                }
              } else if (payload.status === 'error') {
                state.web = { status: 'error', queries: state.web.queries, sources: [], skipped: payload.error || '' }
              }
              flush()
            } else if (event.type === 'reasoning') {
              state.reasoning += String(payload.text || '')
              emitSoon()
            } else if (event.type === 'text') {
              state.text += String(payload.text || '')
              emitSoon()
            } else if (event.type === 'usage') {
              state.usage = payload.usage || null
            } else if (event.type === 'done') {
              done = payload
              state.model = payload.model || state.model
              state.provider = payload.provider || state.provider
              state.usage = payload.usage || state.usage
              state.refs = Array.isArray(payload.refs) ? payload.refs : state.refs
              state.web = {
                status: 'done',
                queries: state.web.queries,
                sources: Array.isArray(payload.web) ? payload.web : state.web.sources,
                skipped: payload.webSkipped || state.web.skipped || '',
              }
              flush()
            } else if (event.type === 'error') {
              failure = payload.error || T('script.assistFailed')
            }
            index = buffer.indexOf('\n\n')
          }
        }
        if (failure) throw new Error(failure)
        const finalText = state.text.trim()
        if (!finalText) throw new Error(T('script.assistEmpty'))
        const at = (done && done.at) || fmNowIso()
        const refs = (done && Array.isArray(done.refs) ? done.refs : state.refs).map((ref) => ({
          kind: ref.kind || '',
          code: ref.code || '',
          title: ref.title || '',
          sourceId: ref.sourceId || '',
          sourceCode: ref.sourceCode || '',
        }))
        const userMessage = {
          id: fmNewId('sm'),
          at,
          role: 'user',
          sectionId: section.id,
          mode,
          question: question || '',
          target,
          text: mode === 'rewrite'
            ? target.text
            : question || (opts.auto ? T('script.autoCheck') : ''),
        }
        const assistantMessage = {
          id: fmNewId('sm'),
          at,
          role: 'assistant',
          sectionId: section.id,
          mode,
          question: question || '',
          target,
          text: finalText,
          reasoning: state.reasoning.trim(),
          model: state.model,
          provider: state.provider,
          refs,
          web: (state.web && Array.isArray(state.web.sources) ? state.web.sources : []).slice(0, 6),
          usage: state.usage ? { inputTokens: state.usage.inputTokens || 0, outputTokens: state.usage.outputTokens || 0 } : null,
          elapsedMs: (done && done.elapsedMs) || Date.now() - state.startedAt,
        }
        store.updateProject(projectId, T('script.chatSaved'), (draft) => {
          const messages = draft.stages.script.assistant.messages
          messages.push(userMessage, assistantMessage)
          while (messages.length > 30) messages.shift()
        })
        store.setScript({
          assist: {
            ...state,
            running: false,
            abort: null,
            text: '',
            reasoning: '',
            error: '',
            cancelled: false,
          },
        })
        return true
      } catch (err) {
        const aborted = controller.signal.aborted
        const message = err && err.message ? err.message : String(err)
        if (!aborted) store.toast({ text: T('toast.error', { msg: message }), kind: 'error' })
        store.setScript({
          assist: {
            ...state,
            running: false,
            abort: null,
            error: aborted ? '' : message,
            cancelled: aborted,
          },
        })
        return false
      }
    },

    /* ---------- 版本快照 ---------- */

    async openVersions(projectId) {
      store.openDialog({ type: 'versions', projectId })
      store.versions = { projectId, list: [], loading: true, saving: false, error: '' }
      store.emit()
      try {
        const data = await fmApi(`versions/${encodeURIComponent(projectId)}`)
        store.versions = { projectId, list: data.versions || [], loading: false, saving: false, error: '' }
      } catch (err) {
        store.versions = { projectId, list: [], loading: false, saving: false, error: err.message || String(err) }
      }
      store.emit()
    },

    async saveVersion(projectId, label) {
      const project = store.state.projects.find((p) => p.id === projectId)
      if (!project) return
      store.versions = { ...store.versions, saving: true }
      store.emit()
      try {
        const data = await fmApi(`versions/${encodeURIComponent(projectId)}`, {
          method: 'POST',
          body: { project: fmClone(project), label: label || T('versions.defaultLabel') },
        })
        store.versions = { ...store.versions, saving: false, list: data.versions || [] }
        store.toast({ text: T('toast.savedVersion'), kind: 'success' })
      } catch (err) {
        store.versions = { ...store.versions, saving: false }
        store.toast({ text: T('toast.error', { msg: err.message || String(err) }), kind: 'error' })
      }
      store.emit()
    },

    async restoreVersion(projectId, versionId) {
      // 恢复前先自动存档当前内容
      try {
        const current = store.state.projects.find((p) => p.id === projectId)
        if (current) {
          await fmApi(`versions/${encodeURIComponent(projectId)}`, {
            method: 'POST',
            body: { project: fmClone(current), label: T('versions.defaultLabel') },
          })
        }
        const data = await fmApi(
          `versions/${encodeURIComponent(projectId)}/${encodeURIComponent(versionId)}/restore`,
          { method: 'POST' },
        )
        const restored = fmNormalizeProject({ ...data.project, id: projectId })
        store.update(T('versions.restore'), (draft) => {
          const index = draft.projects.findIndex((p) => p.id === projectId)
          if (index >= 0) draft.projects[index] = restored
        })
        store.closeDialog()
        store.flush()
        store.toast({ text: T('toast.restored'), kind: 'success' })
      } catch (err) {
        store.toast({ text: T('toast.error', { msg: err.message || String(err) }), kind: 'error' })
      }
    },

    /* ---------- 导出 ---------- */

    exportMarkdown(projectId) {
      const project = store.state.projects.find((p) => p.id === projectId)
      if (!project) return
      const text = fmProjectMarkdown(project)
      const safeTitle = (project.title || T('misc.untitled')).replace(/[\\/:*?"<>|]/g, '_')
      fmDownload(`${safeTitle}.md`, text)
      store.toast({ text: T('toast.exported'), kind: 'success' })
    },

    exportBackup() {
      const text = JSON.stringify(store.state, null, 2)
      fmDownload(`finance-media-desk-backup-${fmTodayKey()}.json`, text, 'application/json;charset=utf-8')
    },

    copyPath(path) {
      fmCopyText(path).then(() => store.toast({ text: T('toast.copied'), kind: 'info' }))
    },

    async pickFolder() {
      const context = store.ctxRef
      const service =
        store.uiService ||
        (context && typeof context.get === 'function' ? context.get('uiWorkspace') : null)
      if (service && typeof service.pickDirectory === 'function') {
        try {
          const path = await service.pickDirectory()
          return path || ''
        } catch {
          return ''
        }
      }
      return ''
    },
  }

  return store
}

/** 单期导出 Markdown（四列脚本 + 素材索引 + 文案段落）。 */
function fmProjectMarkdown(project) {
  const lines = []
  const stageName = (id) => T('stage.' + id)
  const stat = fmProjectStats(project)
  lines.push(`# ${project.title || T('misc.untitled')}`)
  const meta = []
  if (project.date) meta.push(project.date)
  if (project.episodeNo) meta.push(T('detail.episode', { n: project.episodeNo }))
  if (project.platforms && project.platforms.length) meta.push(project.platforms.join(' / '))
  meta.push(T('detail.publishStatus.' + project.publishStatus))
  meta.push(fmInt(stat.words) + ' ' + T('misc.total'))
  lines.push('')
  lines.push(`> ${meta.join(' · ')}`)
  lines.push('')

  const topic = project.stages.topic
  lines.push(`## ${stageName('topic')}`)
  appendField(lines, T('topic.event'), topic.event)
  appendField(lines, T('topic.question'), topic.question)
  appendField(lines, T('topic.audience'), topic.audience)
  appendField(lines, T('topic.hook'), topic.hook)
  appendField(lines, T('topic.conclusion'), topic.conclusion)
  appendField(lines, T('topic.riskNotes'), topic.riskNotes)
  if (topic.titleIdeas && topic.titleIdeas.length) {
    lines.push(`- **${T('topic.titleIdeas')}**：${topic.titleIdeas.join(' ／ ')}`)
  }
  lines.push('')

  const outline = project.stages.outline || { sections: [], refs: [] }
  const outlineSections = (outline.sections || []).filter((section) => section && section.status !== 'cut')
  if (outline.thesis || outline.hook || outlineSections.length || (outline.refs || []).length) {
    lines.push(`## ${stageName('outline')}`)
    appendField(lines, T('outline.thesis'), outline.thesis)
    appendField(lines, T('outline.hook'), outline.hook)
    if (outlineSections.length) {
      lines.push(`### ${T('outline.sectionsTitle')}`)
      for (const section of outlineSections) {
        const target = section.targetChars ? `（约 ${section.targetChars} 字）` : ''
        lines.push(
          `- [${T('outline.status.' + (section.status || 'open'))}] ${section.title || T('script.untitledSection')}${target}${section.brief ? `——${section.brief}` : ''}`,
        )
      }
      lines.push('')
    }
    if ((outline.refs || []).length) {
      lines.push(`### ${T('outline.refsTitle')}`)
      outline.refs.forEach((ref, index) => {
        const code = 'R' + String(index + 1).padStart(2, '0')
        lines.push(`- [${code}] ${ref.title || ref.url || T('outline.refUntitled')}${ref.url ? `｜${ref.url}` : ''}`)
      })
      lines.push('')
    }
  }

  const scriptStage = project.stages.script
  if (outlineSections.length) {
    lines.push(`## ${stageName('script')}`)
    if (outline.thesis) {
      lines.push(`> ${T('script.thesis')}：${outline.thesis}`)
      lines.push('')
    }
    outlineSections.forEach((section, index) => {
      lines.push(`### ${index + 1}. ${section.title || T('script.untitledSection')}`)
      if (section.brief) {
        lines.push(`> ${section.brief}`)
        lines.push('')
      }
      const draft = (scriptStage.drafts || []).find((row) => row.outlineId === section.id)
      if (draft && draft.text && draft.text.trim()) {
        lines.push(draft.text.trim())
        lines.push('')
      }
    })
  }
  const parts = scriptStage.parts
  if (parts.length && !outlineSections.length) {
    lines.push(`## ${stageName('script')}`)
    for (const part of parts) {
      lines.push(`### ${part.part || T('script.part')}`)
      for (const paragraph of part.paragraphs) {
        lines.push(paragraph.text || '')
        lines.push('')
      }
    }
  }
  if (scriptStage.notes) {
    lines.push(`**${T('script.notes')}**：${scriptStage.notes}`)
    lines.push('')
  }

  const boardShots = project.stages.board.shots || []
  if (boardShots.length) {
    lines.push(`## ${stageName('board')}`)
    lines.push(`| ${T('board.no')} | ${T('board.timeIn')} | ${T('board.timeOut')} | ${T('board.desc')} | ${T('board.narration')} | ${T('board.assets')} |`)
    lines.push('|---|---|---|---|---|---|')
    for (const shot of boardShots) {
      const screen = [shot.kind, shot.route, shot.onScreenText].filter(Boolean).join(' · ')
      lines.push(
        `| ${cell(shot.no)} | ${cell(shot.timeIn)} | ${cell(shot.timeOut)} | ${cell(screen)} | ${cell(shot.narration)} | ${cell((shot.assetCodes || []).join('、'))} |`,
      )
    }
    lines.push('')
  }

  if (project.stages.assets.length) {
    lines.push(`## ${stageName('assets')}`)
    lines.push(`| ${T('asset.code')} | ${T('asset.kind')} | ${T('asset.usage')} | ${T('asset.source')} | ${T('asset.file')} | ${T('asset.status')} |`)
    lines.push('|---|---|---|---|---|---|')
    for (const row of project.stages.assets) {
      lines.push(
        `| ${cell(row.code)} | ${cell(row.kind)} | ${cell(row.usage)} | ${cell(row.source)} | ${cell(row.file)} | ${cell(row.status)} |`,
      )
    }
    lines.push('')
  }

  if (project.stages.clips.length) {
    lines.push(`## ${stageName('clips')}`)
    lines.push(`| ${T('clip.code')} | ${T('clip.start')} | ${T('clip.end')} | ${T('clip.use')} | ${T('clip.file')} |`)
    lines.push('|---|---|---|---|---|')
    for (const row of project.stages.clips) {
      lines.push(`| ${cell(row.code)} | ${cell(row.start)} | ${cell(row.end)} | ${cell(row.use)} | ${cell(row.file)} |`)
    }
    lines.push('')
  }

  const voice = project.stages.voice
  lines.push(`## ${stageName('voice')}`)
  lines.push(`- ${T('voice.status')}：${voice.status} · ${T('misc.total')} ${voice.totalSeconds || fmVoiceSeconds(project)} 秒${voice.scriptVersion ? ' · ' + voice.scriptVersion : ''}`)
  for (const segment of voice.segments) {
    lines.push(`- ${segment.file || T('voice.file')}${segment.seconds ? `（${segment.seconds} 秒）` : ''}`)
  }
  lines.push('')

  const publish = project.stages.publish
  lines.push(`## ${stageName('publish')}`)
  lines.push(`- ${T('publish.platform')}：${publish.platform} · ${T('detail.publishStatus.' + project.publishStatus)}`)
  if (project.publishAt) lines.push(`- ${T('detail.publishAt')}：${project.publishAt.replace('T', ' ')}`)
  if (publish.url) lines.push(`- ${T('publish.url')}：${publish.url}`)
  if (project.sponsor && project.sponsor.enabled) {
    lines.push(`- ${T('detail.sponsor')}：${project.sponsor.brand || T('misc.none')}`)
  }
  const metrics = publish.metrics || {}
  const metricText = FM_METRIC_KEYS.map((key) => `${T('metric.' + key)} ${fmInt(metrics[key])}`).join(' · ')
  lines.push(`- ${T('publish.metrics')}：${metricText}`)
  if (publish.note) lines.push(`- ${T('publish.note')}：${publish.note}`)
  lines.push('')
  lines.push(`> ${T('misc.exportTable')} · ${fmNowIso()}`)
  return lines.join('\n')
}

function appendField(lines, label, value) {
  if (!value) return
  lines.push(`- **${label}**：${value}`)
}

function cell(value) {
  return String(value === undefined || value === null ? '' : value)
    .replace(/\|/g, '\\|')
    .replace(/\n/g, '<br>')
}

/* ===== 30-ui.js ===== */
/* 基础控件与图标（无第三方依赖，只 require('react')）。 */

const FM_ICONS = {
  projects: [
    ['rect', { x: 4, y: 4, width: 7, height: 7, rx: 1.5 }],
    ['rect', { x: 13, y: 4, width: 7, height: 7, rx: 1.5 }],
    ['rect', { x: 4, y: 13, width: 7, height: 7, rx: 1.5 }],
    ['rect', { x: 13, y: 13, width: 7, height: 7, rx: 1.5 }],
  ],
  boardView: [
    ['rect', { x: 4, y: 5, width: 4.6, height: 14, rx: 1.3 }],
    ['rect', { x: 9.8, y: 5, width: 4.6, height: 14, rx: 1.3 }],
    ['rect', { x: 15.6, y: 5, width: 4.6, height: 14, rx: 1.3 }],
  ],
  calendar: [
    ['rect', { x: 4, y: 5.5, width: 16, height: 14, rx: 2 }],
    ['line', { x1: 4, y1: 10, x2: 20, y2: 10 }],
    ['line', { x1: 8.5, y1: 3.5, x2: 8.5, y2: 7 }],
    ['line', { x1: 15.5, y1: 3.5, x2: 15.5, y2: 7 }],
  ],
  topic: [
    ['circle', { cx: 12, cy: 12, r: 7.5 }],
    ['circle', { cx: 12, cy: 12, r: 2.6 }],
  ],
  data: [
    ['line', { x1: 4, y1: 19, x2: 20, y2: 19 }],
    ['line', { x1: 7, y1: 19, x2: 7, y2: 13 }],
    ['line', { x1: 12, y1: 19, x2: 12, y2: 9 }],
    ['line', { x1: 17, y1: 19, x2: 17, y2: 5.5 }],
  ],
  evidence: [
    ['rect', { x: 4, y: 4.5, width: 16, height: 15, rx: 2 }],
    ['line', { x1: 8, y1: 9, x2: 16, y2: 9 }],
    ['line', { x1: 8, y1: 12.5, x2: 16, y2: 12.5 }],
    ['line', { x1: 8, y1: 16, x2: 12.5, y2: 16 }],
  ],
  report: [
    ['path', { d: 'M6 3.5h7.5L19 9v11.5H6z' }],
    ['path', { d: 'M13 3.5V9h6' }],
    ['line', { x1: 9, y1: 13, x2: 16, y2: 13 }],
    ['line', { x1: 9, y1: 16.5, x2: 14, y2: 16.5 }],
  ],
  script: [
    ['path', { d: 'M4 19.5l1-4.5L16.5 3.5l4 4L9 19z' }],
    ['line', { x1: 14.5, y1: 5.5, x2: 18.5, y2: 9.5 }],
  ],
  board: [
    ['rect', { x: 3.5, y: 5, width: 7.5, height: 6, rx: 1.4 }],
    ['rect', { x: 13, y: 5, width: 7.5, height: 6, rx: 1.4 }],
    ['rect', { x: 3.5, y: 13, width: 7.5, height: 6, rx: 1.4 }],
    ['rect', { x: 13, y: 13, width: 7.5, height: 6, rx: 1.4 }],
  ],
  assets: [
    ['rect', { x: 3.5, y: 5, width: 17, height: 14, rx: 2 }],
    ['circle', { cx: 9, cy: 10, r: 1.6 }],
    ['path', { d: 'M4.5 17l4.7-4.6 3.1 3 2.6-2.3 4.6 3.9' }],
  ],
  clips: [
    ['circle', { cx: 7, cy: 17.5, r: 2.5 }],
    ['circle', { cx: 17, cy: 17.5, r: 2.5 }],
    ['line', { x1: 8.8, y1: 15.6, x2: 19, y2: 4 }],
    ['line', { x1: 15.2, y1: 15.6, x2: 5, y2: 4 }],
  ],
  voice: [
    ['rect', { x: 9, y: 3.5, width: 6, height: 10, rx: 3 }],
    ['path', { d: 'M5.5 11.5a6.5 6.5 0 0013 0' }],
    ['line', { x1: 12, y1: 18, x2: 12, y2: 21 }],
    ['line', { x1: 9, y1: 21, x2: 15, y2: 21 }],
  ],
  publish: [
    ['path', { d: 'M21 3.5L10.5 14' }],
    ['path', { d: 'M21 3.5L14 21l-3.5-7L3.5 10.5z' }],
  ],
  outline: [
    ['path', { d: 'M4.5 5.5h6.5A2.5 2.5 0 0113.5 8v11.5h-6A3 3 0 014.5 16.5z' }],
    ['path', { d: 'M13.5 8h6v11.5h-6' }],
    ['line', { x1: 7.5, y1: 9, x2: 10.5, y2: 9 }],
    ['line', { x1: 7.5, y1: 12.5, x2: 10.5, y2: 12.5 }],
    ['line', { x1: 16, y1: 9, x2: 17.5, y2: 9 }],
    ['line', { x1: 16, y1: 12.5, x2: 17.5, y2: 12.5 }],
  ],
  research: [
    ['path', { d: 'M5 4.5h8.5A2.5 2.5 0 0116 7v12.5H7.5A2.5 2.5 0 015 17z' }],
    ['line', { x1: 8, y1: 9, x2: 13, y2: 9 }],
    ['line', { x1: 8, y1: 12.5, x2: 12, y2: 12.5 }],
    ['circle', { cx: 16.5, cy: 16.5, r: 3 }],
    ['line', { x1: 18.7, y1: 18.7, x2: 21, y2: 21 }],
  ],
  search: [
    ['circle', { cx: 11, cy: 11, r: 6.5 }],
    ['line', { x1: 16, y1: 16, x2: 20.5, y2: 20.5 }],
  ],
  plus: [
    ['line', { x1: 12, y1: 5, x2: 12, y2: 19 }],
    ['line', { x1: 5, y1: 12, x2: 19, y2: 12 }],
  ],
  import: [
    ['path', { d: 'M3.5 7.5a2 2 0 012-2h4l2 2.5h7a2 2 0 012 2v8a2 2 0 01-2 2h-13a2 2 0 01-2-2z' }],
    ['line', { x1: 12, y1: 11, x2: 12, y2: 16 }],
    ['path', { d: 'M9.6 13.6L12 16l2.4-2.4' }],
  ],
  folder: [
    ['path', { d: 'M3.5 7.5a2 2 0 012-2h4l2 2.5h7a2 2 0 012 2v8a2 2 0 01-2 2h-13a2 2 0 01-2-2z' }],
  ],
  save: [
    ['path', { d: 'M5 3.5h11l3.5 3.5v13.5H5z' }],
    ['rect', { x: 8, y: 12.5, width: 8, height: 8 }],
    ['rect', { x: 8, y: 4, width: 7, height: 4 }],
  ],
  undo: [
    ['path', { d: 'M4 10h10a5 5 0 010 10H9' }],
    ['path', { d: 'M7.5 6.5L4 10l3.5 3.5' }],
  ],
  redo: [
    ['path', { d: 'M20 10H10a5 5 0 000 10h5' }],
    ['path', { d: 'M16.5 6.5L20 10l-3.5 3.5' }],
  ],
  check: [['path', { d: 'M4.5 12.5l5 5 10-11' }]],
  close: [
    ['line', { x1: 6, y1: 6, x2: 18, y2: 18 }],
    ['line', { x1: 18, y1: 6, x2: 6, y2: 18 }],
  ],
  more: [
    ['circle', { cx: 6, cy: 12, r: 1.4 }],
    ['circle', { cx: 12, cy: 12, r: 1.4 }],
    ['circle', { cx: 18, cy: 12, r: 1.4 }],
  ],
  trash: [
    ['path', { d: 'M4.5 7h15' }],
    ['path', { d: 'M9.5 7V4.5h5V7' }],
    ['path', { d: 'M6.5 7l1 13h9l1-13' }],
    ['line', { x1: 10, y1: 11, x2: 10, y2: 16.5 }],
    ['line', { x1: 14, y1: 11, x2: 14, y2: 16.5 }],
  ],
  copy: [
    ['rect', { x: 8.5, y: 8.5, width: 11, height: 11, rx: 2 }],
    ['path', { d: 'M6 15.5H5a1.5 1.5 0 01-1.5-1.5V5A1.5 1.5 0 015 3.5h9A1.5 1.5 0 0115.5 5v1' }],
  ],
  download: [
    ['path', { d: 'M12 4v11' }],
    ['path', { d: 'M8 11.5l4 4 4-4' }],
    ['path', { d: 'M4.5 19.5h15' }],
  ],
  refresh: [
    ['path', { d: 'M19.5 12a7.5 7.5 0 01-12.8 5.3' }],
    ['path', { d: 'M4.5 12a7.5 7.5 0 0112.8-5.3' }],
    ['path', { d: 'M17.5 3.5v4h-4' }],
    ['path', { d: 'M6.5 20.5v-4h4' }],
  ],
  archive: [
    ['rect', { x: 3.5, y: 4, width: 17, height: 4.5, rx: 1.2 }],
    ['path', { d: 'M5 8.5v10A1.5 1.5 0 006.5 20h11a1.5 1.5 0 001.5-1.5v-10' }],
    ['line', { x1: 10, y1: 13, x2: 14, y2: 13 }],
  ],
  link: [
    ['path', { d: 'M10 14a4 4 0 005.7 0l2.8-2.8a4 4 0 00-5.7-5.7L11.4 7' }],
    ['path', { d: 'M14 10a4 4 0 00-5.7 0L5.5 12.8a4 4 0 005.7 5.7L12.6 17' }],
  ],
  star: [
    ['path', { d: 'M12 4l2.5 5.2 5.5.8-4 3.9.9 5.6L12 16.8 7.1 19.5l.9-5.6-4-3.9 5.5-.8z' }],
  ],
  chevronLeft: [['path', { d: 'M14.5 5.5L8 12l6.5 6.5' }]],
  chevronRight: [['path', { d: 'M9.5 5.5L16 12l-6.5 6.5' }]],
  chevronDown: [['path', { d: 'M5.5 9.5L12 16l6.5-6.5' }]],
  external: [
    ['path', { d: 'M13.5 4.5H19.5V10.5' }],
    ['path', { d: 'M19.5 4.5L11 13' }],
    ['path', { d: 'M18 14.5v4a1.5 1.5 0 01-1.5 1.5h-11A1.5 1.5 0 014 18.5v-11A1.5 1.5 0 015.5 6h4' }],
  ],
  play: [['path', { d: 'M8 5.5l11 6.5-11 6.5z' }]],
  clock: [
    ['circle', { cx: 12, cy: 12, r: 8 }],
    ['path', { d: 'M12 7.5V12l3 2' }],
  ],
  info: [
    ['circle', { cx: 12, cy: 12, r: 8.5 }],
    ['line', { x1: 12, y1: 11, x2: 12, y2: 16.5 }],
    ['circle', { cx: 12, cy: 7.8, r: 0.8 }],
  ],
  edit: [
    ['path', { d: 'M4 20l4.5-1 10-10-3.5-3.5-10 10z' }],
    ['path', { d: 'M13.5 7l3.5 3.5' }],
  ],
  audio: [
    ['rect', { x: 9, y: 3.5, width: 6, height: 11, rx: 3 }],
    ['path', { d: 'M5.5 11.5a6.5 6.5 0 0013 0' }],
    ['line', { x1: 12, y1: 18, x2: 12, y2: 21 }],
  ],
  chart: [
    ['line', { x1: 4, y1: 20, x2: 20, y2: 20 }],
    ['rect', { x: 6, y: 12, width: 3, height: 8, rx: 0.8 }],
    ['rect', { x: 11, y: 8, width: 3, height: 12, rx: 0.8 }],
    ['rect', { x: 16, y: 4, width: 3, height: 16, rx: 0.8 }],
  ],
  image: [
    ['rect', { x: 3.5, y: 5, width: 17, height: 14, rx: 2 }],
    ['circle', { cx: 8.5, cy: 9.5, r: 1.4 }],
    ['path', { d: 'M4.5 17l5-5 4 4 2.5-2.5 3.5 3.5' }],
  ],
  video: [
    ['rect', { x: 3.5, y: 5.5, width: 12, height: 13, rx: 2 }],
    ['path', { d: 'M15.5 10l5-3v10l-5-3z' }],
  ],
  map: [
    ['path', { d: 'M4 6.5l5-2 6 2 5-2v13l-5 2-6-2-5 2z' }],
    ['line', { x1: 9, y1: 4.5, x2: 9, y2: 17.5 }],
    ['line', { x1: 15, y1: 6.5, x2: 15, y2: 19.5 }],
  ],
  document: [
    ['path', { d: 'M6 3.5h8l4 4v13H6z' }],
    ['path', { d: 'M14 3.5v4h4' }],
    ['line', { x1: 9, y1: 12, x2: 15, y2: 12 }],
    ['line', { x1: 9, y1: 15.5, x2: 15, y2: 15.5 }],
  ],
  alert: [
    ['path', { d: 'M12 4l9 16H3z' }],
    ['line', { x1: 12, y1: 9, x2: 12, y2: 14 }],
    ['circle', { cx: 12, cy: 17, r: 0.8 }],
  ],
  film: [
    ['rect', { x: 3.5, y: 4.5, width: 17, height: 15, rx: 2 }],
    ['line', { x1: 8, y1: 4.5, x2: 8, y2: 19.5 }],
    ['line', { x1: 16, y1: 4.5, x2: 16, y2: 19.5 }],
    ['line', { x1: 3.5, y1: 9.5, x2: 8, y2: 9.5 }],
    ['line', { x1: 3.5, y1: 14.5, x2: 8, y2: 14.5 }],
    ['line', { x1: 16, y1: 9.5, x2: 20.5, y2: 9.5 }],
    ['line', { x1: 16, y1: 14.5, x2: 20.5, y2: 14.5 }],
  ],
}

function Icon({ name, size, className }) {
  const shapes = FM_ICONS[name] || FM_ICONS.topic
  const px = size || 16
  return h(
    'svg',
    {
      className: 'fm-icon' + (className ? ' ' + className : ''),
      width: px,
      height: px,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 1.8,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      'aria-hidden': true,
    },
    shapes.map((shape, index) => h(shape[0], { key: index, ...shape[1] })),
  )
}

function Btn({ children, variant, size, icon, onClick, disabled, title, active, type }) {
  const classes = ['fm-btn', 'fm-btn-' + (variant || 'ghost')]
  if (size === 'sm') classes.push('fm-btn-sm')
  if (active) classes.push('is-active')
  return h(
    'button',
    {
      type: type || 'button',
      className: classes.join(' '),
      onClick,
      disabled: Boolean(disabled),
      title: title || undefined,
    },
    icon ? h(Icon, { name: icon, size: size === 'sm' ? 14 : 15 }) : null,
    children !== undefined && children !== null ? h('span', { className: 'fm-btn-label' }, children) : null,
  )
}

function IconBtn({ icon, title, onClick, disabled, active, danger, size }) {
  const classes = ['fm-icon-btn']
  if (active) classes.push('is-active')
  if (danger) classes.push('is-danger')
  return h(
    'button',
    {
      type: 'button',
      className: classes.join(' '),
      onClick,
      disabled: Boolean(disabled),
      title,
      'aria-label': title,
    },
    h(Icon, { name: icon, size: size || 16 }),
  )
}

function Field({ label, hint, children, wide }) {
  return h(
    'label',
    { className: 'fm-field' + (wide ? ' fm-field-wide' : '') },
    label ? h('span', { className: 'fm-field-label' }, label) : null,
    children,
    hint ? h('span', { className: 'fm-field-hint' }, hint) : null,
  )
}

function Input({ value, onChange, placeholder, type, className, onFocus, onBlur, disabled, autoFocus }) {
  return h('input', {
    className: 'fm-input' + (className ? ' ' + className : ''),
    type: type || 'text',
    value: value === undefined || value === null ? '' : value,
    placeholder,
    onChange: (event) => onChange && onChange(event.target.value),
    onFocus,
    onBlur,
    disabled: Boolean(disabled),
    autoFocus: Boolean(autoFocus),
  })
}

function TextArea({ value, onChange, placeholder, rows, className, onFocus, onBlur }) {
  return h('textarea', {
    className: 'fm-input fm-textarea' + (className ? ' ' + className : ''),
    value: value === undefined || value === null ? '' : value,
    placeholder,
    rows: rows || 3,
    onChange: (event) => onChange && onChange(event.target.value),
    onFocus,
    onBlur,
  })
}

function Select({ value, onChange, options, className, disabled }) {
  return h(
    'select',
    {
      className: 'fm-input fm-select' + (className ? ' ' + className : ''),
      value: value === undefined || value === null ? '' : value,
      onChange: (event) => onChange && onChange(event.target.value),
      disabled: Boolean(disabled),
    },
    (options || []).map((option) => h('option', { key: option.value, value: option.value }, option.label)),
  )
}

function Chip({ active, onClick, children, title }) {
  return h(
    'button',
    { type: 'button', className: 'fm-chip' + (active ? ' is-active' : ''), onClick, title },
    children,
  )
}

function ProgressDots({ done, total, activeId, stages, compact }) {
  const stageIds = stages || FM_STAGE_IDS
  return h(
    'span',
    { className: 'fm-dots' + (compact ? ' is-compact' : ''), 'aria-hidden': true },
    stageIds.map((id) => {
      const classes = ['fm-dot']
      if (done && done[id]) classes.push('is-done')
      if (activeId === id) classes.push('is-active')
      return h('i', { key: id, className: classes.join(' ') })
    }),
  )
}

function EmptyState({ title, body, actions }) {
  return h(
    'div',
    { className: 'fm-empty' },
    h('div', { className: 'fm-empty-mark' }, h(Icon, { name: 'film', size: 26 })),
    title ? h('h3', { className: 'fm-empty-title' }, title) : null,
    body ? h('p', { className: 'fm-empty-body' }, body) : null,
    actions ? h('div', { className: 'fm-empty-actions' }, actions) : null,
  )
}

function Modal({ title, onClose, children, footer, wide }) {
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose && onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return h(
    'div',
    {
      className: 'fm-overlay',
      role: 'presentation',
      onMouseDown: (event) => {
        if (event.target === event.currentTarget && onClose) onClose()
      },
    },
    h(
      'div',
      { className: 'fm-modal' + (wide ? ' is-wide' : ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
      h(
        'div',
        { className: 'fm-modal-head' },
        h('h2', { className: 'fm-modal-title' }, title),
        h(IconBtn, { icon: 'close', title: T('action.close'), onClick: onClose }),
      ),
      h('div', { className: 'fm-modal-body' }, children),
      footer ? h('div', { className: 'fm-modal-foot' }, footer) : null,
    ),
  )
}

function Toast({ toast }) {
  if (!toast) return null
  return h('div', { className: 'fm-toast fm-toast-' + (toast.kind || 'info'), role: 'status' }, toast.text)
}

function SectionHead({ title, hint, actions }) {
  return h(
    'div',
    { className: 'fm-section-head' },
    h(
      'div',
      { className: 'fm-section-titles' },
      h('h2', { className: 'fm-section-title' }, title),
      hint ? h('p', { className: 'fm-section-hint' }, hint) : null,
    ),
    actions ? h('div', { className: 'fm-section-actions' }, actions) : null,
  )
}

/* 通用可编辑表格：columns = [{ key, label, width, kind, options, placeholder }] */
function TableEditor({ columns, rows, onChange, onDelete, onAdd, addLabel, emptyText, minWidth }) {
  const template = columns.map((column) => column.width || 'minmax(90px, 1fr)').join(' ') + ' 30px'
  return h(
    'div',
    { className: 'fm-table-wrap' },
    rows && rows.length
      ? h(
          'div',
          { className: 'fm-table', style: { minWidth: minWidth || 720 } },
          h(
            'div',
            { className: 'fm-tr fm-th', style: { gridTemplateColumns: template } },
            columns.map((column) => h('span', { key: column.key }, column.label)),
            h('span', null),
          ),
          rows.map((row) =>
            h(
              'div',
              { className: 'fm-tr', key: row.id, style: { gridTemplateColumns: template } },
              columns.map((column) => {
                const cellValue = row[column.key]
                if (column.kind === 'select') {
                  return h(Select, {
                    key: column.key,
                    value: cellValue,
                    options: column.options || [],
                    onChange: (value) => onChange(row.id, column.key, value),
                  })
                }
                if (column.kind === 'textarea') {
                  return h(TextArea, {
                    key: column.key,
                    value: cellValue,
                    rows: 2,
                    placeholder: column.placeholder,
                    onChange: (value) => onChange(row.id, column.key, value),
                  })
                }
                return h(Input, {
                  key: column.key,
                  value: cellValue,
                  type: column.kind === 'number' ? 'number' : 'text',
                  placeholder: column.placeholder,
                  onChange: (value) => onChange(row.id, column.key, value),
                })
              }),
              h(IconBtn, {
                icon: 'trash',
                title: T('action.delete'),
                danger: true,
                size: 14,
                onClick: () => onDelete(row.id),
              }),
            ),
          ),
        )
      : h('div', { className: 'fm-table-empty' }, emptyText || T('misc.none')),
    onAdd
      ? h(
          'div',
          { className: 'fm-table-foot' },
          h(Btn, { icon: 'plus', size: 'sm', onClick: onAdd }, addLabel || T('action.add')),
        )
      : null,
  )
}

function optionList(pairs) {
  return pairs.map((pair) => ({ value: pair.value, label: T(pair.key) }))
}

/* ===== 40-list.js ===== */
/* 期列表、筛选、扫描导入、新建期弹窗。 */

const FM_FILTERS = [
  { id: 'all', key: 'list.filter.all' },
  { id: 'progress', key: 'list.filter.progress' },
  { id: 'scheduled', key: 'list.filter.scheduled' },
  { id: 'published', key: 'list.filter.published' },
  { id: 'sponsored', key: 'list.filter.sponsored' },
]

function fmFilterProject(project, filter) {
  const progress = fmProjectProgress(project)
  const allDone = progress.done >= progress.total
  if (filter === 'progress') return !allDone && project.publishStatus !== 'published'
  if (filter === 'scheduled') return project.publishStatus === 'scheduled'
  if (filter === 'published') return project.publishStatus === 'published'
  if (filter === 'sponsored') return Boolean(project.sponsor && project.sponsor.enabled)
  return true
}

function fmMatchSearch(project, query) {
  if (!query) return true
  const text = query.trim().toLowerCase()
  if (!text) return true
  const stageName = T('stage.' + project.stage)
  const haystack = [
    project.title,
    project.folder,
    project.date,
    project.stages.topic.question,
    project.stages.topic.event,
    stageName,
    project.episodeNo ? String(project.episodeNo) : '',
    (project.platforms || []).join(' '),
  ]
    .join(' ')
    .toLowerCase()
  return haystack.includes(text)
}

function ProjectList({ store }) {
  const projects = (store.state && store.state.projects) || []
  const visible = projects
    .filter((project) => fmFilterProject(project, store.filter) && fmMatchSearch(project, store.search))
    .slice()
    .sort((a, b) => {
      const da = a.date || ''
      const db = b.date || ''
      if (da && db && da !== db) return da < db ? 1 : -1
      if (da && !db) return -1
      if (!da && db) return 1
      return (b.episodeNo || 0) - (a.episodeNo || 0)
    })

  return h(
    'div',
    { className: 'fm-list' },
    h(
      'div',
      { className: 'fm-list-head' },
      h(
        'div',
        { className: 'fm-search' },
        h(Icon, { name: 'search', size: 15 }),
        h('input', {
          className: 'fm-search-input',
          value: store.search,
          placeholder: T('list.search'),
          onChange: (event) => store.setSearch(event.target.value),
          'aria-label': T('list.search'),
        }),
        store.search
          ? h(IconBtn, { icon: 'close', size: 13, title: T('action.close'), onClick: () => store.setSearch('') })
          : null,
      ),
      h(
        'div',
        { className: 'fm-filters' },
        FM_FILTERS.map((filter) =>
          h(
            Chip,
            {
              key: filter.id,
              active: store.filter === filter.id,
              onClick: () => store.setFilter(filter.id),
            },
            T(filter.key),
          ),
        ),
        h('span', { className: 'fm-list-count' }, T('list.count', { n: visible.length })),
      ),
    ),
    h(
      'div',
      { className: 'fm-list-body' },
      projects.length === 0
        ? h(EmptyState, {
            title: T('list.empty.title'),
            body: T('list.empty.body'),
            actions: h(
              'div',
              { className: 'fm-empty-btns' },
              h(Btn, { variant: 'primary', icon: 'import', onClick: () => store.openDialog({ type: 'import' }) }, T('list.empty.import')),
              h(Btn, { icon: 'plus', onClick: () => store.openDialog({ type: 'new' }) }, T('list.empty.new')),
            ),
          })
        : visible.length === 0
          ? h('div', { className: 'fm-list-none' }, T('list.noMatch'))
          : visible.map((project) => h(ProjectRow, { key: project.id, project, store })),
    ),
  )
}

function ProjectRow({ project, store }) {
  const progress = fmProjectProgress(project)
  const active = store.selectedId === project.id
  const classes = ['fm-row']
  if (active) classes.push('is-active')
  if (project.publishStatus === 'published') classes.push('is-published')
  const remove = (event) => {
    if (event && event.stopPropagation) event.stopPropagation()
    fmConfirm(store, T('detail.deleteConfirm', { title: project.title || T('misc.untitled') }), () =>
      store.deleteProject(project.id),
    )
  }
  return h(
    'div',
    {
      role: 'button',
      tabIndex: 0,
      className: classes.join(' '),
      onClick: () => store.select(project.id),
      onKeyDown: (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          store.select(project.id)
        }
      },
      title: project.title || T('misc.untitled'),
    },
    h(
      'span',
      { className: 'fm-row-top' },
      h(
        'span',
        { className: 'fm-row-title' },
        project.title || T('misc.untitled'),
        project.sponsor && project.sponsor.enabled ? h('em', { className: 'fm-tag fm-tag-warn' }, T('list.sponsor')) : null,
      ),
      project.date ? h('span', { className: 'fm-row-date' }, fmFormatDay(project.date)) : null,
    ),
    h(
      'span',
      { className: 'fm-row-bottom' },
      h(
        'span',
        { className: 'fm-row-stage' },
        project.episodeNo ? `#${project.episodeNo} · ` : '',
        T('stage.' + project.stage),
      ),
      h(ProgressDots, { done: project.done, total: progress.total, activeId: project.stage }),
    ),
    h(
      'span',
      { className: 'fm-row-actions' },
      h(IconBtn, {
        icon: 'trash',
        size: 13,
        danger: true,
        title: T('list.delete'),
        onClick: remove,
      }),
    ),
  )
}

/* ---------------- 新建一期 ---------------- */

function NewProjectDialog({ store }) {
  const [title, setTitle] = useState('')
  const [date, setDate] = useState(fmTodayKey())
  const [folder, setFolder] = useState('')
  const [platforms, setPlatforms] = useState(['B站'])
  const [picking, setPicking] = useState(false)

  const togglePlatform = (platform) => {
    setPlatforms((current) =>
      current.includes(platform) ? current.filter((p) => p !== platform) : current.concat(platform),
    )
  }

  const pick = async () => {
    setPicking(true)
    const path = await store.pickFolder()
    setPicking(false)
    if (path) setFolder(path)
    else store.toast({ text: T('toast.unsupported'), kind: 'warn' })
  }

  const create = () => {
    if (!title.trim()) {
      store.toast({ text: T('new.invalid'), kind: 'warn' })
      return
    }
    const project = fmNewProject({ title: title.trim(), date, folder: folder.trim(), platforms })
    store.addProject(project)
    store.closeDialog()
    store.toast({ text: T('action.new') + '：' + project.title, kind: 'success' })
  }

  return h(
    Modal,
    {
      title: T('new.title'),
      onClose: () => store.closeDialog(),
      footer: h(
        'div',
        { className: 'fm-modal-actions' },
        h(Btn, { onClick: () => store.closeDialog() }, T('action.cancel')),
        h(Btn, { variant: 'primary', onClick: create }, T('new.create')),
      ),
    },
    h(
      'div',
      { className: 'fm-form' },
      h(Field, { label: T('new.titleField') }, h(Input, { value: title, onChange: setTitle, placeholder: T('new.titlePh'), autoFocus: true })),
      h(Field, { label: T('new.date') }, h(Input, { type: 'date', value: date, onChange: setDate })),
      h(
        Field,
        { label: T('new.platforms') },
        h(
          'div',
          { className: 'fm-chips' },
          FM_PLATFORMS.map((platform) =>
            h(Chip, { key: platform, active: platforms.includes(platform), onClick: () => togglePlatform(platform) }, platform),
          ),
        ),
      ),
      h(
        Field,
        { label: T('new.folder'), hint: T('detail.scanHint') },
        h(
          'div',
          { className: 'fm-inline' },
          h(Input, { value: folder, onChange: setFolder, placeholder: 'D:\\视频\\20261114 标题' }),
          h(Btn, { icon: 'folder', disabled: picking, onClick: pick }, picking ? '…' : T('action.pickFolder')),
        ),
      ),
    ),
  )
}

/* ---------------- 扫描导入 ---------------- */

function ImportDialog({ store }) {
  const scan = store.scan
  const roots = (store.state && store.state.meta.roots) || []
  const [root, setRoot] = useState(scan.root || roots[0] || '')
  const importedFolders = new Set(((store.state && store.state.projects) || []).map((p) => (p.folder || '').toLowerCase()))
  const available = (scan.episodes || []).filter((ep) => !importedFolders.has(String(ep.path || '').toLowerCase()))
  const selectedCount = Object.keys(scan.selected || {}).filter((path) => scan.selected[path]).length

  const startScan = () => {
    const target = root.trim()
    if (!target) return
    if (!roots.includes(target)) {
      store.update('roots', (draft) => {
        if (!draft.meta.roots.includes(target)) draft.meta.roots.push(target)
      })
    }
    store.scanRoot(target)
  }

  const confirm = () => {
    const count = store.importSelected()
    if (count) store.toast({ text: T('toast.imported', { n: count }), kind: 'success' })
    store.closeDialog()
  }

  return h(
    Modal,
    {
      title: T('import.title'),
      wide: true,
      onClose: () => store.closeDialog(),
      footer: h(
        'div',
        { className: 'fm-modal-actions' },
        h('span', { className: 'fm-modal-note' }, T('import.selected', { n: selectedCount })),
        h(Btn, { onClick: () => store.closeDialog() }, T('action.cancel')),
        h(Btn, { variant: 'primary', icon: 'import', disabled: scan.loading || selectedCount === 0, onClick: confirm }, T('import.confirm')),
      ),
    },
    h(
      'div',
      { className: 'fm-import' },
      h(
        'div',
        { className: 'fm-import-bar' },
        h(
          'div',
          { className: 'fm-inline fm-inline-grow' },
          h(Input, { value: root, onChange: setRoot, placeholder: 'D:\\视频', autoFocus: true }),
          h(Btn, { variant: 'primary', icon: 'refresh', disabled: scan.loading, onClick: startScan }, scan.loading ? T('import.scanning') : T('import.scan')),
        ),
      ),
      h('p', { className: 'fm-hint' }, T('import.hint')),
      scan.error ? h('div', { className: 'fm-alert' }, T('import.error', { msg: scan.error })) : null,
      scan.truncated ? h('p', { className: 'fm-hint' }, T('import.truncated')) : null,
      scan.errors && scan.errors.length
        ? h('p', { className: 'fm-hint' }, T('import.errors', { n: scan.errors.length }))
        : null,
      scan.episodes && scan.episodes.length
        ? h(
            'div',
            { className: 'fm-import-tools' },
            h(Btn, { size: 'sm', onClick: () => store.selectScanEpisodes('recent') }, T('import.selectRecent')),
            h(Btn, { size: 'sm', onClick: () => store.selectScanEpisodes('all') }, T('import.selectAll')),
            h(Btn, { size: 'sm', onClick: () => store.selectScanEpisodes('none') }, T('import.selectNone')),
            h('span', { className: 'fm-hint' }, T('import.episodes') + ' ' + scan.episodes.length),
          )
        : null,
      h(
        'div',
        { className: 'fm-import-list' },
        scan.loading
          ? h('div', { className: 'fm-import-loading' }, T('import.scanning'))
          : scan.episodes && scan.episodes.length === 0 && scan.root
            ? h('div', { className: 'fm-import-loading' }, T('import.empty'))
            : scan.episodes.map((episode) => {
                const imported = importedFolders.has(String(episode.path || '').toLowerCase())
                const checked = Boolean(scan.selected && scan.selected[episode.path])
                const counts = episode.counts || {}
                return h(
                  'label',
                  {
                    key: episode.path,
                    className: 'fm-import-row' + (imported ? ' is-imported' : '') + (checked ? ' is-checked' : ''),
                  },
                  h('input', {
                    type: 'checkbox',
                    checked: checked,
                    disabled: imported,
                    onChange: () => store.toggleScanEpisode(episode.path),
                  }),
                  h(
                    'span',
                    { className: 'fm-import-main' },
                    h(
                      'span',
                      { className: 'fm-import-title' },
                      episode.title || episode.name,
                      episode.date ? h('em', { className: 'fm-import-date' }, fmFormatFullDay(episode.date)) : null,
                    ),
                    h(
                      'span',
                      { className: 'fm-import-meta' },
                      T('import.files', {
                        i: counts['图片素材'] || 0,
                        v: counts['视频素材'] || 0,
                        a: counts['音频素材'] || 0,
                        d: counts['文案素材'] || 0,
                      }),
                    ),
                    h(
                      'span',
                      { className: 'fm-import-tags' },
                      episode.hasXlsx ? h('em', { className: 'fm-tag' }, T('import.hasXlsx')) : null,
                      episode.hasMd ? h('em', { className: 'fm-tag' }, T('import.hasMd')) : null,
                      imported ? h('em', { className: 'fm-tag fm-tag-soft' }, T('import.exists')) : null,
                    ),
                  ),
                )
              }),
      ),
    ),
  )
}

/* ===== 45-md.js ===== */
/* 极简 Markdown 渲染：AI 小助手回复、历史消息与旧研究稿共用。
 * 只支持标题 / 列表 / 表格 / 引用 / 加粗 / 行内代码 / 引用编号（Rxx、Wxx、Mxx、Fxx）。 */

function fmMdInline(text) {
  const value = String(text || '')
  const parts = []
  const regex = /(\*\*[^*]+\*\*|`[^`]+`|\[[MFWR]\d{1,3}\])/g
  let last = 0
  let match = regex.exec(value)
  while (match) {
    if (match.index > last) parts.push(value.slice(last, match.index))
    const token = match[0]
    if (token.startsWith('**')) parts.push(h('strong', { key: 'b' + parts.length }, token.slice(2, -2)))
    else if (token.startsWith('`')) parts.push(h('code', { key: 'c' + parts.length, className: 'fm-md-code' }, token.slice(1, -1)))
    else parts.push(h('span', { key: 'm' + parts.length, className: 'fm-md-cite' }, token))
    last = match.index + token.length
    match = regex.exec(value)
  }
  if (last < value.length) parts.push(value.slice(last))
  return parts
}

function fmMdRender(text) {
  const lines = String(text || '').split(/\r?\n/)
  const nodes = []
  let list = []
  let table = null
  const flushList = () => {
    if (!list.length) return
    nodes.push(
      h(
        'ul',
        { key: 'ul' + nodes.length, className: 'fm-md-list' },
        list.map((item, index) => h('li', { key: index }, fmMdInline(item))),
      ),
    )
    list = []
  }
  const flushTable = () => {
    if (!table || !table.rows.length) {
      table = null
      return
    }
    const head = table.rows[0] || []
    const body = table.rows.slice(1)
    nodes.push(
      h(
        'div',
        { key: 'tb' + nodes.length, className: 'fm-md-table-wrap' },
        h(
          'table',
          { className: 'fm-md-table' },
          h('thead', null, h('tr', null, head.map((cell, index) => h('th', { key: index }, fmMdInline(cell))))),
          h(
            'tbody',
            null,
            body.map((row, rowIndex) =>
              h('tr', { key: rowIndex }, row.map((cell, cellIndex) => h('td', { key: cellIndex }, fmMdInline(cell)))),
            ),
          ),
        ),
      ),
    )
    table = null
  }
  for (const raw of lines) {
    const line = raw.trimEnd()
    const trimmed = line.trim()
    if (!trimmed) {
      flushList()
      flushTable()
      continue
    }
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      if (/^\|[\s:|-]+\|$/.test(trimmed)) continue
      if (!table) table = { rows: [] }
      table.rows.push(
        trimmed
          .slice(1, -1)
          .split('|')
          .map((cell) => cell.trim()),
      )
      continue
    }
    flushTable()
    const heading = /^(#{1,4})\s+(.*)$/.exec(trimmed)
    if (heading) {
      flushList()
      nodes.push(
        h(
          'div',
          { key: 'h' + nodes.length, className: 'fm-md-h fm-md-h' + heading[1].length },
          fmMdInline(heading[2]),
        ),
      )
      continue
    }
    if (/^[-*]\s+/.test(trimmed)) {
      list.push(trimmed.replace(/^[-*]\s+/, ''))
      continue
    }
    const ordered = /^(\d+)[.、]\s*(.*)$/.exec(trimmed)
    if (ordered) {
      list.push(ordered[2])
      continue
    }
    if (trimmed.startsWith('>')) {
      flushList()
      nodes.push(h('div', { key: 'q' + nodes.length, className: 'fm-md-quote' }, fmMdInline(trimmed.slice(1).trim())))
      continue
    }
    if (/^-{3,}$/.test(trimmed)) {
      flushList()
      nodes.push(h('hr', { key: 'hr' + nodes.length, className: 'fm-md-hr' }))
      continue
    }
    flushList()
    nodes.push(h('p', { key: 'p' + nodes.length, className: 'fm-md-p' }, fmMdInline(trimmed)))
  }
  flushList()
  flushTable()
  return nodes
}

/* ===== 50-stages.js ===== */
/* 十个阶段的编辑器。全部通过 store.updateProject 写回状态。 */

function fmProjectPatcher(store, projectId) {
  return (label, fn) => store.updateProject(projectId, label, fn)
}

/* ---------------- 选题 ---------------- */

function TopicEditor({ project, store }) {
  const patch = fmProjectPatcher(store, project.id)
  const topic = project.stages.topic
  const field = (key) =>
    h(TextArea, {
      value: topic[key],
      rows: key === 'riskNotes' ? 3 : 2,
      placeholder: T('topic.' + key + '.ph'),
      onChange: (value) => patch('typing', (draft) => (draft.stages.topic[key] = value)),
    })
  return h(
    'div',
    { className: 'fm-stage' },
    h(TopicAiPanel, { project, store }),
    h(
      'div',
      { className: 'fm-form-grid' },
      h(Field, { label: T('topic.event') }, field('event')),
      h(Field, { label: T('topic.question') }, field('question')),
      h(Field, { label: T('topic.audience') }, field('audience')),
      h(Field, { label: T('topic.hook') }, field('hook')),
      h(Field, { label: T('topic.angle') }, field('angle')),
      h(Field, { label: T('topic.conclusion') }, field('conclusion')),
      h(Field, { label: T('topic.riskNotes'), wide: true }, field('riskNotes')),
    ),
    h(
      'div',
      { className: 'fm-block fm-research-cta' },
      h(SectionHead, {
        title: T('outline.nextTitle'),
        hint: T('outline.nextHint'),
        actions: h(
          Btn,
          {
            size: 'sm',
            variant: 'primary',
            icon: 'script',
            onClick: () => patch(T('stage.outline'), (draft) => (draft.stage = 'outline')),
          },
          T('outline.open'),
        ),
      }),
      h('p', { className: 'fm-hint' }, T('outline.nextBody')),
    ),
    h(
      'div',
      { className: 'fm-block' },
      h(SectionHead, {
        title: T('topic.titleIdeas'),
        actions: h(
          Btn,
          {
            size: 'sm',
            icon: 'plus',
            onClick: () =>
              patch(T('topic.addIdea'), (draft) => {
                draft.stages.topic.titleIdeas.push('')
              }),
          },
          T('topic.addIdea'),
        ),
      }),
      topic.titleIdeas.length
        ? h(
            'div',
            { className: 'fm-idea-list' },
            topic.titleIdeas.map((idea, index) =>
              h(
                'div',
                { className: 'fm-idea-row', key: index },
                h(Input, {
                  value: idea,
                  placeholder: T('topic.titleIdea.ph'),
                  onChange: (value) =>
                    patch('typing', (draft) => {
                      draft.stages.topic.titleIdeas[index] = value
                    }),
                }),
                h(IconBtn, {
                  icon: 'trash',
                  size: 14,
                  danger: true,
                  title: T('topic.deleteIdea'),
                  onClick: () =>
                    patch(T('topic.deleteIdea'), (draft) => {
                      draft.stages.topic.titleIdeas.splice(index, 1)
                    }),
                }),
              ),
            ),
          )
        : h('p', { className: 'fm-hint' }, T('topic.emptyIdeas')),
    ),
  )
}

/* ---------------- 选题助手（AI） ---------------- */

const FM_AI_QUICK_FEEDBACK = ['ai.chip.angle', 'ai.chip.title', 'ai.chip.evidence', 'ai.chip.plain', 'ai.chip.one']

function fmModelOptionExists(models, key) {
  const parts = String(key || '').split('::')
  if (parts.length !== 2) return false
  return Boolean(
    models &&
      (models.providers || []).some(
        (provider) => provider.id === parts[0] && (provider.models || []).some((model) => model.id === parts[1]),
      ),
  )
}

/** 工作台模型选择：只影响插件 AI 调用，不改 DSH 聊天默认模型。 */
function AiModelPicker({ store }) {
  const scratch = store.ai
  const models = scratch.models
  const metaAi = (store.state && store.state.meta && store.state.meta.ai) || { provider: '', model: '' }
  const chosenKey = metaAi.provider && metaAi.model ? `${metaAi.provider}::${metaAi.model}` : ''

  useEffect(() => {
    if (!models.loaded && !models.loading) store.refreshAiModels()
  }, [models.loaded, models.loading])

  const defaultLabel = models.defaultSelection
    ? T('ai.modelFollowWith', { model: models.defaultSelection.model })
    : T('ai.modelFollow')
  const modelCount = (models.providers || []).reduce((total, provider) => total + (provider.models || []).length, 0)
  const emptyCatalog = models.loaded && !models.error && modelCount === 0

  const options = [h('option', { key: '__default', value: '' }, defaultLabel)]
  for (const provider of models.providers || []) {
    const rows = (provider.models || []).map((model) =>
      h('option', { key: model.id, value: `${provider.id}::${model.id}` }, model.name || model.id),
    )
    if (!rows.length) continue
    options.push(h('optgroup', { key: provider.id, label: provider.name || provider.id }, rows))
  }
  if (chosenKey && !fmModelOptionExists(models, chosenKey)) {
    options.push(h('option', { key: '__chosen', value: chosenKey }, metaAi.model))
  }

  return h(
    'span',
    { className: 'fm-ai-modelbar', title: T('ai.modelHint') },
    h(
      'select',
      {
        className: 'fm-input fm-select fm-ai-model-select',
        value: chosenKey,
        // 只在这台宿主没有 AI 接口时禁用；模型列表加载中/失败都允许先按默认模型用
        disabled: scratch.status.unavailable,
        onChange: (event) => {
          const value = event.target.value
          if (!value) {
            store.setAiModel('', '')
            return
          }
          const parts = value.split('::')
          store.setAiModel(parts[0], parts[1])
        },
        'aria-label': T('ai.model'),
      },
      options,
    ),
    h(IconBtn, {
      icon: 'refresh',
      size: 14,
      title: T('ai.modelRefresh'),
      disabled: models.loading,
      onClick: () => store.refreshAiModels(),
    }),
    models.loading ? h('span', { className: 'fm-hint' }, T('ai.modelLoading')) : null,
    emptyCatalog ? h('span', { className: 'fm-hint' }, T('ai.modelEmpty')) : null,
  )
}

function TopicAiPanel({ project, store }) {
  const ai = (project.stages.topic && project.stages.topic.ai) || {
    at: '',
    model: '',
    promptVersion: '',
    sources: [],
    suggestions: [],
    rounds: [],
  }
  const scratch = store.ai
  const status = scratch.status
  const rounds = Array.isArray(ai.rounds) ? ai.rounds : []
  let viewed = null
  if (rounds.length) {
    viewed = rounds.find((round) => round.id === scratch.viewRoundId) || rounds[rounds.length - 1]
  }
  const suggestions = viewed ? viewed.suggestions || [] : Array.isArray(ai.suggestions) ? ai.suggestions : []
  const sources = scratch.sources && scratch.sources.length ? scratch.sources : (viewed ? viewed.sources : ai.sources) || []
  const lastRun = viewed || ai

  useEffect(() => {
    if (!status.checked) store.refreshAiStatus()
  }, [status.checked])

  const disabled = scratch.loading || !status.checked || status.unavailable || !status.llm

  const appendFeedback = (text) => {
    const current = String(scratch.feedback || '').trim()
    store.setAiInput('feedback', current ? `${current}；${text}` : text)
  }

  return h(
    'div',
    { className: 'fm-ai' },
    h(
      'div',
      { className: 'fm-ai-head' },
      h('div', { className: 'fm-ai-title' }, h(Icon, { name: 'topic', size: 15 }), h('strong', null, T('ai.title'))),
      h(AiModelPicker, { store }),
      lastRun.promptVersion
        ? h('span', { className: 'fm-ai-model' }, T('ai.promptVersion', { v: lastRun.promptVersion }))
        : null,
      lastRun.at
        ? h('span', { className: 'fm-hint fm-ai-last' }, T('ai.lastRun', { time: fmFormatDateTime(lastRun.at), model: lastRun.model || '' }))
        : null,
    ),
    h('p', { className: 'fm-hint' }, T('ai.intro')),
    scratch.models.error
      ? h('p', { className: 'fm-hint' }, T('ai.modelError', { msg: scratch.models.error }))
      : null,
    status.unavailable
      ? h('div', { className: 'fm-alert' }, T('ai.unavailable'))
      : status.checked && !status.llm
        ? h('div', { className: 'fm-alert' }, status.error ? T('ai.error', { msg: status.error }) : T('ai.noModel'))
        : null,
    h(
      'div',
      { className: 'fm-ai-form' },
      h(
        Field,
        { label: T('ai.urls') },
        h(TextArea, {
          value: scratch.urls,
          rows: 3,
          placeholder: T('ai.urls.ph'),
          onChange: (value) => store.setAiInput('urls', value),
        }),
      ),
      h(
        Field,
        { label: T('ai.brief') },
        h(Input, {
          value: scratch.brief,
          placeholder: T('ai.brief.ph'),
          onChange: (value) => store.setAiInput('brief', value),
        }),
      ),
      h(
        Field,
        { label: T('ai.text') },
        h(TextArea, {
          value: scratch.text,
          rows: 3,
          placeholder: T('ai.text.ph'),
          onChange: (value) => store.setAiInput('text', value),
        }),
      ),
      h(
        'div',
        { className: 'fm-ai-search' },
        h(
          Chip,
          { active: scratch.webSearch, onClick: () => store.setAiWebSearch(!scratch.webSearch) },
          scratch.webSearch ? T('ai.webSearchOn') : T('ai.webSearchOff'),
        ),
        h('span', { className: 'fm-hint' }, T('ai.webSearchHint')),
        scratch.webSearch && status.checked && !status.webSearch
          ? h('span', { className: 'fm-hint' }, T('ai.webSearchUnavailable'))
          : null,
      ),
      scratch.webSearch
        ? h(
            Field,
            { label: T('ai.searchQuery') },
            h(Input, {
              value: scratch.searchQuery,
              placeholder: T('ai.searchQueryPh'),
              onChange: (value) => store.setAiInput('searchQuery', value),
            }),
          )
        : null,
    ),
    h(
      'div',
      { className: 'fm-ai-actions' },
      h(
        Btn,
        { variant: 'primary', icon: 'search', disabled, onClick: () => store.analyzeTopics(project.id, 'fresh') },
        scratch.loading ? T('ai.running') : T('ai.run'),
      ),
      scratch.loading ? h('i', { className: 'fm-spinner fm-spinner-sm' }) : null,
    ),
    scratch.error ? h('div', { className: 'fm-alert' }, T('ai.error', { msg: scratch.error })) : null,
    sources.length
      ? h(
          'div',
          { className: 'fm-ai-sources' },
          h('span', { className: 'fm-kv-label' }, T('ai.sources')),
          sources.map((source, index) =>
            h(
              'div',
              { className: 'fm-ai-src', key: source.url || index },
              h('i', { className: 'fm-ai-src-dot' + (source.ok ? ' is-ok' : ' is-fail') }),
              h('span', { className: 'fm-ai-src-title', title: source.url || '' }, source.title || source.url || 'manual'),
              h(
                'span',
                { className: 'fm-ai-src-meta' },
                source.fromCache ? h('em', { className: 'fm-tag' }, T('ai.cachedSource')) : null,
                source.ok ? T('ai.sourceOk', { chars: fmInt(source.chars || 0) }) : T('ai.sourceFail', { msg: source.error || '' }),
              ),
            ),
          ),
        )
      : null,
    viewed && viewed.search && ((viewed.search.queries || []).length || viewed.search.skipped)
      ? h(
          'div',
          { className: 'fm-ai-searchinfo' },
          h(Icon, { name: 'search', size: 12 }),
          viewed.search.queries && viewed.search.queries.length
            ? h('span', null, T('ai.searchQueries', { queries: viewed.search.queries.join(' · ') }))
            : null,
          viewed.search.fetched ? h('em', { className: 'fm-tag' }, T('ai.searchFetched', { n: viewed.search.fetched })) : null,
          viewed.search.skipped ? h('em', { className: 'fm-tag' }, T('ai.searchSkipped')) : null,
        )
      : null,
    rounds.length
      ? h(
          'div',
          { className: 'fm-ai-rounds' },
          rounds.map((round, index) =>
            h(
              'button',
              {
                key: round.id,
                type: 'button',
                className: 'fm-ai-round' + (viewed && viewed.id === round.id ? ' is-active' : ''),
                title: round.feedback ? T('ai.roundTooltip', { feedback: round.feedback }) : fmFormatDateTime(round.at),
                onClick: () => store.setAiRound(round.id),
              },
              T('ai.round', { n: index + 1 }),
              round.mode === 'refine' ? h('em', { className: 'fm-ai-round-mark' }, '↻') : null,
            ),
          ),
        )
      : null,
    h(
      'div',
      { className: 'fm-ai-results' },
      h(
        'div',
        { className: 'fm-ai-results-head' },
        h('strong', null, T('ai.suggestions')),
        suggestions.length ? h('span', { className: 'fm-hint' }, String(suggestions.length)) : null,
        viewed && viewed.reused ? h('em', { className: 'fm-tag fm-tag-soft' }, T('ai.reusedTag')) : null,
        viewed && viewed.baseRoundNo
          ? h('em', { className: 'fm-tag fm-tag-soft' }, T('ai.baseRound', { n: viewed.baseRoundNo }))
          : null,
        viewed && viewed.feedback ? h('span', { className: 'fm-hint fm-ai-viewfeedback' }, T('ai.roundTooltip', { feedback: viewed.feedback })) : null,
      ),
      suggestions.length
        ? suggestions.map((suggestion, index) =>
            h(AiSuggestionCard, { key: index, index, suggestion, project, store }),
          )
        : h('p', { className: 'fm-hint' }, T('ai.empty')),
    ),
    suggestions.length
      ? h(
          'div',
          { className: 'fm-ai-refine' },
          h('span', { className: 'fm-kv-label' }, T('ai.feedback')),
          viewed ? h('span', { className: 'fm-hint' }, T('ai.refineBase', { n: rounds.indexOf(viewed) + 1 })) : null,
          h(TextArea, {
            value: scratch.feedback,
            rows: 2,
            placeholder: T('ai.feedbackPh'),
            onChange: (value) => store.setAiInput('feedback', value),
          }),
          h(
            'div',
            { className: 'fm-ai-chips' },
            FM_AI_QUICK_FEEDBACK.map((key) =>
              h(Chip, { key, onClick: () => appendFeedback(T(key)) }, T(key)),
            ),
          ),
          !String(scratch.urls || '').trim() && !String(scratch.text || '').trim()
            ? h('span', { className: 'fm-hint' }, T('ai.reuseHint'))
            : null,
          h(
            'div',
            { className: 'fm-ai-actions' },
            h(
              Btn,
              {
                variant: 'primary',
                icon: 'refresh',
                disabled: disabled || !String(scratch.feedback || '').trim(),
                onClick: () => store.analyzeTopics(project.id, 'refine'),
              },
              scratch.loading ? T('ai.refining') : T('ai.refine'),
            ),
            h(
              Btn,
              { size: 'sm', icon: 'search', disabled, onClick: () => store.analyzeTopics(project.id, 'fresh') },
              T('ai.rerun'),
            ),
          ),
        )
      : null,
  )
}

function AiSuggestionCard({ suggestion, project, store, index }) {
  const fields = [
    ['event', suggestion.event],
    ['question', suggestion.question],
    ['angle', suggestion.angle],
    ['hook', suggestion.hook],
    ['conclusion', suggestion.conclusion],
    ['evidence', suggestion.evidence],
    ['risk', suggestion.risk],
  ].filter((row) => row[1])
  const titles = Array.isArray(suggestion.titles) ? suggestion.titles : []
  return h(
    'div',
    { className: 'fm-ai-sugg' },
    h(
      'div',
      { className: 'fm-ai-sugg-head' },
      h('span', { className: 'fm-ai-sugg-no' }, String(index + 1).padStart(2, '0')),
      suggestion.priority === 'high' ? h('em', { className: 'fm-tag fm-tag-warn' }, T('ai.priority.high')) : null,
      h('strong', { className: 'fm-ai-sugg-title' }, suggestion.title || T('misc.untitled')),
      h(
        'div',
        { className: 'fm-ai-sugg-actions' },
        h(
          Btn,
          { size: 'sm', variant: 'primary', icon: 'check', onClick: () => store.adoptSuggestion(project.id, suggestion, 'full') },
          T('ai.adopt'),
        ),
        h(
          Btn,
          { size: 'sm', icon: 'plus', onClick: () => store.adoptSuggestion(project.id, suggestion, 'title') },
          T('ai.adoptTitle'),
        ),
      ),
    ),
    titles.length
      ? h(
          'div',
          { className: 'fm-ai-sugg-titles' },
          h('span', { className: 'fm-kv-label' }, T('ai.titles')),
          titles.map((title) => h('span', { className: 'fm-tag', key: title }, title)),
        )
      : null,
    h(
      'div',
      { className: 'fm-ai-sugg-grid' },
      fields.map(([key, value]) =>
        h(
          'div',
          { className: 'fm-ai-sugg-field', key },
          h('span', { className: 'fm-ai-sugg-label' }, T('ai.field.' + key)),
          h('p', { className: 'fm-ai-sugg-text' }, value),
        ),
      ),
    ),
    suggestion.change
      ? h(
          'p',
          { className: 'fm-ai-sugg-change' },
          h('span', { className: 'fm-kv-label' }, T('ai.changeLabel')),
          suggestion.change,
        )
      : null,
    suggestion.fit
      ? h(
          'p',
          { className: 'fm-ai-sugg-fit' },
          h('span', { className: 'fm-kv-label' }, T('ai.field.fit')),
          suggestion.fit,
        )
      : null,
  )
}

/* ---------------- 文案 ---------------- */

// 文案编辑器在 56-script.js（0.5.0 共写）：口播大纲 + 逐节写作 + 右侧资料/小助手。

/* ---------------- 分镜 ---------------- */

// 分镜编辑器在 57-storyboard.js（0.6.0）：AI 镜头组 + 数字/图表 + 配音对齐 + 审计。

/* ---------------- 素材 ---------------- */

function AssetsEditor({ project, store }) {
  const patch = fmProjectPatcher(store, project.id)
  return h(
    'div',
    { className: 'fm-stage' },
    h(TableEditor, {
      rows: project.stages.assets,
      minWidth: 1000,
      columns: [
        { key: 'code', label: T('asset.code'), width: '76px' },
        { key: 'kind', label: T('asset.kind'), width: '104px', kind: 'select', options: optionList(FM_ASSET_KINDS) },
        { key: 'usage', label: T('asset.usage'), width: 'minmax(200px, 1.8fr)', kind: 'textarea' },
        { key: 'source', label: T('asset.source'), width: 'minmax(140px, 1.2fr)' },
        { key: 'file', label: T('asset.file'), width: 'minmax(150px, 1.3fr)' },
        { key: 'status', label: T('asset.status'), width: '96px', kind: 'select', options: optionList(FM_ASSET_STATUS) },
        { key: 'note', label: T('data.note'), width: 'minmax(120px, 1fr)' },
      ],
      onChange: (id, key, value) =>
        patch('typing', (draft) => {
          const row = draft.stages.assets.find((r) => r.id === id)
          if (row) row[key] = value
        }),
      onDelete: (id) =>
        patch(T('action.delete'), (draft) => {
          draft.stages.assets = draft.stages.assets.filter((r) => r.id !== id)
        }),
      onAdd: () =>
        patch(T('asset.add'), (draft) => {
          draft.stages.assets.push({ id: fmNewId('row'), code: '', kind: 'video', usage: '', source: '', file: '', status: '待找', note: '' })
        }),
      addLabel: T('asset.add'),
      emptyText: T('asset.empty'),
    }),
  )
}

/* ---------------- 切片 ---------------- */

function ClipsEditor({ project, store }) {
  const patch = fmProjectPatcher(store, project.id)
  return h(
    'div',
    { className: 'fm-stage' },
    h(TableEditor, {
      rows: project.stages.clips,
      minWidth: 900,
      columns: [
        { key: 'code', label: T('clip.code'), width: '80px' },
        { key: 'file', label: T('clip.file'), width: 'minmax(220px, 2fr)' },
        { key: 'start', label: T('clip.start'), width: '110px' },
        { key: 'end', label: T('clip.end'), width: '110px' },
        { key: 'use', label: T('clip.use'), width: '100px', kind: 'select', options: optionList(FM_CLIP_USES) },
        { key: 'note', label: T('data.note'), width: 'minmax(160px, 1.4fr)' },
      ],
      onChange: (id, key, value) =>
        patch('typing', (draft) => {
          const row = draft.stages.clips.find((r) => r.id === id)
          if (row) row[key] = value
        }),
      onDelete: (id) =>
        patch(T('action.delete'), (draft) => {
          draft.stages.clips = draft.stages.clips.filter((r) => r.id !== id)
        }),
      onAdd: () =>
        patch(T('clip.add'), (draft) => {
          draft.stages.clips.push({ id: fmNewId('row'), code: '', file: '', start: '', end: '', use: '正片', note: '' })
        }),
      addLabel: T('clip.add'),
      emptyText: T('clip.empty'),
    }),
  )
}

/* ---------------- 配音 ---------------- */

// 配音编辑器在 58-voice.js（0.6.0）：配音稿 + 录音打点 + 时长表 + 与分镜对齐。

/* ---------------- 排期发布 ---------------- */

function PublishEditor({ project, store }) {
  const patch = fmProjectPatcher(store, project.id)
  const publish = project.stages.publish
  const metrics = publish.metrics || {}

  return h(
    'div',
    { className: 'fm-stage' },
    h(
      'div',
      { className: 'fm-form-grid' },
      h(
        Field,
        { label: T('publish.platform') },
        h(Select, {
          value: publish.platform,
          options: FM_PLATFORMS.map((platform) => ({ value: platform, label: platform })),
          onChange: (value) =>
            patch(T('publish.platform'), (draft) => {
              draft.stages.publish.platform = value
            }),
        }),
      ),
      h(Field, { label: T('detail.publishAt') }, h(Input, {
        type: 'datetime-local',
        value: fmPublishInputValue(project.publishAt),
        onChange: (value) =>
          patch(T('detail.publishAt'), (draft) => {
            draft.publishAt = fmFromPublishInput(value)
          }),
      })),
      h(
        Field,
        { label: T('detail.publishStatus') },
        h(Select, {
          value: project.publishStatus,
          options: FM_PUBLISH_STATUS.map((status) => ({ value: status, label: T('detail.publishStatus.' + status) })),
          onChange: (value) =>
            patch(T('detail.publishStatus'), (draft) => {
              draft.publishStatus = value
            }),
        }),
      ),
      h(
        Field,
        { label: T('publish.review') },
        h(Select, {
          value: publish.review,
          options: optionList(FM_REVIEW_OPTIONS),
          onChange: (value) =>
            patch(T('publish.review'), (draft) => {
              draft.stages.publish.review = value
            }),
        }),
      ),
      h(Field, { label: T('publish.url') }, h(Input, {
        value: publish.url,
        placeholder: 'https://www.bilibili.com/video/…',
        onChange: (value) =>
          patch('typing', (draft) => {
            draft.stages.publish.url = value
          }),
      })),
      h(Field, { label: T('publish.cover') }, h(Input, {
        value: publish.cover,
        onChange: (value) =>
          patch('typing', (draft) => {
            draft.stages.publish.cover = value
          }),
      })),
    ),
    h(
      'div',
      { className: 'fm-block' },
      h(SectionHead, { title: T('publish.metrics') }),
      h(
        'div',
        { className: 'fm-metrics' },
        FM_METRIC_KEYS.map((key) =>
          h(
            Field,
            { key, label: T('metric.' + key) },
            h(Input, {
              type: 'number',
              value: metrics[key] || '',
              onChange: (value) =>
                patch('typing', (draft) => {
                  draft.stages.publish.metrics[key] = Number(value) || 0
                }),
            }),
          ),
        ),
      ),
    ),
    h(
      'div',
      { className: 'fm-block' },
      h(Field, { label: T('publish.note') }, h(TextArea, {
        value: publish.note,
        rows: 3,
        onChange: (value) =>
          patch('typing', (draft) => {
            draft.stages.publish.note = value
          }),
      })),
    ),
  )
}

const FM_STAGE_EDITORS = {
  topic: TopicEditor,
  outline: OutlineEditor,
  script: ScriptEditor,
  voice: VoiceEditor,
  board: StoryboardEditor,
  assets: AssetsEditor,
  clips: ClipsEditor,
  publish: PublishEditor,
}

function StageEditor({ project, store }) {
  const Editor = FM_STAGE_EDITORS[project.stage] || TopicEditor
  return h(Editor, { project, store, key: project.id })
}

/* ===== 54-outline.js ===== */
/* 大纲阶段（0.7.0）：本期视频大纲是文案阶段唯一的结构来源。
   左侧维护大纲（主张 / 开场 / 小节），右侧是 AI 梳理助手与轻量参考资料。
   这里不碰研究资料库：参考资料只是手填的链接 / 摘抄 / 备注。 */

const FM_OUTLINE_SECTION_STATUS = [
  { value: 'open', key: 'outline.status.open' },
  { value: 'doing', key: 'outline.status.doing' },
  { value: 'done', key: 'outline.status.done' },
  { value: 'cut', key: 'outline.status.cut' },
]

/** 大纲小节的要点编辑器：回车或「+」加一条，点 × 删除。 */
function OutlinePointsField({ value, placeholder, onChange }) {
  const [draft, setDraft] = useState('')
  const rows = Array.isArray(value) ? value : []
  const add = () => {
    const text = draft.trim()
    if (!text) return
    onChange(rows.concat(text).slice(0, 8))
    setDraft('')
  }
  return h(
    'div',
    { className: 'fm-outline-points' },
    rows.length
      ? h(
          'div',
          { className: 'fm-outline-point-tags' },
          rows.map((point, index) =>
            h(
              'span',
              { className: 'fm-outline-point-tag', key: index + point },
              point,
              h(IconBtn, {
                icon: 'close',
                size: 11,
                title: T('action.delete'),
                onClick: () => onChange(rows.filter((_, i) => i !== index)),
              }),
            ),
          ),
        )
      : null,
    h(
      'div',
      { className: 'fm-outline-point-add' },
      h('input', {
        className: 'fm-input',
        value: draft,
        placeholder: rows.length ? T('outline.pointAddPh') : placeholder,
        onChange: (event) => setDraft(event.target.value),
        onKeyDown: (event) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            add()
          }
        },
      }),
      h(Btn, { size: 'sm', icon: 'plus', onClick: add }, T('action.add')),
    ),
  )
}

/** 小节上的参考编号选择：点一下挂上 / 取消。 */
function OutlineRefChips({ refs, codes, onToggle }) {
  if (!refs.length) return h('span', { className: 'fm-hint' }, T('outline.noRefs'))
  return h(
    'div',
    { className: 'fm-outline-ref-chips' },
    refs.map((ref, index) => {
      const code = 'R' + String(index + 1).padStart(2, '0')
      const active = codes.includes(code)
      return h(
        Chip,
        {
          key: ref.id || code,
          active,
          title: ref.title || ref.url || '',
          onClick: () => onToggle(code),
        },
        code,
      )
    }),
  )
}

/* ---------------- 右侧：AI 梳理 + 参考资料 ---------------- */

function OutlineAiCard({ project, store }) {
  const outline = project.stages.outline
  const scratch = store.outline
  const models = store.ai.models
  const [feedback, setFeedback] = useState('')
  const disabled = scratch.loading
  useEffect(() => {
    if (!store.ai.status.checked) store.refreshAiStatus()
    if (!models.loaded && !models.loading) store.refreshAiModels()
  }, [])
  const rounds = Array.isArray(outline.rounds) ? outline.rounds : []
  const run = (mode) => {
    const text = mode === 'refine' ? feedback.trim() : ''
    if (mode === 'refine' && !text) {
      store.toast({ text: T('outline.needFeedback'), kind: 'warn' })
      return
    }
    store.generateOutline(project.id, text).then((ok) => {
      if (ok && mode === 'refine') setFeedback('')
    })
  }
  return h(
    'div',
    { className: 'fm-card fm-outline-ai' },
    h(
      'div',
      { className: 'fm-card-head' },
      h(
        'div',
        { className: 'fm-card-titles' },
        h('h3', { className: 'fm-card-title' }, T('outline.aiTitle')),
        h('span', { className: 'fm-hint' }, T('outline.aiHint')),
      ),
      h(AiModelPicker, { store }),
    ),
    h('p', { className: 'fm-hint' }, T('outline.aiIntro')),
    store.ai.status.checked && !store.ai.status.llm
      ? h('div', { className: 'fm-alert' }, T('outline.aiUnavailable'))
      : null,
    h(
      'div',
      { className: 'fm-outline-ai-actions' },
      h(
        Btn,
        { variant: 'primary', icon: 'script', disabled, onClick: () => run('fresh') },
        disabled ? T('outline.generating') : outline.sections.length ? T('outline.regen') : T('outline.generate'),
      ),
      scratch.loading ? h('i', { className: 'fm-spinner fm-spinner-sm' }) : null,
    ),
    h(TextArea, {
      value: feedback,
      rows: 2,
      placeholder: T('outline.feedbackPh'),
      onChange: setFeedback,
    }),
    h(
      'div',
      { className: 'fm-outline-ai-actions' },
      h(
        Btn,
        { size: 'sm', icon: 'refresh', disabled: disabled || !feedback.trim(), onClick: () => run('refine') },
        T('outline.refine'),
      ),
      outline.promptVersion ? h('span', { className: 'fm-hint' }, T('ai.promptVersion', { v: outline.promptVersion })) : null,
    ),
    scratch.error ? h('div', { className: 'fm-alert' }, T('toast.error', { msg: scratch.error })) : null,
    outline.reply
      ? h(
          'div',
          { className: 'fm-ai-reply' },
          h('strong', null, T('outline.replyLabel')),
          h('p', null, outline.reply),
        )
      : null,
    outline.change && outline.change !== '首版'
      ? h('p', { className: 'fm-hint' }, T('outline.changeLabel') + '：' + outline.change)
      : null,
    rounds.length
      ? h(
          'div',
          { className: 'fm-research-history' },
          h('span', { className: 'fm-kv-label' }, T('outline.history')),
          rounds.map((round, index) =>
            h(
              'div',
              { className: 'fm-history-row', key: round.id || index },
              h('strong', null, 'v' + (index + 1)),
              h('span', { className: 'fm-history-change' }, round.change || round.mode || ''),
              round.feedback ? h('em', { className: 'fm-history-feedback' }, round.feedback) : null,
              h(
                Btn,
                { size: 'sm', icon: 'undo', onClick: () => store.adoptOutlineRound(project.id, round.id) },
                T('outline.restore'),
              ),
            ),
          ),
        )
      : null,
  )
}

function OutlineRefsCard({ project, store }) {
  const outline = project.stages.outline
  const scratch = store.outline
  const refs = Array.isArray(outline.refs) ? outline.refs : []
  const [url, setUrl] = useState('')
  const [manual, setManual] = useState({ title: '', text: '' })
  const [editing, setEditing] = useState('')
  const draft = scratch.refDraft
  const addUrl = async () => {
    const target = url.trim()
    if (!target) return
    const ok = await store.fetchOutlineRef(project.id, target)
    if (ok) setUrl('')
  }
  const addManual = () => {
    if (!manual.title.trim() && !manual.text.trim()) {
      store.toast({ text: T('outline.refManualEmpty'), kind: 'warn' })
      return
    }
    store.addOutlineRef(project.id, { kind: 'excerpt', title: manual.title, text: manual.text })
    setManual({ title: '', text: '' })
  }
  return h(
    'div',
    { className: 'fm-card fm-outline-refs' },
    h(
      'div',
      { className: 'fm-card-head' },
      h(
        'div',
        { className: 'fm-card-titles' },
        h('h3', { className: 'fm-card-title' }, T('outline.refsTitle')),
        h('span', { className: 'fm-hint' }, T('outline.refsHint')),
      ),
      h('span', { className: 'fm-tag' }, String(refs.length)),
    ),
    h(
      'div',
      { className: 'fm-outline-ref-add' },
      h(Input, {
        value: url,
        placeholder: T('outline.refUrlPh'),
        onChange: setUrl,
      }),
      h(
        Btn,
        { size: 'sm', icon: 'link', disabled: scratch.refLoading, onClick: addUrl },
        scratch.refLoading ? T('outline.refFetching') : T('outline.refFetch'),
      ),
    ),
    scratch.refError ? h('p', { className: 'fm-alert' }, T('outline.refFetchFailed', { msg: scratch.refError })) : null,
    draft
      ? h(
          'div',
          { className: 'fm-outline-ref-draft' },
          h('strong', null, draft.title || draft.url),
          draft.url ? h('p', { className: 'fm-hint' }, draft.url) : null,
          h(
            'p',
            { className: 'fm-outline-ref-draft-text' },
            String(draft.text || '').slice(0, 400),
            String(draft.text || '').length > 400 ? '…' : '',
          ),
          h(
            'div',
            { className: 'fm-outline-ref-draft-actions' },
            h('span', { className: 'fm-hint' }, T('outline.refChars', { n: fmInt(draft.chars || 0) })),
            h(Btn, { size: 'sm', onClick: () => store.setOutline({ refDraft: null }) }, T('action.cancel')),
            h(
              Btn,
              { size: 'sm', variant: 'primary', icon: 'check', onClick: () => store.addOutlineRef(project.id, draft) },
              T('outline.refSave'),
            ),
          ),
        )
      : null,
    h(
      'div',
      { className: 'fm-outline-ref-manual' },
      h(Input, {
        value: manual.title,
        placeholder: T('outline.refManualTitlePh'),
        onChange: (value) => setManual({ ...manual, title: value }),
      }),
      h(TextArea, {
        value: manual.text,
        rows: 2,
        placeholder: T('outline.refManualTextPh'),
        onChange: (value) => setManual({ ...manual, text: value }),
      }),
      h(
        'div',
        { className: 'fm-outline-ref-manual-actions' },
        h(Btn, { size: 'sm', icon: 'plus', onClick: addManual }, T('outline.refAddManual')),
      ),
    ),
    refs.length
      ? h(
          'div',
          { className: 'fm-outline-ref-list' },
          refs.map((ref, index) => {
            const code = 'R' + String(index + 1).padStart(2, '0')
            const open = editing === ref.id
            return h(
              'div',
              { className: 'fm-outline-ref-row' + (open ? ' is-open' : ''), key: ref.id || code },
              h(
                'div',
                { className: 'fm-outline-ref-row-head' },
                h('span', { className: 'fm-outline-ref-code' }, code),
                h('span', { className: 'fm-tag' }, T('outline.refKind.' + (ref.kind || 'note'))),
                h('span', { className: 'fm-outline-ref-row-title', title: ref.title || ref.url }, ref.title || ref.url || T('outline.refUntitled')),
                h(IconBtn, {
                  icon: open ? 'chevronDown' : 'chevronRight',
                  size: 14,
                  title: T('outline.refExpand'),
                  onClick: () => setEditing(open ? '' : ref.id),
                }),
                h(IconBtn, {
                  icon: 'trash',
                  size: 14,
                  danger: true,
                  title: T('outline.removeRef'),
                  onClick: () => store.removeOutlineRef(project.id, ref.id),
                }),
              ),
              open
                ? h(
                    'div',
                    { className: 'fm-outline-ref-row-body' },
                    h(Input, {
                      value: ref.title,
                      placeholder: T('outline.refTitlePh'),
                      onChange: (value) => store.updateOutlineRef(project.id, ref.id, { title: value }),
                    }),
                    ref.url
                      ? h(Input, {
                          value: ref.url,
                          placeholder: 'https://…',
                          onChange: (value) => store.updateOutlineRef(project.id, ref.id, { url: value }),
                        })
                      : null,
                    h(TextArea, {
                      value: ref.text,
                      rows: 4,
                      placeholder: T('outline.refTextPh'),
                      onChange: (value) => store.updateOutlineRef(project.id, ref.id, { text: value }),
                    }),
                  )
                : ref.url
                  ? h('p', { className: 'fm-hint fm-outline-ref-url' }, ref.url)
                  : null,
            )
          }),
        )
      : h('p', { className: 'fm-hint' }, T('outline.refsEmpty')),
  )
}

/* ---------------- 左侧：大纲主体 ---------------- */

function OutlineSectionCard({ project, store, section, index, sections, refs }) {
  const patch = fmProjectPatcher(store, project.id)
  const [open, setOpen] = useState(true)
  const draft = fmScriptDraft(project.stages.script, section.id)
  const written = draft ? String(draft.text || '').replace(/\s+/g, '').length : 0
  const setField = (key, value) =>
    patch('typing', (draftProject) => {
      const row = draftProject.stages.outline.sections.find((item) => item.id === section.id)
      if (row) row[key] = value
    })
  const move = (delta) =>
    patch(T('outline.moveSection'), (draftProject) => {
      const rows = draftProject.stages.outline.sections
      const at = rows.findIndex((row) => row.id === section.id)
      const next = at + delta
      if (at < 0 || next < 0 || next >= rows.length) return
      const [row] = rows.splice(at, 1)
      rows.splice(next, 0, row)
    })
  const remove = () =>
    patch(T('outline.deleteSection'), (draftProject) => {
      draftProject.stages.outline.sections = draftProject.stages.outline.sections.filter((row) => row.id !== section.id)
    })
  const toggleRef = (code) =>
    setField(
      'refs',
      (Array.isArray(section.refs) ? section.refs : []).includes(code)
        ? section.refs.filter((row) => row !== code)
        : (Array.isArray(section.refs) ? section.refs : []).concat(code).sort(),
    )
  return h(
    'div',
    { className: 'fm-outline-sec' + (open ? ' is-open' : '') },
    h(
      'div',
      { className: 'fm-outline-sec-head' },
      h('span', { className: 'fm-outline-sec-no' }, String(index + 1).padStart(2, '0')),
      h(Input, {
        className: 'fm-outline-sec-title',
        value: section.title,
        placeholder: T('outline.sectionTitlePh'),
        onChange: (value) => setField('title', value),
      }),
      h(Select, {
        className: 'fm-select-sm',
        value: section.kind,
        options: optionList(FM_SCRIPT_SECTION_KINDS),
        onChange: (value) => setField('kind', value),
      }),
      h(Select, {
        className: 'fm-select-sm',
        value: section.status,
        options: optionList(FM_OUTLINE_SECTION_STATUS),
        onChange: (value) => setField('status', value),
      }),
      h(Input, {
        type: 'number',
        className: 'fm-input-narrow',
        value: section.targetChars || '',
        placeholder: T('outline.targetChars'),
        onChange: (value) => setField('targetChars', Number(value) || 0),
      }),
      h(IconBtn, {
        icon: 'chevronLeft',
        size: 14,
        title: T('outline.moveUp'),
        disabled: index === 0,
        onClick: () => move(-1),
      }),
      h(IconBtn, {
        icon: 'chevronDown',
        size: 14,
        title: T('outline.moveDown'),
        disabled: index === sections.length - 1,
        onClick: () => move(1),
      }),
      h(IconBtn, {
        icon: open ? 'chevronDown' : 'chevronRight',
        size: 14,
        title: open ? T('outline.collapse') : T('outline.expand'),
        onClick: () => setOpen(!open),
      }),
      h(IconBtn, { icon: 'trash', size: 14, danger: true, title: T('outline.deleteSection'), onClick: remove }),
    ),
    open
      ? h(
          'div',
          { className: 'fm-outline-sec-body' },
          h(TextArea, {
            value: section.brief,
            rows: 2,
            placeholder: T('outline.sectionBriefPh'),
            onChange: (value) => setField('brief', value),
          }),
          h(OutlinePointsField, {
            value: section.keyPoints || [],
            placeholder: T('outline.sectionPointsPh'),
            onChange: (rows) => setField('keyPoints', rows),
          }),
          h(
            'div',
            { className: 'fm-outline-sec-foot' },
            h('span', { className: 'fm-kv-label' }, T('outline.sectionRefs')),
            h(OutlineRefChips, {
              refs,
              codes: Array.isArray(section.refs) ? section.refs : [],
              onToggle: toggleRef,
            }),
            written
              ? h('span', { className: 'fm-tag is-soft', title: T('outline.writtenHint') }, T('outline.written', { n: fmInt(written) }))
              : null,
          ),
        )
      : null,
  )
}

function OutlineEditor({ project, store }) {
  const outline = project.stages.outline
  const scratch = store.outline
  const sections = Array.isArray(outline.sections) ? outline.sections : []
  const refs = Array.isArray(outline.refs) ? outline.refs : []
  const stats = fmOutlineStats(project)
  const patch = fmProjectPatcher(store, project.id)
  const target = sections.reduce((total, row) => total + fmNum(row.targetChars), 0)
  useEffect(() => {
    store.setOutline({ projectId: project.id, error: '', feedback: '', refDraft: null, refError: '' })
  }, [project.id])
  useEffect(() => {
    if (!store.ai.status.checked) store.refreshAiStatus()
    if (!store.ai.models.loaded && !store.ai.models.loading) store.refreshAiModels()
  }, [])
  const goScript = () => {
    store.updateProject(project.id, T('outline.toScript'), (draftProject) => {
      draftProject.stage = 'script'
    })
  }
  return h(
    'div',
    { className: 'fm-stage fm-outline' },
    h(
      'div',
      { className: 'fm-outline-top' },
      h(
        'div',
        { className: 'fm-outline-top-titles' },
        h('h2', { className: 'fm-section-title' }, T('outline.title')),
        h('p', { className: 'fm-section-hint' }, T('outline.subtitle')),
      ),
      h(
        'div',
        { className: 'fm-outline-top-actions' },
        h('span', { className: 'fm-hint' }, T('outline.stats', { n: sections.length, chars: fmInt(target), refs: refs.length })),
        h(Btn, { icon: 'plus', onClick: () => store.addOutlineSection(project.id) }, T('outline.addSection')),
        h(Btn, { variant: 'primary', icon: 'script', disabled: !sections.length, onClick: goScript }, T('outline.toScript')),
      ),
    ),
    h(
      'div',
      { className: 'fm-outline-layout' },
      h(
        'div',
        { className: 'fm-outline-main' },
        h(
          'div',
          { className: 'fm-card fm-outline-base' },
          h(
            'div',
            { className: 'fm-card-head' },
            h('h3', { className: 'fm-card-title' }, T('outline.baseTitle')),
            h('span', { className: 'fm-hint' }, T('outline.baseHint')),
          ),
          h(Field, { label: T('outline.thesis'), wide: true }, h(TextArea, {
            value: outline.thesis,
            rows: 2,
            placeholder: T('outline.thesisPh'),
            onChange: (value) =>
              patch('typing', (draftProject) => {
                draftProject.stages.outline.thesis = value
              }),
          })),
          h(Field, { label: T('outline.hook'), wide: true }, h(TextArea, {
            value: outline.hook,
            rows: 2,
            placeholder: T('outline.hookPh'),
            onChange: (value) =>
              patch('typing', (draftProject) => {
                draftProject.stages.outline.hook = value
              }),
          })),
        ),
        sections.length
          ? h(
              'div',
              { className: 'fm-outline-sections' },
              sections.map((section, index) =>
                h(OutlineSectionCard, {
                  key: section.id,
                  project,
                  store,
                  section,
                  index,
                  sections,
                  refs,
                }),
              ),
            )
          : h(
              'div',
              { className: 'fm-card fm-outline-empty' },
              h(EmptyState, {
                title: T('outline.emptyTitle'),
                body: T('outline.emptyBody'),
                actions: h(
                  'div',
                  { className: 'fm-empty-actions' },
                  h(
                    Btn,
                    { variant: 'primary', icon: 'script', disabled: scratch.loading, onClick: () => store.generateOutline(project.id, '') },
                    scratch.loading ? T('outline.generating') : T('outline.generate'),
                  ),
                  h(Btn, { icon: 'plus', onClick: () => store.addOutlineSection(project.id) }, T('outline.addSectionManual')),
                ),
              }),
            ),
        sections.length
          ? h(
              'div',
              { className: 'fm-outline-add-row' },
              h(Btn, { icon: 'plus', onClick: () => store.addOutlineSection(project.id) }, T('outline.addSection')),
              h('span', { className: 'fm-hint' }, T('outline.addSectionHint')),
            )
          : null,
      ),
      h('aside', { className: 'fm-outline-aside' }, h(OutlineAiCard, { project, store }), h(OutlineRefsCard, { project, store })),
    ),
  )
}

/* ===== 56-script.js ===== */
/* 文案阶段（0.7.0「大纲 → 文案」）：左侧大纲导航，中间逐节写作，右侧参考资料 / AI 小助手。
 * 大纲只有一份（大纲阶段维护）；文案不再生成/修改大纲，只按小节写作。
 * 创作者写，AI 在旁边查资料、评稿、给改法；思维链走 SSE 实时展示。
 * Host 路由：/script/context、/script/assist；提示词在 prompts/script-*.md。 */

let fmScriptCaret = { sectionId: '', start: 0, end: 0, text: '' }
const fmScriptTextareas = new Map()

/** 从模型回复里提取可替换的文本：去代码围栏、常见前缀与包裹引号。 */
function fmExtractRewrite(value) {
  let text = String(value || '').replace(/\r\n?/g, '\n').trim()
  text = text.replace(/^```[\w-]*\s*\n?/, '').replace(/\n?```\s*$/, '').trim()
  text = text.replace(/^(改写后|改写|建议|替换句|新版本)[:：]\s*/, '').trim()
  text = text.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1')
  text = text.replace(/^[-*]\s+/, '')
  text = text.replace(/^["'“”‘’]+|["'“”‘’]+$/g, '').trim()
  return text
}

/** 把改写结果替换回原文的选中范围；原文变了就按文本重新定位，找不到则提示重新选。 */
function fmApplyRewrite(store, projectId, message) {
  if (!message || !message.target) return
  const project = store.scriptProject(projectId)
  if (!project) return
  const script = project.stages.script
  const draft = fmScriptDraft(script, message.sectionId)
  if (!draft) {
    store.toast({ text: T('script.rewriteStale'), kind: 'warn' })
    return
  }
  const current = String(draft.text || '')
  const original = String(message.target.text || '')
  let start = Math.max(0, Math.min(Number(message.target.start) || 0, current.length))
  let end = Math.max(start, Math.min(Number(message.target.end) || start, current.length))
  if (original && current.slice(start, end) !== original) {
    const index = current.indexOf(original)
    if (index < 0) {
      store.toast({ text: T('script.rewriteStale'), kind: 'warn' })
      return
    }
    start = index
    end = index + original.length
  }
  const replacement = fmExtractRewrite(message.text)
  if (!replacement) {
    store.toast({ text: T('script.rewriteEmpty'), kind: 'warn' })
    return
  }
  const next = `${current.slice(0, start)}${replacement}${current.slice(end)}`
  const nextCaret = start + replacement.length
  store.updateProject(projectId, T('script.rewriteApplied'), (draftProject) => {
    const row = fmScriptDraft(draftProject.stages.script, message.sectionId)
    if (row) {
      row.text = next
      row.updatedAt = fmNowIso()
    }
    const target = (draftProject.stages.script.assistant.messages || []).find((item) => item.id === message.id)
    if (target) target.target = null
  })
  fmScriptCaret = { sectionId: message.sectionId, start: nextCaret, end: nextCaret, text: '' }
  setTimeout(() => {
    const el = fmScriptTextareas.get(message.sectionId)
    if (!el) return
    try {
      el.focus()
      el.setSelectionRange(nextCaret, nextCaret)
    } catch {
      /* ignore */
    }
  }, 30)
  store.toast({ text: T('script.rewriteApplied'), kind: 'success' })
}

/** 引用标记：参考资料用 R 编号。 */
function fmScriptMarker(ref) {
  if (!ref) return ''
  if (ref.kind === 'ref') return ref.code ? `[${ref.code}]` : ''
  if (ref.kind === 'material') return ref.code ? `[${ref.code}]` : ''
  if (ref.kind === 'finding') {
    if (ref.sourceCode) return `[${ref.sourceCode}]`
    return ref.code ? `[${ref.code}]` : ''
  }
  return ''
}

function fmScriptSectionKind(section) {
  return T('script.kind.' + (section && section.kind ? section.kind : 'question'))
}

/** 把「用户一问 + 助手一答」归成一组；渲染时整组倒序，组内仍先问后答。 */
function fmScriptMessageGroups(messages) {
  const groups = []
  for (const message of Array.isArray(messages) ? messages : []) {
    if (!groups.length || message.role === 'user') groups.push([message])
    else groups[groups.length - 1].push(message)
  }
  return groups
}

/** 把 [M07] 插到当前小节的写作区（光标处；没有光标就接在末尾）。 */
function fmScriptInsertMarker(store, projectId, sectionId, marker) {
  const project = store.scriptProject(projectId)
  if (!project || !marker) return
  const script = project.stages.script
  const draft = fmScriptDraft(script, sectionId)
  const current = draft ? String(draft.text || '') : ''
  const caret = fmScriptCaret.sectionId === sectionId ? fmScriptCaret : null
  const start = caret ? Math.max(0, Math.min(caret.start, current.length)) : current.length
  const end = caret ? Math.max(start, Math.min(caret.end, current.length)) : start
  const prefix = current.slice(0, start)
  const suffix = current.slice(end)
  const before = prefix && !/\s$/.test(prefix) ? ' ' : ''
  const after = suffix && !/^\s/.test(suffix) ? ' ' : ''
  const next = `${prefix}${before}${marker}${after}${suffix}`
  const nextCaret = (prefix + before + marker).length
  store.updateProject(projectId, T('script.refInserted'), (draftProject) => {
    const target = draftProject.stages.script
    let row = fmScriptDraft(target, sectionId)
    if (!row) {
      row = { id: fmNewId('sd'), outlineId: sectionId, text: '', updatedAt: '' }
      target.drafts.push(row)
    }
    row.text = next
    row.updatedAt = fmNowIso()
  })
  fmScriptCaret = { sectionId, start: nextCaret, end: nextCaret, text: '' }
  setTimeout(() => {
    const el = fmScriptTextareas.get(sectionId)
    if (!el) return
    try {
      el.focus()
      el.setSelectionRange(nextCaret, nextCaret)
    } catch {
      /* 浏览器不支持就算了 */
    }
  }, 30)
  store.toast({ text: T('script.refInserted'), kind: 'success' })
}

function fmScriptScrollTo(sectionId) {
  try {
    const el = document.getElementById('fm-sc-' + sectionId)
    if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  } catch {
    /* ignore */
  }
}

/** 证据编号输入：本地保留正在输入的文本，失焦时提交，避免把「M0」「M01；M02」过滤掉。 */
function ScriptEvidenceField({ value, onChange, placeholder }) {
  const key = (Array.isArray(value) ? value : []).join('；')
  const [text, setText] = useState(key)
  useEffect(() => {
    setText(key)
  }, [key])
  const commit = (raw) => {
    const codes = String(raw || '')
      .split(/[；;,，\s]+/)
      .map((row) => row.replace(/^\[|\]$/g, '').trim().toUpperCase())
      .filter((row) => /^[MF]\d{1,3}$/.test(row))
      .slice(0, 12)
    onChange(codes)
  }
  return h(Input, {
    value: text,
    placeholder,
    onChange: setText,
    onBlur: () => commit(text),
  })
}

/** 要点输入：同样只在失焦时拆分，保留正在输入的分隔符。 */
function ScriptListField({ value, onChange, placeholder }) {
  const key = (Array.isArray(value) ? value : []).join('；')
  const [text, setText] = useState(key)
  useEffect(() => {
    setText(key)
  }, [key])
  return h(Input, {
    value: text,
    placeholder,
    onChange: setText,
    onBlur: () =>
      onChange(
        String(text || '')
          .split(/[；;、]/)
          .map((row) => row.trim())
          .filter(Boolean)
          .slice(0, 8),
      ),
  })
}

/* ---------------- 写作区 ---------------- */

function ScriptWritingSection({ project, store, section, index, active, onActivate, onAsk }) {
  const patch = fmProjectPatcher(store, project.id)
  const script = project.stages.script
  const draft = fmScriptDraft(script, section.id)
  const value = draft ? String(draft.text || '') : ''
  const words = fmReadableChars(value)
  const target = Number(section.targetChars) || 0
  const [selection, setSelection] = useState({ start: 0, end: 0, text: '' })
  const selected = selection.text && value.slice(selection.start, selection.end) === selection.text
    ? selection.text
    : ''
  const ref = useRef(null)
  useEffect(() => {
    if (ref.current) fmScriptTextareas.set(section.id, ref.current)
    return () => {
      fmScriptTextareas.delete(section.id)
    }
  }, [section.id])
  useEffect(() => {
    if (!active) setSelection({ start: 0, end: 0, text: '' })
  }, [active])
  const setText = (next) =>
    patch('typing', (draftProject) => {
      const targetScript = draftProject.stages.script
      let row = fmScriptDraft(targetScript, section.id)
      if (!row) {
        row = { id: fmNewId('sd'), outlineId: section.id, text: '', updatedAt: '' }
        targetScript.drafts.push(row)
      }
      row.text = next
      row.updatedAt = fmNowIso()
    })
  return h(
    'section',
    { className: 'fm-script-section' + (active ? ' is-active' : ''), id: 'fm-sc-' + section.id },
    h(
      'div',
      { className: 'fm-script-section-head', onClick: () => onActivate(section.id) },
      h('span', { className: 'fm-script-section-no' }, String(index + 1).padStart(2, '0')),
      h(
        'div',
        { className: 'fm-script-section-titles' },
        h(Input, {
          className: 'fm-script-title-input',
          value: section.title,
          placeholder: T('script.sectionTitle.ph'),
          onFocus: () => onActivate(section.id),
          onChange: (next) =>
            patch('typing', (draftProject) => {
              const row = draftProject.stages.outline.sections.find((item) => item.id === section.id)
              if (row) row.title = next
            }),
        }),
        h(
          'div',
          { className: 'fm-script-section-meta' },
          h('span', { className: 'fm-tag' }, fmScriptSectionKind(section)),
          h(
            'span',
            { className: target ? 'fm-script-count' : 'fm-script-count is-plain' },
            target
              ? T('script.sectionWords', { n: fmInt(words), target: fmInt(target) })
              : T('script.sectionWordsNoTarget', { n: fmInt(words) }),
          ),
        ),
      ),
      h(Select, {
        className: 'fm-select-sm',
        value: section.status,
        options: optionList(FM_SCRIPT_SECTION_STATUS),
        onChange: (next) =>
          patch('typing', (draftProject) => {
            const row = draftProject.stages.outline.sections.find((item) => item.id === section.id)
            if (row) row.status = next
          }),
      }),
    ),
    section.brief ? h('p', { className: 'fm-script-brief' }, section.brief) : null,
    (section.keyPoints || []).length
      ? h(
          'div',
          { className: 'fm-script-points' },
          section.keyPoints.map((point, pointIndex) => h('span', { className: 'fm-script-point', key: pointIndex }, point)),
        )
      : null,
    (section.refs || []).length
      ? h(
          'div',
          { className: 'fm-script-evidence' },
          h('span', { className: 'fm-kv-label' }, T('script.sectionRefsLabel')),
          section.refs.map((code) => h('span', { className: 'fm-tag ok', key: code }, code)),
        )
      : null,
    h('textarea', {
      ref,
      className: 'fm-script-input',
      value,
      rows: 9,
      placeholder: T('script.draftPh'),
      onFocus: () => onActivate(section.id),
      onSelect: (event) => {
        const start = event.target.selectionStart || 0
        const end = event.target.selectionEnd || 0
        const text = value.slice(start, end)
        // 点空白处/点击按钮会让选区塌缩：保留上一次非空选区，才能点「改写选中」。
        if (text) setSelection({ start, end, text })
        fmScriptCaret = { sectionId: section.id, start, end, text }
        onActivate(section.id)
      },
      onChange: (event) => setText(event.target.value),
    }),
    selected
      ? h(
          'div',
          { className: 'fm-script-selection-bar' },
          h('span', null, T('script.selectedChars', { n: fmInt(selected.length) })),
          h(
            Btn,
            {
              size: 'sm',
              variant: 'primary',
              icon: 'script',
              disabled: store.script.assist.running,
              onClick: () => onAsk('rewrite', section.id, { start: selection.start, end: selection.end, text: selected }),
            },
            T('script.rewriteSelected'),
          ),
          h(
            Btn,
            {
              size: 'sm',
              icon: 'check',
              disabled: store.script.assist.running,
              onClick: () => onAsk('evidence', section.id, { start: selection.start, end: selection.end, text: selected }),
            },
            T('script.checkSelected'),
          ),
          h(IconBtn, {
            icon: 'close',
            size: 13,
            title: T('script.clearSelection'),
            onClick: () => setSelection({ start: 0, end: 0, text: '' }),
          }),
        )
      : null,
    h(
      'div',
      { className: 'fm-script-section-foot' },
      h('span', { className: 'fm-hint' }, T('script.sectionFootHint')),
      h(
        Btn,
        { size: 'sm', icon: 'search', disabled: store.script.assist.running, onClick: () => onAsk('review', section.id) },
        T('script.reviewSection'),
      ),
      h(
        Btn,
        { size: 'sm', icon: 'check', disabled: store.script.assist.running, onClick: () => onAsk('evidence', section.id) },
        T('script.checkEvidence'),
      ),
    ),
  )
}

/* ---------------- 右侧：相关资料 ---------------- */

function ScriptContextCard({ project, store, activeSection, open, onToggle }) {
  const [filter, setFilter] = useState('all')
  const [expanded, setExpanded] = useState('')
  const scratch = store.script
  const context = scratch.context
  const refs = Array.isArray(context.refs) ? context.refs : []
  const outline = project.stages.outline || {}
  const outlineStats = fmOutlineStats(project)
  const stats = context.stats || { refs: outlineStats.refs, outlineSections: outlineStats.sections }
  const active = activeSection ? activeSection.id : ''
  const fresh = context.sectionId === active
  const visible = fresh ? (filter === 'all' ? refs : refs.filter((ref) => (ref.refKind || 'note') === filter)) : []
  const loading = context.loading || !fresh
  return h(
    'div',
    { className: 'fm-script-card fm-script-context' + (open ? '' : ' is-collapsed') },
    h(
      'div',
      { className: 'fm-script-card-head' },
      h(
        'div',
        { className: 'fm-script-card-titles' },
        h('h3', null, T('script.sideContext')),
        h(
          'span',
          { className: 'fm-hint' },
          context.query
            ? T('script.searchHint')
            : activeSection
              ? T('script.contextFocus', { title: activeSection.title || T('script.untitledSection') })
              : T('script.sideContextHint'),
        ),
      ),
      h(
        'div',
        { className: 'fm-script-card-tools' },
        h(IconBtn, {
          icon: open ? 'chevronDown' : 'chevronRight',
          size: 14,
          title: open ? T('script.collapse') : T('script.expand'),
          onClick: onToggle,
        }),
        h(IconBtn, {
          icon: 'refresh',
          size: 14,
          title: T('script.contextRefresh'),
          disabled: loading || !activeSection,
          onClick: () => {
            const draft = activeSection ? fmScriptDraft(project.stages.script, activeSection.id) : null
            store.refreshScriptContext(project.id, active, draft ? draft.text : '', context.query || '')
          },
        }),
      ),
    ),
    h(
      'div',
      { className: 'fm-script-search' },
      h(Input, {
        value: context.query || '',
        placeholder: T('script.searchPh'),
        onChange: (value) => store.setScript({ context: { ...store.script.context, query: value } }),
      }),
      context.query
        ? h(IconBtn, {
            icon: 'close',
            size: 13,
            title: T('script.clearSearch'),
            onClick: () => store.setScript({ context: { ...store.script.context, query: '' } }),
          })
        : null,
    ),
    h(
      'div',
      { className: 'fm-script-ref-filters' },
      [
        ['all', T('script.refAll')],
        ['url', T('outline.refKind.url')],
        ['excerpt', T('outline.refKind.excerpt')],
        ['note', T('outline.refKind.note')],
      ].map(([value, label]) =>
        h(
          'button',
          {
            type: 'button',
            key: value,
            className: 'fm-script-filter' + (filter === value ? ' is-active' : ''),
            onClick: () => setFilter(value),
          },
          label,
        ),
      ),
      h('span', { className: 'fm-hint' }, T('script.contextStats', { refs: stats.refs || 0, sections: outlineStats.sections })),
    ),
    !loading && !(stats.refs || 0)
      ? h('p', { className: 'fm-hint fm-script-ref-empty' }, T('script.noRefs'))
      : null,
    loading
      ? h('div', { className: 'fm-loading-inline' }, h('i', { className: 'fm-spinner' }), h('span', null, T('script.contextLoading')))
      : null,
    context.error ? h('p', { className: 'fm-alert' }, T('script.contextError', { msg: context.error })) : null,
    !loading && !visible.length && (stats.refs || 0)
      ? h('p', { className: 'fm-hint fm-script-ref-empty' }, T('script.contextEmpty'))
      : null,
    h(
      'div',
      { className: 'fm-script-refs' },
      visible.map((ref) => {
        const marker = fmScriptMarker(ref)
        const isOpen = expanded === ref.id
        return h(
          'div',
          { className: 'fm-script-ref', key: ref.id },
          h(
            'div',
            { className: 'fm-script-ref-head' },
            h('span', { className: 'fm-script-ref-kind is-ref' }, T('outline.refKind.' + (ref.refKind || 'note'))),
            ref.code ? h('span', { className: 'fm-script-ref-code' }, ref.code) : null,
          ),
          h('p', { className: 'fm-script-ref-title' }, ref.title || ref.code || ''),
          h('p', { className: 'fm-script-ref-snippet' + (isOpen ? ' is-open' : '') }, isOpen ? ref.detail || ref.snippet : ref.snippet),
          h(
            'div',
            { className: 'fm-script-ref-actions' },
            h(Btn, { size: 'sm', onClick: () => setExpanded(isOpen ? '' : ref.id) }, isOpen ? T('script.refHide') : T('script.refView')),
            h(
              Btn,
              {
                size: 'sm',
                icon: 'copy',
                onClick: () => fmCopyText(ref.detail || ref.snippet).then(() => store.toast({ text: T('toast.copied'), kind: 'info' })),
              },
              T('script.refCopy'),
            ),
            marker
              ? h(
                  Btn,
                  {
                    size: 'sm',
                    variant: 'primary',
                    icon: 'plus',
                    onClick: () => (activeSection ? fmScriptInsertMarker(store, project.id, activeSection.id, marker) : null),
                  },
                  T('script.refInsert'),
                )
              : null,
          ),
        )
      }),
    ),
    h(
      'p',
      { className: 'fm-hint fm-script-context-foot' },
      h(
        Btn,
        {
          size: 'sm',
          icon: 'script',
          onClick: () =>
            store.updateProject(project.id, T('stage.outline'), (draft) => {
              draft.stage = 'outline'
            }),
        },
        T('script.toOutline'),
      ),
      h('span', null, T('script.refsFromOutline')),
    ),
  )
}

/* ---------------- 右侧：AI 小助手 ---------------- */

function ScriptAssistantModelBar({ project, store }) {
  const models = store.ai.models
  const selection = project.stages.script.assistant.selection || {}
  const globalAi = (store.state && store.state.meta && store.state.meta.ai) || {}
  const scratch = store.script
  const info = scratch.modelInfo
  useEffect(() => {
    store.refreshScriptModelInfo(project.id)
  }, [project.id, selection.provider, selection.model, globalAi.provider, globalAi.model])
  const chosenKey = selection.provider && selection.model ? `${selection.provider}::${selection.model}` : ''
  const options = [h('option', { key: '__follow', value: '' }, T('script.modelFollow'))]
  for (const provider of models.providers || []) {
    const rows = (provider.models || []).map((model) =>
      h('option', { key: model.id, value: `${provider.id}::${model.id}` }, model.name || model.id),
    )
    if (!rows.length) continue
    options.push(h('optgroup', { key: provider.id, label: provider.name || provider.id }, rows))
  }
  if (chosenKey && !fmModelOptionExists(models, chosenKey)) {
    options.push(h('option', { key: '__chosen', value: chosenKey }, selection.model))
  }
  const efforts = info.data && info.data.reasoning && Array.isArray(info.data.reasoning.efforts) ? info.data.reasoning.efforts : []
  useEffect(() => {
    if (!selection.effort || !info.data || !info.data.reasoning) return
    if (!efforts.some((effort) => effort.id === selection.effort)) {
      store.setScriptAssistantSelection(project.id, { ...selection, effort: '' })
    }
  }, [selection.effort, info.data])
  return h(
    'div',
    { className: 'fm-script-assistant-model' },
    h(
      'select',
      {
        className: 'fm-input fm-select fm-script-model-select',
        value: chosenKey,
        disabled: models.loading || store.ai.status.unavailable,
        onChange: (event) => {
          const value = event.target.value
          if (!value) {
            store.setScriptAssistantSelection(project.id, { provider: '', model: '', effort: '' })
            return
          }
          const parts = value.split('::')
          store.setScriptAssistantSelection(project.id, { provider: parts[0], model: parts[1], effort: '' })
        },
      },
      options,
    ),
    efforts.length
      ? h(
          'select',
          {
            className: 'fm-input fm-select fm-script-effort-select',
            value: selection.effort || '',
            title: T('script.effort'),
            onChange: (event) => store.setScriptAssistantSelection(project.id, { ...selection, effort: event.target.value }),
          },
          [h('option', { key: '__default', value: '' }, T('script.effortDefault'))].concat(
            efforts.map((effort) => h('option', { key: effort.id, value: effort.id }, effort.name || effort.id)),
          ),
        )
      : null,
    info.loading ? h('span', { className: 'fm-hint' }, T('script.modelInfoLoading')) : null,
    info.error ? h('span', { className: 'fm-script-error' }, info.error) : null,
    !info.loading && info.data && !info.data.reasoning
      ? h('span', { className: 'fm-hint' }, T('script.effortUnsupported'))
      : null,
  )
}

function ScriptChatCard({ project, store, activeSection, open, onToggle }) {
  const [question, setQuestion] = useState('')
  const scratch = store.script
  const assist = scratch.assist
  const script = project.stages.script
  const activeId = activeSection ? activeSection.id : ''
  const messages = (script.assistant.messages || []).filter((message) => message.sectionId === activeId)
  const messageGroups = fmScriptMessageGroups(messages)
  const orderedMessages = []
  for (const group of messageGroups.slice().reverse()) {
    for (const message of group) orderedMessages.push(message)
  }
  const newestAssistantId = [...messages].reverse().find((message) => message.role === 'assistant')?.id
  const listRef = useRef(null)
  const streaming = assist.running && assist.sectionId === activeId
  useEffect(() => {
    const el = listRef.current
    if (!el) return
    // 最新在上：如果用户本来就在顶部，新回复插入后保持在顶部；往上翻旧消息时不强行拽回。
    if (el.scrollTop < 80) el.scrollTop = 0
  }, [messages.length, streaming])
  const autoCheck = script.assistant.autoCheck === true
  const webOn = script.assistant.webSearch !== false
  const webAvailable = store.ai.status.checked ? store.ai.status.webSearch : true
  const runningOther = assist.running && assist.sectionId !== activeId
  const runningSection = runningOther
    ? (project.stages.outline.sections || []).find((section) => section.id === assist.sectionId)
    : null
  const ask = (mode, text) => {
    if (!activeSection || streaming) return false
    store.askScriptAssistant(project.id, { sectionId: activeSection.id, mode, question: text || '' })
    return true
  }
  // 文案页不再改大纲：把结构性意见带回大纲阶段处理。
  const goOutline = () => {
    store.updateProject(project.id, T('stage.outline'), (draft) => {
      draft.stage = 'outline'
    })
  }
  const send = () => {
    const text = question.trim()
    if (!text || streaming) return
    ask('ask', text)
    setQuestion('')
  }
  const quick = [
    ['script.quick.hook', 'script.quick.hook.q'],
    ['script.quick.plain', 'script.quick.plain.q'],
    ['script.quick.trim', 'script.quick.trim.q'],
    ['script.quick.counter', 'script.quick.counter.q'],
  ]
  return h(
    'div',
    { className: 'fm-script-card fm-script-chat' + (open ? '' : ' is-collapsed') },
    h(
      'div',
      { className: 'fm-script-card-head' },
      h(
        'div',
        { className: 'fm-script-card-titles' },
        h('h3', null, T('script.sideAssistant')),
        h(
          'span',
          { className: 'fm-hint' },
          activeSection
            ? `${T('script.chatSectionHint')} · ${String(activeSection.title || T('script.untitledSection')).slice(0, 30)}`
            : T('script.assistantHint'),
        ),
      ),
      h(
        'div',
        { className: 'fm-script-card-tools' },
        h(IconBtn, {
          icon: open ? 'chevronDown' : 'chevronRight',
          size: 14,
          title: open ? T('script.collapse') : T('script.expand'),
          onClick: onToggle,
        }),
        h(IconBtn, {
          icon: 'trash',
          size: 14,
          title: T('script.clearChat'),
          disabled: streaming || !messages.length,
          onClick: () => store.clearScriptChat(project.id, activeId),
        }),
      ),
    ),
    h(ScriptAssistantModelBar, { project, store }),
    runningOther
      ? h(
          'div',
          { className: 'fm-script-running-other' },
          h('span', null, T('script.runningOther', { title: runningSection ? runningSection.title : T('script.untitledSection') })),
          h(Btn, { size: 'sm', icon: 'close', onClick: () => store.cancelScriptAssist() }, T('script.stop')),
        )
      : null,
    h(
      'div',
      { className: 'fm-script-quickbar' },
      h(
        Btn,
        { size: 'sm', icon: 'star', variant: 'primary', disabled: streaming || !activeSection, onClick: () => ask('review', '') },
        T('script.reviewSection'),
      ),
      h(
        Btn,
        { size: 'sm', icon: 'check', disabled: streaming || !activeSection, onClick: () => ask('evidence', '') },
        T('script.checkEvidence'),
      ),
      h(
        Btn,
        { size: 'sm', icon: 'more', disabled: streaming || !activeSection, onClick: () => ask('organize', '') },
        T('script.organizeThoughts'),
      ),
      h(
        Btn,
        {
          size: 'sm',
          icon: 'script',
          title: T('script.adjustOutlineHint'),
          onClick: goOutline,
        },
        T('script.adjustOutline'),
      ),
      h(
        'button',
        {
          type: 'button',
          className: 'fm-script-auto' + (autoCheck ? ' is-active' : ''),
          title: T('script.autoCheckHint'),
          onClick: () =>
            store.updateProject(project.id, T('script.autoCheck'), (draft) => {
              draft.stages.script.assistant.autoCheck = !autoCheck
            }),
        },
        h('i', { className: 'fm-script-auto-dot' }),
        T('script.autoCheck'),
      ),
      h(
        'button',
        {
          type: 'button',
          className: 'fm-script-auto fm-script-web' + (webOn ? ' is-active' : ''),
          title: webAvailable ? T('script.webSearchHint') : T('script.webUnavailable'),
          disabled: !webAvailable,
          onClick: () =>
            store.updateProject(project.id, T('script.webSearch'), (draft) => {
              draft.stages.script.assistant.webSearch = !webOn
            }),
        },
        h('i', { className: 'fm-script-auto-dot' }),
        T('script.webSearch'),
      ),
    ),
    h(
      'div',
      { className: 'fm-script-quicktips' },
      quick.map(([label, questionKey]) =>
        h(
          'button',
          {
            type: 'button',
            className: 'fm-script-quicktip',
            key: label,
            disabled: streaming || !activeSection,
            onClick: () => ask('ask', T(questionKey)),
          },
          T(label),
        ),
      ),
    ),
    h(
      'div',
      { className: 'fm-script-messages', ref: listRef },
      !messages.length && !streaming
        ? h('p', { className: 'fm-hint fm-script-chat-empty' }, T('script.assistantEmpty'))
        : null,
      orderedMessages.map((message, index) => {
        if (message.role === 'user') {
          return h(
            'div',
            { className: 'fm-script-msg is-user', key: message.id || index },
            h('div', { className: 'fm-script-msg-role' }, T(message.mode === 'rewrite' ? 'script.rewriteSelected' : 'script.you')),
            h(
              'p',
              { className: 'fm-script-msg-text' },
              message.mode === 'rewrite'
                ? `${T('script.rewriteSelected')}：${message.text || ''}`
                : message.text || T(message.mode === 'evidence' ? 'script.checkEvidence' : 'script.reviewSection'),
            ),
          )
        }
        const isLast = message.role === 'assistant'
          && (message.id ? message.id === newestAssistantId : index === orderedMessages.length - 1)
        return h(
          'div',
          { className: 'fm-script-msg is-assistant', key: message.id || index },
          h(
            'div',
            { className: 'fm-script-msg-role' },
            h('span', null, T('script.assistant')),
            message.model ? h('span', { className: 'fm-hint' }, message.model) : null,
            message.at ? h('span', { className: 'fm-hint' }, fmFormatTime(message.at)) : null,
          ),
          message.reasoning
            ? h(
                'details',
                { className: 'fm-cot', open: isLast },
                h(
                  'summary',
                  null,
                  h('span', null, T('script.reasoning')),
                  h('span', { className: 'fm-hint' }, T('script.reasoningChars', { n: fmInt(message.reasoning.length) })),
                ),
                h('div', { className: 'fm-cot-note' }, T('script.reasoningNote')),
                h('pre', { className: 'fm-cot-text' }, message.reasoning),
              )
            : null,
          h('div', { className: 'fm-md fm-script-msg-body' }, fmMdRender(message.text)),
          h(
            'div',
            { className: 'fm-script-msg-actions' },
            h(
              Btn,
              {
                size: 'sm',
                icon: 'copy',
                onClick: () => fmCopyText(message.text || '').then(() => store.toast({ text: T('toast.copied'), kind: 'info' })),
              },
              T('action.copy'),
            ),
            message.mode === 'rewrite' && message.target
              ? h(
                  Btn,
                  {
                    size: 'sm',
                    variant: 'primary',
                    icon: 'check',
                    onClick: () => fmApplyRewrite(store, project.id, message),
                  },
                  T('script.applyRewrite'),
                )
              : null,
          ),
          (message.refs || []).length
            ? h(
                'div',
                { className: 'fm-script-msg-refs' },
                h('span', { className: 'fm-kv-label' }, T('script.usedRefs')),
                message.refs.map((ref, refIndex) =>
                  h('span', { className: 'fm-tag', key: refIndex, title: ref.title || '' }, ref.code || ref.title || ref.kind),
                ),
              )
            : null,
          (message.web || []).length
            ? h(
                'div',
                { className: 'fm-script-webrefs' },
                h('span', { className: 'fm-kv-label' }, T('script.webSources')),
                message.web.map((ref, refIndex) =>
                  h(
                    'a',
                    {
                      key: ref.id || refIndex,
                      className: 'fm-script-webref',
                      href: ref.url,
                      target: '_blank',
                      rel: 'noopener noreferrer',
                      title: ref.snippet || ref.url,
                    },
                    `${ref.id || `W${refIndex + 1}`} ${ref.title || ref.url}`,
                  ),
                ),
              )
            : null,
          message.usage
            ? h(
                'div',
                { className: 'fm-script-msg-usage' },
                `${fmInt(message.usage.outputTokens || 0)} tokens`,
                message.elapsedMs ? ` · ${(message.elapsedMs / 1000).toFixed(1)}s` : '',
              )
            : null,
        )
      }),
      streaming
        ? h(
            'div',
            { className: 'fm-script-msg is-assistant is-streaming' },
            h(
              'div',
              { className: 'fm-script-msg-role' },
              h('span', null, assist.auto ? T('script.autoReview') : T('script.assistant')),
              h('span', { className: 'fm-hint' }, T('script.thinking')),
              h(IconBtn, { icon: 'close', size: 13, title: T('script.stop'), onClick: () => store.cancelScriptAssist() }),
            ),
            assist.web && assist.web.status === 'start'
              ? h(
                  'div',
                  { className: 'fm-script-webstatus' },
                  h('i', { className: 'fm-spinner' }),
                  h('span', null, T('script.searchingWeb', { q: (assist.web.queries || []).join(' / ') || '…' })),
                )
              : assist.web && assist.web.status === 'done'
                ? h(
                    'div',
                    { className: 'fm-script-webstatus is-done' },
                    h('span', null, T('script.webFound', { n: (assist.web.sources || []).length })),
                    assist.web.skipped && !(assist.web.sources || []).length
                      ? h('span', { className: 'fm-hint' }, T('script.webFailed', { msg: assist.web.skipped }))
                      : null,
                  )
                : null,
            assist.reasoning
              ? h(
                  'details',
                  { className: 'fm-cot is-live', open: true },
                  h(
                    'summary',
                    null,
                    h('span', null, T('script.reasoning')),
                    h('span', { className: 'fm-hint' }, T('script.reasoningChars', { n: fmInt(assist.reasoning.length) })),
                  ),
                  h('div', { className: 'fm-cot-note' }, T('script.reasoningNote')),
                  h('pre', { className: 'fm-cot-text' }, assist.reasoning),
                )
              : h('div', { className: 'fm-script-thinking' }, h('i', { className: 'fm-spinner' }), h('span', null, T('script.thinking'))),
            assist.text ? h('div', { className: 'fm-md fm-script-msg-body' }, fmMdRender(assist.text)) : null,
          )
        : null,
      !streaming && assist.error && assist.sectionId === activeId && (assist.reasoning || assist.text)
        ? h(
            'div',
            { className: 'fm-script-msg is-assistant' },
            assist.reasoning
              ? h(
                  'details',
                  { className: 'fm-cot', open: true },
                  h(
                    'summary',
                    null,
                    h('span', null, T('script.reasoning')),
                    h('span', { className: 'fm-hint' }, T('script.reasoningChars', { n: fmInt(assist.reasoning.length) })),
                  ),
                  h('pre', { className: 'fm-cot-text' }, assist.reasoning),
                )
              : null,
            assist.text ? h('div', { className: 'fm-md fm-script-msg-body' }, fmMdRender(assist.text)) : null,
          )
        : null,
      !streaming && assist.error && assist.sectionId === activeId
        ? h(
            'div',
            { className: 'fm-ai-error' },
            h('div', { className: 'fm-alert' }, T('script.assistFailed') + '：' + assist.error),
            h(
              'div',
              { className: 'fm-error-model' },
              h('span', { className: 'fm-hint' }, T('script.errorHint')),
              h(Btn, { size: 'sm', icon: 'refresh', onClick: () => ask('review', '') }, T('action.retry')),
            ),
          )
        : null,
      !streaming && assist.cancelled && assist.text && assist.sectionId === activeId
        ? h('p', { className: 'fm-hint' }, T('script.cancelled') + '：' + assist.text.slice(-80))
        : null,
    ),
    h(
      'div',
      { className: 'fm-script-chat-input' },
      h('textarea', {
        className: 'fm-input fm-textarea',
        rows: 2,
        value: question,
        placeholder: T('script.askPh'),
        disabled: !activeSection,
        onChange: (event) => setQuestion(event.target.value),
        onKeyDown: (event) => {
          if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent?.isComposing && !event.isComposing) {
            event.preventDefault()
            send()
          }
        },
      }),
      h(
        Btn,
        {
          variant: 'primary',
          icon: 'play',
          disabled: streaming || !question.trim() || !activeSection,
          onClick: send,
        },
        T('script.send'),
      ),
    ),
  )
}

/* ---------------- 根组件 ---------------- */

function ScriptNavItem({ section, index, active, words, onClick }) {
  const target = fmNum(section.targetChars)
  const status = section.status || 'open'
  return h(
    'button',
    {
      type: 'button',
      className: 'fm-script-nav-item' + (active ? ' is-active' : '') + ' is-' + status,
      title: section.brief || section.title || '',
      onClick,
    },
    h('span', { className: 'fm-script-nav-no' }, String(index + 1).padStart(2, '0')),
    h(
      'span',
      { className: 'fm-script-nav-main' },
      h('span', { className: 'fm-script-nav-title' }, section.title || T('script.untitledSection')),
      h(
        'span',
        { className: 'fm-script-nav-meta' },
        h('i', { className: 'fm-script-nav-dot' }),
        h('span', null, T('script.kind.' + (section.kind || 'question'))),
        h(
          'span',
          { className: 'fm-script-nav-chars' + (words >= target && target ? ' is-done' : '') },
          target ? T('script.navChars', { n: fmInt(words), target: fmInt(target) }) : T('script.navCharsNoTarget', { n: fmInt(words) }),
        ),
      ),
    ),
  )
}

function ScriptEditor({ project, store }) {
  const script = project.stages.script
  const outline = project.stages.outline || {}
  const sections = (outline.sections || []).filter((section) => section && section.status !== 'cut')
  const [activeId, setActiveId] = useState(sections[0] ? sections[0].id : '')
  const [sideOpen, setSideOpen] = useState({ context: true, chat: true })
  const lastAutoRef = useRef('')
  const toggleSide = (key) => setSideOpen((prev) => ({ ...prev, [key]: !prev[key] }))
  const sectionIds = sections.map((section) => section.id).join(',')
  const activeIndex = Math.max(0, sections.findIndex((section) => section.id === activeId))
  const activeSection = sections.find((section) => section.id === activeId) || sections[0] || null
  const activeDraft = activeSection ? fmScriptDraft(script, activeSection.id) : null
  const activeText = activeDraft ? String(activeDraft.text || '') : ''
  const sectionSig = activeSection
    ? [
        activeSection.id,
        activeSection.title,
        activeSection.brief,
        (activeSection.keyPoints || []).join('|'),
        (activeSection.refs || []).join(','),
      ].join('\u0001')
    : ''
  const words = fmWordCount(project)
  const targetTotal = sections.reduce((total, section) => total + fmNum(section.targetChars), 0)
  const patch = fmProjectPatcher(store, project.id)
  const assist = store.script.assist
  const contextQuery = store.script.context.query || ''
  const outlineStats = fmOutlineStats(project)

  useEffect(() => {
    if (!sections.length) {
      setActiveId('')
      return
    }
    if (!sections.some((section) => section.id === activeId)) setActiveId(sections[0].id)
  }, [project.id, sectionIds])

  useEffect(() => {
    if (!store.ai.status.checked) store.refreshAiStatus()
    if (!store.ai.models.loaded && !store.ai.models.loading) store.refreshAiModels()
    store.refreshScriptModelInfo(project.id)
    // 切期时清掉上一期的资料搜索结果，避免把 A 期的搜索词带进 B 期。
    store.setScript({
      context: { ...store.script.context, sectionId: '', query: '', refs: [], stats: null, loading: true },
    })
  }, [project.id])

  // 相关资料跟随当前小节：停笔 2.5 秒才检索一次，避免边写边刷新闪烁；想立刻更新点刷新按钮。
  useEffect(() => {
    const sectionId = activeSection ? activeSection.id : ''
    const timer = setTimeout(() => {
      store.refreshScriptContext(project.id, sectionId, activeSection ? activeText : '', contextQuery)
    }, 2500)
    return () => clearTimeout(timer)
  }, [project.id, sectionSig, activeText, contextQuery])

  // 停笔自动检查：默认关闭；开启后同一段文字只自动查一次。
  useEffect(() => {
    if (!script.assistant.autoCheck || !activeSection || assist.running) return undefined
    const text = activeText.trim()
    if (text.length < 30) return undefined
    const hash = `${activeSection.id}:${text.length}:${text.slice(0, 24)}:${text.slice(-24)}`
    if (lastAutoRef.current === hash) return undefined
    const timer = setTimeout(() => {
      lastAutoRef.current = hash
      store.askScriptAssistant(project.id, { sectionId: activeSection.id, mode: 'review', auto: true })
    }, 12000)
    return () => clearTimeout(timer)
  }, [script.assistant.autoCheck, activeSection ? activeSection.id : '', activeText, assist.running])

  const askFor = (mode, sectionId, selection) => {
    store.askScriptAssistant(project.id, { sectionId, mode, selection })
  }
  const goOutline = () =>
    store.updateProject(project.id, T('stage.outline'), (draft) => {
      draft.stage = 'outline'
    })
  const goNext = () => {
    const next = sections[Math.min(activeIndex + 1, sections.length - 1)]
    if (next) setActiveId(next.id)
  }
  const goPrev = () => {
    const prev = sections[Math.max(activeIndex - 1, 0)]
    if (prev) setActiveId(prev.id)
  }

  const ids = new Set(sections.map((section) => section.id))
  const orphans = (script.drafts || []).filter((draft) => draft.outlineId && !ids.has(draft.outlineId))

  return h(
    'div',
    { className: 'fm-stage fm-script' },
    h(
      'div',
      { className: 'fm-script-bar' },
      h(
        'div',
        { className: 'fm-script-stat' },
        h('strong', null, T('script.words', { n: fmInt(words) })),
        h('span', { className: 'fm-hint' }, T('script.navSummary', { n: sections.length, target: fmInt(targetTotal), refs: outlineStats.refs })),
      ),
      h(
        'div',
        { className: 'fm-script-bar-actions' },
        h('span', { className: 'fm-hint' }, T('script.targetMinutes')),
        h(Input, {
          type: 'number',
          className: 'fm-input-narrow',
          value: script.targetMinutes || '',
          onChange: (value) =>
            patch('typing', (draft) => {
              draft.stages.script.targetMinutes = Number(value) || 0
            }),
        }),
        h(AiModelPicker, { store }),
        h(Btn, { size: 'sm', icon: 'script', onClick: goOutline }, T('script.toOutline')),
      ),
    ),
    sections.length
      ? h(
          'div',
          { className: 'fm-script-layout fm-script-layout-v2' },
          h(
            'nav',
            { className: 'fm-script-nav', 'aria-label': T('script.navTitle') },
            h(
              'div',
              { className: 'fm-script-nav-head' },
              h('strong', null, T('script.navTitle')),
              h('span', { className: 'fm-hint' }, T('script.navHint')),
            ),
            h(
              'div',
              { className: 'fm-script-nav-list' },
              sections.map((section, index) =>
                h(ScriptNavItem, {
                  key: section.id,
                  section,
                  index,
                  active: activeSection && activeSection.id === section.id,
                  words: fmScriptSectionWords(script, section.id),
                  onClick: () => setActiveId(section.id),
                }),
              ),
            ),
            h(
              'div',
              { className: 'fm-script-nav-foot' },
              h(Btn, { size: 'sm', icon: 'plus', onClick: goOutline }, T('script.addInOutline')),
              h(
                'span',
                { className: 'fm-hint' },
                T('script.navProgress', { n: fmProjectProgress(project).done, total: fmProjectProgress(project).total }),
              ),
            ),
          ),
          h(
            'div',
            { className: 'fm-script-main fm-script-write' },
            activeSection
              ? h(ScriptWritingSection, {
                  key: activeSection.id,
                  project,
                  store,
                  section: activeSection,
                  index: activeIndex,
                  active: true,
                  onActivate: setActiveId,
                  onAsk: askFor,
                })
              : null,
            h(
              'div',
              { className: 'fm-script-write-nav' },
              h(
                Btn,
                { size: 'sm', icon: 'chevronLeft', disabled: activeIndex <= 0, onClick: goPrev },
                T('script.prevSection'),
              ),
              h('span', { className: 'fm-hint' }, `${activeIndex + 1} / ${sections.length}`),
              h(
                Btn,
                { size: 'sm', icon: 'chevronRight', disabled: activeIndex >= sections.length - 1, onClick: goNext },
                T('script.nextSection'),
              ),
            ),
            orphans.length
              ? h(
                  'div',
                  { className: 'fm-block fm-script-orphans' },
                  h(SectionHead, { title: T('script.orphanTitle'), hint: T('script.orphanHint') }),
                  orphans.map((draft) =>
                    h(
                      'div',
                      { className: 'fm-script-orphan', key: draft.id },
                      h('p', null, String(draft.text || '').slice(0, 220) || T('misc.none')),
                      h(
                        'div',
                        { className: 'fm-script-orphan-actions' },
                        h(
                          Btn,
                          {
                            size: 'sm',
                            icon: 'copy',
                            onClick: () => fmCopyText(draft.text || '').then(() => store.toast({ text: T('toast.copied'), kind: 'info' })),
                          },
                          T('action.copy'),
                        ),
                        h(IconBtn, {
                          icon: 'trash',
                          size: 14,
                          danger: true,
                          title: T('script.orphanDelete'),
                          onClick: () =>
                            patch(T('script.orphanDelete'), (draftProject) => {
                              draftProject.stages.script.drafts = draftProject.stages.script.drafts.filter((row) => row.id !== draft.id)
                            }),
                        }),
                      ),
                    ),
                  ),
                )
              : null,
            h(
              'div',
              { className: 'fm-block' },
              h(Field, { label: T('script.notes') }, h(TextArea, {
                value: script.notes,
                rows: 2,
                placeholder: T('script.notes.ph'),
                onChange: (value) =>
                  patch('typing', (draft) => {
                    draft.stages.script.notes = value
                  }),
              })),
            ),
          ),
          h(
            'aside',
            { className: 'fm-script-side' },
            h(ScriptContextCard, {
              project,
              store,
              activeSection,
              open: sideOpen.context,
              onToggle: () => toggleSide('context'),
            }),
            h(ScriptChatCard, {
              project,
              store,
              activeSection,
              open: sideOpen.chat,
              onToggle: () => toggleSide('chat'),
            }),
          ),
        )
      : h(
          'div',
          { className: 'fm-script-empty-outline' },
          h(EmptyState, {
            title: T('script.needOutlineTitle'),
            body: T('script.needOutlineBody'),
            actions: h(
              'div',
              { className: 'fm-empty-actions' },
              h(Btn, { variant: 'primary', icon: 'script', onClick: goOutline }, T('script.goOutline')),
            ),
          }),
        ),
  )
}

/* ===== 57-storyboard.js ===== */
/* 分镜阶段（0.6.0）：小节分组 + 镜头组列表 + 右侧详情（内容/数字/证据）+ 对齐/审计/导出。 */

function fmBoardWarningIndex(audit) {
  const byShot = {}
  const bySection = {}
  for (const row of (audit && audit.warnings) || []) {
    if (row.shotId) {
      if (!byShot[row.shotId]) byShot[row.shotId] = []
      byShot[row.shotId].push(row)
    } else if (row.sectionId) {
      if (!bySection[row.sectionId]) bySection[row.sectionId] = []
      bySection[row.sectionId].push(row)
    }
  }
  return { byShot, bySection }
}

function fmBoardWarningLabel(code) {
  return T('board.warn.' + code)
}

function fmBoardKindLabel(kind) {
  const item = FM_BOARD_KINDS.find((row) => row.value === kind)
  return item ? T(item.key) : kind || '-'
}

function fmBoardRouteLabel(route) {
  const item = FM_BOARD_ROUTES.find((row) => row.value === route)
  return item ? T(item.key) : route || '-'
}

function fmBoardNatureLabel(nature) {
  const item = FM_BOARD_NATURES.find((row) => row.value === nature)
  return item ? T(item.key) : nature || T('board.nature.none')
}

function fmBoardFindingMap(project) {
  const findings = (project.stages.research && project.stages.research.findings) || []
  const out = {}
  findings.forEach((row, index) => {
    out[`F${String(index + 1).padStart(2, '0')}`] = row
  })
  return out
}

function fmBoardCoverage(section, shots) {
  const length = String(section.text || '').length || 1
  const segments = []
  for (const shot of shots) {
    if (!shot.startChar && !shot.endChar) continue
    segments.push({
      id: shot.id,
      left: Math.max(0, Math.min(100, (shot.startChar / length) * 100)),
      width: Math.max(0.4, Math.min(100, ((shot.endChar - shot.startChar) / length) * 100)),
      kind: shot.kind,
    })
  }
  return segments
}

function fmBoardScreenSummary(shot) {
  const rows = []
  if (shot.onScreenText) rows.push(shot.onScreenText)
  else if (shot.numbers && shot.numbers.length) rows.push(shot.numbers.map((row) => row.display || `${row.value}${row.unit || ''}`).join(' / '))
  else if (shot.chart) rows.push(`${shot.chart.title || shot.chart.type}（${shot.chart.period || '期间未标'}）`)
  return rows.join(' · ')
}

function BoardChartPreview({ chart }) {
  if (!chart) return null
  if (chart.status === 'need_data') {
    return h('div', { className: 'fm-chart-preview is-empty' },
      h('strong', null, T('board.chart.needData')),
      h('p', null, chart.dataHint || T('board.chart.needDataHint')))
  }
  const data = Array.isArray(chart.data) ? chart.data : []
  if (!data.length) return h('div', { className: 'fm-chart-preview is-empty' }, T('board.chart.emptyPreview'))
  if (chart.type === 'stat') {
    const row = data[0]
    return h('div', { className: 'fm-chart-preview fm-chart-stat' },
      h('span', { className: 'fm-chart-stat-label' }, row.label || chart.title || ''),
      h('strong', { className: 'fm-chart-stat-value' }, row.display || `${row.value}${chart.unit || ''}`),
      h('span', { className: 'fm-chart-stat-meta' }, [chart.period, chart.source].filter(Boolean).join(' · ')))
  }
  if (chart.type === 'line') {
    const values = data.map((row) => Number(row.value) || 0)
    const min = Math.min(...values)
    const max = Math.max(...values)
    const span = max - min || 1
    const points = values.map((value, index) => {
      const x = data.length === 1 ? 0 : (index / (data.length - 1)) * 260
      const y = 90 - ((value - min) / span) * 70
      return `${Math.round(x)},${Math.round(y)}`
    }).join(' ')
    return h('div', { className: 'fm-chart-preview' },
      h('div', { className: 'fm-chart-title' }, chart.title || '', chart.unit ? `（${chart.unit}）` : ''),
      h('svg', { viewBox: '0 0 260 100', className: 'fm-chart-line' }, h('polyline', { points, fill: 'none' })),
      h('div', { className: 'fm-chart-axis' }, h('span', null, data[0].label || ''), h('span', null, data[data.length - 1].label || '')))
  }
  if (chart.type === 'table') {
    return h('div', { className: 'fm-chart-preview' },
      h('div', { className: 'fm-chart-title' }, chart.title || ''),
      h('table', { className: 'fm-chart-table' },
        h('tbody', null, data.map((row) => h('tr', { key: row.id },
          h('td', null, row.label || ''),
          h('td', null, row.display || `${row.value}${chart.unit || ''}`),
          h('td', null, row.note || ''))))))
  }
  const max = Math.max(...data.map((row) => Math.abs(Number(row.value) || 0)), 1)
  return h('div', { className: 'fm-chart-preview' },
    h('div', { className: 'fm-chart-title' }, chart.title || '', chart.period ? ` · ${chart.period}` : ''),
    data.map((row) => {
      const value = Number(row.value) || 0
      const width = Math.max(2, (Math.abs(value) / max) * 100)
      const classes = ['fm-chart-bar']
      if (chart.type === 'waterfall') classes.push('is-' + (row.kind || 'total'))
      return h('div', { className: 'fm-chart-bar-row', key: row.id },
        h('span', { className: 'fm-chart-bar-label' }, row.label || ''),
        h('span', { className: 'fm-chart-bar-track' }, h('span', { className: classes.join(' '), style: { width: width + '%' } })),
        h('span', { className: 'fm-chart-bar-value' }, row.display || `${row.value}${chart.unit || ''}`))
    }),
    h('div', { className: 'fm-chart-stat-meta' }, [chart.period, chart.source].filter(Boolean).join(' · ')))
}

function BoardNumbersEditor({ numbers, onChange }) {
  const rows = Array.isArray(numbers) ? numbers : []
  const update = (id, key, value) => {
    onChange(rows.map((row) => row.id === id ? { ...row, [key]: key === 'value' ? fmNumberValue(value) : value } : row))
  }
  return h('div', { className: 'fm-num-editor' },
    rows.length
      ? rows.map((row) => h('div', { className: 'fm-num-row', key: row.id },
          h(Input, { value: row.label, placeholder: T('board.num.label'), onChange: (value) => update(row.id, 'label', value) }),
          h(Input, { type: 'number', value: row.value || '', placeholder: T('board.num.value'), onChange: (value) => update(row.id, 'value', value) }),
          h(Input, { value: row.unit, placeholder: T('board.num.unit'), onChange: (value) => update(row.id, 'unit', value) }),
          h(Input, { value: row.period, placeholder: T('board.num.period'), onChange: (value) => update(row.id, 'period', value) }),
          h(Input, { value: row.display, placeholder: T('board.num.display'), onChange: (value) => update(row.id, 'display', value) }),
          h(Input, { value: row.evidence, placeholder: T('board.num.evidence'), onChange: (value) => update(row.id, 'evidence', value.toUpperCase()) }),
          h(IconBtn, { icon: 'trash', size: 14, danger: true, title: T('board.num.remove'), onClick: () => onChange(rows.filter((item) => item.id !== row.id)) })))
      : h('p', { className: 'fm-hint' }, T('board.num.empty')),
    h(Btn, {
      size: 'sm',
      icon: 'plus',
      onClick: () => onChange(rows.concat({ id: fmNewId('num'), label: '', value: 0, unit: '', period: '', display: '', evidence: '' })),
    }, T('board.num.add')))
}

function BoardChartEditor({ chart, onChange }) {
  const value = chart || null
  const update = (patch) => onChange({ ...(value || { type: 'stat', title: '', unit: '', period: '', source: '', status: 'ready', data: [], dataHint: '' }), ...patch })
  const updateData = (id, key, next) => {
    const data = (value && value.data ? value.data : []).map((row) => row.id === id ? { ...row, [key]: key === 'value' ? fmNumberValue(next) : next } : row)
    update({ data })
  }
  if (!value) {
    return h('div', { className: 'fm-chart-editor' },
      h('p', { className: 'fm-hint' }, T('board.chart.empty')),
      h(Btn, { size: 'sm', icon: 'chart', onClick: () => update({}) }, T('board.chart.add')))
  }
  return h('div', { className: 'fm-chart-editor' },
    h('div', { className: 'fm-form-grid fm-chart-fields' },
      h(Field, { label: T('board.chart.type') }, h(Select, {
        value: value.type,
        options: FM_BOARD_CHART_TYPES.map((item) => ({ value: item.value, label: T(item.key) })),
        onChange: (next) => update({ type: next }),
      })),
      h(Field, { label: T('board.chart.title') }, h(Input, { value: value.title, onChange: (next) => update({ title: next }) })),
      h(Field, { label: T('board.chart.unit') }, h(Input, { value: value.unit, onChange: (next) => update({ unit: next }) })),
      h(Field, { label: T('board.chart.period') }, h(Input, { value: value.period, onChange: (next) => update({ period: next }) })),
      h(Field, { label: T('board.chart.source') }, h(Input, { value: value.source, onChange: (next) => update({ source: next }) })),
      h(Field, { label: T('board.chart.status') }, h(Select, {
        value: value.status,
        options: [{ value: 'ready', label: T('board.chart.ready') }, { value: 'need_data', label: T('board.chart.needData') }],
        onChange: (next) => update({ status: next }),
      }))),
    (value.data || []).map((row) => h('div', { className: 'fm-chart-data-row', key: row.id },
      h(Input, { value: row.label, placeholder: T('board.chart.label'), onChange: (next) => updateData(row.id, 'label', next) }),
      h(Input, { type: 'number', value: row.value || '', placeholder: T('board.chart.value'), onChange: (next) => updateData(row.id, 'value', next) }),
      h(Input, { value: row.display, placeholder: T('board.chart.display'), onChange: (next) => updateData(row.id, 'display', next) }),
      value.type === 'waterfall'
        ? h(Select, {
            value: row.kind || 'total',
            options: [{ value: 'increase', label: T('board.chart.increase') }, { value: 'decrease', label: T('board.chart.decrease') }, { value: 'total', label: T('board.chart.total') }],
            onChange: (next) => updateData(row.id, 'kind', next),
          })
        : null,
      h(IconBtn, { icon: 'trash', size: 14, danger: true, title: T('board.chart.removePoint'), onClick: () => update({ data: (value.data || []).filter((item) => item.id !== row.id) }) }))),
    h('div', { className: 'fm-chart-actions' },
      h(Btn, { size: 'sm', icon: 'plus', onClick: () => update({ data: (value.data || []).concat({ id: fmNewId('pt'), label: '', value: 0, display: '', kind: '', note: '' }) }) }, T('board.chart.addPoint')),
      value.status === 'need_data'
        ? h(TextArea, { rows: 2, value: value.dataHint, placeholder: T('board.chart.dataHintPh'), onChange: (next) => update({ dataHint: next }) })
        : null),
    h(BoardChartPreview, { chart: value }),
    h(Btn, { size: 'sm', icon: 'trash', danger: true, onClick: () => onChange(null) }, T('board.chart.remove')))
}

function BoardShotDetail({ project, store, shot, warnings, tab, setTab }) {
  const patch = (label, mutate) =>
    store.updateProject(project.id, label, (draft) => {
      const target = draft.stages.board.shots.find((row) => row.id === shot.id)
      if (target) mutate(target, draft)
    })
  const set = (key, value, label) => patch(label || 'typing', (target) => {
    target[key] = value
  })
  const setTime = (key, textValue) => {
    patch(T('board.detail.time'), (target) => {
      target[key] = textValue
      const start = fmClockValue(target.timeIn)
      const end = fmClockValue(target.timeOut)
      if (start !== null && end !== null && end >= start) {
        target.seconds = Math.round((end - start) * 100) / 100
        target.timingSource = 'manual'
      }
    })
  }
  const copy = (text) => fmCopyText(text || '').then(() => store.toast({ text: T('toast.copied'), kind: 'info' }))
  const codeOptions = (rows) => rows.map((item) => ({ value: item.value, label: T(item.key) }))
  const warningsRows = Array.isArray(warnings) ? warnings : []
  return h('div', { className: 'fm-shot-detail' },
    h('div', { className: 'fm-shot-detail-head' },
      h('div', { className: 'fm-shot-detail-title' },
        h('strong', null, `${T('board.shot')} ${shot.no || ''}`),
        shot.code ? h('span', { className: 'fm-tag fm-tag-soft' }, shot.code) : null,
        warningsRows.length ? h('span', { className: 'fm-tag fm-tag-warn' }, T('board.warnCount', { n: warningsRows.length })) : null),
      h('div', { className: 'fm-shot-detail-times' },
        h(Input, { className: 'fm-shot-time', value: shot.timeIn, placeholder: '00:00.00', onChange: (value) => setTime('timeIn', value) }),
        h('span', null, '→'),
        h(Input, { className: 'fm-shot-time', value: shot.timeOut, placeholder: '00:00.00', onChange: (value) => setTime('timeOut', value) }),
        h('span', { className: 'fm-hint' }, `${fmNum(shot.seconds).toFixed(1)}s`),
        h(Select, {
          className: 'fm-shot-status',
          value: shot.status,
          options: codeOptions(FM_SHOT_STATUS),
          onChange: (value) => set('status', value, T('board.status')),
        }))),
    h('div', { className: 'fm-shot-detail-selects' },
      h(Select, { value: shot.kind, options: codeOptions(FM_BOARD_KINDS), onChange: (value) => patch(T('board.kind'), (target) => {
        target.kind = value
        const allowed = FM_BOARD_KIND_ROUTES[value] || []
        if (!allowed.includes(target.route)) target.route = allowed[0] || 'card'
      }) }),
      h(Select, { value: shot.route, options: codeOptions(FM_BOARD_ROUTES), onChange: (value) => set('route', value, T('board.route')) }),
      h(Select, { value: shot.evidenceNature || '', options: [{ value: '', label: T('board.nature.none') }].concat(codeOptions(FM_BOARD_NATURES)), onChange: (value) => set('evidenceNature', value, T('board.nature')) })),
    warningsRows.length
      ? h('div', { className: 'fm-shot-warnings' }, warningsRows.map((row) => h('div', { className: 'fm-shot-warning ' + (row.severity === 'high' ? 'is-high' : ''), key: row.code + row.token + row.shotId },
          h(Icon, { name: 'alert', size: 13 }),
          h('span', null, fmBoardWarningLabel(row.code) + (row.token ? `：${row.token}` : '') + (row.message ? `｜${row.message}` : '')))))
      : null,
    h('div', { className: 'fm-shot-tabs' },
      ['content', 'numbers', 'evidence'].map((key) => h(Btn, {
        key,
        size: 'sm',
        active: tab === key,
        onClick: () => setTab(key),
      }, T('board.tab.' + key)))),
    tab === 'content'
      ? h('div', { className: 'fm-shot-tab-body' },
          h(Field, { label: T('board.detail.narration') }, h(TextArea, { rows: 4, value: shot.narration, onChange: (value) => set('narration', value) })),
          h('p', { className: 'fm-hint' }, T('board.detail.narrationHint', { start: shot.startChar || 0, end: shot.endChar || 0 })),
          h(Field, { label: T('board.detail.visual') }, h(TextArea, { rows: 4, value: shot.visual, placeholder: T('board.detail.visualPh'), onChange: (value) => set('visual', value) })),
          h(Field, { label: T('board.detail.motion') }, h(TextArea, { rows: 2, value: shot.motion, onChange: (value) => set('motion', value) })),
          h(Field, { label: T('board.detail.audio') }, h(Input, { value: shot.audio, onChange: (value) => set('audio', value) })),
          h('div', { className: 'fm-form-grid' },
            h(Field, { label: T('board.detail.shotSize') }, h(Select, { value: shot.shotSize || '', options: [{ value: '', label: T('board.none') }].concat(codeOptions(FM_BOARD_SHOT_SIZES)), onChange: (value) => set('shotSize', value) })),
            h(Field, { label: T('board.detail.camera') }, h(Select, { value: shot.camera || '', options: [{ value: '', label: T('board.none') }].concat(codeOptions(FM_BOARD_CAMERAS)), onChange: (value) => set('camera', value) })),
            h(Field, { label: T('board.detail.visualGroup') }, h(Input, { value: shot.visualGroup, onChange: (value) => set('visualGroup', value) })),
            h(Field, { label: T('board.detail.note') }, h(Input, { value: shot.note, onChange: (value) => set('note', value) }))))
      : null,
    tab === 'numbers'
      ? h('div', { className: 'fm-shot-tab-body' },
          h(Field, { label: T('board.detail.onScreenText') }, h(TextArea, { rows: 3, value: shot.onScreenText, placeholder: T('board.detail.onScreenPh'), onChange: (value) => set('onScreenText', value) })),
          h(SectionHead, { title: T('board.detail.numbers'), hint: T('board.detail.numbersHint') }),
          h(BoardNumbersEditor, { numbers: shot.numbers, onChange: (value) => set('numbers', value, T('board.detail.numbers')) }),
          h(SectionHead, { title: T('board.detail.chart'), hint: T('board.detail.chartHint') }),
          h(BoardChartEditor, { chart: shot.chart, onChange: (value) => set('chart', value, T('board.detail.chart')) }))
      : null,
    tab === 'evidence'
      ? h('div', { className: 'fm-shot-tab-body' },
          h(Field, { label: T('board.detail.evidence') }, h(Input, {
            value: (shot.evidence || []).join('、'),
            placeholder: 'F01、M02',
            onChange: (value) => set('evidence', value.split(/[、,，\s]+/).map((code) => code.trim().toUpperCase()).filter(Boolean), T('board.detail.evidence')),
          })),
          h(Field, { label: T('board.detail.assetCodes') }, h(Input, {
            value: (shot.assetCodes || []).join('、'),
            placeholder: 'P01、B03',
            onChange: (value) => set('assetCodes', value.split(/[、,，\s]+/).map((code) => code.trim().toUpperCase()).filter(Boolean), T('board.detail.assetCodes')),
          })),
          h(Field, { label: T('board.detail.sourceNote') }, h(TextArea, { rows: 3, value: shot.sourceNote, placeholder: T('board.detail.sourceNotePh'), onChange: (value) => set('sourceNote', value) })),
          h(Field, { label: T('board.detail.prompt') }, h(TextArea, { rows: 5, value: shot.prompt, placeholder: T('board.detail.promptPh'), onChange: (value) => set('prompt', value) })),
          h(Field, { label: T('board.detail.negative') }, h(Input, { value: shot.negative, onChange: (value) => set('negative', value) })),
          h(Field, { label: T('board.detail.assetHint') }, h(TextArea, { rows: 2, value: shot.assetHint, placeholder: T('board.detail.assetHintPh'), onChange: (value) => set('assetHint', value) })),
          h('div', { className: 'fm-shot-copy-actions' },
            shot.prompt ? h(Btn, { size: 'sm', icon: 'copy', onClick: () => copy(shot.prompt) }, T('board.detail.copyPrompt')) : null,
            shot.assetHint ? h(Btn, { size: 'sm', icon: 'copy', onClick: () => copy(shot.assetHint) }, T('board.detail.copyAssetHint')) : null,
            h(Btn, { size: 'sm', icon: 'trash', danger: true, onClick: () => {
              patch(T('board.delete'), (target, draft) => {
                draft.stages.board.shots = draft.stages.board.shots.filter((row) => row.id !== shot.id)
                draft.stages.board.shots = fmNormalizeBoard(draft.stages.board).shots
              })
            } }, T('board.delete'))))
      : null,
  )
}

function BoardShotRow({ shot, active, warnings, onSelect, kindFiltered }) {
  const count = Array.isArray(warnings) ? warnings.length : 0
  return h('div', {
    role: 'button',
    tabIndex: 0,
    className: 'fm-shot-row' + (active ? ' is-active' : '') + (kindFiltered ? ' is-kind-hidden' : ''),
    onClick: onSelect,
    onKeyDown: (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        onSelect()
      }
    },
  },
    h('div', { className: 'fm-shot-row-top' },
      h('span', { className: 'fm-shot-row-no' }, String(shot.no || '').padStart(2, '0')),
      h('span', { className: 'fm-shot-row-time' }, shot.timeIn || '--:--'),
      h('span', { className: 'fm-tag fm-tag-kind is-' + (shot.kind || 'broll') }, fmBoardKindLabel(shot.kind)),
      h('span', { className: 'fm-tag fm-tag-soft' }, fmBoardRouteLabel(shot.route)),
      h('span', { className: 'fm-tag fm-tag-soft' }, fmBoardNatureLabel(shot.evidenceNature)),
      count ? h('span', { className: 'fm-shot-row-warn' }, h(Icon, { name: 'alert', size: 12 }), String(count)) : null,
      h('span', { className: 'fm-shot-row-status' }, shot.status)),
    h('p', { className: 'fm-shot-row-narration' }, shot.narration || T('board.detail.narrationEmpty')),
    h('p', { className: 'fm-shot-row-screen' }, fmBoardScreenSummary(shot) || T('board.detail.noScreen')))
}

function BoardSectionGroup({ project, store, group, selectedId, onSelect, shotWarnings, filter, generating, onToggleFeedback, feedbackOpen, feedback, setFeedback, onStartRefine, onGenerate }) {
  const section = group.section
  const findings = fmBoardFindingMap(project)
  const dataCodes = (section.evidence || []).filter((code) => findings[code] && String(findings[code].value || '').trim())
  const coverage = fmBoardCoverage(section, group.shots)
  const visibleShots = group.shots.filter((shot) => {
    if (filter === 'all') return true
    if (filter === 'warn') return (shotWarnings[shot.id] || []).length > 0
    return shot.kind === filter
  })
  const meta = group.meta || {}
  const audit = store.board.projectId === project.id ? store.board.audit : null
  const sectionWarnings = (audit && audit.warnings ? audit.warnings : [])
    .filter((row) => row.sectionId === section.id && !row.shotId)
  return h('div', { className: 'fm-board-section' },
    h('div', { className: 'fm-board-section-head' },
      h('div', { className: 'fm-board-section-title' },
        h('strong', null, `${section.index + 1}. ${section.title}`),
        h('span', { className: 'fm-tag fm-tag-soft' }, T('script.kind.' + section.kind)),
        h('span', { className: 'fm-hint' }, T('board.section.stats', { chars: section.chars, seconds: fmFormatClock(group.seconds, 1), shots: group.shots.length })),
        meta.coverage !== undefined
          ? h('span', { className: 'fm-hint' }, T('board.section.coverage', { pct: Math.round(fmNum(meta.coverage) * 100) }))
          : null,
        h('span', { className: 'fm-hint' }, T('board.timing.' + (meta.timingSource || section.timingSource)))),
      h('div', { className: 'fm-board-section-actions' },
        h(Btn, { size: 'sm', icon: 'plus', onClick: () => {
          const id = fmNewId('shot')
          store.updateProject(project.id, T('board.add'), (draft) => {
            const target = draft.stages.board
            target.shots.push(fmNormalizeBoardShot({
              id, sectionId: section.id, kind: 'broll', route: 'stock', visual: '', narration: '',
              status: '待制作', timingSource: 'estimate',
            }, target.shots.length))
            target.shots = fmNormalizeBoard(target).shots
          })
          onSelect(id)
        } }, T('board.section.addShot')),
        h(Btn, { size: 'sm', icon: 'refresh', disabled: generating || section.missing, onClick: () => onGenerate(section.id) }, T('board.section.generate')),
        h(Btn, { size: 'sm', icon: 'edit', disabled: section.missing, onClick: () => onToggleFeedback(section.id) }, T('board.section.refine')),
        group.shots.length
          ? h(IconBtn, { icon: 'trash', size: 14, danger: true, title: T('board.section.clear'), onClick: () => {
              fmConfirm(store, T('board.section.clearConfirm', { title: section.title }), () => {
                store.updateProject(project.id, T('board.section.clear'), (draft) => {
                  draft.stages.board.shots = draft.stages.board.shots.filter((shot) => shot.sectionId !== section.id)
                })
              })
            } })
          : null)),
    meta.plan ? h('p', { className: 'fm-board-section-plan' }, meta.plan) : null,
    h('div', { className: 'fm-coverage' }, coverage.map((row) => h('span', {
      key: row.id,
      className: 'fm-coverage-seg is-' + row.kind,
      style: { left: row.left + '%', width: row.width + '%' },
      title: T('board.section.jump'),
      onClick: () => onSelect(row.id),
    }))),
    sectionWarnings.length
      ? h('div', { className: 'fm-board-section-warnings' }, sectionWarnings.map((row) => h('span', { className: 'fm-tag fm-tag-warn', key: row.code + row.message }, fmBoardWarningLabel(row.code))))
      : null,
    dataCodes.length
      ? h('div', { className: 'fm-board-data-chips' }, dataCodes.map((code) => h('span', { className: 'fm-tag fm-tag-data', key: code }, `${code} ${findings[code].value}${findings[code].unit || ''}`)))
      : null,
    feedbackOpen
      ? h('div', { className: 'fm-board-feedback' },
          h(TextArea, { rows: 2, value: feedback, placeholder: T('board.section.feedbackPh'), onChange: setFeedback }),
          h(Btn, { size: 'sm', variant: 'primary', icon: 'refresh', disabled: generating, onClick: () => onStartRefine(section.id, true) }, T('board.section.refineStart')))
      : null,
    visibleShots.length
      ? visibleShots.map((shot) => h(BoardShotRow, {
          key: shot.id,
          shot,
          active: selectedId === shot.id,
          warnings: shotWarnings[shot.id] || [],
          onSelect: () => onSelect(shot.id),
        }))
      : h('p', { className: 'fm-board-section-empty' }, filter === 'all' ? T('board.section.noShots') : T('board.filter.none')))
}

function BoardHelp({ onClose }) {
  const routeKeys = { chart: 'chart', card: 'card', 'ai-image': 'aiImage', 'ai-video': 'aiVideo', stock: 'stock', archive: 'archive', screenshot: 'screenshot' }
  return h('div', { className: 'fm-board-help' },
    h('div', { className: 'fm-board-help-head' },
      h('strong', null, T('board.help.title')),
      h(Btn, { size: 'sm', icon: 'close', onClick: onClose }, T('action.close'))),
    h('div', { className: 'fm-board-help-grid' },
      h('div', null,
        h('strong', null, T('board.kind')),
        h('ul', null, FM_BOARD_KINDS.map((item) => h('li', { key: item.value }, `${T(item.key)}：${T('board.help.kind.' + item.value)}`)))),
      h('div', null,
        h('strong', null, T('board.route')),
        h('ul', null, FM_BOARD_ROUTES.map((item) => h('li', { key: item.value }, `${T(item.key)}：${T('board.help.route.' + routeKeys[item.value])}`)))),
      h('div', null,
        h('strong', null, T('board.nature')),
        h('ul', null, FM_BOARD_NATURES.map((item) => h('li', { key: item.value }, `${T(item.key)}：${T('board.help.nature.' + item.value)}`))))),
    h('p', { className: 'fm-hint' }, T('board.help.rules')))
}

function BoardHeader({ project, store, stats, audit, filter, setFilter, granularity, setGranularity, onGenerateAll, onGenerateMissing, onAlign, onAudit, onExport, onHelp }) {
  const summary = audit && audit.summary ? audit.summary : null
  const kinds = stats.kinds || {}
  return h('div', { className: 'fm-board-header' },
    h('div', { className: 'fm-board-header-stats' },
      h('strong', null, T('board.header.shots', { n: stats.shots })),
      h('span', { className: 'fm-hint' }, T('board.header.seconds', { time: fmFormatClock(stats.seconds, 1) })),
      h('span', { className: 'fm-hint' }, T('board.header.coverage', { pct: summary ? Math.round(fmNum(summary.coverage) * 100) : 0 })),
      summary && summary.offscreen ? h('span', { className: 'fm-tag fm-tag-warn' }, T('board.header.offscreen', { n: summary.offscreen })) : null,
      summary && summary.missingFindings ? h('span', { className: 'fm-tag fm-tag-warn' }, T('board.header.missingFindings', { n: summary.missingFindings })) : null,
      summary && summary.warnings ? h('span', { className: 'fm-tag fm-tag-soft' }, T('board.header.warnings', { n: summary.warnings })) : null),
    h('div', { className: 'fm-board-header-actions' },
      h('span', { className: 'fm-hint' }, T('board.granularity')),
      h(Select, {
        className: 'fm-input-narrow',
        value: granularity,
        options: FM_BOARD_GRANULARITIES.map((item) => ({ value: item.value, label: T(item.key) })),
        onChange: setGranularity,
      }),
      h(AiModelPicker, { store }),
      h(Btn, { size: 'sm', variant: 'primary', icon: 'refresh', disabled: store.board.generating, onClick: onGenerateMissing }, T('board.action.generateMissing')),
      h(Btn, { size: 'sm', icon: 'refresh', disabled: store.board.generating, onClick: onGenerateAll }, T('board.action.generateAll')),
      h(Btn, { size: 'sm', icon: 'clock', disabled: store.board.generating || store.board.auditLoading, onClick: onAlign }, T('board.action.align')),
      h(Btn, { size: 'sm', icon: 'check', disabled: store.board.auditLoading, onClick: onAudit }, T('board.action.audit')),
      h(Btn, { size: 'sm', icon: 'download', onClick: () => onExport('md') }, T('board.action.exportMd')),
      h(Btn, { size: 'sm', icon: 'download', onClick: () => onExport('csv') }, T('board.action.exportCsv')),
      h(Btn, { size: 'sm', icon: 'archive', onClick: () => onExport('save') }, T('board.action.saveFolder')),
      h(Btn, { size: 'sm', icon: 'info', onClick: onHelp }, T('board.help.button'))),
    h('div', { className: 'fm-board-filters' },
      h(Btn, { size: 'sm', active: filter === 'all', onClick: () => setFilter('all') }, T('board.filter.all')),
      h(Btn, { size: 'sm', active: filter === 'warn', onClick: () => setFilter('warn') }, T('board.filter.warn')),
      FM_BOARD_KINDS.filter((item) => kinds[item.value]).map((item) => h(Btn, {
        key: item.value,
        size: 'sm',
        active: filter === item.value,
        onClick: () => setFilter(filter === item.value ? 'all' : item.value),
      }, `${T(item.key)} ${kinds[item.value]}`))))
}

function StoryboardEditor({ project, store }) {
  const board = project.stages.board
  const groupsData = fmBoardGroups(project)
  const groups = groupsData.groups
  const stats = fmBoardStats(project)
  const audit = store.board.projectId === project.id ? store.board.audit : null
  const warningIndex = fmBoardWarningIndex(audit)
  const [selectedId, setSelectedId] = useState((board.shots[0] || {}).id || '')
  const [tab, setTab] = useState('content')
  const [filter, setFilter] = useState('all')
  const [feedbackSectionId, setFeedbackSectionId] = useState('')
  const [feedback, setFeedback] = useState('')
  const [granularity, setGranularity] = useState(board.timing.granularity || 'normal')
  const [helpOpen, setHelpOpen] = useState(false)
  const lastAuditKey = useRef('')
  const selected = board.shots.find((shot) => shot.id === selectedId) || null
  const hasScript = groups.some((group) => !group.section.missing && group.section.chars > 0)

  useEffect(() => {
    if (!store.board.projectId || store.board.projectId !== project.id) {
      store.setBoard({
        projectId: project.id,
        audit: null,
        auditError: '',
        progress: { done: 0, failed: 0, total: 0, current: '', sectionId: '' },
        failures: [],
        error: '',
      })
    }
    if (board.shots.length) store.refreshBoardAudit(project.id)
  }, [project.id])

  useEffect(() => {
    if (board.shots.length && !board.shots.some((shot) => shot.id === selectedId)) {
      setSelectedId(board.shots[0].id)
    }
  }, [board.shots, selectedId, project.id])

  // 内容改动后只刷新审计，不重排时间；1.5 秒防抖。
  useEffect(() => {
    if (!board.shots.length || store.board.generating) return undefined
    const key = JSON.stringify(board.shots.map((shot) => [
      shot.id, shot.narration, shot.onScreenText, shot.numbers, shot.chart,
      shot.evidence, shot.assetCodes, shot.visual, shot.kind, shot.route, shot.evidenceNature, shot.seconds,
    ]))
    if (lastAuditKey.current === key) return undefined
    const timer = setTimeout(() => {
      lastAuditKey.current = key
      store.planBoard(project.id, { align: false, silent: true })
    }, 1500)
    return () => clearTimeout(timer)
  }, [board.shots, store.board.generating])

  const targetSections = (mode) => {
    const list = groups.filter((group) => !group.section.missing && group.section.chars > 0)
    if (mode === 'missing') return list.filter((group) => !group.shots.length).map((group) => group.section.id)
    return list.map((group) => group.section.id)
  }
  const generate = (sectionIds, options) => {
    if (!sectionIds.length) {
      store.toast({ text: T('board.noTargets'), kind: 'warn' })
      return
    }
    store.generateBoard(project.id, { sectionIds, granularity, ...(options || {}) })
  }
  const generateAll = () => {
    const ids = targetSections('all')
    if (!ids.length) {
      store.toast({ text: T('board.needScript'), kind: 'warn' })
      return
    }
    if (board.shots.length) {
      fmConfirm(store, T('board.confirm.regenerate'), () => generate(ids, { mode: 'fresh' }))
    } else {
      generate(ids, { mode: 'fresh' })
    }
  }
  const startRefine = (sectionId, submit) => {
    if (!submit) {
      setFeedbackSectionId(feedbackSectionId === sectionId ? '' : sectionId)
      setFeedback('')
      return
    }
    const text = feedback.trim()
    if (!text) {
      store.toast({ text: T('board.needFeedback'), kind: 'warn' })
      return
    }
    generate([sectionId], { mode: 'refine', feedback: text })
    setFeedbackSectionId('')
    setFeedback('')
  }

  const changeGranularity = (value) => {
    setGranularity(value)
    store.updateProject(project.id, T('board.granularity'), (draft) => {
      draft.stages.board.timing.granularity = value
    })
  }
  const generating = store.board.generating
  const progress = store.board.progress
  const bannerText = board.timing.mode === 'voice'
    ? T('board.banner.voice', { time: fmFormatClock(board.timing.totalSeconds, 1) })
    : board.timing.mode === 'mixed'
      ? T('board.banner.mixed')
      : T('board.banner.estimate', { rate: board.timing.rate || 245 })
  const auditFresh = audit && audit.at && board.meta.audit && board.meta.audit.at === audit.at

  return h('div', { className: 'fm-stage fm-storyboard' },
    h(BoardHeader, {
      project, store, stats, audit, filter, setFilter, granularity, setGranularity: changeGranularity,
      onGenerateAll: generateAll,
      onGenerateMissing: () => generate(targetSections('missing'), { mode: 'fresh' }),
      onAlign: () => store.planBoard(project.id, { align: true }),
      onAudit: () => store.planBoard(project.id, { align: false }),
      onExport: (format) => store.exportBoard(project.id, format),
      onHelp: () => setHelpOpen((value) => !value),
    }),
    helpOpen ? h(BoardHelp, { onClose: () => setHelpOpen(false) }) : null,
    h('div', { className: 'fm-board-banner' },
      h(Icon, { name: 'info', size: 14 }),
      h('span', null, bannerText),
      auditFresh ? h('span', { className: 'fm-tag fm-tag-ok' }, T('board.banner.audited')) : null,
      audit && audit.stale && audit.stale.script ? h('span', { className: 'fm-tag fm-tag-warn' }, T('board.banner.staleScript')) : null,
      audit && audit.stale && audit.stale.voice ? h('span', { className: 'fm-tag fm-tag-warn' }, T('board.banner.staleVoice')) : null),
    generating
      ? h('div', { className: 'fm-board-progress' },
          h('strong', null, T('board.generate.progress', { done: progress.done, total: progress.total })),
          progress.current ? h('span', { className: 'fm-hint' }, progress.current) : null,
          h('span', { className: 'fm-board-progress-bar' }, h('span', { style: { width: `${progress.total ? Math.round((progress.done / progress.total) * 100) : 0}%` } })),
          h(Btn, { size: 'sm', icon: 'close', onClick: () => store.cancelBoardGeneration() }, T('board.action.cancel')))
      : null,
    store.board.error ? h('p', { className: 'fm-alert' }, store.board.error) : null,
    store.board.auditError ? h('p', { className: 'fm-alert' }, T('toast.error', { msg: store.board.auditError })) : null,
    store.board.exportNote ? h('p', { className: 'fm-hint' }, store.board.exportNote) : null,
    !hasScript
      ? h(EmptyState, {
          title: T('board.empty.noScript'),
          body: T('board.empty.noScriptBody'),
          actions: h(Btn, { variant: 'primary', icon: 'script', onClick: () => store.updateProject(project.id, T('stage.script'), (draft) => { draft.stage = 'script' }) }, T('board.empty.gotoScript')),
        })
      : h('div', { className: 'fm-storyboard-layout' },
          h('div', { className: 'fm-storyboard-list' },
            groups.map((group) => h(BoardSectionGroup, {
              key: group.section.id,
              project, store, group,
              selectedId,
              onSelect: setSelectedId,
              shotWarnings: warningIndex.byShot,
              filter,
              generating,
              onToggleFeedback: () => startRefine(group.section.id),
              feedbackOpen: feedbackSectionId === group.section.id,
              feedback,
              setFeedback,
              onStartRefine: (sectionId, submit) => startRefine(sectionId, submit),
              onGenerate: (sectionId) => generate([sectionId], { mode: 'fresh' }),
            })),
            groupsData.orphans.length
              ? h('div', { className: 'fm-board-section fm-board-orphans' },
                  h(SectionHead, { title: T('board.orphans'), hint: T('board.orphansHint') }),
                  groupsData.orphans.map((shot) => h(BoardShotRow, {
                    key: shot.id,
                    shot,
                    active: selectedId === shot.id,
                    warnings: warningIndex.byShot[shot.id] || [],
                    onSelect: () => setSelectedId(shot.id),
                  })))
              : null),
          h('div', { className: 'fm-storyboard-detail-pane' },
            selected
              ? h(BoardShotDetail, { key: selected.id, project, store, shot: selected, warnings: warningIndex.byShot[selected.id] || [], tab, setTab })
              : h(EmptyState, {
                  title: T('board.empty.noSelection'),
                  body: T('board.empty.noSelectionBody'),
                }))))
}

/* ===== 58-voice.js ===== */
/* 配音阶段（0.6.0）：配音稿 + 录音 + 按小节打点/时长。
   录音文件只在浏览器本地播放，不上传、不复制；只保存文件名、时长与时间点。 */

function fmVoiceScriptRows(project, script) {
  const rows = script && Array.isArray(script.sections) ? script.sections : fmScriptSections(project)
  const rate = fmNum(project.stages.board.timing.rate) || 245
  return rows.map((row, index) => ({
    id: row.id,
    index,
    title: row.title || `第 ${index + 1} 节`,
    kind: row.kind || 'question',
    chars: fmNum(row.chars),
    text: row.text || '',
    missing: row.missing === true || !String(row.text || '').trim(),
    estimatedSeconds: Math.round((fmNum(row.chars) / rate) * 60 * 100) / 100,
  }))
}

function fmVoiceWithStarts(rows) {
  let cursor = 0
  return rows.map((row) => {
    const start = cursor
    const end = start + fmNum(row.duration)
    cursor = end
    return { ...row, start, end }
  })
}

function fmVoiceSegmentFor(voice, sectionId) {
  return (voice.segments || []).find((row) => row.sectionId === sectionId) || null
}

/** 把 sections + segments 合成配音页的行；旧段没有 sectionId 时单独列出。 */
function fmVoiceRows(project, script) {
  const voice = project.stages.voice
  const rows = fmVoiceScriptRows(project, script)
  const mapped = rows.map((row) => {
    const seg = fmVoiceSegmentFor(voice, row.id)
    return {
      ...row,
      file: seg ? seg.file : '',
      start: seg ? fmNum(seg.startSeconds) : 0,
      end: seg ? fmNum(seg.endSeconds) : 0,
      duration: seg ? fmNum(seg.durationSeconds) : 0,
      note: seg ? seg.note : '',
    }
  })
  const ids = new Set(rows.map((row) => row.id))
  if (voice.mode === 'segments') {
    const withStarts = fmVoiceWithStarts(mapped)
    withStarts.forEach((row, index) => { mapped[index] = row })
  }
  const unassigned = (voice.segments || []).filter((seg) => !seg.sectionId || !ids.has(seg.sectionId))
  return { rows: mapped, unassigned }
}

function fmVoiceElapsed(rows, mode, audioDuration) {
  if (mode === 'single') {
    const last = rows.filter((row) => row.start > 0 || row.end > 0).slice(-1)[0]
    return Math.max(fmNum(audioDuration), last ? fmNum(last.end) : 0, rows.reduce((max, row) => Math.max(max, fmNum(row.end)), 0))
  }
  return rows.reduce((sum, row) => sum + fmNum(row.duration), 0)
}

function fmVoiceRowDurations(rows) {
  return rows.map((row, index) => {
    const next = rows[index + 1]
    const start = fmNum(row.start)
    let end = next && fmNum(next.start) > start ? fmNum(next.start) : fmNum(row.end)
    if (end < start) end = start
    return Math.round((end - start) * 100) / 100
  })
}

function fmVoiceDeltaText(seconds, estimate) {
  const value = Math.round((fmNum(seconds) - fmNum(estimate)) * 10) / 10
  if (Math.abs(value) < 0.1) return '0.0s'
  return `${value > 0 ? '+' : ''}${value.toFixed(1)}s`
}

function VoiceTimingRow({ row, index, mode, audioCurrent, audioDuration, onChange, onMark, onPlay, onPickFile }) {
  const delta = fmVoiceDeltaText(row.duration, row.estimatedSeconds)
  const readDuration = (event) => {
    const file = event.target.files && event.target.files[0]
    if (file) onPickFile(index, file)
    event.target.value = ''
  }
  return h(
    'div',
    { className: 'fm-voice-row' + (row.missing ? ' is-missing' : '') },
    h(
      'div',
      { className: 'fm-voice-row-title' },
      h('span', { className: 'fm-voice-row-no' }, String(index + 1).padStart(2, '0')),
      h('strong', { title: row.title }, row.title),
      row.missing ? h('span', { className: 'fm-tag fm-tag-warn' }, T('voice.missing')) : null,
    ),
    h(
      'div',
      { className: 'fm-voice-row-meta' },
      h('span', { className: 'fm-hint' }, T('voice.chars', { n: row.chars })),
      h('span', { className: 'fm-hint' }, T('voice.estimate', { time: fmFormatClock(row.estimatedSeconds, 1) })),
      h('span', { className: 'fm-hint ' + (delta.startsWith('+') ? 'is-over' : '') }, T('voice.delta', { value: delta })),
    ),
    h(
      'div',
      { className: 'fm-voice-row-inputs' },
      mode === 'single'
        ? h(Input, {
            className: 'fm-voice-time',
            value: fmFormatClock(row.start),
            placeholder: '00:00.00',
            onChange: (value) => onChange(index, 'start', fmClockValue(value) || 0),
          })
        : h('span', { className: 'fm-voice-time-read' }, fmFormatClock(row.start, 1)),
      mode === 'single' ? h('span', { className: 'fm-voice-dash' }, '→') : null,
      mode === 'single'
        ? h(Input, {
            className: 'fm-voice-time',
            value: fmFormatClock(row.end),
            placeholder: '00:00.00',
            onChange: (value) => onChange(index, 'end', fmClockValue(value) || 0),
          })
        : null,
      h(Input, {
        className: 'fm-voice-seconds',
        type: 'number',
        value: row.duration || '',
        placeholder: T('voice.seconds'),
        onChange: (value) => onChange(index, 'duration', Math.max(0, Number(value) || 0)),
      }),
      mode === 'segments'
        ? h(
            'label',
            { className: 'fm-voice-file-btn', title: T('voice.pickAudio') },
            h(Icon, { name: 'audio', size: 14 }),
            row.file ? h('span', { className: 'fm-voice-file-name', title: row.file }, row.file) : h('span', null, T('voice.pickAudio')),
            h('input', { type: 'file', accept: 'audio/*,video/*', onChange: readDuration }),
          )
        : h(
            'div',
            { className: 'fm-voice-row-actions' },
            h(Btn, { size: 'sm', icon: 'clock', onClick: () => onMark(index) }, T('voice.markStart')),
            row.start > 0 || row.end > 0
              ? h(Btn, { size: 'sm', icon: 'play', onClick: () => onPlay(row.start) }, T('voice.playFrom'))
              : null,
          ),
    ),
    h('div', { className: 'fm-voice-row-time' }, T('voice.currentTime', { time: fmFormatClock(audioCurrent, 1), total: fmFormatClock(audioDuration, 1) })),
  )
}

function VoiceEditor({ project, store }) {
  const patch = fmProjectPatcher(store, project.id)
  const voice = project.stages.voice
  const scriptState = store.voice.projectId === project.id ? store.voice : null
  const [audio, setAudio] = useState({ name: '', url: '', duration: 0, current: 0 })
  const audioRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [mode, setMode] = useState(voice.mode || (voice.audioName ? 'single' : 'segments'))
  const [draftRows, setDraftRows] = useState(null)
  const script = scriptState ? scriptState.script : null
  const rowsSource = fmVoiceRows(project, script)
  const rows = draftRows !== null ? draftRows : rowsSource.rows
  const totalMarked = mode === 'single'
    ? fmVoiceElapsed(rows, mode, audio.duration || voice.audioDuration)
    : rows.reduce((sum, row) => sum + fmNum(row.duration), 0)
  const estimatedTotal = rows.reduce((sum, row) => sum + fmNum(row.estimatedSeconds), 0)
  const scriptKey = [
    (project.stages.outline && project.stages.outline.at) || '',
    ...(project.stages.script.drafts || []).map((draft) => `${draft.id}:${String(draft.text || '').length}:${draft.updatedAt || ''}`),
  ].join('|')

  useEffect(() => {
    if (!store.voice.loading && (!store.voice.script || store.voice.projectId !== project.id)) {
      store.refreshVoiceScript(project.id, { silent: true })
    }
  }, [project.id])

  // 文案在其他页改过：回到配音页时重新拉一次，才能显示「稿件已改」和新的字数。
  useEffect(() => {
    if (store.voice.projectId === project.id && store.voice.script) {
      store.refreshVoiceScript(project.id, { silent: true, force: true })
    }
  }, [scriptKey, project.id])

  useEffect(() => () => {
    if (audio.url) URL.revokeObjectURL(audio.url)
  }, [audio.url])

  useEffect(() => {
    setDraftRows(null)
    setMode(project.stages.voice.mode || (project.stages.voice.audioName ? 'single' : 'segments'))
  }, [project.id])

  const persistRows = (nextRows, nextMode) => {
    const finalMode = nextMode || mode
    const durations = fmVoiceRowDurations(nextRows)
    const segments = nextRows
      .map((row, index) => {
        const start = finalMode === 'single' ? fmNum(row.start) : 0
        const end = finalMode === 'single' ? fmNum(row.end) : 0
        const duration = finalMode === 'single' ? durations[index] : fmNum(row.duration)
        return {
          id: (fmVoiceSegmentFor(voice, row.id) || {}).id || fmNewId('vo'),
          no: index + 1,
          sectionId: row.id,
          title: row.title,
          file: row.file || audio.name || voice.audioName || '',
          startSeconds: Math.round(start * 100) / 100,
          endSeconds: Math.round(end * 100) / 100,
          durationSeconds: Math.round(duration * 100) / 100,
          seconds: Math.round(duration * 100) / 100,
          note: row.note || '',
        }
      })
      .filter((row) => row.durationSeconds > 0 || row.startSeconds > 0 || row.endSeconds > 0)
    const total = finalMode === 'single'
      ? Math.max(audio.duration || voice.audioDuration || 0, ...segments.map((row) => row.endSeconds || 0), 0)
      : segments.reduce((sum, row) => sum + row.durationSeconds, 0)
    const version = script && script.version ? script.version : voice.scriptVersion
    const fingerprint = script && script.fingerprint ? script.fingerprint : voice.scriptFingerprint
    patch(T('voice.saveTiming'), (draft) => {
      const target = draft.stages.voice
      target.mode = finalMode
      target.segments = segments
      target.totalSeconds = Math.round(total * 100) / 100
      target.audioName = audio.name || voice.audioName || ''
      target.audioDuration = Math.round((audio.duration || voice.audioDuration || 0) * 100) / 100
      target.scriptVersion = version || ''
      target.scriptFingerprint = fingerprint || ''
      target.updatedAt = fmNowIso()
      if (target.status === '未录') target.status = '试听'
    })
  }

  const updateRow = (index, key, value) => {
    let next = rows.map((row, rowIndex) => {
      if (rowIndex !== index) return row
      if (key === 'start') {
        const start = Math.max(0, fmNum(value))
        return { ...row, start, end: Math.max(start, fmNum(row.end)) }
      }
      if (key === 'end') return { ...row, end: Math.max(fmNum(row.start), fmNum(value)) }
      if (key === 'duration') {
        if (mode === 'single') return { ...row, end: fmNum(row.start) + Math.max(0, fmNum(value)) }
        return { ...row, duration: Math.max(0, fmNum(value)) }
      }
      return { ...row, [key]: value }
    })
    if (mode === 'segments') next = fmVoiceWithStarts(next)
    // 单条录音：把上一节的终点接到本节的起点，避免手动输入后出现空档。
    if (mode === 'single' && key === 'start' && index > 0) {
      next[index - 1] = { ...next[index - 1], end: next[index].start }
    }
    setDraftRows(next)
    persistRows(next, mode)
  }

  const markStart = (index) => {
    const current = fmNum(audioRef.current ? audioRef.current.currentTime : audio.current)
    const next = rows.map((row, rowIndex) => {
      if (rowIndex === index) return { ...row, start: Math.round(current * 100) / 100 }
      return row
    })
    if (index > 0) next[index - 1] = { ...next[index - 1], end: Math.round(current * 100) / 100 }
    const last = next.length - 1
    if (index === last) next[last] = { ...next[last], end: Math.round((audio.duration || current) * 100) / 100 }
    for (let cursor = index + 1; cursor <= last; cursor += 1) {
      if (next[cursor].start <= next[index].start) next[cursor] = { ...next[cursor], start: 0, end: 0 }
    }
    setDraftRows(next)
    persistRows(next, mode)
  }

  const autoDistribute = () => {
    const total = audio.duration || voice.audioDuration || 0
    if (!total) {
      store.toast({ text: T('voice.needAudioDuration'), kind: 'warn' })
      return
    }
    const weights = rows.map((row) => Math.max(1, row.chars))
    const sum = weights.reduce((a, b) => a + b, 0) || 1
    let cursor = 0
    const next = rows.map((row, index) => {
      const start = Math.round(cursor * 100) / 100
      cursor += (weights[index] / sum) * total
      const end = index === rows.length - 1 ? Math.round(total * 100) / 100 : Math.round(cursor * 100) / 100
      return { ...row, start, end }
    })
    setDraftRows(next)
    persistRows(next, 'single')
  }

  const pickAudio = (file) => {
    if (!file) return
    if (audio.url) URL.revokeObjectURL(audio.url)
    const url = URL.createObjectURL(file)
    const next = { name: file.name || '录音', url, duration: 0, current: 0 }
    setAudio(next)
    const probe = new Audio()
    probe.preload = 'metadata'
    probe.onloadedmetadata = () => {
      const duration = Number(probe.duration) || 0
      setAudio((prev) => ({ ...prev, duration }))
      patch(T('voice.audioLoaded'), (draft) => {
        draft.stages.voice.audioName = next.name
        draft.stages.voice.audioDuration = Math.round(duration * 100) / 100
        draft.stages.voice.updatedAt = fmNowIso()
      })
    }
    probe.src = url
  }

  const pickSegmentFile = (index, file) => {
    if (!file) return
    const url = URL.createObjectURL(file)
    const probe = new Audio()
    probe.preload = 'metadata'
    probe.onloadedmetadata = () => {
      const duration = Number(probe.duration) || 0
      const next = rows.map((row, rowIndex) => rowIndex === index
        ? { ...row, file: file.name || '录音', duration: Math.round(duration * 100) / 100 }
        : row)
      const withStarts = fmVoiceWithStarts(next)
      setDraftRows(withStarts)
      persistRows(withStarts, 'segments')
      URL.revokeObjectURL(url)
    }
    probe.onerror = () => URL.revokeObjectURL(url)
    probe.src = url
  }

  const setModeAndPersist = (nextMode) => {
    let next = rows
    if (nextMode === 'single') {
      let cursor = 0
      next = rows.map((row) => {
        const duration = fmNum(row.duration)
        const start = duration > 0 ? cursor : 0
        const end = duration > 0 ? cursor + duration : 0
        if (duration > 0) cursor = end
        return { ...row, start, end }
      })
    } else {
      const durations = fmVoiceRowDurations(rows)
      next = fmVoiceWithStarts(rows.map((row, index) => ({ ...row, duration: durations[index] })))
    }
    setDraftRows(next)
    setMode(nextMode)
    persistRows(next, nextMode)
  }

  const copyAll = () =>
    fmCopyText(script && script.markdown ? script.markdown : '').then(() => store.toast({ text: T('toast.copied'), kind: 'info' }))
  const copySection = (row) =>
    fmCopyText(row.text || '').then(() => store.toast({ text: T('toast.copied'), kind: 'info' }))
  const downloadScript = () => {
    if (!script || !script.markdown) {
      store.toast({ text: T('voice.needScript'), kind: 'warn' })
      return
    }
    fmDownload(`配音稿-${(project.title || '未命名').replace(/[\\/:*?"<>|]/g, '_')}.md`, script.markdown)
  }
  const saveToFolder = () => store.refreshVoiceScript(project.id, { save: true, force: true })
  const lockVersion = () => {
    if (!script) return
    patch(T('voice.lockVersion'), (draft) => {
      draft.stages.voice.scriptVersion = script.version
      draft.stages.voice.scriptFingerprint = script.fingerprint
      draft.stages.voice.updatedAt = fmNowIso()
    })
    store.toast({ text: T('voice.versionLocked'), kind: 'success' })
  }
  const gotoTarget = (stageId) =>
    patch(T('stage.' + stageId), (draft) => {
      draft.stage = stageId
    })

  const scriptChanged = Boolean(script && voice.scriptFingerprint && script.fingerprint
    && voice.scriptFingerprint !== script.fingerprint)
  const totalDelta = Math.round((totalMarked - estimatedTotal) * 10) / 10

  return h(
    'div',
    { className: 'fm-stage fm-voice' },
    h(
      'div',
      { className: 'fm-voice-bar' },
      h(
        'div',
        { className: 'fm-voice-bar-stat' },
        h('strong', null, T('voice.totalChars', { n: rows.reduce((sum, row) => sum + row.chars, 0) })),
        h('span', { className: 'fm-hint' }, T('voice.estimateTotal', { time: fmFormatClock(estimatedTotal, 1) })),
        h('span', { className: 'fm-hint' }, T('voice.markedTotal', { time: fmFormatClock(totalMarked, 1) })),
        h('span', { className: 'fm-hint ' + (Math.abs(totalDelta) > 1 ? 'is-over' : '') }, T('voice.totalDelta', { value: fmVoiceDeltaText(totalMarked, estimatedTotal) })),
      ),
      h(
        'div',
        { className: 'fm-voice-bar-actions' },
        h('span', { className: 'fm-hint' }, T('voice.rate')),
        h(Input, {
          type: 'number',
          className: 'fm-input-narrow',
          value: project.stages.board.timing.rate || 245,
          onChange: (value) =>
            patch('typing', (draft) => {
              draft.stages.board.timing.rate = Math.max(120, Math.min(400, Number(value) || 245))
            }),
        }),
        h(Btn, { size: 'sm', icon: 'refresh', disabled: store.voice.loading, onClick: () => store.refreshVoiceScript(project.id, { force: true }) }, T('voice.refresh')),
        h(Btn, { size: 'sm', icon: 'download', onClick: downloadScript }, T('voice.downloadScript')),
        h(Btn, { size: 'sm', icon: 'archive', onClick: saveToFolder }, T('voice.saveToFolder')),
        h(Btn, { size: 'sm', icon: 'film', onClick: () => gotoTarget('board') }, T('voice.gotoBoard')),
      ),
    ),
    scriptChanged
      ? h('p', { className: 'fm-alert' }, T('voice.scriptChanged'))
      : null,
    h(
      'div',
      { className: 'fm-voice-meta' },
      h(Field, { label: T('voice.status') }, h(Select, {
        value: voice.status,
        options: FM_VOICE_STATUS.map((item) => ({ value: item.value, label: T(item.key) })),
        onChange: (value) => patch(T('voice.status'), (draft) => { draft.stages.voice.status = value }),
      })),
      h(Field, { label: T('voice.scriptVersion') }, h(Input, {
        value: voice.scriptVersion,
        placeholder: 'V1',
        onChange: (value) => patch('typing', (draft) => { draft.stages.voice.scriptVersion = value }),
      })),
      voice.scriptFingerprint ? h('span', { className: 'fm-hint' }, T('voice.fingerprint', { code: voice.scriptFingerprint })) : null,
      script ? h('span', { className: 'fm-hint' }, T('voice.currentScript', { version: script.version || '', code: script.fingerprint || '' })) : null,
    ),
    scriptState && scriptState.error ? h('p', { className: 'fm-alert' }, T('toast.error', { msg: scriptState.error })) : null,
    h(
      'div',
      { className: 'fm-voice-layout' },
      h(
        'div',
        { className: 'fm-voice-script' },
        h(
          'div',
          { className: 'fm-voice-panel-head' },
          h(SectionHead, {
            title: T('voice.scriptTitle'),
            hint: T('voice.scriptHint'),
            actions: h(
              'div',
              { className: 'fm-ai-actions' },
              h(Btn, { size: 'sm', icon: 'copy', onClick: copyAll }, T('voice.copyAll')),
              h(Btn, { size: 'sm', icon: 'check', onClick: lockVersion }, T('voice.lockVersion')),
            ),
          }),
        ),
        scriptState && scriptState.loading
          ? h('p', { className: 'fm-hint' }, T('voice.loading'))
          : rows.length === 0
            ? h(EmptyState, {
                title: T('voice.noScript'),
                body: T('voice.noScriptBody'),
                actions: h(Btn, { variant: 'primary', icon: 'script', onClick: () => gotoTarget('script') }, T('voice.gotoScript')),
              })
            : rows.map((row) =>
                h(
                  'div',
                  { className: 'fm-voice-script-row' + (row.missing ? ' is-missing' : ''), key: row.id },
                  h(
                    'div',
                    { className: 'fm-voice-script-head' },
                    h('strong', null, `${row.index + 1}. ${row.title}`),
                    row.missing ? h('span', { className: 'fm-tag fm-tag-warn' }, T('voice.missing')) : null,
                    h('span', { className: 'fm-hint' }, T('script.kind.' + row.kind)),
                    h('span', { className: 'fm-hint' }, T('voice.chars', { n: row.chars })),
                    h('span', { className: 'fm-hint' }, T('voice.estimate', { time: fmFormatClock(row.estimatedSeconds, 1) })),
                    h(IconBtn, { icon: 'copy', size: 14, title: T('action.copy'), onClick: () => copySection(row) }),
                  ),
                  h('div', { className: 'fm-voice-script-text' }, row.text || T('voice.sectionEmpty')),
                ),
              ),
      ),
      h(
        'div',
        { className: 'fm-voice-timing' },
        h(SectionHead, {
          title: T('voice.timingTitle'),
          hint: T('voice.timingHint'),
          actions: h(
            'div',
            { className: 'fm-voice-mode' },
            FM_VOICE_MODES.map((item) =>
              h(Btn, {
                key: item.value,
                size: 'sm',
                active: mode === item.value,
                onClick: () => setModeAndPersist(item.value),
              }, T(item.key)),
            ),
            h(Btn, {
              size: 'sm',
              icon: 'audio',
              onClick: () => {
                const target = document.getElementById('fm-voice-audio')
                if (target && typeof target.scrollIntoView === 'function') target.scrollIntoView({ behavior: 'smooth', block: 'center' })
              },
            }, T('voice.gotoAudio')),
          ),
        }),
        h(
          'div',
          {
            id: 'fm-voice-audio',
            className: 'fm-voice-drop' + (dragging ? ' is-dragging' : ''),
            onDragOver: (event) => {
              event.preventDefault()
              setDragging(true)
            },
            onDragLeave: () => setDragging(false),
            onDrop: (event) => {
              event.preventDefault()
              setDragging(false)
              const file = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0]
              if (file) pickAudio(file)
            },
          },
          mode === 'single'
            ? h(
                'div',
                { className: 'fm-voice-audio' },
                h('div', { className: 'fm-voice-audio-head' },
                  h(Icon, { name: 'audio', size: 16 }),
                  h('strong', null, audio.name || voice.audioName || T('voice.noAudio')),
                  h('span', { className: 'fm-hint' }, voice.audioName ? T('voice.audioSaved', { name: voice.audioName }) : ''),
                ),
                h('audio', {
                  ref: audioRef,
                  className: 'fm-voice-audio-player',
                  controls: true,
                  src: audio.url || undefined,
                  onLoadedMetadata: (event) => {
                    const duration = Number(event.currentTarget.duration) || 0
                    if (duration) setAudio((prev) => ({ ...prev, duration }))
                  },
                  onTimeUpdate: (event) => setAudio((prev) => ({ ...prev, current: Number(event.currentTarget.currentTime) || 0 })),
                }),
                h(
                  'div',
                  { className: 'fm-voice-audio-actions' },
                  h('label', { className: 'fm-btn fm-btn-sm' },
                    h(Icon, { name: 'audio', size: 14 }),
                    h('span', null, T('voice.pickAudio')),
                    h('input', {
                      type: 'file',
                      accept: 'audio/*,video/*',
                      onChange: (event) => {
                        const file = event.target.files && event.target.files[0]
                        if (file) pickAudio(file)
                        event.target.value = ''
                      },
                    }),
                  ),
                  h(Btn, { size: 'sm', icon: 'clock', onClick: autoDistribute }, T('voice.autoDistribute')),
                  h('span', { className: 'fm-hint' }, T('voice.audioTotal')),
                  h(Input, {
                    type: 'number',
                    className: 'fm-input-narrow',
                    value: Math.round((audio.duration || voice.audioDuration || 0) * 100) / 100 || '',
                    onChange: (value) => {
                      const duration = Math.max(0, Number(value) || 0)
                      setAudio((prev) => ({ ...prev, duration }))
                      patch('typing', (draft) => {
                        const target = draft.stages.voice
                        target.audioDuration = Math.round(duration * 100) / 100
                        target.totalSeconds = Math.max(fmNum(target.totalSeconds), target.audioDuration)
                        target.updatedAt = fmNowIso()
                      })
                    },
                  }),
                  h('span', { className: 'fm-hint' }, T('voice.audioNotSaved')),
                ),
              )
            : h(
                'div',
                { className: 'fm-voice-segments-hint' },
                h(Icon, { name: 'audio', size: 16 }),
                h('span', null, T('voice.segmentsHint')),
              ),
        ),
        rows.length
          ? h(
              'div',
              { className: 'fm-voice-rows' },
              rows.map((row, index) =>
                h(VoiceTimingRow, {
                  key: row.id,
                  row: {
                    ...row,
                    duration: mode === 'single' ? fmVoiceRowDurations(rows)[index] : row.duration,
                  },
                  index,
                  mode,
                  audioCurrent: audio.current,
                  audioDuration: audio.duration || voice.audioDuration || 0,
                  onChange: updateRow,
                  onMark: markStart,
                  onPlay: (startSeconds) => {
                    if (!audioRef.current) {
                      store.toast({ text: T('voice.pickAudioFirst'), kind: 'warn' })
                      return
                    }
                    audioRef.current.currentTime = Math.max(0, fmNum(startSeconds))
                    audioRef.current.play().catch(() => {})
                  },
                  onPickFile: pickSegmentFile,
                }),
              ),
            )
          : null,
        mode === 'single' && rows.length
          ? h('p', { className: 'fm-hint' }, T('voice.markHint'))
          : null,
        rowsSource.unassigned.length
          ? h(
              'div',
              { className: 'fm-voice-unassigned' },
              h(SectionHead, { title: T('voice.unassigned'), hint: T('voice.unassignedHint') }),
              rowsSource.unassigned.map((seg) =>
                h(
                  'div',
                  { className: 'fm-voice-unassigned-row', key: seg.id },
                  h('span', null, `${seg.file || T('voice.file')}（${fmFormatClock(seg.durationSeconds || seg.seconds, 1)}）`),
                  h(Select, {
                    value: seg.sectionId || '',
                    options: [{ value: '', label: T('voice.assignNone') }].concat(rows.map((row) => ({ value: row.id, label: row.title }))),
                    onChange: (sectionId) => {
                      if (!sectionId) return
                      patch(T('voice.assign'), (draft) => {
                        const target = draft.stages.voice.segments.find((row) => row.id === seg.id)
                        if (!target) return
                        target.sectionId = sectionId
                        target.title = (rows.find((row) => row.id === sectionId) || {}).title || ''
                        draft.stages.voice.updatedAt = fmNowIso()
                      })
                    },
                  }),
                ),
              ),
            )
          : null,
      ),
    ),
  )
}

/* ===== 60-detail.js ===== */
/* 项目详情：头部、阶段轨、阶段编辑区、速览与目录卡。 */

function fmConfirm(store, text, onConfirm) {
  store.openDialog({ type: 'confirm', text, onConfirm })
}

function StageRail({ project, store }) {
  return h(
    'div',
    { className: 'fm-rail' },
    FM_PHASES.map((phase) =>
      h(
        'div',
        { className: 'fm-rail-group', key: phase.id },
        h('span', { className: 'fm-rail-group-name' }, T('phase.' + phase.id)),
        h(
          'div',
          { className: 'fm-rail-steps' },
          phase.stages.map((stageId) => {
            const done = Boolean(project.done && project.done[stageId])
            const active = project.stage === stageId
            const classes = ['fm-step']
            if (done) classes.push('is-done')
            if (active) classes.push('is-active')
            return h(
              'button',
              {
                key: stageId,
                type: 'button',
                className: classes.join(' '),
                title: T('stage.' + stageId),
                onClick: () =>
                  store.updateProject(project.id, T('stage.' + stageId), (draft) => {
                    draft.stage = stageId
                  }),
              },
              h('span', { className: 'fm-step-icon' }, h(Icon, { name: stageId, size: 15 })),
              h('span', { className: 'fm-step-name' }, T('stage.' + stageId)),
              done ? h('span', { className: 'fm-step-check' }, h(Icon, { name: 'check', size: 11 })) : null,
            )
          }),
        ),
      ),
    ),
  )
}

function ProjectDetail({ store }) {
  const project = store.currentProject()
  if (!project) {
    return h(EmptyState, {
      title: T('list.empty.title'),
      body: T('list.empty.body'),
      actions: h(
        'div',
        { className: 'fm-empty-btns' },
        h(Btn, { variant: 'primary', icon: 'import', onClick: () => store.openDialog({ type: 'import' }) }, T('list.empty.import')),
        h(Btn, { icon: 'plus', onClick: () => store.openDialog({ type: 'new' }) }, T('list.empty.new')),
      ),
    })
  }

  const patch = fmProjectPatcher(store, project.id)
  const stageIndex = fmStageIndex(project.stage)
  const done = Boolean(project.done && project.done[project.stage])
  const progress = fmProjectProgress(project)

  const setStage = (stageId) =>
    patch(T('stage.' + stageId), (draft) => {
      draft.stage = stageId
    })

  const toggleStageDone = () =>
    patch(done ? T('detail.markUndo') : T('detail.markDone'), (draft) => {
      draft.done[project.stage] = !done
      if (!done) {
        const next = FM_STAGE_IDS[Math.min(stageIndex + 1, FM_STAGE_IDS.length - 1)]
        if (next !== project.stage) draft.stage = next
      }
    })

  return h(
    'div',
    { className: 'fm-detail' },
    h(
      'div',
      { className: 'fm-detail-main' },
      h(
        'header',
        { className: 'fm-detail-head' },
        h(
          'div',
          { className: 'fm-detail-title-row' },
          h(
            'span',
            { className: 'fm-episode-no' },
            project.episodeNo ? T('detail.episode', { n: project.episodeNo }) : '·',
          ),
          h(Input, {
            className: 'fm-title-input',
            value: project.title,
            placeholder: T('detail.titlePh'),
            onChange: (value) =>
              patch('typing', (draft) => {
                draft.title = value
              }),
          }),
          h(
            'span',
            { className: 'fm-status-chip fm-status-' + project.publishStatus },
            T('detail.publishStatus.' + project.publishStatus),
          ),
          h(
            'div',
            { className: 'fm-title-actions' },
            h(IconBtn, {
              icon: 'star',
              title: T('detail.flag'),
              active: project.priority === 'high',
              onClick: () =>
                patch(T('detail.flag'), (draft) => {
                  draft.priority = draft.priority === 'high' ? 'normal' : 'high'
                }),
            }),
            h(IconBtn, {
              icon: 'archive',
              title: T('detail.versions'),
              onClick: () => store.openVersions(project.id),
            }),
            h(IconBtn, { icon: 'download', title: T('detail.export'), onClick: () => store.exportMarkdown(project.id) }),
            h(IconBtn, { icon: 'copy', title: T('detail.duplicate'), onClick: () => store.duplicateProject(project.id) }),
            h(
              Btn,
              {
                size: 'sm',
                variant: 'danger',
                icon: 'trash',
                title: T('detail.deleteProject'),
                onClick: () =>
                  fmConfirm(store, T('detail.deleteConfirm', { title: project.title || T('misc.untitled') }), () =>
                    store.deleteProject(project.id),
                  ),
              },
              T('action.delete'),
            ),
          ),
        ),
        h(
          'div',
          { className: 'fm-detail-meta' },
          h(
            'label',
            { className: 'fm-meta-item' },
            h('span', null, T('detail.date')),
            h(Input, {
              type: 'date',
              className: 'fm-input-inline',
              value: fmDateInputValue(project.date),
              onChange: (value) =>
                patch(T('detail.date'), (draft) => {
                  draft.date = value
                }),
            }),
          ),
          h(
            'div',
            { className: 'fm-meta-item' },
            h('span', null, T('detail.platforms')),
            h(
              'div',
              { className: 'fm-chips' },
              FM_PLATFORMS.map((platform) =>
                h(
                  Chip,
                  {
                    key: platform,
                    active: project.platforms.includes(platform),
                    onClick: () =>
                      patch(T('detail.platforms'), (draft) => {
                        draft.platforms = draft.platforms.includes(platform)
                          ? draft.platforms.filter((p) => p !== platform)
                          : draft.platforms.concat(platform)
                      }),
                  },
                  platform,
                ),
              ),
            ),
          ),
          h(
            'label',
            { className: 'fm-meta-item' },
            h('span', null, T('detail.publishAt')),
            h(Input, {
              type: 'datetime-local',
              className: 'fm-input-inline',
              value: fmPublishInputValue(project.publishAt),
              onChange: (value) =>
                patch(T('detail.publishAt'), (draft) => {
                  draft.publishAt = fmFromPublishInput(value)
                }),
            }),
          ),
          h(
            'label',
            { className: 'fm-meta-item fm-meta-check' },
            h('input', {
              type: 'checkbox',
              checked: Boolean(project.sponsor && project.sponsor.enabled),
              onChange: (event) =>
                patch(T('detail.sponsor'), (draft) => {
                  draft.sponsor.enabled = event.target.checked
                }),
            }),
            h('span', null, T('detail.sponsor')),
          ),
          h(
            'span',
            { className: 'fm-meta-progress' },
            T('list.progress', { n: progress.done, total: progress.total }),
            h(ProgressDots, { done: project.done, total: progress.total, activeId: project.stage }),
          ),
        ),
      ),
      h(StageRail, { project, store }),
      h(
        'div',
        { className: 'fm-stage-bar' },
        h(
          'div',
          { className: 'fm-stage-name' },
          h(Icon, { name: project.stage, size: 17 }),
          h('strong', null, T('stage.' + project.stage)),
          h('span', { className: 'fm-hint' }, `${stageIndex + 1} / ${FM_STAGE_IDS.length}`),
        ),
        h(
          'div',
          { className: 'fm-stage-actions' },
          h(
            Btn,
            {
              size: 'sm',
              icon: 'chevronLeft',
              disabled: stageIndex === 0,
              onClick: () => setStage(FM_STAGE_IDS[Math.max(stageIndex - 1, 0)]),
            },
            T('detail.prev'),
          ),
          h(
            Btn,
            {
              size: 'sm',
              icon: 'chevronRight',
              disabled: stageIndex === FM_STAGE_IDS.length - 1,
              onClick: () => setStage(FM_STAGE_IDS[Math.min(stageIndex + 1, FM_STAGE_IDS.length - 1)]),
            },
            T('detail.next'),
          ),
          h(
            Btn,
            {
              size: 'sm',
              variant: done ? 'subtle' : 'primary',
              icon: 'check',
              active: done,
              onClick: toggleStageDone,
            },
            done ? T('detail.markUndo') : T('detail.markDone'),
          ),
        ),
      ),
      h(
        'div',
        { className: 'fm-stage-scroll' },
        project.stage !== 'topic' ? h(StageContext, { project, store }) : null,
        h(StageEditor, { project, store }),
      ),
    ),
    h('aside', { className: 'fm-aside' }, h(OverviewCard, { project }), h(FolderCard, { project, store }), h(SponsorCard, { project, store })),
  )
}

/** 非选题阶段的上下文条：带着本期问题和大纲主张工作。 */
function StageContext({ project, store }) {
  const topic = project.stages.topic
  const outline = project.stages.outline || {}
  const thesis = outline.thesis || ''
  const summary = topic.question || topic.hook || topic.conclusion || topic.event
  if (!summary && !thesis) return null
  return h(
    'div',
    { className: 'fm-context-stack' },
    summary
      ? h(
          'div',
          { className: 'fm-context' },
          h(Icon, { name: 'topic', size: 14 }),
          h('span', { className: 'fm-context-label' }, T('stage.topic') + '：'),
          h('span', { className: 'fm-context-text', title: summary }, summary),
          topic.conclusion
            ? h('span', { className: 'fm-context-sub', title: topic.conclusion }, topic.conclusion)
            : null,
          h(
            Btn,
            {
              size: 'sm',
              icon: 'chevronLeft',
              onClick: () =>
                store.updateProject(project.id, T('stage.topic'), (draft) => {
                  draft.stage = 'topic'
                }),
            },
            T('context.back'),
          ),
        )
      : null,
    thesis && project.stage !== 'outline'
      ? h(
          'div',
          { className: 'fm-context fm-context-research' },
          h(Icon, { name: 'script', size: 14 }),
          h('span', { className: 'fm-context-label' }, T('context.outline') + '：'),
          h('span', { className: 'fm-context-text', title: thesis }, thesis),
          h(
            Btn,
            {
              size: 'sm',
              icon: 'chevronLeft',
              onClick: () =>
                store.updateProject(project.id, T('stage.outline'), (draft) => {
                  draft.stage = 'outline'
                }),
            },
            T('context.outlineBack'),
          ),
        )
      : null,
  )
}

function OverviewCard({ project }) {
  const stats = fmProjectStats(project)
  const outlineStats = fmOutlineStats(project)
  const days = project.publishAt ? fmDaysUntil(project.publishAt) : null
  let countdown = T('overview.unscheduled')
  let countdownClass = ''
  if (project.publishStatus === 'published') {
    countdown = T('detail.publishStatus.published')
    countdownClass = 'is-done'
  } else if (days !== null) {
    if (days > 0) countdown = T('overview.days', { n: days })
    else if (days === 0) countdown = T('overview.today')
    else countdown = T('overview.overdue', { n: Math.abs(days) })
    if (days < 0) countdownClass = 'is-over'
    else if (days <= 2) countdownClass = 'is-warn'
  }
  const rows = [
    [T('overview.outline'), T('overview.sections') + ' ' + outlineStats.sectionsDone + '/' + outlineStats.sections],
    [T('overview.refs'), String(outlineStats.refs)],
    [T('overview.targetChars'), fmInt(outlineStats.targetChars)],
    [T('overview.words'), fmInt(stats.words)],
    [T('overview.parts'), String(stats.parts)],
    [T('overview.shots'), String(stats.shots)],
    [T('overview.assets'), String(stats.assets)],
    [T('overview.voice'), T('overview.seconds', { n: fmInt(stats.voiceSeconds) })],
  ]
  return h(
    'div',
    { className: 'fm-card' },
    h('h3', { className: 'fm-card-title' }, T('detail.overview')),
    h(
      'div',
      { className: 'fm-kv' },
      rows.map((row) =>
        h(
          'div',
          { className: 'fm-kv-row', key: row[0] },
          h('span', { className: 'fm-kv-label' }, row[0]),
          h('span', { className: 'fm-kv-value' }, row[1]),
        ),
      ),
    ),
    h(
      'div',
      { className: 'fm-countdown ' + countdownClass },
      h('span', { className: 'fm-kv-label' }, T('overview.countdown')),
      h('strong', null, countdown),
    ),
    outlineStats.thesis
      ? h(
          'div',
          { className: 'fm-card-note' },
          h('span', { className: 'fm-kv-label' }, T('overview.thesis')),
          h('p', { className: 'fm-card-note-text', title: outlineStats.thesis }, outlineStats.thesis),
        )
      : null,
  )
}

function SponsorCard({ project, store }) {
  if (!project.sponsor || !project.sponsor.enabled) return null
  const patch = fmProjectPatcher(store, project.id)
  return h(
    'div',
    { className: 'fm-card' },
    h('h3', { className: 'fm-card-title' }, T('detail.sponsor')),
    h(Field, { label: T('detail.sponsor') }, h(Input, {
      value: project.sponsor.brand,
      onChange: (value) =>
        patch('typing', (draft) => {
          draft.sponsor.brand = value
        }),
    })),
    h(Field, { label: T('publish.note') }, h(TextArea, {
      value: project.sponsor.brief,
      rows: 2,
      onChange: (value) =>
        patch('typing', (draft) => {
          draft.sponsor.brief = value
        }),
    })),
  )
}

function FolderCard({ project, store }) {
  const scan = project.folderScan
  const dirs = (scan && scan.dirs) || {}
  const dirNames = Object.keys(dirs)
  const [draftPath, setDraftPath] = useState(project.folder || '')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    setDraftPath(project.folder || '')
  }, [project.folder])

  const bind = (path) => {
    const target = String(path || '').trim()
    if (!target) return
    store.updateProject(project.id, T('detail.folder.bind'), (draft) => {
      draft.folder = target
    })
    rescan()
    store.toast({ text: T('toast.linked'), kind: 'success' })
  }

  const rescan = async () => {
    setBusy(true)
    try {
      await store.scanProjectFolder(project.id)
    } finally {
      setBusy(false)
    }
  }

  const pick = async () => {
    const path = await store.pickFolder()
    if (path) bind(path)
    else store.toast({ text: T('toast.unsupported'), kind: 'warn' })
  }

  const unbind = () =>
    store.updateProject(project.id, T('detail.folder.clear'), (draft) => {
      draft.folder = ''
      draft.folderScan = null
    })

  return h(
    'div',
    { className: 'fm-card' },
    h(
      'div',
      { className: 'fm-card-head' },
      h('h3', { className: 'fm-card-title' }, T('detail.folder')),
      h(
        'div',
        { className: 'fm-card-head-actions' },
        project.folder
          ? h(IconBtn, { icon: 'refresh', title: T('detail.folder.scan'), onClick: rescan })
          : null,
        h(IconBtn, { icon: 'folder', title: T('detail.chooseFolder'), onClick: pick }),
        project.folder
          ? h(IconBtn, { icon: 'close', title: T('detail.folder.clear'), danger: true, onClick: unbind })
          : null,
      ),
    ),
    project.folder
      ? h(
          'div',
          { className: 'fm-folder' },
          h(
            'div',
            { className: 'fm-folder-path', title: project.folder },
            h('span', null, project.folder),
            h(IconBtn, { icon: 'copy', size: 13, title: T('action.copy'), onClick: () => store.copyPath(project.folder) }),
          ),
          h('p', { className: 'fm-hint' }, T('detail.scanHint')),
          busy ? h('p', { className: 'fm-hint' }, T('detail.folder.scanning')) : null,
          scan && scan.error ? h('p', { className: 'fm-alert' }, scan.error) : null,
          dirNames.length
            ? h(
                'div',
                { className: 'fm-folder-dirs' },
                dirNames.map((name) =>
                  h(
                    'span',
                    { className: 'fm-folder-dir', key: name },
                    h('em', null, name),
                    h('strong', null, String((dirs[name] && dirs[name].count) || 0)),
                  ),
                ),
              )
            : null,
          scan && scan.subdirs && scan.subdirs.length
            ? h(
                'div',
                { className: 'fm-folder-subdirs' },
                h('span', { className: 'fm-kv-label' }, T('detail.subdirs')),
                scan.subdirs.slice(0, 12).map((name) => h('span', { className: 'fm-tag', key: name }, name)),
              )
            : null,
          scan && scan.docs && scan.docs.length
            ? h(
                'div',
                { className: 'fm-docs' },
                h('span', { className: 'fm-kv-label' }, T('detail.docs')),
                scan.docs.slice(0, 10).map((doc) =>
                  h(
                    'div',
                    { className: 'fm-doc', key: doc.rel || doc.name },
                    h('span', { className: 'fm-doc-name', title: doc.rel || doc.name }, doc.name),
                    h('span', { className: 'fm-doc-size' }, fmBytes(doc.size)),
                  ),
                ),
              )
            : scan && scan.at
              ? h('p', { className: 'fm-hint' }, T('detail.noDocs'))
              : null,
          scan && scan.at
            ? h('p', { className: 'fm-hint' }, T('detail.folder.scannedAt', { time: fmFormatDateTime(scan.at) }))
            : null,
        )
      : h('div', { className: 'fm-folder-empty' }, h('p', { className: 'fm-hint' }, T('detail.folder.none'))),
    h(
      'div',
      { className: 'fm-inline' },
      h(Input, {
        value: draftPath,
        placeholder: T('detail.folder.ph'),
        onChange: setDraftPath,
      }),
      h(Btn, { size: 'sm', icon: 'check', onClick: () => bind(draftPath) }, T('detail.folder.bind')),
    ),
  )
}

/* ===== 70-board.js ===== */
/* 看板：四列（前期研究 / 内容创作 / 制作 / 发布），HTML5 拖拽推进阶段。 */

function BoardView({ store }) {
  const [dragging, setDragging] = useState(null)
  const [overColumn, setOverColumn] = useState(null)
  const projects = (store.state && store.state.projects) || []

  const grouped = {}
  for (const column of FM_BOARD_COLUMNS) grouped[column.id] = []
  for (const project of projects) grouped[fmBoardColumnOf(project)].push(project)
  for (const column of FM_BOARD_COLUMNS) {
    grouped[column.id].sort((a, b) => {
      const da = a.publishAt || a.date || ''
      const db = b.publishAt || b.date || ''
      if (da && db && da !== db) return da < db ? -1 : 1
      return (a.episodeNo || 0) - (b.episodeNo || 0)
    })
  }

  const drop = (event, columnId) => {
    let id = dragging
    try {
      id = event.dataTransfer.getData('text/plain') || dragging
    } catch {
      /* some browsers restrict dataTransfer on drop; fall back to state */
    }
    if (!id) return
    store.updateProject(id, T('boardCol.' + columnId), (draft) => {
      fmAdvanceToColumn(draft, columnId)
    })
    setDragging(null)
    setOverColumn(null)
  }

  return h(
    'div',
    { className: 'fm-board' },
    FM_BOARD_COLUMNS.map((column) =>
      h(
        'div',
        {
          key: column.id,
          className: 'fm-board-col' + (overColumn === column.id ? ' is-over' : ''),
          onDragOver: (event) => {
            event.preventDefault()
            if (overColumn !== column.id) setOverColumn(column.id)
          },
          onDragLeave: (event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setOverColumn(null)
          },
          onDrop: (event) => {
            event.preventDefault()
            drop(event, column.id)
          },
        },
        h(
          'div',
          { className: 'fm-board-col-head' },
          h('span', { className: 'fm-board-col-name' }, T('boardCol.' + column.id)),
          h('span', { className: 'fm-board-col-count' }, String(grouped[column.id].length)),
        ),
        h(
          'div',
          { className: 'fm-board-col-body' },
          grouped[column.id].length === 0
            ? h('div', { className: 'fm-board-empty' }, T('misc.none'))
            : grouped[column.id].map((project) =>
                h(
                  'div',
                  {
                    key: project.id,
                    role: 'button',
                    tabIndex: 0,
                    draggable: true,
                    className:
                      'fm-board-card' +
                      (dragging === project.id ? ' is-dragging' : '') +
                      (store.selectedId === project.id ? ' is-active' : ''),
                    onDragStart: (event) => {
                      event.dataTransfer.setData('text/plain', project.id)
                      event.dataTransfer.effectAllowed = 'move'
                      setDragging(project.id)
                    },
                    onDragEnd: () => {
                      setDragging(null)
                      setOverColumn(null)
                    },
                    onClick: () => {
                      store.select(project.id)
                      store.setView('projects')
                    },
                    onKeyDown: (event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        store.select(project.id)
                        store.setView('projects')
                      }
                    },
                  },
                  h(
                    'span',
                    { className: 'fm-board-card-top' },
                    h('span', { className: 'fm-board-card-title' }, project.title || T('misc.untitled')),
                    project.priority === 'high' ? h('i', { className: 'fm-board-flag' }) : null,
                  ),
                  h(
                    'span',
                    { className: 'fm-board-card-meta' },
                    h('span', null, T('stage.' + project.stage)),
                    project.date ? h('span', null, fmFormatDay(project.date)) : null,
                  ),
                  h(ProgressDots, { done: project.done, total: FM_STAGE_IDS.length, activeId: project.stage, compact: true }),
                ),
              ),
        ),
      ),
    ),
  )
}

/* ===== 80-schedule.js ===== */
/* 排期：月历按 publishAt 显示每期。 */

function ScheduleView({ store }) {
  const today = new Date()
  const [cursor, setCursor] = useState({ year: today.getFullYear(), month: today.getMonth() })
  const projects = (store.state && store.state.projects) || []

  const byDay = {}
  for (const project of projects) {
    const key = fmDateKey(project.publishAt)
    if (!key) continue
    if (!byDay[key]) byDay[key] = []
    byDay[key].push(project)
  }
  for (const key of Object.keys(byDay)) {
    byDay[key].sort((a, b) => (a.publishAt || '').localeCompare(b.publishAt || ''))
  }

  const move = (delta) => {
    setCursor((current) => {
      const month = current.month + delta
      if (month < 0) return { year: current.year - 1, month: 11 }
      if (month > 11) return { year: current.year + 1, month: 0 }
      return { year: current.year, month }
    })
  }

  const cells = fmMonthMatrix(cursor.year, cursor.month)
  const todayKey = fmTodayKey()

  return h(
    'div',
    { className: 'fm-schedule' },
    h(
      'div',
      { className: 'fm-schedule-head' },
      h(
        'div',
        { className: 'fm-schedule-nav' },
        h(IconBtn, { icon: 'chevronLeft', title: T('misc.prevMonth'), onClick: () => move(-1) }),
        h('h2', { className: 'fm-schedule-title' }, T('misc.month', { y: cursor.year, m: cursor.month + 1 })),
        h(IconBtn, { icon: 'chevronRight', title: T('misc.nextMonth'), onClick: () => move(1) }),
        h(Btn, { size: 'sm', onClick: () => setCursor({ year: today.getFullYear(), month: today.getMonth() }) }, T('misc.today')),
      ),
      h(
        'div',
        { className: 'fm-schedule-legend' },
        h('span', { className: 'fm-legend fm-legend-scheduled' }, T('detail.publishStatus.scheduled')),
        h('span', { className: 'fm-legend fm-legend-published' }, T('detail.publishStatus.published')),
        h('span', { className: 'fm-legend fm-legend-draft' }, T('detail.publishStatus.draft')),
      ),
    ),
    h(
      'div',
      { className: 'fm-calendar' },
      h(
        'div',
        { className: 'fm-cal-head' },
        [1, 2, 3, 4, 5, 6, 0].map((weekday) =>
          h('span', { key: weekday, className: 'fm-cal-weekday' }, T('misc.weekday.' + weekday)),
        ),
      ),
      cells.map((date) => {
        const key = `${date.getFullYear()}-${fmPad2(date.getMonth() + 1)}-${fmPad2(date.getDate())}`
        const items = byDay[key] || []
        const isOut = date.getMonth() !== cursor.month
        const classes = ['fm-cal-cell']
        if (isOut) classes.push('is-out')
        if (key === todayKey) classes.push('is-today')
        return h(
          'div',
          { key: key, className: classes.join(' ') },
          h(
            'div',
            { className: 'fm-cal-date' },
            h('span', null, String(date.getDate())),
            items.length > 2 ? h('em', null, '+' + (items.length - 2)) : null,
          ),
          h(
            'div',
            { className: 'fm-cal-items' },
            items.slice(0, 2).map((project) =>
              h(
                'button',
                {
                  key: project.id,
                  type: 'button',
                  className: 'fm-cal-item fm-cal-' + project.publishStatus,
                  title: (project.title || T('misc.untitled')) + ' · ' + T('stage.' + project.stage),
                  onClick: () => {
                    store.select(project.id)
                    store.setView('projects')
                  },
                },
                h('span', { className: 'fm-cal-item-time' }, fmFormatTime(project.publishAt)),
                h('span', { className: 'fm-cal-item-title' }, project.title || T('misc.untitled')),
              ),
            ),
          ),
        )
      }),
    ),
    h(
      'div',
      { className: 'fm-schedule-foot' },
      h(
        'span',
        { className: 'fm-hint' },
        T('list.count', { n: projects.filter((p) => fmDateKey(p.publishAt) && p.publishStatus !== 'published').length }) +
          ' · ' +
          T('detail.publishStatus.scheduled'),
      ),
    ),
  )
}

/* ===== 90-app.js ===== */
/* 根组件、弹窗宿主、侧栏图标与客户端插件注册。 */

let fmStore = null
let fmLocaleSvc = null

function PanelIcon({ size, active }) {
  const px = size || 20
  return h(
    'svg',
    {
      width: px,
      height: px,
      viewBox: '0 0 36 36',
      'aria-hidden': true,
      style: { display: 'block', opacity: active ? 1 : 0.92 },
    },
    h('rect', { x: 4.5, y: 6.5, width: 27, height: 23, rx: 6, fill: '#2F6F7E' }),
    h('path', { d: 'M16.2 12.8 L24.8 18 L16.2 23.2 Z', fill: '#F3EBDD' }),
    h('rect', { x: 7.8, y: 22.4, width: 2.2, height: 3.6, rx: 1, fill: '#F2B24B' }),
    h('rect', { x: 11.1, y: 20.2, width: 2.2, height: 5.8, rx: 1, fill: '#F2B24B' }),
    h('rect', { x: 14.4, y: 17.8, width: 2.2, height: 8.2, rx: 1, fill: '#F2B24B' }),
  )
}

function SaveState({ store }) {
  const status = store.saveStatus
  if (status === 'conflict') {
    return h('span', { className: 'fm-save is-error' }, T('save.conflictTitle'))
  }
  if (status === 'error') {
    return h(
      Btn,
      { size: 'sm', variant: 'danger', icon: 'refresh', onClick: () => store.flush() },
      T('save.error'),
    )
  }
  if (store.offline) {
    return h(
      Btn,
      { size: 'sm', variant: 'danger', icon: 'refresh', onClick: () => store.retryLoad() },
      T('save.reconnect'),
    )
  }
  const text =
    status === 'saving' ? T('save.saving') : status === 'pending' ? T('save.pending') : T('save.saved')
  return h(
    'span',
    { className: 'fm-save' + (status === 'saving' ? ' is-saving' : '') },
    h('i', { className: 'fm-save-dot' }),
    text,
    status === 'saved' && store.savedAt ? h('em', { className: 'fm-save-time' }, fmFormatTime(store.savedAt)) : null,
  )
}

function Header({ store }) {
  const views = [
    { id: 'projects', icon: 'projects', key: 'view.projects' },
    { id: 'board', icon: 'boardView', key: 'view.board' },
    { id: 'schedule', icon: 'calendar', key: 'view.schedule' },
  ]
  return h(
    'header',
    { className: 'fm-header' },
    h(
      'div',
      { className: 'fm-brand' },
      h('span', { className: 'fm-logo' }, h(PanelIcon, { size: 30 })),
      h(
        'div',
        { className: 'fm-brand-text' },
        h('h1', { className: 'fm-brand-title' }, T('app.title')),
        h('p', { className: 'fm-brand-sub' }, T('app.subtitle')),
      ),
    ),
    h(
      'div',
      { className: 'fm-view-tabs', role: 'tablist' },
      views.map((view) =>
        h(
          'button',
          {
            key: view.id,
            type: 'button',
            role: 'tab',
            'aria-selected': store.view === view.id,
            className: 'fm-view-tab' + (store.view === view.id ? ' is-active' : ''),
            onClick: () => store.setView(view.id),
          },
          h(Icon, { name: view.icon, size: 15 }),
          h('span', null, T(view.key)),
        ),
      ),
    ),
    h(
      'div',
      { className: 'fm-header-right' },
      h(SaveState, { store }),
      h(IconBtn, {
        icon: 'undo',
        title: T('action.undo'),
        disabled: !store.loaded || store.undoStack.length === 0,
        onClick: () => store.undo(),
      }),
      h(IconBtn, {
        icon: 'redo',
        title: T('action.redo'),
        disabled: !store.loaded || store.redoStack.length === 0,
        onClick: () => store.redo(),
      }),
      h(
        Btn,
        {
          variant: 'primary',
          icon: 'plus',
          disabled: !store.loaded,
          onClick: () => store.openDialog({ type: 'new' }),
        },
        T('action.new'),
      ),
      h(
        Btn,
        { icon: 'import', disabled: !store.loaded, onClick: () => store.openDialog({ type: 'import' }) },
        T('action.import'),
      ),
    ),
  )
}

function ConfirmDialog({ store }) {
  const dialog = store.dialog || {}
  const run = () => {
    const action = dialog.onConfirm
    store.closeDialog()
    if (typeof action === 'function') action()
  }
  return h(
    Modal,
    {
      title: T('action.confirm'),
      onClose: () => store.closeDialog(),
      footer: h(
        'div',
        { className: 'fm-modal-actions' },
        h(Btn, { onClick: () => store.closeDialog() }, T('action.cancel')),
        h(Btn, { variant: 'danger', onClick: run }, T('action.confirm')),
      ),
    },
    h('p', { className: 'fm-confirm-text' }, dialog.text || ''),
  )
}

function VersionDialog({ store }) {
  const dialog = store.dialog || {}
  const projectId = dialog.projectId
  const versions = store.versions
  const [label, setLabel] = useState('')
  const [pending, setPending] = useState(null)

  const save = () => {
    store.saveVersion(projectId, label.trim() || T('versions.defaultLabel'))
    setLabel('')
  }

  const restore = (id) => {
    if (pending !== id) {
      setPending(id)
      return
    }
    setPending(null)
    store.restoreVersion(projectId, id)
  }

  return h(
    Modal,
    {
      title: T('versions.title'),
      wide: true,
      onClose: () => store.closeDialog(),
      footer: h(
        'div',
        { className: 'fm-modal-actions' },
        h(Btn, { onClick: () => store.closeDialog() }, T('action.close')),
      ),
    },
    h(
      'div',
      { className: 'fm-versions' },
      h(
        'div',
        { className: 'fm-versions-save' },
        h(Input, { value: label, placeholder: T('versions.labelPh'), onChange: setLabel, autoFocus: true }),
        h(
          Btn,
          { variant: 'primary', icon: 'archive', disabled: versions.saving, onClick: save },
          versions.saving ? '…' : T('versions.save'),
        ),
      ),
      versions.loading
        ? h('p', { className: 'fm-hint' }, T('versions.loading'))
        : versions.error
          ? h('p', { className: 'fm-alert' }, versions.error)
          : versions.list.length === 0
            ? h('p', { className: 'fm-hint' }, T('versions.empty'))
            : h(
                'div',
                { className: 'fm-version-list' },
                versions.list.map((version) =>
                  h(
                    'div',
                    { className: 'fm-version', key: version.id },
                    h(
                      'div',
                      { className: 'fm-version-main' },
                      h('strong', { className: 'fm-version-label' }, version.label || T('versions.defaultLabel')),
                      h(
                        'span',
                        { className: 'fm-version-meta' },
                        T('versions.at', { time: fmFormatDateTime(version.at) }),
                        version.bytes ? ' · ' + T('versions.size', { n: Math.max(1, Math.round(version.bytes / 1024)) }) : '',
                      ),
                    ),
                    h(
                      Btn,
                      {
                        size: 'sm',
                        variant: pending === version.id ? 'danger' : 'subtle',
                        icon: 'undo',
                        onClick: () => restore(version.id),
                      },
                      pending === version.id ? T('versions.restoreConfirm', { label: version.label || T('versions.defaultLabel') }) : T('versions.restore'),
                    ),
                  ),
                ),
              ),
    ),
  )
}

function DialogHost({ store }) {
  const dialog = store.dialog
  if (!dialog) return null
  if (dialog.type === 'new') return h(NewProjectDialog, { store })
  if (dialog.type === 'import') return h(ImportDialog, { store })
  if (dialog.type === 'versions') return h(VersionDialog, { store })
  if (dialog.type === 'confirm') return h(ConfirmDialog, { store })
  return null
}

function Workbench() {
  useLocaleTick(fmLocaleSvc)
  const store = fmStore
  useSyncExternalStore(store.subscribe, store.getTick)
  useEffect(() => {
    store.init()
  }, [])
  useEffect(() => {
    const onKey = (event) => {
      if (!(event.metaKey || event.ctrlKey) || String(event.key).toLowerCase() !== 'z') return
      const tag = (event.target && event.target.tagName ? event.target.tagName : '').toLowerCase()
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || (event.target && event.target.isContentEditable)) {
        return
      }
      event.preventDefault()
      if (event.shiftKey) store.redo()
      else store.undo()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const children = []
  children.push(h(Header, { key: 'header', store }))
  if (!store.loaded) {
    children.push(
      h(
        'div',
        { className: 'fm-loading', key: 'loading' },
        h('i', { className: 'fm-spinner' }),
        h('span', null, T('misc.loading')),
      ),
    )
  } else {
    if (store.offline) {
      children.push(
        h(
          'div',
          { key: 'offline', className: 'fm-offline' },
          h('span', { className: 'fm-offline-text' }, T('misc.offline')),
          h(
            Btn,
            { size: 'sm', icon: 'refresh', onClick: () => store.retryLoad() },
            T('save.reconnect'),
          ),
        ),
      )
    }
    if (store.conflict) {
      children.push(
        h(
          'div',
          { key: 'conflict', className: 'fm-conflict' },
          h(
            'div',
            { className: 'fm-conflict-text' },
            h('strong', null, T('save.conflictTitle')),
            h('span', null, T('save.conflictHint')),
          ),
          h(Btn, { size: 'sm', onClick: () => store.adoptServerVersion() }, T('save.loadServer')),
          h(Btn, { size: 'sm', variant: 'primary', onClick: () => store.overwriteWithLocal() }, T('save.useLocal')),
        ),
      )
    }
    children.push(
      h(
        'div',
        { className: 'fm-main', key: 'main' },
        store.view === 'projects'
          ? h('div', { className: 'fm-split' }, h(ProjectList, { store }), h(ProjectDetail, { store }))
          : store.view === 'board'
            ? h(BoardView, { store })
            : h(ScheduleView, { store }),
      ),
    )
  }
  children.push(h(DialogHost, { key: 'dialog', store }))
  children.push(h(Toast, { key: 'toast', toast: store.toastMessage }))

  return h('div', { className: 'fm-root' }, h('style', null, FM_STYLES), children)
}

/** 注册 zh / en 字典；同时覆盖当前激活语言 id，避免只注册 'zh' 而激活的是 'zh-CN'。 */
function registerDictionaries(ctx) {
  const seen = new Set()
  const disposers = []
  let active = ''
  try {
    const snapshot = ctx.locale.getLocale()
    active = snapshot && snapshot.active ? String(snapshot.active) : ''
  } catch {
    active = ''
  }
  const ids = ['zh', 'zh-CN', 'zh-Hans', 'en', 'en-US']
  if (active) ids.unshift(active)
  for (const id of ids) {
    if (!id || seen.has(id)) continue
    seen.add(id)
    const dict = /^zh/i.test(id) ? FM_DICT.zh : FM_DICT.en
    try {
      disposers.push(ctx.locale.register(FM_NS, id, dict))
    } catch (err) {
      console.warn('[finance-media-desk] locale register skipped for', id, err)
    }
  }
  return () => {
    for (const dispose of disposers) {
      try {
        dispose()
      } catch {
        /* ignore */
      }
    }
  }
}

/** 客户端插件入口：注册字典、主面板页面与侧栏图标。 */
function apply(ctx) {
  fmLocaleSvc = ctx.locale
  T = ctx.locale.bind(FM_NS)
  ctx.effect(() => registerDictionaries(ctx), 'finance-media-desk: dictionaries')

  const uiWorkspace = ctx.get ? ctx.get('uiWorkspace') : null
  fmStore = fmCreateStore({ ui: uiWorkspace, ctx })

  ctx.slots.inject('main', () =>
    ctx.slots.register({ name: 'main', key: 'finance-media-desk' }, Workbench),
  )
  ctx.slots.inject('sidebar.panellist', () =>
    ctx.slots.register(
      {
        name: 'sidebar.panellist',
        id: 'finance-media-desk',
        order: 6,
        label: () => T('app.sidebar'),
      },
      PanelIcon,
    ),
  )

  try {
    const betterSidebar = ctx.get ? ctx.get('betterSidebar') : null
    if (betterSidebar && typeof betterSidebar.registerTab === 'function') {
      ctx.effect(
        () =>
          betterSidebar.registerTab({
            id: 'finance-media-desk:desk',
            title: () => T('app.sidebar'),
            description: () => T('app.subtitle'),
            icon: (size) => h(PanelIcon, { size }),
            order: 60,
            single: true,
            component: Workbench,
          }),
        'finance-media-desk: better-sidebar tab',
      )
    }
  } catch (err) {
    console.warn('[finance-media-desk] better-sidebar tab skipped:', err)
  }
}

/* ===== 99-styles.js ===== */
/* 工作台配色以宿主 token 为回退，按主题明度派生纸白、炭灰与墨绿。 */

const FM_STYLES = `
.fm-root {
  --fm-bg: var(--dsw-alias-bg-base);
  --fm-surface: var(--dsw-alias-bg-layer-1);
  --fm-surface-2: var(--dsw-alias-bg-layer-2);
  --fm-overlay: var(--dsw-alias-bg-overlay);
  --fm-border: var(--dsw-alias-border-l2);
  --fm-border-strong: color-mix(in srgb, var(--dsw-alias-label-primary) 18%, transparent);
  --fm-hover: color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent);
  --fm-text: var(--dsw-alias-label-primary);
  --fm-muted: var(--dsw-alias-label-secondary);
  --fm-brand: var(--dsw-alias-brand-primary);
  --fm-success: var(--dsw-alias-state-success-primary);
  --fm-warn: var(--dsw-alias-state-warn-primary);
  --fm-error: var(--dsw-alias-state-error-primary);
  --fm-idle: var(--dsw-alias-state-idle-primary);
  --fm-brand-weak: color-mix(in srgb, var(--fm-brand) 11%, transparent);
  --fm-brand-line: color-mix(in srgb, var(--fm-brand) 35%, transparent);
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  background: var(--fm-bg);
  color: var(--fm-text);
  font-size: 13px;
  line-height: 1.5;
  font-variant-numeric: tabular-nums;
}
/* 从宿主的实际明度推导配色，不依赖操作系统的深浅模式。 */
@supports (color: oklch(from black calc(l * .5) .08 165)) {
  .fm-root {
    --fm-bg: oklch(from var(--dsw-alias-bg-base) calc(.10 + l * .86) .011 85);
    --fm-surface: oklch(from var(--dsw-alias-bg-base) calc(.16 + l * .83) .005 85);
    --fm-surface-2: oklch(from var(--dsw-alias-bg-base) calc(.20 + l * .72) .014 100);
    --fm-overlay: var(--fm-surface);
    --fm-text: oklch(from var(--dsw-alias-label-primary) clamp(.24, l, .94) .016 157);
    --fm-brand: oklch(from var(--dsw-alias-label-primary) calc(.33 + l * .49) .084 164);
    --fm-muted: color-mix(in oklab, var(--fm-text) 74%, var(--fm-surface));
    --fm-border: color-mix(in oklab, var(--fm-text) 18%, var(--fm-surface));
  }
}
.fm-root, .fm-root * { box-sizing: border-box; }
.fm-root button { font: inherit; }
/* 注意：这里不要给 button 设 color: inherit —— 会覆盖 .fm-btn-primary 等在深色底上的反白文字。 */
.fm-root h1, .fm-root h2, .fm-root h3, .fm-root p { margin: 0; }
.fm-root svg { flex: none; }

/* ---------- 顶部 ---------- */
.fm-header {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 10px 16px;
  border-bottom: 1px solid var(--fm-border);
  background: var(--fm-surface);
  flex: none;
}
.fm-brand { display: flex; align-items: center; gap: 10px; min-width: 0; }
.fm-logo { display: flex; align-items: center; justify-content: center; }
.fm-brand-text { min-width: 0; }
.fm-brand-title { font-size: 14.5px; font-weight: 650; letter-spacing: 0.2px; white-space: nowrap; }
.fm-brand-sub { font-size: 11px; color: var(--fm-muted); white-space: nowrap; }
.fm-view-tabs {
  display: flex;
  gap: 2px;
  padding: 2px;
  border-radius: 9px;
  background: var(--fm-surface-2);
  border: 1px solid var(--fm-border);
}
.fm-view-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: none;
  background: transparent;
  color: var(--fm-muted);
  padding: 5px 12px;
  border-radius: 7px;
  font-size: 12.5px;
  cursor: pointer;
}
.fm-view-tab:hover { color: var(--fm-text); }
.fm-view-tab.is-active { background: var(--fm-bg); color: var(--fm-brand); box-shadow: 0 1px 2px color-mix(in srgb, var(--fm-text) 8%, transparent); }
.fm-header-right { display: flex; align-items: center; gap: 6px; margin-left: auto; }
.fm-save { display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; color: var(--fm-muted); margin-right: 6px; }
.fm-save-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--fm-success); display: inline-block; }
.fm-save.is-saving .fm-save-dot { background: var(--fm-warn); animation: fm-pulse 1.1s ease-in-out infinite; }
.fm-save.is-error { color: var(--fm-error); }
.fm-save-time { font-style: normal; opacity: 0.7; }
@keyframes fm-pulse { 0%, 100% { opacity: 0.35; } 50% { opacity: 1; } }

.fm-offline {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 6px 16px;
  font-size: 12px;
  background: color-mix(in srgb, var(--fm-warn) 14%, transparent);
  color: var(--fm-text);
  border-bottom: 1px solid var(--fm-border);
  flex: none;
}
.fm-offline-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fm-conflict {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  font-size: 12px;
  background: color-mix(in srgb, var(--fm-warn) 10%, transparent);
  border-bottom: 1px solid var(--fm-border);
  flex: none;
}
.fm-conflict-text { display: flex; flex-direction: column; gap: 1px; flex: 1; min-width: 0; }
.fm-conflict-text strong { font-size: 12.5px; }
.fm-conflict-text span { color: var(--fm-muted); font-size: 11.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

/* ---------- 布局 ---------- */
.fm-main { flex: 1; min-height: 0; display: flex; overflow: hidden; }
.fm-split { display: flex; flex: 1; min-height: 0; overflow: hidden; }
.fm-loading { display: flex; flex-direction: column; gap: 10px; align-items: center; justify-content: center; flex: 1; color: var(--fm-muted); font-size: 13px; }
.fm-spinner {
  width: 22px; height: 22px; border-radius: 50%;
  border: 2px solid color-mix(in srgb, var(--fm-brand) 25%, transparent);
  border-top-color: var(--fm-brand);
  animation: fm-spin 0.9s linear infinite;
}
@keyframes fm-spin { to { transform: rotate(360deg); } }

/* ---------- 列表 ---------- */
.fm-list { width: 318px; flex: none; display: flex; flex-direction: column; min-height: 0; border-right: 1px solid var(--fm-border); background: var(--fm-bg); }
.fm-list-head { padding: 10px 12px; display: flex; flex-direction: column; gap: 8px; border-bottom: 1px solid var(--fm-border); flex: none; }
.fm-search { display: flex; align-items: center; gap: 6px; padding: 0 8px; border: 1px solid var(--fm-border); border-radius: 8px; background: var(--fm-surface); height: 30px; }
.fm-search svg { color: var(--fm-muted); }
.fm-search-input { flex: 1; min-width: 0; border: none; outline: none; background: transparent; color: var(--fm-text); font-size: 12.5px; }
.fm-search-input::placeholder { color: var(--fm-muted); }
.fm-filters { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; }
.fm-list-count { margin-left: auto; font-size: 11px; color: var(--fm-muted); white-space: nowrap; }
.fm-list-body { flex: 1; min-height: 0; overflow-y: auto; padding: 6px 8px 20px; }
.fm-list-none { padding: 28px 10px; text-align: center; color: var(--fm-muted); font-size: 12px; }
.fm-row {
  display: flex; flex-direction: column; gap: 5px; width: 100%; text-align: left;
  padding: 9px 10px; margin-bottom: 2px; border: 1px solid transparent; border-left: 2px solid transparent;
  border-radius: 9px; background: transparent; cursor: pointer;
}
.fm-row:hover { background: var(--fm-hover); }
.fm-row.is-active { background: var(--fm-brand-weak); border-color: var(--fm-brand-line); border-left-color: var(--fm-brand); }
.fm-row { position: relative; padding-right: 34px; }
.fm-row-actions { position: absolute; right: 3px; top: 50%; transform: translateY(-50%); display: flex; opacity: 0; transition: opacity 0.12s ease; }
.fm-row:hover .fm-row-actions, .fm-row:focus-within .fm-row-actions, .fm-row.is-active .fm-row-actions { opacity: 1; }
.fm-row-top { display: flex; align-items: center; gap: 6px; justify-content: space-between; }
.fm-row-title { display: flex; align-items: center; gap: 5px; font-size: 13px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
.fm-row-date { font-size: 11px; color: var(--fm-muted); flex: none; }
.fm-row-bottom { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.fm-row-stage { font-size: 11px; color: var(--fm-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

/* ---------- 进度点 ---------- */
.fm-dots { display: inline-flex; align-items: center; gap: 3px; flex: none; }
.fm-dot { width: 5px; height: 5px; border-radius: 50%; background: color-mix(in srgb, var(--fm-muted) 28%, transparent); display: inline-block; }
.fm-dot.is-done { background: var(--fm-brand); }
.fm-dot.is-active { background: var(--fm-brand); box-shadow: 0 0 0 2px color-mix(in srgb, var(--fm-brand) 22%, transparent); }
.fm-dots.is-compact .fm-dot { width: 4px; height: 4px; }

/* ---------- 标签 / 按钮 ---------- */
.fm-tag { font-style: normal; font-size: 10.5px; line-height: 1.6; padding: 0 5px; border-radius: 4px; background: var(--fm-surface-2); color: var(--fm-muted); white-space: nowrap; }
.fm-tag.is-soft, .fm-tag.fm-tag-soft { background: var(--fm-brand-weak); color: var(--fm-brand); }
.fm-tag.fm-tag-warn { background: color-mix(in srgb, var(--fm-warn) 16%, transparent); color: var(--fm-text); border: 1px solid color-mix(in srgb, var(--fm-warn) 45%, transparent); }
.fm-chips { display: flex; flex-wrap: wrap; gap: 4px; }
.fm-chip {
  padding: 2px 9px; border-radius: 999px; border: 1px solid var(--fm-border);
  background: transparent; color: var(--fm-muted); font-size: 11.5px; cursor: pointer;
}
.fm-chip:hover { color: var(--fm-text); border-color: var(--fm-border-strong); background: var(--fm-hover); }
.fm-chip.is-active { background: var(--fm-brand-weak); border-color: var(--fm-brand-line); color: var(--fm-brand); }
.fm-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  height: 30px; padding: 0 11px; border-radius: 8px; border: 1px solid var(--fm-border);
  background: var(--fm-surface); color: var(--fm-text); font-size: 12.5px; cursor: pointer;
  white-space: nowrap; transition: background 0.12s ease, border-color 0.12s ease;
}
.fm-btn:hover:not(:disabled) { background: var(--fm-hover); border-color: var(--fm-border-strong); }
.fm-btn:disabled { opacity: 0.45; cursor: default; }
.fm-btn-primary { background: var(--fm-brand); border-color: var(--fm-brand); color: var(--fm-bg); }
.fm-btn-primary:hover:not(:disabled) { background: color-mix(in srgb, var(--fm-brand) 88%, var(--fm-text)); border-color: var(--fm-brand); }
.fm-btn-ghost { background: transparent; }
.fm-btn-subtle { background: transparent; border-color: transparent; color: var(--fm-muted); }
.fm-btn-subtle:hover:not(:disabled) { color: var(--fm-text); background: var(--fm-surface-2); }
.fm-btn-danger { color: var(--fm-error); border-color: color-mix(in srgb, var(--fm-error) 40%, transparent); background: transparent; }
.fm-btn-danger:hover:not(:disabled) { background: color-mix(in srgb, var(--fm-error) 10%, transparent); }
.fm-btn-sm { height: 26px; padding: 0 9px; font-size: 11.5px; border-radius: 7px; }
.fm-btn.is-active { background: var(--fm-brand-weak); color: var(--fm-brand); border-color: var(--fm-brand-line); }
.fm-icon-btn {
  display: inline-flex; align-items: center; justify-content: center;
  width: 28px; height: 28px; border-radius: 7px; border: 1px solid transparent;
  background: transparent; color: var(--fm-muted); cursor: pointer; flex: none;
}
.fm-icon-btn:hover:not(:disabled) { background: var(--fm-hover); color: var(--fm-text); }
.fm-icon-btn:disabled { opacity: 0.35; cursor: default; }
.fm-icon-btn.is-active { color: var(--fm-warn); background: color-mix(in srgb, var(--fm-warn) 12%, transparent); }
.fm-icon-btn.is-danger:hover:not(:disabled) { color: var(--fm-error); background: color-mix(in srgb, var(--fm-error) 12%, transparent); }
.fm-icon { display: block; }

/* ---------- 详情 ---------- */
.fm-detail { flex: 1; min-width: 0; display: flex; overflow: hidden; }
.fm-detail-main { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.fm-detail-head { padding: 12px 16px 10px; border-bottom: 1px solid var(--fm-border); display: flex; flex-direction: column; gap: 8px; flex: none; }
.fm-detail-title-row { display: flex; align-items: center; gap: 8px; min-width: 0; }
.fm-episode-no { font-size: 11px; color: var(--fm-muted); white-space: nowrap; letter-spacing: 0.3px; }
.fm-title-input {
  flex: 1; min-width: 0; border: none; background: transparent; outline: none;
  font-size: 17px; font-weight: 650; color: var(--fm-text); padding: 2px 0; border-bottom: 1px solid transparent;
}
.fm-title-input:focus { border-bottom-color: var(--fm-brand-line); }
.fm-title-input::placeholder { color: var(--fm-muted); font-weight: 500; }
.fm-title-actions { display: flex; align-items: center; gap: 2px; margin-left: auto; flex: none; }
.fm-status-chip { font-size: 11px; padding: 1px 8px; border-radius: 999px; white-space: nowrap; border: 1px solid transparent; flex: none; color: var(--fm-text); }
.fm-status-draft { border-color: color-mix(in srgb, var(--fm-idle) 60%, transparent); background: color-mix(in srgb, var(--fm-idle) 18%, transparent); }
.fm-status-scheduled { border-color: color-mix(in srgb, var(--fm-warn) 60%, transparent); background: color-mix(in srgb, var(--fm-warn) 16%, transparent); }
.fm-status-published { border-color: color-mix(in srgb, var(--fm-success) 60%, transparent); background: color-mix(in srgb, var(--fm-success) 16%, transparent); }
.fm-detail-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; }
.fm-meta-item { display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; color: var(--fm-muted); }
.fm-meta-item > span:first-child { white-space: nowrap; }
.fm-meta-check { cursor: pointer; }
.fm-meta-check input { accent-color: var(--fm-brand); }
.fm-meta-progress { display: inline-flex; align-items: center; gap: 8px; font-size: 11px; color: var(--fm-muted); margin-left: auto; }
.fm-input-inline { width: 132px; height: 26px; padding: 2px 7px; font-size: 11.5px; }
.fm-input-narrow { width: 74px; }

/* ---------- 阶段轨 ---------- */
.fm-rail { display: flex; align-items: stretch; gap: 6px; padding: 9px 16px; border-bottom: 1px solid var(--fm-border); overflow-x: auto; flex: none; }
.fm-rail-group { display: flex; flex-direction: column; gap: 3px; padding-right: 8px; border-right: 1px dashed var(--fm-border); }
.fm-rail-group:last-child { border-right: none; padding-right: 0; }
.fm-rail-group-name { font-size: 10px; letter-spacing: 0.6px; color: var(--fm-muted); text-transform: uppercase; }
.fm-rail-steps { display: flex; gap: 3px; }
.fm-step {
  display: inline-flex; align-items: center; gap: 5px; height: 30px; padding: 0 9px;
  border-radius: 8px; border: 1px solid transparent; background: transparent;
  color: var(--fm-muted); font-size: 12px; cursor: pointer; white-space: nowrap;
}
.fm-step:hover { background: var(--fm-surface-2); color: var(--fm-text); }
.fm-step.is-done { color: var(--fm-text); }
.fm-step.is-done .fm-step-icon { color: var(--fm-success); }
.fm-step.is-active { background: var(--fm-brand-weak); border-color: var(--fm-brand-line); color: var(--fm-brand); font-weight: 600; }
.fm-step.is-active .fm-step-icon { color: var(--fm-brand); }
.fm-step-check { display: inline-flex; color: var(--fm-success); }
.fm-step-icon { display: inline-flex; }

.fm-stage-bar { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 9px 16px; border-bottom: 1px solid var(--fm-border); flex: none; }
.fm-stage-name { display: inline-flex; align-items: center; gap: 7px; color: var(--fm-brand); }
.fm-stage-name strong { font-size: 13.5px; color: var(--fm-text); }
.fm-stage-actions { display: flex; align-items: center; gap: 4px; }
.fm-stage-scroll { flex: 1; min-height: 0; overflow-y: auto; padding: 14px 16px 48px; }
.fm-stage { max-width: 1120px; display: flex; flex-direction: column; gap: 14px; }

/* ---------- 表单 ---------- */
.fm-form { display: flex; flex-direction: column; gap: 12px; }
.fm-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 14px; }
.fm-field { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.fm-field-wide { grid-column: 1 / -1; }
.fm-field-label { font-size: 11px; font-weight: 600; color: var(--fm-muted); letter-spacing: 0.2px; }
.fm-field-hint { font-size: 11px; color: var(--fm-muted); }
.fm-input {
  width: 100%; min-width: 0; padding: 6px 8px; border-radius: 7px;
  border: 1px solid var(--fm-border); background: var(--fm-surface); color: var(--fm-text); font-size: 12.5px;
  outline: none; font-family: inherit;
}
.fm-input:hover { border-color: var(--fm-border-strong); }
.fm-input:focus { border-color: var(--fm-brand); box-shadow: 0 0 0 2px var(--fm-brand-weak); }
.fm-input::placeholder { color: var(--fm-muted); }
.fm-textarea { resize: vertical; min-height: 44px; line-height: 1.55; }
.fm-select { appearance: auto; cursor: pointer; }
.fm-block { display: flex; flex-direction: column; gap: 8px; }
.fm-hint { font-size: 11.5px; color: var(--fm-muted); }
.fm-alert { font-size: 11.5px; color: var(--fm-error); background: color-mix(in srgb, var(--fm-error) 10%, transparent); border: 1px solid color-mix(in srgb, var(--fm-error) 30%, transparent); padding: 5px 8px; border-radius: 7px; }
.fm-inline { display: flex; align-items: center; gap: 6px; }
.fm-inline-grow { flex: 1; min-width: 0; }

/* ---------- 区块头 ---------- */
.fm-section-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
.fm-section-titles { min-width: 0; }
.fm-section-title { font-size: 12.5px; font-weight: 650; }
.fm-section-hint { font-size: 11px; color: var(--fm-muted); }
.fm-section-actions { display: flex; gap: 4px; flex: none; }

/* ---------- 表格 ---------- */
.fm-table-wrap { display: flex; flex-direction: column; gap: 6px; }
.fm-table { width: 100%; border: 1px solid var(--fm-border); border-radius: 9px; overflow: hidden; overflow-x: auto; background: var(--fm-surface); }
.fm-tr { display: grid; align-items: stretch; border-top: 1px solid var(--fm-border); }
.fm-tr:first-child { border-top: none; }
.fm-th { background: var(--fm-surface-2); color: var(--fm-muted); font-size: 10.5px; letter-spacing: 0.2px; }
.fm-th > span { padding: 6px 8px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.fm-tr:not(.fm-th) > .fm-input { border: none; border-radius: 0; background: transparent; padding: 6px 8px; height: 100%; min-height: 30px; }
.fm-tr:not(.fm-th) > .fm-input:focus { box-shadow: inset 0 0 0 1px var(--fm-brand); background: var(--fm-bg); }
.fm-tr:not(.fm-th) > .fm-textarea { min-height: 34px; }
.fm-tr:not(.fm-th) > .fm-icon-btn { margin: 2px; }
.fm-tr > .fm-icon-btn { align-self: center; }
.fm-table-empty { padding: 16px; color: var(--fm-muted); font-size: 12px; border: 1px dashed var(--fm-border-strong); border-radius: 9px; text-align: center; }
.fm-table-foot { display: flex; }

/* ---------- 空状态 ---------- */
.fm-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; padding: 40px 24px; text-align: center; color: var(--fm-muted); flex: 1; }
.fm-empty-mark { width: 50px; height: 50px; border-radius: 14px; display: flex; align-items: center; justify-content: center; background: var(--fm-brand-weak); color: var(--fm-brand); }
.fm-empty-title { font-size: 14px; color: var(--fm-text); font-weight: 650; }
.fm-empty-body { font-size: 12px; max-width: 420px; }
.fm-empty-actions { margin-top: 4px; }
.fm-empty-btns { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; }

/* ---------- 文案编辑 ---------- */
.fm-script-bar { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 8px 10px; border: 1px solid var(--fm-border); border-radius: 9px; background: var(--fm-surface); position: sticky; top: -14px; z-index: 2; flex-wrap: wrap; }
.fm-script-stat { display: flex; align-items: center; gap: 8px; }
.fm-script-stat strong { font-size: 13px; color: var(--fm-brand); }
.fm-parts { display: flex; flex-direction: column; gap: 12px; }
.fm-part { border: 1px solid var(--fm-border); border-radius: 10px; background: var(--fm-surface); overflow: hidden; }
.fm-part-head { display: flex; align-items: center; gap: 8px; padding: 7px 10px; border-bottom: 1px solid var(--fm-border); background: var(--fm-surface-2); }
.fm-part-index { font-size: 11px; color: var(--fm-muted); width: 20px; }
.fm-part-name { flex: 1; border: none; background: transparent; outline: none; font-size: 13px; font-weight: 650; color: var(--fm-text); padding: 3px 4px; border-radius: 5px; }
.fm-part-name:focus { background: var(--fm-bg); box-shadow: inset 0 0 0 1px var(--fm-brand); }
.fm-paragraphs { display: flex; flex-direction: column; gap: 8px; padding: 10px; }
.fm-paragraph { display: flex; gap: 8px; align-items: flex-start; }
.fm-paragraph-gutter { display: flex; flex-direction: column; align-items: center; gap: 2px; width: 58px; flex: none; padding-top: 4px; }
.fm-paragraph-no { font-size: 10.5px; color: var(--fm-muted); white-space: nowrap; }
.fm-paragraph .fm-textarea { flex: 1; }

/* ---------- 分镜编辑 ---------- */
.fm-shots { display: flex; flex-direction: column; gap: 10px; }
.fm-shot { border: 1px solid var(--fm-border); border-radius: 10px; background: var(--fm-surface); padding: 8px; display: flex; flex-direction: column; gap: 8px; }
.fm-shot-head { display: flex; align-items: center; gap: 6px; }
.fm-shot-no { font-size: 12px; font-weight: 700; color: var(--fm-brand); width: 26px; flex: none; }
.fm-shot-time { width: 96px; flex: none; }
.fm-shot-dash { color: var(--fm-muted); }
.fm-shot-seconds { width: 82px; flex: none; }
.fm-shot-status { width: 104px; flex: none; }
.fm-shot-head .fm-icon-btn { margin-left: auto; }
.fm-shot-body { display: grid; grid-template-columns: 1.15fr 1fr; gap: 8px; }
.fm-shot-meta { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.fm-metrics { display: grid; grid-template-columns: repeat(6, minmax(90px, 1fr)); gap: 8px; }

/* ---------- 侧栏卡片 ---------- */
.fm-aside { width: 252px; flex: none; border-left: 1px solid var(--fm-border); padding: 12px; overflow-y: auto; background: var(--fm-bg); }
.fm-card { border: 1px solid var(--fm-border); border-radius: 10px; background: var(--fm-surface); padding: 11px; margin-bottom: 10px; display: flex; flex-direction: column; gap: 8px; }
.fm-card-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.fm-card-title { font-size: 12px; font-weight: 650; color: var(--fm-muted); letter-spacing: 0.2px; }
.fm-card-head-actions { display: flex; gap: 2px; }
.fm-kv { display: flex; flex-direction: column; }
.fm-kv-row { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; padding: 2.5px 0; }
.fm-kv-label { font-size: 11.5px; color: var(--fm-muted); }
.fm-kv-value { font-size: 12.5px; font-weight: 600; }
.fm-countdown { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; border-top: 1px dashed var(--fm-border); padding-top: 7px; }
.fm-countdown strong { font-size: 17px; color: var(--fm-text); font-weight: 700; }
.fm-countdown.is-warn .fm-kv-label::before,
.fm-countdown.is-over .fm-kv-label::before,
.fm-countdown.is-done .fm-kv-label::before {
  content: ''; display: inline-block; width: 6px; height: 6px; border-radius: 50%;
  margin-right: 5px; vertical-align: middle; background: var(--fm-success);
}
.fm-countdown.is-warn .fm-kv-label::before { background: var(--fm-warn); }
.fm-countdown.is-over .fm-kv-label::before { background: var(--fm-error); }
.fm-folder { display: flex; flex-direction: column; gap: 6px; }
.fm-folder-path { display: flex; align-items: center; gap: 4px; font-size: 11px; color: var(--fm-muted); word-break: break-all; }
.fm-folder-path > span { flex: 1; min-width: 0; }
.fm-folder-dirs { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; }
.fm-folder-dir { display: flex; align-items: baseline; justify-content: space-between; gap: 4px; padding: 3px 6px; border-radius: 6px; background: var(--fm-surface-2); }
.fm-folder-dir em { font-style: normal; font-size: 10.5px; color: var(--fm-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fm-folder-dir strong { font-size: 11.5px; }
.fm-folder-subdirs { display: flex; flex-wrap: wrap; gap: 3px; align-items: center; }
.fm-docs { display: flex; flex-direction: column; gap: 2px; }
.fm-doc { display: flex; align-items: baseline; justify-content: space-between; gap: 6px; font-size: 11px; }
.fm-doc-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--fm-text); }
.fm-doc-size { color: var(--fm-muted); font-size: 10px; flex: none; }
.fm-folder-empty { display: flex; flex-direction: column; gap: 8px; align-items: flex-start; }

/* ---------- 弹窗 ---------- */
.fm-overlay {
  position: fixed; inset: 0; z-index: 90;
  display: flex; align-items: center; justify-content: center; padding: 24px;
  background: color-mix(in srgb, var(--fm-idle) 38%, transparent);
}
.fm-modal {
  width: min(520px, 100%); max-height: 86vh; display: flex; flex-direction: column;
  background: var(--fm-overlay); color: var(--fm-text);
  border: 1px solid var(--fm-border-strong); border-radius: 14px;
  box-shadow: 0 20px 60px color-mix(in srgb, var(--fm-text) 22%, transparent);
  overflow: hidden;
}
.fm-modal.is-wide { width: min(880px, 100%); }
.fm-modal-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 12px 14px; border-bottom: 1px solid var(--fm-border); flex: none; }
.fm-modal-title { font-size: 14px; font-weight: 650; }
.fm-modal-body { padding: 14px; overflow-y: auto; min-height: 0; }
.fm-modal-foot { padding: 10px 14px; border-top: 1px solid var(--fm-border); flex: none; }
.fm-modal-actions { display: flex; align-items: center; justify-content: flex-end; gap: 6px; }
.fm-modal-note { margin-right: auto; font-size: 11.5px; color: var(--fm-muted); }
.fm-confirm-text { font-size: 12.5px; line-height: 1.6; }

.fm-versions { display: flex; flex-direction: column; gap: 12px; }
.fm-versions-save { display: flex; gap: 8px; align-items: center; }
.fm-versions-save .fm-input { flex: 1; }
.fm-version-list { display: flex; flex-direction: column; gap: 6px; }
.fm-version { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 8px 10px; border: 1px solid var(--fm-border); border-radius: 9px; background: var(--fm-surface); }
.fm-version-main { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.fm-version-label { font-size: 12.5px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fm-version-meta { font-size: 11px; color: var(--fm-muted); }
.fm-version .fm-btn { flex: none; max-width: 320px; }

/* ---------- 导入 ---------- */
.fm-import { display: flex; flex-direction: column; gap: 9px; }
.fm-import-bar { display: flex; gap: 8px; }
.fm-import-tools { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.fm-import-list { max-height: 46vh; overflow-y: auto; border: 1px solid var(--fm-border); border-radius: 10px; }
.fm-import-loading { padding: 24px; text-align: center; color: var(--fm-muted); font-size: 12px; }
.fm-import-row { display: flex; align-items: flex-start; gap: 8px; padding: 8px 10px; border-top: 1px solid var(--fm-border); cursor: pointer; }
.fm-import-row:first-child { border-top: none; }
.fm-import-row:hover { background: var(--fm-surface-2); }
.fm-import-row.is-checked { background: var(--fm-brand-weak); }
.fm-import-row.is-imported { opacity: 0.62; cursor: default; }
.fm-import-row input { margin-top: 3px; accent-color: var(--fm-brand); }
.fm-import-main { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1; }
.fm-import-title { display: flex; align-items: baseline; gap: 6px; font-size: 12.5px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fm-import-date { font-style: normal; font-size: 11px; color: var(--fm-muted); font-weight: 400; }
.fm-import-meta { font-size: 11px; color: var(--fm-muted); }
.fm-import-tags { display: flex; flex-wrap: wrap; gap: 3px; }
.fm-idea-list { display: flex; flex-direction: column; gap: 6px; }
.fm-idea-row { display: flex; align-items: center; gap: 6px; }

/* ---------- 看板 ---------- */
.fm-board { flex: 1; display: grid; grid-template-columns: repeat(4, minmax(200px, 1fr)); gap: 10px; padding: 14px 16px; min-height: 0; overflow: auto; }
.fm-board-col { display: flex; flex-direction: column; min-height: 0; border: 1px solid var(--fm-border); border-radius: 11px; background: var(--fm-surface); overflow: hidden; }
.fm-board-col.is-over { border-color: var(--fm-brand); box-shadow: 0 0 0 2px var(--fm-brand-weak) inset; }
.fm-board-col-head { display: flex; align-items: center; justify-content: space-between; gap: 6px; padding: 9px 11px; border-bottom: 1px solid var(--fm-border); background: var(--fm-surface-2); flex: none; }
.fm-board-col-name { font-size: 12px; font-weight: 650; }
.fm-board-col-count { font-size: 11px; color: var(--fm-muted); background: var(--fm-bg); border: 1px solid var(--fm-border); border-radius: 999px; padding: 0 7px; }
.fm-board-col-body { flex: 1; min-height: 60px; overflow-y: auto; padding: 8px; display: flex; flex-direction: column; gap: 7px; }
.fm-board-empty { padding: 18px 8px; text-align: center; color: var(--fm-muted); font-size: 11.5px; }
.fm-board-card { display: flex; flex-direction: column; gap: 5px; text-align: left; padding: 9px 10px; border: 1px solid var(--fm-border); border-radius: 9px; background: var(--fm-bg); cursor: grab; }
.fm-board-card:hover { border-color: var(--fm-border-strong); background: var(--fm-hover); }
.fm-board-card.is-dragging { opacity: 0.5; }
.fm-board-card.is-active { border-color: var(--fm-brand-line); background: var(--fm-brand-weak); }
.fm-board-card-top { display: flex; align-items: center; gap: 5px; }
.fm-board-card-title { flex: 1; min-width: 0; font-size: 12.5px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fm-board-flag { width: 6px; height: 6px; border-radius: 50%; background: var(--fm-warn); display: inline-block; flex: none; }
.fm-board-card-meta { display: flex; justify-content: space-between; gap: 6px; font-size: 11px; color: var(--fm-muted); }

/* ---------- 排期 ---------- */
.fm-schedule { flex: 1; display: flex; flex-direction: column; gap: 10px; padding: 14px 16px; min-height: 0; overflow: auto; }
.fm-schedule-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.fm-schedule-nav { display: flex; align-items: center; gap: 6px; }
.fm-schedule-title { font-size: 15px; font-weight: 650; min-width: 108px; text-align: center; }
.fm-schedule-legend { display: flex; gap: 10px; flex-wrap: wrap; }
.fm-legend { display: inline-flex; align-items: center; gap: 5px; font-size: 11px; color: var(--fm-muted); }
.fm-legend::before { content: ''; width: 7px; height: 7px; border-radius: 2px; background: var(--fm-idle); display: inline-block; }
.fm-legend-scheduled::before { background: var(--fm-warn); }
.fm-legend-published::before { background: var(--fm-success); }
.fm-legend-draft::before { background: var(--fm-idle); }
.fm-calendar { border: 1px solid var(--fm-border); border-radius: 11px; overflow: hidden; background: var(--fm-surface); }
.fm-cal-head { display: grid; grid-template-columns: repeat(7, 1fr); background: var(--fm-surface-2); border-bottom: 1px solid var(--fm-border); }
.fm-cal-weekday { padding: 6px 8px; font-size: 11px; color: var(--fm-muted); text-align: center; }
.fm-cal-cell { min-height: 92px; border-top: 1px solid var(--fm-border); border-left: 1px solid var(--fm-border); padding: 4px 5px; display: flex; flex-direction: column; gap: 3px; }
.fm-cal-cell:nth-child(7n + 2) { border-left: none; }
.fm-cal-cell.is-out { background: color-mix(in srgb, var(--fm-surface-2) 60%, transparent); }
.fm-cal-cell.is-today { box-shadow: inset 0 0 0 1px var(--fm-brand-line); }
.fm-cal-date { display: flex; align-items: center; justify-content: space-between; font-size: 11px; color: var(--fm-muted); padding: 1px 2px; }
.fm-cal-cell.is-today .fm-cal-date span { color: var(--fm-brand); font-weight: 700; }
.fm-cal-date em { font-style: normal; font-size: 10px; }
.fm-cal-items { display: flex; flex-direction: column; gap: 2px; min-height: 0; }
.fm-cal-item { display: flex; flex-direction: column; gap: 0; text-align: left; border: none; border-left: 2px solid var(--fm-idle); border-radius: 4px; background: var(--fm-surface-2); padding: 2px 5px; cursor: pointer; overflow: hidden; }
.fm-cal-item:hover { background: var(--fm-brand-weak); }
.fm-cal-item.fm-cal-scheduled { border-left-color: var(--fm-warn); }
.fm-cal-item.fm-cal-published { border-left-color: var(--fm-success); }
.fm-cal-item-time { font-size: 9.5px; color: var(--fm-muted); }
.fm-cal-item-title { font-size: 10.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fm-schedule-foot { display: flex; justify-content: flex-end; }

/* ---------- Toast ---------- */
.fm-toast {
  position: fixed; left: 50%; bottom: 26px; transform: translateX(-50%); z-index: 120;
  padding: 8px 16px; border-radius: 999px; font-size: 12px;
  background: var(--fm-overlay); color: var(--fm-text);
  border: 1px solid var(--fm-border-strong);
  box-shadow: 0 8px 30px color-mix(in srgb, var(--fm-text) 16%, transparent);
  max-width: 70vw; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.fm-toast-success { border-color: color-mix(in srgb, var(--fm-success) 45%, transparent); }
.fm-toast-warn { border-color: color-mix(in srgb, var(--fm-warn) 45%, transparent); color: var(--fm-warn); }
.fm-toast-error { border-color: color-mix(in srgb, var(--fm-error) 45%, transparent); color: var(--fm-error); }

/* ---------- AI 选题助手 ---------- */
.fm-ai {
  border: 1px solid var(--fm-brand-line);
  border-radius: 11px;
  background: color-mix(in srgb, var(--fm-brand) 4%, var(--fm-surface));
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.fm-ai-head { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
.fm-ai-modelbar { display: inline-flex; align-items: center; gap: 4px; }
.fm-ai-model-select { height: 26px; font-size: 11.5px; padding: 1px 6px; max-width: 240px; width: auto; }
.fm-ai-modelbar .fm-icon-btn { width: 24px; height: 24px; }
.fm-ai-title { display: inline-flex; align-items: center; gap: 6px; color: var(--fm-brand); }
.fm-ai-title strong { font-size: 13px; color: var(--fm-text); }
.fm-ai-model { font-size: 11px; color: var(--fm-muted); border: 1px solid var(--fm-border); border-radius: 999px; padding: 0 8px; }
.fm-ai-last { margin-left: auto; }
.fm-ai-form { display: flex; flex-direction: column; gap: 8px; }
.fm-ai-actions { display: flex; align-items: center; gap: 8px; }
.fm-spinner-sm { width: 16px; height: 16px; }
.fm-ai-sources { display: flex; flex-direction: column; gap: 4px; border-top: 1px dashed var(--fm-border); padding-top: 8px; }
.fm-ai-src { display: flex; align-items: baseline; gap: 6px; font-size: 11px; min-width: 0; }
.fm-ai-src-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--fm-idle); flex: none; align-self: center; }
.fm-ai-src-dot.is-ok { background: var(--fm-success); }
.fm-ai-src-dot.is-fail { background: var(--fm-error); }
.fm-ai-src-title { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fm-ai-src-meta { flex: none; max-width: 45%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--fm-muted); }
.fm-ai-results { display: flex; flex-direction: column; gap: 8px; }
.fm-ai-results-head { display: flex; align-items: baseline; gap: 8px; font-size: 12.5px; }
.fm-ai-sugg { border: 1px solid var(--fm-border); border-radius: 10px; background: var(--fm-surface); padding: 10px; display: flex; flex-direction: column; gap: 8px; }
.fm-ai-sugg-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.fm-ai-sugg-no { font-size: 11px; font-weight: 700; color: var(--fm-brand); }
.fm-ai-sugg-title { flex: 1; min-width: 0; font-size: 13px; }
.fm-ai-sugg-actions { display: flex; gap: 6px; flex: none; }
.fm-ai-sugg-titles { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; }
.fm-ai-sugg-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 12px; }
.fm-ai-sugg-field { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.fm-ai-sugg-label { font-size: 10.5px; color: var(--fm-muted); letter-spacing: 0.2px; }
.fm-ai-sugg-text { font-size: 12px; line-height: 1.55; white-space: pre-wrap; }
.fm-ai-sugg-fit { display: flex; gap: 6px; align-items: baseline; font-size: 11.5px; color: var(--fm-muted); border-top: 1px dashed var(--fm-border); padding-top: 6px; }
.fm-ai-rounds { display: flex; flex-wrap: wrap; gap: 4px; border-top: 1px dashed var(--fm-border); padding-top: 8px; }
.fm-ai-round { display: inline-flex; align-items: center; gap: 4px; padding: 2px 9px; border-radius: 999px; border: 1px solid var(--fm-border); background: transparent; color: var(--fm-muted); font-size: 11px; cursor: pointer; }
.fm-ai-round:hover { color: var(--fm-text); border-color: var(--fm-border-strong); }
.fm-ai-round.is-active { background: var(--fm-brand-weak); border-color: var(--fm-brand-line); color: var(--fm-brand); }
.fm-ai-round-mark { font-style: normal; font-size: 10px; opacity: 0.8; }
.fm-ai-viewfeedback { margin-left: auto; max-width: 45%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fm-ai-refine { display: flex; flex-direction: column; gap: 6px; border-top: 1px dashed var(--fm-border); padding-top: 9px; }
.fm-ai-chips { display: flex; flex-wrap: wrap; gap: 4px; }
.fm-ai-search { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.fm-ai-searchinfo { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; font-size: 11px; color: var(--fm-muted); border-top: 1px dashed var(--fm-border); padding-top: 7px; }
.fm-ai-sugg-change { font-size: 11.5px; color: var(--fm-muted); background: var(--fm-surface-2); border-radius: 6px; padding: 3px 7px; display: flex; gap: 6px; align-items: baseline; }
.fm-plan {
  border: 1px solid var(--fm-border);
  border-radius: 11px;
  background: var(--fm-surface);
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.fm-plan-head { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
.fm-plan-actions { margin-left: auto; display: flex; gap: 6px; }
.fm-plan-body { display: flex; flex-direction: column; gap: 10px; }
.fm-plan-sec { display: flex; flex-direction: column; gap: 4px; }
.fm-plan-sec-title { font-size: 11px; font-weight: 600; color: var(--fm-muted); letter-spacing: 0.2px; }
.fm-plan-list { margin: 0; padding-left: 18px; font-size: 12px; line-height: 1.6; display: flex; flex-direction: column; gap: 2px; }
.fm-plan-items { display: flex; flex-direction: column; gap: 4px; }
.fm-plan-item { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px; font-size: 12px; line-height: 1.5; }
.fm-plan-item strong { font-weight: 600; }
.fm-plan-note { color: var(--fm-muted); font-size: 11px; }
.fm-plan-query { font-size: 11px; color: var(--fm-brand); background: var(--fm-brand-weak); border-radius: 4px; padding: 0 5px; }
.fm-plan-go { display: flex; flex-wrap: wrap; gap: 6px; border-top: 1px dashed var(--fm-border); padding-top: 8px; }
.fm-context {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 10px;
  margin-bottom: 12px;
  border: 1px dashed var(--fm-brand-line);
  border-radius: 9px;
  background: color-mix(in srgb, var(--fm-brand) 5%, transparent);
  font-size: 12px;
  min-width: 0;
}
.fm-context-label { color: var(--fm-muted); font-size: 11px; flex: none; }
.fm-context-text { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 52%; }
.fm-context-sub { color: var(--fm-muted); font-size: 11px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 26%; }
.fm-context .fm-btn { margin-left: auto; flex: none; }

/* ---------- 研究阶段 ---------- */
.fm-research { display: flex; flex-direction: column; gap: 18px; }
.fm-research-modelbar {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  padding: 6px 10px;
  border: 1px solid var(--fm-border);
  border-radius: 9px;
  background: var(--fm-surface);
  font-size: 11.5px;
}
.fm-research-modelbar .fm-hint { margin-left: auto; max-width: 70%; }
.fm-research-modelbar .fm-ai-model-select { max-width: 280px; }
.fm-ai-error { display: flex; flex-direction: column; gap: 6px; }
.fm-error-model { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.fm-material-model { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 11.5px; }
.fm-material-model .fm-hint { margin-left: auto; }
.fm-research-cta { border: 1px solid var(--fm-border); border-radius: 10px; background: var(--fm-surface); padding: 12px; }
.fm-ai-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.fm-ai-reply {
  border: 1px solid var(--fm-brand-line);
  border-radius: 9px;
  background: color-mix(in srgb, var(--fm-brand) 6%, transparent);
  padding: 8px 10px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.fm-ai-reply strong { font-size: 11px; color: var(--fm-brand); letter-spacing: 0.2px; }
.fm-ai-reply p { font-size: 12px; line-height: 1.6; white-space: pre-wrap; }
.fm-research-angles { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.fm-research-gaps { display: flex; flex-direction: column; gap: 4px; border-top: 1px dashed var(--fm-border); padding-top: 8px; }
.fm-alert-list { margin: 0; padding-left: 18px; }
.fm-outline-list { display: flex; flex-direction: column; gap: 8px; }
.fm-outline-sec {
  border: 1px solid var(--fm-border);
  border-radius: 9px;
  background: var(--fm-surface);
  padding: 8px 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.fm-outline-sec-head { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.fm-outline-index { font-size: 11px; font-weight: 700; color: var(--fm-brand); flex: none; width: 24px; }
.fm-outline-title { flex: 1; min-width: 180px; font-weight: 600; }
.fm-outline-sec-foot { display: flex; align-items: center; gap: 6px; }
.fm-outline-queries { flex: 1; min-width: 160px; font-size: 11.5px; }
.fm-outline-feedback { display: flex; align-items: flex-start; gap: 8px; border-top: 1px dashed var(--fm-border); padding-top: 9px; }
.fm-outline-feedback .fm-textarea { flex: 1; }
.fm-outline-feedback .fm-btn { flex: none; }
.fm-research-history { display: flex; flex-direction: column; gap: 5px; border-top: 1px dashed var(--fm-border); padding-top: 8px; }
.fm-history-row { display: flex; align-items: center; gap: 8px; font-size: 11.5px; min-width: 0; }
.fm-history-row strong { flex: none; color: var(--fm-brand); }
.fm-history-change { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
.fm-history-feedback { color: var(--fm-muted); font-style: normal; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 34%; }
.fm-history-row .fm-btn { margin-left: auto; flex: none; }
.fm-folder-line { display: flex; align-items: center; gap: 6px; font-size: 11.5px; min-width: 0; }
.fm-folder-line .fm-folder-path { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 60%; color: var(--fm-muted); }
.fm-tabs { display: flex; gap: 4px; flex-wrap: wrap; }
.fm-material-form { border: 1px solid var(--fm-border); border-radius: 9px; background: var(--fm-surface-2); padding: 9px; }
.fm-material-form-body { display: flex; flex-direction: column; gap: 6px; }
.fm-material-form-foot { display: flex; align-items: center; gap: 6px; }
.fm-material-form-foot .fm-btn { margin-left: auto; }
.fm-dropzone {
  border: 1px dashed var(--fm-border-strong);
  border-radius: 9px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 7px;
  color: var(--fm-muted);
  font-size: 11.5px;
  text-align: center;
}
.fm-block.is-dragging .fm-dropzone { border-color: var(--fm-brand); background: var(--fm-brand-weak); color: var(--fm-brand); }
.fm-materials { display: flex; flex-direction: column; border: 1px solid var(--fm-border); border-radius: 9px; overflow: hidden; }
.fm-material {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 9px;
  border-bottom: 1px solid var(--fm-border);
  font-size: 11.5px;
  min-width: 0;
}
.fm-material:last-child { border-bottom: none; }
.fm-material-code { font-weight: 700; color: var(--fm-brand); flex: none; width: 34px; }
.fm-material-kind { flex: none; font-size: 10.5px; color: var(--fm-muted); border: 1px solid var(--fm-border); border-radius: 4px; padding: 0 4px; }
.fm-material-title {
  flex: 1;
  min-width: 0;
  border: none;
  background: transparent;
  color: var(--fm-text);
  text-align: left;
  cursor: pointer;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 0;
}
.fm-material-title:hover { color: var(--fm-brand); }
.fm-material-meta { flex: none; color: var(--fm-muted); }
.fm-material-summary { flex: 0 1 24%; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--fm-muted); font-size: 11px; }
.fm-digest-progress { display: flex; align-items: center; gap: 8px; font-size: 11.5px; color: var(--fm-brand); }
.fm-digest { border: 1px solid var(--fm-border); border-radius: 9px; background: var(--fm-surface); padding: 9px; display: flex; flex-direction: column; gap: 7px; }
.fm-digest-head { display: flex; align-items: baseline; gap: 7px; flex-wrap: wrap; }
.fm-digest-head .fm-hint { margin-left: auto; }
.fm-digest-summary { font-size: 12px; line-height: 1.7; white-space: pre-wrap; }
.fm-digest-block { display: flex; flex-direction: column; gap: 3px; border-top: 1px dashed var(--fm-border); padding-top: 6px; }
.fm-digest-segment { display: flex; align-items: baseline; gap: 6px; font-size: 11.5px; min-width: 0; }
.fm-digest-segment strong { flex: none; color: var(--fm-brand); }
.fm-digest-segment-title { flex: none; font-weight: 600; max-width: 40%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fm-selection-info { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.fm-material-section { flex: none; max-width: 18%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--fm-brand); }
.fm-material-note { flex: none; max-width: 22%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--fm-muted); }
.fm-material-text-body { display: flex; flex-direction: column; gap: 8px; }
.fm-material-text {
  margin: 0;
  max-height: 62vh;
  overflow: auto;
  white-space: pre-wrap;
  word-break: break-word;
  font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
  font-size: 11.5px;
  line-height: 1.7;
  background: var(--fm-surface-2);
  border: 1px solid var(--fm-border);
  border-radius: 8px;
  padding: 10px;
}
.fm-loading-inline { display: flex; align-items: center; gap: 8px; color: var(--fm-muted); }
.fm-input-grow { flex: 1; min-width: 140px; }
.fm-check { display: inline-flex; align-items: center; gap: 5px; font-size: 11.5px; color: var(--fm-muted); white-space: nowrap; }
.fm-select-sm { height: 26px; padding: 1px 6px; font-size: 11px; width: auto; max-width: 150px; }
.fm-findings-bar { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.fm-findings-feedback .fm-textarea { width: 100%; }
.fm-finding-groups { display: flex; flex-direction: column; gap: 12px; }
.fm-finding-group { display: flex; flex-direction: column; gap: 6px; }
.fm-finding-group-head { display: flex; align-items: baseline; gap: 7px; flex-wrap: wrap; border-bottom: 1px solid var(--fm-border); padding-bottom: 4px; }
.fm-finding-group-head strong { font-size: 12.5px; }
.fm-finding {
  border: 1px solid var(--fm-border);
  border-radius: 9px;
  background: var(--fm-surface);
  padding: 8px 10px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.fm-finding-head { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.fm-finding-actions { margin-left: auto; display: flex; gap: 4px; align-items: center; }
.fm-finding-code { font-weight: 700; color: var(--fm-brand); font-size: 11px; }
.fm-finding-text { font-size: 12.5px; line-height: 1.6; white-space: pre-wrap; }
.fm-finding-metrics { font-size: 11.5px; color: var(--fm-text); background: var(--fm-surface-2); border-radius: 5px; padding: 3px 7px; }
.fm-finding-quote {
  margin: 0;
  border-left: 2px solid var(--fm-brand-line);
  padding-left: 8px;
  font-size: 11.5px;
  line-height: 1.65;
  color: var(--fm-muted);
  white-space: pre-wrap;
}
.fm-conflict { display: flex; flex-direction: column; gap: 2px; font-size: 12px; padding: 5px 0; border-bottom: 1px dashed var(--fm-border); }
.fm-draft { display: flex; flex-direction: column; gap: 9px; }
.fm-draft-meta { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }
.fm-draft-thesis { border: 1px solid var(--fm-brand-line); border-radius: 9px; background: color-mix(in srgb, var(--fm-brand) 6%, transparent); padding: 8px 10px; display: flex; flex-direction: column; gap: 3px; }
.fm-draft-thesis p { font-size: 12.5px; line-height: 1.6; font-weight: 600; }
.fm-conclusions { display: flex; flex-direction: column; gap: 6px; }
.fm-conclusion { border: 1px solid var(--fm-border); border-radius: 9px; padding: 7px 9px; display: flex; flex-direction: column; gap: 5px; }
.fm-conclusion-text { font-size: 12.5px; line-height: 1.6; }
.fm-conclusion-meta { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; font-size: 11px; color: var(--fm-muted); }
.fm-conclusion-meta .fm-btn { margin-left: auto; }
.fm-md {
  border: 1px solid var(--fm-border);
  border-radius: 10px;
  background: var(--fm-surface);
  padding: 12px 14px;
  max-height: 60vh;
  overflow: auto;
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.fm-md-h { font-weight: 700; line-height: 1.45; }
.fm-md-h1 { font-size: 15px; }
.fm-md-h2 { font-size: 13.5px; }
.fm-md-h3 { font-size: 12.5px; }
.fm-md-h4 { font-size: 12px; color: var(--fm-muted); }
.fm-md-p { font-size: 12.5px; line-height: 1.75; }
.fm-md-list { margin: 0; padding-left: 20px; font-size: 12.5px; line-height: 1.7; }
.fm-md-quote { border-left: 2px solid var(--fm-brand-line); padding-left: 9px; color: var(--fm-muted); font-size: 12px; line-height: 1.65; }
.fm-md-cite { color: var(--fm-brand); font-size: 11px; background: var(--fm-brand-weak); border-radius: 4px; padding: 0 4px; }
.fm-md-code { font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 11.5px; background: var(--fm-surface-2); border-radius: 4px; padding: 0 4px; }
.fm-md-hr { border: none; border-top: 1px dashed var(--fm-border); width: 100%; margin: 4px 0; }
.fm-md-table-wrap { overflow-x: auto; }
.fm-md-table { border-collapse: collapse; font-size: 11.5px; min-width: 100%; }
.fm-md-table th, .fm-md-table td { border: 1px solid var(--fm-border); padding: 4px 7px; text-align: left; vertical-align: top; }
.fm-md-table th { background: var(--fm-surface-2); font-weight: 600; }
.fm-citations { display: flex; flex-direction: column; gap: 4px; border-top: 1px dashed var(--fm-border); padding-top: 8px; }
.fm-citation { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px; font-size: 11.5px; }
.fm-citation-code { color: var(--fm-brand); font-weight: 700; }
.fm-citation-title { min-width: 0; }
.fm-citation-quote { color: var(--fm-muted); font-style: normal; flex-basis: 100%; padding-left: 30px; }
.fm-link { color: var(--fm-brand); text-decoration: none; font-size: 11px; }
.fm-link:hover { text-decoration: underline; }
.fm-coverage { display: flex; flex-direction: column; gap: 3px; }
.fm-coverage-row { display: flex; align-items: center; gap: 7px; font-size: 11.5px; }
.fm-context-stack { display: flex; flex-direction: column; gap: 6px; margin-bottom: 12px; }
.fm-context-stack .fm-context { margin-bottom: 0; }
.fm-context-research { border-style: solid; }
.fm-card-note { display: flex; flex-direction: column; gap: 2px; border-top: 1px dashed var(--fm-border); padding-top: 7px; }
.fm-card-note-text { font-size: 11.5px; line-height: 1.6; color: var(--fm-text); }
.fm-research .fm-section-head { align-items: flex-start; }
.fm-research .fm-section-actions { flex-wrap: wrap; justify-content: flex-end; }

/* ---------- 文案（0.5.0 共写） ---------- */
.fm-stage.fm-script { max-width: 1460px; }
.fm-script-bar-actions { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; justify-content: flex-end; }
.fm-script-empty-outline { border: 1px dashed var(--fm-border); border-radius: 12px; background: var(--fm-surface); padding: 10px; }
.fm-script-layout { display: grid; grid-template-columns: minmax(0, 1fr) 420px; gap: 16px; align-items: start; }
.fm-script-main { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
.fm-script-side {
  position: sticky; top: 46px; align-self: start;
  display: flex; flex-direction: column; gap: 12px;
  max-height: calc(100vh - 190px); min-height: 0;
}

.fm-script-outline {
  border: 1px solid var(--fm-border); border-radius: 11px; background: var(--fm-surface);
  padding: 11px 12px; display: flex; flex-direction: column; gap: 8px;
}
.fm-script-outline-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
.fm-script-outline-titles h2 { margin: 0; font-size: 13.5px; }
.fm-script-outline-titles .fm-section-hint { margin: 2px 0 0; }
.fm-script-outline-tools { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; justify-content: flex-end; }
.fm-script-thesis {
  margin: 0; font-size: 12px; line-height: 1.7; color: var(--fm-text);
  background: var(--fm-brand-weak); border-radius: 7px; padding: 6px 9px;
}
.fm-script-outline-reply { margin: 0; font-size: 11.5px; line-height: 1.65; color: var(--fm-muted); }
.fm-script-outline-reply strong { color: var(--fm-text); }
.fm-script-outline-chips { display: flex; flex-wrap: wrap; gap: 5px; }
.fm-script-chip {
  border: 1px solid var(--fm-border); background: var(--fm-bg); color: var(--fm-muted);
  border-radius: 999px; padding: 3px 9px; font-size: 11.5px; cursor: pointer;
  max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.fm-script-chip:hover { color: var(--fm-text); border-color: var(--fm-border-strong); }
.fm-script-chip.is-active { border-color: var(--fm-brand); color: var(--fm-brand); background: var(--fm-brand-weak); }
.fm-script-outline-foot {
  display: flex; justify-content: space-between; gap: 8px; align-items: center;
  border-top: 1px dashed var(--fm-border); padding-top: 6px; font-size: 11.5px;
}
.fm-script-error { color: var(--fm-error); font-size: 11px; }

.fm-script-section {
  border: 1px solid var(--fm-border); border-radius: 12px; background: var(--fm-surface);
  padding: 12px; display: flex; flex-direction: column; gap: 8px; scroll-margin-top: 70px;
}
.fm-script-section.is-active { border-color: var(--fm-brand-line); box-shadow: 0 0 0 2px var(--fm-brand-weak); }
.fm-script-section-head { display: flex; gap: 8px; align-items: flex-start; }
.fm-script-section-no {
  font-size: 11px; font-weight: 700; color: var(--fm-brand);
  background: var(--fm-brand-weak); border-radius: 6px; padding: 3px 5px; margin-top: 3px;
}
.fm-script-section-titles { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.fm-script-title-input {
  border: none; background: transparent; font-size: 14.5px; font-weight: 650;
  color: var(--fm-text); padding: 2px 0; width: 100%;
}
.fm-script-title-input:focus { outline: none; border-bottom: 1px solid var(--fm-brand); }
.fm-script-section-meta { display: flex; gap: 8px; align-items: center; font-size: 11px; color: var(--fm-muted); flex-wrap: wrap; }
.fm-script-count { font-variant-numeric: tabular-nums; color: var(--fm-brand); }
.fm-script-count.is-plain { color: var(--fm-muted); }
.fm-script-brief { margin: 0; font-size: 12px; line-height: 1.65; color: var(--fm-muted); }
.fm-script-points { display: flex; flex-wrap: wrap; gap: 5px; }
.fm-script-point { font-size: 11px; border: 1px dashed var(--fm-border); border-radius: 6px; padding: 2px 6px; color: var(--fm-text); }
.fm-script-evidence { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; font-size: 11px; }
.fm-script-input {
  width: 100%; resize: vertical; min-height: 190px; border: 1px solid var(--fm-border);
  border-radius: 9px; background: var(--fm-bg); color: var(--fm-text); padding: 10px 12px;
  font-size: 13.5px; line-height: 1.85; font-family: inherit;
}
.fm-script-input:focus { outline: none; border-color: var(--fm-brand); box-shadow: 0 0 0 2px var(--fm-brand-weak); }
.fm-script-section-foot { display: flex; gap: 6px; align-items: center; justify-content: flex-end; flex-wrap: wrap; }
.fm-script-section-foot .fm-hint { margin-right: auto; font-size: 11px; }
.fm-script-selection-bar {
  display: flex; align-items: center; gap: 6px; flex-wrap: wrap;
  background: var(--fm-brand-weak); border: 1px solid var(--fm-brand-line);
  border-radius: 8px; padding: 4px 8px; font-size: 11px; color: var(--fm-brand);
}
.fm-script-add-row { display: flex; justify-content: flex-start; }

.fm-script-card {
  border: 1px solid var(--fm-border); border-radius: 11px; background: var(--fm-surface);
  padding: 10px; display: flex; flex-direction: column; gap: 8px; min-height: 0;
}
.fm-script-card-head { display: flex; justify-content: space-between; gap: 8px; align-items: flex-start; }
.fm-script-card-titles h3 { margin: 0; font-size: 13px; }
.fm-script-card-titles .fm-hint { font-size: 11px; display: block; margin-top: 2px; max-width: 320px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fm-script-card-tools { display: flex; gap: 2px; }
.fm-script-card.is-collapsed { flex: 0 0 auto; padding-bottom: 8px; }
.fm-script-card.is-collapsed > :not(.fm-script-card-head) { display: none !important; }
.fm-script-context.is-collapsed, .fm-script-chat.is-collapsed { min-height: 0; }
.fm-script-running-other {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  border: 1px dashed var(--fm-brand-line); background: var(--fm-brand-weak);
  border-radius: 7px; padding: 4px 8px; font-size: 11px; color: var(--fm-brand);
}
.fm-script-context { flex: 0 1 38%; min-height: 150px; }
.fm-script-refs { overflow: auto; display: flex; flex-direction: column; gap: 7px; padding-right: 2px; }
.fm-script-ref { border: 1px solid var(--fm-border); border-radius: 8px; padding: 7px 8px; background: var(--fm-bg); display: flex; flex-direction: column; gap: 4px; }
.fm-script-ref-head { display: flex; gap: 5px; align-items: center; flex-wrap: wrap; font-size: 10.5px; }
.fm-script-ref-kind { border-radius: 4px; padding: 1px 5px; background: var(--fm-brand-weak); color: var(--fm-brand); font-weight: 600; }
.fm-script-ref-kind.is-material { color: var(--fm-warn); background: color-mix(in srgb, var(--fm-warn) 12%, transparent); }
.fm-script-ref-kind.is-draft { color: var(--fm-success); background: color-mix(in srgb, var(--fm-success) 12%, transparent); }
.fm-script-ref-code { color: var(--fm-muted); font-variant-numeric: tabular-nums; }
.fm-script-ref-warn { color: var(--fm-warn); }
.fm-script-ref-title { margin: 0; font-size: 12px; font-weight: 600; line-height: 1.5; }
.fm-script-ref-snippet {
  margin: 0; font-size: 11.5px; line-height: 1.6; color: var(--fm-muted);
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
.fm-script-ref-snippet.is-open { display: block; max-height: 190px; overflow: auto; white-space: pre-wrap; }
.fm-script-ref-actions { display: flex; gap: 4px; justify-content: flex-end; flex-wrap: wrap; }
.fm-script-ref-filters { display: flex; gap: 4px; align-items: center; flex-wrap: wrap; font-size: 11px; }
.fm-script-ref-filters .fm-hint { margin-left: auto; }
.fm-script-filter {
  border: 1px solid transparent; background: transparent; color: var(--fm-muted);
  border-radius: 999px; padding: 2px 7px; font-size: 10.5px; cursor: pointer;
}
.fm-script-filter.is-active { border-color: var(--fm-brand-line); color: var(--fm-brand); background: var(--fm-brand-weak); }
.fm-script-ref-empty { padding: 8px 2px; }
.fm-script-search { display: flex; gap: 4px; align-items: center; }
.fm-script-search .fm-input { flex: 1; min-width: 0; font-size: 11.5px; padding: 4px 7px; }

.fm-script-chat { flex: 1 1 62%; min-height: 0; }
.fm-script-assistant-model { display: flex; gap: 5px; align-items: center; flex-wrap: wrap; }
.fm-script-model-select { max-width: 200px; font-size: 11.5px; padding: 3px 6px; }
.fm-script-effort-select { max-width: 110px; font-size: 11.5px; padding: 3px 6px; }
.fm-script-quickbar { display: flex; gap: 5px; align-items: center; flex-wrap: wrap; }
.fm-script-auto {
  display: inline-flex; align-items: center; gap: 5px; border: 1px solid var(--fm-border);
  background: transparent; color: var(--fm-muted); border-radius: 999px; padding: 3px 8px;
  font-size: 10.5px; cursor: pointer;
}
.fm-script-auto.is-active { color: var(--fm-brand); border-color: var(--fm-brand-line); background: var(--fm-brand-weak); }
.fm-script-auto-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--fm-idle); }
.fm-script-auto.is-active .fm-script-auto-dot { background: var(--fm-brand); }
.fm-script-auto:disabled { opacity: 0.5; cursor: not-allowed; }
.fm-script-webstatus {
  display: flex; gap: 6px; align-items: center; flex-wrap: wrap;
  font-size: 10.5px; color: var(--fm-brand); background: var(--fm-brand-weak);
  border-radius: 6px; padding: 3px 7px;
}
.fm-script-webstatus.is-done { color: var(--fm-muted); background: var(--fm-hover); }
.fm-script-webrefs { display: flex; gap: 5px; flex-wrap: wrap; align-items: center; }
.fm-script-webref {
  font-size: 10.5px; color: var(--fm-brand); text-decoration: none;
  border: 1px solid var(--fm-brand-line); border-radius: 999px; padding: 1px 7px;
  max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.fm-script-webref:hover { background: var(--fm-brand-weak); }
.fm-script-quicktips { display: flex; gap: 4px; flex-wrap: wrap; }
.fm-script-quicktip {
  border: 1px dashed var(--fm-border); background: transparent; color: var(--fm-muted);
  border-radius: 999px; padding: 2px 8px; font-size: 10.5px; cursor: pointer;
}
.fm-script-quicktip:hover { color: var(--fm-text); border-color: var(--fm-border-strong); }
.fm-script-messages {
  flex: 1; min-height: 170px; overflow: auto; display: flex; flex-direction: column; gap: 10px;
  padding: 6px 2px; border-top: 1px dashed var(--fm-border); border-bottom: 1px dashed var(--fm-border);
}
.fm-script-chat-empty { padding: 10px 2px; }
.fm-script-msg { display: flex; flex-direction: column; gap: 5px; font-size: 12px; line-height: 1.7; }
.fm-script-messages > .is-streaming { order: -1; }
.fm-script-msg.is-user { align-self: flex-end; background: var(--fm-brand-weak); border-radius: 9px; padding: 6px 9px; max-width: 92%; }
.fm-script-msg-role { display: flex; gap: 6px; align-items: center; font-size: 10.5px; color: var(--fm-muted); font-weight: 600; }
.fm-script-msg-role .fm-hint { font-weight: 400; }
.fm-script-msg-text { margin: 0; white-space: pre-wrap; }
.fm-script-msg-body { min-width: 0; }
.fm-script-msg-body .fm-md-p { font-size: 12px; line-height: 1.75; }
.fm-script-msg-body .fm-md-h { font-size: 12.5px; margin-top: 7px; }
.fm-script-msg-body .fm-md-list { font-size: 12px; line-height: 1.7; }
.fm-script-msg-refs { display: flex; gap: 4px; flex-wrap: wrap; align-items: center; }
.fm-script-msg-actions { display: flex; gap: 4px; justify-content: flex-end; flex-wrap: wrap; }
.fm-script-msg-usage { font-size: 10px; color: var(--fm-muted); text-align: right; }
.fm-script-thinking { display: flex; gap: 6px; align-items: center; color: var(--fm-muted); font-size: 11.5px; }
.fm-cot { border: 1px solid var(--fm-border); border-radius: 7px; background: var(--fm-bg); padding: 5px 7px; font-size: 11px; }
.fm-cot summary { cursor: pointer; display: flex; gap: 6px; align-items: center; color: var(--fm-muted); font-weight: 600; font-size: 10.5px; flex-wrap: wrap; }
.fm-cot-note { font-size: 10px; color: var(--fm-muted); opacity: 0.8; margin-top: 3px; }
.fm-cot-text {
  margin: 5px 0 0; white-space: pre-wrap; font-family: inherit; font-size: 11px;
  line-height: 1.65; color: var(--fm-muted); max-height: 220px; overflow: auto;
}
.fm-cot.is-live { border-color: var(--fm-brand-line); }
.fm-script-chat-input { display: flex; gap: 6px; align-items: flex-end; }
.fm-script-chat-input .fm-textarea { flex: 1; font-size: 12px; }

.fm-script-outline-editor { display: flex; flex-direction: column; gap: 10px; }
.fm-script-outline-rows { display: flex; flex-direction: column; gap: 8px; max-height: 52vh; overflow: auto; padding-right: 3px; }
.fm-script-outline-row { border: 1px solid var(--fm-border); border-radius: 8px; padding: 8px; display: flex; flex-direction: column; gap: 6px; background: var(--fm-bg); }
.fm-script-outline-row-head { display: flex; gap: 5px; align-items: center; flex-wrap: wrap; }
.fm-script-outline-no { font-size: 10.5px; color: var(--fm-muted); }
.fm-script-outline-title { flex: 1; min-width: 160px; font-weight: 600; }
.fm-script-outline-row-foot { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.fm-script-outline-actions { display: flex; gap: 6px; flex-wrap: wrap; }
.fm-script-outline-refine { display: flex; flex-direction: column; gap: 6px; border-top: 1px dashed var(--fm-border); padding-top: 8px; }

.fm-script-orphan { border: 1px dashed var(--fm-border); border-radius: 8px; padding: 8px; display: flex; flex-direction: column; gap: 6px; font-size: 11.5px; }
.fm-script-orphan p { margin: 0; color: var(--fm-muted); white-space: pre-wrap; max-height: 120px; overflow: auto; }
.fm-script-orphan-actions { display: flex; gap: 5px; justify-content: flex-end; }
.fm-script-legacy summary { cursor: pointer; font-size: 12px; display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.fm-script-legacy-part { border-top: 1px dashed var(--fm-border); padding: 6px 0; font-size: 11.5px; }
.fm-script-legacy-part p { margin: 3px 0; color: var(--fm-muted); }

/* ---------- 大纲阶段（0.7.0） ---------- */
.fm-outline-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.fm-outline-top-titles h2 { margin: 0; }
.fm-outline-top-actions { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; justify-content: flex-end; }
.fm-outline-layout { display: grid; grid-template-columns: minmax(0, 1fr) 380px; gap: 16px; align-items: start; }
.fm-outline-main { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.fm-outline-aside {
  position: sticky; top: 46px; align-self: start;
  display: flex; flex-direction: column; gap: 12px;
  max-height: calc(100vh - 190px); min-height: 0; overflow-y: auto; padding-right: 2px;
}
.fm-outline-base .fm-textarea { min-height: 54px; }
.fm-outline-sections { display: flex; flex-direction: column; gap: 10px; }
.fm-outline-sec { border: 1px solid var(--fm-border); border-radius: 11px; background: var(--fm-surface); }
.fm-outline-sec-head { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; padding: 8px 10px; }
.fm-outline-sec-no {
  font-size: 10.5px; font-weight: 700; color: var(--fm-brand);
  background: var(--fm-brand-weak); border-radius: 5px; padding: 2px 5px;
}
.fm-outline-sec-title { flex: 1; min-width: 160px; font-weight: 650; }
.fm-outline-sec-body { padding: 0 10px 10px; display: flex; flex-direction: column; gap: 7px; }
.fm-outline-sec-foot { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; font-size: 11px; }
.fm-outline-sec-foot .fm-tag { margin-left: auto; }
.fm-outline-points { display: flex; flex-direction: column; gap: 5px; }
.fm-outline-point-tags { display: flex; gap: 5px; flex-wrap: wrap; }
.fm-outline-point-tag {
  display: inline-flex; align-items: center; gap: 1px;
  border: 1px dashed var(--fm-border); border-radius: 6px;
  padding: 1px 2px 1px 7px; font-size: 11px; color: var(--fm-text);
}
.fm-outline-point-tag .fm-icon-btn { width: 18px; height: 18px; }
.fm-outline-point-add { display: flex; gap: 5px; }
.fm-outline-point-add .fm-input { flex: 1; min-width: 0; }
.fm-outline-ref-chips { display: flex; gap: 4px; flex-wrap: wrap; }
.fm-outline-add-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.fm-outline-empty { padding: 6px; }
.fm-outline-ai .fm-textarea { margin: 4px 0 6px; }
.fm-outline-ai-actions { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin: 6px 0; }
.fm-outline-ref-add { display: flex; gap: 5px; }
.fm-outline-ref-add .fm-input { flex: 1; min-width: 0; }
.fm-outline-ref-draft {
  border: 1px dashed var(--fm-brand-line); background: var(--fm-brand-weak);
  border-radius: 8px; padding: 8px; margin-top: 8px;
  display: flex; flex-direction: column; gap: 4px;
}
.fm-outline-ref-draft strong { font-size: 12px; }
.fm-outline-ref-draft p { margin: 0; }
.fm-outline-ref-draft-text {
  font-size: 11px; line-height: 1.6; color: var(--fm-muted);
  max-height: 110px; overflow: auto; white-space: pre-wrap;
}
.fm-outline-ref-draft-actions { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; justify-content: flex-end; }
.fm-outline-ref-manual { display: flex; flex-direction: column; gap: 5px; margin-top: 8px; }
.fm-outline-ref-manual-actions { display: flex; justify-content: flex-end; }
.fm-outline-ref-list { display: flex; flex-direction: column; gap: 6px; margin-top: 10px; max-height: 340px; overflow-y: auto; }
.fm-outline-ref-row { border: 1px solid var(--fm-border); border-radius: 8px; padding: 6px 8px; background: var(--fm-bg); }
.fm-outline-ref-row.is-open { border-color: var(--fm-brand-line); }
.fm-outline-ref-row-head { display: flex; align-items: center; gap: 5px; }
.fm-outline-ref-code { font-size: 10.5px; font-weight: 700; color: var(--fm-brand); flex: none; }
.fm-outline-ref-row-title { flex: 1; min-width: 0; font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fm-outline-ref-row-body { display: flex; flex-direction: column; gap: 5px; margin-top: 6px; }
.fm-outline-ref-url { margin: 2px 0 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

/* ---------- 文案 v2：大纲导航 + 单节写作（0.7.0） ---------- */
.fm-script-layout-v2 {
  grid-template-columns: 216px minmax(0, 1fr) 380px;
  grid-template-areas: 'nav main side';
}
.fm-script-layout-v2 .fm-script-nav { grid-area: nav; }
.fm-script-layout-v2 .fm-script-main { grid-area: main; }
.fm-script-layout-v2 .fm-script-side { grid-area: side; }
.fm-script-nav {
  position: sticky; top: 46px; align-self: start;
  display: flex; flex-direction: column; overflow: hidden;
  border: 1px solid var(--fm-border); border-radius: 11px; background: var(--fm-surface);
  max-height: calc(100vh - 200px); min-height: 0;
}
.fm-script-nav-head {
  padding: 10px 11px; border-bottom: 1px solid var(--fm-border);
  display: flex; flex-direction: column; gap: 2px;
}
.fm-script-nav-head strong { font-size: 12.5px; }
.fm-script-nav-list { flex: 1; overflow-y: auto; padding: 6px; display: flex; flex-direction: column; gap: 3px; }
.fm-script-nav-item {
  display: flex; align-items: flex-start; gap: 6px; width: 100%; text-align: left;
  border: 1px solid transparent; border-left: 2px solid transparent;
  border-radius: 7px; background: transparent; color: var(--fm-text);
  padding: 6px 6px; cursor: pointer;
}
.fm-script-nav-item:hover { background: var(--fm-hover); }
.fm-script-nav-item.is-active { background: var(--fm-brand-weak); border-color: var(--fm-brand-line); border-left-color: var(--fm-brand); }
.fm-script-nav-no { font-size: 10px; font-weight: 700; color: var(--fm-muted); padding-top: 2px; flex: none; }
.fm-script-nav-item.is-active .fm-script-nav-no { color: var(--fm-brand); }
.fm-script-nav-main { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1; }
.fm-script-nav-title { font-size: 12px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fm-script-nav-meta { display: flex; align-items: center; gap: 4px; font-size: 10px; color: var(--fm-muted); flex-wrap: wrap; }
.fm-script-nav-dot { width: 5px; height: 5px; border-radius: 50%; background: var(--fm-muted); flex: none; }
.fm-script-nav-item.is-done .fm-script-nav-dot { background: var(--fm-brand); }
.fm-script-nav-item.is-doing .fm-script-nav-dot { background: var(--fm-warn); }
.fm-script-nav-item.is-cut { opacity: 0.5; }
.fm-script-nav-chars { margin-left: auto; font-variant-numeric: tabular-nums; white-space: nowrap; }
.fm-script-nav-chars.is-done { color: var(--fm-brand); }
.fm-script-nav-foot { padding: 8px; border-top: 1px solid var(--fm-border); display: flex; flex-direction: column; gap: 4px; }
.fm-script-write-nav { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.fm-script-context-foot { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; margin: 6px 0 0; }

@media (max-width: 1440px) {
  .fm-script-layout-v2 { grid-template-columns: 196px minmax(0, 1fr) 350px; }
  .fm-outline-layout { grid-template-columns: minmax(0, 1fr) 340px; }
}
@media (max-width: 1240px) {
  .fm-script-layout { grid-template-columns: minmax(0, 1fr) 360px; }
  .fm-script-layout-v2 {
    grid-template-columns: 200px minmax(0, 1fr);
    grid-template-areas: 'nav main' 'side side';
  }
  .fm-script-layout-v2 .fm-script-side {
    position: static; max-height: none;
    display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: start;
  }
  .fm-script-nav { position: static; max-height: 420px; }
  .fm-outline-layout { grid-template-columns: minmax(0, 1fr); }
  .fm-outline-aside { position: static; max-height: none; overflow: visible; }
}
@media (max-width: 1080px) {
  .fm-script-layout { grid-template-columns: 1fr; }
  .fm-script-side { position: static; max-height: none; }
  .fm-script-layout-v2 { grid-template-columns: 1fr; grid-template-areas: 'nav' 'main' 'side'; }
  .fm-script-layout-v2 .fm-script-side { grid-template-columns: 1fr; }
  .fm-script-context { max-height: 46vh; }
  .fm-script-chat { min-height: 460px; max-height: 70vh; }
}

/* ---------- 配音阶段（0.6.0） ---------- */
.fm-voice-bar { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 8px 10px; border: 1px solid var(--fm-border); border-radius: 9px; background: var(--fm-surface); flex-wrap: wrap; }
.fm-voice-bar-stat, .fm-voice-bar-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.fm-voice-bar-actions .fm-input-narrow { width: 68px; }
.fm-voice-meta { display: flex; align-items: flex-end; gap: 12px; flex-wrap: wrap; }
.fm-voice-meta .fm-field { min-width: 130px; }
.fm-voice-layout { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(340px, 0.9fr); gap: 16px; align-items: start; }
.fm-voice-script, .fm-voice-timing { min-width: 0; border: 1px solid var(--fm-border); border-radius: 10px; background: var(--fm-surface); padding: 12px 14px; }
.fm-voice-panel-head { margin-bottom: 6px; }
.fm-voice-script-row { border: 1px solid var(--fm-border); border-radius: 8px; padding: 10px 12px; margin-bottom: 10px; background: var(--fm-surface-2); }
.fm-voice-script-row.is-missing { border-style: dashed; }
.fm-voice-script-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; }
.fm-voice-script-head strong { font-size: 14.5px; }
.fm-voice-script-text { white-space: pre-wrap; word-break: break-word; color: var(--fm-text); font-size: 16px; line-height: 1.95; letter-spacing: 0.01em; }
.fm-voice-mode { display: flex; gap: 4px; }
.fm-voice-timing { display: flex; flex-direction: column; gap: 10px; }
/* 录音上传/播放放在分节列表下面：先看稿、先对时，再拖录音。 */
.fm-voice-timing > .fm-voice-drop { order: 3; margin: 6px 0 0; }
.fm-voice-timing > .fm-voice-unassigned { order: 4; }
.fm-voice-drop { border: 1px dashed var(--fm-border); border-radius: 9px; padding: 10px; background: var(--fm-surface-2); }
.fm-voice-drop.is-dragging { border-color: var(--fm-brand); background: var(--fm-brand-weak); }
.fm-voice-audio { display: flex; flex-direction: column; gap: 8px; }
.fm-voice-audio-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.fm-voice-audio-player { width: 100%; height: 34px; }
.fm-voice-audio-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.fm-voice-audio-actions label.fm-btn, .fm-voice-file-btn { cursor: pointer; }
.fm-voice-audio-actions input[type=file], .fm-voice-file-btn input[type=file] { display: none; }
.fm-voice-segments-hint { display: flex; align-items: center; gap: 8px; color: var(--fm-muted); }
.fm-voice-rows { display: flex; flex-direction: column; gap: 8px; }
.fm-voice-row { border: 1px solid var(--fm-border); border-radius: 8px; padding: 8px 10px; background: var(--fm-surface); }
.fm-voice-row.is-missing { border-style: dashed; }
.fm-voice-row-title { display: flex; align-items: center; gap: 8px; min-width: 0; }
.fm-voice-row-title strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fm-voice-row-no { color: var(--fm-muted); font-variant-numeric: tabular-nums; }
.fm-voice-row-meta { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin: 4px 0; }
.fm-voice-row-meta .is-over { color: var(--fm-warn); }
.fm-voice-row-inputs { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.fm-voice-time { width: 92px; }
.fm-voice-time-read { min-width: 92px; color: var(--fm-muted); font-variant-numeric: tabular-nums; }
.fm-voice-seconds { width: 74px; }
.fm-voice-dash { color: var(--fm-muted); }
.fm-voice-row-actions { display: flex; align-items: center; gap: 4px; }
.fm-voice-file-btn { display: inline-flex; align-items: center; gap: 5px; max-width: 210px; padding: 5px 8px; border: 1px solid var(--fm-border); border-radius: 6px; background: var(--fm-surface-2); color: var(--fm-text); }
.fm-voice-file-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; }
.fm-voice-row-time { display: none; }
.fm-voice-unassigned { margin-top: 10px; border-top: 1px dashed var(--fm-border); padding-top: 8px; }
.fm-voice-unassigned-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; padding: 6px 0; }

/* ---------- 分镜阶段（0.6.0） ---------- */
.fm-storyboard { gap: 10px; }
.fm-board-header { display: flex; flex-direction: column; gap: 8px; border: 1px solid var(--fm-border); border-radius: 10px; background: var(--fm-surface); padding: 10px; }
.fm-board-header-stats, .fm-board-header-actions, .fm-board-filters { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.fm-board-filters { padding-top: 4px; border-top: 1px solid var(--fm-border); }
.fm-board-banner { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; padding: 7px 10px; border: 1px solid var(--fm-border); border-radius: 8px; background: var(--fm-surface-2); color: var(--fm-muted); }
.fm-board-progress { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding: 8px 10px; border: 1px solid var(--fm-brand-line); border-radius: 8px; background: var(--fm-brand-weak); }
.fm-board-progress-bar { flex: 1; min-width: 120px; height: 6px; border-radius: 999px; background: var(--fm-border); overflow: hidden; }
.fm-board-progress-bar span { display: block; height: 100%; background: var(--fm-brand); transition: width 0.25s ease; }
.fm-storyboard-layout { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(340px, 0.85fr); gap: 14px; align-items: start; min-height: 0; }
.fm-storyboard-list { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.fm-storyboard-detail-pane { position: sticky; top: -14px; min-width: 0; }
.fm-board-section { border: 1px solid var(--fm-border); border-radius: 10px; background: var(--fm-surface); padding: 10px; }
.fm-board-section-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.fm-board-section-title { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; min-width: 0; }
.fm-board-section-actions { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
.fm-board-section-plan { margin: 6px 0; color: var(--fm-muted); font-size: 12px; line-height: 1.6; }
.fm-board-section-warnings { display: flex; gap: 6px; flex-wrap: wrap; margin: 4px 0; }
.fm-board-data-chips { display: flex; gap: 6px; flex-wrap: wrap; margin: 4px 0; }
.fm-coverage { position: relative; height: 7px; border-radius: 999px; background: var(--fm-border); overflow: hidden; margin: 8px 0; }
.fm-coverage-seg { position: absolute; top: 0; bottom: 0; min-width: 2px; background: var(--fm-brand); opacity: 0.85; cursor: pointer; }
.fm-coverage-seg.is-data { background: var(--fm-success); }
.fm-coverage-seg.is-broll { background: var(--fm-idle); }
.fm-coverage-seg.is-icon { background: var(--fm-warn); }
.fm-coverage-seg.is-document { background: var(--fm-brand); }
.fm-coverage-seg.is-diagram { background: var(--fm-muted); }
.fm-coverage-seg.is-portrait { background: var(--fm-success); opacity: 0.55; }
.fm-coverage-seg.is-transition { background: var(--fm-border-strong); }
.fm-board-feedback { display: grid; gap: 6px; border: 1px dashed var(--fm-border); border-radius: 8px; padding: 8px; margin: 6px 0; background: var(--fm-surface-2); }
.fm-board-section-empty { padding: 10px 2px; color: var(--fm-muted); }
.fm-shot-row { border: 1px solid var(--fm-border); border-radius: 8px; padding: 7px 9px; margin-top: 6px; background: var(--fm-surface-2); cursor: pointer; }
.fm-shot-row:hover { border-color: var(--fm-border-strong); }
.fm-shot-row.is-active { border-color: var(--fm-brand); box-shadow: 0 0 0 1px var(--fm-brand-line) inset; background: var(--fm-surface); }
.fm-shot-row-top { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.fm-shot-row-no { color: var(--fm-muted); font-variant-numeric: tabular-nums; }
.fm-shot-row-time { color: var(--fm-muted); font-variant-numeric: tabular-nums; font-size: 12px; }
.fm-shot-row-warn { display: inline-flex; align-items: center; gap: 2px; color: var(--fm-warn); font-size: 11px; }
.fm-shot-row-status { margin-left: auto; color: var(--fm-muted); font-size: 11px; }
.fm-shot-row-narration { margin-top: 4px; font-size: 12.5px; line-height: 1.6; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.fm-shot-row-screen { margin-top: 2px; color: var(--fm-muted); font-size: 11.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fm-tag-kind.is-data { background: color-mix(in srgb, var(--fm-success) 14%, transparent); color: var(--fm-text); border: 1px solid color-mix(in srgb, var(--fm-success) 35%, transparent); }
.fm-tag-kind.is-document { background: var(--fm-brand-weak); border: 1px solid var(--fm-brand-line); color: var(--fm-text); }
.fm-tag-kind.is-icon { background: color-mix(in srgb, var(--fm-warn) 14%, transparent); border: 1px solid color-mix(in srgb, var(--fm-warn) 35%, transparent); color: var(--fm-text); }
.fm-tag-data { background: color-mix(in srgb, var(--fm-success) 12%, transparent); border: 1px solid color-mix(in srgb, var(--fm-success) 30%, transparent); color: var(--fm-text); }
.fm-tag-ok { background: color-mix(in srgb, var(--fm-success) 12%, transparent); border: 1px solid color-mix(in srgb, var(--fm-success) 35%, transparent); color: var(--fm-text); }
.fm-shot-detail { border: 1px solid var(--fm-border); border-radius: 10px; background: var(--fm-surface); padding: 10px; display: flex; flex-direction: column; gap: 8px; max-height: calc(100vh - 220px); overflow: auto; }
.fm-shot-detail-head { display: flex; flex-direction: column; gap: 6px; }
.fm-shot-detail-title, .fm-shot-detail-times, .fm-shot-detail-selects { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.fm-shot-detail-times .fm-shot-time { width: 86px; }
.fm-shot-detail-times .fm-shot-status { width: 100px; }
.fm-shot-detail-selects .fm-select { flex: 1; min-width: 110px; }
.fm-shot-warnings { display: flex; flex-direction: column; gap: 4px; max-height: 140px; overflow: auto; }
.fm-shot-warning { display: flex; align-items: flex-start; gap: 5px; color: var(--fm-muted); font-size: 11.5px; line-height: 1.5; }
.fm-shot-warning.is-high { color: var(--fm-warn); }
.fm-shot-tabs { display: flex; gap: 4px; border-top: 1px solid var(--fm-border); border-bottom: 1px solid var(--fm-border); padding: 6px 0; }
.fm-shot-tab-body { display: flex; flex-direction: column; gap: 8px; }
.fm-shot-copy-actions { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.fm-num-editor, .fm-chart-editor { display: flex; flex-direction: column; gap: 6px; }
.fm-num-row { display: grid; grid-template-columns: 1.2fr 0.6fr 0.6fr 0.8fr 1.1fr 0.6fr auto; gap: 4px; align-items: center; }
.fm-chart-data-row { display: grid; grid-template-columns: 1.2fr 0.6fr 1.1fr 0.7fr auto; gap: 4px; align-items: center; }
.fm-chart-fields { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.fm-chart-actions { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.fm-chart-preview { border: 1px solid var(--fm-border); border-radius: 8px; padding: 8px; background: var(--fm-surface-2); display: flex; flex-direction: column; gap: 5px; }
.fm-chart-preview.is-empty { color: var(--fm-muted); font-size: 12px; border-style: dashed; }
.fm-chart-title { color: var(--fm-muted); font-size: 11.5px; }
.fm-chart-stat-label { color: var(--fm-muted); font-size: 11.5px; }
.fm-chart-stat-value { font-size: 22px; letter-spacing: -0.01em; }
.fm-chart-stat-meta { color: var(--fm-muted); font-size: 11px; }
.fm-chart-bar-row { display: grid; grid-template-columns: 1fr 2fr auto; gap: 6px; align-items: center; font-size: 11.5px; }
.fm-chart-bar-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fm-chart-bar-track { height: 8px; border-radius: 999px; background: var(--fm-border); overflow: hidden; }
.fm-chart-bar { display: block; height: 100%; background: var(--fm-brand); }
.fm-chart-bar.is-increase { background: var(--fm-success); }
.fm-chart-bar.is-decrease { background: var(--fm-error); }
.fm-chart-bar.is-total { background: var(--fm-brand); }
.fm-chart-bar-value { color: var(--fm-muted); white-space: nowrap; }
.fm-chart-line { width: 100%; height: 100px; }
.fm-chart-line polyline { stroke: var(--fm-brand); stroke-width: 2; }
.fm-chart-axis { display: flex; justify-content: space-between; color: var(--fm-muted); font-size: 10.5px; }
.fm-chart-table { width: 100%; border-collapse: collapse; font-size: 11.5px; }
.fm-chart-table td { border-top: 1px solid var(--fm-border); padding: 3px 4px; }
.fm-board-orphans { border-style: dashed; }
.fm-board-help { border: 1px solid var(--fm-brand-line); border-radius: 10px; background: var(--fm-surface); padding: 10px; display: flex; flex-direction: column; gap: 8px; }
.fm-board-help-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.fm-board-help-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.fm-board-help-grid ul { margin: 6px 0 0; padding-left: 16px; color: var(--fm-muted); font-size: 12px; line-height: 1.6; }

@media (max-width: 1180px) {
  .fm-voice-layout { grid-template-columns: minmax(0, 1fr); }
  .fm-storyboard-layout { grid-template-columns: minmax(0, 1fr); }
  .fm-storyboard-detail-pane { position: static; }
  .fm-shot-detail { max-height: none; }
}
@media (max-width: 900px) {
  .fm-num-row { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .fm-chart-data-row { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .fm-chart-fields { grid-template-columns: 1fr; }
}

/* 工作区视觉层：不改变节点顺序或交互。 */
.fm-root {
  --fm-gutter: clamp(14px, 1.6vw, 24px);
  --fm-shadow: 0 2px 8px color-mix(in srgb, var(--fm-text) 5%, transparent);
  --fm-canvas: color-mix(in srgb, var(--fm-brand) 3%, var(--fm-bg));
}
.fm-header { flex-wrap: wrap; padding: 12px var(--fm-gutter); background: linear-gradient(105deg, var(--fm-canvas), var(--fm-surface) 50%); }
.fm-brand-title { font-size: 16px; }
.fm-header-right, .fm-stage-actions { flex-wrap: wrap; }
.fm-list { width: clamp(254px, 21%, 318px); }
.fm-list-head { padding: 12px; gap: 10px; }
.fm-search { height: 34px; }
.fm-search:focus-within { border-color: var(--fm-brand); box-shadow: 0 0 0 2px var(--fm-brand-weak); }
.fm-row { padding: 11px 10px; margin-bottom: 4px; color: var(--fm-text); }
.fm-detail-head, .fm-rail, .fm-stage-bar { padding-inline: var(--fm-gutter); }
.fm-detail-head { background: var(--fm-surface); }
.fm-episode-no { padding: 2px 7px; border-radius: 5px; background: var(--fm-brand-weak); color: var(--fm-brand); }
.fm-stage-scroll, .fm-board, .fm-schedule { padding-inline: var(--fm-gutter); background: var(--fm-canvas); }
.fm-stage { margin-inline: auto; gap: 18px; }
.fm-section-title, .fm-board-col-name { font-size: 14px; }
.fm-card, .fm-plan, .fm-ai, .fm-board-col, .fm-calendar { border-radius: 12px; box-shadow: var(--fm-shadow); }
.fm-card { padding: 13px; }
.fm-card-title { color: var(--fm-text); }
.fm-board-card { padding: 11px 12px; color: var(--fm-text); }
.fm-board-col-head { padding-block: 12px; }
.fm-calendar { flex: none; }
.fm-cal-item { color: var(--fm-text); }
.fm-cal-cell.is-today .fm-cal-date span { background: var(--fm-brand-weak); border-radius: 4px; padding-inline: 5px; }
.fm-root :is(button, a):focus-visible { outline: 2px solid var(--fm-brand); outline-offset: 1px; }

@media (max-width: 1180px) {
  .fm-detail { flex-direction: column; overflow-y: auto; }
  .fm-detail > .fm-detail-main { flex: none; min-height: 75%; }
  .fm-aside { width: auto; overflow: visible; border-left: none; border-top: 1px solid var(--fm-border); display: grid; grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr)); gap: 12px; align-items: start; }
  .fm-aside .fm-card { margin: 0; }
  .fm-list { width: 286px; }
  .fm-brand-sub { white-space: normal; }
}
@media (max-width: 900px) {
  .fm-header { flex-wrap: wrap; row-gap: 8px; }
  .fm-header-right { margin-left: 0; }
  .fm-split { flex-direction: column; min-height: 0; }
  .fm-list { width: auto; border-right: none; border-bottom: 1px solid var(--fm-border); max-height: 38vh; }
  .fm-detail { flex-direction: column; min-height: 0; }
  .fm-detail-main { min-height: 0; }
  .fm-board { grid-template-columns: repeat(2, minmax(180px, 1fr)); }
  .fm-metrics { grid-template-columns: repeat(3, minmax(90px, 1fr)); }
  .fm-shot-body, .fm-shot-meta, .fm-form-grid { grid-template-columns: 1fr; }
  .fm-table-wrap { overflow-x: auto; }
}
@media (max-width: 480px) {
  .fm-board { grid-template-columns: minmax(0, 1fr); grid-auto-rows: max-content; }
  .fm-board-col-body { max-height: 48vh; }
}
`
    return { inject: ['slots', 'locale'], apply }
  },
})
