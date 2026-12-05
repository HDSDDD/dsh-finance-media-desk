// 分镜阶段 Host 实现（0.6.0）：
// 1) 按节拆镜头：结构化工具提交，旁白逐字锚回文案；
// 2) 时间码：有配音按配音、没配音按字数估算，节内按旁白字数分配；
// 3) 审计：覆盖率、口播数字是否上屏、数值结论是否有 data 镜头、图表来源、证据/素材编号；
// 4) 导出：Markdown 四列表 + CSV。
//
// 设计原则：AI 只拆镜头，不改旁白、不编数字；所有数字/时间/覆盖都能在本地复核。
import { createHash, randomUUID } from 'node:crypto'
import { callModelStructured } from './ai.js'
import { BOARD_CONTRACT } from './contracts.js'
import { composeBoardSectionPrompt, loadPromptTemplates } from './prompts.js'
import { readProject } from './research.js'
import { writeBoardFiles } from './episode-folder.js'
import { normalizeBoardShot, BOARD_MAX_SECTION_SHOTS } from './schema.js'
import {
  charCount,
  estimateSeconds,
  extractNumbers,
  findSpan,
  formatClock,
  sameNumber,
  spokenText,
} from './text.js'
import {
  DEFAULT_RATE,
  formatDuration,
  projectScriptSections,
  scriptFingerprint,
  voiceSectionTiming,
  voiceTotalSeconds,
} from './voice.js'

const MAX_SECTIONS = 12
const MAX_CONTEXT_FINDINGS = 40
const TIMEOUT_MS = 240000
const MAX_TOKENS = 16000
const CONCURRENCY = 2

const fail = (status, message, extra) => Object.assign(new Error(message), { status }, extra || {})
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)
const text = (value) => (typeof value === 'string' ? value.trim() : '')
const pad = (index) => String(index + 1).padStart(2, '0')
const round2 = (value) => Math.round((Number(value) || 0) * 100) / 100

function pick(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback
}

function numberFromText(value) {
  const raw = String(value === undefined || value === null ? '' : value)
    .replace(/[,，\s]/g, '')
    .replace(/[^0-9.\-]/g, '')
  const parsed = Number(raw)
  return Number.isFinite(parsed) ? parsed : null
}

function findingCode(index) {
  return `F${pad(index)}`
}

function materialCode(row, index) {
  return text(row.code).toUpperCase() || `M${pad(index)}`
}

/** 带 F/M 编号的结论与资料；分镜提示词与审计共用。 */
function researchIndex(project) {
  const research = (project && project.stages && project.stages.research) || {}
  const findings = (Array.isArray(research.findings) ? research.findings : []).map((row, index) => ({
    ...row,
    code: findingCode(index),
    numeric: numberFromText(row.value),
  }))
  const materials = (Array.isArray(research.materials) ? research.materials : []).map((row, index) => ({
    ...row,
    code: materialCode(row, index),
  }))
  return { findings, materials }
}

function assetsOf(project) {
  return (project && project.stages && Array.isArray(project.stages.assets) ? project.stages.assets : [])
    .map((row) => ({ ...row, code: text(row.code).toUpperCase() }))
}

/**
 * 可参与分镜的小节（跳过 cut/空稿）+ 配音时长 + 数值结论。
 * request.script 可带最新 outline/drafts，避免自动保存防抖读到旧稿。
 */
export function boardSections(project, request = {}) {
  const script = isObject(request.script)
    ? { ...(project.stages.script || {}), ...request.script }
    : project.stages.script
  const working = script ? { ...project, stages: { ...project.stages, script } } : project
  const { sections, orphanDrafts, source } = projectScriptSections(working)
  const timing = voiceSectionTiming(working)
  const rate = numberFromText(request.rate) || Number(project.stages.board && project.stages.board.timing.rate) || DEFAULT_RATE
  const { findings, materials } = researchIndex(project)
  const numericFindings = findings.filter((row) => row.numeric !== null || text(row.metric))
  const rows = sections.map((section, index) => {
    const voice = timing[section.id]
    const actualSeconds = voice ? voice.durationSeconds : 0
    const estimatedSeconds = estimateSeconds(section.chars, rate)
    const seconds = actualSeconds || estimatedSeconds
    const evidence = Array.isArray(section.evidence) ? section.evidence.map((code) => String(code).toUpperCase()) : []
    const dataFindings = numericFindings.filter((finding) => evidence.includes(finding.code))
    return {
      ...section,
      index,
      rate,
      actualSeconds: round2(actualSeconds),
      estimatedSeconds: round2(estimatedSeconds),
      seconds: round2(seconds),
      timingSource: actualSeconds ? 'voice' : 'estimate',
      dataFindings,
    }
  })
  return {
    sections: rows,
    source,
    orphanDrafts,
    rate,
    timing,
    findings,
    numericFindings,
    materials,
    assets: assetsOf(project),
    script: script || {},
    voiceSeconds: voiceTotalSeconds(working),
  }
}

/* ---------------- 生成结果规整：旁白锚回文案 ---------------- */

/**
 * 把模型结果规整成镜头组：旁白逐字锚回本节干净文本；找不到/重叠的丢弃。
 * @param {unknown} raw 模型结果 { shots, plan, reply, change } 或 shots 数组
 * @param {object} section boardSections() 的一节
 * @param {{timingSource?:string}} [options]
 */
