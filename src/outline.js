// 大纲阶段（0.7.0）：从选题 + 少量参考资料直接梳理出本期视频大纲。
// 这里不碰研究资料库：参考资料只是用户手填的链接 / 摘抄 / 备注；
// 大纲是文案阶段唯一的结构来源（文案不再自己生成口播大纲）。
import { randomUUID } from 'node:crypto'
import { callModelStructured, fetchSource } from './ai.js'
import { composeEpisodeOutlinePrompt, loadPromptTemplates } from './prompts.js'
import { EPISODE_OUTLINE_CONTRACT } from './contracts.js'
import { readProject } from './research.js'
import { SCRIPT_SECTION_KINDS, SCRIPT_SECTION_STATUS } from './schema.js'

const MAX_OUTLINE_SECTIONS = 9
const OUTLINE_TIMEOUT = 180000
const OUTLINE_MAX_TOKENS = 16000
const MAX_REF_TEXT = 8000

const fail = (status, message, extra) => Object.assign(new Error(message), { status }, extra || {})
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)
const text = (value) => (typeof value === 'string' ? value.trim() : '')

function pick(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback
}

/** 去掉空白与标点，用于新旧大纲按标题对齐小节 id（改大纲不丢已经写的稿）。 */
function normalizeSectionTitle(value) {
  return text(value).replace(/[\s，。！？；：、,.!?;:（）()【】[\]「」“”"'·\-—_/\\]+/g, '')
}

/** 把模型给的参考编号（可能数组、也可能是「R01、R03」字符串）压成 Rxx 清单。 */
export function normalizeOutlineRefCodes(value) {
  const rows = Array.isArray(value)
    ? value
    : typeof value === 'string' && value.trim()
      ? [value]
      : []
  const out = []
  for (const row of rows) {
    for (const token of String(row || '').split(/[、,，;；\s]+/)) {
      const code = token.trim().replace(/^\[|\]$/g, '').toUpperCase()
      if (/^R\d{1,3}$/.test(code) && !out.includes(code)) out.push(code)
    }
  }
  return out.slice(0, 12)
}

/**
 * 把模型输出规整成本期大纲；同标题沿用上一稿的小节 id，已经写的逐节稿不会挂空。
 * @returns {{thesis: string, hook: string, sections: object[], reply: string, change: string}|null}
 */
export function normalizeOutlineResult(raw, previousSections = []) {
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
      targetChars: Math.max(0, Math.min(20000, Math.round(Number(row.targetChars) || 0))),
      kind: pick(row.kind, SCRIPT_SECTION_KINDS, 'question'),
      status: matched && SCRIPT_SECTION_STATUS.includes(matched.status) ? matched.status : 'open',
      refs: normalizeOutlineRefCodes(row.refs),
    })
    if (sections.length >= MAX_OUTLINE_SECTIONS) break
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

/** 参考资料编号：按顺序 R01、R02…（不落库，只用于提示词与界面展示）。 */
export function outlineRefCode(index) {
  return `R${String(index + 1).padStart(2, '0')}`
}

/** 生成 / 按反馈修订本期大纲。 */
export async function outlineGenerate(ctx, store, request) {
  const { project } = await readProject(store, request.projectId)
  const outline = project.stages.outline || {}
  const topic = isObject(request.topic) ? request.topic : project.stages.topic || {}
  const previousSections = Array.isArray(request.sections) ? request.sections : Array.isArray(outline.sections) ? outline.sections : []
  const refs = Array.isArray(request.refs) ? request.refs : Array.isArray(outline.refs) ? outline.refs : []
  const feedback = text(request.feedback)
  const targetMinutes = Number(request.targetMinutes) || Number(project.stages.script && project.stages.script.targetMinutes) || 0

  const hasTopic = Boolean(topic && ['event', 'question', 'angle', 'hook', 'conclusion'].some((key) => text(topic[key]))) || Boolean(text(project.title))
  const hasRefs = refs.some((ref) => text(ref && (ref.title || ref.text || ref.url)))
  if (!hasTopic && !hasRefs && !previousSections.length) {
    throw fail(400, '先把选题写出来，或者在大纲里加几条参考资料，再让 AI 梳理大纲')
  }
  if (feedback && !previousSections.length) {
    throw fail(400, '还没有大纲可以按反馈修改；先让 AI 出一版或手写小节')
  }

  const drafts = Array.isArray(project.stages.script && project.stages.script.drafts) ? project.stages.script.drafts : []
  const previousForPrompt = previousSections.map((section) => {
    const draft = drafts.find((row) => row && row.outlineId === section.id)
    return {
      ...section,
      draftPreview: draft ? String(draft.text || '').replace(/\s+/g, ' ').slice(0, 160) : '',
    }
  })
  const templates = await loadPromptTemplates('outline')
  const prompt = composeEpisodeOutlinePrompt(templates, {
    topic: { ...(topic || {}), title: project.title || '' },
    targetMinutes,
    refs,
    previous: previousSections.length ? { ...outline, sections: previousForPrompt } : null,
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
    tool: EPISODE_OUTLINE_CONTRACT,
    textOnly: true,
    label: '大纲',
  })
  const result = normalizeOutlineResult(parsed, previousSections)
  if (!result) throw fail(502, '模型没有产出有效的大纲')
  // 参考编号只保留真实存在的 Rxx，避免把模型编的编号显示成「应挂参考」。
  const validCodes = new Set(refs.map((row, index) => outlineRefCode(index)))
  let droppedRefs = 0
  for (const section of result.sections) {
    const kept = section.refs.filter((code) => validCodes.has(code))
    droppedRefs += section.refs.length - kept.length
    section.refs = kept
  }
  return {
    outline: {
      ...result,
      at: startedAt,
      model: used ? used.model : '',
      promptVersion: prompt.version,
      feedback,
      mode: feedback ? 'refine' : 'fresh',
    },
    droppedRefs,
    model: used ? used.model : '',
    provider: used ? used.provider : '',
    selectionFallback: Boolean(used && used.selectionFallback),
    promptVersion: prompt.version,
    mode: feedback ? 'refine' : 'fresh',
    at: startedAt,
  }
}

/**
 * 抓取一条参考链接的正文，供用户确认后存成参考资料。
 * 只用于「大纲 + 轻量参考资料」，不落盘、不建资料库。
 */
export async function outlineFetchRef(ctx, request) {
  const url = text(request && request.url)
  if (!url) throw fail(400, '先填一个链接')
  if (!/^https?:\/\//i.test(url)) throw fail(400, '只支持 http / https 链接')
  const result = await fetchSource(ctx, url)
  if (!result || result.ok !== true || !text(result.text)) {
    throw fail(502, `抓取失败：${(result && result.error) || '正文为空'}`)
  }
  const body = String(result.text || '').slice(0, MAX_REF_TEXT)
  return {
    ok: true,
    url: result.url || url,
    title: text(result.title).slice(0, 200) || url,
    text: body,
    chars: body.length,
    truncated: Boolean(result.truncated),
    via: result.via || '',
  }
}
