// 财经自媒体工作台的纯数据层：常量、默认值、宽松归一化与路径判断。
// 这里不碰文件系统，也不依赖 DSH，方便单独测试和被 api/store 复用。

// 0.7.0 起「研究」阶段下线，换成「大纲」阶段：选题 → 大纲 → 文案 → 配音 → 分镜 → 素材 → 切片 → 排期。
// 旧研究数据仍保留在 state 里（stages.research），只是不再进入流程与界面。
export const STAGES = ['topic', 'outline', 'script', 'voice', 'board', 'assets', 'clips', 'publish']

// 旧阶段 → 新阶段，用于迁移历史项目（正常化时自动合并，不需要用户操作）。
export const LEGACY_RESEARCH_STAGES = ['data', 'evidence', 'report']

// 大纲阶段的「轻量参考资料」类型：链接 / 摘抄 / 备注。
export const OUTLINE_REF_KINDS = ['url', 'excerpt', 'note']

export const PLATFORMS = ['B站', '抖音', '视频号', '公众号']

export const RESEARCH_SECTION_KINDS = ['background', 'question', 'data', 'policy', 'company', 'industry', 'view', 'risk']
export const RESEARCH_SECTION_STATUS = ['open', 'doing', 'done', 'cut']
export const RESEARCH_MATERIAL_KINDS = ['url', 'excerpt', 'file']
export const RESEARCH_MATERIAL_STATUS = ['ok', 'partial', 'unparsed', 'failed']
export const RESEARCH_CONFIDENCE = ['high', 'medium', 'low']
export const RESEARCH_FINDING_STATUS = ['已核实', '待核', '存疑']
export const RESEARCH_DEPTHS = ['brief', 'normal', 'deep']

// 文案阶段（0.5.0）：口播大纲 + 逐节写作 + 共写助手。
// kind 是这一节在叙事里承担的功能，不是研究分类；status 表示这一节的写作进度。
export const SCRIPT_SECTION_KINDS = ['hook', 'context', 'question', 'data', 'turn', 'counter', 'conclusion', 'close']
export const SCRIPT_SECTION_STATUS = ['open', 'doing', 'done', 'cut']

// 分镜阶段（0.6.0）：三个正交维度——镜头干什么（kind）、怎么做（route）、证据什么性质（nature）。
// kind 决定这个镜头在叙事里的功能；route 决定素材从哪来；nature 防止把作者分析伪装成公告/报道。
export const BOARD_SHOT_KINDS = ['data', 'broll', 'icon', 'document', 'diagram', 'portrait', 'transition']
export const BOARD_ROUTES = ['chart', 'card', 'ai-image', 'ai-video', 'stock', 'archive', 'screenshot']
export const BOARD_NATURES = ['official', 'media', 'report', 'data', 'social', 'analysis', 'gap']
export const BOARD_CHART_TYPES = ['stat', 'bar', 'line', 'composition', 'waterfall', 'calendar', 'table']
export const BOARD_SHOT_SIZES = ['wide', 'medium', 'close', 'detail']
export const BOARD_CAMERAS = ['static', 'push', 'pull', 'pan', 'tilt', 'follow', 'zoom']
export const BOARD_GRANULARITIES = ['coarse', 'normal', 'fine']
export const BOARD_TIMING_SOURCES = ['estimate', 'voice', 'manual', 'mixed']
export const BOARD_SHOT_STATUS = ['待制作', '已生成', '已合成']
export const VOICE_MODES = ['single', 'segments']
// 每种镜头类型允许的制作路线；模型给了不兼容路线时按第一项回退。
export const BOARD_KIND_ROUTES = {
  data: ['chart', 'card'],
  broll: ['stock', 'ai-video', 'archive'],
  icon: ['archive', 'stock', 'ai-image'],
  document: ['screenshot'],
  diagram: ['card', 'chart'],
  portrait: ['card', 'archive'],
  transition: ['card'],
}
export const BOARD_MAX_SHOTS = 300
export const BOARD_MAX_SECTION_SHOTS = 40
export const BOARD_MAX_NUMBERS = 12
export const BOARD_MAX_CHART_POINTS = 24

/**
 * 默认素材根目录：刻意留空。
 * 每个创作者的期目录位置都不同，首次「扫描导入」时由用户自己填写并写入 meta.roots，
 * 代码里不预设任何本机盘符或目录名。
 */
export const DEFAULT_ROOTS = []

const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value)

const str = value => (typeof value === 'string' ? value : '')

const num = value => (typeof value === 'number' && Number.isFinite(value) ? value : 0)

/** 只克隆 JSON 能表达的值；万一遇到循环引用也不抛异常，返回 null。 */
function cloneJson(value) {
  try {
    return JSON.parse(JSON.stringify(value))
  } catch {
    return null
  }
}

/** 只保留普通对象数组，其余（字符串、null、数字）在归一化时丢弃。 */
function objectList(value) {
  if (!Array.isArray(value)) return []
  const rows = []
  for (const row of value) {
    if (!isObject(row)) continue
    const cloned = cloneJson(row)
    if (cloned) rows.push(cloned)
  }
  return rows
}

function stringList(value) {
  return Array.isArray(value) ? value.filter(row => typeof row === 'string') : []
}

/** 完整默认项目。字段顺序与规格一致，测试会逐字段比对。 */
export function emptyProject() {
  return {
    id: '', episodeNo: 0, title: '', folder: '', date: '', stage: 'topic',
    done: {}, platforms: [], sponsor: { enabled: false, brand: '', brief: '' },
    publishAt: '', publishStatus: 'draft', priority: 'normal',
    createdAt: '', updatedAt: '',
    folderScan: null,
    stages: {
      topic: {
        event: '', question: '', audience: '', hook: '', conclusion: '', angle: '', riskNotes: '', titleIdeas: [],
        ai: { at: '', model: '', promptVersion: '', sources: [], suggestions: [], rounds: [] },
      },
      research: emptyResearch(),
      outline: emptyOutline(),
      script: emptyScript(),
      voice: emptyVoice(),
      board: emptyBoard(),
      assets: [],
      clips: [],
      publish: {
        platform: 'B站', at: '', url: '', cover: '', review: '无',
        metrics: { views: 0, likes: 0, comments: 0, coins: 0, favorites: 0, shares: 0 },
        note: '',
      },
    },
  }
}

/** 完整默认状态。 */
export function emptyState() {
  const now = new Date().toISOString()
  return {
    version: 1,
    createdAt: now,
    updatedAt: now,
    meta: {
      roots: [...DEFAULT_ROOTS],
      platforms: [...PLATFORMS],
      ai: { provider: '', model: '' },
      research: { depth: 'normal' },
    },
    ui: { view: 'projects', projectId: null },
    projects: [],
  }
}

function normalizeRoots(value) {
  return stringList(value).map(row => row.trim()).filter(Boolean)
}

function normalizePlatforms(value) {
  const rows = stringList(value).map(row => row.trim()).filter(Boolean)
  return rows.length ? [...new Set(rows)] : [...PLATFORMS]
}