export function normalizeBoardResult(raw, section, options = {}) {
  const body = Array.isArray(raw) ? { shots: raw } : isObject(raw) ? raw : {}
  const source = String(section && section.text ? section.text : '')
  const candidates = []
  const dropped = []
  let cursor = 0
  for (const shot of Array.isArray(body.shots) ? body.shots : []) {
    if (!isObject(shot)) continue
    // 模型偶尔把 [M01] 或 Markdown 留在旁白里：先还原成可朗读文本再锚定。
    const narration = spokenText(shot.narration)
    if (!narration) {
      dropped.push({ reason: '空旁白' })
      continue
    }
    let span = findSpan(source, narration, cursor)
    if (!span) span = findSpan(source, narration, 0)
    if (!span) {
      dropped.push({ reason: '旁白不在本节文案里', narration: narration.slice(0, 120) })
      continue
    }
    candidates.push({ raw: shot, span })
    if (span.start >= cursor) cursor = span.end
  }
  candidates.sort((a, b) => a.span.start - b.span.start || a.span.end - b.span.end)
  const kept = []
  let lastEnd = -1
  for (const row of candidates) {
    if (row.span.start < lastEnd) {
      dropped.push({ reason: '旁白与上一组重叠', narration: source.slice(row.span.start, row.span.end).slice(0, 120) })
      continue
    }
    lastEnd = row.span.end
    kept.push(row)
  }
  const shots = kept.slice(0, BOARD_MAX_SECTION_SHOTS).map((row, index) => {
    const canonical = source.slice(row.span.start, row.span.end).trim()
    const normalized = normalizeBoardShot({
      ...row.raw,
      id: `shot-${randomUUID().replace(/-/g, '').slice(0, 10)}`,
      sectionId: section.id,
      narration: canonical,
      startChar: row.span.start,
      endChar: row.span.end,
      weight: charCount(canonical),
      timingSource: options.timingSource || section.timingSource || 'estimate',
      status: row.raw.status || '待制作',
    }, index)
    normalized.no = index + 1
    return normalized
  })
  const coverage = coverageOf(source, shots)
  return {
    shots,
    plan: text(body.plan).slice(0, 800),
    reply: text(body.reply).slice(0, 1500),
    change: text(body.change).slice(0, 600) || '首版',
    dropped,
    coverage: coverage.coverage,
    coveredChars: coverage.coveredChars,
    totalChars: coverage.totalChars,
    gaps: coverage.gaps,
  }
}

/** 覆盖率与缺口：只统计非空白字符；缺口 ≥6 字才返回。 */
export function coverageOf(sectionText, shots) {
  const source = String(sectionText || '')
  const totalChars = charCount(source)
  const ranges = (Array.isArray(shots) ? shots : [])
    .filter((shot) => Number.isFinite(shot.startChar) && Number.isFinite(shot.endChar) && shot.endChar > shot.startChar)
    .map((shot) => [shot.startChar, shot.endChar])
    .sort((a, b) => a[0] - b[0])
  let coveredChars = 0
  const gaps = []
  let cursor = 0
  for (const [start, end] of ranges) {
    const from = Math.max(start, cursor)
    if (from > cursor) {
      const gapText = source.slice(cursor, from)
      const chars = charCount(gapText)
      if (chars >= 6) gaps.push({ start: cursor, end: from, chars, text: gapText.trim().slice(0, 200) })
    }
    if (end > from) coveredChars += charCount(source.slice(from, end))
    cursor = Math.max(cursor, end)
  }
  if (cursor < source.length) {
    const gapText = source.slice(cursor)
    const chars = charCount(gapText)
    if (chars >= 6) gaps.push({ start: cursor, end: source.length, chars, text: gapText.trim().slice(0, 200) })
  }
  return {
    coverage: totalChars ? Math.min(1, Math.round((coveredChars / totalChars) * 1000) / 1000) : 0,
    coveredChars,
    totalChars,
    gaps: gaps.slice(0, 8),
  }
}

/* ---------------- 时间码对齐 ---------------- */

/**
 * 按节分配时间码：有配音用实际秒数，没有按字数估算；节内按旁白字数比例分配。
 * 未挂小节的镜头不参与，保留手填时间。
 */
