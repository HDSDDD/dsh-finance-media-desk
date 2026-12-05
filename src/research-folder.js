// 研究资料在本地文件夹里的整理：
//   <期目录>\研究资料\网页|段落|文件\  —— 三类资料落盘（保留原始信息 + 可读 Markdown）
//   <期目录>\研究资料\索引.json / 资料清单.md  —— 可浏览的索引
//   <期目录>\研究\研究大纲.md、研究稿-rN.md、研究结论与引用.md  —— 研究工作产物
// 所有写入都被限制在项目目录下的「研究资料」「研究」两个子目录里；不做任何删除（删除=移到 _删除）。
import { createHash, randomUUID } from 'node:crypto'
import { access, mkdir, readFile, readdir, rename, stat, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { basename, dirname, extname, isAbsolute, join, relative } from 'node:path'
import { isUnderRoot } from './schema.js'
import { dshHome } from './store.js'
import { extractDocument, readZipEntries } from './extract.js'

export const MATERIAL_DIR = '研究资料'
export const NOTE_DIR = '研究'
export const TRASH_DIR = '_删除'
// 落盘正文上限：研究资料要保留全文（长报告常见 20—50 万字符），不再用 6 万截断。
export const MAX_FILE_TEXT_CHARS = 2_000_000
const SUB_DIR = { url: '网页', excerpt: '段落', file: '文件' }
const MAX_MATERIALS = 300
const ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/
const TEXT_READABLE = /\.(txt|md|markdown|csv|tsv|json|log|xml|ya?ml|html?|srt|ass)$/i

const fail = (status, message) => Object.assign(new Error(message), { status })

/** 文件名里不能出现的字符；保留中文。 */
export function safeName(value, fallback = '资料') {
  const text = String(value || '')
    .replace(/[\\/:*?"<>|\r\n\t]/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[.\s]+/, '')
    .trim()
  return (text || fallback).slice(0, 60)
}

/**
 * 文件名安全化，但**保留扩展名**（截断只截主文件名）。
 * 之前整名截 60 字符会把 `.md`、`.pdf` 截掉，导致抽取器认不出类型。
 */
export function safeFileName(value, fallback = '文件') {
  const raw = String(value || '').trim()
  const match = /\.[^.\\/]{1,12}$/.exec(raw)
  const ext = match ? match[0].replace(/[\\/:*?"<>|\s]/g, '') : ''
  const base = (ext ? raw.slice(0, -ext.length) : raw) || fallback
  const maxBase = Math.max(8, 60 - ext.length)
  return `${safeName(base, fallback).slice(0, maxBase)}${ext}`
}

/** 简短的本地时间戳：20261128-142233。 */
function stamp(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`
}

export function materialHash(value) {
  return createHash('sha1').update(value).digest('hex')
}

export function assertProjectId(projectId) {
  if (typeof projectId !== 'string' || !ID_PATTERN.test(projectId)) throw fail(400, '项目 id 不合法')
  return projectId
}

/** 项目根目录：优先项目绑定的期目录（必须在允许的根目录下），否则落到 DSH 工作台目录。 */
export function resolveProjectRoot(projectId, folder, roots = []) {
  assertProjectId(projectId)
  const target = typeof folder === 'string' ? folder.trim() : ''
  const allowed = Array.isArray(roots) && roots.length ? roots : [join(homedir(), 'Desktop')]
  if (target && isAbsolute(target) && allowed.some((root) => isUnderRoot(target, root))) {
    return { base: target, bound: true, note: '' }
  }
  return {
    base: join(dshHome(), 'finance-media-desk', 'research', projectId),
    bound: false,
    note: target
      ? '期目录不在允许的根目录下，资料已存到工作台数据目录'
      : '本期还没绑定期目录，资料先存到工作台数据目录',
  }
}

/** 由状态里的 project 计算目录布局。 */
export function projectLayout(project) {
  if (!project || typeof project !== 'object') throw fail(400, '缺少项目')
  const roots = project.__roots || []
  const { base, bound, note } = resolveProjectRoot(project.id, project.folder, roots)
  const materials = join(base, MATERIAL_DIR)
  const notes = join(base, NOTE_DIR)
  return {
    base,
    bound,
    note,
    materials,
    notes,
    index: join(materials, '索引.json'),
    list: join(materials, '资料清单.md'),
    trash: join(materials, TRASH_DIR),
  }
}

/** 校验 target 在 root 之内（相对路径不允许 .. / 绝对路径）。 */
export function inside(root, target) {
  const rel = relative(root, target)
  if (!rel || rel.startsWith('..') || isAbsolute(rel)) throw fail(400, '路径越界')
  return target
}

export async function ensureLayout(project) {
  const layout = projectLayout(project)
  await Promise.all([
    mkdir(layout.materials, { recursive: true }),
    mkdir(layout.notes, { recursive: true }),
  ])
  await Promise.all(Object.values(SUB_DIR).map((dir) => mkdir(join(layout.materials, dir), { recursive: true })))
  return layout
}

function relFromBase(project, absolute) {
  const layout = projectLayout(project)
  return relative(layout.base, absolute).split('\\').join('/')
}

function absFromRelative(project, relativePath) {
  const layout = projectLayout(project)
  const text = String(relativePath || '').trim()
  if (!text || isAbsolute(text) || /^[a-zA-Z]:/.test(text)) return ''
  const abs = join(layout.base, ...text.split(/[\\/]+/).filter(Boolean))
  try {
    inside(layout.base, abs)
  } catch {
    return ''
  }
  return abs
}

async function exists(path) {
  try {
    await access(path)
    return true
  } catch {
    return false
  }
}

/** 同名文件自动加 -2、-3，绝不覆盖已有文件。 */
async function uniquePath(dir, baseName, ext) {
  let candidate = join(dir, `${baseName}${ext}`)
  let index = 2
  while (await exists(candidate)) {
    candidate = join(dir, `${baseName}-${index}${ext}`)
    index += 1
  }
  return candidate
}

function frontMatter(fields, body) {
  const lines = ['---']
  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined || value === null || value === '') continue
    lines.push(`${key}：${String(value).replace(/\r?\n/g, ' ')}`)
  }
  lines.push('---', '', String(body || '').trim(), '')
  return lines.join('\n')
}

function nextCode(materials) {
  let max = 0
  for (const row of Array.isArray(materials) ? materials : []) {
    const match = /^M(\d+)$/.exec(String(row && row.code ? row.code : ''))
    if (match) max = Math.max(max, Number(match[1]))
  }
  return `M${String(max + 1).padStart(2, '0')}`
}

export function newMaterialId() {
  return `mat-${randomUUID().replace(/-/g, '').slice(0, 10)}`
}

/** 资料记录的统一形状（与 schema.js 的 normalizeResearchMaterials 保持一致）。 */
function materialRecord(input) {
  const now = new Date().toISOString()
  return {
    id: input.id || newMaterialId(),
    code: input.code || '',
    kind: input.kind,
    title: String(input.title || '').slice(0, 300),
    url: String(input.url || '').slice(0, 2000),
    excerpt: typeof input.excerpt === 'string' ? input.excerpt.slice(0, 20000) : '',
    note: String(input.note || '').slice(0, 1200),
    file: String(input.file || '').slice(0, 600),
    bytes: Number(input.bytes) || 0,
    chars: Number(input.chars) || 0,
    hash: String(input.hash || '').slice(0, 64),
    addedAt: input.addedAt || now,
    fetchedAt: input.fetchedAt || now,
    status: input.status || 'ok',
    extract: String(input.extract || '').slice(0, 40),
    parseNote: String(input.parseNote || '').slice(0, 400),
    sectionIds: Array.isArray(input.sectionIds) ? input.sectionIds.slice(0, 12) : [],
    from: input.from || 'manual',
    summary: '',
    keyPoints: [],
    reliability: '',
    query: String(input.query || '').slice(0, 200),
    digest: normalizeDigestMeta(input.digest),
  }
}

/** 资料摘要元数据（详细摘要卡片在 <文件>.摘要.json，state 里只放小元数据）。 */
export function normalizeDigestMeta(value) {
  const src = value && typeof value === 'object' ? value : {}
  return {
    at: String(src.at || ''),
    model: String(src.model || ''),
    promptVersion: String(src.promptVersion || ''),
    segments: Number(src.segments) || 0,
    chars: Number(src.chars) || 0,
    sidecar: String(src.sidecar || '').slice(0, 600),
    status: ['ok', 'partial', 'failed'].includes(src.status) ? src.status : src.status ? 'partial' : '',
  }
}

/** 写入一篇网页资料（正文已知，不再抓取）。 */
export async function saveWebMaterial(project, input) {
  const layout = await ensureLayout(project)
  const title = input.title || input.url || '网页资料'
  const dir = join(layout.materials, SUB_DIR.url)
  const file = await uniquePath(dir, `${stamp()}-${safeName(title, '网页')}-${randomUUID().slice(0, 6)}`, '.md')
  const body = frontMatter(
    {
      标题: title,
      链接: input.url,
      抓取时间: input.fetchedAt || new Date().toISOString(),
      抓取方式: input.via || '',
      字数: input.chars,
      备注: input.note,
    },
    `# ${title}\n\n> 来源：${input.url || '（无链接）'}\n\n${String(input.text || '').trim()}`,
  )
  await writeFile(file, body, 'utf8')
  return materialRecord({
    ...input,
    kind: 'url',
    title,
    file: relFromBase(project, file),
    bytes: Buffer.byteLength(body, 'utf8'),
    chars: input.chars || String(input.text || '').length,
    hash: input.hash || materialHash(`${input.url}\n${input.text || ''}`),
    status: input.ok === false ? 'failed' : 'ok',
    extract: 'web',
  })
}

/** 写入一段创作者摘抄。 */
export async function saveExcerptMaterial(project, input) {
  const layout = await ensureLayout(project)
  const text = String(input.text || '').trim()
  if (!text) throw fail(400, '摘抄内容为空')
  const title = input.title || text.split(/\r?\n/)[0].slice(0, 60) || '摘抄段落'
  const dir = join(layout.materials, SUB_DIR.excerpt)
  const file = await uniquePath(dir, `${stamp()}-${safeName(title, '摘抄')}-${randomUUID().slice(0, 6)}`, '.md')
  const body = frontMatter(
    {
      标题: title,
      来源链接: input.url,
      记录时间: new Date().toISOString(),
      字数: text.length,
      备注: input.note,
    },
    `# ${title}\n\n${input.url ? `> 来源：${input.url}\n\n` : ''}${text}`,
  )
  await writeFile(file, body, 'utf8')
  return materialRecord({
    ...input,
    kind: 'excerpt',
    title,
    excerpt: text,
    file: relFromBase(project, file),
    bytes: Buffer.byteLength(body, 'utf8'),
    chars: text.length,
    hash: materialHash(text),
    status: 'ok',
    extract: 'text',
  })
}

/**
 * 写入一个上传的文件：原文件存进「研究资料/文件」并尽量抽取正文。
 * @param {object} project
 * @param {{fileName?: string, data?: Buffer, note?: string, title?: string, sectionIds?: string[], from?: string}} input
 */
export async function saveFileMaterial(project, input) {
  const layout = await ensureLayout(project)
  const fileName = safeFileName(input.fileName || '上传文件', '文件')
  const ext = extname(fileName)
  const dir = join(layout.materials, SUB_DIR.file)
  const file = await uniquePath(dir, ext ? fileName.slice(0, -ext.length) : fileName, ext)
  const data = Buffer.isBuffer(input.data) ? input.data : Buffer.from(input.data || [])
  if (!data.length) throw fail(400, '文件内容为空')
  await writeFile(file, data)

  const extracted = await extractDocument(file, { word: true, maxChars: MAX_FILE_TEXT_CHARS }).catch((err) => ({
    ok: false,
    text: '',
    chars: 0,
    format: 'none',
    note: `抽取失败：${err.message || err}`,
    truncated: false,
  }))
  let note = extracted.note || ''
  if (extracted.ok && extracted.text) {
    await writeFile(`${file}.提取.txt`, extracted.text, 'utf8')
    if (extracted.truncated) note = `${note}（已截断）`
  }
  return materialRecord({
    ...input,
    kind: 'file',
    title: input.title || String(input.fileName || fileName).slice(0, 300),
    file: relFromBase(project, file),
    bytes: data.length,
    chars: extracted.chars || 0,
    hash: materialHash(data),
    status: extracted.ok ? 'ok' : extracted.format === 'none' ? 'unparsed' : 'partial',
    extract: extracted.format || 'none',
    parseNote: note.slice(0, 400),
  })
}

/** 按文件头猜扩展名（修复被截断掉扩展名的旧资料）。 */
function sniffExtension(buffer) {
  const data = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer || [])
  if (!data.length) return ''
  if (data.subarray(0, 4).toString('latin1') === '%PDF') return '.pdf'
  if (data[0] === 0x50 && data[1] === 0x4b) {
    try {
      const entries = readZipEntries(data)
      if (entries.has('word/document.xml')) return '.docx'
      if (entries.has('xl/workbook.xml')) return '.xlsx'
      if (Array.from(entries.keys()).some((name) => /^ppt\/slides\/slide\d+\.xml$/.test(name))) return '.pptx'
    } catch {
      /* 落回文本判断 */
    }
    return '.zip'
  }
  if (/^\{\\rtf/.test(data.subarray(0, 10).toString('latin1'))) return '.rtf'
  const sample = data.subarray(0, 16384).toString('utf8')
  if (!sample.trim() || sample.includes('\uFFFD')) return ''
  const control = (sample.match(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g) || []).length
  if (control / sample.length > 0.01) return ''
  const looksMarkdown = /^\s{0,3}#{1,6}\s/m.test(sample) || /\*\*[^*\n]+\*\*/.test(sample) || /^\s*[-*]\s+/m.test(sample)
  return looksMarkdown ? '.md' : '.txt'
}

/**
 * 修复没有扩展名的资料文件：按文件头判断类型 → 改名补扩展名 → 重新抽取正文。
 * 返回需要写回客户端状态的材料补丁；不需要修复时返回 null。
 */
export async function repairMaterialFile(project, material) {
  const row = material || {}
  if (!row.id || !row.file) return null
  const abs = absFromRelative(project, row.file)
  if (!abs || extname(abs)) return null
  let info
  try {
    info = await stat(abs)
  } catch {
    return null
  }
  if (!info.isFile() || !info.size) return null
  let buffer
  try {
    buffer = await readFile(abs)
  } catch {
    return null
  }
  const ext = sniffExtension(buffer)
  if (!ext) return null
  const target = await uniquePath(dirname(abs), basename(abs), ext)
  await rename(abs, target)
  const extracted = await extractDocument(target, { word: true, maxChars: MAX_FILE_TEXT_CHARS }).catch((err) => ({
    ok: false,
    text: '',
    chars: 0,
    format: 'none',
    note: `抽取失败：${err.message || err}`,
    truncated: false,
  }))
  if (extracted.ok && extracted.text) await writeFile(`${target}.提取.txt`, extracted.text, 'utf8')
  return {
    id: row.id,
    patch: {
      file: relFromBase(project, target),
      status: extracted.ok ? 'ok' : extracted.format === 'none' ? 'unparsed' : 'partial',
      extract: extracted.format || 'none',
      parseNote: String(extracted.note || '').slice(0, 400),
      chars: extracted.chars || 0,
      bytes: buffer.length,
    },
  }
}

/** 批量修复无扩展名的资料（最多 20 份，按需调用）。 */
export async function repairMaterialFiles(project, materials, limit = 20) {
  const repairs = []
  const rows = Array.isArray(materials) ? materials : []
  for (const row of rows) {
    if (repairs.length >= limit) break
    if (!row || !row.file || extname(String(row.file))) continue
    try {
      const repair = await repairMaterialFile(project, row)
      if (repair) repairs.push(repair)
    } catch {
      /* 单份失败不影响其它资料 */
    }
  }
  return repairs
}

/** 网页链接资料：抓正文后落盘（抓取失败也留一条记录，方便重试）。 */
export async function addUrlMaterial(project, ctx, url, options = {}) {
  const { fetchSource } = await import('./ai.js')
  const result = await fetchSource(ctx, url)
  if (!result.ok) {
    throw Object.assign(fail(422, `抓取失败：${result.error || '没有正文'}`), { url })
  }
  return saveWebMaterial(project, {
    ...options,
    url,
    title: result.title || url,
    text: result.text,
    chars: result.chars,
    via: result.via,
    fetchedAt: new Date().toISOString(),
    hash: materialHash(`${url}\n${result.text || ''}`),
    status: 'ok',
  })
}

/** 给新增资料分配编号并去重（同 url / 同 hash 视为已有）。 */
export function prepareMaterial(project, material) {
  const existing = (project && project.stages && project.stages.research ? project.stages.research.materials : []) || []
  const duplicate = existing.find((row) => {
    if (!row) return false
    if (material.url && row.url && String(row.url).trim() === String(material.url).trim()) return true
    return Boolean(material.hash && row.hash && material.hash === row.hash)
  })
  if (duplicate) return { material: duplicate, duplicate: true }
  return {
    material: { ...material, code: material.code || nextCode(existing) },
    duplicate: false,
  }
}

/* ---------------- 索引与清单 ---------------- */

export function renderMaterialIndex(project, materials) {
  const layout = projectLayout(project)
  return {
    生成时间: new Date().toISOString(),
    项目: project.title || '',
    期号: project.episodeNo || 0,
    目录: layout.materials,
    说明: '由财经自媒体工作台自动整理；文件可直接阅读，索引用于找回与引用编号。',
    资料: (materials || []).map((row) => ({
      编号: row.code,
      类型: row.kind,
      标题: row.title,
      链接: row.url,
      文件: row.file,
      字数: row.chars,
      状态: row.status,
      抽取方式: row.extract,
      来源性质: row.reliability,
      摘要: row.summary,
      要点: row.keyPoints,
      归类小节: row.sectionIds,
      备注: row.note || row.parseNote,
      加入时间: row.addedAt,
      来源: row.from,
    })),
  }
}

export function renderMaterialList(project, materials, sections) {
  const list = Array.isArray(materials) ? materials.slice() : []
  const titleOf = new Map((Array.isArray(sections) ? sections : []).map((row) => [row.id, row.title]))
  const rows = list
    .sort((a, b) => String(a.code).localeCompare(String(b.code)))
    .map((row) => {
      const section = (row.sectionIds || []).map((id) => titleOf.get(id)).filter(Boolean).join('、')
      return `| ${row.code || ''} | ${row.kind === 'url' ? '网页' : row.kind === 'file' ? '文件' : '摘抄'} | ${String(row.title || '').replace(/\|/g, '／')} | ${row.chars || 0} | ${row.status || ''} | ${section} | ${row.file ? `[打开](${row.file})` : ''} |`
    })
  return [
    `# ${project.title || '研究资料'} · 资料清单`,
    '',
    `> 生成时间：${new Date().toLocaleString('zh-CN')}　共 ${list.length} 份`,
    '',
    '| 编号 | 类型 | 标题 | 字数 | 状态 | 归类小节 | 文件 |',
    '| --- | --- | --- | --- | --- | --- | --- |',
    ...rows,
    '',
  ].join('\n')
}

export async function writeMaterialIndex(project, materials) {
  const layout = await ensureLayout(project)
  const sections = (project.stages && project.stages.research && project.stages.research.outline
    ? project.stages.research.outline.sections
    : []) || []
  const payload = renderMaterialIndex(project, materials)
  await writeFile(layout.index, `${JSON.stringify(payload, null, 2)}\n`, 'utf8')
  await writeFile(layout.list, renderMaterialList(project, materials, sections), 'utf8')
  return { index: relFromBase(project, layout.index), list: relFromBase(project, layout.list) }
}

/* ---------------- 研究大纲 / 研究稿 ---------------- */

const KIND_LABEL = {
  background: '背景',
  question: '问题',
  data: '数据',
  policy: '政策',
  company: '公司',
  industry: '产业',
  view: '观点',
  risk: '风险/反方',
}
const STATUS_LABEL = { open: '待研究', doing: '进行中', done: '已完成', cut: '已删' }

function renderGoal(goal) {
  const row = goal || {}
  const lines = []
  if (row.title) lines.push(`- 研究标题：${row.title}`)
  if (row.question) lines.push(`- 核心问题：${row.question}`)
  if (row.scope) lines.push(`- 范围与边界：${row.scope}`)
  if (row.success) lines.push(`- 完成标准：${row.success}`)
  return lines.length ? lines.join('\n') : '（未填写）'
}

function renderSections(sections) {
  const rows = Array.isArray(sections) ? sections : []
  if (!rows.length) return '（还没有小节）'
  const lines = []
  rows.forEach((section, index) => {
    const meta = [KIND_LABEL[section.kind] || section.kind, STATUS_LABEL[section.status] || section.status]
    if (section.priority === 'high') meta.push('优先')
    lines.push(`### ${index + 1}. ${section.title || '（未命名）'}`)
    lines.push(`> ${meta.filter(Boolean).join(' · ')}`)
    if (section.note) lines.push(`\n${section.note}`)
    if (Array.isArray(section.queries) && section.queries.length) {
      lines.push('', '检索词：' + section.queries.map((q) => `\`${q}\``).join('、'))
    }
    lines.push('')
  })
  return lines.join('\n')
}

export function renderOutlineMarkdown(project, outline) {
  const research = (project.stages && project.stages.research) || {}
  const rows = outline || research.outline || {}
  const lines = [
    `# ${research.goal && research.goal.title ? research.goal.title : project.title || '研究大纲'}`,
    '',
    `> 生成时间：${new Date().toLocaleString('zh-CN')}${rows.model ? `　模型：${rows.model}` : ''}${rows.promptVersion ? `　提示词：${rows.promptVersion}` : ''}`,
    '',
    '## 研究目标',
    '',
    renderGoal(research.goal),
    '',
  ]
  if (Array.isArray(rows.angles) && rows.angles.length) {
    lines.push('## 研究视角', '', rows.angles.map((angle) => `- ${angle}`).join('\n'), '')
  }
  lines.push('## 研究大纲', '', renderSections(rows.sections), '')
  if (Array.isArray(rows.gaps) && rows.gaps.length) {
    lines.push('## 资料缺口', '', rows.gaps.map((gap) => `- ${gap}`).join('\n'), '')
  }
  if (rows.reply) lines.push('## 研究员的话', '', rows.reply, '')
  return lines.join('\n')
}

export async function writeOutlineFile(project, outline) {
  const layout = await ensureLayout(project)
  const file = join(layout.notes, '研究大纲.md')
  await writeFile(file, renderOutlineMarkdown(project, outline), 'utf8')
  return relFromBase(project, file)
}

export function renderDraftFile(project, draft) {
  const head = frontMatter(
    {
      标题: draft.title || project.title || '',
      生成时间: draft.at || new Date().toISOString(),
      模型: draft.model,
      提示词版本: draft.promptVersion,
      主结论: draft.thesis,
    },
    '',
  )
  return `${head}\n${String(draft.markdown || '').trim()}\n`
}

export async function writeDraftFile(project, draft, roundNo) {
  const layout = await ensureLayout(project)
  const no = String(roundNo || 1).padStart(2, '0')
  const file = await uniquePath(layout.notes, `研究稿-r${no}`, '.md')
  await writeFile(file, renderDraftFile(project, draft), 'utf8')
  return relFromBase(project, file)
}

export function renderConclusionMarkdown(project, draft) {
  const lines = [
    `# ${draft.title || project.title || '研究结论'}`,
    '',
    `> 主结论：${draft.thesis || '（未提炼）'}`,
    '',
    '## 结论清单',
    '',
  ]
  const conclusions = Array.isArray(draft.conclusions) ? draft.conclusions : []
  if (!conclusions.length) lines.push('（暂无）')
  conclusions.forEach((row, index) => {
    const evidence = (row.evidence || []).join('、')
    lines.push(`${index + 1}. ${row.text}${evidence ? `（证据：${evidence}）` : ''}${row.confidence ? `　置信度：${row.confidence}` : ''}`)
    if (row.caveat) lines.push(`   - 边界：${row.caveat}`)
  })
  lines.push('', '## 引用清单', '')
  const citations = Array.isArray(draft.citations) ? draft.citations : []
  if (!citations.length) lines.push('（暂无）')
  citations.forEach((row) => {
    lines.push(`- **${row.code}** ${row.title}${row.url ? `　${row.url}` : ''}`)
    if (row.quote) lines.push(`  > ${String(row.quote).replace(/\r?\n/g, ' ')}`)
  })
  const questions = Array.isArray(draft.openQuestions) ? draft.openQuestions : []
  if (questions.length) {
    lines.push('', '## 未解问题', '', questions.map((q) => `- ${q}`).join('\n'))
  }
  lines.push('')
  return lines.join('\n')
}

export async function writeConclusionFile(project, draft) {  const layout = await ensureLayout(project)
  const file = join(layout.notes, '研究结论与引用.md')
  await writeFile(file, renderConclusionMarkdown(project, draft), 'utf8')
  return relFromBase(project, file)
}

/* ---------------- 读取资料正文 ---------------- */

/**
 * 读取一条资料的正文：文本文件读原文件，其它格式读抽取正文（旧的 6 万字截断会自动重抽），
 * 最后退回摘抄字段。
 * @returns {Promise<{text: string, chars: number, source: string, note: string}>}
 */
export async function readMaterialText(project, material) {
  const full = await readFullMaterialText(project, material)
  return { text: full.text, chars: full.chars, source: full.source, note: full.note }
}

/** 批量读取资料正文，按总字数预算截断。 */
export async function loadMaterialTexts(project, materials, options = {}) {
  const perLimit = Number(options.perLimit) || 6000
  let budget = Number(options.budget) || 48000
  const rows = []
  for (const material of Array.isArray(materials) ? materials : []) {
    if (budget <= 0) break
    const read = await readMaterialText(project, material)
    const text = read.text.trim()
    let clipped = text.slice(0, Math.min(perLimit, budget))
    const truncated = text.length > clipped.length
    budget -= clipped.length
    rows.push({ material, text: clipped, truncated, chars: read.chars, readNote: read.note })
  }
  return rows
}

/** 资料原文件 / 抽取正文 / 摘要卡片的绝对路径。 */
export function materialAbsolutePath(project, material) {
  const row = material || {}
  return row.file ? absFromRelative(project, row.file) : ''
}

export function materialTextPath(project, material) {
  const abs = materialAbsolutePath(project, material)
  return abs ? `${abs}.提取.txt` : ''
}

export function materialDigestPath(project, material) {
  const abs = materialAbsolutePath(project, material)
  return abs ? `${abs}.摘要.json` : ''
}

/**
 * 读取资料全文（长资料摘要 / 精读用）：文本原文件直接读，其它格式读抽取正文，最后退回摘抄。
 * 不再受 6 万字限制。
 */
export async function readFullMaterialText(project, material) {
  const row = material || {}
  const abs = materialAbsolutePath(project, row)
  let text = ''
  let source = ''
  let note = ''
  if (abs) {
    if (TEXT_READABLE.test(abs)) {
      try {
        text = await readFile(abs, 'utf8')
        source = abs
      } catch {
        note = '本地文件不存在'
      }
    }
    if (!text) {
      try {
        text = await readFile(`${abs}.提取.txt`, 'utf8')
        source = `${abs}.提取.txt`
      } catch {
        /* 没有抽取正文就退回摘抄 */
      }
      // 旧版本把抽取正文截断在 6 万字符；命中这个窗口时重新抽一次全文并覆盖 sidecar
      if (text && text.length >= 59000 && text.length <= 60500) {
        try {
          const retried = await extractDocument(abs, { word: true, maxChars: MAX_FILE_TEXT_CHARS })
          if (retried.ok && retried.text && retried.text.length > text.length) {
            text = retried.text
            source = `${abs}.提取.txt`
            await writeFile(`${abs}.提取.txt`, text, 'utf8')
          }
        } catch {
          /* 重新抽取失败就继续用旧的 */
        }
      }
    }
  }
  if (!text && row.excerpt) {
    text = String(row.excerpt)
    source = 'excerpt'
  }
  text = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
  return { text, chars: text.length, source, note }
}

/** 读取已生成的摘要卡片（<文件>.摘要.json）；没有或损坏时返回 null。 */
export async function readMaterialDigest(project, material) {
  const path = materialDigestPath(project, material)
  if (!path) return null
  try {
    const parsed = JSON.parse(await readFile(path, 'utf8'))
    if (!parsed || typeof parsed !== 'object') return null
    return parsed
  } catch {
    return null
  }
}
/** 取一条资料在本地文件里的正文路径（UI 打开用）。 */
export async function materialFilePath(project, material) {
  const abs = material && material.file ? absFromRelative(project, material.file) : ''
  if (!abs) return ''
  try {
    await stat(abs)
    return abs
  } catch {
    return ''
  }
}

/** 删除 = 移动到「研究资料/_删除」，不真正删除用户内容。 */
export async function moveMaterialToTrash(project, material) {
  const layout = await ensureLayout(project)
  const abs = material && material.file ? absFromRelative(project, material.file) : ''
  if (!abs) return { moved: false, note: '没有本地文件（只有摘抄或旧资料）' }
  const trashDir = await ensureTrash(layout)
  const target = join(trashDir, `${stamp()}-${basename(abs)}`)
  await rename(abs, target)
  return { moved: true, file: relFromBase(project, target) }
}

async function ensureTrash(layout) {
  await mkdir(layout.trash, { recursive: true })
  return layout.trash
}

/** 读取磁盘上的索引（用于状态丢失时恢复）。 */
export async function readMaterialIndex(project) {
  const layout = projectLayout(project)
  try {
    const raw = await readFile(layout.index, 'utf8')
    const parsed = JSON.parse(raw)
    return { index: parsed, note: '' }
  } catch (err) {
    return { index: null, note: err.code === 'ENOENT' ? '还没有生成本地索引' : `索引读取失败：${err.message}` }
  }
}

/** 扫描本地研究目录（给界面显示文件数与最近文件）。 */
export async function scanResearchFolder(project) {
  const layout = projectLayout(project)
  const counts = {}
  for (const [kind, dir] of Object.entries(SUB_DIR)) {
    try {
      counts[kind] = (await readdir(join(layout.materials, dir))).length
    } catch {
      counts[kind] = 0
    }
  }
  let notes = []
  try {
    notes = (await readdir(layout.notes)).filter((name) => name.endsWith('.md'))
  } catch {
    notes = []
  }
  return {
    base: layout.base,
    bound: layout.bound,
    note: layout.note,
    materials: layout.materials,
    notes: layout.notes,
    counts,
    notesFiles: notes.slice(-20),
  }
}

/* ---------------- 研究稿文件 → 工作台结构（页面刷新导致回复丢失时恢复） ---------------- */

function parseDraftFrontMatter(raw) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(raw)
  if (!match) return { meta: {}, body: raw.trim() }
  const meta = {}
  for (const line of match[1].split(/\r?\n/)) {
    const hit = /^([^：:]{1,20})[：:]\s*(.*)$/.exec(line.trim())
    if (hit) meta[hit[1].trim()] = hit[2].trim()
  }
  return { meta, body: raw.slice(match[0].length).trim() }
}

/** 取 markdown 里某个二级标题下的内容（到下一个二级标题为止）。 */
function sectionText(markdown, heading) {
  const pattern = new RegExp(`^##\\s*${heading}\\s*$`, 'm')
  const hit = pattern.exec(markdown)
  if (!hit) return ''
  const rest = markdown.slice(hit.index + hit[0].length)
  const end = rest.search(/^## /m)
  return (end >= 0 ? rest.slice(0, end) : rest).trim()
}

function sectionBullets(markdown, heading) {
  return sectionText(markdown, heading)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => /^[-*]\s+/.test(line))
    .map((line) => line.replace(/^[-*]\s+/, '').trim())
    .filter(Boolean)
}

function parseConclusionLine(line) {
  let value = line
  let caveat = ''
  const caveatHit = /（边界：([\s\S]*?)）\s*$/.exec(value)
  if (caveatHit) {
    caveat = caveatHit[1].trim()
    value = value.slice(0, caveatHit.index).trim()
  }
  let confidence = 'medium'
  const confHit = /｜置信度：([A-Za-z]+)\s*$/.exec(value)
  if (confHit) {
    confidence = confHit[1]
    value = value.slice(0, confHit.index).trim()
  }
  let evidence = []
  const evHit = /\[(M\d{1,3}(?:、M\d{1,3})*)\]\s*$/.exec(value)
  if (evHit) {
    evidence = evHit[1].split('、').map((code) => code.trim()).filter(Boolean)
    value = value.slice(0, evHit.index).trim()
  }
  return { text: value.slice(0, 800), evidence, confidence, caveat: caveat.slice(0, 400) }
}

function parseCitationLine(line) {
  const hit = /^\*\*(M\d+)\*\*\s*(.*)$/.exec(line)
  if (!hit) return null
  let rest = hit[2].trim()
  let url = ''
  const urlHit = /\s+(https?:\/\/\S+)\s*$/.exec(rest)
  if (urlHit) {
    url = urlHit[1]
    rest = rest.slice(0, urlHit.index).trim()
  }
  return { code: hit[1], title: rest.slice(0, 300), url: url.slice(0, 2000), quote: '' }
}

/**
 * 读取最近一次写在期目录里的研究稿，还原成工作台 draft 结构。
 * 用途：深入版生成要几分钟，期间如果页面刷新/宿主热重载，HTTP 回复会丢，
 * 但本地 `研究稿-rNN.md` 已经写好；重新打开研究阶段时据此恢复，避免白等一场。
 */
export async function readLatestDraftFromFile(project) {
  const layout = await ensureLayout(project)
  let names = []
  try {
    names = await readdir(layout.notes)
  } catch {
    return null
  }
  const rounds = names.filter((name) => /^研究稿-r\d+\.md$/.test(name)).sort((a, b) => a.localeCompare(b, 'en'))
  if (!rounds.length) return null
  const name = rounds[rounds.length - 1]
  const full = join(layout.notes, name)
  const [raw, info] = await Promise.all([readFile(full, 'utf8'), stat(full)])
  const { meta, body } = parseDraftFrontMatter(raw)
  const markdown = body
  const conclusions = sectionBullets(markdown, '结论清单').map(parseConclusionLine).filter((row) => row.text)
  const citations = sectionBullets(markdown, '引用清单').map(parseCitationLine).filter(Boolean)
  const openQuestions = sectionBullets(markdown, '未解问题').slice(0, 12)
  const thesisLine = sectionText(markdown, '主结论').split(/\r?\n/).find((line) => line.trim()) || ''
  const roundHit = /r(\d+)\.md$/.exec(name)
  const draft = {
    title: (meta['标题'] || project.title || '研究稿').slice(0, 200),
    thesis: (meta['主结论'] || thesisLine).slice(0, 800),
    markdown,
    conclusions: conclusions.slice(0, 12),
    citations,
    openQuestions,
    coverage: [],
    change: '从本地研究稿文件恢复',
    reply: `上一次生成的研究稿没有存进工作台（页面刷新或宿主重载导致回复丢失），已从 ${name} 恢复。`,
    at: meta['生成时间'] || info.mtime.toISOString(),
    model: meta['模型'] || '',
    promptVersion: meta['提示词版本'] || '',
    mode: 'recovered',
    feedback: '',
    baseRoundNo: 0,
    file: relFromBase(project, full),
  }
  return { draft, file: draft.file, roundNo: roundHit ? Number(roundHit[1]) : 1 }
}

export { MAX_MATERIALS }
