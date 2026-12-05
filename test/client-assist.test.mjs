// 客户端「共写助手」链路测试：真实 client store + 假 SSE 流（不联网、不调模型）。
// 验证：事件解析、reasoning/text 累积、done 后写入消息、取消、错误处理。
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

const fakeWindow = {
  addEventListener() {},
  removeEventListener() {},
  localStorage: { getItem: () => null, setItem() {} },
}
const fakeReact = {
  createElement: () => ({}),
  useState: (value) => [value, () => {}],
  useEffect: () => {},
  useMemo: (fn) => fn(),
  useRef: (value) => ({ current: value }),
  useCallback: (fn) => fn,
  useSyncExternalStore: () => 0,
}
const api = new Function('window', 'document', 'navigator', 'React', 'h', code)(
  fakeWindow,
  { createElement: () => ({}) },
  { clipboard: null },
  fakeReact,
  () => ({}),
)

function projectFixture() {
  return api.fmNormalizeProject({
    id: 'ep_client',
    title: 'AI 泡沫',
    stage: 'script',
    stages: {
      topic: { question: 'AI 泡沫有多大？', angle: '债务视角' },
      script: {
        outline: {
          thesis: '债务风险',
          sections: [
            { id: 'sc1', title: '开场', brief: '抓人', keyPoints: ['反差'], evidence: ['M01'], targetChars: 140, kind: 'hook', status: 'doing' },
            { id: 'sc2', title: '背景', brief: '铺背景', keyPoints: [], evidence: [], targetChars: 300, kind: 'context', status: 'open' },
          ],
        },
        drafts: [{ id: 'd1', outlineId: 'sc1', text: '这次辞职真的是疑点重重。' }],
      },
    },
  })
}

function makeStore() {
  const store = api.fmCreateStore({})
  store.state = api.fmEmptyState()
  store.state.projects = [projectFixture()]
  store.selectedId = 'ep_client'
  store.scheduleSave = () => {}
  store.scheduleCache = () => {}
  store.toast = () => {}
  return store
}