export function alignBoard(project, shots, options = {}) {
  const context = boardSections(project, { script: options.script, rate: options.rate })
  const rate = context.rate
  const list = (Array.isArray(shots) ? shots : []).map((row) => ({ ...row }))
  const bySection = new Map(context.sections.map((section) => [section.id, []]))
  const orphans = []
  for (const shot of list) {
    if (bySection.has(shot.sectionId)) bySection.get(shot.sectionId).push(shot)
    else orphans.push(shot)
  }
  const warnings = []
  let sectionStart = 0
  let voiceSections = 0
  let estimateSections = 0
  const sectionRows = []
  for (const section of context.sections) {
    const rows = bySection.get(section.id) || []
    const seconds = section.actualSeconds || estimateSeconds(section.chars, rate)
    const timingSource = section.actualSeconds ? 'voice' : 'estimate'
    if (section.actualSeconds) voiceSections += 1
    else estimateSections += 1
    const weights = rows.map((shot) => Math.max(1, charCount(shot.narration) || Number(shot.weight) || 1))
    const totalWeight = weights.reduce((sum, value) => sum + value, 0) || 1
    let acc = 0
    rows.forEach((shot, index) => {
      const start = round2(sectionStart + (acc / totalWeight) * seconds)
      acc += weights[index]
      const end = index === rows.length - 1
        ? round2(sectionStart + seconds)
        : round2(sectionStart + (acc / totalWeight) * seconds)
      shot.timeIn = formatClock(start)
      shot.timeOut = formatClock(end)
      shot.seconds = round2(end - start)
      shot.timingSource = timingSource
      shot.weight = weights[index]
    })
    const sectionSeconds = round2(seconds)
    sectionRows.push({
      sectionId: section.id,
      title: section.title,
      chars: section.chars,
      seconds: sectionSeconds,
      timingSource,
      shotCount: rows.length,
      startSeconds: round2(sectionStart),
      endSeconds: round2(sectionStart + sectionSeconds),
    })
    sectionStart = round2(sectionStart + seconds)
  }
  const marked = context.voiceSeconds
  if (marked > 0 && Math.abs(sectionStart - marked) > 1) {
    warnings.push({
      code: 'voice_total_mismatch',
      severity: 'low',
      message: `分节时间之和 ${formatDuration(sectionStart)} 与录音总长 ${formatDuration(marked)} 相差较大，请检查配音打点`,
    })
  }
  if (orphans.length) {
    warnings.push({
      code: 'orphan_shots',
      severity: 'medium',
      message: `有 ${orphans.length} 个镜头组没有挂到当前大纲小节，未参与对齐`,
    })
  }
  const mode = voiceSections && estimateSections ? 'mixed' : voiceSections ? 'voice' : 'estimate'
  const timing = {
    mode,
    rate,
    granularity: pick(options.granularity, ['coarse', 'normal', 'fine'], project.stages.board.timing.granularity || 'normal'),
    totalSeconds: round2(sectionStart),
    voiceSeconds: round2(marked),
    at: new Date().toISOString(),
  }
  return {
    shots: list,
    sections: sectionRows,
    timing,
    warnings,
  }
}

/* ---------------- 审计 ---------------- */

function normalizeScreen(value) {
  return String(value || '').replace(/\s+/g, '').replace(/[，,]/g, ',')
}

function numberOnScreen(token, shot) {
  const screen = normalizeScreen(shot.onScreenText)
  const raw = normalizeScreen(token.raw)
  if (raw && (screen.includes(raw) || screen.includes(normalizeScreen(`${token.value}${token.unit}`)))) return true
  if (extractNumbers(shot.onScreenText).some((row) => sameNumber(row.value, token.value))) return true
  for (const row of Array.isArray(shot.numbers) ? shot.numbers : []) {
    if (sameNumber(row.value, token.value)) return true
    const display = normalizeScreen(row.display || `${row.value}${row.unit}`)
    if (display && (display.includes(raw) || raw.includes(display))) return true
  }
  const chart = shot.chart
  if (chart && Array.isArray(chart.data)) {
    for (const row of chart.data) {
      if (sameNumber(row.value, token.value)) return true
      const display = normalizeScreen(row.display || `${row.value}${chart.unit || ''}`)
      if (display && (display.includes(raw) || raw.includes(display))) return true
    }
  }
  return false
}

function findingVisible(finding, shot) {
  if (!finding || finding.numeric === null) return false
  for (const row of Array.isArray(shot.numbers) ? shot.numbers : []) {
    if (sameNumber(row.value, finding.numeric)) return true
  }
  const chart = shot.chart
  if (chart && Array.isArray(chart.data)) {
    for (const row of chart.data) {
      if (sameNumber(row.value, finding.numeric)) return true
    }
  }
  const valueText = normalizeScreen(`${finding.value}${finding.unit || ''}`)
  return Boolean(valueText && normalizeScreen(shot.onScreenText).includes(valueText))
}

function findingDisplay(finding) {
  const value = [finding.metric, finding.value, finding.unit].filter(Boolean).join(' ')
  return value || text(finding.statement).slice(0, 80)
}

/**
 * 分镜审计：覆盖率、数字上屏、数值结论、图表来源、证据/素材编号、画面与时长。
 * @returns {{summary:object, sections:object[], warnings:object[], missingFindings:object[]}}
 */