function normalizeDone(value) {
  if (!isObject(value)) return {}
  const done = {}
  for (const [key, flag] of Object.entries(value)) {
    if (typeof flag === 'boolean') done[key] = flag
  }
  return done
}

function normalizeTopicAi(value) {
  const ai = isObject(value) ? value : {}
  return {
    at: str(ai.at),
    model: str(ai.model),
    promptVersion: str(ai.promptVersion),
    sources: objectList(ai.sources),
    suggestions: objectList(ai.suggestions),
    // 多轮迭代：保留最近 10 稿
    rounds: objectList(ai.rounds).slice(-10),
  }
}

/** 统一把任意值变成去空白的字符串。 */
const text = value => (typeof value === 'string' ? value.trim() : '')

const pick = (value, allowed, fallback) => (allowed.includes(value) ? value : fallback)

/* ---------------- 研究阶段 ---------------- */

/** 研究阶段默认值：目标 + 大纲 + 资料 + 结论 + 研究稿。 */
export function emptyResearch() {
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
      change: '', reply: '', title: '', thesis: '', markdown: '',
      conclusions: [], citations: [], openQuestions: [], coverage: [], rounds: [], file: '',
    },
    ai: { at: '', model: '', promptVersion: '', reply: '' },
  }
}

/**
 * 大纲阶段默认值（0.7.0）。
 * - sections：本期视频的章节骨架，文案阶段直接按这里的小节写作（只有这一份大纲）。
 * - refs：轻量参考资料（链接 / 摘抄 / 备注），不抓全文、不建资料库、不做引用审计。
 * - rounds：AI 多轮大纲的历史稿，恢复历史不影响已写的小节稿（逐节稿按小节 id 挂）。
 */
export function emptyOutline() {
  return {
    at: '', model: '', promptVersion: '', thesis: '', hook: '',
    sections: [],
    refs: [],
    reply: '', change: '', feedback: '', rounds: [],
  }
}

/**
 * 文案阶段默认值（0.5.0「共写」）。
 * - outline：0.6.x 遗留的口播大纲，仅用于旧数据迁移与兼容；0.7.0 起界面读写 stages.outline。
 * - drafts：按大纲 sections[].id 挂的口播稿（一节一份），不随大纲历史回滚。
 * - assistant：「AI 小助手」按小节保存的对话、思维链与模型选择。
 * - parts：0.4.x 及以前的分段文案，只读保留，客户端可一键并入 drafts。
 */
