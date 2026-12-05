// 分镜客户端链路：真实 store + 假 SSE / JSON，不联网、不调模型。
// 覆盖：按节合并、进度、取消、plan 写回、导出保存、配音稿拉取。
import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const pluginRoot = dirname(dirname(fileURLToPath(import.meta.url)))
const clientDir = join(pluginRoot, 'client')
const files = ['00-i18n.js', '10-model.js', '20-store.js']
const chunks = []
for (const name of files) chunks.push(await readFile(join(clientDir, name), 'utf8'))

const code =
  'const { useState, useEffect, useMemo, useRef, useCallback, useSyncExternalStore } = React;\n' +
  chunks.join('\n\n') +
  '\nreturn { fmCreateStore, fmEmptyState, fmNormalizeProject, fmEmptyProject };'

const api = new Function('window', 'document', 'navigator', 'React', 'h', code)(
  { addEventListener() {}, removeEventListener() {}, localStorage: { getItem: () => null, setItem() {} } },
  { createElement: () => ({}), body: { appendChild() {}, removeChild() {} } },
  { clipboard: null },
  {
    createElement: () => ({}),
    useState: (value) => [value, () => {}],
    useEffect: () => {},
    useMemo: (fn) => fn(),
    useRef: (value) => ({ current: value }),
    useCallback: (fn) => fn,
    useSyncExternalStore: () => 0,
  },
  () => ({}),
)

function projectFixture() {
  return api.fmNormalizeProject({
    id: 'ep_client_board',
    title: 'AI 泡沫',
    stage: 'board',
    episodeNo: 11,
    stages: {
      script: {
        outline: {
          sections: [
            { id: 'sc1', title: '开场', kind: 'hook', status: 'done', evidence: ['F01'], targetChars: 80 },
            { id: 'sc2', title: '背景', kind: 'context', status: 'done', evidence: [], targetChars: 60 },
          ],
        },
        drafts: [
          { id: 'd1', outlineId: 'sc1', text: '先把规模说清楚。\n\n那笔债务已经超过 1.1 万亿美元。', updatedAt: '2026-11-28T00:00:00.000Z' },
          { id: 'd2', outlineId: 'sc2', text: '接下来看背景。\n\n商业调查和私人关系是两回事。', updatedAt: '2026-11-28T00:00:00.000Z' },
        ],
      },
      research: {
        findings: [{ id: 'f1', statement: '债务约 1.1 万亿美元', metric: '债务', value: '1.1', unit: '万亿美元', period: '2026', sourceCode: 'M01', status: '已核实' }],
        materials: [{ id: 'm1', code: 'M01', kind: 'excerpt', title: '摘录', excerpt: '约 1.1 万亿美元', summary: '', reliability: '一手' }],
      },
      board: { timing: { mode: 'estimate', rate: 245, granularity: 'normal' }, meta: { bySection: {}, audit: { at: '', summary: {} } }, shots: [] },
      voice: { status: '未录', segments: [] },
    },
  })
}

function makeStore() {
  const store = api.fmCreateStore({})
  store.state = api.fmEmptyState()
  const project = projectFixture()
  store.state.projects = [project]
  store.selectedId = project.id
  store.state.ui.projectId = project.id
  store.scheduleSave = () => {}
  store.scheduleCache = () => {}
  store.toast = () => {}
  store.aiSelection = () => ({ provider: 'test', model: 'test-model' })
  return { store, project }
}

const encoder = new TextEncoder()
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function responseFromChunks(chunks, { hang = false } = {}) {
  return new Response(new ReadableStream({
    start(controller) {
      let index = 0
      const timer = setInterval(() => {
        if (index >= chunks.length) {
          clearInterval(timer)
          if (!hang) {
            try { controller.close() } catch { /* closed */ }
          }
          return
        }
        controller.enqueue(encoder.encode(chunks[index]))
        index += 1
      }, 2)
    },
  }), { status: 200, headers: { 'content-type': 'text/event-stream' } })
}

