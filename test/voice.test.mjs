// 配音稿与配音时间线：干净文本、字数/预计、指纹、旧 segments 迁移。不依赖 DSH。
import assert from 'node:assert/strict'
import test from 'node:test'

import {
  composeVoiceScript,
  projectScriptSections,
  scriptFingerprint,
  voiceScriptMarkdown,
  voiceSectionTiming,
  voiceTimeline,
  voiceTotalSeconds,
} from '../src/voice.js'
import { normalizeProject } from '../src/schema.js'

function fixture() {
  return normalizeProject({
    id: 'ep_voice',
    title: '配音测试',
    stages: {
      script: {
        outline: {
          sections: [
            { id: 'sc1', title: '开场', kind: 'hook', status: 'done', evidence: ['M01'], targetChars: 50 },
            { id: 'sc2', title: '已删小节', kind: 'context', status: 'cut' },
            { id: 'sc3', title: '空稿', kind: 'question', status: 'open' },
            { id: 'sc4', title: '结尾', kind: 'close', status: 'open' },
          ],
        },
        drafts: [
          { id: 'd1', outlineId: 'sc1', text: '第一句 [M01]。\n\n第二句，重点在这里。', updatedAt: '2026-11-28T00:00:00.000Z' },
          { id: 'd2', outlineId: 'sc3', text: '', updatedAt: '' },
          { id: 'd3', outlineId: 'sc4', text: '最后一句。', updatedAt: '' },
          { id: 'd4', outlineId: 'scX', text: '没挂上的旧稿', updatedAt: '' },
        ],
      },
      voice: {
        status: '已录',
        audioName: '全片.wav',
        audioDuration: 120,
        totalSeconds: 0,
        segments: [
          { id: 'v1', no: 1, sectionId: 'sc1', file: 'a.wav', seconds: 30, note: '' },
          { id: 'v2', no: 2, sectionId: 'sc4', file: 'b.wav', seconds: 20, note: '' },
        ],
      },
    },
  })
}

test('projectScriptSections 跳过 cut、标记缺稿、统计未挂大纲的稿', () => {
  const { sections, orphanDrafts, source } = projectScriptSections(fixture())
  assert.equal(source, 'outline')
  assert.deepEqual(sections.map((row) => row.id), ['sc1', 'sc3', 'sc4'])
  assert.equal(sections[0].text, '第一句。\n\n第二句，重点在这里。')
  assert.equal(sections[0].chars, 14)
  assert.equal(sections[1].missing, true)
  assert.equal(orphanDrafts, 1)
})

test('没有大纲时退回旧 parts', () => {
  const project = normalizeProject({
    id: 'p_legacy',
    stages: { script: { parts: [{ id: 'p1', part: '旧开头', paragraphs: [{ id: 'a', text: '你好 [F01]。' }] }] } },
  })
  const { sections, source } = projectScriptSections(project)
  assert.equal(source, 'parts')
  assert.equal(sections[0].title, '旧开头')
  assert.equal(sections[0].text, '你好。')
})

test('composeVoiceScript：干净文本、字数/预计、稳定指纹、提醒', () => {
  const project = fixture()
  const result = composeVoiceScript(project, { rate: 245 })
  assert.equal(result.sections.length, 3)
  assert.equal(result.totalChars, 14 + 0 + 5)
  assert.equal(result.totalEstimatedSeconds, Math.round((19 / 245) * 60 * 100) / 100)
  assert.match(result.version, /^v-\d{8}-\d{4}$/)
  assert.match(result.fingerprint, /^[0-9a-f]{12}$/)
  assert.equal(result.sections[0].estimatedSeconds, Math.round((14 / 245) * 60 * 100) / 100)
  assert.ok(result.warnings.some((row) => row.includes('空稿')))
  assert.ok(result.warnings.some((row) => row.includes('未挂到大纲')))
  // 只改引用标记，指纹不变
  const changed = fixture()
  changed.stages.script.drafts[0].text = '第一句 [F09]。\n\n第二句，重点在这里。'
  assert.equal(composeVoiceScript(changed).fingerprint, result.fingerprint)
  // 改正文，指纹变化
  const edited = fixture()
  edited.stages.script.drafts[0].text = '第一句。\n\n第二句，改过了。'
  assert.notEqual(composeVoiceScript(edited).fingerprint, result.fingerprint)
  assert.equal(scriptFingerprint(result.sections), result.fingerprint)
})

test('composeVoiceScript 没有文案时报 400', () => {
  const project = normalizeProject({ id: 'p_empty' })
  assert.throws(() => composeVoiceScript(project), (err) => err.status === 400)
})

test('voiceScriptMarkdown 带 front matter 和逐节正文', () => {
  const project = fixture()
  const result = composeVoiceScript(project)
  const markdown = voiceScriptMarkdown(result, project)
  assert.match(markdown, /^---\n期：配音测试/)
  assert.match(markdown, /# 配音稿/)
  assert.match(markdown, /## 1\. 开场/)
  assert.match(markdown, /第一句。\n\n第二句，重点在这里。/)
  assert.match(markdown, /## 提醒/)
  assert.ok(!markdown.includes('[M01]'))
})

test('voiceTimeline：旧 segments 累加起点，新打点保持原值', () => {
  const project = fixture()
  const timeline = voiceTimeline(project)
  assert.deepEqual(timeline.map((row) => [row.startSeconds, row.endSeconds, row.durationSeconds]), [
    [0, 30, 30],
    [30, 50, 20],
  ])
  const marked = fixture()
  marked.stages.voice.segments[0].startSeconds = 5
  marked.stages.voice.segments[0].endSeconds = 35
  marked.stages.voice.segments[1].startSeconds = 40
  marked.stages.voice.segments[1].endSeconds = 60
  const markedTimeline = voiceTimeline(marked)
  assert.deepEqual(markedTimeline.map((row) => [row.startSeconds, row.endSeconds]), [[5, 35], [40, 60]])
  assert.deepEqual(voiceSectionTiming(marked), {
    sc1: { startSeconds: 5, endSeconds: 35, durationSeconds: 30 },
    sc4: { startSeconds: 40, endSeconds: 60, durationSeconds: 20 },
  })
})

test('voiceTotalSeconds 优先录音总长，其次最后一段结束', () => {
  const project = fixture()
  assert.equal(voiceTotalSeconds(project), 120)
  delete project.stages.voice.audioDuration
  assert.equal(voiceTotalSeconds(project), 50)
})
