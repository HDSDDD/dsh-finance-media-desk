// 分镜 Host 纯逻辑：旁白锚定、覆盖率、数字/来源审计、时间码对齐、导出。
import assert from 'node:assert/strict'
import test from 'node:test'

import { alignBoard, auditBoard, boardCsv, boardGenerate, boardMarkdown, boardSections, coverageOf, normalizeBoardResult, planBoard } from '../src/board.js'
import { normalizeBoardShot, normalizeProject } from '../src/schema.js'
import { composeBoardSectionPrompt } from '../src/prompts.js'
import { FALLBACK_BOARD_SECTION, FALLBACK_BOARD_SYSTEM } from '../src/prompts.js'

function fixture(overrides = {}) {
  return normalizeProject({
    id: 'ep_board',
    title: 'AI 泡沫要炸了吗？',
    stage: 'board',
    folder: '',
    episodeNo: 11,
    stages: {
      topic: { question: 'AI 泡沫会破吗？', angle: '债务与现金流' },
      research: {
        findings: [
          {
            id: 'f1', statement: '截至 2026 年，与算力相关的债务规模约 1.1 万亿美元。', metric: '算力相关债务规模',
            value: '1.1', unit: '万亿美元', period: '2026', sourceCode: 'M01', quote: '约 1.1 万亿美元。',
            quoteVerified: true, confidence: 'high', status: '已核实',
          },
          { id: 'f2', statement: '公开信息还不足以判断拐点。', metric: '', value: '', unit: '', period: '', sourceCode: 'M01', status: '待核' },
        ],
        materials: [{ id: 'm1', code: 'M01', kind: 'excerpt', title: '算力债务摘录', excerpt: '约 1.1 万亿美元。', summary: '算力债务规模', reliability: '一手' }],
        outline: { sections: [{ id: 'sec1', title: '规模', status: 'done' }] },
      },
      script: {
        outline: {
          thesis: '债务压力在上升，但拐点还缺证据。',
          hook: '先用 1.1 万亿美元制造反差。',
          sections: [
            { id: 'sc1', title: '开场：先把规模说清楚', kind: 'hook', status: 'done', brief: '给出规模并抛出问题', keyPoints: ['1.1 万亿'], evidence: ['F01'], targetChars: 100 },
            { id: 'sc2', title: '背景：怀疑与证据是两回事', kind: 'context', status: 'done', brief: '区分怀疑和证据', keyPoints: ['商业调查', '私人关系'], evidence: [], targetChars: 80 },
          ],
        },
        drafts: [
          { id: 'd1', outlineId: 'sc1', text: '先把规模说清楚。\n\n那笔债务已经超过 1.1 万亿美元。\n\n这不是某一家公司的账单。', updatedAt: '2026-11-28T00:00:00.000Z' },
          { id: 'd2', outlineId: 'sc2', text: '接下来看背景。\n\n商业调查和私人关系是两回事。', updatedAt: '2026-11-28T00:00:00.000Z' },
        ],
      },
      voice: {
        status: '已录',
        updatedAt: '2026-11-28T00:10:00.000Z',
        audioDuration: 100,
        segments: [
          { id: 'v1', sectionId: 'sc1', startSeconds: 0, endSeconds: 60, durationSeconds: 60 },
          { id: 'v2', sectionId: 'sc2', startSeconds: 60, endSeconds: 100, durationSeconds: 40 },
        ],
      },
      board: {
        timing: { mode: 'voice', rate: 245, granularity: 'normal', totalSeconds: 0, voiceSeconds: 100, at: '' },
        meta: { bySection: {}, audit: { at: '', summary: {} } },
        shots: [],
      },
      assets: [
        { id: 'a1', code: 'P01', kind: 'news', usage: '新闻原片', source: '素材库', file: 'x.mp4', status: '已采用' },
      ],
    },
    ...overrides,
  })
}

function rawShots() {
  return [
    { narration: '先把规模说清楚。', kind: 'transition', route: 'card', visual: '章节卡', evidenceNature: 'analysis', onScreenText: '先把规模说清楚' },
    {
      narration: '那笔债务已经超过 1.1 万亿美元。', kind: 'data', route: 'chart', visual: '大数字卡', evidenceNature: 'data',
      onScreenText: '1.1 万亿美元｜算力相关债务规模｜2026', evidence: ['F01'],
      numbers: [{ label: '算力相关债务规模', value: 1.1, unit: '万亿美元', period: '2026', display: '1.1 万亿美元', evidence: 'F01' }],
      chart: { type: 'stat', title: '算力相关债务规模', unit: '万亿美元', period: '2026', source: 'F01', status: 'ready', data: [{ label: '规模', value: 1.1, display: '1.1 万亿美元' }] },
    },
    { narration: '这不是某一家公司的账单。', kind: 'broll', route: 'stock', visual: '数据中心走廊空镜', evidenceNature: 'analysis', evidence: [] },
  ]
}

