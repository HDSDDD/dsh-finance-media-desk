// 客户端模型层自检：把 client/*.js 放进一个函数作用域里执行，不渲染真实 DOM、不碰浏览器。
// 用于验证阶段模型、旧数据迁移、大纲/文案形状，以及组件在空项目与夹具项目上的渲染冒烟。
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { normalizeProject as hostNormalizeProject } from '../src/schema.js'

const pluginRoot = dirname(dirname(fileURLToPath(import.meta.url)))
const clientDir = join(pluginRoot, 'client')
const files = ['00-i18n.js', '10-model.js', '20-store.js', '30-ui.js', '40-list.js', '45-md.js', '50-stages.js', '54-outline.js', '56-script.js', '57-storyboard.js', '58-voice.js', '60-detail.js']
const chunks = []
for (const name of files) chunks.push(await readFile(join(clientDir, name), 'utf8'))

const code =
  'const { useState, useEffect, useMemo, useRef, useCallback, useSyncExternalStore } = React;\n' +
  chunks.join('\n\n') +
  '\nreturn { fmNormalizeProject, fmNormalizeState, fmEmptyProject, fmEmptyState, fmNewProject, fmProjectStats, fmOutlineStats, fmEmptyOutline, fmNormalizeOutline, fmEmptyScript, fmEmptyBoard, fmEmptyVoice, fmNormalizeScript, fmNormalizeBoard, fmNormalizeVoice, fmScriptDraft, fmScriptSectionWords, fmWordCount, fmExtractRewrite, fmScriptSections, fmBoardGroups, fmBoardStats, fmMergeBoardShots, fmFormatClock, fmClockValue, fmVoiceTimeline, fmVoiceSectionTiming, FM_STAGE_IDS, FM_PHASES, FM_BOARD_COLUMNS, fmMdRender, fmMdInline, TopicEditor, OutlineEditor, ScriptEditor, StoryboardEditor, VoiceEditor, StageEditor, BoardChartEditor, BoardNumbersEditor, BoardShotDetail, BoardHelp, ProjectList, ProjectDetail };'

const fakeElement = () => ({})
const fakeWindow = { addEventListener() {}, localStorage: { getItem: () => null, setItem() {} } }
// 用假 React 直接调用组件函数：能查出 undefined 变量、错误字段访问与 T() 缺 key。
function createElement(type, props, ...children) {
  const child = children.length > 1 ? children : children[0]
  if (typeof type === 'function') return type({ ...(props || {}), children: child })
  return { type: String(type), props: props || {}, children: child }
}
const fakeReact = {
  createElement,
  useState: (value) => [value, () => {}],
  useEffect: () => {},
  useMemo: (fn) => fn(),
  useRef: (value) => ({ current: value }),
  useCallback: (fn) => fn,
  useSyncExternalStore: () => 0,
}
const api = new Function('window', 'document', 'navigator', 'React', 'h', code)(
  fakeWindow,
  { createElement: fakeElement },
  { clipboard: null },
  fakeReact,
  createElement,
)

const checks = []
function check(name, fn) {
  try {
    fn()
    checks.push({ name, ok: true })
  } catch (err) {
    checks.push({ name, ok: false, error: err.message })
  }
}

check('阶段模型：研究换成大纲，8 个阶段，配音在分镜前', () => {
  assert.deepEqual(api.FM_STAGE_IDS, ['topic', 'outline', 'script', 'voice', 'board', 'assets', 'clips', 'publish'])
  assert.deepEqual(api.FM_PHASES.find((row) => row.id === 'outline').stages, ['outline'])
  assert.deepEqual(api.FM_PHASES.find((row) => row.id === 'create').stages, ['script', 'voice', 'board'])
  assert.deepEqual(api.FM_BOARD_COLUMNS[0].stages, ['topic', 'outline'])
})

