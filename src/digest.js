// 长资料摘要：全文分段精读 → 各段备忘 → 整份摘要卡片（含结论与数据指向）。
// 摘要卡片写在原文件旁边（<文件>.摘要.json），state 里只保留 summary / keyPoints / 小元数据。
// 研究提炼时先用摘要卡片挑选分段，再只精读被选中的分段（见 research.js）。
import { randomUUID } from 'node:crypto'
import { writeFile } from 'node:fs/promises'
import { callModelStructured } from './ai.js'
import { DIGEST_REDUCE_CONTRACT, DIGEST_SEGMENT_CONTRACT } from './contracts.js'
import {
  composeDigestReducePrompt,
  composeDigestSegmentPrompt,
  loadPromptTemplates,
} from './prompts.js'
import {
  materialDigestPath,
  readFullMaterialText,
  readMaterialDigest,
} from './research-folder.js'

export const DIGEST_SEGMENT_CHARS = 60000
export const MAX_DIGEST_SEGMENTS = 20
export const DIGEST_MIN_CHARS = 20000
const CALL_TIMEOUT = 300000

const fail = (status, message, extra) => Object.assign(new Error(message), { status }, extra || {})

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)

const text = (value) => (typeof value === 'string' ? value.trim() : '')

/**
 * 按段落边界切分长文，返回带 start/end 的分段。
 * 最多 maxSegments 段；超出部分不并入最后一段（否则单段会大到超出模型上下文），
 * 而是通过返回数组上的 `truncated / coveredChars / totalChars` 标记告诉调用方。
 */
export function splitTextSegments(source, maxChars = DIGEST_SEGMENT_CHARS, maxSegments = MAX_DIGEST_SEGMENTS) {
  const value = String(source || '')
  const limit = Math.max(2000, Number(maxChars) || DIGEST_SEGMENT_CHARS)
  const cap = Math.max(1, Number(maxSegments) || MAX_DIGEST_SEGMENTS)
  const segments = []
  let start = 0
  while (start < value.length && segments.length < cap) {
    let end = Math.min(start + limit, value.length)
    if (end < value.length) {
      const slice = value.slice(start, end)
      const lastBlank = slice.lastIndexOf('\n\n')
      const lastLine = slice.lastIndexOf('\n')
      const cut = lastBlank > limit * 0.5 ? lastBlank : lastLine > limit * 0.6 ? lastLine : -1
      if (cut > 0) end = start + cut + 1
    }
    segments.push({
      index: segments.length + 1,
      start,
      end,
      chars: end - start,
      title: guessSegmentTitle(value.slice(start, end)),
    })
    start = end
  }
  segments.coveredChars = start
  segments.totalChars = value.length
  segments.truncated = start < value.length
  return segments
}