function normalizedFixture() {
  const project = fixture()
  const section = boardSections(project).sections[0]
  return { project, section, result: normalizeBoardResult({ shots: rawShots(), plan: '三组', reply: 'ok', change: '首版' }, section) }
}

function allShots(project) {
  const sections = boardSections(project).sections
  return [
    ...normalizeBoardResult({ shots: rawShots() }, sections[0]).shots,
    ...normalizeBoardResult({
      shots: [
        { narration: '接下来看背景。', kind: 'broll', route: 'stock', visual: '空镜' },
        { narration: '商业调查和私人关系是两回事。', kind: 'diagram', route: 'card', visual: '对比卡', evidenceNature: 'analysis' },
      ],
    }, sections[1]).shots,
  ]
}

test('boardSections 带配音时长、数值结论与干净文本', () => {
  const project = fixture()
  const context = boardSections(project)
  assert.equal(context.sections.length, 2)
  assert.equal(context.sections[0].chars, 36)
  assert.equal(context.sections[0].actualSeconds, 60)
  assert.equal(context.sections[0].timingSource, 'voice')
  assert.equal(context.sections[0].dataFindings.length, 1)
  assert.equal(context.sections[0].dataFindings[0].code, 'F01')
  assert.equal(context.sections[1].actualSeconds, 40)
  assert.equal(context.rate, 245)
  assert.equal(context.findings[0].code, 'F01')
  assert.equal(context.materials[0].code, 'M01')
})

test('normalizeBoardResult 逐字锚定、容错空白标点、丢弃伪造旁白与重叠', () => {
  const project = fixture()
  const section = boardSections(project).sections[0]
  const result = normalizeBoardResult({
    shots: [
      { narration: '先把规模说清楚', kind: 'transition', route: 'card', visual: '卡' },
      { narration: '不存在的句子', kind: 'broll', route: 'stock', visual: '空镜' },
      { narration: '那笔债务已经超过 1.1 万亿美元', kind: 'data', route: 'chart', visual: '数字卡' },
      { narration: '那笔债务已经超过 1.1 万亿美元', kind: 'data', route: 'chart', visual: '重复' },
      { narration: '这不是某一家公司的账单。', kind: 'broll', route: 'stock', visual: '空镜' },
    ],
  }, section)
  assert.equal(result.shots.length, 3)
  assert.equal(result.dropped.length, 2)
  assert.equal(result.shots[0].narration, '先把规模说清楚。')
  assert.equal(result.shots[1].narration, '那笔债务已经超过 1.1 万亿美元。')
  assert.equal(result.shots[2].narration, '这不是某一家公司的账单。')
  assert.equal(result.coverage, 1)
  assert.equal(result.gaps.length, 0)
  assert.equal(result.shots[1].sectionId, 'sc1')
  assert.equal(result.shots[1].startChar < result.shots[1].endChar, true)
})

test('coverageOf 只统计非空白字符并给出缺口', () => {
  const text = '第一段文字。\n\n第二段文字。\n\n第三段文字。'
  const first = text.indexOf('第一段文字。')
  const third = text.indexOf('第三段文字。')
  const coverage = coverageOf(text, [{ startChar: first, endChar: first + 6 }, { startChar: third, endChar: third + 6 }])
  assert.equal(coverage.totalChars, 18)
  assert.equal(coverage.coveredChars, 12)
  assert.equal(coverage.coverage < 1, true)
  assert.equal(coverage.gaps.length, 1)
  assert.match(coverage.gaps[0].text, /第二段文字/)
})

test('alignBoard 节内按旁白字数分配，节边界等于配音打点', () => {
  const project = fixture()
  const aligned = alignBoard(project, allShots(project))
  const shots = aligned.shots
  assert.equal(aligned.timing.mode, 'voice')
  assert.equal(aligned.timing.totalSeconds, 100)
  assert.equal(shots[0].timeIn, '00:00.00')
  // 第一节最后一镜必须等于 60 秒
  const firstSectionShots = shots.filter((shot) => shot.sectionId === 'sc1')
  assert.equal(firstSectionShots[firstSectionShots.length - 1].timeOut, '01:00.00')
  const secondSectionShots = shots.filter((shot) => shot.sectionId === 'sc2')
  assert.equal(secondSectionShots[0].timeIn, '01:00.00')
  assert.equal(secondSectionShots[secondSectionShots.length - 1].timeOut, '01:40.00')
  // 连续、无重叠
  for (let index = 1; index < shots.length; index += 1) {
    assert.equal(shots[index].timeIn, shots[index - 1].timeOut)
  }
  // 总秒数 = 各节配音时长之和
  assert.equal(Math.round(shots.reduce((sum, shot) => sum + shot.seconds, 0) * 100) / 100, 100)
})