check('新项目默认结构包含 outline，旧研究数据字段仍在（只隐藏）', () => {
  const project = api.fmEmptyProject()
  assert.deepEqual(Object.keys(project.stages.outline), ['at', 'model', 'promptVersion', 'thesis', 'hook', 'sections', 'refs', 'reply', 'change', 'feedback', 'rounds'])
  assert.equal(project.stages.outline.sections.length, 0)
  assert.equal(project.stages.outline.refs.length, 0)
  assert.ok(project.stages.research, '旧研究数据容器必须保留，避免首存丢数据')
  assert.equal('data' in project.stages, false)
  assert.equal('evidence' in project.stages, false)
  assert.equal('report' in project.stages, false)
  const fresh = api.fmNewProject({ title: 'x', folder: 'D:\\视频\\x' })
  assert.equal(fresh.stage, 'topic')
  assert.ok(fresh.stages.outline)
})

check('旧阶段 research / data / evidence / report 都迁移到 outline，done 同步', () => {
  const legacyStage = { topic: true, data: true, evidence: true, report: true }
  for (const stage of ['research', 'data', 'evidence', 'report']) {
    const project = api.fmNormalizeProject({ id: 'p_' + stage, stage, done: legacyStage, stages: {} })
    assert.equal(project.stage, 'outline', stage + ' stage should map to outline')
    assert.equal(project.done.outline, true)
  }
  const doneOnly = api.fmNormalizeProject({ id: 'p_done', stage: 'voice', done: { topic: true, research: true, script: true }, stages: {} })
  assert.equal(doneOnly.done.outline, true)
  assert.equal(doneOnly.done.script, true)
  assert.equal('research' in doneOnly.done, false)
})

check('旧口播大纲迁移到 stages.outline：id / 状态 / 主张 / rounds 保留，逐节稿不动', () => {
  const project = api.fmNormalizeProject({
    id: 'p_migrate',
    stage: 'script',
    stages: {
      script: {
        outline: {
          thesis: '旧主张',
          hook: '旧开场',
          sections: [
            { id: 'sc1', title: '开场', brief: '抓人', keyPoints: ['反差'], evidence: ['M01'], targetChars: 180, kind: 'hook', status: 'doing' },
            { id: 'sc2', title: '背景', brief: '铺背景', keyPoints: [], targetChars: 400, kind: 'context', status: 'open' },
          ],
          rounds: [{ id: 'r1', sections: [{ id: 'sc1', title: '开场' }] }],
        },
        drafts: [{ id: 'd1', outlineId: 'sc1', text: '已经写的稿' }],
      },
    },
  })
  const outline = project.stages.outline
  assert.equal(outline.thesis, '旧主张')
  assert.equal(outline.hook, '旧开场')
  assert.equal(outline.sections.length, 2)
  assert.equal(outline.sections[0].id, 'sc1')
  assert.equal(outline.sections[0].status, 'doing')
  assert.deepEqual(outline.sections[0].keyPoints, ['反差'])
  assert.equal('evidence' in outline.sections[0], false, '新大纲小节不再挂 M/F 证据')
  assert.equal(outline.rounds.length, 1)
  assert.equal(project.stages.script.drafts[0].text, '已经写的稿')
  const scriptSections = api.fmScriptSections(project)
  assert.equal(scriptSections.length, 2)
  assert.equal(scriptSections[0].id, 'sc1')
  assert.equal(scriptSections[0].chars, 5)
})

check('没有旧口播大纲时，从旧研究大纲迁移小节并保留研究数据', () => {
  const project = api.fmNormalizeProject({
    id: 'p_research',
    stage: 'research',
    stages: {
      research: {
        outline: {
          reply: '研究说明',
          sections: [
            { id: 'sec1', title: '问题一', kind: 'question', note: '要回答什么', status: 'done' },
            { id: 'sec2', title: '风险一', kind: 'risk', note: '', status: 'open' },
          ],
        },
        materials: [{ id: 'm1', code: 'M01', title: '旧资料', url: '', excerpt: 'x' }],
      },
    },
  })
  assert.equal(project.stages.research.materials.length, 1, '旧研究数据必须保留')
  assert.equal(project.stages.outline.sections.length, 2)
  assert.equal(project.stages.outline.sections[0].title, '问题一')
  assert.equal(project.stages.outline.sections[0].brief, '要回答什么')
  assert.equal(project.stages.outline.sections[1].kind, 'counter')
})

