// 研究阶段的 AI 流程：研究大纲（生成/按反馈修订）、资料提炼（结论 + 引用 + 引文校验）、
// 研究稿（结论先行 + 引用表 + 多轮修订）。模型调用、抓取、检索都走 DSH 宿主服务。
//
// 方法论内化自 STORM（多视角提问 / 连接式追问 / 信息表 / 带引用写作）与 deep-research 技能
// （outline → deep → report）。提示词在 prompts/research-*.md，每次调用按 mtime 重新读取。
import { randomUUID } from 'node:crypto'
import {
  callModel,
  callModelStructured,
  callModelWithBudgetRetry,
  deriveSearchQueries,
  fetchSource,
  normalizeSearchQueries,
} from './ai.js'
import {
  composeDraftSectionPrompt,
  composeResearchDraftPrompt,
  composeResearchFindingsPrompt,
  composeResearchOrganizePrompt,
  composeResearchOutlinePrompt,
  composeResearchSelectPrompt,
  loadPromptTemplates,
} from './prompts.js'
import {
  FINDINGS_CONTRACT,
  ORGANIZE_CONTRACT,
  OUTLINE_CONTRACT,
  SELECT_CONTRACT,
} from './contracts.js'
import { buildMaterialDigest, buildSelectedEntries, loadMaterialDigests, normalizeSelectionResult, pickRelevantSegments } from './digest.js'
import {
  loadMaterialTexts,
  prepareMaterial,
  readFullMaterialText,
  repairMaterialFile,
  saveWebMaterial,
  writeConclusionFile,
  writeDraftFile,
  writeMaterialIndex,
  writeOutlineFile,
} from './research-folder.js'
import { RESEARCH_CONFIDENCE, RESEARCH_FINDING_STATUS, RESEARCH_SECTION_KINDS } from './schema.js'

const MAX_SECTIONS = 10
const MAX_FINDINGS_PER_SECTION = 8
const MAX_NEW_MATERIALS = 8
const MAX_TOTAL_MATERIAL_CHARS = 26000
const MAX_MATERIAL_TEXT = 6000
const CALL_TIMEOUT = 300000

const fail = (status, message, extra) => Object.assign(new Error(message), { status }, extra || {})

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)

const text = (value) => (typeof value === 'string' ? value.trim() : '')

function pick(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback
}

/** 读取项目（同时拿到允许的根目录，用于判断资料落盘位置）。 */
export async function readProject(store, projectId) {
  if (typeof projectId !== 'string' || !/^[A-Za-z0-9_-]{1,64}$/.test(projectId)) throw fail(400, '项目 id 不合法')
  const snapshot = await store.read()
  const project = snapshot.state.projects.find((row) => row.id === projectId)
  if (!project) throw fail(404, '项目不存在')
  return { project, roots: snapshot.state.meta.roots || [], state: snapshot.state }
}

/** 给研究阶段文件操作准备一个带根目录/最新 folder 的项目副本。 */
function fileProject(project, roots, folder) {
  return { ...project, folder: typeof folder === 'string' && folder.trim() ? folder.trim() : project.folder, __roots: roots }
}

function sectionInputs(project, request) {
  const research = project.stages && project.stages.research ? project.stages.research : {}
  const sections = Array.isArray(request.sections)
    ? request.sections
    : Array.isArray(research.outline && research.outline.sections)
      ? research.outline.sections
      : []
  return { research, sections, topic: isObject(request.topic) ? request.topic : project.stages.topic, goal: isObject(request.goal) ? request.goal : research.goal }
}

function materialInputs(project, request) {
  if (Array.isArray(request.materials)) return request.materials
  const research = project.stages && project.stages.research ? project.stages.research : {}
  return Array.isArray(research.materials) ? research.materials : []
}

/* ---------------- 大纲 ---------------- */

const SECTION_KIND_SET = RESEARCH_SECTION_KINDS