test('alignBoard 没有配音时按字数估算，混合模式可见', () => {
  const project = fixture()
  project.stages.voice.segments = []
  project.stages.voice.audioDuration = 0
  project.stages.voice.totalSeconds = 0
  project.stages.voice.updatedAt = ''
  const { result } = normalizedFixtureFor(project)
  const aligned = alignBoard(project, result.shots)
  assert.equal(aligned.timing.mode, 'estimate')
  assert.equal(aligned.timing.totalSeconds > 0, true)
  const mixed = fixture()
  mixed.stages.voice.segments = [mixed.stages.voice.segments[0]]
  const mixedResult = normalizeBoardResult({ shots: rawShots() }, boardSections(mixed).sections[0])
  const mixedAligned = alignBoard(mixed, [...mixedResult.shots, ...normalizeBoardResult({ shots: [{ narration: '接下来看背景。', kind: 'broll', route: 'stock', visual: '背景' }, { narration: '商业调查和私人关系是两回事。', kind: 'diagram', route: 'card', visual: '卡' }] }, boardSections(mixed).sections[1]).shots])
  assert.equal(mixedAligned.timing.mode, 'mixed')
})

function normalizedFixtureFor(project) {
  const section = boardSections(project).sections[0]
  return { project, result: normalizeBoardResult({ shots: rawShots() }, section) }
}

test('auditBoard 抓数字未上屏、无来源、数据结论未上屏', () => {
  const { project, section } = normalizedFixture()
  const shots = normalizeBoardResult({ shots: rawShots() }, section).shots
  // 正常：数字上屏、F01 有 data 镜头
  const ok = auditBoard(project, shots)
  assert.equal(ok.summary.offscreen, 0)
  assert.equal(ok.summary.missingFindings, 0)
  // 去掉上屏与图表：数字未上屏 + 数据结论未上屏
  const broken = shots.map((shot) => ({ ...shot, numbers: [], chart: null, onScreenText: '' }))
  const audit = auditBoard(project, broken)
  assert.ok(audit.summary.offscreen >= 1)
  assert.ok(audit.summary.missingFindings >= 1)
  assert.ok(audit.warnings.some((row) => row.code === 'number_offscreen' && row.token.includes('1.1')))
  assert.ok(audit.warnings.some((row) => row.code === 'finding_not_on_screen' && row.token === 'F01'))
})

test('auditBoard 抓图表数值与来源不一致、未知证据/素材、缺画面', () => {
  const { project, section } = normalizedFixture()
  const shots = normalizeBoardResult({ shots: rawShots() }, section).shots
  shots[1] = {
    ...shots[1],
    chart: { ...shots[1].chart, source: 'F01', data: [{ id: 'p1', label: '规模', value: 9.9, display: '9.9 万亿美元' }] },
    evidence: ['F99'],
    assetCodes: ['Z99'],
    visual: '',
  }
  const audit = auditBoard(project, shots)
  assert.ok(audit.warnings.some((row) => row.code === 'chart_value_mismatch'))
  assert.ok(audit.warnings.some((row) => row.code === 'unknown_evidence'))
  assert.ok(audit.warnings.some((row) => row.code === 'unknown_asset'))
  assert.ok(audit.warnings.some((row) => row.code === 'no_visual'))
  assert.ok(audit.summary.unknownEvidence >= 1)
  assert.ok(audit.summary.missingVisual >= 1)
})

test('auditBoard 待补数据与覆盖缺口', () => {
  const project = fixture()
  const section = boardSections(project).sections[0]
  const result = normalizeBoardResult({
    shots: [
      { narration: '先把规模说清楚。', kind: 'transition', route: 'card', visual: '卡' },
      { narration: '这不是某一家公司的账单。', kind: 'broll', route: 'stock', visual: '空镜' },
    ],
  }, section)
  const audit = auditBoard(project, result.shots)
  assert.ok(audit.warnings.some((row) => row.code === 'coverage_gap'))
  assert.ok(audit.summary.missingFindings >= 1)
})

test('planBoard 对齐+审计，返回节元数据与 stale', () => {
  const { project, result } = normalizedFixture()
  project.stages.board.meta.bySection.sc1 = {
    at: '2026-11-28T00:00:00.000Z', scriptUpdatedAt: '2026-11-28T00:00:00.000Z', voiceUpdatedAt: '2026-11-28T00:10:00.000Z',
  }
  const plan = planBoard(project, { shots: result.shots, align: true })
  assert.equal(plan.ok, true)
  assert.equal(plan.timing.totalSeconds, 100)
  assert.equal(plan.sectionMeta.sc1.coverage, 1)
  assert.equal(plan.sectionMeta.sc1.seconds > 0, true)
  assert.equal(plan.stale.script, false)
  assert.equal(plan.stale.voice, false)
  assert.equal(plan.summary.missingFindings, 0)
  // 文案改晚于生成 → script_changed
  project.stages.script.drafts[0].updatedAt = '2026-11-28T01:00:00.000Z'
  const stale = planBoard(project, { shots: result.shots, align: false })
  assert.ok(stale.warnings.some((row) => row.code === 'script_changed'))
})

