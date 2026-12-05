// 纯单元测试：只依赖 node:test / node:assert，不启动 DSH，也不需要安装插件。
import assert from 'node:assert/strict'
import test from 'node:test'
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  DEFAULT_ROOTS,
  PLATFORMS,
  STAGES,
  emptyProject,
  emptyState,
  isUnderRoot,
  normalizeProject,
  normalizeState,
  parseFolderName,
  wordCount,
} from '../src/schema.js'
import { ConflictError, Store, dshHome } from '../src/store.js'

async function tempDir(t) {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-fmd-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  return dir
}

test('parseFolderName 解析 YYYYMMDD 前缀', () => {
  assert.deepEqual(parseFolderName('20261114 示例标题'), { date: '2026-11-14', title: '示例标题' })
  assert.deepEqual(parseFolderName('20250209 USAID'), { date: '2025-02-09', title: 'USAID' })
  // 没有日期前缀：原样保留
  assert.deepEqual(parseFolderName('2025AAA 样例文件夹'), { date: null, title: '2025AAA 样例文件夹' })
  assert.deepEqual(parseFolderName('普通文件夹 20261114'), { date: null, title: '普通文件夹 20261114' })
  // 分隔符与空格变体
  assert.deepEqual(parseFolderName('20261114-示例标题'), { date: '2026-11-14', title: '示例标题' })
  assert.deepEqual(parseFolderName('20261114_标题'), { date: '2026-11-14', title: '标题' })
  assert.deepEqual(parseFolderName('20261114 - 标题'), { date: '2026-11-14', title: '标题' })
  assert.deepEqual(parseFolderName('  20261114   示例标题  '), { date: '2026-11-14', title: '示例标题' })
  assert.deepEqual(parseFolderName('20261114'), { date: '2026-11-14', title: '' })
  // 非法日期退回无日期
  assert.deepEqual(parseFolderName('20251340 坏日期'), { date: null, title: '20251340 坏日期' })
  assert.deepEqual(parseFolderName(''), { date: null, title: '' })
  assert.deepEqual(parseFolderName(undefined), { date: null, title: '' })
})

test('isUnderRoot 按 Windows 目录边界判断', () => {
  assert.equal(isUnderRoot('D:\\视频\\20261114', 'D:\\视频'), true)
  // 仅前缀相同不算在目录内
  assert.equal(isUnderRoot('D:\\视频2', 'D:\\视频'), false)
  assert.equal(isUnderRoot('D:\\视频\\20261114', 'D:\\视频\\2026'), false)
  // 大小写不敏感
  assert.equal(isUnderRoot('d:\\视频\\20261114', 'D:\\视频'), true)
  assert.equal(isUnderRoot('D:\\视频\\20261114', 'd:\\视频'), true)
  // 正斜杠
  assert.equal(isUnderRoot('D:/视频/20261114 标题', 'D:\\视频'), true)
  assert.equal(isUnderRoot('D:\\视频', 'D:/视频'), true)
  // 拒绝路径穿越
  assert.equal(isUnderRoot('D:\\视频\\..\\Windows', 'D:\\视频'), false)
  assert.equal(isUnderRoot('D:\\视频\\20261114', 'D:\\视频\\..'), false)
  // 空值与相对路径
  assert.equal(isUnderRoot('D:\\视频', ''), false)
  assert.equal(isUnderRoot('', 'D:\\视频'), false)
  assert.equal(isUnderRoot('视频\\2026', 'D:\\视频'), false)
  // 盘符不同
  assert.equal(isUnderRoot('E:\\视频\\2026', 'D:\\视频'), false)
})

test('wordCount 统计文案字数', () => {
  assert.equal(wordCount(emptyProject()), 0)
  assert.equal(wordCount(null), 0)
  assert.equal(wordCount({}), 0)
  const project = {
    stages: {
      script: {
        parts: [
          { id: 'a', paragraphs: [{ text: '你好，世界！' }, { text: ' Hello world ' }] },
          { id: 'b', paragraphs: [{ text: '   ' }, { text: '第二段' }] },
          { id: 'c' },
        ],
      },
    },
  }
  // 6（中文字符+标点）+ 10（Helloworld）+ 0 + 3
  assert.equal(wordCount(project), 19)
})