export function auditBoard(project, shots, options = {}) {
  const context = boardSections(project, { script: options.script, rate: options.rate })
  const board = project.stages.board || {}
  const sectionsById = new Map(context.sections.map((section) => [section.id, section]))
  const findingByCode = new Map(context.findings.map((row) => [row.code, row]))
  const materialCodes = new Set(context.materials.map((row) => row.code))
  const assetCodes = new Set(context.assets.map((row) => row.code))
  const warnings = []
  const seen = new Set()
  const add = (row) => {
    const key = `${row.code}|${row.shotId || ''}|${row.sectionId || ''}|${row.token || ''}`
    if (seen.has(key)) return
    seen.add(key)
    warnings.push(row)
  }
  const list = Array.isArray(shots) ? shots : []
  const bySection = new Map(context.sections.map((section) => [section.id, []]))
  const orphans = []
  for (const shot of list) {
    if (bySection.has(shot.sectionId)) bySection.get(shot.sectionId).push(shot)
    else orphans.push(shot)
  }

  let offscreen = 0
  let unsourced = 0
  let missingVisual = 0
  let needData = 0
  let unknownEvidence = 0
  let unknownAssets = 0
  const missingFindings = []

  for (const shot of list) {
    const section = sectionsById.get(shot.sectionId)
    if (!section) {
      add({
        code: 'orphan_shot', severity: 'medium', shotId: shot.id, sectionId: shot.sectionId,
        message: '这一组没有挂到当前大纲小节，时间码不会随配音对齐',
      })
    }
    if (!text(shot.visual)) {
      missingVisual += 1
      add({ code: 'no_visual', severity: 'medium', shotId: shot.id, message: '没有画面描述，剪辑时无法执行' })
    }
    if (section && text(shot.narration) && !findSpan(section.text, shot.narration, 0)) {
      add({ code: 'narration_missing', severity: 'high', shotId: shot.id, message: '旁白在当前文案里找不到，文案可能改过；建议重新对齐/重拟本节' })
    }
    if (!text(shot.evidenceNature)) {
      add({ code: 'missing_nature', severity: 'low', shotId: shot.id, message: '没有标证据性质（公告/报道/分析/缺口）' })
    }
    for (const code of Array.isArray(shot.evidence) ? shot.evidence : []) {
      if (/^[FM]\d{1,3}$/.test(code) && !findingByCode.has(code) && !materialCodes.has(code)) {
        unknownEvidence += 1
        add({ code: 'unknown_evidence', severity: 'medium', shotId: shot.id, token: code, message: `证据编号 ${code} 在当前研究资料里不存在` })
      }
    }
    for (const code of Array.isArray(shot.assetCodes) ? shot.assetCodes : []) {
      if (!assetCodes.has(code)) {
        unknownAssets += 1
        add({ code: 'unknown_asset', severity: 'low', shotId: shot.id, token: code, message: `素材编号 ${code} 不在素材表里` })
      }
    }
    if (['document', 'icon', 'portrait'].includes(shot.kind) && !text(shot.sourceNote)) {
      add({ code: 'source_missing', severity: 'low', shotId: shot.id, message: '文件/人物/新闻镜头建议写来源备注（日期、台标、是否资料画面）' })
    }
    const chart = shot.chart
    if (shot.kind === 'data' && !chart && !(Array.isArray(shot.numbers) && shot.numbers.length) && !text(shot.onScreenText)) {
      add({ code: 'data_empty', severity: 'medium', shotId: shot.id, message: '数字镜头没有图表、数字或上屏文字' })
    }
    if (chart) {
      if (chart.status === 'need_data') {
        needData += 1
        add({ code: 'chart_need_data', severity: 'low', shotId: shot.id, message: `图表待补数据${chart.dataHint ? `：${chart.dataHint}` : ''}` })
      } else if (!Array.isArray(chart.data) || !chart.data.length) {
        add({ code: 'chart_empty', severity: 'medium', shotId: shot.id, message: '图表标了 ready，但没有数据点' })
      }
      if (!text(chart.source)) {
        add({ code: 'chart_unsourced', severity: 'medium', shotId: shot.id, message: '图表没有写来源' })
      }
      if (!text(chart.unit) || !text(chart.period)) {
        add({ code: 'chart_meta_missing', severity: 'low', shotId: shot.id, message: '图表缺单位或期间' })
      }
      const sourceCode = /F\d{1,3}/.exec(text(chart.source))
      const sourceFinding = sourceCode ? findingByCode.get(sourceCode[0]) : null
      const rows = Array.isArray(chart.data) ? chart.data : []
      if (sourceFinding && sourceFinding.numeric !== null && rows.length) {
        if (!rows.some((row) => sameNumber(row.value, sourceFinding.numeric))) {
          add({ code: 'chart_value_mismatch', severity: 'high', shotId: shot.id, message: `图表数值与 ${sourceFinding.code}（${findingDisplay(sourceFinding)}）不一致` })
        }
      } else if (rows.length) {
        const narrationValues = extractNumbers(shot.narration).map((token) => token.value)
        const findingValues = context.findings.map((row) => row.numeric).filter((value) => value !== null)
        for (const row of rows) {
          if (!Number.isFinite(row.value) || row.value === 0) continue
          const known = narrationValues.some((value) => sameNumber(value, row.value))
            || findingValues.some((value) => sameNumber(value, row.value))
          if (!known) {
            unsourced += 1
            add({ code: 'chart_value_unsourced', severity: 'medium', shotId: shot.id, message: `图表数值 ${row.value} 在文案和结论里都找不到来源` })
          }
        }
      }
    }
    for (const token of extractNumbers(shot.narration)) {
      if (token.severity !== 'high') continue
      if (!numberOnScreen(token, shot)) {
        offscreen += 1
        add({
          code: 'number_offscreen', severity: 'high', shotId: shot.id, token: token.raw,
          message: `口播数字「${token.raw}」没有完整上屏`,
        })
      }
      const evidence = (Array.isArray(shot.numbers) ? shot.numbers : []).find((row) => sameNumber(row.value, token.value))
      const hasSource = (evidence && text(evidence.evidence))
        || (chart && text(chart.source))
        || (Array.isArray(shot.evidence) && shot.evidence.length)
      if (!hasSource) {
        unsourced += 1
        add({ code: 'number_unsourced', severity: 'low', shotId: shot.id, token: token.raw, message: `数字「${token.raw}」没有来源` })
      }
    }
    if (Number(shot.seconds) > 0 && Number(shot.seconds) < 3) {
      add({ code: 'shot_short', severity: 'low', shotId: shot.id, message: `镜头组只有 ${shot.seconds.toFixed(1)} 秒，可能来不及读` })
    }
    if (Number(shot.seconds) > 35) {
      add({ code: 'shot_long', severity: 'low', shotId: shot.id, message: `镜头组 ${shot.seconds.toFixed(1)} 秒，建议拆分` })
    }
  }

  const sectionRows = []
  for (const section of context.sections) {
    const rows = bySection.get(section.id) || []
    const coverage = coverageOf(section.text, rows)
    for (const gap of coverage.gaps) {
      add({
        code: 'coverage_gap', severity: 'medium', sectionId: section.id,
        message: `这 ${gap.chars} 字没有镜头覆盖：${gap.text.slice(0, 60)}`,
      })
    }
    for (const finding of section.dataFindings) {
      const dataShot = rows.find((shot) => shot.kind === 'data'
        && Array.isArray(shot.evidence) && shot.evidence.includes(finding.code)
        && findingVisible(finding, shot))
      if (!dataShot) {
        missingFindings.push({
          sectionId: section.id,
          sectionTitle: section.title,
          code: finding.code,
          metric: finding.metric,
          value: finding.value,
          unit: finding.unit,
          period: finding.period,
          display: findingDisplay(finding),
        })
        add({
          code: 'finding_not_on_screen', severity: 'high', sectionId: section.id, token: finding.code,
          message: `本节应挂的数据结论 ${finding.code}（${findingDisplay(finding)}）没有 data 镜头完整上屏`,
        })
      }
    }
    const meta = (board.meta && board.meta.bySection ? board.meta.bySection[section.id] : null) || null
    const latestScriptAt = maxUpdatedAt(rows, section)
    if (meta && meta.scriptUpdatedAt && latestScriptAt && latestScriptAt > meta.scriptUpdatedAt) {
      add({ code: 'script_changed', severity: 'high', sectionId: section.id, message: '文案在本节分镜生成后改过，建议重新对齐/重拟本节' })
    }
    if (meta && meta.voiceUpdatedAt && project.stages.voice && project.stages.voice.updatedAt
      && project.stages.voice.updatedAt > meta.voiceUpdatedAt) {
      add({ code: 'voice_changed', severity: 'medium', sectionId: section.id, message: '配音在本节分镜之后更新过，建议重新对齐' })
    }
    sectionRows.push({
      sectionId: section.id,
      title: section.title,
      chars: section.chars,
      seconds: round2(rows.reduce((sum, shot) => sum + (Number(shot.seconds) || 0), 0)),
      shotCount: rows.length,
      coverage: coverage.coverage,
      gaps: coverage.gaps,
      timingSource: rows[0] ? rows[0].timingSource : section.timingSource,
    })
  }
  if (orphans.length) {
    add({ code: 'orphan_shots', severity: 'medium', message: `有 ${orphans.length} 个镜头组没有挂到当前大纲小节` })
  }

  const summary = {
    shots: list.length,
    seconds: round2(list.reduce((sum, shot) => sum + (Number(shot.seconds) || 0), 0)),
    coverage: sectionRows.length
      ? Math.round((sectionRows.reduce((sum, row) => sum + row.coverage, 0) / sectionRows.length) * 1000) / 1000
      : 0,
    offscreen,
    unsourced,
    missingFindings: missingFindings.length,
    unknownEvidence,
    unknownAssets,
    missingVisual,
    needData,
    warnings: warnings.length,
  }
  return { summary, sections: sectionRows, warnings, missingFindings }
}