/** 用第一处标题/编号/首行给分段起一个临时名字（模型会再给正式 title）。 */
export function guessSegmentTitle(value) {
  const lines = String(value || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 12)
  const heading =
    lines.find((line) => /^#{1,4}\s+\S/.test(line)) ||
    lines.find((line) => /^(第[一二三四五六七八九十百]+[章节部分篇]|[一二三四五六七八九十]+、)/.test(line))
  if (heading) return heading.replace(/^#{1,4}\s+/, '').slice(0, 80)
  return (lines[0] || '').slice(0, 80)
}

const strList = (value, count, limit) =>
  Array.isArray(value) ? value.map((row) => text(row).slice(0, limit)).filter(Boolean).slice(0, count) : []

function normalizeDataPoint(row) {
  if (!isObject(row)) return null
  const point = {
    metric: text(row.metric).slice(0, 80),
    value: text(row.value).slice(0, 80),
    unit: text(row.unit).slice(0, 40),
    period: text(row.period).slice(0, 60),
    quote: text(row.quote).slice(0, 300),
    where: text(row.where).slice(0, 120),
    segment: Number(row.segment) || 0,
  }
  if (!point.metric && !point.value && !point.quote) return null
  return point
}

/** 规整单段备忘。 */
export function normalizeSegmentDigest(raw) {
  if (!isObject(raw)) return null
  return {
    title: text(raw.title).slice(0, 100),
    summary: text(raw.summary).slice(0, 1200),
    keyPoints: strList(raw.keyPoints, 10, 160),
    conclusions: strList(raw.conclusions, 8, 200),
    dataPoints: (Array.isArray(raw.dataPoints) ? raw.dataPoints : []).map(normalizeDataPoint).filter(Boolean).slice(0, 12),
    topics: strList(raw.topics, 12, 60),
  }
}

/** 规整整份资料的摘要卡片。 */
export function normalizeDigestOverview(raw) {
  if (!isObject(raw)) return null
  const overview = {
    title: text(raw.title).slice(0, 160),
    summary: text(raw.summary).slice(0, 2000),
    keyPoints: strList(raw.keyPoints, 16, 160),
    conclusions: strList(raw.conclusions, 10, 240),
    dataPoints: (Array.isArray(raw.dataPoints) ? raw.dataPoints : []).map(normalizeDataPoint).filter(Boolean).slice(0, 20),
    topics: strList(raw.topics, 16, 60),
    sections: strList(raw.sections, 6, 12),
  }
  if (!overview.summary && !overview.keyPoints.length && !overview.dataPoints.length) return null
  return overview
}

async function callJson(ctx, prompt, options) {
  const result = await callModelStructured(ctx, {
    system: prompt.system,
    user: prompt.user,
    temperature: options.temperature || 0.25,
    reasoningEffort: options.reasoningEffort || 'low',
    timeoutMs: CALL_TIMEOUT,
    selection: options.selection,
    // 每份资料一个独立会话：不同文件、不同轮次互不共享上下文
    sessionId: options.sessionId,
    tool: options.tool,
    label: options.label || '资料摘要',
  })
  return { parsed: result.data, used: result.used, promptVersion: prompt.version }
}

/**
 * 为一份长资料生成摘要卡片。
 * @param {object} ctx
 * @param {object} project
 * @param {object} material
 * @param {{goal?: object, selection?: object, force?: boolean}} [options]
 */
export async function buildMaterialDigest(ctx, project, material, options = {}) {
  const row = material || {}
  // 一份资料 = 一个独立对话；分段备忘与归并都只在这份资料的会话里完成
  const conversationId = `finance-media-desk-digest-${String(row.id || 'mat').slice(0, 28)}-${randomUUID()}`
  const full = await readFullMaterialText(project, row)
  if (full.text.trim().length < 40) throw fail(422, '这份资料没有可读正文，无法生成摘要')
  const segments = splitTextSegments(full.text)
  if (!segments.length) throw fail(422, '这份资料没有可切分的正文')

  const segmentTemplates = await loadPromptTemplates('research-digest')
  const segmentDigests = []
  const warnings = []
  if (segments.truncated) {
    warnings.push(
      `文件共 ${segments.totalChars} 字，摘要只覆盖前 ${segments.coveredChars} 字（超过 ${MAX_DIGEST_SEGMENTS} 段上限；其余可在「看正文」阅读）`,
    )
  }
  let segmentVersion = ''
  let usedModel = ''
  let usedProvider = ''
  for (const segment of segments) {
    const segmentText = full.text.slice(segment.start, segment.end)
    const prompt = composeDigestSegmentPrompt(segmentTemplates, {
      material: row,
      goal: options.goal,
      index: segment.index,
      total: segments.length,
      start: segment.start,
      end: segment.end,
      text: segmentText,
    })
    segmentVersion = prompt.version
    try {
      const result = await callJson(ctx, prompt, {
        temperature: 0.25,
        selection: options.selection,
        sessionId: conversationId,
        tool: DIGEST_SEGMENT_CONTRACT,
        label: `第 ${segment.index} 段摘要`,
      })
      const normalized = normalizeSegmentDigest(result.parsed)
      usedModel = result.used.model || usedModel
      usedProvider = result.used.provider || usedProvider
      segmentDigests.push({
        index: segment.index,
        start: segment.start,
        end: segment.end,
        chars: segment.chars,
        title: (normalized && normalized.title) || segment.title || `第 ${segment.index} 段`,
        summary: (normalized && normalized.summary) || '',
        keyPoints: (normalized && normalized.keyPoints) || [],
        conclusions: (normalized && normalized.conclusions) || [],
        dataPoints: (normalized && normalized.dataPoints) || [],
        topics: (normalized && normalized.topics) || [],
        status: 'ok',
      })
    } catch (err) {
      warnings.push(`第 ${segment.index} 段摘要失败：${err.message || err}`)
      segmentDigests.push({
        index: segment.index,
        start: segment.start,
        end: segment.end,
        chars: segment.chars,
        title: segment.title || `第 ${segment.index} 段`,
        summary: '',
        keyPoints: [],
        conclusions: [],
        dataPoints: [],
        topics: [],
        status: 'failed',
      })
    }
  }

  let overview = null
  let overviewVersion = ''
  if (segmentDigests.length === 1) {
    const only = segmentDigests[0]
    overview = {
      title: only.title,
      summary: only.summary || only.keyPoints.join('；') || full.text.slice(0, 240),
      keyPoints: only.keyPoints,
      conclusions: only.conclusions,
      dataPoints: only.dataPoints,
      topics: only.topics,
      sections: [],
    }
  } else {
    const reduceTemplates = await loadPromptTemplates('research-digest-reduce')
    const prompt = composeDigestReducePrompt(reduceTemplates, { material: row, segments: segmentDigests })
    overviewVersion = prompt.version
    try {
      const result = await callJson(ctx, prompt, {
        temperature: 0.2,
        selection: options.selection,
        sessionId: conversationId,
        tool: DIGEST_REDUCE_CONTRACT,
        label: '整份资料摘要',
      })
      overview = normalizeDigestOverview(result.parsed)
      usedModel = result.used.model || usedModel
      usedProvider = result.used.provider || usedProvider
    } catch (err) {
      warnings.push(`整份资料摘要失败：${err.message || err}`)
    }
  }
  if (!overview) {
    const merged = segmentDigests.filter((segment) => segment.summary)
    overview = {
      title: (merged[0] && merged[0].title) || text(row.title) || '资料摘要',
      summary: merged.map((segment) => `${segment.title}：${segment.summary}`).join('\n').slice(0, 2000),
      keyPoints: merged.flatMap((segment) => segment.keyPoints).slice(0, 12),
      conclusions: merged.flatMap((segment) => segment.conclusions).slice(0, 8),
      dataPoints: merged.flatMap((segment) => segment.dataPoints).slice(0, 16),
      topics: merged.flatMap((segment) => segment.topics).slice(0, 12),
      sections: [],
    }
    warnings.push('已用各段备忘直接拼出摘要，未做整份归并')
  }

  const at = new Date().toISOString()
  const digest = {
    at,
    conversation: conversationId,
    model: usedModel,
    provider: usedProvider,
    promptVersion: segmentVersion || overviewVersion || '',
    chars: full.text.length,
    coveredChars: segments.coveredChars || full.text.length,
    totalChars: segments.totalChars || full.text.length,
    truncated: Boolean(segments.truncated),
    segmentChars: DIGEST_SEGMENT_CHARS,
    source: full.source ? 'local' : 'excerpt',
    segments: segmentDigests,
    overview,
  }
  const abs = materialDigestPath(project, row)
  let sidecar = ''
  if (abs) {
    try {
      await writeFile(abs, `${JSON.stringify(digest, null, 2)}\n`, 'utf8')
      sidecar = String(row.file || '') ? `${row.file}.摘要.json` : ''
    } catch (err) {
      warnings.push(`摘要文件写入失败：${err.message || err}`)
    }
  }
  const patch = {
    summary: overview.summary,
    keyPoints: overview.keyPoints,
    chars: full.text.length,
    digest: {
      at,
      model: usedModel,
      promptVersion: digest.promptVersion,
      segments: segmentDigests.length,
      chars: full.text.length,
      covered: segments.coveredChars || full.text.length,
      total: segments.totalChars || full.text.length,
      sidecar,
      status: warnings.length && !overview.summary ? 'partial' : 'ok',
    },
  }
  return { digest, patch, sidecar, warnings, segments: segmentDigests.length, chars: full.text.length }
}

/** 批量读取资料的摘要卡片（有摘要的才返回）。 */
export async function loadMaterialDigests(project, materials) {
  const rows = []
  for (const material of Array.isArray(materials) ? materials : []) {
    const digest = await readMaterialDigest(project, material)
    if (!digest || !isObject(digest.overview)) continue
    if (!Array.isArray(digest.segments) || !digest.segments.length) continue
    rows.push({ material, digest })
  }
  return rows
}

/**
 * 没有摘要的长资料：按关键词做确定性分段检索，只取最相关的少量片段（不再整段截前 12k）。
 * @param {string} fullText
 * @param {string} focusText 本轮要回答的问题/检索词/小节标题
 * @param {{maxSegments?: number, windowChars?: number}} [options]
 * @returns {{text: string, segmentIndex: number, title: string, score: number}[]}
 */
export function pickRelevantSegments(fullText, focusText, options = {}) {
  const maxSegments = Number(options.maxSegments) || 2
  const windowChars = Number(options.windowChars) || 4000
  const text = String(fullText || '')
  if (!text.trim()) return []
  const keywords = Array.from(
    new Set(
      String(focusText || '')
        .split(/[\s,，。；;、:：!！?？()（）\[\]【】"'“”‘’/\\|+\-]+/)
        .map((row) => row.trim())
        .filter((row) => row.length >= 2 && row.length <= 24),
    ),
  ).slice(0, 30)
  const segments = splitTextSegments(text, 60000, 20)
  const scored = segments.map((segment) => {
    const body = text.slice(segment.start, segment.end)
    let score = 0
    for (const keyword of keywords) {
      let index = body.indexOf(keyword)
      let hits = 0
      while (index >= 0 && hits < 20) {
        hits += 1
        score += 1
        index = body.indexOf(keyword, index + keyword.length)
      }
    }
    return { segment, score }
  })
  scored.sort((a, b) => b.score - a.score || a.segment.index - b.segment.index)
  const picked = []
  for (const row of scored) {
    if (picked.length >= maxSegments) break
    if (row.score === 0 && picked.length) continue
    const body = text.slice(row.segment.start, row.segment.end)
    let snippet = ''
    const hit = keywords.find((keyword) => body.includes(keyword))
    if (hit) {
      const at = body.indexOf(hit)
      const start = Math.max(0, at - Math.floor(windowChars / 2))
      snippet = body.slice(start, start + windowChars)
    } else {
      snippet = body.slice(0, windowChars)
    }
    picked.push({
      text: snippet,
      segmentIndex: row.segment.index,
      title: row.segment.title,
      score: row.score,
    })
  }
  return picked
}

/**
 * 规整「按摘要挑分段」的模型输出。
 * @returns {{selections: {code: string, segments: number[], why: string}[], readAll: string[], gaps: string[]}}
 */
export function normalizeSelectionResult(raw, context = {}) {
  const digests = Array.isArray(context.digests) ? context.digests : []
  const allowed = new Map(digests.map((row) => [text(row.material && row.material.code).toUpperCase(), row]))
  const empty = { selections: [], readAll: [], gaps: [] }
  if (!isObject(raw)) return empty
  const selections = []
  for (const row of Array.isArray(raw.selections) ? raw.selections : []) {
    if (!isObject(row)) continue
    const code = text(row.source).replace(/[^A-Za-z0-9]/g, '').toUpperCase()
    const entry = allowed.get(code)
    if (!entry) continue
    const total = Array.isArray(entry.digest.segments) ? entry.digest.segments.length : 0
    const segments = []
    for (const value of Array.isArray(row.segments) ? row.segments : []) {
      const index = Number(value)
      if (!Number.isInteger(index) || index < 1 || index > total) continue
      if (!segments.includes(index)) segments.push(index)
      if (segments.length >= 3) break
    }
    if (!segments.length) continue
    selections.push({ code, segments, why: text(row.why).slice(0, 160) })
    if (selections.length >= 12) break
  }
  const readAll = []
  for (const value of Array.isArray(raw.readAll) ? raw.readAll : []) {
    const code = text(value).replace(/[^A-Za-z0-9]/g, '').toUpperCase()
    if (allowed.has(code) && !readAll.includes(code)) readAll.push(code)
    if (readAll.length >= 6) break
  }
  const gaps = Array.isArray(raw.gaps)
    ? raw.gaps.map((row) => text(row).slice(0, 300)).filter(Boolean).slice(0, 6)
    : []
  return { selections, readAll, gaps }
}

/**
 * 按挑选结果取要精读的正文：只读被选中的分段，或读取整份短资料。
 * @returns {Promise<{entries: {material: object, text: string, truncated: boolean}[], picked: object, usedChars: number}>}
 */
export async function buildSelectedEntries(project, materials, digests, selection, options = {}) {
  const totalBudget = Number(options.budget) || 60000
  const perMaterial = Number(options.perMaterial) || 26000
  const byCode = new Map((Array.isArray(materials) ? materials : []).map((row) => [text(row.code).toUpperCase(), row]))
  const digestByCode = new Map(digests.map((row) => [text(row.material.code).toUpperCase(), row]))
  const readAll = new Set(Array.isArray(selection && selection.readAll) ? selection.readAll : [])
  const picks = Array.isArray(selection && selection.selections) ? selection.selections : []
  const entries = []
  let usedChars = 0
  let pickedSegments = 0

  // 整份精读的短资料优先
  for (const code of readAll) {
    if (usedChars >= totalBudget) break
    const material = byCode.get(code)
    if (!material) continue
    const full = await readFullMaterialText(project, material)
    const budget = Math.min(perMaterial, totalBudget - usedChars)
    const body = full.text.trim().slice(0, budget)
    if (body.length < 20) continue
    entries.push({ material, text: body, truncated: full.text.length > body.length })
    usedChars += body.length
  }

  // 按分段精读
  for (const pick of picks) {
    if (usedChars >= totalBudget) break
    if (readAll.has(pick.code)) continue
    const material = byCode.get(pick.code)
    const digest = digestByCode.get(pick.code)
    if (!material || !digest) continue
    const full = await readFullMaterialText(project, material)
    if (!full.text) continue
    const pieces = []
    for (const index of pick.segments) {
      const segment = digest.digest.segments.find((row) => Number(row.index) === Number(index))
      if (!segment) continue
      const start = Number(segment.start) || 0
      const end = Number(segment.end) || 0
      if (end <= start) continue
      pieces.push(`--- 第 ${segment.index} 段：${String(segment.title || '').slice(0, 80)} ---\n${full.text.slice(start, end)}`)
      pickedSegments += 1
    }
    if (!pieces.length) continue
    let body = pieces.join('\n\n')
    const budget = Math.min(perMaterial, totalBudget - usedChars)
    if (body.length > budget) body = body.slice(0, budget)
    entries.push({ material, text: body, truncated: true })
    usedChars += body.length
  }

  return {
    entries,
    picked: { selections: picks.length, readAll: readAll.size, segments: pickedSegments },
    usedChars,
  }
}
