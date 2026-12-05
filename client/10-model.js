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