/** 供审计比较：本节最近一次稿件更新时间（逐节稿 updatedAt）。 */
function maxUpdatedAt(rows, section) {
  return text(section && section.updatedAt)
}

/**
 * 重新把镜头旁白锚回当前文案（文案可能改过），并返回更新后的镜头。
 * 找不到的保留旧锚点并交给审计提示；不静默删除。
 */
export function reanchorShots(project, shots, options = {}) {
  const context = boardSections(project, { script: options.script, rate: options.rate })
  const byId = new Map(context.sections.map((section) => [section.id, section]))
  const list = (Array.isArray(shots) ? shots : []).map((row) => ({ ...row }))
  for (const shot of list) {
    const section = byId.get(shot.sectionId)
    if (!section || !text(shot.narration)) continue
    const span = findSpan(section.text, shot.narration, 0)
    if (!span) continue
    shot.narration = section.text.slice(span.start, span.end).trim()
    shot.startChar = span.start
    shot.endChar = span.end
    shot.weight = charCount(shot.narration)
  }
  return { shots: list, sections: context.sections }
}

/**
 * 分镜计划接口的纯逻辑：可选重新锚定 + 对齐 + 审计，返回可直接写回客户端的形状。
 */
export function planBoard(project, request = {}) {
  const requestedShots = Array.isArray(request.shots) ? request.shots : project.stages.board.shots
  const context = boardSections(project, { script: request.script, rate: request.rate })
  const reanchored = reanchorShots(project, requestedShots, { script: request.script, rate: request.rate })
  let shots = reanchored.shots
  let timing = project.stages.board.timing
  let alignWarnings = []
  if (request.align === true) {
    const aligned = alignBoard(project, shots, {
      script: request.script,
      rate: request.rate,
      granularity: request.granularity,
    })
    shots = aligned.shots
    timing = aligned.timing
    alignWarnings = aligned.warnings
  }
  const audit = auditBoard(project, shots, { script: request.script, rate: request.rate })
  const fingerprint = scriptFingerprint(context.sections)
  const voiceFingerprint = voiceFingerprintOf(project)
  const stale = {
    script: Boolean(project.stages.voice && project.stages.voice.scriptFingerprint
      && project.stages.voice.scriptFingerprint !== fingerprint),
    voice: Boolean(project.stages.voice && project.stages.voice.updatedAt
      && project.stages.board.timing.at && project.stages.voice.updatedAt > project.stages.board.timing.at),
  }
  const sectionMeta = {}
  for (const row of audit.sections) {
    const previous = (project.stages.board.meta.bySection || {})[row.sectionId] || {}
    sectionMeta[row.sectionId] = {
      ...previous,
      shotCount: row.shotCount,
      coverage: row.coverage,
      seconds: row.seconds,
      timingSource: row.timingSource,
    }
  }
  return {
    ok: true,
    shots,
    sections: audit.sections,
    timing,
    summary: audit.summary,
    warnings: alignWarnings.concat(audit.warnings),
    missingFindings: audit.missingFindings,
    scriptFingerprint: fingerprint,
    voiceFingerprint,
    stale,
    sectionMeta,
    at: new Date().toISOString(),
  }
}

