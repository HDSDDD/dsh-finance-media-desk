// 文案阶段（0.5.0「共写」）的 Host 实现：
// 1) 相关资料：按当前小节在大纲的「轻量参考资料」里做确定性检索（中文 bigram + 编号加权），不调用模型；
// 2) AI 小助手：把当前稿、大纲、参考资料拼成提示词，流式返回思维链与正文。
// 0.7.0 起研究阶段下线：文案的结构只来自 stages.outline，不再读研究资料库。
//
// 设计原则：创作者写，AI 在旁边查与评；检索与提示词都要能解释「为什么这条相关」，
// 默认不带全文，避免把整份资料塞进上下文。
import { randomUUID } from 'node:crypto'
import { callModelStream, callModelStructured, searchWebSources } from './ai.js'
import { composeScriptAssistPrompt, composeScriptOutlinePrompt, loadPromptTemplates } from './prompts.js'
import { SCRIPT_OUTLINE_CONTRACT } from './contracts.js'
import { readProject } from './research.js'
import { SCRIPT_SECTION_KINDS, SCRIPT_SECTION_STATUS } from './schema.js'

const MAX_SCRIPT_SECTIONS = 9
const MAX_SECTION_CHARS = 40000
const OUTLINE_TIMEOUT = 180000
const ASSIST_TIMEOUT = 240000
// 思考也计入 max_tokens：给足预算，避免 DeepSeek 这类模型把 6000 全花在思维链上、正文为空。
// 流式调用不方便像 callModelWithBudgetRetry 那样静默重试（用户已经看到思维链），所以一开始就给大。
const ASSIST_MAX_TOKENS = 24000
const OUTLINE_MAX_TOKENS = 16000
const MAX_REFS = 12

const fail = (status, message, extra) => Object.assign(new Error(message), { status }, extra || {})
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)
const text = (value) => (typeof value === 'string' ? value.trim() : '')

function pick(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback
}

function codePad(index) {
  return String(index + 1).padStart(2, '0')
}

/** 当前稿/问题里明确点到的 Mxx / Fxx：这类材料即使没进 top refs 也要读。 */
function referencedCodes(value) {
  const out = new Set()
  for (const match of String(value || '').matchAll(/\b([MF]\d{1,3})\b/gi)) out.add(match[1].toUpperCase())
  return out
}