test('emptyState / normalizeState 形状与容错', () => {
  const fresh = emptyState()
  assert.equal(fresh.version, 1)
  assert.deepEqual(fresh.projects, [])
  assert.deepEqual(fresh.meta.roots, DEFAULT_ROOTS)
  assert.deepEqual(fresh.meta.platforms, PLATFORMS)
  assert.equal(typeof fresh.createdAt, 'string')
  assert.equal(typeof fresh.updatedAt, 'string')
  // 对当前形状再归一化应是幂等的
  assert.deepEqual(normalizeState(fresh), fresh)

  const loose = normalizeState({
    version: 7,
    unknownTopLevel: '丢弃',
    meta: { roots: ['E:\\素材'] },
    projects: [
      { id: 'p1', title: '标题', stage: 'nope', unknownProjectField: 1 },
      null,
      42,
      '字符串',
    ],
  })
  assert.equal(loose.version, 1)
  assert.equal(loose.unknownTopLevel, undefined)
  assert.equal(loose.projects.length, 1)
  assert.equal(loose.projects[0].id, 'p1')
  assert.equal(loose.projects[0].title, '标题')
  // 不认识的状态阶段回落到 topic
  assert.equal(loose.projects[0].stage, 'topic')
  // 未知项目字段丢弃，缺失字段补默认值
  assert.equal(loose.projects[0].unknownProjectField, undefined)
  assert.deepEqual(loose.projects[0].stages.voice, {
    status: '未录', totalSeconds: 0, scriptVersion: '', scriptFingerprint: '',
    mode: '', audioName: '', audioDuration: 0, updatedAt: '', segments: [],
  })
  assert.deepEqual(loose.projects[0].stages.board, {
    shots: [],
    timing: { mode: 'estimate', rate: 245, granularity: 'normal', totalSeconds: 0, voiceSeconds: 0, at: '' },
    meta: {
      at: '', model: '', promptVersion: '', lastFeedback: '', bySection: {},
      audit: {
        at: '',
        summary: {
          shots: 0, seconds: 0, coverage: 0, offscreen: 0, unsourced: 0,
          missingFindings: 0, unknownEvidence: 0, unknownAssets: 0, missingVisual: 0,
          needData: 0, warnings: 0,
        },
      },
    },
  })
  assert.deepEqual(loose.projects[0].stages.publish.metrics, {
    views: 0, likes: 0, comments: 0, coins: 0, favorites: 0, shares: 0,
  })
  // meta.ui / projects 缺失时兜底
  assert.deepEqual(loose.meta.roots, ['E:\\素材'])
  assert.deepEqual(normalizeState(null).projects, [])
  assert.deepEqual(normalizeState(undefined).meta.roots, DEFAULT_ROOTS)
  assert.deepEqual(normalizeState({ projects: 'bad' }).projects, [])
  // 用户清空根目录时保持为空，不偷偷塞回一个预设盘符
  assert.deepEqual(normalizeState({ meta: { roots: [] } }).meta.roots, [])
})

test('normalizeProject 深拷贝补齐且为空项目等于 emptyProject', () => {
  assert.deepEqual(normalizeProject({}), emptyProject())
  assert.deepEqual(normalizeProject(undefined), emptyProject())

  const raw = { id: 'p2', title: 'A', stages: { topic: { titleIdeas: ['a', 'b'] } } }
  const normalized = normalizeProject(raw)
  assert.deepEqual(normalizeProject(raw), normalizeProject(raw))
  // 改归一化结果不能影响入参
  normalized.title = 'B'
  normalized.stages.topic.titleIdeas.push('c')
  assert.equal(raw.title, 'A')
  assert.deepEqual(raw.stages.topic.titleIdeas, ['a', 'b'])
})