function voiceFingerprintOf(project) {
  const voice = project.stages.voice
  if (!voice) return ''
  const hash = createHash('sha1')
  for (const row of voice.segments || []) {
    hash.update(`${row.sectionId || ''}:${Number(row.startSeconds) || 0}:${Number(row.durationSeconds) || 0}\u0000`)
  }
  return hash.digest('hex').slice(0, 12)
}

/* ---------------- AI 按节生成（SSE） ---------------- */

function sectionPlanForPrompt(section) {
  return {
    ...section,
    text: section.text.slice(0, 20000),
  }
}

/**
 * 按节生成分镜。options: { signal, onEvent }。
 * 每节成功就发 section 事件；失败只影响该节，继续下一节；客户端负责合并与保存。
 */
export async function boardGenerate(ctx, store, request, options = {}) {
  const { project } = await readProject(store, request.projectId)
  const context = boardSections(project, request)
  if (!context.sections.length) throw fail(400, '还没有可用的文案小节；先把文案大纲和逐节稿写完')
  const sectionIds = Array.isArray(request.sectionIds) && request.sectionIds.length
    ? request.sectionIds.map((id) => text(id)).filter(Boolean)
    : context.sections.filter((section) => !section.missing).map((section) => section.id)
  const queue = context.sections.filter((section) => sectionIds.includes(section.id))
  const targets = queue.filter((section) => !section.missing)
  if (!targets.length) throw fail(400, '选中的小节还没有写稿')
  if (targets.length > MAX_SECTIONS) throw fail(400, `一次最多生成 ${MAX_SECTIONS} 节`)
  const mode = request.mode === 'refine' ? 'refine' : 'fresh'
  const feedback = text(request.feedback).slice(0, 2000)
  const previousShots = Array.isArray(request.previousShots) ? request.previousShots : []
  if (mode === 'refine' && !feedback && !previousShots.length) {
    throw fail(400, '按反馈重拟需要先写一句反馈，或带上当前镜头')
  }
  const templates = await loadPromptTemplates('board-section')
  const selection = isObject(request.selection) && request.selection.provider && request.selection.model
    ? { provider: request.selection.provider, model: request.selection.model }
    : undefined
  const granularity = pick(request.granularity, ['coarse', 'normal', 'fine'], project.stages.board.timing.granularity || 'normal')
  const startedAt = new Date().toISOString()
  const failures = []
  const results = []
  const onEvent = typeof options.onEvent === 'function' ? options.onEvent : () => {}
  onEvent('meta', {
    sections: targets.map((section) => ({
      id: section.id,
      title: section.title,
      chars: section.chars,
      seconds: section.seconds,
      timingSource: section.timingSource,
    })),
    total: targets.length,
    mode,
    granularity,
    model: selection ? selection.model : '',
    promptVersion: templates.version,
    promptVersionId: templates.version,
    at: startedAt,
  })

  let index = 0
  let done = 0
  let failed = 0
  async function worker() {
    for (;;) {
      if (options.signal && options.signal.aborted) return
      const current = index
      index += 1
      if (current >= targets.length) return
      const section = targets[current]
      const sectionStart = Date.now()
      onEvent('start', { sectionId: section.id, index: current + 1, total: targets.length, title: section.title })
      try {
        const previous = mode === 'refine'
          ? previousShots.filter((shot) => shot.sectionId === section.id)
          : []
        const prompt = composeBoardSectionPrompt(templates, {
          title: project.title,
          thesis: context.script && context.script.outline ? context.script.outline.thesis : '',
          hook: context.script && context.script.outline ? context.script.outline.hook : '',
          topic: project.stages.topic,
          research: {
            thesis: project.stages.research && project.stages.research.draft
              ? project.stages.research.draft.thesis
              : '',
          },
          outlineSections: context.sections,
          section: sectionPlanForPrompt(section),
          findings: context.findings.slice(0, MAX_CONTEXT_FINDINGS),
          materials: context.materials.slice(0, 16),
          assets: context.assets,
          previousShots: previous,
          feedback,
          granularity,
        })
        const { data, used } = await callModelStructured(ctx, {
          system: prompt.system,
          user: prompt.user,
          maxTokens: MAX_TOKENS,
          temperature: 0.55,
          timeoutMs: TIMEOUT_MS,
          selection,
          signal: options.signal,
          tool: BOARD_CONTRACT,
          label: '分镜',
        })
        const normalized = normalizeBoardResult(data, section, { timingSource: section.timingSource })
        if (!normalized.shots.length) {
          throw fail(502, `第 ${section.index + 1} 节没有可用的镜头组（${normalized.dropped.length} 条旁白没有对上文案）`, {
            detail: normalized.dropped.map((row) => `${row.reason}：${row.narration || ''}`).join('\n').slice(0, 1500),
          })
        }
        const payload = {
          sectionId: section.id,
          sectionIndex: section.index,
          title: section.title,
          shots: normalized.shots,
          plan: normalized.plan,
          reply: normalized.reply,
          change: normalized.change,
          dropped: normalized.dropped.length,
          droppedDetail: normalized.dropped.slice(0, 6),
          coverage: normalized.coverage,
          gaps: normalized.gaps,
          shotCount: normalized.shots.length,
          timingSource: section.timingSource,
          seconds: section.seconds,
          scriptUpdatedAt: section.updatedAt || '',
          voiceUpdatedAt: (project.stages.voice && project.stages.voice.updatedAt) || '',
          model: used ? used.model : '',
          provider: used ? used.provider : '',
          usage: used ? used.usage || null : null,
          selectionFallback: Boolean(used && used.selectionFallback),
          promptVersion: prompt.version,
          promptVersionId: prompt.version,
          targetShots: prompt.targetShots,
          granularity: prompt.granularity,
          elapsedMs: Date.now() - sectionStart,
          at: new Date().toISOString(),
        }
        results.push(payload)
        done += 1
        onEvent('section', payload)
      } catch (err) {
        if (err && err.status === 499) return
        failed += 1
        const failure = {
          sectionId: section.id,
          sectionIndex: section.index,
          title: section.title,
          error: err && err.message ? err.message : String(err),
          detail: typeof err?.detail === 'string' ? err.detail.slice(0, 1500) : '',
        }
        failures.push(failure)
        onEvent('section-error', failure)
      }
      onEvent('progress', { done, failed, total: targets.length })
    }
  }
  const workers = Array.from({ length: Math.min(CONCURRENCY, targets.length) }, () => worker())
  await Promise.all(workers)
  const summary = {
    total: targets.length,
    done,
    failed,
    sections: results.map((row) => ({ sectionId: row.sectionId, shots: row.shotCount, dropped: row.dropped })),
    failures,
    model: results.length ? results[results.length - 1].model : '',
    provider: results.length ? results[results.length - 1].provider : '',
    promptVersion: templates.version,
    granularity,
    mode,
    at: startedAt,
    elapsedMs: Date.now() - Date.parse(startedAt),
    cancelled: Boolean(options.signal && options.signal.aborted),
  }
  onEvent('done', summary)
  return summary
}

