// Host 路由级集成测试：真实 Store + 真实落盘 + 假 ctx（不连 DSH、不联网、不调模型）。
import assert from 'node:assert/strict'
import test from 'node:test'
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { handle } from '../src/api.js'
import { normalizeProject, normalizeState } from '../src/schema.js'
import { Store } from '../src/store.js'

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

function makeLlm(responses, log) {
  const queue = responses.slice()
  return {
    prepareCall: async (config) => ({
      config: { ...config },
      stream: async function* (options) {
        const text = queue.shift()
        if (text === undefined) throw new Error('测试用模型没有更多回复')
        if (Array.isArray(log)) {
          const user = options && options.messages && options.messages[0] && options.messages[0].content
            ? options.messages[0].content.map((block) => (block && block.text) || '').join('\n')
            : ''
          log.push(String(user))
          if (!log.sessionIds) log.sessionIds = []
          log.sessionIds.push(String((options && options.sessionId) || ''))
        }
        yield { type: 'text-delta', index: 0, text }
        yield { type: 'finish', reason: { kind: 'stop' } }
      },
    }),
  }
}

function makeCtx(services = {}) {
  const table = {
    connection: { requestRejection: () => undefined },
    agentDefaultModel: { currentSelection: () => ({ provider: 'test', model: 'test-model' }) },
    web: {
      fetch: async ({ url }) => ({
        statusCode: 200,
        truncated: false,
        body: {
          kind: 'html',
          content: `<html><head><title>测试网页 ${url}</title></head><body><p>董事会对现有管理层和领导团队有信心，同时启动独立调查。</p></body></html>`,
        },
      }),
      search: async ({ query }) => ({
        sources: [{ url: `https://example.com/${encodeURIComponent(query)}`, title: `搜索结果 ${query}`, snippet: '摘要' }],
      }),
    },
    ...services,
  }
  return { get: (name) => table[name] }
}

async function call(ctx, store, options) {
  const req = makeRequest(options)
  const res = makeResponse()
  await handle(ctx, store, req, res)
  let data = {}
  try {
    data = res.body ? JSON.parse(res.body) : {}
  } catch {
    data = { raw: res.body }
  }
  return { status: res.statusCode, data }
}

async function setup(t) {
  const home = await mkdtemp(join(tmpdir(), 'dsh-fmd-api-'))
  t.after(() => rm(home, { recursive: true, force: true }))
  const store = new Store(join(home, 'finance-media-desk'))
  const folder = join(home, 'episode')
  const state = normalizeState({
    meta: { roots: [folder], ai: { provider: '', model: '' } },
    projects: [normalizeProject({ id: 'ep_test', title: '研究测试', folder, stage: 'research' })],
  })
  await store.write(state, 0)
  return { home, folder, store }
}