check('大纲归一化幂等，并与 Host 同形', () => {
  const raw = {
    id: 'p_shape',
    stages: {
      outline: {
        thesis: '主张',
        hook: '开场',
        refs: [
          { id: 'ref1', kind: 'url', title: '链接', url: 'https://a.com', text: '正文', at: '2026-11-28' },
          { id: 'ref2', kind: 'bad', title: '', url: '', text: '', at: '' },
        ],
        sections: [{ id: 'sc1', title: '开场', brief: 'b', keyPoints: ['k'], targetChars: 180, kind: 'hook', status: 'doing', refs: ['R01'] }],
      },
    },
  }
  const once = api.fmNormalizeProject(raw)
  const twice = api.fmNormalizeProject(once)
  assert.deepEqual(twice.stages.outline, once.stages.outline)
  const host = hostNormalizeProject(raw)
  assert.deepEqual(once.stages.outline, host.stages.outline)
  assert.equal(once.stages.outline.refs.length, 2)
  assert.equal(once.stages.outline.refs[1].kind, 'note')
})

check('Markdown 渲染：标题/列表/表格/引用/引用编号', () => {
  const nodes = api.fmMdRender('# 标题\n\n## 摘要\n\n1. 结论 [R01]\n\n| 指标 | 数值 |\n|---|---|\n| 债务 | 1.1 |\n\n> 引文\n\n**重点**')
  const text = JSON.stringify(nodes)
  assert.match(text, /fm-md-h1/)
  assert.match(text, /fm-md-h2/)
  assert.match(text, /fm-md-list/)
  assert.match(text, /fm-md-table/)
  assert.match(text, /fm-md-quote/)
  assert.match(text, /fm-md-cite/)
  assert.match(text, /重点/)
})

check('改写结果提取去掉代码围栏、常见前缀与包裹引号', () => {
  assert.equal(api.fmExtractRewrite('```text\n改写后：这次辞职，确实蹊跷。\n```'), '这次辞职，确实蹊跷。')
  assert.equal(api.fmExtractRewrite('“这次辞职，确实蹊跷。”'), '这次辞职，确实蹊跷。')
  assert.equal(api.fmExtractRewrite('**这次辞职，确实蹊跷。**'), '这次辞职，确实蹊跷。')
})

/* ---------- 组件渲染冒烟测试（假 React 同步调用组件函数） ---------- */