test('emptyProject 覆盖全部阶段与默认字段', () => {
  const project = emptyProject()
  // 0.7.0 起 stage id 是 outline；stages.research 只作为旧研究数据的隐藏容器保留，不在流程里。
  assert.deepEqual(STAGES, ['topic', 'outline', 'script', 'voice', 'board', 'assets', 'clips', 'publish'])
  for (const id of STAGES) assert.ok(project.stages[id], `缺少阶段 ${id}`)
  assert.ok(project.stages.research)
  assert.equal(project.stage, 'topic')
  assert.equal(project.publishStatus, 'draft')
  assert.equal(project.priority, 'normal')
  assert.equal(project.folderScan, null)
  assert.deepEqual(project.sponsor, { enabled: false, brand: '', brief: '' })
  assert.deepEqual(project.done, {})
  assert.deepEqual(project.platforms, [])
  assert.deepEqual(project.stages.outline, {
    at: '', model: '', promptVersion: '', thesis: '', hook: '',
    sections: [], refs: [], reply: '', change: '', feedback: '', rounds: [],
  })
})

test('旧 board 数组与旧 voice segments 自动迁移', () => {
  const project = normalizeProject({
    id: 'p_legacy_board',
    stage: 'board',
    stages: {
      board: [{
        id: 'row1', no: 1, timeIn: '00:00.00', timeOut: '00:10.00', seconds: 10,
        desc: '【画面】数据中心走廊\n【动效】缓慢推进\n【镜号】V01-001',
        narration: '这条口播', assets: 'B03、P01', evidence: 'F01、S01｜公告确认', status: '已合成',
      }],
      voice: {
        status: '已录', totalSeconds: 0, scriptVersion: 'V1',
        segments: [{ id: 'v1', no: 1, file: 'a.wav', seconds: 30, note: '第一段' }],
      },
    },
  })
  assert.equal(project.stage, 'board')
  assert.equal(project.stages.board.shots.length, 1)
  const shot = project.stages.board.shots[0]
  assert.equal(shot.visual, '数据中心走廊')
  assert.equal(shot.motion, '缓慢推进')
  assert.equal(shot.code, 'V01-001')
  assert.deepEqual(shot.assetCodes, ['B03', 'P01'])
  assert.deepEqual(shot.evidence, ['F01', 'S01'])
  assert.match(shot.sourceNote, /公告确认/)
  assert.equal(shot.kind, 'broll')
  assert.equal(project.stages.voice.totalSeconds, 30)
  assert.equal(project.stages.voice.segments[0].durationSeconds, 30)
  assert.equal(project.stages.voice.segments[0].seconds, 30)
  // 幂等：再归一化不改变形状
  assert.deepEqual(normalizeProject(project), project)
})

test('分镜归一化限制节内镜头数并保留未知小节', () => {
  const shots = []
  for (let index = 0; index < 45; index += 1) {
    shots.push({ id: `s${index}`, sectionId: 'sc1', narration: `第${index}句` })
  }
  shots.push({ id: 'orphan', sectionId: 'missing', narration: '未挂小节' })
  const project = normalizeProject({ id: 'p', stages: { board: shots } })
  assert.equal(project.stages.board.shots.length, 41)
  assert.equal(project.stages.board.shots[40].sectionId, 'missing')
  assert.deepEqual(project.stages.board.shots.map((row, index) => row.no === index + 1).every(Boolean), true)
})

test('dshHome 优先使用 DSH_HOME', () => {
  assert.equal(dshHome({ DSH_HOME: 'X:\\dsh' }), 'X:\\dsh')
  assert.equal(dshHome({}), join(homedir(), '.dsh'))
})