/* ---------------- 导出 ---------------- */

function mdCell(value) {
  return String(value === undefined || value === null ? '' : value)
    .replace(/\|/g, '\\|')
    .replace(/\r?\n/g, '<br>')
}

function csvCell(value) {
  const textValue = String(value === undefined || value === null ? '' : value)
  return /[",\r\n]/.test(textValue) ? `"${textValue.replace(/"/g, '""')}"` : textValue
}

function shotScreenText(shot) {
  const rows = []
  if (shot.onScreenText) rows.push(shot.onScreenText)
  for (const num of shot.numbers || []) {
    const label = [num.label, num.display || `${num.value}${num.unit || ''}`].filter(Boolean).join('：')
    if (label) rows.push(label)
  }
  if (shot.chart) {
    rows.push(`图表：${shot.chart.title || shot.chart.type}（${shot.chart.period || '期间未标'}）`)
    for (const row of shot.chart.data || []) rows.push(`${row.label || ''} ${row.display || `${row.value}${shot.chart.unit || ''}`}`.trim())
  }
  return rows.join(' / ')
}

const KIND_LABELS = {
  data: '数字/图表', broll: '空镜/实景', icon: '意象/新闻', document: '文件/证据',
  diagram: '机制/时间线', portrait: '人物/引语', transition: '转场',
}
const ROUTE_LABELS = {
  chart: '动态图表', card: '图卡模板', 'ai-image': 'AI 生图', 'ai-video': 'AI 视频',
  stock: '素材库/实拍', archive: '新闻原片', screenshot: '原页截图',
}
const NATURE_LABELS = {
  official: '公告/文件', media: '报道', report: '研报', data: '数据',
  social: '社媒', analysis: '作者分析', gap: '研究缺口',
}

function shotVisualText(shot) {
  const lines = []
  const kind = KIND_LABELS[shot.kind] || shot.kind
  const route = ROUTE_LABELS[shot.route] || shot.route
  const nature = NATURE_LABELS[shot.evidenceNature] || shot.evidenceNature || '未标性质'
  lines.push(`【类型】${kind} · ${route} · ${nature}`)
  if (shot.visual) lines.push(`【画面】${shot.visual}`)
  if (shot.motion) lines.push(`【动效】${shot.motion}`)
  if (shot.audio) lines.push(`【声音】${shot.audio}`)
  if (shot.shotSize || shot.camera) lines.push(`【景别/运镜】${shot.shotSize || '-'} / ${shot.camera || '-'}`)
  const screen = shotScreenText(shot)
  if (screen) lines.push(`【上屏】${screen}`)
  if (shot.prompt) lines.push(`【提示词】${shot.prompt}`)
  if (shot.assetHint) lines.push(`【素材检索】${shot.assetHint}`)
  return lines.join('<br>')
}

function shotSourceText(shot) {
  const rows = []
  if (shot.evidence && shot.evidence.length) rows.push(`证据：${shot.evidence.join('、')}`)
  if (shot.assetCodes && shot.assetCodes.length) rows.push(`素材：${shot.assetCodes.join('、')}`)
  if (shot.evidenceNature) rows.push(`性质：${shot.evidenceNature}`)
  if (shot.sourceNote) rows.push(`来源：${shot.sourceNote}`)
  if (shot.code) rows.push(`镜号：${shot.code}`)
  if (shot.status) rows.push(`状态：${shot.status}`)
  return rows.join('；')
}

/** 分镜 Markdown：四列表，按小节分组。 */
export function boardMarkdown(project, shots, context) {
  const sections = context && context.sections ? context.sections : boardSections(project).sections
  const timing = project.stages.board.timing
  const summary = context && context.summary ? context.summary : null
  const lines = [
    '---',
    `期：${(project.title || '未命名一期').replace(/\r?\n/g, ' ')}`,
    `生成：${new Date().toISOString()}`,
    `镜头组：${shots.length}`,
    `总时长：${formatDuration((timing && timing.totalSeconds) || 0)}`,
    `时间码：${timing ? timing.mode : 'estimate'}（${timing ? timing.rate : DEFAULT_RATE} 字/分）`,
    `配音：${formatDuration((timing && timing.voiceSeconds) || 0)}`,
    `覆盖：${summary ? Math.round((summary.coverage || 0) * 100) : 0}%`,
    '---',
    '',
    '# 分镜表',
    '',
  ]
  let lastSection = null
  for (const shot of shots) {
    const section = sections.find((row) => row.id === shot.sectionId)
    if (!section) continue
    if (lastSection !== section.id) {
      lastSection = section.id
      const start = shot.timeIn || ''
      lines.push(`## ${section.index + 1}. ${section.title}（${start} 起）`)
      const meta = (project.stages.board.meta.bySection || {})[section.id]
      if (meta && meta.plan) lines.push(`> ${meta.plan}`)
      lines.push('')
      lines.push('| 时间 | 旁白 | 画面与声音 | 来源与证据 |')
      lines.push('|---|---|---|---|')
    }
    const time = `${shot.timeIn || '00:00.00'}—${shot.timeOut || ''}（${Number(shot.seconds).toFixed(1)}s）`
    lines.push(`| ${mdCell(time)} | ${mdCell(shot.narration)} | ${mdCell(shotVisualText(shot))} | ${mdCell(shotSourceText(shot))} |`)
  }
  lines.push('')
  if (summary) {
    lines.push('## 审计摘要')
    lines.push('')
    lines.push(`- 镜头组 ${summary.shots} · 总时长 ${formatDuration(summary.seconds)} · 覆盖率 ${Math.round(summary.coverage * 100)}%`)
    lines.push(`- 数字未上屏 ${summary.offscreen} · 数字无来源 ${summary.unsourced} · 数据结论未上屏 ${summary.missingFindings}`)
    lines.push(`- 未知证据 ${summary.unknownEvidence} · 未知素材 ${summary.unknownAssets} · 缺画面 ${summary.missingVisual} · 待补数据 ${summary.needData}`)
    lines.push('')
  }
  return lines.join('\n')
}

/** 分镜 CSV：一行一组；BOM 放在最前面，Excel 打开中文不乱码。 */
export function boardCsv(project, shots) {
  const headers = [
    '序号', '镜号', '小节', '入点', '出点', '时长', '类型', '路线', '证据性质',
    '旁白', '画面', '动效', '声音', '景别', '运镜', '上屏文字/数字',
    '图表规格', 'AI提示词', '素材检索', '素材编号', '证据编号', '来源备注', '状态', '备注',
  ]
  const sections = boardSections(project).sections
  const byId = new Map(sections.map((row) => [row.id, row]))
  const lines = [headers.join(',')]
  for (const shot of shots) {
    const section = byId.get(shot.sectionId)
    const chart = shot.chart
      ? JSON.stringify({
          type: shot.chart.type,
          title: shot.chart.title,
          unit: shot.chart.unit,
          period: shot.chart.period,
          source: shot.chart.source,
          status: shot.chart.status,
          data: shot.chart.data,
          dataHint: shot.chart.dataHint,
        })
      : ''
    const row = [
      shot.no, shot.code, section ? section.title : shot.sectionId, shot.timeIn, shot.timeOut, shot.seconds,
      shot.kind, shot.route, shot.evidenceNature,
      shot.narration, shot.visual, shot.motion, shot.audio, shot.shotSize, shot.camera, shotScreenText(shot),
      chart, shot.prompt, shot.assetHint, (shot.assetCodes || []).join('、'), (shot.evidence || []).join('、'),
      shot.sourceNote, shot.status, shot.note,
    ]
    lines.push(row.map(csvCell).join(','))
  }
  return `\uFEFF${lines.join('\r\n')}\r\n`
}

/** 导出接口：返回 md/csv；save=true 时写进本期目录「分镜」。 */
export async function boardExport(project, request = {}) {
  const { sections } = boardSections(project, request)
  const shots = Array.isArray(request.shots) ? request.shots : project.stages.board.shots
  const audit = auditBoard(project, shots, { script: request.script, rate: request.rate })
  const context = { sections, summary: audit.summary }
  const markdown = boardMarkdown(project, shots, context)
  const csv = boardCsv(project, shots)
  let saved = null
  let saveError = ''
  if (request.save === true) {
    try {
      saved = await writeBoardFiles({ ...project, __roots: project.__roots || [] }, markdown, csv)
    } catch (err) {
      saveError = err && err.message ? err.message : String(err)
    }
  }
  return { ok: true, markdown, csv, saved, saveError, audit: audit.summary }
}