function makeStoreStub() {
  const store = {
    tick: 1,
    state: {
      meta: { roots: ['D:\\视频'], platforms: ['B站'], ai: { provider: 'test', model: 'm' } },
      projects: [],
      ui: { view: 'projects', projectId: null },
    },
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
      models: {
        loading: false,
        loaded: true,
        error: '',
        providers: [{ id: 'test', name: 'Test', models: [{ id: 'm', name: 'M', description: '' }] }],
        defaultSelection: { provider: 'test', model: 'm' },
      },
      status: {
        checked: true,
        llm: true,
        web: true,
        webSearch: true,
        webFetch: true,
        model: 'm',
        unavailable: false,
        error: '',
      },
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
    script: {
      ...api.fmEmptyScript(),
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
        cancelled: false,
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
    voice: { projectId: null, script: null, loading: false, error: '', saving: false, saveNote: '' },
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
    subscribe: () => () => {},
    getTick: () => 1,
    emit: () => {},
    toast: () => {},
    updateProject: () => {},
    currentProject() {
      return store.state.projects.find((p) => p.id === store.selectedId) || null
    },
    openVersions: () => {},
    duplicateProject: () => {},
    deleteProject: () => {},
    exportMarkdown: () => {},
    scanProjectFolder: async () => null,
    pickFolder: async () => '',
    copyPath: () => {},
    setScript(patch) {
      Object.assign(store.script, patch)
    },
    scriptProject(projectId) {
      return store.state.projects.find((p) => p.id === projectId) || null
    },
    setOutline(patch) {
      Object.assign(store.outline, patch)
    },
    outlineProject(projectId) {
      return store.state.projects.find((p) => p.id === projectId) || null
    },
    generateOutline: async () => true,
    adoptOutlineRound: () => {},
    addOutlineSection: () => 'sc-new',
    addOutlineRef: () => {},
    updateOutlineRef: () => {},
    removeOutlineRef: () => {},
    fetchOutlineRef: async () => true,
    setVoice(patch) {
      Object.assign(store.voice, patch)
    },
    voiceProject(projectId) {
      return store.state.projects.find((p) => p.id === projectId) || null
    },
    refreshVoiceScript: async () => null,
    voiceScriptText: () => '',
    setBoard(patch) {
      Object.assign(store.board, patch)
    },
    boardProject(projectId) {
      return store.state.projects.find((p) => p.id === projectId) || null
    },
    refreshBoardAudit: async () => null,
    generateBoard: async () => true,
    cancelBoardGeneration: () => {},
    planBoard: async () => null,
    exportBoard: async () => null,
    refreshScriptContext: async () => {},
    setScriptAssistantSelection: () => {},
    refreshScriptModelInfo: async () => {},
    cancelScriptAssist: () => {},
    clearScriptChat: () => {},
    askScriptAssistant: async () => true,
    setResearch(patch) {
      Object.assign(store.research, patch)
    },
    setResearchDepth: () => {},
    refreshResearchFolder: () => {},
    refreshAiStatus: () => {},
    refreshAiModels: () => {},
    addResearchMaterials: async () => true,
    removeResearchMaterial: () => {},
    openResearchText: () => {},
    closeResearchText: () => {},
    generateResearchOutline: async () => true,
    adoptOutlineRoundLegacy: () => {},
    runResearchFindings: async () => true,
    updateResearchFinding: () => {},
    deleteResearchFinding: () => {},
    generateResearchDraft: async () => true,
    adoptResearchDraftRound: () => {},
    adoptResearchConclusion: () => {},
    exportResearchDraft: () => {},
    aiSelection: () => ({ provider: '', model: '' }),
  }
  return store
}

/**
 * 渲染冒烟用的项目夹具：结构齐全、内容中性，不依赖任何演示数据。
 * 2 个小节 / 2 条参考资料 / 3 个镜头 / 1 段配音打点。
 */
function makeFixtureProject() {
  const project = api.fmEmptyProject()
  project.id = 'p_fixture'
  project.title = '夹具项目'
  project.date = '2026-01-01'
  project.platforms = ['B站']
  project.stage = 'outline'
  project.stages.outline = {
    ...api.fmEmptyOutline(),
    thesis: '夹具主张：一句话说清这一期要证明什么',
    hook: '夹具开场：先摆一个数字',
    sections: [
      { id: 'sec-1', title: '第一节', brief: '交代背景', keyPoints: ['要点一', '要点二'], targetChars: 600, kind: 'hook', status: 'done', refs: ['ref-1'] },
      { id: 'sec-2', title: '第二节', brief: '给出数据', keyPoints: ['要点三'], targetChars: 800, kind: 'data', status: 'open', refs: [] },
    ],
    refs: [
      { id: 'ref-1', kind: 'url', title: '参考资料一', url: 'https://example.com/a', text: '', at: '' },
      { id: 'ref-2', kind: 'note', title: '参考资料二', url: '', text: '一条备注', at: '' },
    ],
  }
  project.stages.script.drafts = [
    { outlineId: 'sec-1', text: '这是第一节的夹具稿，用来验证渲染。', updatedAt: '2026-01-01T00:00:00.000Z' },
  ]
  project.stages.board = api.fmNormalizeBoard({
    shots: [
      {
        id: 'shot-1', code: 'S01', sectionId: 'sec-1', kind: 'data', route: 'chart', seconds: 8,
        timeIn: '00:00.00', timeOut: '00:08.00', narration: '这是第一节的夹具稿，用来验证渲染。',
        visual: '数字卡', onScreenText: '1 个｜指标｜2026',
        numbers: [{ id: 'num-1', label: '指标', value: '1', unit: '个', period: '2026', display: '1 个', evidence: '' }],
        chart: {
          type: 'stat', title: '指标', unit: '个', period: '2026', source: '夹具来源', status: 'ready',
          data: [{ id: 'pt-1', label: '指标', value: 1, display: '1 个', kind: '', note: '' }], dataHint: '',
        },
        evidenceNature: 'data', sourceNote: '夹具来源', status: '待制作', note: '',
      },
      {
        id: 'shot-2', code: 'S02', sectionId: 'sec-1', kind: 'broll', route: 'stock', seconds: 6,
        timeIn: '00:08.00', timeOut: '00:14.00', narration: '这一段用空镜过渡。',
        visual: '空镜', status: '待制作', note: '',
      },
      {
        id: 'shot-3', code: 'S03', sectionId: 'sec-2', kind: 'document', route: 'screenshot', seconds: 5,
        timeIn: '00:14.00', timeOut: '00:19.00', narration: '这一节看文件原页。',
        visual: '文件原页', status: '待制作', note: '',
      },
    ],
    timing: { mode: 'estimate', rate: 245, granularity: 'normal', totalSeconds: 19, voiceSeconds: 0, at: '' },
  })
  project.stages.voice = api.fmNormalizeVoice({
    segments: [
      { id: 'vo-1', no: 1, sectionId: 'sec-1', title: '第一节', file: 'a.wav', startSeconds: 0, endSeconds: 60, durationSeconds: 60, seconds: 60, note: '' },
    ],
  })
  return project
}

check('大纲组件在空项目与夹具项目上都能渲染', () => {
  const store = makeStoreStub()
  const empty = api.fmEmptyProject()
  empty.id = 'p_outline_empty'
  empty.stage = 'outline'
  const emptyTree = api.OutlineEditor({ project: empty, store })
  assert.ok(emptyTree)
  const emptyText = JSON.stringify(emptyTree)
  assert.match(emptyText, /fm-outline/)
  assert.match(emptyText, /fm-outline-empty/)
  assert.match(emptyText, /fm-outline-refs/)
  const project = makeFixtureProject()
  project.stage = 'outline'
  const tree = api.OutlineEditor({ project, store })
  assert.ok(tree)
  const text = JSON.stringify(tree)
  assert.match(text, /fm-outline-sec/)
  assert.match(text, /fm-outline-point/)
  // 大纲的小节、主张与参考资料都要进渲染树
  assert.match(text, /第一节/)
  assert.match(text, /夹具主张/)
  assert.match(text, /R01/)
})

check('文案组件：大纲导航 + 单节写作 + 参考资料/小助手', () => {
  const store = makeStoreStub()
  const empty = api.fmEmptyProject()
  empty.id = 'p_script_empty'
  empty.stage = 'script'
  const emptyTree = api.ScriptEditor({ project: empty, store })
  assert.ok(emptyTree)
  assert.match(JSON.stringify(emptyTree), /fm-script-empty-outline/)
  const project = makeFixtureProject()
  project.stage = 'script'
  const tree = api.ScriptEditor({ project, store })
  assert.ok(tree)
  const text = JSON.stringify(tree)
  assert.match(text, /fm-script-nav/)
  assert.match(text, /fm-script-section/)
  assert.match(text, /fm-script-chat/)
  // 大纲小节与逐节稿都要进渲染树
  assert.match(text, /第一节/)
  assert.match(text, /这是第一节的夹具稿/)
})

check('项目列表与详情页：阶段轨/上下文/速览都跟大纲走', () => {
  const store = makeStoreStub()
  const project = makeFixtureProject()
  project.id = 'p_detail'
  project.stage = 'outline'
  store.state.projects = [project]
  store.selectedId = 'p_detail'
  const list = api.ProjectList({ store })
  assert.match(JSON.stringify(list), /fm-row/)
  const detail = api.ProjectDetail({ store })
  const text = JSON.stringify(detail)
  assert.match(text, /fm-rail/)
  assert.match(text, /fm-outline/)
  assert.match(text, /fm-detail/)
  assert.match(text, /大纲/)
  assert.doesNotMatch(text, /研究/)
  // 空工作台也要能渲染：只剩「扫描导入」「新建一期」两个入口
  const emptyStore = makeStoreStub()
  assert.match(JSON.stringify(api.ProjectList({ store: emptyStore })), /fm-empty-btns/)
})

check('夹具项目：统计、看板分组与配音时间线一致', () => {
  const project = makeFixtureProject()
  const stats = api.fmOutlineStats(project)
  assert.equal(stats.sections, 2)
  assert.equal(stats.refs, 2)
  assert.equal(stats.targetChars, 1400)
  assert.ok(stats.targetChars > 0)
  const sections = api.fmScriptSections(project)
  assert.equal(sections.length, 2)
  assert.equal(sections[0].id, 'sec-1')
  const groups = api.fmBoardGroups(project)
  assert.equal(groups.groups.length, 2)
  assert.equal(groups.groups[0].shots.length, 2)
  assert.equal(api.fmBoardStats(project).shots, 3)
  assert.deepEqual(api.fmVoiceSectionTiming(project)['sec-1'], { startSeconds: 0, endSeconds: 60, durationSeconds: 60 })
})

check('分镜/配音组件在空项目与夹具项目上都能渲染', () => {
  const store = makeStoreStub()
  const empty = api.fmEmptyProject()
  empty.id = 'p_board_empty'
  assert.ok(api.StoryboardEditor({ project: empty, store }))
  assert.ok(api.VoiceEditor({ project: empty, store }))
  const project = makeFixtureProject()
  project.stage = 'board'
  const boardTree = api.StoryboardEditor({ project, store })
  assert.ok(boardTree)
  const boardText = JSON.stringify(boardTree)
  assert.match(boardText, /fm-storyboard/)
  assert.match(boardText, /fm-shot-row/)
  assert.match(boardText, /这一段用空镜过渡/)
  project.stage = 'voice'
  const voiceText = JSON.stringify(api.VoiceEditor({ project, store }))
  assert.match(voiceText, /fm-voice/)
  assert.match(voiceText, /这是第一节的夹具稿/)
  assert.match(voiceText, /第一节/)
  const dataShot = project.stages.board.shots.find((shot) => shot.kind === 'data')
  assert.ok(api.BoardNumbersEditor({ numbers: dataShot.numbers, onChange: () => {} }))
  assert.ok(api.BoardChartEditor({ chart: dataShot.chart, onChange: () => {} }))
  assert.ok(api.BoardShotDetail({ project, store, shot: dataShot, warnings: [], tab: 'numbers', setTab: () => {} }))
  assert.ok(api.BoardHelp({ onClose: () => {} }))
})

check('8 个阶段编辑器都能渲染夹具项目', () => {
  const store = makeStoreStub()
  const project = makeFixtureProject()
  for (const stage of api.FM_STAGE_IDS) {
    project.stage = stage
    const tree = api.StageEditor({ project, store, key: 'k' })
    assert.ok(tree, `stage ${stage} 渲染为空`)
  }
})

const failed = checks.filter((row) => !row.ok)
for (const row of checks) console.log(`${row.ok ? 'OK  ' : 'FAIL'} ${row.name}${row.ok ? '' : ' → ' + row.error}`)
if (failed.length) process.exit(1)
console.log(`\n${checks.length} 项客户端模型检查全部通过`)
