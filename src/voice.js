// 配音阶段的 Host 纯逻辑：把逐节文案整理成可录制的配音稿、估算时长、记录稿件指纹。
// 文件写入在 episode-folder.js；这里不碰文件系统，方便单测。
import { createHash } from 'node:crypto'
import { charCount, estimateSeconds, spokenText } from './text.js'

const fail = (status, message) => Object.assign(new Error(message), { status })
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)
const text = (value) => (typeof value === 'string' ? value.trim() : '')

export const DEFAULT_RATE = 245
export const MIN_RATE = 120
export const MAX_RATE = 400

function rateOf(value) {
  const rate = Number(value)
  return Number.isFinite(rate) && rate >= MIN_RATE && rate <= MAX_RATE ? Math.round(rate) : DEFAULT_RATE
}

function pad(value) {
  return String(value).padStart(2, '0')
}

/** 版本号用本地时间，方便创作者对照录音日期：v-20261128-1630。 */
export function voiceVersion(date = new Date()) {
  return `v-${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}`
}

/** 指纹只算“要读出来的字”：只改引用标记或 Markdown 不应让录音作废。 */
export function scriptFingerprint(sections) {
  const hash = createHash('sha1')
  for (const section of sections || []) {
    hash.update(String(section.id || ''))
    hash.update('\u0000')
    hash.update(String(section.text || ''))
    hash.update('\u0000')
  }
  return hash.digest('hex').slice(0, 12)
}

/**
 * 当前配音稿的小节：
 * - 优先用文案大纲里未删除的小节 + 逐节稿；
 * - 没有大纲时退回 0.4.x 的 parts；
 * - 未挂到大纲的逐节稿单独计数（不读进配音稿，避免录到已经改题放弃的内容）。
 */
export function projectScriptSections(project) {
  const script = project && project.stages ? project.stages.script : null
  if (!script) return { sections: [], orphanDrafts: 0, source: '' }
  const outline = isObject(script.outline) ? script.outline : {}
  const rawSections = Array.isArray(outline.sections) ? outline.sections : []
  const active = rawSections.filter((section) => section && section.status !== 'cut')
  if (active.length) {
    const drafts = Array.isArray(script.drafts) ? script.drafts : []
    const ids = new Set(active.map((section) => section.id))
    const sections = active.map((section, index) => {
      const draft = drafts.find((row) => row && row.outlineId === section.id)
      const raw = draft && typeof draft.text === 'string' ? draft.text : ''
      const clean = spokenText(raw)
      return {
        id: String(section.id || `section-${index + 1}`),
        index,
        title: text(section.title) || `第 ${index + 1} 节`,
        kind: text(section.kind) || 'question',
        status: text(section.status) || 'open',
        brief: text(section.brief),
        keyPoints: Array.isArray(section.keyPoints) ? section.keyPoints.filter(Boolean) : [],
        evidence: Array.isArray(section.evidence) ? section.evidence.filter(Boolean) : [],
        targetChars: Number(section.targetChars) || 0,
        raw,
        text: clean,
        chars: charCount(clean),
        updatedAt: draft ? text(draft.updatedAt) : '',
        missing: !clean,
      }
    })
    const orphanDrafts = drafts.filter((draft) => draft && draft.text && draft.text.trim() && !ids.has(draft.outlineId)).length
    return { sections, orphanDrafts, source: 'outline' }
  }
  const parts = Array.isArray(script.parts) ? script.parts : []
  const sections = parts.map((part, index) => {
    const raw = (Array.isArray(part.paragraphs) ? part.paragraphs : [])
      .map((paragraph) => (paragraph && typeof paragraph.text === 'string' ? paragraph.text : ''))
      .filter(Boolean)
      .join('\n\n')
    const clean = spokenText(raw)
    return {
      id: `legacy-${index + 1}`,
      index,
      title: text(part.part) || `旧稿 ${index + 1}`,
      kind: 'context',
      status: 'open',
      brief: '',
      keyPoints: [],
      evidence: [],
      targetChars: 0,
      raw,
      text: clean,
      chars: charCount(clean),
      updatedAt: '',
      missing: !clean,
      legacy: true,
    }
  })
  return { sections, orphanDrafts: 0, source: 'parts' }
}

