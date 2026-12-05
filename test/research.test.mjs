// 研究阶段纯逻辑测试：大纲/提炼/研究稿的输出规整、引文校验、旧数据迁移、本地资料整理。
import assert from 'node:assert/strict'
import test from 'node:test'
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { normalizeProject, normalizeResearch } from '../src/schema.js'
import {
  auditCitations,
  buildDraftMarkdown,
  buildDraftMeta,
  extractDraftBody,
  normalizeFindingsResult,
  normalizeOrganizeResult,
  normalizeOutlineResult,
  normalizeProse,
  splitDeepBodies,
} from '../src/research.js'
import {
  composeResearchDraftPrompt,
  composeResearchFindingsPrompt,
  composeResearchOrganizePrompt,
  composeResearchOutlinePrompt,
  loadPromptTemplates,
} from '../src/prompts.js'
import {
  normalizeSelectionResult,
  normalizeSegmentDigest,
  pickRelevantSegments,
  splitTextSegments,
} from '../src/digest.js'
import {
  loadMaterialTexts,
  moveMaterialToTrash,
  prepareMaterial,
  readMaterialText,
  renderOutlineMarkdown,
  repairMaterialFile,
  safeFileName,
  safeName,
  saveExcerptMaterial,
  saveFileMaterial,
  writeMaterialIndex,
} from '../src/research-folder.js'

const SECTIONS = [
  { id: 'sec-a', title: '董事会为什么改主意', kind: 'question', note: '', status: 'open', priority: 'high', queries: ['董事会 声明'] },
  { id: 'sec-b', title: '反方与边界', kind: 'risk', note: '', status: 'open', priority: 'normal', queries: [] },
]
const MATERIALS = [
  { id: 'mat-1', code: 'M01', kind: 'excerpt', title: '11 月 8 日声明', url: '', excerpt: '', chars: 30 },
  { id: 'mat-2', code: 'M02', kind: 'excerpt', title: 'SEC 文件', url: '', excerpt: '', chars: 20 },
]
const SOURCE_TEXT = '董事会对现有管理层和领导团队有信心，同时启动独立调查。'
const ENTRIES = [{ material: MATERIALS[0], text: SOURCE_TEXT, truncated: false }]

test('normalizeOutlineResult 规整小节并在改稿时沿用旧 id', () => {
  const raw = {
    angles: ['公司治理', '监管', 42, ''],
    sections: [
      { title: '董事会为什么改主意', kind: 'view', note: '要查什么', priority: 'high', queries: ['q1', 'q2', 42] },
      { title: '数据口径', kind: '奇怪类型', note: '' },
      { title: '' },
      { title: '反方与边界' },
    ],
    gaps: ['缺会议纪要', ''],
    reply: '建议先补一手文件',
    change: '首版',
  }
  const outline = normalizeOutlineResult(raw, SECTIONS)
  assert.deepEqual(outline.angles, ['公司治理', '监管'])
  assert.equal(outline.sections.length, 3)
  // 同名小节沿用旧 id，资料归类不会断
  assert.equal(outline.sections[0].id, 'sec-a')
  assert.equal(outline.sections[0].kind, 'view')
  assert.deepEqual(outline.sections[0].queries, ['q1', 'q2'])
  assert.equal(outline.sections[1].kind, 'question')
  assert.match(outline.sections[2].id, /^sec-/)
  assert.deepEqual(outline.gaps, ['缺会议纪要'])
  assert.equal(outline.reply, '建议先补一手文件')
  assert.equal(normalizeOutlineResult({ sections: [] }), null)
  assert.equal(normalizeOutlineResult(null), null)
})