test('素材路由：摘抄与网页都能落盘、分配 M 编号并写索引', async (t) => {
  const { folder, store } = await setup(t)
  const ctx = makeCtx()

  const excerpt = await call(ctx, store, {
    method: 'POST',
    url: '/finance-media-desk/api/research/material',
    body: {
      projectId: 'ep_test',
      kind: 'excerpt',
      text: '董事会对现有管理层和领导团队有信心，同时启动独立调查。',
      title: '11 月 8 日声明摘抄',
      note: '一手材料',
      sectionIds: [],
    },
  })
  assert.equal(excerpt.status, 200)
  assert.equal(excerpt.data.materials.length, 1)
  assert.equal(excerpt.data.materials[0].code, 'M01')
  assert.match(excerpt.data.materials[0].file, /^研究资料\/段落\//)
  const excerptDir = join(folder, '研究资料', '段落')
  const excerptFiles = await readdir(excerptDir)
  assert.equal(excerptFiles.length, 1)
  const excerptBody = await readFile(join(excerptDir, excerptFiles[0]), 'utf8')
  assert.match(excerptBody, /董事会对现有管理层和领导团队有信心/)

  const url = await call(ctx, store, {
    method: 'POST',
    url: '/finance-media-desk/api/research/material',
    body: {
      projectId: 'ep_test',
      kind: 'url',
      urls: ['https://example.com/statement'],
      note: '公告页',
      sectionIds: [],
      materials: excerpt.data.materials,
    },
  })
  assert.equal(url.status, 200)
  assert.equal(url.data.materials.length, 1)
  assert.equal(url.data.materials[0].code, 'M02')
  assert.equal(url.data.materials[0].kind, 'url')
  assert.match(url.data.materials[0].title, /测试网页/)
  assert.ok((await readdir(join(folder, '研究资料'))).includes('索引.json'))
  const index = JSON.parse(await readFile(join(folder, '研究资料', '索引.json'), 'utf8'))
  assert.equal(index.资料.length, 2)
  assert.deepEqual(index.资料.map((row) => row.编号), ['M01', 'M02'])

  // 重复链接不会重复落盘
  const again = await call(ctx, store, {
    method: 'POST',
    url: '/finance-media-desk/api/research/material',
    body: {
      projectId: 'ep_test',
      kind: 'url',
      urls: ['https://example.com/statement'],
      materials: excerpt.data.materials.concat(url.data.materials),
    },
  })
  assert.equal(again.status, 200)
  assert.equal(again.data.materials.length, 0)
  assert.equal(again.data.skipped.length, 1)
})

test('文件上传：复制原件、抽取正文、正文可读', async (t) => {
  const { folder, store } = await setup(t)
  const ctx = makeCtx()
  const content = '这是一份上传的 txt 资料。\n第二行：董事会对现有管理层和领导团队有信心。'
  const uploaded = await call(ctx, store, {
    method: 'POST',
    url: '/finance-media-desk/api/research/material',
    body: {
      projectId: 'ep_test',
      kind: 'file',
      files: [{ fileName: '上传资料.txt', dataBase64: Buffer.from(content, 'utf8').toString('base64') }],
      note: '上传测试',
    },
  })
  assert.equal(uploaded.status, 200, JSON.stringify(uploaded.data))
  assert.equal(uploaded.data.materials.length, 1)
  const material = uploaded.data.materials[0]
  assert.equal(material.kind, 'file')
  assert.equal(material.code, 'M01')
  assert.equal(material.status, 'ok')
  assert.equal(material.extract, 'text')
  const dirFiles = await readdir(join(folder, '研究资料', '文件'))
  assert.ok(dirFiles.some((name) => name === '上传资料.txt'))
  assert.ok(dirFiles.some((name) => name.endsWith('.提取.txt')))

  const read = await call(ctx, store, {
    method: 'POST',
    url: '/finance-media-desk/api/research/text',
    body: { projectId: 'ep_test', material },
  })
  assert.equal(read.status, 200)
  assert.match(read.data.text, /上传的 txt 资料/)
  assert.match(read.data.text, /董事会/)
})

test('长文件名上传：截断主文件名但保留 .md 扩展名并抽正文', async (t) => {
  const { folder, store } = await setup(t)
  const ctx = makeCtx()
  const longName = '20261101_CREFC_market-research_crefc-data-center-primer-2026-federal-reserve-board-financial-stability-report.md'
  const uploaded = await call(ctx, store, {
    method: 'POST',
    url: '/finance-media-desk/api/research/material',
    body: {
      projectId: 'ep_test',
      kind: 'file',
      files: [{ fileName: longName, dataBase64: Buffer.from('# 数据中心\n\n这是一段 Markdown 正文。', 'utf8').toString('base64') }],
    },
  })
  assert.equal(uploaded.status, 200, JSON.stringify(uploaded.data))
  const material = uploaded.data.materials[0]
  assert.match(material.file, /\.md$/, material.file)
  assert.equal(material.status, 'ok')
  assert.equal(material.extract, 'text')
  assert.ok(material.chars > 0)
  const dirFiles = await readdir(join(folder, '研究资料', '文件'))
  assert.ok(dirFiles.some((name) => name.endsWith('.md')))
  assert.ok(dirFiles.some((name) => name.endsWith('.提取.txt')))
})

test('目录概览会自动修复没有扩展名的旧资料文件', async (t) => {
  const { folder, store } = await setup(t)
  await mkdir(join(folder, '研究资料', '文件'), { recursive: true })
  await writeFile(join(folder, '研究资料', '文件', '旧的无扩展名资料'), '# 旧资料\n\n修复后应该能读到这段正文。', 'utf8')
  const snapshot = await store.read()
  const project = snapshot.state.projects.find((row) => row.id === 'ep_test')
  project.stages.research.materials = [
    {
      id: 'mat_broken',
      code: 'M01',
      kind: 'file',
      title: '旧的无扩展名资料',
      file: '研究资料/文件/旧的无扩展名资料',
      status: 'unparsed',
      extract: 'none',
    },
  ]
  await store.write(snapshot.state, snapshot.revision)

  const ctx = makeCtx()
  const folderInfo = await call(ctx, store, {
    method: 'GET',
    url: '/finance-media-desk/api/research/folder?projectId=ep_test',
  })
  assert.equal(folderInfo.status, 200)
  assert.equal(folderInfo.data.repairs.length, 1)
  assert.match(folderInfo.data.repairs[0].patch.file, /\.md$/)
  assert.equal(folderInfo.data.repairs[0].patch.status, 'ok')
  const dirFiles = await readdir(join(folder, '研究资料', '文件'))
  assert.ok(dirFiles.includes('旧的无扩展名资料.md'), dirFiles.join(','))
  const index = JSON.parse(await readFile(join(folder, '研究资料', '索引.json'), 'utf8'))
  assert.match(index.资料[0].文件, /\.md$/)
})

test('长资料摘要 + 摘要优先挑选：只精读被选中的分段', async (t) => {
  const { folder, store } = await setup(t)
  const longText =
    'A'.repeat(60000) +
    '\n\n# 第二部分\n\n' +
    '乙'.repeat(3000) +
    '\n\n关键引文：算力债务约为 1.1 万亿美元。'
  const seedCtx = makeCtx()
  const uploaded = await call(seedCtx, store, {
    method: 'POST',
    url: '/finance-media-desk/api/research/material',
    body: {
      projectId: 'ep_test',
      kind: 'file',
      files: [{ fileName: '长报告.md', dataBase64: Buffer.from(longText, 'utf8').toString('base64') }],
    },
  })
  assert.equal(uploaded.status, 200, JSON.stringify(uploaded.data))
  const material = uploaded.data.materials[0]
  // 落盘不再截断到 6 万
  assert.ok(material.chars > 60000, `chars=${material.chars}`)
  assert.equal(material.status, 'ok')

  const segment1 = JSON.stringify({
    title: '第一部分',
    summary: '大量 A 的测试段落',
    keyPoints: [],
    conclusions: [],
    dataPoints: [],
    topics: ['A'],
  })
  const segment2 = JSON.stringify({
    title: '第二部分',
    summary: '算力债务规模与口径',
    keyPoints: ['算力债务 1.1 万亿美元'],
    conclusions: ['债务规模值得关注'],
    dataPoints: [{ metric: '算力债务', value: '1.1', unit: '万亿美元', period: '2026', quote: '关键引文：算力债务约为 1.1 万亿美元。', where: '第二部分' }],
    topics: ['算力', '债务'],
  })
  const reduce = JSON.stringify({
    title: '算力债务长报告',
    summary: '这份资料主要讨论算力相关债务规模，给出 1.1 万亿美元的口径。',
    keyPoints: ['算力债务 1.1 万亿美元'],
    conclusions: ['债务规模上升'],
    dataPoints: [{ metric: '算力债务', value: '1.1', unit: '万亿美元', period: '2026', quote: '关键引文：算力债务约为 1.1 万亿美元。', where: '第二部分', segment: 2 }],
    topics: ['算力', '债务'],
    sections: ['Q1'],
  })
  const select = JSON.stringify({
    selections: [{ source: 'M01', segments: [2], why: '第 2 段有债务数据' }],
    readAll: [],
    gaps: [],
  })
  const findings = JSON.stringify({
    findings: [
      {
        section: 'Q1',
        statement: '算力债务约为 1.1 万亿美元',
        metric: '算力债务',
        value: '1.1',
        unit: '万亿美元',
        period: '2026',
        source: 'M01',
        quote: '关键引文：算力债务约为 1.1 万亿美元。',
        confidence: 'high',
        status: '已核实',
        note: '',
      },
    ],
    conflicts: [],
    gaps: [],
    queries: [],
    reply: '拿到债务数据',
  })
  const log = []
  const ctx = makeCtx({ llm: makeLlm([segment1, segment2, reduce, select, findings], log) })
  const selection = { provider: 'test', model: 'test-model' }

  const digest = await call(ctx, store, {
    method: 'POST',
    url: '/finance-media-desk/api/research/digest',
    body: { projectId: 'ep_test', materials: [material], materialIds: [material.id], goal: { title: '目标' }, selection },
  })
  assert.equal(digest.status, 200, JSON.stringify(digest.data))
  assert.equal(digest.data.ok, 1)
  const patch = digest.data.results[0].patch
  assert.equal(patch.digest.segments, 2)
  assert.match(patch.summary, /算力相关债务/)
  const dirFiles = await readdir(join(folder, '研究资料', '文件'))
  assert.ok(dirFiles.some((name) => name.endsWith('.摘要.json')), dirFiles.join(','))

  const withDigest = { ...material, ...patch }
  const undigested = {
    id: 'mat-2',
    code: 'M02',
    kind: 'excerpt',
    title: '未摘要资料',
    excerpt: '这是一份还没有摘要的资料。'.repeat(20),
    chars: 200,
  }
  const read = await call(ctx, store, {
    method: 'POST',
    url: '/finance-media-desk/api/research/text',
    body: { projectId: 'ep_test', material: withDigest },
  })
  assert.equal(read.status, 200)
  assert.match(read.data.digest.overview.summary, /算力相关债务/)

  const result = await call(ctx, store, {
    method: 'POST',
    url: '/finance-media-desk/api/research/findings',
    body: {
      projectId: 'ep_test',
      sections: [{ id: 'sec-a', title: '算力债务规模', kind: 'data', status: 'open', priority: 'high', queries: [] }],
      materials: [withDigest, undigested],
      findings: [],
      focusSectionIds: [],
      webSearch: false,
      digestOnly: true,
      selection,
    },
  })
  assert.equal(result.status, 200, JSON.stringify(result.data))
  assert.ok(result.data.selection, '应返回摘要挑选信息')
  assert.equal(result.data.selection.picked.segments, 1)
  assert.match(result.data.warnings.join('；'), /跳过 1 份未摘要资料/)
  assert.equal(result.data.findings.length, 1)
  assert.equal(result.data.findings[0].quoteVerified, true)
  // 第 1 次挑选提示词里有摘要卡片；第 2 次提炼提示词里有被选中的第 2 段
  assert.match(log[3], /资料摘要卡片/)
  assert.match(log[4], /第 2 段/)
  assert.doesNotMatch(log[4], /A{1000}/)
  // 同一份资料的分段精读与归并共用一个独立会话；挑选/提炼各自独立会话
  assert.equal(new Set(log.sessionIds.slice(0, 3)).size, 1)
  assert.match(log.sessionIds[0], /finance-media-desk-digest-/)
  assert.notEqual(log.sessionIds[3], log.sessionIds[4])
})

test('深入版研究稿：按大纲逐节写正文，再用信息表装配结论与引用', async (t) => {
  const { folder, store } = await setup(t)
  const sections = [
    { id: 'sec-a', title: '债务规模', kind: 'data', status: 'open', priority: 'high', queries: [] },
    { id: 'sec-b', title: '反方与边界', kind: 'risk', status: 'open', priority: 'normal', queries: [] },
  ]
  const materials = [
    { id: 'mat-1', code: 'M01', kind: 'excerpt', title: '声明摘抄', url: '', excerpt: '算力债务约为 1.1 万亿美元。', chars: 20 },
  ]
  const findings = [
    {
      id: 'f1',
      sectionId: 'sec-a',
      statement: '算力债务约 1.1 万亿美元',
      metric: '算力债务',
      value: '1.1',
      unit: '万亿美元',
      period: '2026',
      sourceId: 'mat-1',
      sourceCode: 'M01',
      quote: '算力债务约为 1.1 万亿美元。',
      confidence: 'high',
      status: '已核实',
    },
    {
      id: 'f2',
      sectionId: 'sec-b',
      statement: '没有找到能推翻主结论的公开反例',
      sourceId: 'mat-1',
      sourceCode: 'M01',
      quote: '算力债务约为 1.1 万亿美元。',
      confidence: 'low',
      status: '待核',
    },
  ]
  // 深入版正文是纯 Markdown：每节一次模型调用，不再有「规划 JSON」
  const section1 = '## 债务规模与口径\n\n算力债务约 1.1 万亿美元 [M01]。\n\n推断：这一规模仍在扩张。'
  const section2 = '## 反方与边界\n\n没有找到能推翻主结论的公开反例 [M01]。'
  const log = []
  const ctx = makeCtx({ llm: makeLlm([section1, section2], log) })
  const result = await call(ctx, store, {
    method: 'POST',
    url: '/finance-media-desk/api/research/draft',
    body: {
      projectId: 'ep_test',
      sections,
      materials,
      findings,
      feedback: '',
      depth: 'deep',
      topic: { question: '算力债务会不会出问题' },
      goal: { title: '研究算力债务' },
      selection: { provider: 'test', model: 'test-model' },
    },
  })
  assert.equal(result.status, 200, JSON.stringify(result.data))
  assert.equal(result.data.deep, true)
  assert.equal(result.data.sections, 2)
  const markdown = result.data.draft.markdown
  assert.match(markdown, /^# 研究算力债务/m)
  assert.match(markdown, /## 摘要/)
  assert.match(markdown, /## 主结论/)
  assert.match(markdown, /## 1\. 债务规模/)
  assert.match(markdown, /## 2\. 反方与边界/)
  assert.match(markdown, /## 结论清单/)
  assert.match(markdown, /## 数据速览/)
  assert.match(markdown, /## 反方与边界/)
  assert.match(markdown, /## 引用清单/)
  assert.equal(result.data.draft.citations.length, 1)
  assert.equal(result.data.draft.citations[0].code, 'M01')
  // 每节 1 次正文调用；并发时每节独立会话，不再共用同一个 session
  assert.equal(log.length, 2)
  assert.equal(new Set(log.sessionIds).size, 2)
  log.sessionIds.forEach((id) => assert.match(id, /finance-media-desk-draft-deep-/))
  const joinedPrompts = log.join('\n')
  assert.match(joinedPrompts, /债务规模/)
  assert.match(joinedPrompts, /反方与边界/)
  const file = await readFile(join(folder, result.data.draft.file), 'utf8')
  assert.match(file, /## 2\. 反方与边界/)
})

test('GET research/draft/latest 从本地研究稿文件恢复 draft（页面刷新丢回复时兜底）', async (t) => {
  const { folder, store } = await setup(t)
  const notes = join(folder, '研究')
  await mkdir(notes, { recursive: true })
  const markdown = [
    '# AI泡沫将如何破裂',
    '',
    '## 摘要',
    '',
    '1. 算力债务约 1.1 万亿美元 [M01]',
    '',
    '## 主结论',
    '',
    '算力债务规模被低估 [M01]',
    '',
    '## 1. 泡沫有多大？',
    '',
    '正文 [M01]',
    '',
    '## 结论清单',
    '',
    '- 算力债务规模被低估 [M01]｜置信度：high（边界：口径有限）',
    '',
    '## 反方与边界',
    '',
    '未找到反例',
    '',
    '## 未解问题',
    '',
    '- 二季度数据还没拿到',
    '',
    '## 引用清单',
    '',
    '- **M01** 声明摘抄 https://example.com/a',
  ].join('\n')
  await writeFile(
    join(notes, '研究稿-r01.md'),
    `---\n标题：AI泡沫将如何破裂\n生成时间：2026-11-28T08:03:04.410Z\n模型：deepseek-flash\n提示词版本：abc12345\n主结论：算力债务规模被低估 [M01]\n---\n\n${markdown}\n`,
    'utf8',
  )
  const res = await call(makeCtx(), store, {
    method: 'GET',
    url: '/finance-media-desk/api/research/draft/latest?projectId=ep_test',
  })
  assert.equal(res.status, 200, JSON.stringify(res.data))
  assert.equal(res.data.draft.title, 'AI泡沫将如何破裂')
  assert.equal(res.data.draft.thesis, '算力债务规模被低估 [M01]')
  assert.equal(res.data.draft.conclusions.length, 1)
  assert.deepEqual(res.data.draft.conclusions[0].evidence, ['M01'])
  assert.equal(res.data.draft.conclusions[0].confidence, 'high')
  assert.equal(res.data.draft.citations[0].code, 'M01')
  assert.equal(res.data.draft.citations[0].url, 'https://example.com/a')
  assert.deepEqual(res.data.draft.openQuestions, ['二季度数据还没拿到'])
  assert.match(res.data.draft.markdown, /## 1\. 泡沫有多大/)
  assert.equal(res.data.roundNo, 1)
})

test('提炼遇到空回复/上下文过长时自动压缩分段重试', async (t) => {
  const { store } = await setup(t)
  const materials = Array.from({ length: 5 }, (_, index) => ({
    id: `mat-${index + 1}`,
    code: `M0${index + 1}`,
    kind: 'excerpt',
    title: `资料 ${index + 1}`,
    excerpt: `第 ${index + 1} 份资料正文。${'补充说明。'.repeat(500)}关键引文：算力债务约为 1.1 万亿美元。`,
    chars: 4000,
  }))
  const findingsJson = JSON.stringify({
    findings: [
      {
        section: 'Q1',
        statement: '算力债务约为 1.1 万亿美元',
        metric: '算力债务',
        value: '1.1',
        unit: '万亿美元',
        period: '2026',
        source: 'M01',
        quote: '关键引文：算力债务约为 1.1 万亿美元。',
        confidence: 'high',
        status: '已核实',
        note: '',
      },
    ],
    conflicts: [],
    gaps: [],
    queries: [],
    reply: '压缩后成功',
  })
  const log = []
  // 第一次空回复触发 callModel「模型没有返回内容」，工作台自动缩容后重试
  const ctx = makeCtx({ llm: makeLlm(['', findingsJson], log) })
  const result = await call(ctx, store, {
    method: 'POST',
    url: '/finance-media-desk/api/research/findings',
    body: {
      projectId: 'ep_test',
      sections: [{ id: 'sec-a', title: '债务规模', kind: 'data', status: 'open', priority: 'high', queries: [] }],
      materials,
      findings: [],
      focusSectionIds: [],
      webSearch: false,
      selection: { provider: 'test', model: 'test-model' },
    },
  })
  assert.equal(result.status, 200, JSON.stringify(result.data))
  assert.equal(log.length, 2)
  assert.match(result.data.warnings.join('；'), /压缩.*重试/)
  assert.equal(result.data.findings.length, 1)
  assert.equal(result.data.findings[0].quoteVerified, true)
})

test('模型连通性测试接口返回 OK', async (t) => {
  const { store } = await setup(t)
  const ctx = makeCtx({ llm: makeLlm(['OK']) })
  const result = await call(ctx, store, {
    method: 'POST',
    url: '/finance-media-desk/api/ai/ping',
    body: { selection: { provider: 'test', model: 'test-model' } },
  })
  assert.equal(result.status, 200)
  assert.equal(result.data.ok, true)
  assert.equal(result.data.text, 'OK')
  assert.equal(result.data.model, 'test-model')
})

test('研究 AI 路由：大纲 → 提炼（引文校验）→ 研究稿（引用审计）全链路', async (t) => {
  const { folder, store } = await setup(t)
  const outlineJson = JSON.stringify({
    angles: ['公司治理', '监管'],
    sections: [
      { title: '11 月 8 日声明与 11 月 11 日会议之间发生了什么', kind: 'question', note: '排时间线', priority: 'high', queries: ['英伟达 8-K'] },
      { title: '反方与边界', kind: 'risk', note: '找反例', priority: 'normal', queries: [] },
    ],
    gaps: ['缺会议纪要'],
    reply: '建议先补一手文件',
    change: '首版',
  })
  const findingsJson = JSON.stringify({
    findings: [
      {
        section: 'Q1',
        statement: '董事会在 11 月 8 日仍公开支持现有管理层',
        metric: '',
        value: '',
        unit: '',
        period: '2026-11-08',
        source: 'M01',
        quote: '董事会对现有管理层和领导团队有信心，同时启动独立调查。',
        confidence: 'high',
        status: '已核实',
        note: '一手声明',
      },
      {
        section: 'Q2',
        statement: '编造的一条结论',
        source: 'M01',
        quote: '这段原文并不在资料里',
        confidence: 'high',
        status: '已核实',
      },
    ],
    conflicts: [],
    gaps: ['反方还缺一手来源'],
    queries: [],
    reply: '拿到一条一手声明',
  })
  // 标准版研究稿：模型只写论证正文 Markdown，标题/摘要/结论/引用由工作台装配
  const draftBody = '## 时间线\n\n8 日声明 [M01]，11 日接受辞职，另见 [M99]。\n\n推断：治理风险在升级。'
  const ctx = makeCtx({ llm: makeLlm([outlineJson, findingsJson, draftBody]) })

  const outline = await call(ctx, store, {
    method: 'POST',
    url: '/finance-media-desk/api/research/outline',
    body: { projectId: 'ep_test', feedback: '', topic: { question: '这三天发生了什么' }, goal: { title: '研究标题' } },
  })
  assert.equal(outline.status, 200, JSON.stringify(outline.data))
  assert.equal(outline.data.outline.sections.length, 2)
  assert.equal(outline.data.mode, 'fresh')
  assert.ok(outline.data.file)
  const outlineFile = await readFile(join(folder, outline.data.file), 'utf8')
  assert.match(outlineFile, /研究大纲/)
  assert.match(outlineFile, /11 月 8 日声明/)

  const findings = await call(ctx, store, {
    method: 'POST',
    url: '/finance-media-desk/api/research/findings',
    body: {
      projectId: 'ep_test',
      sections: outline.data.outline.sections,
      materials: [
        {
          id: 'mat-1',
          code: 'M01',
          kind: 'excerpt',
          title: '11 月 8 日声明摘抄',
          excerpt: '董事会对现有管理层和领导团队有信心，同时启动独立调查。',
        },
      ],
      findings: [],
      focusSectionIds: [],
      webSearch: false,
      selection: { provider: 'test', model: 'test-model' },
    },
  })
  assert.equal(findings.status, 200, JSON.stringify(findings.data))
  assert.equal(findings.data.findings.length, 2)
  assert.equal(findings.data.findings[0].quoteVerified, true)
  assert.equal(findings.data.findings[0].status, '已核实')
  // 引文对不上 → 降级待核
  assert.equal(findings.data.findings[1].quoteVerified, false)
  assert.equal(findings.data.findings[1].status, '待核')
  assert.equal(findings.data.focusSectionIds.length, 2)

  const draft = await call(ctx, store, {
    method: 'POST',
    url: '/finance-media-desk/api/research/draft',
    body: {
      projectId: 'ep_test',
      sections: outline.data.outline.sections,
      findings: findings.data.findings,
      materials: [
        { id: 'mat-1', code: 'M01', kind: 'excerpt', title: '11 月 8 日声明摘抄', excerpt: '董事会对现有管理层和领导团队有信心，同时启动独立调查。' },
      ],
      feedback: '',
      depth: 'normal',
      selection: { provider: 'test', model: 'test-model' },
    },
  })
  assert.equal(draft.status, 200, JSON.stringify(draft.data))
  // 没有传 goal/topic：标题回落到项目标题，结论来自信息表
  assert.equal(draft.data.draft.title, '研究测试')
  assert.equal(draft.data.draft.conclusions.length, 2)
  // 结论只保留资料里存在的编号
  assert.deepEqual(draft.data.draft.conclusions[0].evidence, ['M01'])
  assert.equal(draft.data.warnings.length, 1)
  assert.match(draft.data.warnings[0], /M99/)
  const draftFile = await readFile(join(folder, draft.data.draft.file), 'utf8')
  assert.match(draftFile, /研究测试/)
  assert.match(draftFile, /## 时间线/)
  assert.match(draftFile, /## 引用清单/)
  assert.ok((await readdir(join(folder, '研究'))).some((name) => name.includes('研究结论')))
})

test('资料正文读取、目录概览与删除（移到 _删除）', async (t) => {
  const { folder, store } = await setup(t)
  const ctx = makeCtx()
  const added = await call(ctx, store, {
    method: 'POST',
    url: '/finance-media-desk/api/research/material',
    body: { projectId: 'ep_test', kind: 'excerpt', text: '一段可读取的摘抄正文。', title: '测试摘抄' },
  })
  const material = added.data.materials[0]

  const text = await call(ctx, store, {
    method: 'POST',
    url: '/finance-media-desk/api/research/text',
    body: { projectId: 'ep_test', material },
  })
  assert.equal(text.status, 200)
  assert.match(text.data.text, /一段可读取的摘抄正文/)
  assert.ok(text.data.path)

  const folderInfo = await call(ctx, store, {
    method: 'GET',
    url: '/finance-media-desk/api/research/folder?projectId=ep_test',
  })
  assert.equal(folderInfo.status, 200)
  assert.equal(folderInfo.data.base, folder)
  assert.equal(folderInfo.data.counts.excerpt, 1)

  const removed = await call(ctx, store, {
    method: 'POST',
    url: '/finance-media-desk/api/research/remove',
    body: { projectId: 'ep_test', material, materials: [] },
  })
  assert.equal(removed.status, 200)
  assert.equal(removed.data.moved, true)
  assert.ok((await readdir(join(folder, '研究资料', '_删除'))).length === 1)
})

test('资料整理路由：生成资料卡片并写回本地索引', async (t) => {
  const { folder, store } = await setup(t)
  const seedCtx = makeCtx()
  const added = await call(seedCtx, store, {
    method: 'POST',
    url: '/finance-media-desk/api/research/material',
    body: { projectId: 'ep_test', kind: 'excerpt', text: '董事会对现有管理层和领导团队有信心，同时启动独立调查。', title: '11 月 8 日声明' },
  })
  const material = added.data.materials[0]
  const organizeJson = JSON.stringify({
    items: [
      {
        source: 'M01',
        title: '英伟达董事会 11 月 8 日声明',
        summary: '董事会公开支持现有管理层并启动独立调查',
        keyPoints: ['11 月 8 日发布', '启动独立调查'],
        reliability: '一手',
        sections: [],
      },
    ],
    note: '一手文件偏少',
    reply: '先补会议纪要',
  })
  const ctx = makeCtx({ llm: makeLlm([organizeJson]) })
  const res = await call(ctx, store, {
    method: 'POST',
    url: '/finance-media-desk/api/research/organize',
    body: {
      projectId: 'ep_test',
      materials: [material],
      sections: [{ id: 'sec-a', title: '董事会为什么改主意', kind: 'question' }],
      topic: { question: '问题' },
      goal: { title: '目标' },
      selection: { provider: 'test', model: 'test-model' },
    },
  })
  assert.equal(res.status, 200, JSON.stringify(res.data))
  assert.equal(res.data.updates.length, 1)
  assert.equal(res.data.updates[0].id, material.id)
  assert.equal(res.data.updates[0].patch.summary, '董事会公开支持现有管理层并启动独立调查')
  assert.equal(res.data.reply, '先补会议纪要')
  const index = JSON.parse(await readFile(join(folder, '研究资料', '索引.json'), 'utf8'))
  assert.equal(index.资料[0].摘要, '董事会公开支持现有管理层并启动独立调查')
  assert.equal(index.资料[0].来源性质, '一手')
})

test('非法项目 id / 不存在的项目返回 400/404', async (t) => {
  const { store } = await setup(t)
  const ctx = makeCtx()
  const bad = await call(ctx, store, {
    method: 'POST',
    url: '/finance-media-desk/api/research/material',
    body: { projectId: '../evil', kind: 'excerpt', text: 'x' },
  })
  assert.equal(bad.status, 400)
  const missing = await call(ctx, store, {
    method: 'GET',
    url: '/finance-media-desk/api/research/folder?projectId=ep_missing',
  })
  assert.equal(missing.status, 404)
})

/** 给路由测试补一份「有文案/配音/分镜」的期项目。 */
async function seedBoardProject(store) {
  const snapshot = await store.read()
  const project = snapshot.state.projects[0]
  const scriptShape = normalizeProject({
    stages: {
      script: {
        outline: {
          thesis: '债务压力在上升，但拐点还缺证据。',
          sections: [
            { id: 'sc1', title: '开场：先把规模说清楚', kind: 'hook', status: 'done', brief: '给出规模', keyPoints: ['1.1 万亿'], evidence: ['F01'], targetChars: 80 },
            { id: 'sc2', title: '背景', kind: 'context', status: 'done', brief: '区分怀疑和证据', keyPoints: [], evidence: [], targetChars: 60 },
          ],
        },
        drafts: [
          { id: 'd1', outlineId: 'sc1', text: '先把规模说清楚。\n\n那笔债务已经超过 1.1 万亿美元。', updatedAt: '2026-11-28T00:00:00.000Z' },
          { id: 'd2', outlineId: 'sc2', text: '接下来看背景。\n\n商业调查和私人关系是两回事。', updatedAt: '2026-11-28T00:00:00.000Z' },
        ],
      },
    },
  }).stages.script
  project.stages.script = scriptShape
  project.stages.research.findings = [{
    id: 'f1', statement: '截至 2026 年，与算力相关的债务规模约 1.1 万亿美元。', metric: '算力相关债务规模',
    value: '1.1', unit: '万亿美元', period: '2026', sourceCode: 'M01', quote: '约 1.1 万亿美元。',
    quoteVerified: true, confidence: 'high', status: '已核实',
  }]
  project.stages.research.materials = [{
    id: 'm1', code: 'M01', kind: 'excerpt', title: '算力债务摘录', excerpt: '约 1.1 万亿美元。', summary: '算力债务规模', reliability: '一手',
  }]
  const boardShape = normalizeProject({
    stages: {
      board: {
        shots: [
          {
            id: 's1', sectionId: 'sc1', narration: '先把规模说清楚。', kind: 'transition', route: 'card',
            visual: '章节卡', status: '待制作',
          },
          {
            id: 's2', sectionId: 'sc1', narration: '那笔债务已经超过 1.1 万亿美元。', kind: 'data', route: 'chart',
            visual: '大数字卡', evidence: ['F01'], onScreenText: '1.1 万亿美元', evidenceNature: 'data',
            numbers: [{ label: '算力相关债务规模', value: 1.1, unit: '万亿美元', period: '2026', display: '1.1 万亿美元', evidence: 'F01' }],
            chart: { type: 'stat', title: '算力相关债务规模', unit: '万亿美元', period: '2026', source: 'F01', status: 'ready', data: [{ label: '规模', value: 1.1, display: '1.1 万亿美元' }] },
            status: '待制作',
          },
          { id: 's3', sectionId: 'sc2', narration: '接下来看背景。', kind: 'broll', route: 'stock', visual: '空镜', status: '待制作' },
          { id: 's4', sectionId: 'sc2', narration: '商业调查和私人关系是两回事。', kind: 'diagram', route: 'card', visual: '对比卡', status: '待制作' },
        ],
        timing: { mode: 'voice', rate: 245, granularity: 'normal', totalSeconds: 100, voiceSeconds: 100, at: '2026-11-28T00:00:00.000Z' },
      },
    },
  }).stages.board
  // 近似锚点，交给 /board/plan 重新锚定
  boardShape.shots[0].startChar = 0
  boardShape.shots[0].endChar = 7
  boardShape.shots[1].startChar = 9
  boardShape.shots[1].endChar = 27
  boardShape.shots[2].startChar = 0
  boardShape.shots[2].endChar = 7
  boardShape.shots[3].startChar = 9
  boardShape.shots[3].endChar = 21
  project.stages.board = boardShape
  project.stages.voice = {
    status: '已录', totalSeconds: 100, scriptVersion: 'V1', scriptFingerprint: '',
    mode: 'segments', audioName: '', audioDuration: 100, updatedAt: '2026-11-28T00:10:00.000Z',
    segments: [
      { id: 'v1', no: 1, sectionId: 'sc1', title: '开场', file: 'a.wav', startSeconds: 0, endSeconds: 60, durationSeconds: 60, note: '' },
      { id: 'v2', no: 2, sectionId: 'sc2', title: '背景', file: 'b.wav', startSeconds: 60, endSeconds: 100, durationSeconds: 40, note: '' },
    ],
  }
  await store.write(snapshot.state, snapshot.revision)
  return project
}

test('POST /voice/script 生成干净配音稿并可保存到文案素材', async (t) => {
  const { store, folder } = await setup(t)
  const project = await seedBoardProject(store)
  project.stages.script.drafts[0].text = '先把规模说清楚 [M01]。\n\n那笔债务已经超过 1.1 万亿美元。'
  // 直接写回带引用标记的稿
  const snapshot = await store.read()
  snapshot.state.projects[0].stages.script = project.stages.script
  await store.write(snapshot.state, snapshot.revision)
  const ctx = makeCtx()
  const res = await call(ctx, store, {
    method: 'POST',
    url: '/finance-media-desk/api/voice/script',
    body: { projectId: 'ep_test', rate: 245, save: true },
  })
  assert.equal(res.status, 200, JSON.stringify(res.data))
  assert.equal(res.data.ok, true)
  assert.equal(res.data.sections.length, 2)
  assert.ok(!res.data.sections[0].text.includes('[M01]'))
  assert.match(res.data.sections[0].text, /先把规模说清楚。/)
  assert.equal(res.data.totalChars > 0, true)
  assert.equal(res.data.saved.relative.startsWith('文案素材/'), true)
  const savedText = await readFile(join(folder, '文案素材', res.data.saved.relative.split('/').pop()), 'utf8')
  assert.match(savedText, /# 配音稿/)
  assert.ok(!savedText.includes('[M01]'))
})

test('POST /board/plan 重新锚定并按配音对齐，返回审计与节元数据', async (t) => {
  const { store } = await setup(t)
  await seedBoardProject(store)
  const ctx = makeCtx()
  const res = await call(ctx, store, {
    method: 'POST',
    url: '/finance-media-desk/api/board/plan',
    body: { projectId: 'ep_test', align: true },
  })
  assert.equal(res.status, 200, JSON.stringify(res.data))
  assert.equal(res.data.ok, true)
  assert.equal(res.data.timing.mode, 'voice')
  assert.equal(res.data.timing.totalSeconds, 100)
  assert.equal(res.data.shots.length, 4)
  assert.equal(res.data.shots[0].timeIn, '00:00.00')
  assert.equal(res.data.shots[3].timeOut, '01:40.00')
  assert.equal(res.data.sectionMeta.sc1.coverage > 0, true)
  assert.equal(res.data.sectionMeta.sc2.coverage > 0, true)
  assert.equal(res.data.summary.shots, 4)
  assert.ok(Array.isArray(res.data.warnings))
})

test('POST /board/export 保存 Markdown/CSV 到分镜目录，CSV 带 BOM', async (t) => {
  const { store, folder } = await setup(t)
  await seedBoardProject(store)
  const ctx = makeCtx()
  const res = await call(ctx, store, {
    method: 'POST',
    url: '/finance-media-desk/api/board/export',
    body: { projectId: 'ep_test', save: true },
  })
  assert.equal(res.status, 200, JSON.stringify(res.data))
  assert.equal(res.data.ok, true)
  assert.equal(res.data.saved.files.length, 2)
  assert.match(res.data.markdown, /\| 时间 \| 旁白 \| 画面与声音 \| 来源与证据 \|/)
  assert.equal(res.data.csv.charCodeAt(0), 0xFEFF)
  const names = await readdir(join(folder, '分镜'))
  assert.equal(names.length, 2)
  assert.ok(names.some((name) => name.endsWith('.md')))
  assert.ok(names.some((name) => name.endsWith('.csv')))
})
