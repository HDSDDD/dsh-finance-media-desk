// 文案阶段（共写）Host 纯函数与路由测试：不联网，模型用假的流式 adapter。
import assert from 'node:assert/strict'
import test from 'node:test'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { callModelStream } from '../src/ai.js'
import { handle } from '../src/api.js'
import {
  composeScriptAssistPrompt,
  composeScriptOutlinePrompt,
  formatScriptOutlineForPrompt,
  loadPromptTemplates,
  scriptTaskInstruction,
} from '../src/prompts.js'
import { normalizeProject, normalizeState, wordCount } from '../src/schema.js'
import {
  normalizeScriptEvidence,
  normalizeScriptOutlineResult,
  scriptGrams,
  selectScriptRefs,
  splitResearchDraft,
} from '../src/script.js'
import { Store } from '../src/store.js'

/* ---------- 纯函数 ---------- */

test('normalizeScriptOutlineResult 保留同标题小节 id，并规整证据与类型', () => {
  const previous = [
    { id: 'sc-open', title: '开场：三天的反差', status: 'doing' },
    { id: 'sc-old', title: '旧小节', status: 'open' },
  ]
  const outline = normalizeScriptOutlineResult(
    {
      thesis: '董事会接受辞职，说明治理风险已经压过政策压力。',
      hook: '三天前还在支持，三天后接受辞职。',
      sections: [
        {
          title: '开场：三天的反差',
          brief: '用时间线抓住观众',
          keyPoints: ['11 月 8 日声明', '11 月 11 日辞职'],
          evidence: ['M01', 'F03', 'M01', '不是编号'],
          targetChars: 140,
          kind: 'hook',
        },
        { title: '董事会为什么愿意等', brief: '讲清信息差', keyPoints: ['调查进度'], evidence: ['M07'], targetChars: 700, kind: 'turn' },
      ],
      reply: '先写开场。',
      change: '首版',
    },
    previous,
  )
  assert.equal(outline.sections[0].id, 'sc-open')
  assert.equal(outline.sections[0].status, 'doing')
  assert.deepEqual(outline.sections[0].evidence, ['M01', 'F03'])
  assert.equal(outline.sections[1].kind, 'turn')
  assert.notEqual(outline.sections[1].id, 'sc-old')
  assert.equal(outline.change, '首版')
})

test('normalizeScriptOutlineResult 同标题只复用一个旧 id，避免两节共用一个稿', () => {
  const previous = [{ id: 'sc-a', title: '背景', status: 'open' }]
  const outline = normalizeScriptOutlineResult(
    {
      sections: [
        { title: '背景（一）', targetChars: 100, kind: 'context' },
        { title: '背景（二）', targetChars: 100, kind: 'context' },
      ],
    },
    previous,
  )
  const ids = outline.sections.map((row) => row.id)
  assert.equal(ids.filter((id) => id === 'sc-a').length, 1)
  assert.equal(new Set(ids).size, 2)
})

test('normalizeScriptEvidence 只收 M/F 编号', () => {
  assert.deepEqual(normalizeScriptEvidence(['M01、F03', 'm7', '2026 年', '', 3]), ['M01', 'F03', 'M7'])
})

test('splitResearchDraft 按二级标题切段', () => {
  const rows = splitResearchDraft('# 研究稿\n\n## 一、泡沫\n\n美国先进计算相关公开债务超过 1.1 万亿美元。截至 2026 年 10 月，发行节奏还在加快，数据中心 ABS 与设备租赁的现金流对不上，这是这一节的关键。\n\n## 二、反方\n\n反方认为这是会计口径问题，不能当作净债务。设备残值、租赁期限和担保结构都会改变判断，所以这条反方必须认真处理，不能一句带过。')
  assert.equal(rows.length, 2)
  assert.equal(rows[0].title, '一、泡沫')
  assert.match(rows[0].text, /1\.1 万亿美元/)
  assert.equal(rows[1].title, '二、反方')
})

