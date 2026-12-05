// 一次性静态检查：i18n key 覆盖、旧字段残留、构建产物 module id。
import { readFile, readdir } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

// 以脚本自身位置定位插件根目录（scripts/ 的上一级），不依赖任何本机绝对路径。
const root = dirname(dirname(fileURLToPath(import.meta.url)))
const clientDir = join(root, 'client')
const files = (await readdir(clientDir)).filter((name) => name.endsWith('.js')).sort()
const sources = new Map()
for (const name of files) sources.set(name, await readFile(join(clientDir, name), 'utf8'))

const dictText = sources.get('00-i18n.js')
const zhPart = dictText.slice(dictText.indexOf('zh: {'), dictText.indexOf('en: {'))
const enPart = dictText.slice(dictText.indexOf('en: {'))
const collect = (part) => {
  const keys = new Set()
  for (const match of part.matchAll(/^\s*'([^']+)':/gm)) keys.add(match[1])
  return keys
}
const zh = collect(zhPart)
const en = collect(enPart)

const used = new Map()
for (const [name, source] of sources) {
  // 静态 T('key')
  for (const match of source.matchAll(/\bT\('([^']+)'\)/g)) {
    if (!used.has(match[1])) used.set(match[1], new Set())
    used.get(match[1]).add(name)
  }
}
const missing = []
for (const [key, where] of used) {
  if (!zh.has(key) || !en.has(key)) missing.push({ key, where: [...where].join(',') })
}
const onlyZh = [...zh].filter((key) => !en.has(key))
const onlyEn = [...en].filter((key) => !zh.has(key))

// 旧阶段/旧字段残留检查（旧数据迁移代码允许出现 stages.data 等，只查界面层的旧 key）。
const stale = []
for (const [name, source] of sources) {
  for (const pattern of [/'stage\.data'/, /'stage\.evidence'/, /'stage\.report'/, /T\('stage\.research'\)/, /FM_STAGE_IDS\.includes\('research'\)/]) {
    if (pattern.test(source)) stale.push(name + ' :: ' + pattern)
  }
}

// 动态前缀 key 检查（这些前缀必须每一种取值都有字典）
const dynamic = [
  ['stage.', [...['topic', 'outline', 'script', 'board', 'assets', 'clips', 'voice', 'publish']]],
  ['phase.', ['pre', 'outline', 'create', 'produce', 'release']],
  ['outline.status.', ['open', 'doing', 'done', 'cut']],
  ['outline.refKind.', ['url', 'excerpt', 'note']],
  ['sectionKind.', ['question', 'background', 'data', 'policy', 'company', 'industry', 'view', 'risk']],
  ['sectionStatus.', ['open', 'doing', 'done', 'cut']],
  ['priority.', ['high', 'normal', 'low']],
  ['materialKind.', ['url', 'excerpt', 'file']],
  ['materialTab.', ['url', 'excerpt', 'file']],
  ['materialStatus.', ['ok', 'partial', 'unparsed', 'failed']],
  ['confidence.', ['high', 'medium', 'low']],
  ['findingStatus.', ['todo', 'verified', 'doubt']],
  ['depth.', ['brief', 'normal', 'deep']],
  ['research.coverage.', ['answered', 'partial', 'missing']],
  ['script.kind.', ['hook', 'context', 'question', 'data', 'turn', 'counter', 'conclusion', 'close']],
  ['script.status.', ['open', 'doing', 'done', 'cut']],
  ['script.refKind.', ['finding', 'material', 'draft']],
  ['board.kind.', ['data', 'broll', 'icon', 'document', 'diagram', 'portrait', 'transition']],
  ['board.route.', ['chart', 'card', 'aiImage', 'aiVideo', 'stock', 'archive', 'screenshot']],
  ['board.nature.', ['official', 'media', 'report', 'data', 'social', 'analysis', 'gap', 'none']],
  ['board.chart.', ['stat', 'bar', 'line', 'composition', 'waterfall', 'calendar', 'table']],
  ['board.size.', ['wide', 'medium', 'close', 'detail']],
  ['board.cam.', ['static', 'push', 'pull', 'pan', 'tilt', 'follow', 'zoom']],
  ['board.granularity.', ['coarse', 'normal', 'fine']],
  ['board.timing.', ['estimate', 'voice', 'manual', 'mixed']],
  ['board.tab.', ['content', 'numbers', 'evidence']],
  ['board.help.kind.', ['data', 'broll', 'icon', 'document', 'diagram', 'portrait', 'transition']],
  ['board.help.route.', ['chart', 'card', 'aiImage', 'aiVideo', 'stock', 'archive', 'screenshot']],
  ['board.help.nature.', ['official', 'media', 'report', 'data', 'social', 'analysis', 'gap']],
  ['board.warn.', [
    'number_offscreen', 'number_unsourced', 'finding_not_on_screen', 'chart_need_data',
    'chart_value_unsourced', 'chart_value_mismatch', 'chart_empty', 'chart_unsourced',
    'chart_meta_missing', 'narration_missing', 'coverage_gap', 'no_visual',
    'unknown_evidence', 'unknown_asset', 'source_missing', 'data_empty', 'missing_nature',
    'shot_short', 'shot_long', 'orphan_shot', 'orphan_shots', 'voice_total_mismatch',
  ]],
  ['voice.mode.', ['single', 'segments']],
  ['view.', ['projects', 'board', 'schedule']],
]
const dynamicMissing = []
for (const [prefix, values] of dynamic) {
  for (const value of values) {
    const key = prefix + value
    if (!zh.has(key)) dynamicMissing.push(key + ' (zh)')
    if (!en.has(key)) dynamicMissing.push(key + ' (en)')
  }
}

const dist = await readFile(join(root, 'dist', 'client.js'), 'utf8')
const moduleId = /id:\s*'([^']+)'/.exec(dist)
const check = {
  clientFiles: files.length,
  zhKeys: zh.size,
  enKeys: en.size,
  usedStaticKeys: used.size,
  missingStatic: missing.slice(0, 40),
  missingCount: missing.length,
  onlyZh,
  onlyEn,
  stale,
  dynamicMissing,
  moduleId: moduleId ? moduleId[1] : null,
  distKB: Math.round(dist.length / 1024),
}
console.log(JSON.stringify(check, null, 2))