test('normalizeFindingsResult 按 Q 编号映射小节、逐条校验引文', () => {
  const raw = {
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
        statement: '有一份不存在的备忘录原文',
        source: 'M99',
        quote: '这段原文并不在资料里，应该被降级',
        confidence: 'high',
        status: '已核实',
      },
      { section: 'Q1', statement: '' },
    ],
    conflicts: [{ statement: '两种说法冲突', sources: ['M01', 'M02'], note: '口径不同' }, {}],
    gaps: ['Q2 还没有一手来源'],
    queries: ['英伟达 8-K', '董事会 声明'],
    reply: '这轮只拿到声明和 8-K',
  }
  const result = normalizeFindingsResult(raw, { sections: SECTIONS, materials: MATERIALS, entries: ENTRIES })
  assert.equal(result.findings.length, 2)
  const [first, second] = result.findings
  assert.equal(first.sectionId, 'sec-a')
  assert.equal(first.sourceId, 'mat-1')
  assert.equal(first.status, '已核实')
  assert.equal(first.quoteVerified, true)
  // 引文无法在资料原文定位：降级待核、sourceId 为空
  assert.equal(second.quoteVerified, false)
  assert.equal(second.status, '待核')
  assert.equal(second.sourceId, '')
  assert.match(second.note, /引文未能在资料原文中逐字定位/)
  // 空白差异不影响引文校验
  const spaced = normalizeFindingsResult(
    { findings: [{ section: 'Q1', statement: 'x', source: 'M01', quote: '董事会对现有管理层和领导团队有信心，\n 同时启动独立调查。' }] },
    { sections: SECTIONS, materials: MATERIALS, entries: ENTRIES },
  )
  assert.equal(spaced.findings[0].quoteVerified, true)
  assert.equal(result.conflicts.length, 1)
  assert.deepEqual(result.gaps, ['Q2 还没有一手来源'])
  assert.equal(result.queries.length, 2)
  assert.equal(result.quoteStats.verified, 1)
})

test('auditCitations 找出不存在的引用编号', () => {
  const audit = auditCitations('结论一 [M01]，结论二 [M02]，编造的 [M09]', MATERIALS)
  assert.deepEqual(audit.used.sort(), ['M01', 'M02', 'M09'])
  assert.deepEqual(audit.unsupported, ['M09'])
})

test('研究稿正文只做 Markdown 清洗，不再要求 JSON', () => {
  assert.equal(normalizeProse('```markdown\n## 小节\n\n正文 [M01]。\n```'), '## 小节\n\n正文 [M01]。')
  assert.equal(normalizeProse('好的，以下是这一节的正文：\n\n## 小节\n\n正文。'), '## 小节\n\n正文。')
  assert.equal(normalizeProse('## 小节\n\n正文。\n\n以上是本节正文，如需调整请告诉我。'), '## 小节\n\n正文。')
  assert.equal(normalizeProse('   \n\n'), '')
})

test('buildDraftMeta 从信息表装配结论、反方与覆盖度，不新增事实', () => {
  const meta = buildDraftMeta({
    project: { title: '项目标题' },
    topic: { question: '核心问题' },
    goal: { title: '研究目标标题' },
    sections: SECTIONS,
    findings: [
      {
        sectionId: 'sec-a',
        statement: '董事会公开支持现有管理层',
        sourceCode: 'M01',
        confidence: 'high',
        status: '已核实',
        note: '',
        quoteVerified: true,
      },
      {
        sectionId: 'sec-a',
        statement: '债务口径存在分歧',
        sourceCode: 'M02',
        confidence: 'low',
        status: '存疑',
        note: '两个来源口径不同',
        quoteVerified: false,
      },
    ],
    gaps: ['缺会议纪要', '缺二季度数据', ''],
  })
  assert.equal(meta.title, '研究目标标题')
  assert.equal(meta.thesis, '董事会公开支持现有管理层')
  assert.deepEqual(meta.summary[0], '董事会公开支持现有管理层 [M01]')
  assert.equal(meta.conclusions.length, 2)
  assert.deepEqual(meta.conclusions[0].evidence, ['M01'])
  assert.match(meta.counter, /债务口径存在分歧/)
  assert.deepEqual(meta.openQuestions, ['缺会议纪要', '缺二季度数据'])
  assert.equal(meta.coverage[0].status, 'answered')
  assert.equal(meta.coverage[1].status, 'missing')
})