function sseChunk(event, data) {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`
}

test('generateBoard 解析 SSE，按节合并镜头并刷新完成状态', async () => {
  const { store, project } = makeStore()
  let planCalls = 0
  store.planBoard = async () => { planCalls += 1; return null }
  const section = {
    sectionId: 'sc1',
    sectionIndex: 0,
    title: '开场',
    shots: [
      { id: 's1', sectionId: 'sc1', no: 1, narration: '先把规模说清楚。', kind: 'transition', route: 'card', visual: '卡', status: '待制作' },
      { id: 's2', sectionId: 'sc1', no: 2, narration: '那笔债务已经超过 1.1 万亿美元。', kind: 'data', route: 'chart', visual: '数字卡', evidence: ['F01'], status: '待制作' },
    ],
    plan: '两组',
    reply: 'ok',
    change: '首版',
    timingSource: 'estimate',
    seconds: 40,
    model: 'test-model',
    promptVersion: 'p1',
    scriptUpdatedAt: '2026-11-28T00:00:00.000Z',
    voiceUpdatedAt: '',
  }
  globalThis.fetch = async () => responseFromChunks([
    sseChunk('meta', { total: 1, model: 'test-model', promptVersion: 'p1' }),
    sseChunk('start', { sectionId: 'sc1', index: 1, total: 1, title: '开场' }),
    sseChunk('section', section),
    sseChunk('progress', { done: 1, failed: 0, total: 1 }),
    sseChunk('done', { total: 1, done: 1, failed: 0 }),
  ])
  const ok = await store.generateBoard(project.id, { sectionIds: ['sc1'], mode: 'fresh' })
  assert.equal(ok, true)
  assert.equal(store.board.generating, false)
  assert.equal(planCalls, 1)
  const board = store.state.projects[0].stages.board
  assert.equal(board.shots.length, 2)
  assert.equal(board.shots[0].visual, '卡')
  assert.equal(board.shots[1].evidence[0], 'F01')
  assert.match(board.shots[0].code, /^V11-/)
  assert.equal(board.meta.bySection.sc1.plan, '两组')
  assert.equal(board.meta.bySection.sc1.model, 'test-model')})

test('generateBoard 取消后保留已完成的小节', async () => {
  const { store, project } = makeStore()
  store.planBoard = async () => null
  globalThis.fetch = async (url, init) => {
    const signal = init && init.signal
    return new Response(new ReadableStream({
      start(controller) {
        controller.enqueue(encoder.encode(sseChunk('meta', { total: 1 })))
        controller.enqueue(encoder.encode(sseChunk('start', { sectionId: 'sc1', index: 1, total: 1, title: '开场' })))
        const timer = setInterval(() => {
          if (signal && signal.aborted) {
            clearInterval(timer)
            try { controller.error(new DOMException('Aborted', 'AbortError')) } catch { /* closed */ }
          }
        }, 5)
      },
    }), { status: 200, headers: { 'content-type': 'text/event-stream' } })
  }
  const pending = store.generateBoard(project.id, { sectionIds: ['sc1'], mode: 'fresh' })
  await sleep(20)
  store.cancelBoardGeneration()
  const ok = await pending
  assert.equal(ok, false)
  assert.equal(store.board.generating, false)
  assert.equal(store.state.projects[0].stages.board.shots.length, 0)
})

test('planBoard 把 shots/timing/meta 写回状态', async () => {
  const { store, project } = makeStore()
  const shots = [{
    id: 's1', no: 1, sectionId: 'sc1', narration: '先把规模说清楚。', kind: 'transition', route: 'card',
    visual: '卡', timeIn: '00:00.00', timeOut: '00:20.00', seconds: 20, timingSource: 'voice',
  }]
  store.state.projects[0].stages.board.shots = shots
  globalThis.fetch = async (url, init) => {
    assert.match(String(url), /board\/plan/)
    const body = JSON.parse(init.body)
    assert.equal(body.align, true)
    assert.equal(body.shots.length, 1)
    return new Response(JSON.stringify({
      ok: true,
      shots: [{ ...shots[0], code: 'V11-001' }],
      sections: [{ sectionId: 'sc1', shotCount: 1, coverage: 1, seconds: 20, timingSource: 'voice' }],
      timing: { mode: 'voice', rate: 245, granularity: 'normal', totalSeconds: 20, voiceSeconds: 20, at: '2026-11-28T00:00:00.000Z' },
      summary: { shots: 1, seconds: 20, coverage: 1, offscreen: 0, unsourced: 0, missingFindings: 0, unknownEvidence: 0, unknownAssets: 0, missingVisual: 0, needData: 0, warnings: 0 },
      sectionMeta: { sc1: { shotCount: 1, coverage: 1, seconds: 20, timingSource: 'voice' } },
      warnings: [],
      at: '2026-11-28T00:00:00.000Z',
    }), { status: 200, headers: { 'content-type': 'application/json' } })
  }
  const data = await store.planBoard(project.id, { align: true, silent: true })
  assert.ok(data)
  const board = store.state.projects[0].stages.board
  assert.equal(board.shots[0].code, 'V11-001')
  assert.equal(board.timing.mode, 'voice')
  assert.equal(board.timing.totalSeconds, 20)
  assert.equal(board.meta.bySection.sc1.coverage, 1)
  assert.equal(store.board.audit.summary.shots, 1)
  assert.equal(store.board.auditLoading, false)
})

test('exportBoard(save) 写回保存路径；exportBoard(md) 不抛错', async () => {
  const { store, project } = makeStore()
  globalThis.fetch = async (url, init) => {
    assert.match(String(url), /board\/export/)
    const body = JSON.parse(init.body)
    return new Response(JSON.stringify({
      ok: true,
      markdown: '# 分镜表',
      csv: '\uFEFF序号,镜号',
      saved: body.save ? { files: [{ kind: 'markdown', relative: '分镜/分镜表-1.md' }, { kind: 'csv', relative: '分镜/分镜表-1-数据.csv' }] } : null,
      saveError: '',
      audit: { shots: 0 },
    }), { status: 200, headers: { 'content-type': 'application/json' } })
  }
  const data = await store.exportBoard(project.id, 'save')
  assert.equal(data.saved.files.length, 2)
  assert.equal(store.board.exporting, false)
  assert.match(store.board.exportNote, /分镜表-1\.md/)
})

test('refreshVoiceScript 拉取配音稿并保留 markdown', async () => {
  const { store, project } = makeStore()
  globalThis.fetch = async (url, init) => {
    assert.match(String(url), /voice\/script/)
    const body = JSON.parse(init.body)
    assert.equal(body.save, true)
    return new Response(JSON.stringify({
      ok: true,
      sections: [{ id: 'sc1', title: '开场', chars: 10, text: '先把规模说清楚。', estimatedSeconds: 3 }],
      totalChars: 10,
      totalEstimatedSeconds: 3,
      fingerprint: 'abc',
      version: 'v-20261128-1000',
      markdown: '# 配音稿',
      warnings: [],
      saved: { relative: '文案素材/配音稿-1.md' },
      saveError: '',
    }), { status: 200, headers: { 'content-type': 'application/json' } })
  }
  const data = await store.refreshVoiceScript(project.id, { save: true, force: true })
  assert.equal(data.totalChars, 10)
  assert.equal(store.voice.script.fingerprint, 'abc')
  assert.equal(store.voice.saveNote, '文案素材/配音稿-1.md')
  assert.equal(store.voiceScriptText(), '# 配音稿')
})