export function emptyScript() {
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

/** 分镜阶段默认值：镜头组 + 时间参数 + 按节生成元数据 + 最近一次审计摘要。 */
export function emptyBoard() {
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

/** 配音阶段默认值：录音模式 + 稿件指纹 + 按小节的时间点。 */
export function emptyVoice() {
  return {
    status: '未录', totalSeconds: 0, scriptVersion: '', scriptFingerprint: '',
    mode: '', audioName: '', audioDuration: 0, updatedAt: '', segments: [],
  }
}

function normalizeResearchGoal(value) {
  const goal = isObject(value) ? value : {}
  return {
    title: text(goal.title).slice(0, 200),
    question: text(goal.question).slice(0, 600),
    scope: text(goal.scope).slice(0, 1200),
    success: text(goal.success).slice(0, 600),
  }
}

function normalizeResearchSections(value) {
  return objectList(value).slice(0, 40).map((row, index) => ({
    id: text(row.id) || `sec-${index + 1}`,
    title: text(row.title).slice(0, 200),
    kind: pick(row.kind, RESEARCH_SECTION_KINDS, 'question'),
    note: text(row.note).slice(0, 1500),
    status: pick(row.status, RESEARCH_SECTION_STATUS, 'open'),
    priority: pick(row.priority, ['high', 'normal', 'low'], 'normal'),
    queries: stringList(row.queries).map((q) => q.trim().slice(0, 200)).filter(Boolean).slice(0, 6),
  }))
}

function normalizeMaterialDigest(value) {
  const src = isObject(value) ? value : {}
  return {
    at: text(src.at),
    model: text(src.model),
    promptVersion: text(src.promptVersion),
    segments: num(src.segments),
    chars: num(src.chars),
    covered: num(src.covered),
    total: num(src.total),
    sidecar: text(src.sidecar).slice(0, 600),
    status: ['ok', 'partial', 'failed'].includes(src.status) ? src.status : '',
  }
}

function normalizeResearchMaterials(value) {
  return objectList(value).slice(0, 300).map((row, index) => {
    const kind = pick(row.kind, RESEARCH_MATERIAL_KINDS, 'url')
    return {
      id: text(row.id) || `mat-${index + 1}`,
      code: text(row.code) || `M${String(index + 1).padStart(2, '0')}`,
      kind,
      title: text(row.title).slice(0, 300) || (kind === 'url' ? text(row.url) : ''),
      url: text(row.url).slice(0, 2000),
      excerpt: typeof row.excerpt === 'string' ? row.excerpt.slice(0, 20000) : '',
      note: text(row.note).slice(0, 1200),
      file: text(row.file).slice(0, 600),
      bytes: num(row.bytes),
      chars: num(row.chars),
      hash: text(row.hash).slice(0, 64),
      addedAt: text(row.addedAt),
      fetchedAt: text(row.fetchedAt),
      status: pick(row.status, RESEARCH_MATERIAL_STATUS, 'ok'),
      extract: text(row.extract).slice(0, 40),
      parseNote: text(row.parseNote).slice(0, 400),
      sectionIds: stringList(row.sectionIds).slice(0, 12),
      from: text(row.from) || 'manual',
      summary: text(row.summary).slice(0, 3000),
      keyPoints: stringList(row.keyPoints).slice(0, 12),
      reliability: text(row.reliability).slice(0, 40),
      query: text(row.query).slice(0, 200),
      digest: normalizeMaterialDigest(row.digest),
    }
  })
}

function normalizeResearchConclusions(value) {
  return objectList(value).slice(0, 12).map((row) => ({
    text: text(row.text).slice(0, 1500),
    evidence: stringList(row.evidence).slice(0, 12),
    confidence: pick(row.confidence, RESEARCH_CONFIDENCE, 'medium'),
    caveat: text(row.caveat).slice(0, 600),
  }))
}

function normalizeResearchCitations(value) {
  return objectList(value).slice(0, 80).map((row) => ({
    code: text(row.code).slice(0, 20),
    title: text(row.title).slice(0, 300),
    url: text(row.url).slice(0, 2000),
    quote: typeof row.quote === 'string' ? row.quote.slice(0, 3000) : '',
  }))
}

function normalizeResearchCoverage(value) {
  return objectList(value).slice(0, 30).map((row) => ({
    section: text(row.section).slice(0, 40),
    status: pick(row.status, ['answered', 'partial', 'missing'], 'partial'),
    note: text(row.note).slice(0, 400),
  }))
}

/** 研究稿本体（当前稿与历史稿共用；历史稿正文上限更小，避免状态膨胀）。 */
function normalizeDraftBody(row, markdownLimit = 200000) {
  const src = isObject(row) ? row : {}
  return {
    id: text(src.id),
    at: text(src.at),
    model: text(src.model),
    promptVersion: text(src.promptVersion),
    feedback: text(src.feedback).slice(0, 1200),
    baseRoundNo: num(src.baseRoundNo),
    change: text(src.change).slice(0, 600),
    reply: text(src.reply).slice(0, 1500),
    title: text(src.title).slice(0, 200),
    thesis: text(src.thesis).slice(0, 800),
    markdown: typeof src.markdown === 'string' ? src.markdown.slice(0, markdownLimit) : '',
    conclusions: normalizeResearchConclusions(src.conclusions),
    citations: normalizeResearchCitations(src.citations),
    openQuestions: stringList(src.openQuestions).slice(0, 20),
    coverage: normalizeResearchCoverage(src.coverage),
    file: text(src.file).slice(0, 600),
  }
}

function normalizeResearchDraft(value) {
  const draft = normalizeDraftBody(value)
  const src = isObject(value) ? value : {}
  draft.rounds = objectList(src.rounds).slice(-5).map((row) => normalizeDraftBody(row, 60000))
  return draft
}

function normalizeResearchOutlineRound(row) {
  const src = isObject(row) ? row : {}
  return {
    id: text(src.id),
    at: text(src.at),
    model: text(src.model),
    promptVersion: text(src.promptVersion),
    feedback: text(src.feedback).slice(0, 1200),
    baseRoundNo: num(src.baseRoundNo),
    mode: text(src.mode) === 'refine' ? 'refine' : 'fresh',
    angles: stringList(src.angles).slice(0, 8),
    sections: normalizeResearchSections(src.sections),
    gaps: stringList(src.gaps).slice(0, 20),
    reply: text(src.reply).slice(0, 1500),
    change: text(src.change).slice(0, 600),
  }
}

function normalizeResearchOutline(value) {
  const outline = isObject(value) ? value : {}
  return {
    at: text(outline.at),
    model: text(outline.model),
    promptVersion: text(outline.promptVersion),
    angles: stringList(outline.angles).slice(0, 8),
    sections: normalizeResearchSections(outline.sections),
    gaps: stringList(outline.gaps).slice(0, 20),
    reply: text(outline.reply).slice(0, 1500),
    change: text(outline.change).slice(0, 600),
    rounds: objectList(outline.rounds).slice(-8).map(normalizeResearchOutlineRound),
  }
}

function normalizeResearchFindings(value) {
  return objectList(value).slice(0, 400).map((row, index) => ({
    id: text(row.id) || `find-${index + 1}`,
    sectionId: text(row.sectionId),
    sectionTitle: text(row.sectionTitle).slice(0, 200),
    statement: text(row.statement).slice(0, 1200),
    metric: text(row.metric).slice(0, 160),
    value: text(row.value).slice(0, 160),
    unit: text(row.unit).slice(0, 80),
    period: text(row.period).slice(0, 120),
    sourceId: text(row.sourceId),
    sourceCode: text(row.sourceCode).slice(0, 40),
    quote: typeof row.quote === 'string' ? row.quote.slice(0, 2000) : '',
    quoteVerified: row.quoteVerified === true,
    confidence: pick(row.confidence, RESEARCH_CONFIDENCE, 'medium'),
    status: pick(row.status, RESEARCH_FINDING_STATUS, '待核'),
    note: text(row.note).slice(0, 800),
    at: text(row.at),
    model: text(row.model),
    batchId: text(row.batchId),
  }))
}

function normalizeResearchAi(value) {
  const ai = isObject(value) ? value : {}
  return {
    at: text(ai.at),
    model: text(ai.model),
    promptVersion: text(ai.promptVersion),
    reply: text(ai.reply).slice(0, 1500),
  }
}

/**
 * 历史项目迁移：旧的 data / evidence / report 三阶段 + 选题里的研究提纲
 * 合并成研究阶段（大纲小节、资料、待核结论、资料缺口）。
 */
function legacyResearch(topicRaw, dataRaw, evidenceRaw, reportRaw) {
  const topic = isObject(topicRaw) ? topicRaw : {}
  const plan = isObject(topic.plan) ? topic.plan : {}
  const research = emptyResearch()
  research.goal = normalizeResearchGoal({
    title: text(topic.question) || text(topic.event),
    question: text(topic.question),
    scope: text(topic.angle) || text(topic.riskNotes),
  })
  research.outline.sections = stringList(plan.questions)
    .map((question) => question.trim())
    .filter(Boolean)
    .slice(0, 12)
    .map((title, index) => ({
      id: `sec-${index + 1}`,
      title: title.slice(0, 200),
      kind: 'question',
      note: '',
      status: 'open',
      priority: 'normal',
      queries: [],
    }))

  const gaps = []
  for (const row of objectList(plan.sources)) {
    const title = text(row.title) || text(row.query)
    if (!title) continue
    const query = text(row.query)
    gaps.push(`待找：${title}${query && query !== title ? `（检索：${query}）` : ''}`)
  }
  for (const row of objectList(plan.reports)) {
    const focus = text(row.focus)
    if (focus) gaps.push(`研报方向：${focus}`)
  }
  for (const risk of stringList(plan.risks)) {
    if (risk.trim()) gaps.push(`待核：${risk.trim()}`)
  }
  research.outline.gaps = gaps.slice(0, 20)

  let findNo = 0
  for (const row of objectList(dataRaw)) {
    const metric = text(row.metric)
    if (!metric) continue
    findNo += 1
    research.findings.push({
      id: `find-${findNo}`,
      sectionId: '',
      sectionTitle: '',
      statement: metric,
      metric,
      value: text(row.value),
      unit: text(row.unit),
      period: text(row.period),
      sourceId: '',
      sourceCode: '',
      quote: '',
      quoteVerified: false,
      confidence: 'medium',
      status: '待核',
      note: [text(row.source), text(row.note)].filter(Boolean).join(' · ').slice(0, 800),
      at: '',
      model: '',
      batchId: 'legacy',
    })
  }

  let matNo = 0
  for (const row of objectList(evidenceRaw)) {
    matNo += 1
    const url = text(row.url)
    research.materials.push(normalizeResearchMaterials([{
      id: `mat-${matNo}`,
      code: `M${String(matNo).padStart(2, '0')}`,
      kind: url ? 'url' : 'excerpt',
      title: text(row.title) || url,
      url,
      excerpt: typeof row.excerpt === 'string' ? row.excerpt : '',
      note: `迁移自旧「资料」阶段${text(row.code) ? `（原编号 ${text(row.code)}）` : ''}`,
      status: 'ok',
      from: 'legacy',
    }])[0])
  }
  for (const row of objectList(reportRaw)) {
    matNo += 1
    const url = text(row.url)
    research.materials.push(normalizeResearchMaterials([{
      id: `mat-${matNo}`,
      code: `M${String(matNo).padStart(2, '0')}`,
      kind: url ? 'url' : 'file',
      title: text(row.title) || text(row.keyPoints) || text(row.org),
      url,
      file: text(row.file),
      note: ['迁移自旧「研报」阶段', text(row.org), text(row.date), text(row.keyPoints)].filter(Boolean).join(' · ').slice(0, 1200),
      status: 'ok',
      from: 'legacy',
    }])[0])
  }
  return research
}

/**
 * 研究阶段归一化。存在旧字段时自动迁移（只在大纲/资料/结论都还是空的时候执行一次）。
 * @param {unknown} value
 * @param {{topic?: unknown, data?: unknown, evidence?: unknown, report?: unknown}} [legacy]
 */
export function normalizeResearch(value, legacy = {}) {
  const raw = isObject(value) ? value : {}
  const out = {
    goal: normalizeResearchGoal(raw.goal),
    outline: normalizeResearchOutline(raw.outline),
    materials: normalizeResearchMaterials(raw.materials),
    findings: normalizeResearchFindings(raw.findings),
    draft: normalizeResearchDraft(raw.draft),
    ai: normalizeResearchAi(raw.ai),
  }
  const legacyUsed = legacy.topic || legacy.data || legacy.evidence || legacy.report
  if (legacyUsed && !out.outline.sections.length && !out.materials.length && !out.findings.length) {
    const migrated = legacyResearch(legacy.topic, legacy.data, legacy.evidence, legacy.report)
    if (!out.goal.title && !out.goal.question) out.goal = migrated.goal
    out.outline.sections = migrated.outline.sections
    out.outline.gaps = migrated.outline.gaps
    out.materials = migrated.materials
    out.findings = migrated.findings
  }
  return out
}

function normalizeTopic(value) {
  const topic = isObject(value) ? value : {}
  return {
    event: str(topic.event),
    question: str(topic.question),
    audience: str(topic.audience),
    hook: str(topic.hook),
    conclusion: str(topic.conclusion),
    angle: str(topic.angle),
    riskNotes: str(topic.riskNotes),
    titleIdeas: stringList(topic.titleIdeas),
    ai: normalizeTopicAi(topic.ai),
  }
}

/* ---------------- 文案阶段（共写） ---------------- */

const SCRIPT_MESSAGE_LIMIT = 30

/** 口播大纲的一节：这一节要完成什么、挂哪些证据、目标多少字。 */
function normalizeScriptSections(value) {
  return objectList(value).slice(0, 20).map((row, index) => ({
    id: text(row.id) || `sc-${index + 1}`,
    title: text(row.title).slice(0, 200) || '未命名小节',
    brief: text(row.brief).slice(0, 1200),
    keyPoints: stringList(row.keyPoints).map((item) => item.trim().slice(0, 200)).filter(Boolean).slice(0, 8),
    evidence: stringList(row.evidence).map((item) => item.trim().slice(0, 40)).filter(Boolean).slice(0, 12),
    targetChars: Math.max(0, Math.min(20000, Math.round(num(row.targetChars)))),
    kind: pick(row.kind, SCRIPT_SECTION_KINDS, 'question'),
    status: pick(row.status, SCRIPT_SECTION_STATUS, 'open'),
  }))
}

function normalizeScriptOutlineRound(row) {
  const src = isObject(row) ? row : {}
  return {
    id: text(src.id),
    at: text(src.at),
    model: text(src.model),
    promptVersion: text(src.promptVersion),
    feedback: text(src.feedback).slice(0, 1200),
    mode: text(src.mode) === 'refine' ? 'refine' : 'fresh',
    thesis: text(src.thesis).slice(0, 1000),
    hook: text(src.hook).slice(0, 1000),
    sections: normalizeScriptSections(src.sections),
    reply: text(src.reply).slice(0, 1500),
    change: text(src.change).slice(0, 600),
  }
}

function normalizeScriptOutline(value) {
  const src = isObject(value) ? value : {}
  return {
    at: text(src.at),
    model: text(src.model),
    promptVersion: text(src.promptVersion),
    thesis: text(src.thesis).slice(0, 1000),
    hook: text(src.hook).slice(0, 1000),
    sections: normalizeScriptSections(src.sections),
    reply: text(src.reply).slice(0, 1500),
    change: text(src.change).slice(0, 600),
    feedback: text(src.feedback).slice(0, 1200),
    rounds: objectList(src.rounds).slice(-8).map(normalizeScriptOutlineRound),
  }
}

/** 逐节口播稿。大纲改稿后没挂上的旧稿保留下来，客户端会提示处理，不静默丢字。 */
function normalizeScriptDrafts(value) {
  return objectList(value).slice(0, 40).map((row, index) => ({
    id: text(row.id) || `sd-${index + 1}`,
    outlineId: text(row.outlineId).slice(0, 60),
    text: typeof row.text === 'string' ? row.text.slice(0, 40000) : '',
    updatedAt: text(row.updatedAt),
  }))
}

function normalizeScriptAssistant(value) {
  const src = isObject(value) ? value : {}
  const selection = isObject(src.selection) ? src.selection : {}
  return {
    selection: {
      provider: text(selection.provider).slice(0, 120),
      model: text(selection.model).slice(0, 120),
      effort: text(selection.effort).slice(0, 40),
    },
    autoCheck: src.autoCheck === true,
    webSearch: src.webSearch !== false,
    messages: objectList(src.messages).slice(-SCRIPT_MESSAGE_LIMIT).map((row, index) => ({
      id: text(row.id) || `sm-${index + 1}`,
      at: text(row.at),
      role: row.role === 'user' ? 'user' : 'assistant',
      sectionId: text(row.sectionId).slice(0, 60),
      mode: text(row.mode).slice(0, 20),
      question: text(row.question).slice(0, 2000),
      text: typeof row.text === 'string' ? row.text.slice(0, 40000) : '',
      reasoning: typeof row.reasoning === 'string' ? row.reasoning.slice(0, 30000) : '',
      model: text(row.model).slice(0, 120),
      provider: text(row.provider).slice(0, 120),
      refs: objectList(row.refs).slice(0, 16).map((ref) => ({
        kind: text(ref.kind).slice(0, 20),
        code: text(ref.code).slice(0, 40),
        title: text(ref.title).slice(0, 200),
        sourceId: text(ref.sourceId).slice(0, 60),
      })),
      // 改写选中句时保存范围：刷新后仍能「替换选中」。
      target: isObject(row.target)
        ? {
            start: Math.max(0, Math.round(num(row.target.start))),
            end: Math.max(0, Math.round(num(row.target.end))),
            text: text(row.target.text).slice(0, 4000),
          }
        : null,
      web: objectList(row.web).slice(0, 6).map((ref) => ({
        id: text(ref.id).slice(0, 20),
        title: text(ref.title).slice(0, 200),
        url: text(ref.url).slice(0, 1200),
        snippet: text(ref.snippet).slice(0, 1200),
        query: text(ref.query).slice(0, 120),
      })),
      usage: isObject(row.usage)
        ? { inputTokens: num(row.usage.inputTokens), outputTokens: num(row.usage.outputTokens) }
        : null,
      elapsedMs: num(row.elapsedMs),
    })),
  }
}

function normalizeScript(value) {
  const script = isObject(value) ? value : {}
  const parts = Array.isArray(script.parts)
    ? script.parts.filter(isObject).map((part) => {
      const row = cloneJson(part) || {}
      row.paragraphs = Array.isArray(part.paragraphs)
        ? part.paragraphs.filter(isObject).map((paragraph) => {
          const cloned = cloneJson(paragraph) || {}
          cloned.text = str(paragraph.text)
          return cloned
        })
        : []
      return row
    })
    : []
  return {
    targetMinutes: num(script.targetMinutes),
    notes: str(script.notes),
    outline: normalizeScriptOutline(script.outline),
    drafts: normalizeScriptDrafts(script.drafts),
    assistant: normalizeScriptAssistant(script.assistant),
    parts,
  }
}

/* ---------------- 大纲阶段（0.7.0） ---------------- */

/** 大纲小节：只有写作骨架，不再挂 M/F 证据编号。 */
function normalizeOutlineSections(value) {
  return objectList(value).slice(0, 20).map((row, index) => ({
    id: text(row.id) || `sc-${index + 1}`,
    title: text(row.title).slice(0, 200) || '未命名小节',
    brief: text(row.brief).slice(0, 1200),
    keyPoints: stringList(row.keyPoints).map(item => item.trim().slice(0, 200)).filter(Boolean).slice(0, 8),
    targetChars: Math.max(0, Math.min(20000, Math.round(num(row.targetChars)))),
    kind: pick(row.kind, SCRIPT_SECTION_KINDS, 'question'),
    status: pick(row.status, SCRIPT_SECTION_STATUS, 'open'),
  }))
}

function normalizeOutlineRound(row) {
  const src = isObject(row) ? row : {}
  return {
    id: text(src.id),
    at: text(src.at),
    model: text(src.model),
    promptVersion: text(src.promptVersion),
    feedback: text(src.feedback).slice(0, 1200),
    mode: text(src.mode) === 'refine' ? 'refine' : 'fresh',
    thesis: text(src.thesis).slice(0, 1000),
    hook: text(src.hook).slice(0, 1000),
    sections: normalizeOutlineSections(src.sections),
    reply: text(src.reply).slice(0, 1500),
    change: text(src.change).slice(0, 600),
  }
}

/** 轻量参考资料：链接 / 摘抄 / 备注；text 存用户自己的摘录，不落盘、不抓全文。 */
function normalizeOutlineRefs(value) {
  return objectList(value).slice(0, 30).map((row, index) => ({
    id: text(row.id) || `ref-${index + 1}`,
    kind: pick(row.kind, OUTLINE_REF_KINDS, 'note'),
    title: text(row.title).slice(0, 200),
    url: text(row.url).slice(0, 1200),
    text: typeof row.text === 'string' ? row.text.slice(0, 8000) : '',
    at: text(row.at),
  }))
}

/** 研究阶段的 section kind → 文案叙事 kind（迁移旧研究大纲时用）。 */
const RESEARCH_TO_OUTLINE_KIND = {
  background: 'context',
  question: 'question',
  data: 'data',
  policy: 'context',
  company: 'context',
  industry: 'context',
  view: 'conclusion',
  risk: 'counter',
}

/**
 * 从旧数据里提炼出第一版大纲：
 * 1) 旧的文案口播大纲（最接近现在的「本期视频大纲」，小节 id 还能挂住已写的逐节稿）；
 * 2) 旧的研究大纲（问题清单，转换叙事类型与字数留空）；
 * 3) 更旧的选题 plan.questions。
 * 只在大纲为空时执行，幂等。
 */
function legacyOutlineFrom(legacy) {
  const scriptOutline = isObject(legacy.scriptOutline) ? legacy.scriptOutline : {}
  const scriptSections = normalizeScriptSections(scriptOutline.sections)
  if (scriptSections.length) {
    return {
      thesis: text(scriptOutline.thesis).slice(0, 1000),
      hook: text(scriptOutline.hook).slice(0, 1000),
      sections: scriptSections.map(row => ({
        id: row.id,
        title: row.title,
        brief: row.brief,
        keyPoints: row.keyPoints,
        targetChars: row.targetChars,
        kind: row.kind,
        status: row.status,
      })),
      reply: text(scriptOutline.reply).slice(0, 1500),
      change: text(scriptOutline.change).slice(0, 600) || '从旧口播大纲迁移',
      rounds: objectList(scriptOutline.rounds).slice(-8).map(normalizeOutlineRound),
    }
  }
  const researchOutline = isObject(legacy.researchOutline) ? legacy.researchOutline : {}
  const researchSections = normalizeResearchSections(researchOutline.sections)
  if (researchSections.length) {
    return {
      thesis: '',
      hook: '',
      sections: researchSections.map((row, index) => ({
        id: text(row.id) || `sc-${index + 1}`,
        title: row.title,
        brief: row.note,
        keyPoints: [],
        targetChars: 0,
        kind: RESEARCH_TO_OUTLINE_KIND[row.kind] || 'question',
        status: row.status === 'cut' ? 'cut' : row.status === 'done' ? 'done' : 'open',
      })),
      reply: text(researchOutline.reply).slice(0, 1500),
      change: '从旧研究大纲迁移',
      rounds: [],
    }
  }
  const topic = isObject(legacy.topic) ? legacy.topic : {}
  const plan = isObject(topic.plan) ? topic.plan : {}
  const questions = stringList(plan.questions).map(item => item.trim()).filter(Boolean).slice(0, 12)
  if (!questions.length) return null
  return {
    thesis: text(topic.conclusion).slice(0, 1000),
    hook: text(topic.hook).slice(0, 1000),
    sections: questions.map((title, index) => ({
      id: `sc-${index + 1}`,
      title: title.slice(0, 200),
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

/**
 * 大纲阶段归一化；大纲为空时从旧口播大纲 / 研究大纲 / 选题 plan 迁移一次。
 * @param {unknown} value
 * @param {{scriptOutline?: unknown, researchOutline?: unknown, topic?: unknown}} [legacy]
 */
export function normalizeOutline(value, legacy = {}) {
  const raw = isObject(value) ? value : {}
  const out = {
    at: text(raw.at),
    model: text(raw.model),
    promptVersion: text(raw.promptVersion),
    thesis: text(raw.thesis).slice(0, 1000),
    hook: text(raw.hook).slice(0, 1000),
    sections: normalizeOutlineSections(raw.sections),
    refs: normalizeOutlineRefs(raw.refs),
    reply: text(raw.reply).slice(0, 1500),
    change: text(raw.change).slice(0, 600),
    feedback: text(raw.feedback).slice(0, 1200),
    rounds: objectList(raw.rounds).slice(-8).map(normalizeOutlineRound),
  }
  if (!out.sections.length) {
    const migrated = legacyOutlineFrom(legacy)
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

/* ---------------- 配音 / 分镜阶段（0.6.0） ---------------- */

const round2 = value => Math.round((Number.isFinite(value) ? value : 0) * 100) / 100

/** 宽松数值：'46'、'1,200'、'2.83%' 都能读出数字；读不出返回 0。 */
function numberValue(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  const raw = String(value === undefined || value === null ? '' : value)
    .replace(/[,，\s%]/g, '')
    .replace(/[^0-9.\-]/g, '')
  const parsed = Number(raw)
  return Number.isFinite(parsed) ? parsed : 0
}

/** 旧分镜把「画面 / 动效 / 镜号」塞在一个 desc 里；迁移时拆开，拆不出就整段当画面。 */
function splitLegacyShotDesc(value) {
  const source = text(value)
  if (!source) return { visual: '', motion: '', code: '', sourceNote: '' }
  const field = name => {
    const match = new RegExp(`【${name}】([\\s\\S]*?)(?=【|$)`, 'u').exec(source)
    return match ? match[1].trim() : ''
  }
  const visual = field('画面')
  const motion = field('动效')
  const code = field('镜号')
  if (visual || motion || code) return { visual, motion, code, sourceNote: '' }
  return { visual: source, motion: '', code: '', sourceNote: '' }
}

/** 把旧的 assets/evidence 字符串拆成编号；拆不出的文字留给 sourceNote。 */
function splitLegacyCodes(value) {
  const rows = Array.isArray(value) ? value : String(value || '').split(/[\s、,，;；|｜]+/u)
  const codes = []
  const others = []
  for (const row of rows) {
    const token = String(row || '').trim().replace(/^\[|\]$/g, '').toUpperCase()
    if (!token) continue
    if (/^[A-Z]{1,2}\d{1,3}[A-Z]?$/.test(token)) {
      if (!codes.includes(token)) codes.push(token)
    } else if (token.length > 1) {
      others.push(token)
    }
  }
  return { codes: codes.slice(0, 16), others: others.join('；').slice(0, 800) }
}

function normalizeBoardNumbers(value) {
  return objectList(value).slice(0, BOARD_MAX_NUMBERS).map((row, index) => ({
    id: text(row.id) || `num-${index + 1}`,
    label: text(row.label).slice(0, 120),
    value: numberValue(row.value),
    unit: text(row.unit).slice(0, 60),
    period: text(row.period).slice(0, 120),
    display: text(row.display).slice(0, 160),
    evidence: text(row.evidence).replace(/^\[|\]$/g, '').toUpperCase().slice(0, 20),
  }))
}

function normalizeBoardChart(value) {
  if (!isObject(value)) return null
  const chart = value
  return {
    type: pick(chart.type, BOARD_CHART_TYPES, 'stat'),
    title: text(chart.title).slice(0, 240),
    unit: text(chart.unit).slice(0, 60),
    period: text(chart.period).slice(0, 120),
    source: text(chart.source).slice(0, 300),
    status: chart.status === 'need_data' ? 'need_data' : 'ready',
    data: objectList(chart.data).slice(0, BOARD_MAX_CHART_POINTS).map((row, index) => ({
      id: text(row.id) || `pt-${index + 1}`,
      label: text(row.label).slice(0, 160),
      value: numberValue(row.value),
      display: text(row.display).slice(0, 160),
      kind: ['increase', 'decrease', 'total'].includes(row.kind) ? row.kind : '',
      note: text(row.note).slice(0, 200),
    })),
    dataHint: text(chart.dataHint).slice(0, 600),
  }
}

/** 旧数据没有 kind 时按画面描述做一次保守猜测；猜不出按空镜，用户可改。 */
function guessBoardKind(row) {
  const source = `${text(row.desc)} ${text(row.visual)} ${text(row.narration)}`
  if (/公告|文件|原页|申报|财报|截图|法案|网页/u.test(source)) return 'document'
  if (/图表|柱状|折线|图卡|数字|占比|bps?|%|\d+\s*(?:亿|万|万亿)/iu.test(source)) return 'data'
  if (/白宫|国会|总统|特朗普|政府|美联储|街景|地图|美元|历史/u.test(source)) return 'icon'
  if (/时间线|流程|机制|传导|关系图|结构/u.test(source)) return 'diagram'
  return 'broll'
}

export function normalizeBoardShot(row, index) {
  const src = isObject(row) ? row : {}
  const legacy = splitLegacyShotDesc(src.desc)
  const kind = pick(src.kind, BOARD_SHOT_KINDS, guessBoardKind(src))
  const allowedRoutes = BOARD_KIND_ROUTES[kind] || [BOARD_ROUTES[0]]
  const route = allowedRoutes.includes(src.route) ? src.route : allowedRoutes[0]
  const assetSplit = splitLegacyCodes(Array.isArray(src.assetCodes) ? src.assetCodes : src.assets)
  const evidenceSplit = splitLegacyCodes(Array.isArray(src.evidence) ? src.evidence : src.evidence)
  const sourceNote = text(src.sourceNote) || [legacy.sourceNote, evidenceSplit.others].filter(Boolean).join('；')
  const narration = typeof src.narration === 'string'
    ? src.narration.slice(0, 2000)
    : text(src.narration).slice(0, 2000)
  const startChar = Math.max(0, Math.round(numberValue(src.startChar)))
  let endChar = Math.max(0, Math.round(numberValue(src.endChar)))
  if (endChar < startChar) endChar = 0
  const seconds = round2(numberValue(src.seconds) || Math.max(0, numberValue(src.timeOut) - numberValue(src.timeIn)))
  return {
    id: text(src.id) || `shot-${index + 1}`,
    no: Math.round(numberValue(src.no)) || index + 1,
    code: text(src.code) || legacy.code.slice(0, 40),
    sectionId: text(src.sectionId).slice(0, 60),
    visualGroup: text(src.visualGroup).slice(0, 40),
    timeIn: text(src.timeIn).slice(0, 20),
    timeOut: text(src.timeOut).slice(0, 20),
    seconds,
    timingSource: pick(src.timingSource, BOARD_TIMING_SOURCES, 'estimate'),
    narration,
    startChar,
    endChar,
    weight: Math.max(0, numberValue(src.weight)),
    kind,
    route,
    shotSize: pick(src.shotSize, BOARD_SHOT_SIZES, ''),
    camera: pick(src.camera, BOARD_CAMERAS, ''),
    visual: text(src.visual) || legacy.visual.slice(0, 2000),
    motion: text(src.motion) || legacy.motion.slice(0, 600),
    audio: text(src.audio).slice(0, 300),
    prompt: text(src.prompt).slice(0, 2000),
    negative: text(src.negative).slice(0, 500),
    assetHint: text(src.assetHint).slice(0, 600),
    onScreenText: text(src.onScreenText).slice(0, 4000),
    numbers: normalizeBoardNumbers(src.numbers),
    chart: normalizeBoardChart(src.chart),
    assetCodes: assetSplit.codes,
    evidence: evidenceSplit.codes,
    evidenceNature: pick(src.evidenceNature, BOARD_NATURES, ''),
    sourceNote: sourceNote.slice(0, 1200),
    status: pick(src.status, BOARD_SHOT_STATUS, '待制作'),
    note: text(src.note).slice(0, 800),
  }
}

function normalizeBoardSectionMeta(value) {
  const src = isObject(value) ? value : {}
  return {
    at: text(src.at),
    mode: src.mode === 'refine' ? 'refine' : 'fresh',
    model: text(src.model).slice(0, 120),
    promptVersion: text(src.promptVersion).slice(0, 40),
    plan: text(src.plan).slice(0, 800),
    reply: text(src.reply).slice(0, 1500),
    change: text(src.change).slice(0, 600),
    scriptUpdatedAt: text(src.scriptUpdatedAt),
    voiceUpdatedAt: text(src.voiceUpdatedAt),
    shotCount: Math.max(0, Math.round(numberValue(src.shotCount))),
    coverage: Math.max(0, Math.min(1, numberValue(src.coverage))),
    seconds: round2(numberValue(src.seconds)),
    timingSource: pick(src.timingSource, BOARD_TIMING_SOURCES, 'estimate'),
  }
}

function normalizeBoardMeta(value) {
  const meta = isObject(value) ? value : {}
  const bySection = {}
  const source = isObject(meta.bySection) ? meta.bySection : {}
  for (const [key, row] of Object.entries(source).slice(0, 20)) {
    const id = text(key).slice(0, 60)
    if (id) bySection[id] = normalizeBoardSectionMeta(row)
  }
  const audit = isObject(meta.audit) ? meta.audit : {}
  const summary = isObject(audit.summary) ? audit.summary : {}
  return {
    at: text(meta.at),
    model: text(meta.model).slice(0, 120),
    promptVersion: text(meta.promptVersion).slice(0, 40),
    lastFeedback: text(meta.lastFeedback).slice(0, 1200),
    bySection,
    audit: {
      at: text(audit.at),
      summary: {
        shots: Math.max(0, Math.round(numberValue(summary.shots))),
        seconds: round2(numberValue(summary.seconds)),
        coverage: Math.max(0, Math.min(1, numberValue(summary.coverage))),
        offscreen: Math.max(0, Math.round(numberValue(summary.offscreen))),
        unsourced: Math.max(0, Math.round(numberValue(summary.unsourced))),
        missingFindings: Math.max(0, Math.round(numberValue(summary.missingFindings))),
        unknownEvidence: Math.max(0, Math.round(numberValue(summary.unknownEvidence))),
        unknownAssets: Math.max(0, Math.round(numberValue(summary.unknownAssets))),
        missingVisual: Math.max(0, Math.round(numberValue(summary.missingVisual))),
        needData: Math.max(0, Math.round(numberValue(summary.needData))),
        warnings: Math.max(0, Math.round(numberValue(summary.warnings))),
      },
    },
  }
}

/** 分镜归一化：兼容 0.5.x 的数组形状，按小节截断并重新编号。 */
export function normalizeBoard(value) {
  const raw = Array.isArray(value) ? { shots: value } : isObject(value) ? value : {}
  const rows = []
  const perSection = new Map()
  for (const row of objectList(raw.shots)) {
    if (rows.length >= BOARD_MAX_SHOTS) break
    const sectionId = text(row.sectionId).slice(0, 60)
    const count = perSection.get(sectionId) || 0
    if (sectionId && count >= BOARD_MAX_SECTION_SHOTS) continue
    perSection.set(sectionId, count + 1)
    rows.push(normalizeBoardShot(row, rows.length))
  }
  rows.forEach((row, index) => {
    row.no = index + 1
  })
  const timing = isObject(raw.timing) ? raw.timing : {}
  const rate = numberValue(timing.rate)
  return {
    shots: rows,
    timing: {
      mode: pick(timing.mode, BOARD_TIMING_SOURCES, 'estimate'),
      rate: rate >= 120 && rate <= 400 ? Math.round(rate) : 245,
      granularity: pick(timing.granularity, BOARD_GRANULARITIES, 'normal'),
      totalSeconds: round2(numberValue(timing.totalSeconds)),
      voiceSeconds: round2(numberValue(timing.voiceSeconds)),
      at: text(timing.at),
    },
    meta: normalizeBoardMeta(raw.meta),
  }
}

/** 配音归一化：旧 segments（no/file/seconds/note）自动转成带时间点的形状。 */
export function normalizeVoice(value) {
  const voice = isObject(value) ? value : {}
  const segments = objectList(voice.segments).slice(0, 40).map((row, index) => {
    const duration = numberValue(row.durationSeconds) || numberValue(row.seconds)
    const hasStart = row.startSeconds !== undefined && row.startSeconds !== null && row.startSeconds !== ''
    const hasEnd = row.endSeconds !== undefined && row.endSeconds !== null && row.endSeconds !== ''
    const start = numberValue(row.startSeconds)
    let end = numberValue(row.endSeconds)
    // 旧数据只有 seconds、没有起点/终点：保留 0/0，由 voiceTimeline 按顺序累加。
    if (!hasEnd && hasStart && duration) end = start + duration
    if (end < start) end = start
    const finalDuration = round2(duration || Math.max(0, end - start))
    return {
      id: text(row.id) || `vo-${index + 1}`,
      no: Math.round(numberValue(row.no)) || index + 1,
      sectionId: text(row.sectionId).slice(0, 60),
      title: text(row.title).slice(0, 200),
      file: text(row.file).slice(0, 260),
      startSeconds: round2(start),
      endSeconds: round2(end),
      durationSeconds: finalDuration,
      seconds: finalDuration,
      note: text(row.note).slice(0, 600),
    }
  })
  const sum = round2(segments.reduce((total, row) => total + row.durationSeconds, 0))
  const mode = pick(voice.mode, VOICE_MODES, '')
  const audioDuration = round2(numberValue(voice.audioDuration))
  return {
    status: pick(voice.status, ['未录', '试听', '已录'], '未录'),
    totalSeconds: round2(numberValue(voice.totalSeconds)) || audioDuration || sum,
    scriptVersion: text(voice.scriptVersion).slice(0, 120),
    scriptFingerprint: text(voice.scriptFingerprint).slice(0, 64),
    mode: mode || (text(voice.audioName) ? 'single' : segments.length ? 'segments' : ''),
    audioName: text(voice.audioName).slice(0, 260),
    audioDuration,
    updatedAt: text(voice.updatedAt),
    segments,
  }
}

function normalizePublish(value) {
  const publish = isObject(value) ? value : {}
  const metrics = isObject(publish.metrics) ? publish.metrics : {}
  return {
    platform: str(publish.platform) || 'B站',
    at: str(publish.at),
    url: str(publish.url),
    cover: str(publish.cover),
    review: str(publish.review) || '无',
    metrics: {
      views: num(metrics.views),
      likes: num(metrics.likes),
      comments: num(metrics.comments),
      coins: num(metrics.coins),
      favorites: num(metrics.favorites),
      shares: num(metrics.shares),
    },
    note: str(publish.note),
  }
}

/**
 * 把历史数据或前后端不一致的项目补成当前形状。
 * 只保留已知字段，未知字段丢弃；数组里的条目保持原样（条目形状由客户端定义）。
 * @param {unknown} raw
 * @returns {object}
 */
export function normalizeProject(raw) {
  const src = isObject(raw) ? raw : {}
  const stages = isObject(src.stages) ? src.stages : {}
  const sponsor = isObject(src.sponsor) ? src.sponsor : {}
  // 旧阶段标记迁移：data/evidence/report 与研究阶段都算「大纲」；老项目不改已完成的其它阶段。
  const rawDone = normalizeDone(src.done)
  const done = {}
  for (const key of STAGES) {
    if (rawDone[key] === true) done[key] = true
  }
  if (rawDone.research === true || (rawDone.data && rawDone.evidence && rawDone.report)) done.outline = true
  const rawStage = str(src.stage)
  const stage = STAGES.includes(rawStage)
    ? rawStage
    : rawStage === 'research' || LEGACY_RESEARCH_STAGES.includes(rawStage)
      ? 'outline'
      : 'topic'
  return {
    id: str(src.id),
    episodeNo: num(src.episodeNo),
    title: str(src.title),
    folder: str(src.folder),
    date: str(src.date),
    stage,
    done,
    platforms: stringList(src.platforms),
    sponsor: { enabled: sponsor.enabled === true, brand: str(sponsor.brand), brief: str(sponsor.brief) },
    publishAt: str(src.publishAt),
    publishStatus: str(src.publishStatus) || 'draft',
    priority: str(src.priority) || 'normal',
    createdAt: str(src.createdAt),
    updatedAt: str(src.updatedAt),
    folderScan: isObject(src.folderScan) ? (cloneJson(src.folderScan) || {}) : null,
    stages: {
      topic: normalizeTopic(stages.topic),
      research: normalizeResearch(stages.research, {
        topic: stages.topic,
        data: stages.data,
        evidence: stages.evidence,
        report: stages.report,
      }),
      outline: normalizeOutline(stages.outline, {
        scriptOutline: isObject(stages.script) ? stages.script.outline : null,
        researchOutline: isObject(stages.research) ? stages.research.outline : null,
        topic: stages.topic,
      }),
      script: normalizeScript(stages.script),
      voice: normalizeVoice(stages.voice),
      board: normalizeBoard(stages.board),
      assets: objectList(stages.assets),
      clips: objectList(stages.clips),
      publish: normalizePublish(stages.publish),
    },
  }
}

/**
 * 宽松归一化整份状态：不抛异常，缺什么补什么，未知字段丢弃。
 * @param {unknown} raw
 * @returns {object}
 */
export function normalizeState(raw) {
  const src = isObject(raw) ? raw : {}
  const meta = isObject(src.meta) ? src.meta : {}
  const ui = isObject(src.ui) ? src.ui : {}
  const now = new Date().toISOString()
  return {
    version: 1,
    createdAt: str(src.createdAt) || now,
    updatedAt: str(src.updatedAt) || now,
    meta: {
      roots: normalizeRoots(meta.roots),
      platforms: normalizePlatforms(meta.platforms),
      ai: {
        provider: isObject(meta.ai) ? str(meta.ai.provider) : '',
        model: isObject(meta.ai) ? str(meta.ai.model) : '',
      },
      research: {
        depth: isObject(meta.research) && RESEARCH_DEPTHS.includes(meta.research.depth) ? meta.research.depth : 'normal',
      },
    },
    ui: {
      view: typeof ui.view === 'string' && ui.view ? ui.view : 'projects',
      projectId: typeof ui.projectId === 'string' ? ui.projectId : null,
    },
    projects: Array.isArray(src.projects)
      ? src.projects.filter(isObject).map(row => normalizeProject(row))
      : [],
  }
}

/**
 * 文案字数：新文案按 stages.script.drafts[].text，旧文案按 parts[].paragraphs[].text；
 * 引用标记 [Mxx]/[Fxx]/[Rxx]/[Wx] 不算口播内容；去掉空白后按 JS String.length 计数。
 * @param {object} project
 * @returns {number}
 */
export function wordCount(project) {
  const script = project?.stages?.script
  if (!script) return 0
  const count = value => String(value || '').replace(/\[[MFWR]\d{1,3}\]/gi, '').replace(/\s+/g, '').length
  let total = 0
  for (const draft of Array.isArray(script.drafts) ? script.drafts : []) {
    if (typeof draft?.text === 'string') total += count(draft.text)
  }
  const parts = script.parts
  if (!Array.isArray(parts)) return total
  for (const part of parts) {
    if (!Array.isArray(part?.paragraphs)) continue
    for (const paragraph of part.paragraphs) {
      if (typeof paragraph?.text !== 'string') continue
      total += count(paragraph.text)
    }
  }
  return total
}

const FOLDER_NAME = /^(\d{4})(\d{2})(\d{2})(?:[\s\-_.·—–]+)?(.*)$/u

function folderDate(year, month, day) {
  const y = Number(year)
  const m = Number(month)
  const d = Number(day)
  if (m < 1 || m > 12 || d < 1 || d > 31) return null
  const value = new Date(Date.UTC(y, m - 1, d))
  if (value.getUTCFullYear() !== y || value.getUTCMonth() !== m - 1 || value.getUTCDate() !== d) return null
  return `${year}-${month}-${day}`
}

/**
 * 解析期目录名开头的 YYYYMMDD 日期。
 * 例：'20261114 标题' -> { date: '2026-11-14', title: '标题' }
 * 没有合法日期前缀时 date 为 null，title 为原名的 trim 结果。
 * @param {unknown} name
 * @returns {{ date: string | null, title: string }}
 */
export function parseFolderName(name) {
  const source = typeof name === 'string' ? name.trim() : ''
  const match = FOLDER_NAME.exec(source)
  if (match) {
    const date = folderDate(match[1], match[2], match[3])
    if (date) return { date, title: match[4].trim() }
  }
  return { date: null, title: source }
}

const WIN_DRIVE = /^[a-z]:\\/
const WIN_UNC = /^\\\\[^\\]+\\[^\\]+/

function toWindowsPath(value) {
  if (typeof value !== 'string') return ''
  const text = value.trim()
  if (!text) return ''
  return text.replace(/\//g, '\\')
}

const hasParentSegment = value => /(^|\\)\.\.(\\|$)/.test(value)

/** 统一大小写、重复分隔符与尾部斜杠，返回小写比较用的路径。 */
function canonicalWindowsPath(value) {
  const isUnc = value.startsWith('\\\\')
  let path = value.replace(/\\{2,}/g, '\\')
  if (isUnc) path = `\\${path}`
  // 盘符根（D:\）和 UNC 根保留结尾分隔符，其余去掉
  if (!/^[a-z]:\\$/.test(path) && !isUnc) path = path.replace(/\\+$/, '')
  return path.toLowerCase()
}

/**
 * 判断 target 是否位于 root 目录之下（Windows 语义）。
 * 大小写不敏感、兼容正反斜杠、要求目录边界，拒绝 .. 路径穿越与空 root。
 * @param {unknown} target
 * @param {unknown} root
 * @returns {boolean}
 */
export function isUnderRoot(target, root) {
  const targetPath = toWindowsPath(target)
  const rootPath = toWindowsPath(root)
  if (!targetPath || !rootPath) return false
  if (hasParentSegment(targetPath) || hasParentSegment(rootPath)) return false
  const full = canonicalWindowsPath(targetPath)
  const base = canonicalWindowsPath(rootPath)
  if (!WIN_DRIVE.test(base) && !WIN_UNC.test(base)) return false
  if (!WIN_DRIVE.test(full) && !WIN_UNC.test(full)) return false
  if (full === base) return true
  const boundary = base.endsWith('\\') ? base : `${base}\\`
  return full.startsWith(boundary)
}