test('scriptGrams 产生中文 bigram 与英文词', () => {
  const grams = scriptGrams('AI 资本开支 capEx')
  assert.ok(grams.has('资本'))
  assert.ok(grams.has('ai'))
  assert.ok(grams.has('capex'))
  assert.ok(!grams.has('我们'))
})

test('selectScriptRefs 优先这一节应挂的证据，并过滤无关条目', () => {
  const project = {
    stages: {
      research: {
        findings: [
          { id: 'f1', statement: '美国先进计算相关公开债务超过 1.1 万亿美元', sourceCode: 'M01', quote: '截至 2026 年 10 月，超过 1.1 万亿美元。', status: '待核', confidence: 'low', quoteVerified: true },
          { id: 'f2', statement: '天气会影响户外活动', sourceCode: 'M02', quote: '晴天适合出门。', status: '已核实', confidence: 'high', quoteVerified: true },
        ],
        materials: [
          { id: 'm1', code: 'M01', title: '先进计算债务与 AI 资本开支', summary: '先进计算相关债务规模与发行节奏。', keyPoints: [], chars: 3000 },
          { id: 'm2', code: 'M02', title: '周末天气', summary: '晴转多云。', keyPoints: [], chars: 800 },
        ],
        draft: { markdown: '# 研究稿\n\n## 一、泡沫\n\n美国先进计算相关公开债务超过 1.1 万亿美元，发行节奏在加快。这段够长，可以被检索。\n\n## 二、天气\n\n周末天气晴转多云，适合出门。这段也够长，但和主题无关。' },
        outline: { sections: [] },
      },
    },
  }
  const section = { id: 'sc1', title: 'AI 资本开支的债务', brief: '讲清债务规模', keyPoints: ['先进计算债务'], evidence: ['M01'], targetChars: 600 }
  const refs = selectScriptRefs({ project, section, draft: '美国先进计算相关公开债务超过 1.1 万亿美元', question: '' })
  assert.ok(refs.length > 0)
  const codes = refs.map((ref) => ref.code)
  assert.ok(codes.includes('M01') || codes.includes('F01'))
  assert.ok(!codes.includes('M02'))
  assert.ok(!refs.some((ref) => ref.title.includes('天气')))
})

test('selectScriptRefs 空稿时按大纲证据兜底，不让右侧全空', () => {
  const project = {
    stages: {
      research: {
        findings: [{ id: 'f1', statement: '一条结论', sourceCode: 'M01', quote: '引文', status: '待核', confidence: 'low' }],
        materials: [{ id: 'm1', code: 'M01', title: '资料一', summary: '摘要一', chars: 100 }],
        draft: { markdown: '' },
        outline: { sections: [] },
      },
    },
  }
  const section = { id: 'sc1', title: '开场', brief: '', keyPoints: [], evidence: ['M01'], targetChars: 140 }
  const refs = selectScriptRefs({ project, section, draft: '', question: '' })
  assert.ok(refs.length >= 1)
  assert.ok(refs.some((ref) => ref.code === 'M01' || ref.code === 'F01'))
})