/** 去掉空白与标点，用于新旧大纲按标题对齐小节 id（改稿不丢已经写的稿）。 */
function normalizeSectionTitle(value) {
  return text(value).replace(/[\s，。！？；：、,.!?;:（）()【】[\]「」“”"'·\-—_/\\]+/g, '')
}

/** 把模型给的证据字段（可能数组、也可能是「M01、F03」字符串）压成 Mxx/Fxx 清单。 */
export function normalizeScriptEvidence(value) {
  const rows = Array.isArray(value)
    ? value
    : typeof value === 'string' && value.trim()
      ? [value]
      : []
  const out = []
  for (const row of rows) {
    for (const token of String(row || '').split(/[、,，;；\s]+/)) {
      const code = token.trim().replace(/^\[|\]$/g, '').toUpperCase()
      if (/^[MF]\d{1,3}$/.test(code) && !out.includes(code)) out.push(code)
    }
  }
  return out.slice(0, 12)
}

/**
 * 把模型输出规整成口播大纲；同标题沿用上一稿的小节 id，已经写的稿不会因为改稿而挂空。
 * @returns {{thesis: string, hook: string, sections: object[], reply: string, change: string}|null}
 */
export function normalizeScriptOutlineResult(raw, previousSections = []) {
  if (Array.isArray(raw)) raw = { sections: raw }
  if (!isObject(raw)) return null
  const previous = Array.isArray(previousSections) ? previousSections : []
  const usedIds = new Set()
  const sections = []
  for (const row of Array.isArray(raw.sections) ? raw.sections : []) {
    if (!isObject(row)) continue
    const title = text(row.title).slice(0, 200)
    if (!title) continue
    const titleKey = normalizeSectionTitle(title)
    const matched = previous.find((section) => {
      if (!section || usedIds.has(section.id)) return false
      const oldKey = normalizeSectionTitle(section.title)
      if (!oldKey || !titleKey) return false
      return oldKey === titleKey || oldKey.includes(titleKey) || titleKey.includes(oldKey)
    })
    if (matched && matched.id) usedIds.add(matched.id)
    sections.push({
      id: matched && matched.id ? String(matched.id) : `sc-${randomUUID().replace(/-/g, '').slice(0, 8)}`,
      title,
      brief: text(row.brief).slice(0, 1200),
      keyPoints: (Array.isArray(row.keyPoints)
        ? row.keyPoints
        : typeof row.keyPoints === 'string'
          ? row.keyPoints.split(/[；;、]/)
          : []
      ).map((item) => text(item).slice(0, 200)).filter(Boolean).slice(0, 8),
      evidence: normalizeScriptEvidence(row.evidence),
      targetChars: Math.max(0, Math.min(8000, Math.round(Number(row.targetChars) || 0))),
      kind: pick(row.kind, SCRIPT_SECTION_KINDS, 'question'),
      status: matched && SCRIPT_SECTION_STATUS.includes(matched.status) ? matched.status : 'open',
    })
    if (sections.length >= MAX_SCRIPT_SECTIONS) break
  }
  if (!sections.length) return null
  return {
    thesis: text(raw.thesis).slice(0, 1000),
    hook: text(raw.hook).slice(0, 1000),
    sections,
    reply: text(raw.reply).slice(0, 1500),
    change: text(raw.change).slice(0, 600) || '首版',
  }
}

/** 读取本项目当前的逐节稿。 */
export function scriptDraftText(project, outlineId) {
  const drafts = project && project.stages && project.stages.script ? project.stages.script.drafts : []
  const row = (Array.isArray(drafts) ? drafts : []).find((draft) => draft.outlineId === outlineId)
  return row ? String(row.text || '') : ''
}

/**
 * 本轮联网查证的检索词：问题像检索意图就先用问题，再用「本期标题 + 小节」兜底。
 * 纯改写不联网；其它模式由 request.webSearch 控制。
 */
export function buildScriptSearchQueries({ project, section, draft, question, selectionText }) {
  const queries = []
  const asked = text(question).replace(/[？?！!。]+$/g, '').trim()
  if (
    asked.length >= 4
    && asked.length <= 80
    && !/^(这段|这句|这里|这个|那个|它|他|她|这句|这行|这句)/.test(asked)
  ) {
    queries.push(asked)
  }
  const selected = text(selectionText).replace(/[？?！!。]+$/g, '').trim()
  if (!queries.length && selected.length >= 4 && selected.length <= 100) queries.push(selected)
  const title = text(project && project.title)
  const rawSectionTitle = text(section && section.title).replace(/^\d+[.、]\s*/, '')
  const parts = rawSectionTitle.split(/[：:]/)
  const sectionTitle = (parts.length > 1 ? parts.slice(1).join(' ') : parts[0]).trim()
  const keyPoints = section && Array.isArray(section.keyPoints) ? section.keyPoints.slice(0, 2).join(' ') : ''
  // 优先用这一节的要点做锚点：比「开场」这类标题更能搜到相关外部资料。
  const anchor = keyPoints || sectionTitle
  if (title && anchor) queries.push(`${title} ${anchor}`.slice(0, 100))
  else if (title) queries.push(title.slice(0, 100))
  if (queries.length < 2 && title && sectionTitle && sectionTitle !== anchor) {
    queries.push(`${title} ${sectionTitle}`.slice(0, 100))
  }
  if (queries.length < 2 && draft) queries.push(String(draft).replace(/\s+/g, ' ').slice(0, 60))
  return [...new Set(queries.filter(Boolean))].slice(0, 2)
}

/* ---------------- 研究底稿拆分与检索 ---------------- */

/** 把研究稿 Markdown 按 `##` / `###` 拆成小节，供「相关段落」检索。 */
export function splitResearchDraft(markdown) {
  const source = String(markdown || '').trim()
  if (!source) return []
  const rows = []
  let current = { title: '', lines: [] }
  const push = () => {
    const body = current.lines.join('\n').trim()
    if (body) rows.push({ title: current.title || '研究稿', text: body })
    current = { title: '', lines: [] }
  }
  for (const line of source.split(/\r?\n/)) {
    const trimmed = line.trim()
    const heading = /^#{2,3}\s+(.+)$/.exec(trimmed)
    if (heading) {
      push()
      current.title = heading[1].trim()
      continue
    }
    const first = /^#\s+(.+)$/.exec(trimmed)
    if (first && !current.lines.length && !current.title) {
      current.title = first[1].trim()
      continue
    }
    current.lines.push(line)
  }
  push()
  return rows.filter((row) => row.text.length >= 60).slice(0, 24)
}

const STOP_GRAMS = new Set([
  '我们', '你们', '他们', '这个', '那个', '就是', '所以', '但是', '因为', '如果', '已经', '还是', '可以', '没有',
  '什么', '怎么', '一个', '其实', '不是', '以及', '对于', '关于', '现在', '今天', '大家', '然后', '而且', '或者',
  '之后', '之前', '时候', '问题', '这样', '那样', '这里', '那里', '自己', '需要', '应该', '可能', '很多', '这种',
  '那种', '的话', '来说', '而言', '指出', '表示', '认为', '目前', '其中', '同时', '此外', '进行', '通过', '由于',
])

const EN_STOP = new Set(['the', 'and', 'for', 'with', 'from', 'that', 'this', 'are', 'was', 'were', 'has', 'have', 'its', 'not', 'but', 'you', 'our', 'their', 'they', 'will', 'can', 'into', 'than', 'then', 'also'])

/** 中文按 bigram、英文/数字按词切；用于确定性相关度。 */
export function scriptGrams(value) {
  const out = new Set()
  const source = String(value || '').toLowerCase()
  for (const match of source.matchAll(/[\p{Script=Han}]+|[a-z0-9]{2,}/gu)) {
    const token = match[0]
    if (/^[a-z0-9]/.test(token)) {
      if (token.length >= 2 && !EN_STOP.has(token)) out.add(token)
      continue
    }
    for (let index = 0; index + 2 <= token.length; index += 1) {
      const gram = token.slice(index, index + 2)
      if (!STOP_GRAMS.has(gram)) out.add(gram)
    }
  }
  return out
}

function relevance(queryGrams, candidateGrams) {
  if (!queryGrams.size || !candidateGrams.size) return 0
  let hit = 0
  for (const gram of queryGrams) if (candidateGrams.has(gram)) hit += 1
  return hit / Math.sqrt(candidateGrams.size + 8)
}

/** 项目里所有可检索的研究条目（结论 / 资料 / 研究稿段落）。 */
export function buildScriptCandidates(project) {
  const research = (project && project.stages && project.stages.research) || {}
  const findings = Array.isArray(research.findings) ? research.findings : []
  const materials = Array.isArray(research.materials) ? research.materials : []
  const draftSections = splitResearchDraft(research.draft && research.draft.markdown)
  const rows = []
  findings.forEach((finding, index) => {
    const code = `F${codePad(index)}`
    const metrics = [finding.metric, [finding.value, finding.unit].filter(Boolean).join(''), finding.period].filter(Boolean).join('｜')
    rows.push({
      kind: 'finding',
      code,
      title: text(finding.statement).slice(0, 120) || code,
      snippet: text(finding.quote) || text(finding.statement),
      text: [
        `${code}｜${text(finding.statement)}${metrics ? `（${metrics}）` : ''}`,
        `来源：${text(finding.sourceCode) || '未标注'}｜置信度：${text(finding.confidence) || 'medium'}｜状态：${text(finding.status) || '待核'}`,
        text(finding.quote) ? `原文：${text(finding.quote)}` : '',
        text(finding.note) ? `备注：${text(finding.note)}` : '',
      ].filter(Boolean).join('\n'),
      sourceId: text(finding.id),
      sourceCode: text(finding.sourceCode),
      status: text(finding.status),
      confidence: text(finding.confidence),
      verified: finding.quoteVerified !== false,
    })
  })
  materials.forEach((material) => {
    const summary = text(material.summary)
    const keyPoints = Array.isArray(material.keyPoints) ? material.keyPoints.filter(Boolean) : []
    const snippet = summary
      || keyPoints.join('；')
      || text(material.excerpt)
      || text(material.url)
      || text(material.note)
      || `${Number(material.chars) || 0} 字`
    rows.push({
      kind: 'material',
      code: text(material.code),
      title: text(material.title).slice(0, 160) || text(material.code),
      snippet,
      text: [
        `${text(material.code)}｜${text(material.title)}`,
        summary ? `摘要：${summary}` : '',
        keyPoints.length ? `要点：${keyPoints.slice(0, 4).join('；')}` : '',
        text(material.excerpt) ? `摘录：${text(material.excerpt).slice(0, 600)}` : '',
        text(material.note) ? `备注：${text(material.note)}` : '',
      ].filter(Boolean).join('\n'),
      sourceId: text(material.id),
      url: text(material.url),
      summary,
      keyPoints,
      digest: material.digest,
    })
  })
  draftSections.forEach((section, index) => {
    rows.push({
      kind: 'draft',
      code: `R${codePad(index)}`,
      title: text(section.title).slice(0, 120) || `研究稿第 ${index + 1} 段`,
      snippet: section.text.replace(/\s+/g, ' ').slice(0, 400),
      text: section.text.slice(0, 2400),
      sourceId: `draft-${index}`,
    })
  })
  return rows
}

/**
 * 按当前小节检索相关资料。
 * @returns {object[]} 带 kind/code/title/snippet/score 的引用卡；不返回正文全文。
 */
export function selectScriptRefs({ project, section, draft, question, limit = MAX_REFS, searchOnly = false }) {
  const rows = buildScriptCandidates(project)
  const sectionRow = section || {}
  const queryText = searchOnly
    ? String(question || '')
    : [
        sectionRow.title,
        sectionRow.brief,
        Array.isArray(sectionRow.keyPoints) ? sectionRow.keyPoints.join(' ') : '',
        draft,
        question,
      ].filter(Boolean).join('\n')
  const query = scriptGrams(queryText)
  const codes = searchOnly
    ? new Set()
    : new Set((Array.isArray(sectionRow.evidence) ? sectionRow.evidence : []).map((code) => String(code).toUpperCase()))
  const mentioned = new Set()
  for (const match of String(`${searchOnly ? '' : draft || ''}\n${question || ''}`).matchAll(/\b([MF]\d{1,3})\b/gi)) {
    mentioned.add(match[1].toUpperCase())
  }
  const kindBonus = { finding: 0.35, material: 0.2, draft: 0.05 }

  const scored = rows.map((row) => {
    const own = scriptGrams(`${row.title}\n${row.text}`)
    const base = relevance(query, own)
    const rowCodes = [String(row.code || '').toUpperCase(), String(row.sourceCode || '').toUpperCase()]
    const codeHit = rowCodes.some((code) => code && codes.has(code))
    let score = base
    // 只有真的沾到当前稿的词、或命中这一节应挂的证据，才加类型权重与摘要加权；否则宁可不显示。
    if (base > 0 || codeHit) {
      score += kindBonus[row.kind] || 0
      if (row.kind === 'material' && row.summary) score += 0.12
    }
    if (codeHit) score += 4
    if (rowCodes.some((code) => code && mentioned.has(code))) score += 2.5
    if (row.kind === 'finding' && row.verified === false) score -= 0.15
    return { ...row, score }
  })

  const sorted = scored.sort((a, b) => b.score - a.score)
  const picked = []
  const seen = new Set()
  const count = { finding: 0, material: 0, draft: 0 }
  for (const row of sorted) {
    if (picked.length >= limit) break
    if (row.score <= 0.02) continue
    const cap = row.kind === 'finding' ? 5 : row.kind === 'material' ? 6 : 3
    if (count[row.kind] >= cap) continue
    const key = `${row.kind}:${row.code || row.sourceId || row.title}`
    if (seen.has(key)) continue
    seen.add(key)
    count[row.kind] += 1
    picked.push(row)
  }

  // 创作者还没写、也没有命中任何关键词时，给「这一节应挂的证据」和最近的结论，避免右边全空。
  // 全库搜索不兜底：搜不到就该显示「没有结果」，而不是塞不相关的最新结论。
  if (!searchOnly && picked.length === 0) {
    const fallback = rows
      .filter((row) => codes.has(String(row.code || '').toUpperCase()) || codes.has(String(row.sourceCode || '').toUpperCase()))
      .slice(0, 6)
    const extra = fallback.length
      ? fallback
      : [
          ...rows.filter((row) => row.kind === 'finding').slice(0, 4),
          ...rows.filter((row) => row.kind === 'material' && row.summary).slice(0, 3),
        ]
    for (const row of extra) {
      const key = `${row.kind}:${row.code || row.sourceId || row.title}`
      if (seen.has(key) || picked.length >= limit) continue
      seen.add(key)
      picked.push({ ...row, score: row.score || 0.01 })
    }
  }

  return picked.map((row) => ({
    id: `${row.kind}:${row.sourceId || row.code || row.title}`,
    kind: row.kind,
    code: row.code || '',
    title: row.title,
    snippet: String(row.snippet || '').replace(/\s+/g, ' ').slice(0, 600),
    detail: String(row.text || '').slice(0, 2400),
    score: Math.round(row.score * 1000) / 1000,
    sourceId: row.sourceId || '',
    sourceCode: row.sourceCode || '',
    url: row.url || '',
    status: row.status || '',
    confidence: row.confidence || '',
    verified: row.verified !== false,
  }))
}

/** 按 refs 取回结论 / 资料 / 研究稿段落，供提示词使用。 */
/* ---------------- 大纲参考资料检索（0.7.0） ---------------- */

/** 本期参考资料按 R01、R02… 编号（只用于展示与提示词，不写回数据）。 */
export function outlineRefCode(index) {
  return `R${String(index + 1).padStart(2, '0')}`
}

/** 项目里所有可检索的轻量参考资料（大纲阶段手填的链接 / 摘抄 / 备注）。 */
export function buildOutlineRefCandidates(project) {
  const outline = (project && project.stages && project.stages.outline) || {}
  const refs = Array.isArray(outline.refs) ? outline.refs : []
  return refs.map((ref, index) => {
    const row = ref && typeof ref === 'object' ? ref : {}
    const body = text(row.text)
    const title = text(row.title) || text(row.url) || `参考资料 ${index + 1}`
    return {
      kind: 'ref',
      code: outlineRefCode(index),
      title: title.slice(0, 160),
      snippet: (body ? body.replace(/\s+/g, ' ').slice(0, 600) : text(row.url)) || '',
      detail: (body || text(row.url)).slice(0, 2400),
      refKind: text(row.kind) || 'note',
      url: text(row.url),
      sourceId: text(row.id),
      index,
    }
  })
}

/**
 * 按当前小节检索参考资料。
 * @returns {object[]} 带 kind/code/title/snippet/score 的引用卡；不返回正文全文。
 */
export function selectOutlineRefs({ project, section, draft, question, limit = MAX_REFS, searchOnly = false }) {
  const rows = buildOutlineRefCandidates(project)
  if (!rows.length) return []
  const sectionRow = section || {}
  const queryText = searchOnly
    ? String(question || '')
    : [
        sectionRow.title,
        sectionRow.brief,
        Array.isArray(sectionRow.keyPoints) ? sectionRow.keyPoints.join(' ') : '',
        draft,
        question,
      ].filter(Boolean).join('\n')
  const query = scriptGrams(queryText)
  const codes = searchOnly
    ? new Set()
    : new Set((Array.isArray(sectionRow.refs) ? sectionRow.refs : []).map((code) => String(code).toUpperCase()))
  const scored = rows.map((row) => {
    const own = scriptGrams(`${row.title}\n${row.detail}\n${row.url}`)
    const base = relevance(query, own)
    let score = base
    // 只有真的沾到当前稿的词、或这一节明确挂了这条参考，才显示；否则宁可不展示。
    if (base > 0) score += 0.25
    if (codes.has(row.code)) score += 4
    return { ...row, score: Math.round(score * 1000) / 1000 }
  })
  const sorted = scored.sort((a, b) => b.score - a.score)
  const picked = sorted.filter((row) => row.score > 0.02).slice(0, limit)
  // 创作者还没写、也没有命中关键词时：先给本节挂的参考，再给最近几条，避免右边全空。
  // 全库搜索不兜底：搜不到就该显示「没有结果」。
  if (!searchOnly && !picked.length) {
    for (const row of sorted) {
      if (picked.length >= limit) break
      if (codes.has(row.code)) picked.push({ ...row, score: row.score || 0.01 })
    }
    if (!picked.length) {
      for (const row of rows.slice(0, Math.min(3, limit))) picked.push({ ...row, score: 0.01 })
    }
  }
  return picked.map((row) => ({
    id: `ref:${row.sourceId || row.code}`,
    kind: 'ref',
    code: row.code,
    title: row.title,
    snippet: row.snippet,
    detail: row.detail,
    score: row.score,
    sourceId: row.sourceId || '',
    url: row.url || '',
    refKind: row.refKind || 'note',
  }))
}

/** 给提示词用的大纲：补上每节已写字数，让模型知道写到哪了。 */
function outlineWithProgress(project, outline) {
  const row = outline || {}
  const sections = Array.isArray(row.sections) ? row.sections : []
  const drafts = Array.isArray(project && project.stages && project.stages.script && project.stages.script.drafts)
    ? project.stages.script.drafts
    : []
  return {
    ...row,
    sections: sections.map((section) => {
      const draft = drafts.find((item) => item && item.outlineId === section.id)
      return {
        ...section,
        writtenChars: draft ? String(draft.text || '').replace(/\s+/g, '').length : 0,
      }
    }),
  }
}


/** 相关资料接口：不调模型，供右侧资料面板随当前小节刷新（只检索大纲里的轻量参考资料）。 */
export async function scriptContext(ctx, store, request) {
  const { project } = await readProject(store, request.projectId)
  const outline = isObject(request.outline) && Array.isArray(request.outline.sections)
    ? request.outline
    : (project.stages.outline || {})
  const sections = Array.isArray(outline.sections) ? outline.sections : []
  const sectionIndex = Math.max(0, sections.findIndex((row) => row.id === text(request.sectionId)))
  const section = sections[sectionIndex] || sections[0] || null
  const draft = typeof request.draftText === 'string'
    ? request.draftText.slice(0, MAX_SECTION_CHARS)
    : section
      ? scriptDraftText(project, section.id)
      : ''
  const searchOnly = request.searchOnly === true && Boolean(text(request.question))
  const refs = selectOutlineRefs({
    project,
    section,
    draft,
    question: text(request.question),
    searchOnly,
  })
  return {
    ok: true,
    sectionId: section ? section.id : '',
    query: text(request.question),
    searchOnly,
    refs,
    stats: {
      refs: buildOutlineRefCandidates(project).length,
      outlineSections: sections.length,
    },
    at: new Date().toISOString(),
  }
}

/** 生成 / 按反馈修订口播大纲。 */
export async function scriptOutline(ctx, store, request) {
  const { project } = await readProject(store, request.projectId)
  const script = project.stages.script
  const research = project.stages.research || {}
  const topic = isObject(request.topic) ? request.topic : project.stages.topic
  const previousSections = Array.isArray(request.sections) ? request.sections : script.outline.sections
  const feedback = text(request.feedback)

  const hasTopic = Boolean(topic && ['event', 'question', 'angle', 'hook', 'conclusion'].some((key) => text(topic[key]))) || Boolean(text(project.title))
  const hasResearch = (Array.isArray(research.findings) && research.findings.length > 0)
    || (Array.isArray(research.materials) && research.materials.length > 0)
    || text(research.draft && research.draft.markdown)
  if (!hasTopic && !hasResearch) {
    throw fail(400, '先把选题写出来，或完成研究阶段，再生成口播大纲')
  }
  if (feedback && !previousSections.length) {
    throw fail(400, '还没有大纲可以按反馈修改；先生成一版或手写小节')
  }

  const researchDraftSections = splitResearchDraft(research.draft && research.draft.markdown)
  const previousForPrompt = previousSections.map((section) => ({
    ...section,
    draftPreview: scriptDraftText(project, section.id).replace(/\s+/g, ' ').slice(0, 160),
  }))
  const templates = await loadPromptTemplates('script-outline')
  const prompt = composeScriptOutlinePrompt(templates, {
    topic: { ...(topic || {}), title: project.title || '' },
    targetMinutes: Number(request.targetMinutes) || Number(script.targetMinutes) || 0,
    goal: research.goal,
    researchSections: Array.isArray(research.outline && research.outline.sections) ? research.outline.sections : [],
    findings: Array.isArray(research.findings) ? research.findings : [],
    researchDraftSections,
    materials: Array.isArray(research.materials) ? research.materials : [],
    previous: previousForPrompt.length ? { ...script.outline, sections: previousForPrompt } : null,
    feedback,
  })
  const startedAt = new Date().toISOString()
  const { data: parsed, used } = await callModelStructured(ctx, {
    system: prompt.system,
    user: prompt.user,
    maxTokens: OUTLINE_MAX_TOKENS,
    temperature: 0.5,
    timeoutMs: OUTLINE_TIMEOUT,
    selection: request.selection,
    tool: SCRIPT_OUTLINE_CONTRACT,
    textOnly: true,
    label: '口播大纲',
  })
  const outline = normalizeScriptOutlineResult(parsed, previousSections)
  if (!outline) throw fail(502, '模型没有产出有效的口播大纲')
  // 证据编号只保留资料库里真实存在的 Mxx / Fxx，避免把模型编的编号显示成「应挂证据」。
  const materialCodes = new Set((Array.isArray(research.materials) ? research.materials : []).map((row) => String(row.code || '').toUpperCase()))
  const findingCodes = new Set((Array.isArray(research.findings) ? research.findings : []).map((row, index) => `F${codePad(index)}`))
  let droppedEvidence = 0
  for (const section of outline.sections) {
    const kept = section.evidence.filter((code) => materialCodes.has(code) || findingCodes.has(code))
    droppedEvidence += section.evidence.length - kept.length
    section.evidence = kept
  }
  return {
    outline: {
      ...outline,
      at: startedAt,
      model: used ? used.model : '',
      promptVersion: prompt.version,
      feedback,
      mode: feedback ? 'refine' : 'fresh',
    },
    droppedEvidence,
    model: used ? used.model : '',
    provider: used ? used.provider : '',
    selectionFallback: Boolean(used && used.selectionFallback),
    promptVersion: prompt.version,
    mode: feedback ? 'refine' : 'fresh',
    at: startedAt,
  }
}

/**
 * 共写助手：流式返回（reasoning / text / usage / meta 事件）。
 * @param {object} options - { signal, onEvent }
 */
export async function scriptAssist(ctx, store, request, options = {}) {
  const { project } = await readProject(store, request.projectId)
  const script = project.stages.script
  const outline = isObject(request.outline) && Array.isArray(request.outline.sections)
    ? request.outline
    : (project.stages.outline || {})
  const sections = Array.isArray(outline.sections) ? outline.sections : []
  if (!sections.length) throw fail(400, '先在大纲阶段梳理出小节，再让 AI 小助手点评')

  const sectionId = text(request.sectionId)
  let sectionIndex = sections.findIndex((row) => row.id === sectionId)
  if (sectionIndex < 0) sectionIndex = 0
  const section = sections[sectionIndex]
  const draft = typeof request.draftText === 'string'
    ? request.draftText.slice(0, MAX_SECTION_CHARS)
    : scriptDraftText(project, section.id)
  const mode = ['review', 'evidence', 'ask', 'rewrite', 'organize'].includes(request.mode) ? request.mode : 'review'
  const question = text(request.question).slice(0, 2000)
  const selectionText = text(request.selectionText).slice(0, 4000)
  if (mode === 'ask' && !question) throw fail(400, '先把想问的问题写出来')
  if (mode === 'rewrite' && !selectionText) throw fail(400, '先选中要改写的句子')
  const auto = request.auto === true

  const assistant = script.assistant || {}
  const stored = assistant.selection || {}
  const requested = isObject(request.selection) ? request.selection : null
  const selection = requested && requested.provider && requested.model
    ? { provider: requested.provider, model: requested.model }
    : stored.provider && stored.model
      ? { provider: stored.provider, model: stored.model }
      : undefined
  const effort = text(request.effort) || (selection && stored.provider === selection.provider && stored.model === selection.model ? stored.effort : '') || ''

  // 联网补充：默认开启（request.webSearch !== false），纯改写不联网。
  // 先发 search:start 让页面显示「正在联网查证」，抓不到也不阻塞回答。
  let web = { sources: [], searches: [], skipped: '' }
  if (request.webSearch !== false && mode !== 'rewrite') {
    const queries = buildScriptSearchQueries({ project, section, draft, question, selectionText })
    if (options.onEvent) options.onEvent('search', { status: 'start', queries })
    try {
      const timeout = new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('联网检索超时')), 25000)
        if (timer.unref) timer.unref()
      })
      web = await Promise.race([
        searchWebSources(ctx, queries, { selection, maxQueries: 2, maxFetch: 3, limit: 3 }),
        timeout,
      ])
    } catch (err) {
      web = { sources: [], searches: [], skipped: err.message || String(err) }
    }
    if (options.onEvent) {
      options.onEvent('search', {
        status: 'done',
        sources: web.sources,
        searches: web.searches,
        skipped: web.skipped,
      })
    }
  }

  const refs = selectOutlineRefs({ project, section, draft, question })
  if (options.signal && options.signal.aborted) throw fail(499, '已取消')

  const templates = await loadPromptTemplates('script-assist')
  const prompt = composeScriptAssistPrompt(templates, {
    topic: { ...(project.stages.topic || {}), title: project.title || '' },
    outline: outlineWithProgress(project, outline),
    section: { ...section, index: sectionIndex },
    sectionRefs: Array.isArray(outline.refs) ? outline.refs : [],
    draft,
    selection: selectionText,
    history: (script.assistant.messages || []).filter((message) => message.sectionId === section.id).slice(-6),
    refs,
    webSources: web.sources,
    webSkipped: web.skipped,
    mode,
    question,
    auto,
  })

  const at = new Date().toISOString()
  const refsForClient = refs.map((ref) => ({
    kind: ref.kind,
    code: ref.code,
    title: ref.title,
    sourceId: ref.sourceId,
    sourceCode: ref.code,
  }))
  if (options.onEvent) {
    options.onEvent('meta', {
      sectionId: section.id,
      sectionIndex,
      refs: refsForClient,
      promptVersion: prompt.version,
      mode,
      auto,
      at,
    })
  }

  const startedMs = Date.now()
  const result = await callModelStream(ctx, {
    system: prompt.system,
    user: prompt.user,
    maxTokens: ASSIST_MAX_TOKENS,
    temperature: 0.55,
    timeoutMs: ASSIST_TIMEOUT,
    selection,
    reasoningEffort: effort || undefined,
    signal: options.signal,
    onDelta: (type, payload) => {
      if (options.onEvent) options.onEvent(type, payload)
    },
  })

  return {
    text: result.text,
    reasoning: result.reasoning,
    usage: result.usage,
    model: result.model,
    provider: result.provider,
    selectionFallback: result.selectionFallback,
    finishKind: result.finishKind,
    promptVersion: prompt.version,
    refs: refsForClient,
    web: web.sources,
    webSearches: web.searches,
    webSkipped: web.skipped,
    sectionId: section.id,
    sectionIndex,
    mode,
    auto,
    at,
    elapsedMs: Date.now() - startedMs,
  }
}