test('Store 状态读写、revision 递增与并发冲突', async (t) => {
  const dir = await tempDir(t)
  const store = new Store(dir)
  const first = await store.read()
  assert.equal(first.revision, 0)
  assert.equal(first.state.version, 1)
  assert.equal(typeof first.savedAt, 'string')
  assert.equal(store.corrupt, false)

  // read -> write -> revision 递增，落盘内容正确
  first.state.projects.push(normalizeProject({ id: 'p1', title: '第一期' }))
  const saved = await store.write(first.state, 0)
  assert.equal(saved.revision, 1)
  assert.equal(typeof saved.savedAt, 'string')
  const onDisk = JSON.parse(await readFile(join(dir, 'state.json'), 'utf8'))
  assert.equal(onDisk.revision, 1)
  assert.equal(onDisk.state.projects.length, 1)
  assert.equal(onDisk.state.projects[0].title, '第一期')

  // 旧文件存在且是合法 JSON 时留一份 state.bak.json
  const second = await store.read()
  assert.equal(second.revision, 1)
  second.state.projects[0].title = '第一期（改）'
  const saved2 = await store.write(second.state, 1)
  assert.equal(saved2.revision, 2)
  const backup = JSON.parse(await readFile(join(dir, 'state.bak.json'), 'utf8'))
  assert.equal(backup.revision, 1)
  assert.equal(backup.state.projects[0].title, '第一期')

  // 用旧 revision 写入必须冲突，且带当前快照
  await assert.rejects(store.write(second.state, 0), (err) => {
    assert.ok(err instanceof ConflictError)
    assert.equal(err.name, 'ConflictError')
    assert.equal(err.status, 409)
    assert.equal(err.current.revision, 2)
    assert.equal(err.current.state.projects[0].title, '第一期（改）')
    return true
  })
  // 冲突后再次 read 依然是磁盘上的最新版本
  const again = await store.read()
  assert.equal(again.revision, 2)
  assert.equal(again.state.projects[0].title, '第一期（改）')

  // 校验错误：版本/形状/大小
  await assert.rejects(store.write({ version: 2, projects: [] }, 2), err => err.status === 400)
  await assert.rejects(store.write('nope', 2), err => err.status === 400)
  await assert.rejects(store.write({ version: 1, projects: {}, }, 2), err => err.status === 400)
  await assert.rejects(
    store.write({ version: 1, projects: [], blob: 'x'.repeat(4_100_000) }, 2),
    err => err.status === 413,
  )
})

test('Store 损坏的 state.json 改名留底并重建种子状态', async (t) => {
  const dir = await tempDir(t)
  await writeFile(join(dir, 'state.json'), '{ broken json', 'utf8')
  const store = new Store(dir)
  const snapshot = await store.read()
  assert.equal(store.corrupt, true)
  assert.equal(snapshot.revision, 0)
  assert.equal(snapshot.state.version, 1)
  assert.deepEqual(snapshot.state.projects, [])
  // 损坏文件必须还在
  const files = await readdir(dir)
  assert.equal(files.filter(name => name.startsWith('state.corrupt-')).length, 1)
  const payload = JSON.parse(await readFile(join(dir, 'state.json'), 'utf8'))
  assert.equal(payload.revision, 0)
  assert.equal(payload.state.version, 1)
})

test('Store 版本快照 list/save/read、非法 id 与 20 个上限', async (t) => {
  const dir = await tempDir(t)
  const store = new Store(dir)
  await store.read()
  assert.deepEqual(await store.listVersions('p1'), [])

  const project = normalizeProject({ id: 'p1', title: '第一期' })
  const versions = await store.saveVersion('p1', project, '初始化')
  assert.equal(versions.length, 1)
  assert.equal(versions[0].label, '初始化')
  assert.match(versions[0].id, /^\d{10,16}-[0-9a-f]{6}$/)
  assert.ok(versions[0].bytes > 0)

  const loaded = await store.readVersion('p1', versions[0].id)
  assert.equal(loaded.label, '初始化')
  assert.equal(loaded.project.title, '第一期')
  assert.equal(loaded.at, versions[0].at)

  // 非法 id 一律 400，绝不允许路径穿越
  await assert.rejects(store.listVersions('../etc'), err => err.status === 400)
  await assert.rejects(store.listVersions(''), err => err.status === 400)
  await assert.rejects(store.saveVersion('a/b', project, ''), err => err.status === 400)
  await assert.rejects(store.readVersion('p1', '../state'), err => err.status === 400)
  await assert.rejects(store.readVersion('p1', 'missing-id'), err => err.status === 404)

  // 写满 21 个，目录里只保留最新 20 个
  for (let index = 0; index < 21; index += 1) {
    await store.saveVersion('p2', { id: 'p2', title: `v${index}` }, `第 ${index} 版`)
  }
  const list = await store.listVersions('p2')
  assert.equal(list.length, 20)
  assert.ok(list.some(row => row.label === '第 20 版'))
  assert.ok(!list.some(row => row.label === '第 0 版'))
  const files = await readdir(join(dir, 'versions', 'p2'))
  assert.equal(files.length, 20)
})