test('提示词模板：口播大纲与共写助手都带关键上下文', async () => {
  const outlineTemplates = await loadPromptTemplates('script-outline')
  assert.match(outlineTemplates.version, /^[0-9a-f]{8}$/)
  assert.match(outlineTemplates.user, /\{\{researchOutline\}\}/)
  const outlinePrompt = composeScriptOutlinePrompt(outlineTemplates, {
    topic: { question: 'AI 泡沫有多大？', angle: '债务视角' },
    goal: { title: 'AI 债务' },
    researchSections: [{ id: 'sec1', title: '泡沫有多大？', kind: 'question', note: '看债务' }],
    findings: [{ code: 'F01', statement: '公开债务超过 1.1 万亿美元', sourceCode: 'M01', status: '待核', confidence: 'low' }],
    researchDraftSections: [],
    materials: [{ code: 'M01', title: '资料一', summary: '摘要一' }],
    previous: null,
    feedback: '',
  })
  assert.match(outlinePrompt.user, /AI 泡沫有多大/)
  assert.match(outlinePrompt.user, /F01/)
  assert.match(outlinePrompt.user, /M01/)
  assert.doesNotMatch(outlinePrompt.user, /\{\{/)

  const assistTemplates = await loadPromptTemplates('script-assist')
  const assistPrompt = composeScriptAssistPrompt(assistTemplates, {
    topic: { question: 'AI 泡沫有多大？' },
    outline: { thesis: '债务风险', sections: [{ id: 'sc1', title: '开场', brief: '抓人', keyPoints: ['三天反差'], targetChars: 140, refs: ['R01'] }, { id: 'sc2', title: '背景', brief: '铺背景', keyPoints: [], targetChars: 300, refs: [] }] },
    section: { index: 0, title: '开场', brief: '抓人', keyPoints: ['三天反差'], targetChars: 140, refs: ['R01'] },
    sectionRefs: [{ kind: 'excerpt', title: '资料一', text: '摘要一' }],
    draft: '这次辞职真的是疑点重重。',
    refs: [{ kind: 'ref', code: 'R01', title: '资料一', snippet: '摘要一' }],
    mode: 'review',
    question: '',
    auto: false,
  })
  assert.match(assistPrompt.user, /这次辞职真的是疑点重重/)
  assert.match(assistPrompt.user, /R01/)
  assert.match(assistPrompt.user, /点评当前稿/)
  assert.doesNotMatch(assistPrompt.user, /\{\{/)
  assert.match(scriptTaskInstruction('organize'), /整理当前稿/)
  assert.match(scriptTaskInstruction('evidence'), /Rxx\/Wx/)
})

test('formatScriptOutlineForPrompt 标出小节任务与参考编号', () => {
  const text = formatScriptOutlineForPrompt({
    thesis: '主张',
    sections: [{ title: '开场', brief: '抓人', keyPoints: ['反差'], refs: ['R01'], targetChars: 140, kind: 'hook' }],
  })
  assert.match(text, /全片主张/)
  assert.match(text, /开场/)
  assert.match(text, /目标 140 字/)
  assert.match(text, /R01/)
})

/* ---------- 数据层 ---------- */

test('emptyProject 带共写结构，normalizeProject 保留逐节稿与助手对话', () => {
  const raw = {
    id: 'p_script',
    stages: {
      script: {
        targetMinutes: 14,
        notes: '口径',
        outline: {
          thesis: '主张',
          sections: [{ id: 'sc1', title: '开场', brief: '抓人', keyPoints: ['反差'], evidence: ['M01'], targetChars: 140, kind: 'hook', status: 'doing' }],
          rounds: [{ id: 'r1', sections: [{ title: '旧版' }] }],
        },
        drafts: [{ id: 'd1', outlineId: 'sc1', text: '这次辞职 真的是疑点重重。' }],
        assistant: {
          selection: { provider: 'deepseek', model: 'deepseek-flash', effort: 'high' },
          autoCheck: true,
          messages: Array.from({ length: 40 }, (_, index) => ({
            id: `m${index}`,
            role: 'assistant',
            sectionId: 'sc1',
            text: '回复',
            target: index === 39 ? { start: 0, end: 4, text: '这次辞职' } : null,
          })),
        },
        parts: [{ id: 'pt', part: '旧稿', paragraphs: [{ id: 'p1', text: '旧稿内容' }] }],
      },
    },
  }
  const project = normalizeProject(raw)
  const script = project.stages.script
  assert.equal(script.outline.sections[0].id, 'sc1')
  assert.equal(script.outline.sections[0].status, 'doing')
  assert.equal(script.outline.rounds.length, 1)
  assert.equal(script.drafts[0].text, '这次辞职 真的是疑点重重。')
  assert.equal(script.assistant.selection.effort, 'high')
  assert.equal(script.assistant.autoCheck, true)
  assert.equal(script.assistant.messages.length, 30)
  assert.equal(script.assistant.messages[29].target.text, '这次辞职')
  assert.equal(script.assistant.messages[29].target.start, 0)
  const expected = '这次辞职 真的是疑点重重。'.replace(/\s+/g, '').length + '旧稿内容'.length
  assert.equal(wordCount(project), expected)
})

/* ---------- 流式模型 ---------- */

test('callModelStream 把思维链与正文增量交给调用方，并把推理强度放进 prepareCall', async () => {
  const seen = []
  const llm = {
    prepareCall: async (config) => {
      seen.push(config)
      return {
        config: { ...config },
        stream: async function* () {
          yield { type: 'reasoning-delta', index: 0, text: '先看这段' }
          yield { type: 'reasoning-delta', index: 0, text: '有没有证据。' }
          yield { type: 'text-delta', index: 1, text: '这段开头' }
          yield { type: 'text-delta', index: 1, text: '可以更具体。' }
          yield { type: 'usage', usage: { inputTokens: 10, outputTokens: 20 } }
          yield { type: 'finish', reason: { kind: 'stop' } }
        },
      }
    },
  }
  const services = {
    llm,
    agentDefaultModel: { currentSelection: () => ({ provider: 'p', model: 'm' }) },
  }
  const events = []
  const result = await callModelStream(
    { get: (name) => services[name] },
    {
      system: 's',
      user: 'u',
      reasoningEffort: 'high',
      onDelta: (type, data) => events.push([type, data.text || data.usage && 'usage']),
    },
  )
  assert.equal(result.reasoning, '先看这段有没有证据。')
  assert.equal(result.text, '这段开头可以更具体。')
  assert.equal(result.usage.outputTokens, 20)
  assert.deepEqual(events, [['reasoning', '先看这段'], ['reasoning', '有没有证据。'], ['text', '这段开头'], ['text', '可以更具体。'], ['usage', 'usage']])
  assert.equal(seen[0].reasoningEffort, 'high')
})

test('callModelStream 在已取消的信号下直接报 499', async () => {
  const controller = new AbortController()
  controller.abort()
  const llm = { prepareCall: async () => ({ config: {}, stream: async function* () {} }) }
  const services = { llm, agentDefaultModel: { currentSelection: () => ({ provider: 'p', model: 'm' }) } }
  await assert.rejects(
    callModelStream({ get: (name) => services[name] }, { system: 's', user: 'u', signal: controller.signal }),
    (err) => {
      assert.equal(err.status, 499)
      return true
    },
  )
})

test('callModelStream 的推理强度被拒时去掉再试一次', async () => {
  let calls = 0
  const llm = {
    prepareCall: async (config) => {
      calls += 1
      if (config.reasoningEffort) throw new Error('unsupported reasoning effort for this model')
      return {
        config: { ...config },
        stream: async function* () {
          yield { type: 'text-delta', index: 0, text: '可以。' }
          yield { type: 'finish', reason: { kind: 'stop' } }
        },
      }
    },
  }
  const services = { llm, agentDefaultModel: { currentSelection: () => ({ provider: 'p', model: 'm' }) } }
  const result = await callModelStream({ get: (name) => services[name] }, { system: 's', user: 'u', reasoningEffort: 'max' })
  assert.equal(result.text, '可以。')
  assert.equal(calls, 2)
})

/* ---------- 路由集成 ---------- */

function makeRequest({ method = 'GET', url, body }) {
  const chunks = body === undefined ? [] : [Buffer.from(JSON.stringify(body), 'utf8')]
  return {
    method,
    url,
    headers: { host: '127.0.0.1:14317', origin: 'http://127.0.0.1:14317' },
    async *[Symbol.asyncIterator]() {
      for (const chunk of chunks) yield chunk
    },
  }
}

function makeResponse() {
  const res = { statusCode: 200, headers: {}, body: '', finished: false }
  res.setHeader = (key, value) => {
    res.headers[key.toLowerCase()] = value
  }
  res.end = (chunk) => {
    res.finished = true
    if (chunk) res.body += String(chunk)
  }
  Object.defineProperty(res, 'headersSent', { get: () => res.finished })
  return res
}

function makeSseResponse() {
  const res = {
    statusCode: 200,
    headers: {},
    chunks: [],
    writableEnded: false,
    writableFinished: false,
    listeners: {},
  }
  res.setHeader = (key, value) => {
    res.headers[key.toLowerCase()] = value
  }
  res.flushHeaders = () => {}
  res.write = (chunk) => {
    res.chunks.push(String(chunk))
    return true
  }
  res.end = () => {
    res.writableEnded = true
    res.writableFinished = true
  }
  res.on = (event, fn) => {
    if (!res.listeners[event]) res.listeners[event] = []
    res.listeners[event].push(fn)
  }
  res.off = (event, fn) => {
    res.listeners[event] = (res.listeners[event] || []).filter((item) => item !== fn)
  }
  Object.defineProperty(res, 'headersSent', { get: () => true })
  return res
}

function scriptProject() {
  return {
    id: 'ep_script',
    title: 'AI 泡沫',
    stage: 'script',
    stages: {
      topic: { question: 'AI 泡沫有多大？', angle: '债务视角' },
      research: {
        findings: [
          { id: 'f1', statement: '美国先进计算相关公开债务超过 1.1 万亿美元', sourceCode: 'M01', quote: '超过 1.1 万亿美元', status: '待核', confidence: 'low', quoteVerified: true },
        ],
        materials: [
          { id: 'm1', code: 'M01', title: '先进计算债务', summary: '先进计算相关债务规模。', keyPoints: [], chars: 3000 },
        ],
        outline: { sections: [{ id: 'sec1', title: '泡沫有多大？', kind: 'question', note: '看债务' }] },
        draft: { markdown: '# 研究稿\n\n## 一、泡沫\n\n美国先进计算相关公开债务超过 1.1 万亿美元，发行节奏在加快。这段够长，可以被检索。' },
      },
      script: {
        drafts: [{ id: 'd1', outlineId: 'sc1', text: '这次辞职真的是疑点重重。' }],
        assistant: { selection: { provider: '', model: '', effort: '' }, autoCheck: false, messages: [] },
      },
      outline: {
        thesis: '债务风险',
        hook: '三天反差',
        sections: [{ id: 'sc1', title: '开场：三天的反差', brief: '抓人', keyPoints: ['反差'], targetChars: 140, kind: 'hook', refs: ['R01'] }],
        refs: [
          { id: 'ref1', kind: 'excerpt', title: '先进计算债务', text: '美国先进计算相关公开债务超过 1.1 万亿美元。' },
        ],
      },
    },
  }
}

async function setup(t) {
  const home = await mkdtemp(join(tmpdir(), 'dsh-fmd-script-'))
  t.after(() => rm(home, { recursive: true, force: true }))
  const store = new Store(join(home, 'finance-media-desk'))
  const state = normalizeState({ projects: [normalizeProject(scriptProject())] })
  await store.write(state, 0)
  return { store }
}

function makeCtx(llm, extra) {
  const table = {
    connection: { requestRejection: () => undefined },
    agentDefaultModel: { currentSelection: () => ({ provider: 'test', model: 'test-model' }) },
    llm,
    ...(extra || {}),
  }
  return { get: (name) => table[name] }
}

test('POST script/context 返回当前小节的相关资料', async (t) => {
  const { store } = await setup(t)
  const res = makeResponse()
  await handle(makeCtx(), store, makeRequest({
    method: 'POST',
    url: '/finance-media-desk/api/script/context',
    body: { projectId: 'ep_script', sectionId: 'sc1', draftText: '美国先进计算相关公开债务超过 1.1 万亿美元' },
  }), res)
  const data = JSON.parse(res.body)
  assert.equal(res.statusCode, 200)
  assert.equal(data.sectionId, 'sc1')
  assert.ok(Array.isArray(data.refs))
  assert.ok(data.refs.some((ref) => ref.code === 'R01'))
  assert.equal(data.stats.refs, 1)

  const searchRes = makeResponse()
  await handle(makeCtx(), store, makeRequest({
    method: 'POST',
    url: '/finance-media-desk/api/script/context',
    body: { projectId: 'ep_script', sectionId: 'sc1', draftText: '', question: '先进计算债务', searchOnly: true },
  }), searchRes)
  const search = JSON.parse(searchRes.body)
  assert.equal(search.searchOnly, true)
  assert.equal(search.query, '先进计算债务')
  assert.ok(search.refs.length > 0)
})

test('POST outline/generate 把模型输出规整成本期大纲（过滤不存在的参考编号）', async (t) => {
  const { store } = await setup(t)
  const outlineJson = JSON.stringify({
    thesis: '债务风险压过政策压力',
    hook: '三天前支持，三天后辞职',
    sections: [
      { title: '开场：三天的反差', brief: '抓人', keyPoints: ['反差'], refs: ['R01', 'R99'], targetChars: 140, kind: 'hook' },
      { title: '债务为什么重要', brief: '讲清规模', keyPoints: ['1.1 万亿美元'], refs: [], targetChars: 700, kind: 'data' },
    ],
    totalChars: 840,
    reply: '先写开场',
    change: '首版',
  })
  const llm = {
    prepareCall: async (config) => ({
      config,
      stream: async function* () {
        yield { type: 'text-delta', index: 0, text: outlineJson }
        yield { type: 'finish', reason: { kind: 'stop' } }
      },
    }),
  }
  const res = makeResponse()
  await handle(makeCtx(llm), store, makeRequest({
    method: 'POST',
    url: '/finance-media-desk/api/outline/generate',
    body: { projectId: 'ep_script', feedback: '', selection: { provider: 'test', model: 'test-model' } },
  }), res)
  const data = JSON.parse(res.body)
  assert.equal(res.statusCode, 200, res.body)
  assert.equal(data.outline.sections.length, 2)
  // 同标题沿用旧小节 id，已写的稿不会挂空
  assert.equal(data.outline.sections[0].id, 'sc1')
  assert.match(data.outline.sections[1].title, /债务/)
  assert.deepEqual(data.outline.sections[0].refs, ['R01'])
  assert.equal(data.droppedRefs, 1)
  assert.equal(data.mode, 'fresh')
})

test('旧 script/outline 路由仍可用（0.6.x 兼容，界面不再调用）', async (t) => {
  const { store } = await setup(t)
  const outlineJson = JSON.stringify({
    thesis: '债务风险压过政策压力',
    hook: '三天前支持，三天后辞职',
    sections: [
      { title: '开场：三天的反差', brief: '抓人', keyPoints: ['反差'], evidence: ['M01', 'M99'], targetChars: 140, kind: 'hook' },
      { title: '债务为什么重要', brief: '讲清规模', keyPoints: ['1.1 万亿美元'], evidence: ['M01'], targetChars: 700, kind: 'data' },
    ],
    totalChars: 840,
    reply: '先写开场',
    change: '首版',
  })
  const llm = {
    prepareCall: async (config) => ({
      config,
      stream: async function* () {
        yield { type: 'text-delta', index: 0, text: outlineJson }
        yield { type: 'finish', reason: { kind: 'stop' } }
      },
    }),
  }
  const res = makeResponse()
  await handle(makeCtx(llm), store, makeRequest({
    method: 'POST',
    url: '/finance-media-desk/api/script/outline',
    body: { projectId: 'ep_script', feedback: '', selection: { provider: 'test', model: 'test-model' } },
  }), res)
  const data = JSON.parse(res.body)
  assert.equal(res.statusCode, 200, res.body)
  assert.equal(data.outline.sections.length, 2)
  assert.ok(data.outline.sections[0].id, '旧路由也要为小节分配 id')
  assert.match(data.outline.sections[1].title, /债务/)
  assert.deepEqual(data.outline.sections[0].evidence, ['M01'])
  assert.equal(data.droppedEvidence, 1)
  assert.equal(data.mode, 'fresh')
})

test('POST script/assist rewrite 模式把选中文本带进提示词', async (t) => {
  const { store } = await setup(t)
  const seen = []
  const llm = {
    prepareCall: async (config) => ({
      config,
      stream: async function* (options) {
        seen.push(options.messages[0].content[0].text)
        yield { type: 'text-delta', index: 0, text: '这次辞职，确实透着蹊跷。' }
        yield { type: 'finish', reason: { kind: 'stop' } }
      },
    }),
  }
  const res = makeSseResponse()
  await handle(makeCtx(llm), store, makeRequest({
    method: 'POST',
    url: '/finance-media-desk/api/script/assist',
    body: {
      projectId: 'ep_script',
      sectionId: 'sc1',
      draftText: '这次辞职真的是疑点重重。',
      mode: 'rewrite',
      selectionText: '这次辞职',
      selection: { provider: 'test', model: 'test-model' },
    },
  }), res)
  assert.equal(seen.length, 1)
  assert.match(seen[0], /只改写/)
  assert.match(seen[0], /这次辞职/)
  assert.match(res.chunks.join(''), /event: done/)
})

test('POST script/assist 默认联网查证，把 W 来源带进提示词与 done', async (t) => {
  const { store } = await setup(t)
  const seen = []
  const llm = {
    prepareCall: async (config) => ({
      config,
      stream: async function* (options) {
        seen.push(options.messages[0].content[0].text)
        yield { type: 'text-delta', index: 0, text: '网上补充的数据显示，发行节奏在加快。' }
        yield { type: 'finish', reason: { kind: 'stop' } }
      },
    }),
  }
  const web = {
    search: async ({ query }) => ({
      sources: [{ url: `https://example.com/${encodeURIComponent(query)}`, title: `搜索结果 ${query}`, snippet: '网页摘要' }],
    }),
    fetch: async ({ url }) => ({
      statusCode: 200,
      body: { kind: 'html', content: `<html><head><title>示例页</title></head><body><p>这是 ${url} 的正文，用于核对数据。</p></body></html>` },
    }),
  }
  const res = makeSseResponse()
  await handle(makeCtx(llm, { web }), store, makeRequest({
    method: 'POST',
    url: '/finance-media-desk/api/script/assist',
    body: {
      projectId: 'ep_script',
      sectionId: 'sc1',
      draftText: '这次辞职真的是疑点重重。',
      mode: 'review',
      selection: { provider: 'test', model: 'test-model' },
    },
  }), res)
  assert.equal(seen.length, 1)
  assert.match(seen[0], /\[W1\]/)
  assert.match(seen[0], /example\.com/)
  const body = res.chunks.join('')
  assert.match(body, /event: search/)
  assert.match(body, /event: done/)
  assert.match(body, /"web":\[/)
  assert.match(body, /Web sources|搜索结果|示例页/)
})

test('POST script/assist 用 SSE 推送思维链与正文，最后带模型信息收尾', async (t) => {
  const { store } = await setup(t)
  const llm = {
    prepareCall: async (config) => ({
      config,
      stream: async function* () {
        yield { type: 'reasoning-delta', index: 0, text: '先核对证据。' }
        yield { type: 'text-delta', index: 1, text: '这段开头可以更具体。' }
        yield { type: 'finish', reason: { kind: 'stop' } }
      },
    }),
  }
  const res = makeSseResponse()
  await handle(makeCtx(llm), store, makeRequest({
    method: 'POST',
    url: '/finance-media-desk/api/script/assist',
    body: {
      projectId: 'ep_script',
      sectionId: 'sc1',
      draftText: '这次辞职真的是疑点重重。',
      mode: 'review',
      selection: { provider: 'test', model: 'test-model' },
    },
  }), res)
  const body = res.chunks.join('')
  assert.match(body, /event: meta/)
  assert.match(body, /event: reasoning/)
  assert.match(body, /先核对证据。/)
  assert.match(body, /event: text/)
  assert.match(body, /这段开头可以更具体。/)
  assert.match(body, /event: done/)
  assert.match(body, /test-model/)
  assert.equal(res.headers['content-type'], 'text/event-stream; charset=utf-8')
})