/** 假 fetch：按块推 SSE，支持 abort；不联网。 */
function sseFetch(chunks, { hang = false } = {}) {
  return async (url, init) => {
    const encoder = new TextEncoder()
    const signal = init && init.signal
    const stream = new ReadableStream({
      start(controller) {
        let index = 0
        let closed = false
        const finish = (error) => {
          if (closed) return
          closed = true
          clearInterval(timer)
          try {
            if (error) controller.error(error)
            else controller.close()
          } catch {
            /* already closed */
          }
        }
        const timer = setInterval(() => {
          if (signal && signal.aborted) {
            finish(new DOMException('Aborted', 'AbortError'))
            return
          }
          if (index >= chunks.length) {
            if (!hang) finish()
            return
          }
          controller.enqueue(encoder.encode(chunks[index]))
          index += 1
        }, 5)
        if (signal) {
          signal.addEventListener('abort', () => finish(new DOMException('Aborted', 'AbortError')), { once: true })
        }
      },
    })
    return new Response(stream, { status: 200, headers: { 'content-type': 'text/event-stream' } })
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

test('askScriptAssistant 解析 SSE，把思维链与正文写进消息', async () => {
  const store = makeStore()
  const realFetch = globalThis.fetch
  globalThis.fetch = sseFetch([
    'event: search\ndata: {"status":"start","queries":["AI 泡沫 债务"]}\n\n',
    'event: search\ndata: {"status":"done","sources":[{"id":"W1","title":"示例来源","url":"https://example.com/a","snippet":"网页摘要"}],"skipped":""}\n\n',
    `event: meta\ndata: ${JSON.stringify({ refs: [{ kind: 'material', code: 'M01', title: '资料一' }], promptVersion: 'v1', sectionId: 'sc1' })}\n\n`,
    'event: reasoning\ndata: {"text":"先核对证据。"}\n\n',
    'event: reasoning\ndata: {"text":"再判断节奏。"}\n\n',
    'event: text\ndata: {"text":"这段开头可以更具体。"}\n\n',
    `event: done\ndata: ${JSON.stringify({ model: 'm', provider: 'p', refs: [{ kind: 'material', code: 'M01', title: '资料一' }], web: [{ id: 'W1', title: '示例来源', url: 'https://example.com/a', snippet: '网页摘要' }], elapsedMs: 12, at: '2026-11-28T00:00:00.000Z', usage: { inputTokens: 10, outputTokens: 20 } })}\n\n`,
  ])
  try {
    const ok = await store.askScriptAssistant('ep_client', { sectionId: 'sc1', mode: 'review' })
    assert.equal(ok, true)
  } finally {
    globalThis.fetch = realFetch
  }
  const script = store.state.projects[0].stages.script
  assert.equal(store.script.assist.running, false)
  assert.equal(script.assistant.messages.length, 2)
  const [user, assistant] = script.assistant.messages
  assert.equal(user.role, 'user')
  assert.equal(assistant.role, 'assistant')
  assert.equal(assistant.sectionId, 'sc1')
  assert.equal(assistant.text, '这段开头可以更具体。')
  assert.equal(assistant.reasoning, '先核对证据。再判断节奏。')
  assert.equal(assistant.model, 'm')
  assert.equal(assistant.refs[0].code, 'M01')
  assert.equal(assistant.web[0].id, 'W1')
  assert.equal(assistant.web[0].url, 'https://example.com/a')
  assert.equal(assistant.usage.outputTokens, 20)
  // 完成后流式缓冲清空，避免界面重复显示
  assert.equal(store.script.assist.text, '')
  assert.equal(store.script.assist.reasoning, '')
})

test('askScriptAssistant 保留每个小节自己的对话', async () => {
  const store = makeStore()
  const realFetch = globalThis.fetch
  globalThis.fetch = sseFetch([
    'event: meta\ndata: {"refs":[],"sectionId":"sc2"}\n\n',
    'event: text\ndata: {"text":"背景节回复。"}\n\n',
    'event: done\ndata: {"model":"m","provider":"p","refs":[],"at":"2026-11-28T00:00:00.000Z"}\n\n',
  ])
  try {
    await store.askScriptAssistant('ep_client', { sectionId: 'sc2', mode: 'review' })
    await store.askScriptAssistant('ep_client', { sectionId: 'sc1', mode: 'review' })
  } finally {
    globalThis.fetch = realFetch
  }
  const messages = store.state.projects[0].stages.script.assistant.messages
  assert.equal(messages.filter((row) => row.sectionId === 'sc2').length, 2)
  assert.equal(messages.filter((row) => row.sectionId === 'sc1').length, 2)
})

test('cancelScriptAssist 中止流式请求并标记已停止', async () => {
  const store = makeStore()
  const realFetch = globalThis.fetch
  globalThis.fetch = sseFetch(
    [
      'event: meta\ndata: {"refs":[],"sectionId":"sc1"}\n\n',
      'event: reasoning\ndata: {"text":"正在想。"}\n\n',
    ],
    { hang: true },
  )
  try {
    const pending = store.askScriptAssistant('ep_client', { sectionId: 'sc1', mode: 'review' })
    await sleep(35)
    assert.equal(store.script.assist.running, true)
    store.cancelScriptAssist()
    const ok = await pending
    assert.equal(ok, false)
  } finally {
    globalThis.fetch = realFetch
  }
  assert.equal(store.script.assist.running, false)
  assert.equal(store.script.assist.cancelled, true)
  assert.equal(store.state.projects[0].stages.script.assistant.messages.length, 0)
})

test('改写模式保存选中范围，供「替换选中」使用', async () => {
  const store = makeStore()
  const realFetch = globalThis.fetch
  globalThis.fetch = sseFetch([
    'event: meta\ndata: {"refs":[],"sectionId":"sc1"}\n\n',
    'event: text\ndata: {"text":"这次辞职，确实透着蹊跷。"}\n\n',
    'event: done\ndata: {"model":"m","provider":"p","refs":[],"at":"2026-11-28T00:00:00.000Z"}\n\n',
  ])
  try {
    const ok = await store.askScriptAssistant('ep_client', {
      sectionId: 'sc1',
      mode: 'rewrite',
      selection: { start: 0, end: 4, text: '这次辞职' },
    })
    assert.equal(ok, true)
  } finally {
    globalThis.fetch = realFetch
  }
  const messages = store.state.projects[0].stages.script.assistant.messages
  assert.equal(messages.length, 2)
  assert.equal(messages[0].mode, 'rewrite')
  assert.equal(messages[0].text, '这次辞职')
  assert.equal(messages[1].mode, 'rewrite')
  assert.equal(messages[1].target.text, '这次辞职')
  assert.equal(messages[1].target.start, 0)
  assert.equal(messages[1].target.end, 4)
})

test('askScriptAssistant 收到 error 事件时不写消息', async () => {
  const store = makeStore()
  const realFetch = globalThis.fetch
  globalThis.fetch = sseFetch([
    'event: meta\ndata: {"refs":[],"sectionId":"sc1"}\n\n',
    'event: reasoning\ndata: {"text":"想了一半。"}\n\n',
    'event: error\ndata: {"error":"模型超时"}\n\n',
  ])
  try {
    const ok = await store.askScriptAssistant('ep_client', { sectionId: 'sc1', mode: 'review' })
    assert.equal(ok, false)
  } finally {
    globalThis.fetch = realFetch
  }
  assert.equal(store.state.projects[0].stages.script.assistant.messages.length, 0)
  assert.match(store.script.assist.error, /模型超时/)
  assert.equal(store.script.assist.reasoning, '想了一半。')
})