/** 配音稿：逐节干净文本 + 字数 + 预计时长 + 指纹。 */
export function composeVoiceScript(project, options = {}) {
  const { sections, orphanDrafts, source } = projectScriptSections(project)
  if (!sections.length) throw fail(400, '先在大纲阶段定好小节，并在文案阶段写稿，再生成配音稿')
  const rate = rateOf(options.rate)
  const rows = sections.map((section) => ({
    ...section,
    estimatedSeconds: estimateSeconds(section.chars, rate),
  }))
  const totalChars = rows.reduce((sum, row) => sum + row.chars, 0)
  const missing = rows.filter((row) => row.missing)
  const totalEstimatedSeconds = estimateSeconds(totalChars, rate)
  const fingerprint = scriptFingerprint(rows)
  const at = new Date()
  return {
    sections: rows,
    totalChars,
    totalEstimatedSeconds,
    estimatedSeconds: totalEstimatedSeconds,
    rate,
    fingerprint,
    version: voiceVersion(at),
    at: at.toISOString(),
    source,
    orphanDrafts,
    warnings: [
      ...missing.map((row) => `第 ${row.index + 1} 节「${row.title}」还没有逐节稿，配音稿里会跳过`),
      ...(orphanDrafts ? [`另有 ${orphanDrafts} 份未挂到大纲的逐节稿，没有进入配音稿`] : []),
    ],
  }
}

/** 配音稿 Markdown（写进本地文件或复制到剪贴板）。 */
export function voiceScriptMarkdown(result, project) {
  const projectTitle = text(project && project.title) || '未命名一期'
  const lines = [
    '---',
    `期：${projectTitle.replace(/\r?\n/g, ' ')}`,
    `生成：${result.at || ''}`,
    `字数：${result.totalChars || 0}`,
    `预计时长：${formatDuration(result.totalEstimatedSeconds || 0)}（${result.rate || DEFAULT_RATE} 字/分）`,
    `脚本指纹：${result.fingerprint || ''}`,
    `版本：${result.version || ''}`,
    '---',
    '',
    '# 配音稿',
    '',
  ]
  for (const section of result.sections || []) {
    lines.push(`## ${section.index + 1}. ${section.title}`)
    lines.push('')
    lines.push(section.text || '（本节还没有逐节稿）')
    lines.push('')
  }
  if (result.warnings && result.warnings.length) {
    lines.push('## 提醒')
    lines.push('')
    for (const warning of result.warnings) lines.push(`- ${warning}`)
    lines.push('')
  }
  return lines.join('\n')
}

export function formatDuration(seconds) {
  const total = Math.max(0, Math.round(Number(seconds) || 0))
  const minutes = Math.floor(total / 60)
  const rest = total % 60
  return `${minutes}:${String(rest).padStart(2, '0')}`
}

/**
 * 配音时间线：有打点用打点，旧数据/只有时长的段按顺序累加起点。
 * @returns {Array<object>}
 */
export function voiceTimeline(project) {
  const voice = project && project.stages ? project.stages.voice : null
  if (!voice) return []
  const rows = []
  let cursor = 0
  for (const segment of Array.isArray(voice.segments) ? voice.segments : []) {
    const duration = Math.max(0, Number(segment.durationSeconds) || Number(segment.seconds) || 0)
    let start = Number(segment.startSeconds) || 0
    let end = Number(segment.endSeconds) || 0
    if (!start && !end && duration) {
      start = cursor
      end = start + duration
    } else if (!end && duration) {
      end = start + duration
    }
    if (end < start) end = start
    const finalDuration = Math.round((duration || end - start) * 100) / 100
    rows.push({
      ...segment,
      startSeconds: Math.round(start * 100) / 100,
      endSeconds: Math.round(end * 100) / 100,
      durationSeconds: finalDuration,
      seconds: finalDuration,
    })
    cursor = Math.max(cursor, end)
  }
  return rows
}

/** 按小节汇总配音时长；同一小节有多个片段时取第一个（配音页应保证一节一段）。 */
export function voiceSectionTiming(project) {
  const out = {}
  for (const row of voiceTimeline(project)) {
    if (!row.sectionId || out[row.sectionId]) continue
    out[row.sectionId] = {
      startSeconds: row.startSeconds,
      endSeconds: row.endSeconds,
      durationSeconds: row.durationSeconds,
    }
  }
  return out
}

/** 配音总长：优先用录音文件时长，其次最后一段结束，其次各段之和。 */
export function voiceTotalSeconds(project) {
  const voice = project && project.stages ? project.stages.voice : null
  if (!voice) return 0
  const audio = Number(voice.audioDuration) || 0
  if (audio > 0) return Math.round(audio * 100) / 100
  const timeline = voiceTimeline(project)
  if (timeline.length) return Math.round(Math.max(...timeline.map((row) => row.endSeconds || 0)) * 100) / 100
  return Math.round((Number(voice.totalSeconds) || 0) * 100) / 100
}