test('buildDraftMarkdown 把正文、结论、数据表、反方、未解问题装配成研究稿', () => {
  const findings = [
    { sectionId: 'sec-a', statement: '算力债务约 1.1 万亿美元', sourceCode: 'M01', metric: '算力债务', value: '1.1', unit: '万亿美元', period: '2026', confidence: 'high', status: '已核实', note: '' },
  ]
  const meta = buildDraftMeta({
    project: {},
    topic: {},
    goal: {},
    sections: SECTIONS,
    findings,
    gaps: ['缺口径说明'],
  })
  const markdown = buildDraftMarkdown({ meta, bodies: ['论证正文 [M01]。'], findings })
  assert.match(markdown, /^# 研究稿/m)
  assert.match(markdown, /## 主结论/)
  assert.match(markdown, /## 论证\n\n论证正文 \[M01\]。/)
  assert.match(markdown, /## 结论清单/)
  assert.match(markdown, /## 数据速览/)
  assert.match(markdown, /## 反方与边界/)
  assert.match(markdown, /## 未解问题/)
  assert.doesNotMatch(markdown, /## 引用清单/)
})

test('extractDraftBody / splitDeepBodies 从已装配研究稿里取出正文', () => {
  const normal = '# 标题\n\n## 摘要\n\n1. 要点 [M01]\n\n## 论证\n\n正文一 [M01]。\n\n## 数据速览\n\n| 指标 |\n|---|\n| x |'
  assert.equal(extractDraftBody(normal), '正文一 [M01]。')
  const deep = '# 标题\n\n## 摘要\n\n1. 要点\n\n## 1. 债务规模\n\n第一节 [M01]。\n\n## 2. 反方与边界\n\n第二节 [M02]。\n\n## 数据速览\n\n| x |'
  assert.deepEqual(splitDeepBodies(deep), ['第一节 [M01]。', '第二节 [M02]。'])
})

test('研究提示词模板存在、占位符可渲染且带研究纪律', async () => {
  const outlineTpl = await loadPromptTemplates('research-outline')
  const findingsTpl = await loadPromptTemplates('research-findings')
  const draftTpl = await loadPromptTemplates('research-draft')
  for (const tpl of [outlineTpl, findingsTpl, draftTpl]) {
    assert.match(tpl.version, /^[0-9a-f]{8}$/)
    assert.ok(tpl.system.length > 500)
    assert.match(tpl.system, /M\d\d|素材/)
  }
  // 三组共用同一个 system 文件，user 不同
  assert.equal(outlineTpl.system, draftTpl.system)
  assert.notEqual(outlineTpl.user, draftTpl.user)

  const prompt = composeResearchOutlinePrompt(outlineTpl, {
    topic: { question: '这三天发生了什么', event: '董事会声明', angle: '治理' },
    goal: { title: '研究标题', question: '主问题', scope: '范围' },
    materials: MATERIALS,
    previous: { sections: SECTIONS, angles: ['公司治理'], gaps: [] },
    feedback: '把政策那一节删掉',
  })
  assert.doesNotMatch(prompt.user, /\{\{[a-z]+\}\}/)
  assert.match(prompt.user, /这三天发生了什么/)
  assert.match(prompt.user, /M01/)
  assert.match(prompt.user, /把政策那一节删掉/)
  assert.equal(prompt.refined, true)
})

test('composeResearchFindingsPrompt 带资料正文块与聚焦小节', async () => {
  const tpl = await loadPromptTemplates('research-findings')
  const prompt = composeResearchFindingsPrompt(tpl, {
    topic: { question: '问题' },
    goal: { title: '目标' },
    sections: SECTIONS,
    focusSectionIds: ['sec-a'],
    findings: [{ sectionId: 'sec-b', statement: '上一轮结论', sourceCode: 'M02', confidence: 'medium', status: '待核' }],
    entries: ENTRIES,
    feedback: '补一条反例',
  })
  assert.doesNotMatch(prompt.user, /\{\{[a-z]+\}\}/)
  assert.match(prompt.user, /<<<SOURCE M01>>>/)
  assert.match(prompt.user, new RegExp(SOURCE_TEXT))
  assert.match(prompt.user, /Q1：董事会为什么改主意/)
  assert.doesNotMatch(prompt.user, /Q2：反方与边界/)
  assert.match(prompt.user, /上一轮结论/)
})

test('composeResearchDraftPrompt 只要求论证正文，并带上结论与上一版正文', async () => {
  const tpl = await loadPromptTemplates('research-draft')
  const prompt = composeResearchDraftPrompt(tpl, {
    topic: { question: '问题' },
    goal: { title: '目标' },
    sections: SECTIONS,
    findings: [{ sectionId: 'sec-a', statement: '董事会公开支持', sourceCode: 'M01', confidence: 'high', status: '已核实', quote: SOURCE_TEXT }],
    materials: MATERIALS,
    previous: { markdown: '# 上一版\n\n旧结论 [M01]' },
    feedback: '结论再拆细一点',
    depth: 'normal',
  })
  assert.doesNotMatch(prompt.user, /\{\{[a-z]+\}\}/)
  assert.match(prompt.user, /董事会公开支持/)
  assert.match(prompt.user, /M01/)
  assert.match(prompt.user, /上一版论证正文/)
  assert.match(prompt.user, /6000/)
  assert.match(prompt.user, /不要输出 JSON/)
  assert.equal(prompt.refined, true)
})

test('normalizeOrganizeResult 把资料卡片映射成资料补丁', () => {
  const raw = {
    items: [
      {
        source: 'M01',
        title: '英伟达董事会 11 月 8 日声明',
        summary: '董事会公开支持现有管理层并启动独立调查',
        keyPoints: ['11 月 8 日发布', '启动独立调查', '', 42],
        reliability: '一手',
        sections: ['Q1', 'Q2', 'Q9'],
      },
      { source: 'M99', title: '编造的资料', summary: '不存在' },
      { source: 'M02', title: 'SEC 8-K 辞职文件', summary: '未解释原因', reliability: '奇怪来源', sections: [] },
      { source: 'M01', title: '重复' },
    ],
    note: '一手文件偏少',
    reply: '先补会议纪要',
  }
  const result = normalizeOrganizeResult(raw, { sections: SECTIONS, materials: MATERIALS })
  assert.equal(result.updates.length, 2)
  const first = result.updates[0]
  assert.equal(first.id, 'mat-1')
  assert.equal(first.patch.title, '英伟达董事会 11 月 8 日声明')
  assert.deepEqual(first.patch.keyPoints, ['11 月 8 日发布', '启动独立调查'])
  assert.deepEqual(first.patch.sectionIds, ['sec-a', 'sec-b'])
  assert.equal(first.patch.reliability, '一手')
  const second = result.updates[1]
  assert.equal(second.patch.reliability, '未知')
  assert.deepEqual(second.patch.sectionIds, [])
  assert.equal(result.note, '一手文件偏少')
  assert.equal(normalizeOrganizeResult({ items: [] }, {}), null)
  assert.equal(normalizeOrganizeResult(null, {}), null)
  // 模型只输出一个 item 对象 / 直接输出数组时也要能接住
  const single = normalizeOrganizeResult(
    { source: 'M01', title: '标题', summary: '摘要', reliability: '一手', sections: [] },
    { sections: SECTIONS, materials: MATERIALS },
  )
  assert.equal(single.updates.length, 1)
  const array = normalizeOrganizeResult(
    [{ source: 'M01', summary: '摘要' }, { source: 'M02', summary: '摘要二' }],
    { sections: SECTIONS, materials: MATERIALS },
  )
  assert.equal(array.updates.length, 2)
})

test('composeResearchOrganizePrompt 带资料正文与大纲小节', async () => {
  const tpl = await loadPromptTemplates('research-organize')
  assert.match(tpl.version, /^[0-9a-f]{8}$/)
  const prompt = composeResearchOrganizePrompt(tpl, {
    topic: { question: '问题' },
    goal: { title: '目标' },
    sections: SECTIONS,
    entries: ENTRIES,
  })
  assert.doesNotMatch(prompt.user, /\{\{[a-z]+\}\}/)
  assert.match(prompt.user, /<<<SOURCE M01>>>/)
  assert.match(prompt.user, /董事会为什么改主意/)
  assert.match(prompt.user, /反方与边界/)
})

test('normalizeResearch 迁移旧 data/evidence/report 与研究提纲', () => {
  const legacy = {
    topic: {
      question: '核心问题',
      event: '新闻由头',
      angle: '切入角度',
      plan: {
        questions: ['问题一', '问题二'],
        sources: [{ title: '公告 A', query: '公告 A 检索词' }],
        reports: [{ focus: '研报方向' }],
        risks: ['不能说「无人接盘」'],
      },
    },
    data: [{ metric: '债务规模', value: '1.1', unit: '万亿美元', period: '2026-11', source: '美联储', note: '口径注释' }],
    evidence: [
      { code: 'S01', title: '旧资料一', url: '', excerpt: '摘录一', status: '已确认' },
      { code: 'S02', title: '旧资料二', url: 'https://example.com/a', excerpt: '', status: '待核' },
    ],
    report: [{ org: '中金', title: '旧研报', keyPoints: '要点' }],
  }
  const research = normalizeResearch(undefined, legacy)
  assert.equal(research.goal.question, '核心问题')
  assert.equal(research.outline.sections.length, 2)
  assert.deepEqual(research.outline.sections.map((row) => row.title), ['问题一', '问题二'])
  assert.equal(research.findings.length, 1)
  assert.equal(research.findings[0].metric, '债务规模')
  assert.equal(research.findings[0].status, '待核')
  assert.equal(research.materials.length, 3)
  assert.equal(research.materials[0].kind, 'excerpt')
  assert.equal(research.materials[1].kind, 'url')
  assert.equal(research.materials[2].kind, 'file')
  assert.match(research.outline.gaps.join('；'), /待找：公告 A/)
  assert.match(research.outline.gaps.join('；'), /研报方向/)
  assert.match(research.outline.gaps.join('；'), /待核：不能说/)
  // 迁移结果再归一化不应重复迁移
  const again = normalizeResearch(research, legacy)
  assert.equal(again.materials.length, 3)
  assert.equal(again.findings.length, 1)
  assert.deepEqual(again.outline.sections.map((row) => row.id), research.outline.sections.map((row) => row.id))
})

test('normalizeProject 把旧研究/三期阶段迁移到 outline 并合并 done 标记', () => {
  const project = normalizeProject({
    id: 'p1',
    stage: 'evidence',
    done: { topic: true, data: true, evidence: true, report: true },
    stages: { data: [{ metric: '指标' }], evidence: [{ title: '资料' }], report: [{ title: '研报' }] },
  })
  assert.equal(project.stage, 'outline')
  assert.equal(project.done.outline, true)
  assert.equal(project.done.data, undefined)
  assert.equal(project.done.research, undefined)
  // 旧研究数据不删，仍保留在隐藏的 research 容器里
  assert.equal(project.stages.research.materials.length, 2)
  assert.equal(project.stages.research.findings.length, 1)
  assert.ok(project.stages.outline)
})

test('safeName 清理 Windows 非法字符并保留中文', () => {
  assert.equal(safeName('a/b:c*?"<>|d'), 'a b c d')
  assert.equal(safeName('  第一段摘抄  '), '第一段摘抄')
  assert.equal(safeName(''), '资料')
  assert.ok(safeName('长'.repeat(200)).length <= 60)
})

test('safeFileName 截断主文件名时保留扩展名', () => {
  const long = '20261101_CREFC_market-research_crefc-data-center-primer-2026-very-long-title.md'
  const safe = safeFileName(long)
  assert.ok(safe.endsWith('.md'), safe)
  assert.ok(safe.length <= 60, String(safe.length))
  assert.equal(safeFileName('a/b.md'), 'a b.md')
  assert.equal(safeFileName('没有扩展名'), '没有扩展名')
  assert.equal(safeFileName(''), '文件')
})

test('repairMaterialFile 给无扩展名文件补 .md 并重新抽取正文', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-fmd-repair-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const project = {
    id: 'ep_repair',
    title: '修复测试',
    folder: dir,
    __roots: [dir],
    stages: { research: { outline: { sections: [] }, materials: [] } },
  }
  const { mkdir, writeFile } = await import('node:fs/promises')
  await mkdir(join(dir, '研究资料', '文件'), { recursive: true })
  await writeFile(join(dir, '研究资料', '文件', '没有扩展名的笔记'), '# 标题\n\n这是一段 Markdown 正文。', 'utf8')
  const material = {
    id: 'mat_broken',
    code: 'M01',
    kind: 'file',
    title: '没有扩展名的笔记',
    file: '研究资料/文件/没有扩展名的笔记',
    status: 'unparsed',
    extract: 'none',
  }
  const repair = await repairMaterialFile(project, material)
  assert.ok(repair)
  assert.equal(repair.id, 'mat_broken')
  assert.match(repair.patch.file, /\.md$/)
  assert.equal(repair.patch.status, 'ok')
  assert.equal(repair.patch.extract, 'text')
  assert.ok(repair.patch.chars > 0)
  const repaired = { ...material, ...repair.patch }
  const read = await readMaterialText(project, repaired)
  assert.match(read.text, /Markdown 正文/)
  // 已带扩展名的文件不再修复
  assert.equal(await repairMaterialFile(project, repaired), null)
})

test('splitTextSegments 按段落边界切长文并保持区间连续', () => {
  const text = 'A'.repeat(60000) + '\n\n# 第二部分\n\n' + 'B'.repeat(40000)
  const segments = splitTextSegments(text)
  assert.ok(segments.length >= 2, String(segments.length))
  assert.equal(segments[0].start, 0)
  for (let index = 1; index < segments.length; index += 1) {
    assert.equal(segments[index].start, segments[index - 1].end)
  }
  assert.equal(segments[segments.length - 1].end, text.length)
  assert.ok(segments.every((segment) => segment.chars > 0 && segment.title))
  assert.match(segments[1].title, /第二部分/)
})

test('splitTextSegments 达到段数上限时不再把剩余内容塞进最后一段', () => {
  const segments = splitTextSegments('A'.repeat(10000), 1000, 3)
  assert.equal(segments.length, 3)
  assert.equal(segments.truncated, true)
  assert.equal(segments.coveredChars, 6000)
  assert.equal(segments.totalChars, 10000)
  assert.ok(segments.every((segment) => segment.chars <= 2000))
})

test('normalizeSegmentDigest 规整分段备忘', () => {
  const segment = normalizeSegmentDigest({
    title: '第一部分',
    summary: '讲了债务规模',
    keyPoints: ['1.1 万亿美元', '', 42],
    conclusions: ['债务上升是推断：需要更多数据'],
    dataPoints: [
      { metric: '算力债务', value: '1.1', unit: '万亿美元', period: '2026', quote: '原文', where: '表 1' },
      { metric: '', value: '', quote: '' },
    ],
    topics: ['算力', '债务'],
  })
  assert.equal(segment.title, '第一部分')
  assert.deepEqual(segment.keyPoints, ['1.1 万亿美元'])
  assert.equal(segment.dataPoints.length, 1)
  assert.equal(segment.dataPoints[0].metric, '算力债务')
  assert.equal(normalizeSegmentDigest(null), null)
})

test('normalizeSelectionResult 校验资料编号与分段号', () => {
  const digests = [
    { material: { code: 'M01' }, digest: { segments: [{ index: 1 }, { index: 2 }, { index: 3 }] } },
    { material: { code: 'M02' }, digest: { segments: [{ index: 1 }] } },
  ]
  const result = normalizeSelectionResult(
    {
      selections: [
        { source: 'M01', segments: [1, 3, 3, 9, 'x'], why: '债务数据' },
        { source: 'M99', segments: [1], why: '不存在' },
        { source: 'M02', segments: [], why: '空' },
      ],
      readAll: ['M02', 'M99', 'M02'],
      gaps: ['缺少 2026 年二季度数据', ''],
    },
    { digests },
  )
  assert.equal(result.selections.length, 1)
  assert.deepEqual(result.selections[0], { code: 'M01', segments: [1, 3], why: '债务数据' })
  assert.deepEqual(result.readAll, ['M02'])
  assert.deepEqual(result.gaps, ['缺少 2026 年二季度数据'])
  assert.deepEqual(normalizeSelectionResult(null, { digests }), { selections: [], readAll: [], gaps: [] })
})

test('深入版正文按研究大纲小节切分，供按反馈重写', () => {
  const bodies = splitDeepBodies(
    ['# 标题', '', '## 摘要', '', '1. 要点', '', '## 1. 债务规模', '', '第一节正文 [M01]。', '', '## 2. 反方与边界', '', '第二节正文 [M02]。', '', '## 数据速览', '', '| x |'].join('\n'),
  )
  assert.deepEqual(bodies, ['第一节正文 [M01]。', '第二节正文 [M02]。'])
  assert.deepEqual(splitDeepBodies(''), [])
})

test('pickRelevantSegments 按关键词挑窗口，不再盲截长文开头', () => {
  const filler = '无关内容。'.repeat(2000)
  const text = `${filler}\n\n${'算力债务规模约 1.1 万亿美元。'.repeat(200)}\n\n${'尾部内容。'.repeat(1000)}`
  const picks = pickRelevantSegments(text, '算力债务 债务规模', { maxSegments: 1, windowChars: 600 })
  assert.equal(picks.length, 1)
  assert.match(picks[0].text, /算力债务/)
  assert.ok(picks[0].text.length <= 600, String(picks[0].text.length))
  assert.ok(picks[0].score > 0)
  assert.deepEqual(pickRelevantSegments('', 'x').length, 0)
})

test('研究资料落盘：正文、索引、批量读取与移入 _删除', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-fmd-research-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const project = {
    id: 'ep_test1',
    title: '测试一期',
    folder: dir,
    __roots: [dir],
    stages: { research: { outline: { sections: [{ id: 's1', title: '问题一' }] }, materials: [] } },
  }
  const savedRaw = await saveExcerptMaterial(project, {
    text: '一段摘抄：董事会对现有管理层和领导团队有信心。',
    title: '声明摘抄',
    note: '一手',
    sectionIds: ['s1'],
  })
  const prepared = prepareMaterial(project, savedRaw)
  assert.equal(prepared.duplicate, false)
  const saved = prepared.material
  assert.match(saved.file, /^研究资料\/段落\//)
  assert.equal(saved.kind, 'excerpt')
  assert.equal(saved.code, 'M01')
  assert.ok(saved.bytes > 0)

  const read = await readMaterialText(project, saved)
  assert.match(read.text, /一段摘抄/)
  const loaded = await loadMaterialTexts(project, [saved], { budget: 1000, perLimit: 1000 })
  assert.equal(loaded.length, 1)
  assert.match(loaded[0].text, /董事会/)

  const index = await writeMaterialIndex(project, [saved])
  assert.match(index.index, /索引\.json$/)
  const payload = JSON.parse(await readFile(join(dir, '研究资料', '索引.json'), 'utf8'))
  assert.equal(payload.资料.length, 1)
  assert.equal(payload.资料[0].编号, 'M01')
  assert.ok((await readdir(join(dir, '研究资料'))).includes('资料清单.md'))

  const moved = await moveMaterialToTrash(project, saved)
  assert.equal(moved.moved, true)
  assert.ok((await readdir(join(dir, '研究资料', '_删除'))).length === 1)
})

test('renderOutlineMarkdown 输出目标、视角、小节与缺口', () => {
  const project = {
    id: 'p1',
    title: '项目标题',
    stages: {
      research: {
        goal: { title: '研究标题', question: '核心问题', scope: '范围', success: '完成标准' },
        outline: {
          angles: ['公司治理', '监管'],
          sections: SECTIONS,
          gaps: ['缺会议纪要'],
        },
      },
    },
  }
  const markdown = renderOutlineMarkdown(project, project.stages.research.outline)
  assert.match(markdown, /# 研究标题/)
  assert.match(markdown, /核心问题/)
  assert.match(markdown, /公司治理/)
  assert.match(markdown, /董事会为什么改主意/)
  assert.match(markdown, /反方与边界/)
  assert.match(markdown, /缺会议纪要/)
})