test('提示词包含本节原文、F/M 编号、数字上屏要求与提交契约提示', () => {
  const project = fixture()
  const context = boardSections(project)
  const prompt = composeBoardSectionPrompt({ system: FALLBACK_BOARD_SYSTEM, user: FALLBACK_BOARD_SECTION, version: 'test' }, {
    title: project.title,
    thesis: project.stages.script.outline.thesis,
    outlineSections: context.sections,
    section: context.sections[0],
    findings: context.findings,
    materials: context.materials,
    assets: context.assets,
    granularity: 'fine',
  })
  assert.match(prompt.user, /那笔债务已经超过 1.1 万亿美元/)
  assert.match(prompt.user, /F01/)
  assert.match(prompt.user, /M01/)
  assert.match(prompt.user, /数字/)
  assert.match(prompt.system, /submit_result/)
  assert.equal(prompt.granularity, 'fine')
  assert.equal(prompt.targetShots >= 2, true)
})

test('boardMarkdown / boardCsv 导出四列表与 Excel BOM', () => {
  const { project, result } = normalizedFixture()
  const aligned = alignBoard(project, result.shots)
  const audit = auditBoard(project, aligned.shots)
  const md = boardMarkdown(project, aligned.shots, { sections: boardSections(project).sections, summary: audit.summary })
  assert.match(md, /^---\n期：AI 泡沫要炸了吗？/)
  assert.match(md, /## 1\. 开场：先把规模说清楚/)
  assert.match(md, /\| 时间 \| 旁白 \| 画面与声音 \| 来源与证据 \|/)
  assert.match(md, /那笔债务已经超过 1\.1 万亿美元/)
  assert.match(md, /【提示词】|【上屏】/)
  const csv = boardCsv(project, aligned.shots)
  assert.equal(csv.charCodeAt(0), 0xFEFF)
  assert.match(csv, /序号,镜号,小节,入点/)
  assert.match(csv, /1\.1 万亿美元/)
})

test('boardGenerate 按节生成并推送 section/done 事件（假模型）', async () => {
  const project = fixture()
  const json = JSON.stringify({
    plan: '三组',
    shots: [
      { narration: '先把规模说清楚。', kind: 'transition', route: 'card', visual: '章节卡', evidenceNature: 'analysis' },
      { narration: '那笔债务已经超过 1.1 万亿美元。', kind: 'data', route: 'chart', visual: '数字卡', evidenceNature: 'data', evidence: ['F01'], onScreenText: '1.1 万亿美元', numbers: [{ label: '规模', value: 1.1, unit: '万亿美元', period: '2026', display: '1.1 万亿美元', evidence: 'F01' }], chart: { type: 'stat', title: '规模', unit: '万亿美元', period: '2026', source: 'F01', status: 'ready', data: [{ label: '规模', value: 1.1, display: '1.1 万亿美元' }] } },
      { narration: '这不是某一家公司的账单。', kind: 'broll', route: 'stock', visual: '空镜', evidenceNature: 'analysis' },
    ],
  })
  const ctx = {
    get: (name) => {
      if (name === 'agentDefaultModel') return { currentSelection: () => ({ provider: 'test', model: 'test-model' }) }
      if (name === 'connection') return { requestRejection: () => undefined }
      if (name === 'llm') {
        return {
          prepareCall: async () => ({
            config: {},
            stream: async function* () {
              yield { type: 'text-delta', index: 0, text: json }
              yield { type: 'finish', reason: { kind: 'stop' } }
            },
          }),
        }
      }
      return undefined
    },
  }
  const store = {
    async read() {
      return { state: { meta: { roots: [] }, projects: [project] }, revision: 1, savedAt: '' }
    },
  }
  const events = []
  const summary = await boardGenerate(ctx, store, { projectId: 'ep_board', sectionIds: ['sc1'], mode: 'fresh' }, {
    onEvent: (event, data) => events.push({ event, data }),
  })
  assert.equal(summary.done, 1)
  assert.equal(summary.failed, 0)
  assert.ok(events.some((row) => row.event === 'section' && row.data.sectionId === 'sc1'))
  assert.ok(events.some((row) => row.event === 'done'))
  const sectionEvent = events.find((row) => row.event === 'section').data
  assert.equal(sectionEvent.shots.length, 3)
  assert.match(sectionEvent.shots[1].narration, /1\.1 万亿美元/)
})