/** 去掉空白与标点，用于新旧大纲按标题对齐小节 id。 */
function normalizeSectionTitle(value) {
  return text(value).replace(/[\s，。！？；：、,.!?;:（）()【】[\]「」“”"'·\-—_/\\]+/g, '')
}

/** 把模型输出的大纲规整成工作台形状；同标题沿用上一稿的小节 id（资料归类不会断）。 */
export function normalizeOutlineResult(raw, previousSections = []) {
  if (Array.isArray(raw)) raw = { angles: [], sections: raw }
  if (!isObject(raw)) return null
  const previous = Array.isArray(previousSections) ? previousSections : []
  const angles = Array.isArray(raw.angles)
    ? raw.angles.map((row) => text(row).slice(0, 120)).filter(Boolean).slice(0, 8)
    : []
  const sections = []
  for (const row of Array.isArray(raw.sections) ? raw.sections : []) {
    if (!isObject(row)) continue
    const title = text(row.title).slice(0, 200)
    if (!title) continue
    const titleKey = normalizeSectionTitle(title)
    const matched = previous.find((section) => {
      const oldKey = normalizeSectionTitle(section.title)
      if (!oldKey || !titleKey) return false
      return oldKey === titleKey || oldKey.includes(titleKey) || titleKey.includes(oldKey)
    })
    sections.push({
      id: matched && matched.id ? matched.id : `sec-${randomUUID().replace(/-/g, '').slice(0, 8)}`,
      title,
      kind: pick(row.kind, SECTION_KIND_SET, 'question'),
      note: text(row.note).slice(0, 1500),
      status: matched && ['open', 'doing', 'done', 'cut'].includes(matched.status) ? matched.status : 'open',
      priority: pick(row.priority, ['high', 'normal', 'low'], 'normal'),
      queries: Array.isArray(row.queries)
        ? row.queries.map((q) => text(q).slice(0, 200)).filter(Boolean).slice(0, 6)
        : [],
    })
    if (sections.length >= MAX_SECTIONS) break
  }
  const gaps = Array.isArray(raw.gaps)
    ? raw.gaps.map((row) => text(row).slice(0, 300)).filter(Boolean).slice(0, 20)
    : []
  if (!sections.length) return null
  return {
    angles,
    sections,
    gaps,
    reply: text(raw.reply).slice(0, 1500),
    change: text(raw.change).slice(0, 600),
  }
}

/**
 * 生成 / 修订研究大纲。改稿时以「当前大纲」为基线，只按创作者反馈调整。
 * @param {object} ctx
 * @param {object} store
 * @param {{projectId: string, topic?: object, goal?: object, sections?: object[], materials?: object[], feedback?: string, selection?: object, folder?: string}} request
 */
export async function researchOutline(ctx, store, request) {
  const { project, roots } = await readProject(store, request.projectId)
  const research = project.stages.research || {}
  const topic = isObject(request.topic) ? request.topic : project.stages.topic
  const goal = isObject(request.goal) ? request.goal : research.goal
  const sections = Array.isArray(request.sections) ? request.sections : (research.outline && research.outline.sections) || []
  const materials = materialInputs(project, request)
  const feedback = text(request.feedback)
  const hasTopic = ['event', 'question', 'angle', 'hook', 'conclusion'].some((key) => text(topic && topic[key]))
  if (!hasTopic && !text(goal && goal.question) && !text(goal && goal.title)) {
    throw fail(400, '先把选题的核心问题或研究目标写出来，再生成研究大纲')
  }

  const templates = await loadPromptTemplates('research-outline')
  const prompt = composeResearchOutlinePrompt(templates, {
    topic,
    goal,
    materials,
    previous: feedback ? { sections, angles: research.outline ? research.outline.angles : [], gaps: [] } : null,
    feedback,
  })
  const startedAt = new Date().toISOString()

  const { data: parsed, used } = await callModelStructured(ctx, {
    system: prompt.system,
    user: prompt.user,
    temperature: 0.4,
    reasoningEffort: 'high',
    timeoutMs: CALL_TIMEOUT,
    selection: request.selection,
    tool: OUTLINE_CONTRACT,
    label: '研究大纲',
  })

  const outline = normalizeOutlineResult(parsed, sections)
  if (!outline) throw fail(502, '模型没有产出有效的研究大纲')
  const next = {
    ...outline,
    at: startedAt,
    model: used ? used.model : '',
    promptVersion: prompt.version,
    mode: feedback ? 'refine' : 'fresh',
    feedback,
  }
  const file = await writeOutlineFile(fileProject(project, roots, request.folder), next).catch(() => '')
  return {
    outline: next,
    file,
    model: used ? used.model : '',
    provider: used ? used.provider : '',
    selectionFallback: Boolean(used && used.selectionFallback),
    promptVersion: prompt.version,
    mode: next.mode,
    at: startedAt,
  }
}

/* ---------------- 资料提炼 ---------------- */

function normalizeForQuote(value) {
  return String(value || '')
    .replace(/[\s\u3000]+/g, '')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[，。！？；：、,.!?;:]/g, '')
}

function resolveSection(reference, sections) {
  const ref = text(reference)
  if (!ref || !sections.length) return null
  const q = /^Q\s*(\d+)/i.exec(ref)
  if (q) {
    const index = Number(q[1]) - 1
    if (index >= 0 && index < sections.length) return sections[index]
  }
  const exact = sections.find((section) => text(section.title) === ref)
  if (exact) return exact
  return sections.find((section) => {
    const title = text(section.title)
    return title && (ref.includes(title) || title.includes(ref))
  }) || null
}

/**
 * 把模型提炼结果规整成可写入工作台的结论条目，并逐条校验引文是否真的出现在资料原文里。
 * @returns {{findings: object[], conflicts: object[], gaps: string[], queries: string[], reply: string, quoteStats: {total: number, verified: number}}}
 */
export function normalizeFindingsResult(raw, context = {}) {
  if (Array.isArray(raw)) raw = { findings: raw }
  if (!isObject(raw)) raw = {}
  const sections = Array.isArray(context.sections) ? context.sections : []
  const materials = Array.isArray(context.materials) ? context.materials : []
  const entries = Array.isArray(context.entries) ? context.entries : []
  const materialByCode = new Map(materials.map((row) => [text(row.code), row]))
  const textByCode = new Map(
    entries.map((entry) => [text(entry.material && entry.material.code).toUpperCase(), normalizeForQuote(entry.text)]),
  )
  // 有全文时优先用全文校验引文（分段精读时提示词里可能只有部分段落）
  if (context.fullTexts instanceof Map) {
    for (const [code, value] of context.fullTexts) {
      const key = text(code).toUpperCase()
      if (key) textByCode.set(key, normalizeForQuote(value))
    }
  }
  if (!isObject(raw)) return null

  const findings = []
  const quoteStats = { total: 0, verified: 0 }
  for (const row of Array.isArray(raw.findings) ? raw.findings : []) {
    if (!isObject(row)) continue
    const statement = text(row.statement).slice(0, 1200)
    if (!statement) continue
    const section = resolveSection(row.section, sections)
    const sourceCode = text(row.source).replace(/[^A-Za-z0-9]/g, '').toUpperCase()
    const material = materialByCode.get(sourceCode) || null
    const quote = text(row.quote).slice(0, 2000)
    let quoteVerified = true
    if (quote.length >= 8) {
      quoteStats.total += 1
      const haystack = textByCode.get(sourceCode) || ''
      quoteVerified = Boolean(haystack && haystack.includes(normalizeForQuote(quote)))
      if (quoteVerified) quoteStats.verified += 1
    }
    const status = pick(row.status, RESEARCH_FINDING_STATUS, '待核')
    findings.push({
      id: `find-${randomUUID().replace(/-/g, '').slice(0, 10)}`,
      sectionId: section ? section.id : '',
      sectionTitle: section ? text(section.title) : text(row.section).slice(0, 200),
      statement,
      metric: text(row.metric).slice(0, 160),
      value: text(row.value).slice(0, 160),
      unit: text(row.unit).slice(0, 80),
      period: text(row.period).slice(0, 120),
      sourceId: material ? material.id : '',
      sourceCode: material ? text(material.code) : sourceCode.slice(0, 20),
      quote,
      quoteVerified,
      confidence: pick(row.confidence, RESEARCH_CONFIDENCE, 'medium'),
      status: quoteVerified ? status : '待核',
      note: [text(row.note).slice(0, 800), quoteVerified ? '' : '引文未能在资料原文中逐字定位，已降级为待核']
        .filter(Boolean)
        .join('；'),
      at: new Date().toISOString(),
      model: '',
      batchId: '',
    })
  }
  const conflicts = Array.isArray(raw.conflicts)
    ? raw.conflicts
      .filter(isObject)
      .map((row) => ({
        statement: text(row.statement).slice(0, 600),
        sources: Array.isArray(row.sources) ? row.sources.map((s) => text(s).slice(0, 40)).filter(Boolean).slice(0, 6) : [],
        note: text(row.note).slice(0, 400),
      }))
      .filter((row) => row.statement)
      .slice(0, 12)
    : []
  const gaps = Array.isArray(raw.gaps) ? raw.gaps.map((row) => text(row).slice(0, 300)).filter(Boolean).slice(0, 20) : []
  const queries = normalizeSearchQueries(raw.queries)
  return { findings: findings.slice(0, MAX_SECTIONS * MAX_FINDINGS_PER_SECTION), conflicts, gaps, queries, reply: text(raw.reply).slice(0, 1500), quoteStats }
}

async function searchAndSaveMaterials(ctx, fileProjectRow, queries, focusSectionIds, provider) {
  const web = ctx.get('web')
  if (!web || typeof web.search !== 'function') {
    return { materials: [], searches: [], skipped: '当前没有可用的联网搜索服务' }
  }
  const searches = []
  const candidates = []
  const seen = new Set()
  for (const query of queries.slice(0, 3)) {
    try {
      const result = await web.search({ query, maxResults: 5, llmProvider: provider })
      const sources = Array.isArray(result.sources) ? result.sources : []
      searches.push({ query, count: sources.length })
      for (const source of sources) {
        if (!source || typeof source.url !== 'string' || seen.has(source.url)) continue
        seen.add(source.url)
        candidates.push({ url: source.url, title: source.title || source.url, snippet: source.snippet || '' })
      }
    } catch (err) {
      searches.push({ query, count: 0, error: err.message || String(err) })
    }
  }
  const picked = candidates.slice(0, MAX_NEW_MATERIALS)
  const fetched = await Promise.all(picked.map((candidate) => fetchSource(ctx, candidate.url)))
  const created = []
  for (let index = 0; index < fetched.length; index += 1) {
    const source = fetched[index]
    if (!source.ok || !source.text) continue
    const prepared = prepareMaterial(fileProjectRow, {
      kind: 'url',
      title: source.title || fetched[index].title,
      url: source.url,
      chars: source.chars,
      hash: '',
    })
    if (prepared.duplicate) continue
    const saved = await saveWebMaterial(fileProjectRow, {
      title: source.title || source.url,
      url: source.url,
      text: source.text,
      chars: source.chars,
      via: `${source.via || 'web'}+ai-search`,
      from: 'ai-search',
      query: picked[index].query || '',
      sectionIds: focusSectionIds.slice(0, 6),
      note: 'AI 联网检索补充',
    }).catch(() => null)
    if (saved) created.push(saved)
  }
  return { materials: created, searches, skipped: '' }
}

/**
 * 资料提炼：按大纲小节从资料（＋可选联网检索）里抽出带引用的结论。
 * @param {{projectId: string, topic?: object, goal?: object, sections?: object[], materials?: object[], focusSectionIds?: string[], feedback?: string, webSearch?: boolean, searchQuery?: string, selection?: object, folder?: string}} request
 */
export async function researchFindings(ctx, store, request) {
  const { project, roots } = await readProject(store, request.projectId)
  const { research, sections, topic, goal } = sectionInputs(project, request)
  const materials = materialInputs(project, request)
  const feedback = text(request.feedback)
  const active = sections.filter((section) => section.status !== 'cut')
  if (!active.length) throw fail(400, '先在研究大纲里加几个小节，再提炼资料')
  const focusIds = Array.isArray(request.focusSectionIds) ? request.focusSectionIds.filter(Boolean) : []
  const focusSections = focusIds.length ? active.filter((section) => focusIds.includes(section.id)) : active
  if (!focusSections.length) throw fail(400, '选中的小节不在当前大纲里')
  const fileRow = fileProject(project, roots, request.folder)
  const startedAt = new Date().toISOString()
  const warnings = []

  // 1) 可选联网补充（先抓资料，再统一做「摘要优先」的挑选）
  const addedMaterials = []
  let search = null
  if (request.webSearch === true) {
    const queries = []
    const manual = String(request.searchQuery || '')
      .split(/[\n,，;；]/)
      .map((row) => row.trim())
      .filter(Boolean)
    queries.push(...manual)
    for (const section of focusSections) {
      for (const query of Array.isArray(section.queries) ? section.queries : []) {
        if (queries.length >= 3) break
        if (!queries.includes(query)) queries.push(query)
      }
    }
    if (!queries.length) {
      try {
        const derived = await deriveSearchQueries(ctx, {
          project: { title: project.title, topic: text(topic.question) || text(topic.event) },
          brief: [text(goal.question), text(goal.title)].filter(Boolean).join('；'),
          feedback,
          links: [],
        })
        queries.push(...derived.queries)
      } catch (err) {
        warnings.push(`没能生成检索词：${err.message || err}`)
      }
    }
    if (queries.length) {
      search = await searchAndSaveMaterials(ctx, fileRow, queries, focusSections.map((s) => s.id), request.selection && request.selection.provider)
      if (search.skipped) warnings.push(search.skipped)
      addedMaterials.push(...search.materials)
    }
  }

  const allMaterials = materials.concat(addedMaterials)
  const budget = MAX_TOTAL_MATERIAL_CHARS
  // 只使用已生成摘要的资料（推荐）：资料库大、或想先拿到一版结论时用，prompt 更短也更稳
  let usableMaterials = allMaterials
  if (request.digestOnly === true) {
    usableMaterials = allMaterials.filter((row) => row.digest && row.digest.status === 'ok')
    const skipped = allMaterials.length - usableMaterials.length
    if (skipped > 0) {
      warnings.push(`本轮只使用 ${usableMaterials.length} 份有摘要的资料，跳过 ${skipped} 份未摘要资料`)
    }
    if (!usableMaterials.length) {
      throw fail(422, '还没有任何资料生成过摘要：先点「生成摘要」，或取消「只用有摘要的资料」')
    }
  }

  // 2) 摘要优先：先读资料摘要卡片，挑出要精读的分段，只把这些段拼进提示词。
  let entries = []
  let selectionInfo = null
  const digests = await loadMaterialDigests(fileRow, usableMaterials).catch(() => [])
  if (digests.length) {
    try {
      const selectTemplates = await loadPromptTemplates('research-select')
      const selectPrompt = composeResearchSelectPrompt(selectTemplates, {
        topic,
        goal,
        sections: active,
        focusSectionIds: focusSections.map((section) => section.id),
        digests,
      })
      const selected = await callModelStructured(ctx, {
        system: selectPrompt.system,
        user: selectPrompt.user,
        temperature: 0.2,
        reasoningEffort: 'low',
        timeoutMs: CALL_TIMEOUT,
        selection: request.selection,
        tool: SELECT_CONTRACT,
        label: '资料挑选',
      })
      const selection = normalizeSelectionResult(selected.data, { digests })
      const built = await buildSelectedEntries(fileRow, usableMaterials, digests, selection, {
        budget,
        perMaterial: 14000,
      })
      entries = built.entries
      const digestedIds = new Set(digests.map((row) => row.material.id))
      const focusText = [
        topic.question,
        topic.event,
        goal.question,
        goal.title,
        feedback,
        ...focusSections.map((section) => `${section.title} ${section.note || ''} ${(section.queries || []).join(' ')}`),
      ]
        .filter(Boolean)
        .join(' ')
      // 没生成摘要的资料：短资料直接带上；长资料按关键词自动分段挑读（不再盲截前 12k）
      let autoPickedLarge = 0
      for (const material of usableMaterials) {
        if (digestedIds.has(material.id) || entries.some((entry) => entry.material.id === material.id)) continue
        const full = await readFullMaterialText(fileRow, material)
        const body = full.text.trim()
        if (body.length < 20) continue
        const used = entries.reduce((total, entry) => total + entry.text.length, 0)
        const left = budget - used
        if (left <= 0) break
        if (body.length <= 12000) {
          const clipped = body.slice(0, Math.min(12000, left))
          entries.push({ material, text: clipped, truncated: body.length > clipped.length })
          continue
        }
        const picks = pickRelevantSegments(body, focusText, { maxSegments: 1, windowChars: 6000 })
        if (!picks.length) continue
        autoPickedLarge += 1
        const block = picks
          .map(
            (pick) =>
              `--- 自动分段 第${pick.segmentIndex}段${pick.title ? `：${pick.title}` : ''}（资料尚无摘要，按关键词挑读） ---\n${pick.text}`,
          )
          .join('\n\n')
        const clipped = block.slice(0, Math.min(8000, left))
        entries.push({ material, text: clipped, truncated: true })
      }
      if (autoPickedLarge) {
        warnings.push(
          `有 ${autoPickedLarge} 份长资料还没有摘要，已按关键词自动挑段精读；建议先生成摘要，提炼会更完整`,
        )
      }
      if (entries.length) {
        selectionInfo = {
          selections: selection.selections,
          readAll: selection.readAll,
          gaps: selection.gaps,
          picked: built.picked,
          usedChars: built.usedChars,
          digests: digests.length,
          model: selected.used.model || '',
        }
      }
    } catch (err) {
      warnings.push(`摘要挑选失败，改为按预算读全文：${err.message || err}`)
      selectionInfo = null
    }
  }
  if (!entries.length) {
    entries = (await loadMaterialTexts(fileRow, usableMaterials, {
      budget,
      perLimit: MAX_MATERIAL_TEXT,
    })).filter((entry) => entry.text.trim().length >= 20)
  }
  if (!entries.length) {
    throw fail(422, '还没有可读的资料正文：先贴一个网页链接、摘一段原文、上传一个文件，或打开「联网补充」再提炼')
  }

  // 引文校验用全文（分段精读时提示词里只有选中的段，引文仍可能在未选中的段里）
  const fullTexts = new Map()
  for (const entry of entries) {
    const full = await readFullMaterialText(fileRow, entry.material).catch(() => null)
    if (full && full.text) fullTexts.set(text(entry.material.code).toUpperCase(), full.text)
  }

  // 3) 组提示词 → 模型 → 规整 + 引文校验
  const templates = await loadPromptTemplates('research-findings')
  const existingFindings = Array.isArray(request.findings) ? request.findings : research.findings || []
  const buildPrompt = (rows) =>
    composeResearchFindingsPrompt(templates, {
      topic,
      goal,
      sections: active,
      focusSectionIds: focusSections.map((section) => section.id),
      findings: existingFindings,
      entries: rows,
      feedback,
    })
  const callFindings = async (modelPrompt) => {
    const result = await callModelStructured(ctx, {
      system: modelPrompt.system,
      user: modelPrompt.user,
      temperature: 0.3,
      reasoningEffort: 'high',
      timeoutMs: CALL_TIMEOUT,
      selection: request.selection,
      tool: FINDINGS_CONTRACT,
      label: '资料提炼',
    })
    return { parsed: result.data, used: result.used }
  }

  let finalEntries = entries
  let prompt = buildPrompt(finalEntries)
  let parsed = null
  let used = null
  let lastError = null
  // 逐级缩容：原样 → 45% → 22%；模型返回空内容/上下文过长时自动变小重试
  const shrinkFactors = [1, 0.45, 0.22]
  for (let attempt = 0; attempt < shrinkFactors.length; attempt += 1) {
    if (attempt > 0) {
      const before = finalEntries.reduce((total, entry) => total + entry.text.length, 0)
      const factor = shrinkFactors[attempt]
      finalEntries = finalEntries.map((entry) => ({
        ...entry,
        text: entry.text.slice(0, Math.max(1800, Math.floor(entry.text.length * factor))),
      }))
      prompt = buildPrompt(finalEntries)
      const after = finalEntries.reduce((total, entry) => total + entry.text.length, 0)
      warnings.push(`资料过多/上下文过长（约 ${before} 字），已自动压缩到约 ${after} 字后重试`)
    }
    try {
      const result = await callFindings(prompt)
      parsed = result.parsed
      used = result.used
      lastError = null
      break
    } catch (err) {
      lastError = err
      // 输出上限被推理用完（err.truncated）已经由 callModelWithBudgetRetry 提高上限重试过，
      // 再压缩输入没有意义，直接带着诊断信息抛出。
      if (err && err.truncated) break
      const message = String(err.message || '')
      const tooLong = /没有返回内容|context|too long|maximum|token|length|超长|过长/i.test(message)
      const totalChars = finalEntries.reduce((total, entry) => total + entry.text.length, 0)
      if (!tooLong || totalChars <= 9000) break
    }
  }
  if (!parsed) {
    if (lastError) {
      lastError.materials = addedMaterials
      lastError.warnings = warnings
      throw lastError
    }
    throw fail(502, '模型没有返回结论')
  }

  const result = normalizeFindingsResult(parsed, {
    sections: active,
    materials: usableMaterials,
    entries: finalEntries,
    fullTexts,
  })
  if (!result) throw fail(502, '模型没有产出有效结论')
  const batchId = `batch-${randomUUID().replace(/-/g, '').slice(0, 10)}`
  const withModel = result.findings.map((finding) => ({ ...finding, model: used ? used.model : '', batchId }))

  // 4) 本地索引（含 AI 新抓的资料）
  const index = allMaterials.length ? await writeMaterialIndex(fileRow, allMaterials).catch(() => null) : null

  return {
    findings: withModel,
    conflicts: result.conflicts,
    gaps: result.gaps,
    queries: result.queries,
    reply: result.reply,
    quoteStats: result.quoteStats,
    focusSectionIds: focusSections.map((section) => section.id),
    materials: addedMaterials,
    selection: selectionInfo,
    search: search
      ? { queries: search.searches, skipped: search.skipped || '', added: search.materials.length }
      : null,
    index,
    model: used ? used.model : '',
    provider: used ? used.provider : '',
    selectionFallback: Boolean(used && used.selectionFallback),
    promptVersion: prompt.version,
    mode: feedback ? 'refine' : 'fresh',
    warnings,
    at: startedAt,
  }
}

/* ---------------- 资料整理 ---------------- */

const RELIABILITY_ALLOWED = ['一手', '权威第三方', '媒体', '研报观点', '社媒', '未知']
const MAX_ORGANIZE_MATERIALS = 20

/**
 * 把模型输出的「资料卡片」规整成对资料的补丁：标题、摘要、要点、来源性质、归类小节。
 * @returns {{updates: {id: string, patch: object}[], note: string, reply: string}|null}
 */
export function normalizeOrganizeResult(raw, context = {}) {
  // 容忍模型只输出一个 item 对象、直接输出数组、或漏掉 items 包装
  let items = []
  if (Array.isArray(raw)) items = raw
  else if (isObject(raw) && Array.isArray(raw.items)) items = raw.items
  else if (isObject(raw) && (raw.source || raw.summary || raw.title)) items = [raw]
  if (!items.length) return null
  const sections = Array.isArray(context.sections) ? context.sections : []
  const materials = Array.isArray(context.materials) ? context.materials : []
  const byCode = new Map(materials.map((row) => [text(row.code).replace(/[^A-Za-z0-9]/g, '').toUpperCase(), row]))
  const seen = new Set()
  const updates = []
  for (const row of items) {
    if (!isObject(row)) continue
    const code = text(row.source).replace(/[^A-Za-z0-9]/g, '').toUpperCase()
    const material = byCode.get(code)
    if (!material || seen.has(material.id)) continue
    seen.add(material.id)
    const sectionIds = []
    for (const ref of Array.isArray(row.sections) ? row.sections : []) {
      const section = resolveSection(ref, sections)
      if (section && !sectionIds.includes(section.id)) sectionIds.push(section.id)
      if (sectionIds.length >= 3) break
    }
    const title = text(row.title).slice(0, 300)
    updates.push({
      id: material.id,
      patch: {
        title: title || text(material.title),
        summary: text(row.summary).slice(0, 1000),
        keyPoints: Array.isArray(row.keyPoints)
          ? row.keyPoints.map((item) => text(item).slice(0, 120)).filter(Boolean).slice(0, 4)
          : [],
        reliability: RELIABILITY_ALLOWED.includes(text(row.reliability)) ? text(row.reliability) : '未知',
        sectionIds,
      },
    })
  }
  if (!updates.length) return null
  return {
    updates,
    note: text(raw.note).slice(0, 400),
    reply: text(raw.reply).slice(0, 800),
  }
}

/**
 * AI 整理资料：给每份资料生成可读标题、一句话摘要、2—4 条要点、来源性质，并自动归到研究大纲小节。
 * @param {{projectId: string, topic?: object, goal?: object, sections?: object[], materials?: object[], materialIds?: string[], selection?: object, folder?: string}} request
 */
export async function researchOrganize(ctx, store, request) {
  const { project, roots } = await readProject(store, request.projectId)
  const { research, sections, topic, goal } = sectionInputs(project, request)
  const fileRow = fileProject(project, roots, request.folder)
  const materials = materialInputs(project, request)
  const wanted = Array.isArray(request.materialIds) ? new Set(request.materialIds.filter(Boolean)) : null
  const target = materials
    .filter((row) => (wanted ? wanted.has(row.id) : true))
    .slice(0, MAX_ORGANIZE_MATERIALS)
  if (!target.length) throw fail(400, '资料库里还没有可整理的资料')
  const entries = (await loadMaterialTexts(fileRow, target, { budget: 36000, perLimit: 3000 })).filter(
    (entry) => entry.text.trim().length >= 20,
  )
  if (!entries.length) throw fail(422, '这些资料没有可读正文，先重新抽取或改用摘抄')

  const templates = await loadPromptTemplates('research-organize')
  const prompt = composeResearchOrganizePrompt(templates, {
    topic,
    goal,
    sections: sections.filter((section) => section.status !== 'cut'),
    entries,
  })
  const startedAt = new Date().toISOString()
  const { data: parsed, used } = await callModelStructured(ctx, {
    system: prompt.system,
    user: prompt.user,
    temperature: 0.3,
    reasoningEffort: 'low',
    timeoutMs: CALL_TIMEOUT,
    selection: request.selection,
    tool: ORGANIZE_CONTRACT,
    label: '资料整理',
  })

  const result = normalizeOrganizeResult(parsed, { sections, materials })
  if (!result) throw fail(502, '模型没有产出有效的资料卡片')
  const patchById = new Map(result.updates.map((row) => [row.id, row.patch]))
  const updated = materials.map((row) => (patchById.has(row.id) ? { ...row, ...patchById.get(row.id) } : row))
  const index = await writeMaterialIndex(fileRow, updated).catch(() => null)
  return {
    updates: result.updates,
    note: result.note,
    reply: result.reply,
    organized: result.updates.length,
    skipped: target.length - result.updates.length,
    index,
    model: used ? used.model : '',
    provider: used ? used.provider : '',
    selectionFallback: Boolean(used && used.selectionFallback),
    promptVersion: prompt.version,
    at: startedAt,
  }
}

/* ---------------- 长资料摘要 ---------------- */

/**
 * 给长资料生成摘要卡片（分段精读 + 归并）。一次请求最多处理 2 份，客户端按队列逐个调用。
 * @param {{projectId: string, materialIds?: string[], materials?: object[], goal?: object, force?: boolean, selection?: object, folder?: string}} request
 */
export async function researchDigest(ctx, store, request) {
  const { project, roots } = await readProject(store, request.projectId)
  const { research, goal } = sectionInputs(project, request)
  const fileRow = fileProject(project, roots, request.folder)
  const materials = materialInputs(project, request)
  const wanted = Array.isArray(request.materialIds) ? new Set(request.materialIds.filter(Boolean)) : null
  const targets = materials
    .filter((row) => (wanted ? wanted.has(row.id) : true))
    .filter((row) => (request.force === true ? true : !(row.digest && row.digest.status === 'ok')))
    .slice(0, 2)
  if (!targets.length) throw fail(400, '没有需要生成摘要的资料（都已有摘要，或请指定资料）')
  const results = []
  for (const material of targets) {
    try {
      // 旧资料可能被截断成无扩展名文件：先修复扩展名/重抽全文，再生成摘要
      const repair = await repairMaterialFile(fileRow, material).catch(() => null)
      const prepared = repair ? { ...material, ...repair.patch } : material
      const built = await buildMaterialDigest(ctx, fileRow, prepared, {
        goal: goal || research.goal,
        selection: request.selection,
      })
      results.push({
        id: material.id,
        patch: repair ? { ...repair.patch, ...built.patch } : built.patch,
        segments: built.segments,
        chars: built.chars,
        warnings: built.warnings,
      })
    } catch (err) {
      results.push({ id: material.id, error: err.message || String(err) })
    }
  }
  const patchById = new Map(results.filter((row) => row.patch).map((row) => [row.id, row.patch]))
  const merged = materials.map((row) => (patchById.has(row.id) ? { ...row, ...patchById.get(row.id) } : row))
  const index = patchById.size ? await writeMaterialIndex(fileRow, merged).catch(() => null) : null
  const succeeded = results.filter((row) => row.patch)
  return {
    results,
    index,
    ok: succeeded.length,
    failed: results.length - succeeded.length,
    at: new Date().toISOString(),
    model: succeeded.length ? succeeded[0].patch.digest.model : '',
    promptVersion: succeeded.length ? succeeded[0].patch.digest.promptVersion : '',
  }
}

/* ---------------- 研究稿 ---------------- */

function uniqueCodes(list) {
  const seen = new Set()
  const codes = []
  for (const row of Array.isArray(list) ? list : []) {
    const code = String(row || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase()
    if (!/^M\d+$/.test(code) || seen.has(code)) continue
    seen.add(code)
    codes.push(code)
  }
  return codes
}

/** 校验研究稿里的引用编号：只允许已有资料编号，并把未支持的编号挑出来。 */
export function auditCitations(markdown, materials) {
  const known = new Set(
    (Array.isArray(materials) ? materials : []).map((row) => text(row.code).replace(/[^A-Za-z0-9]/g, '').toUpperCase()),
  )
  const found = new Set()
  for (const match of String(markdown || '').matchAll(/\[(M\d{1,3})\]/g)) found.add(match[1].toUpperCase())
  const unsupported = Array.from(found).filter((code) => !known.has(code))
  return { used: Array.from(found), unsupported }
}

/* ---------------- 研究稿：正文由模型写，结论与引用从信息表确定性装配 ---------------- */

const DEEP_SECTION_MIN = 1600
const DEEP_SECTION_MAX = 3200
const DEEP_MAX_SECTIONS = 10
const DEEP_TARGET_CHARS = 20000

const codeOf = (value) => text(value).replace(/[^A-Za-z0-9]/g, '').toUpperCase()

/**
 * 把模型正文输出清洗成纯 Markdown。
 * 研究稿正文不再要求模型输出 JSON（长正文塞进 JSON 字符串既容易截断、又容易转义出错），
 * 模型直接写 Markdown，工作台只做代码围栏与客套话清理。
 */
export function normalizeProse(value) {
  let body = String(value || '').trim()
  const fenced = /^```(?:markdown|md)?\s*\n?([\s\S]*?)\n?```$/i.exec(body)
  if (fenced) body = fenced[1].trim()
  const lines = body.split(/\r?\n/)
  while (lines.length) {
    const first = lines[0].trim()
    if (!first) {
      lines.shift()
      continue
    }
    if (/^(好的|以下是|下面|这是)(本节|正文|内容|这一节|研究稿)/.test(first) || /^好的[，,。]/.test(first)) {
      lines.shift()
      continue
    }
    break
  }
  while (lines.length) {
    const last = lines[lines.length - 1].trim()
    if (!last) {
      lines.pop()
      continue
    }
    if (/^(以上|希望这|如需|如果还需要|请告诉我)/.test(last)) {
      lines.pop()
      continue
    }
    break
  }
  return lines.join('\n').trim()
}

/** 从已装配的研究稿里取出可继续改写的正文（不把摘要、结论清单、引用清单再喂回模型）。 */
export function extractDraftBody(markdown) {
  const value = String(markdown || '').trim()
  if (!value) return ''
  const marked = /^## 论证\s*$/m.exec(value)
  if (marked) {
    const rest = value.slice(marked.index + marked[0].length)
    const end = rest.search(/^## /m)
    return (end >= 0 ? rest.slice(0, end) : rest).trim()
  }
  return value
}

/** 按编号小节切出深入版正文，用于按反馈重写。 */
export function splitDeepBodies(markdown) {
  const chunks = String(markdown || '').split(/^##\s+\d+\.\s*/m).slice(1)
  return chunks.map((chunk) => {
    const lineEnd = chunk.indexOf('\n')
    const rest = lineEnd >= 0 ? chunk.slice(lineEnd + 1) : ''
    const end = rest.search(/^## /m)
    return (end >= 0 ? rest.slice(0, end) : rest).replace(/^\n+/, '').trim()
  })
}

function confidenceRank(value) {
  if (value === 'high') return 3
  if (value === 'medium') return 2
  return 1
}

/**
 * 装配研究稿的结论部分：全部来自已提炼的信息表（findings），不新增事实。
 * 这正是工作台「资料 → 结论 → 研究稿」链条里已经算好的东西，不再让模型重写一遍 JSON。
 */
export function buildDraftMeta({ project, topic, goal, sections, findings, gaps }) {
  const rows = Array.isArray(findings) ? findings.filter((row) => text(row.statement)) : []
  const active = (Array.isArray(sections) ? sections : []).filter((section) => section.status !== 'cut')
  const ranked = rows
    .map((row, index) => ({ row, index }))
    .sort((a, b) => confidenceRank(b.row.confidence) - confidenceRank(a.row.confidence) || a.index - b.index)
    .map((entry) => entry.row)
  const title = (
    text(goal && goal.title) ||
    text(topic && topic.question) ||
    text(project && project.title) ||
    '研究稿'
  ).slice(0, 60)
  const thesis = text((ranked[0] || rows[0] || {}).statement).slice(0, 300)
  const summary = ranked.slice(0, 6).map((row) => {
    const code = text(row.sourceCode)
    return `${text(row.statement).slice(0, 160)}${code ? ` [${code}]` : ''}`
  })
  const conclusions = ranked
    .slice(0, 12)
    .map((row) => ({
      text: text(row.statement).slice(0, 800),
      evidence: uniqueCodes([row.sourceCode]),
      confidence: pick(row.confidence, RESEARCH_CONFIDENCE, 'medium'),
      caveat: text(row.note).slice(0, 400) || (row.quoteVerified === false ? '引文未能在资料原文中逐字定位' : ''),
    }))
    .filter((row) => row.text)
  const weak = rows.filter(
    (row) => row.confidence === 'low' || row.status === '存疑' || row.quoteVerified === false,
  )
  const counter = weak.length
    ? [
        '以下结论证据较弱或存在分歧，写文案前需要复核原文：',
        '',
        ...weak.slice(0, 8).map((row) => {
          const code = text(row.sourceCode)
          const why = text(row.note) ||
            (row.quoteVerified === false ? '引文未能逐字定位' : '置信度较低')
          return `- ${text(row.statement).slice(0, 200)}${code ? ` [${code}]` : ''}：${why}`
        }),
      ].join('\n')
    : '未找到能推翻主结论的公开反例；但结论仍受资料口径、期间与样本范围限制，关键数字使用前需复核原文。'
  const openQuestions = (Array.isArray(gaps) ? gaps : [])
    .map((row) => text(row).slice(0, 300))
    .filter(Boolean)
    .slice(0, 6)
  const coverage = active.map((section) => {
    const matched = rows.filter((row) => row.sectionId === section.id)
    return {
      section: section.id,
      status: matched.length >= 2 ? 'answered' : matched.length === 1 ? 'partial' : 'missing',
      note: matched
        .slice(0, 3)
        .map((row) => text(row.statement).slice(0, 80))
        .join('；')
        .slice(0, 400),
    }
  })
  return { title, thesis, summary, conclusions, counter, openQuestions, coverage }
}

/** 由正文用到的 [Mxx] 生成引用清单；引文优先用信息表里已校验过的原文。 */
function buildDraftCitations(markdown, materials, findings) {
  const materialByCode = new Map((Array.isArray(materials) ? materials : []).map((row) => [codeOf(row.code), row]))
  const quoteByCode = new Map()
  for (const row of Array.isArray(findings) ? findings : []) {
    const code = codeOf(row.sourceCode)
    if (!code || !text(row.quote) || quoteByCode.has(code)) continue
    quoteByCode.set(code, text(row.quote).slice(0, 2000))
  }
  return auditCitations(markdown, materials)
    .used.filter((code) => materialByCode.has(code))
    .map((code) => ({
      code,
      title: text(materialByCode.get(code).title),
      url: text(materialByCode.get(code).url),
      quote: quoteByCode.get(code) || '',
    }))
}

/** 装配研究稿 Markdown：摘要 → 主结论 → 逐节正文 → 结论清单 → 数据速览 → 反方 → 未解问题（引用清单最后追加）。 */
export function buildDraftMarkdown({ meta, plans, bodies, findings }) {
  const parts = [`# ${meta.title || '研究稿'}`, '']
  if (meta.summary && meta.summary.length) {
    parts.push('## 摘要', '')
    meta.summary.forEach((row, index) => parts.push(`${index + 1}. ${row}`))
    parts.push('')
  }
  if (meta.thesis) parts.push('## 主结论', '', meta.thesis, '')
  if (Array.isArray(plans) && plans.length) {
    plans.forEach((plan, index) => {
      parts.push(`## ${index + 1}. ${plan.title}`, '', (bodies && bodies[index]) || '（本节没有生成正文）', '')
    })
  } else if (bodies && bodies[0]) {
    parts.push('## 论证', '', bodies[0], '')
  }
  if (meta.conclusions && meta.conclusions.length) {
    parts.push('## 结论清单', '')
    for (const row of meta.conclusions) {
      const codes = row.evidence.length ? ` [${row.evidence.join('、')}]` : ''
      const caveat = row.caveat ? `（边界：${row.caveat}）` : ''
      parts.push(`- ${row.text}${codes}｜置信度：${row.confidence}${caveat}`)
    }
    parts.push('')
  }
  const rows = Array.isArray(findings) ? findings : []
  const points = rows.filter((row) => row.metric && (row.value || row.quote)).slice(0, 12)
  if (points.length) {
    parts.push('## 数据速览', '', '| 指标 | 数值 | 期间 | 口径/备注 | 来源 |', '|---|---|---|---|---|')
    for (const row of points) {
      const value = [row.value, row.unit].filter(Boolean).join('')
      parts.push(
        `| ${row.metric} | ${value} | ${row.period || ''} | ${text(row.note).replace(/\|/g, '／') || '—'} | ${row.sourceCode || ''} |`,
      )
    }
    parts.push('')
  }
  if (meta.counter) parts.push('## 反方与边界', '', meta.counter, '')
  if (meta.openQuestions && meta.openQuestions.length) {
    parts.push('## 未解问题', '', ...meta.openQuestions.map((row) => `- ${row}`), '')
  }
  return parts.join('\n').replace(/\n{3,}/g, '\n\n').trim()
}

function appendCitations(markdown, citations) {
  if (!citations.length) return markdown
  const lines = [markdown, '', '## 引用清单', '']
  for (const row of citations) lines.push(`- **${row.code}** ${row.title}${row.url ? ` ${row.url}` : ''}`)
  return lines.join('\n').trim()
}

/**
 * 写本地文件并组装返回体。正文、结论、引用都已在前面算好，这里只做收尾。
 */
async function finishDraft(options) {
  const {
    project,
    roots,
    request,
    research,
    feedback,
    materials,
    findings,
    meta,
    markdown,
    warnings,
    model,
    provider,
    promptVersion,
    plans,
    selectionFallback,
    replyPrefix,
  } = options
  const audit = auditCitations(markdown, materials)
  if (audit.unsupported.length) {
    warnings.push(`研究稿引用了并不存在的资料编号：${audit.unsupported.join('、')}，已从引用清单剔除`)
  }
  const citations = buildDraftCitations(markdown, materials, findings)
  const fullMarkdown = appendCitations(markdown, citations)
  const contentChars = fullMarkdown.replace(/\s+/g, '').length
  const currentVersion = research && research.draft && text(research.draft.markdown)
    ? (Array.isArray(research.draft.rounds) ? research.draft.rounds.length : 0) + 1
    : 0
  const roundNo = currentVersion + 1
  const startedAt = new Date().toISOString()
  const deep = Array.isArray(plans) && plans.length > 0
  const draft = {
    title: meta.title,
    thesis: meta.thesis,
    markdown: fullMarkdown,
    conclusions: meta.conclusions,
    citations,
    openQuestions: meta.openQuestions,
    coverage: meta.coverage,
    change: feedback ? '按反馈修订研究稿' : deep ? '首版（深入版分节生成）' : '首版',
    reply: `${replyPrefix ? `${replyPrefix}，` : ''}正文约 ${contentChars} 字${warnings.length ? `；${warnings[0]}` : ''}`,
    at: startedAt,
    model,
    promptVersion,
    mode: feedback ? 'refine' : 'fresh',
    feedback,
    baseRoundNo: feedback ? currentVersion : 0,
  }
  let draftFile = ''
  let conclusionFile = ''
  try {
    const fileRow = fileProject(project, roots, request.folder)
    draftFile = await writeDraftFile(fileRow, draft, roundNo)
    conclusionFile = await writeConclusionFile(fileRow, draft)
  } catch (err) {
    warnings.push(`本地文件写入失败：${err.message || err}`)
  }
  return {
    draft: { ...draft, file: draftFile, conclusionFile },
    warnings,
    roundNo,
    sections: deep ? plans.length : 0,
    chars: contentChars,
    deep,
    model,
    provider,
    selectionFallback: Boolean(selectionFallback),
    promptVersion,
    mode: draft.mode,
    at: startedAt,
  }
}

/** 深入版：按研究大纲逐节写 Markdown 正文，不再有「规划 JSON」这一步。 */
async function researchDraftDeep(ctx, options) {
  const { project, roots, request, topic, goal, sections, findings, materials, feedback, research } = options
  const warnings = []
  const selected = sections.slice(0, DEEP_MAX_SECTIONS)
  const targetChars = Math.min(
    DEEP_SECTION_MAX,
    Math.max(DEEP_SECTION_MIN, Math.round(DEEP_TARGET_CHARS / Math.max(1, selected.length))),
  )
  const plans = selected.map((section, index) => ({
    sectionId: section.id,
    q: `Q${index + 1}`,
    title: text(section.title).slice(0, 120) || `第 ${index + 1} 节`,
    focus: text(section.note) || text(section.title),
    targetChars,
  }))
  if (plans.length < 6) {
    warnings.push(`深入版按 ${plans.length} 节生成，建议研究大纲有 6—10 节，才容易写满 ${DEEP_TARGET_CHARS} 字`)
  }
  if (sections.length > DEEP_MAX_SECTIONS) {
    warnings.push(`研究大纲超过 ${DEEP_MAX_SECTIONS} 节，深入版只生成前 ${DEEP_MAX_SECTIONS} 节`)
  }
  const templates = await loadPromptTemplates('research-draft-section')
  const previousBodies = feedback ? splitDeepBodies(research.draft && research.draft.markdown) : []

  // 每节一次独立调用，3 节并发：总时长约等于最慢的 2 轮，而不是逐节累加。
  // 单节失败不再让整篇白跑：失败的节留占位并给出 warning，其余节照常拼装。
  const DEEP_CONCURRENCY = 3
  const results = new Array(plans.length).fill(null)
  let nextIndex = 0
  const worker = async () => {
    while (nextIndex < plans.length) {
      const index = nextIndex
      nextIndex += 1
      const plan = plans[index]
      const sectionFindings = findings.filter((row) => row.sectionId === plan.sectionId)
      const prompt = composeDraftSectionPrompt(templates, {
        topic,
        goal,
        section: plan,
        findings: sectionFindings.length ? sectionFindings : findings,
        sections,
        materials,
        previous: previousBodies[index] || '',
        feedback,
      })
      try {
        const result = await callModelWithBudgetRetry(ctx, {
          system: prompt.system,
          user: prompt.user,
          temperature: 0.35,
          reasoningEffort: 'high',
          timeoutMs: CALL_TIMEOUT,
          selection: request.selection,
          // 并发调用各自独立会话，避免同一个 session 被同时写入
          sessionId: `finance-media-desk-draft-deep-${index + 1}-${randomUUID()}`,
        })
        const body = normalizeProse(result.text)
        if (!body) throw fail(502, '模型没有返回正文')
        results[index] = {
          body,
          model: result.model || '',
          provider: result.provider || '',
          selectionFallback: Boolean(result.selectionFallback),
        }
      } catch (err) {
        results[index] = { error: err }
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(DEEP_CONCURRENCY, plans.length) }, () => worker()))

  const bodies = []
  const failed = []
  let modelUsed = ''
  let providerUsed = ''
  let selectionFallback = false
  for (let index = 0; index < results.length; index += 1) {
    const row = results[index]
    const plan = plans[index]
    if (row && row.body) {
      bodies.push(row.body)
      const bodyChars = row.body.replace(/\s+/g, '').length
      if (bodyChars < plan.targetChars * 0.55) {
        warnings.push(
          `第 ${index + 1} 节正文约 ${bodyChars} 字，低于目标 ${plan.targetChars} 字；可换一个更擅长长文的模型重试`,
        )
      }
      modelUsed = row.model || modelUsed
      providerUsed = row.provider || providerUsed
      selectionFallback = selectionFallback || row.selectionFallback
    } else {
      failed.push(index)
      const message = row && row.error ? String(row.error.message || row.error) : '未知错误'
      warnings.push(`第 ${index + 1} 节（${plan.title}）生成失败：${message}`)
      bodies.push(`（本节生成失败：${message}。可以单独重跑这一节，或降低推理强度后重试。）`)
    }
  }
  if (failed.length === plans.length) {
    const firstError = results.find((row) => row && row.error)
    throw fail(502, '深入版各节都没有生成成功', {
      detail: firstError ? String(firstError.error.detail || firstError.error.message || '') : '',
      warnings,
    })
  }
  if (failed.length) {
    warnings.unshift(`有 ${failed.length} 节生成失败，其余 ${plans.length - failed.length} 节已拼成研究稿`)
  }
  const meta = buildDraftMeta({
    project,
    topic,
    goal,
    sections,
    findings,
    gaps: (research.outline && research.outline.gaps) || [],
  })
  const markdown = buildDraftMarkdown({ meta, plans, bodies, findings })
  const bodyChars = markdown.replace(/\s+/g, '').length
  if (bodyChars < 15000) {
    warnings.push(
      `深入版目标约 ${DEEP_TARGET_CHARS} 字，本次正文约 ${bodyChars} 字；可能是所选模型写长文偏短，换一个更擅长长文的模型重试会更接近目标`,
    )
  }
  return finishDraft({
    project,
    roots,
    request,
    research,
    feedback,
    materials,
    findings,
    meta,
    markdown,
    warnings,
    model: modelUsed,
    provider: providerUsed,
    promptVersion: templates.version,
    plans,
    selectionFallback,
    replyPrefix: `深入版按 ${plans.length} 节生成`,
  })
}

/**
 * 生成 / 按反馈修订研究稿。产出是研究备忘（结论 + 证据 + 引用），不是口播稿。
 * 深度：brief / normal 一次写成 Markdown 正文；deep 按大纲逐节写 Markdown 正文。
 * @param {{projectId: string, topic?: object, goal?: object, sections?: object[], materials?: object[], findings?: object[], feedback?: string, depth?: string, selection?: object, folder?: string}} request
 */
export async function researchDraft(ctx, store, request) {
  const { project, roots } = await readProject(store, request.projectId)
  const { research, sections, topic, goal } = sectionInputs(project, request)
  const materials = materialInputs(project, request)
  const findings = Array.isArray(request.findings) ? request.findings : research.findings || []
  const feedback = text(request.feedback)
  if (!sections.filter((section) => section.status !== 'cut').length) throw fail(400, '先在研究大纲里加几个小节')
  if (!findings.length) throw fail(422, '先做一次资料提炼，有结论和引用之后才能写研究稿')
  const previous = feedback ? research.draft : null
  if (feedback && !text(previous && previous.markdown)) throw fail(400, '还没有上一版研究稿，先直接生成一版再按反馈修改')
  const activeSections = sections.filter((section) => section.status !== 'cut')
  const depth = ['brief', 'normal', 'deep'].includes(request.depth) ? request.depth : 'normal'
  if (depth === 'deep') {
    return researchDraftDeep(ctx, {
      project,
      roots,
      request,
      topic,
      goal,
      sections: activeSections,
      findings,
      materials,
      feedback,
      research,
    })
  }
  const templates = await loadPromptTemplates('research-draft')
  const previousBody = previous ? extractDraftBody(previous.markdown) : ''
  const prompt = composeResearchDraftPrompt(templates, {
    topic,
    goal,
    sections: activeSections,
    findings,
    materials,
    previous: previousBody ? { markdown: previousBody } : null,
    feedback,
    depth,
  })
  const result = await callModelWithBudgetRetry(ctx, {
    system: prompt.system,
    user: prompt.user,
    temperature: 0.35,
    reasoningEffort: 'high',
    timeoutMs: CALL_TIMEOUT,
    selection: request.selection,
  })
  const body = normalizeProse(result.text)
  if (!body) throw fail(502, '模型没有返回研究稿正文')
  const meta = buildDraftMeta({
    project,
    topic,
    goal,
    sections: activeSections,
    findings,
    gaps: (research.outline && research.outline.gaps) || [],
  })
  const markdown = buildDraftMarkdown({ meta, bodies: [body], findings })
  return finishDraft({
    project,
    roots,
    request,
    research,
    feedback,
    materials,
    findings,
    meta,
    markdown,
    warnings: [],
    model: result.model || '',
    provider: result.provider || '',
    promptVersion: prompt.version,
    plans: null,
    selectionFallback: result.selectionFallback,
    replyPrefix: '',
  })
}
