// 独立的文件正文抽取模块：纯 Node 内置模块实现，不依赖第三方包，也不 import 插件内其它文件。
// 支持：纯文本/HTML/docx/xlsx/pptx，以及可选的 Word COM 转换（pdf/doc/rtf）。
// 对外契约：extractDocument 在任何情况下都不 throw，失败返回 { ok:false, text:'' }。
import { spawn, spawnSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { readFile, stat, unlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { extname, join } from 'node:path'
import { inflateRawSync } from 'node:zlib'

export const MAX_TEXT_CHARS = 60000

const WORD_TIMEOUT_MS = 120000

const TEXT_EXTENSIONS = new Set([
  '.txt', '.md', '.markdown', '.csv', '.tsv', '.json', '.log', '.xml', '.yaml', '.yml', '.srt', '.ass',
])
const HTML_EXTENSIONS = new Set(['.html', '.htm'])
const OFFICE_EXTENSIONS = new Map([
  ['.docx', { format: 'docx', label: 'DOCX' }],
  ['.xlsx', { format: 'xlsx', label: 'XLSX' }],
  ['.pptx', { format: 'pptx', label: 'PPTX' }],
])
const WORD_DISABLED_NOTES = new Map([
  ['.pdf', 'PDF 未解析（未开启 Word 转换）'],
  ['.doc', 'DOC 未解析（未开启 Word 转换）'],
  ['.rtf', 'RTF 未解析（未开启 Word 转换）'],
])
const FORMAT_BY_EXTENSION = new Map([
  ['.pdf', 'pdf'],
  ['.doc', 'word'],
  ['.rtf', 'word'],
])

const BLOCK_TAGS = 'p|div|li|ul|ol|dl|dt|dd|h[1-6]|tr|table|thead|tbody|tfoot|blockquote|pre|section|article|header|footer|nav|aside|figure|figcaption|form|fieldset|address|details|summary|main|center|title'

// HTML 常见命名实体；不认识的原样保留，避免误伤正文。
const HTML_ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'",
  nbsp: ' ', ensp: ' ', emsp: ' ', thinsp: ' ',
  copy: '©', reg: '®', trade: '™', hellip: '…', mdash: '—', ndash: '–',
  lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', middot: '·', bull: '•',
  deg: '°', times: '×', divide: '÷', plusmn: '±', euro: '€', pound: '£', yen: '¥', cent: '¢',
  sect: '§', para: '¶', laquo: '«', raquo: '»', frac12: '½', sup2: '²', sup3: '³', micro: 'µ',
  larr: '←', rarr: '→', uarr: '↑', darr: '↓', harr: '↔', check: '✓', cross: '✗',
}

// ---------------------------------------------------------------------------
// 通用小工具
// ---------------------------------------------------------------------------

function toBuffer(input) {
  if (Buffer.isBuffer(input)) return input
  if (input instanceof Uint8Array) return Buffer.from(input.buffer, input.byteOffset, input.byteLength)
  if (input instanceof ArrayBuffer) return Buffer.from(input)
  return null
}

const stripBom = value => (typeof value === 'string' && value.charCodeAt(0) === 0xfeff ? value.slice(1) : value)

const readErrorNote = (err) => {
  const code = err && typeof err.code === 'string' && err.code ? err.code : (err && err.message) || '未知错误'
  return `读取失败：${code}`
}

const formatForExtension = (ext) => {
  if (TEXT_EXTENSIONS.has(ext)) return 'text'
  if (HTML_EXTENSIONS.has(ext)) return 'html'
  const office = OFFICE_EXTENSIONS.get(ext)
  if (office) return office.format
  return FORMAT_BY_EXTENSION.get(ext) || 'none'
}

const makeResult = (ok, format, text, note) => {
  const value = typeof text === 'string' ? text : ''
  return {
    ok,
    format,
    text: value,
    chars: value.length,
    truncated: false,
    note: typeof note === 'string' ? note : '',
  }
}
const success = (format, text, note) => makeResult(true, format, text, note)
const failure = (format, note) => makeResult(false, format, '', note)

const normalizeMaxChars = (value) => {
  const number = Number(value)
  if (!Number.isFinite(number) || number <= 0) return MAX_TEXT_CHARS
  return Math.floor(number)
}

// Word 的 Content.Text 用 \r 分段；统一成 \n 并去掉首尾空白。
const normalizeConvertedText = value => stripBom(typeof value === 'string' ? value : '')
  .replace(/\r\n?/g, '\n')
  .replace(/\u0000/g, '')
  .trim()

// 整段文本是否是不可读的替换字符/CID 乱码（Word 解析扫描版 PDF 的典型结果）。
function isUnreadableText(text) {
  const value = typeof text === 'string' ? text : ''
  if (value.length < 20) return false
  const replacement = (value.match(/\uFFFD/g) || []).length
  if (replacement / value.length > 0.3) return true
  const cid = (value.match(/\(cid:\d+\)/g) || []).length
  return cid > 0 && (cid * 8) / value.length > 0.3
}

// ---------------------------------------------------------------------------
// ZIP 读取（docx/xlsx/pptx 都是 zip 容器）
// ---------------------------------------------------------------------------

/**
 * 读取 zip 的全部条目（支持 store/deflate，够 Office 文件使用；不支持 zip64）。
 * @param {Uint8Array|Buffer} buffer
 * @returns {Map<string, Buffer>}
 */
export function readZipEntries(buffer) {
  const data = toBuffer(buffer)
  if (!data || data.length < 22) throw new Error('不是有效的 ZIP 文件')

  let eocd = -1
  const earliest = Math.max(0, data.length - 22 - 0xffff)
  for (let offset = data.length - 22; offset >= earliest; offset -= 1) {
    if (data.readUInt32LE(offset) === 0x06054b50) {
      eocd = offset
      break
    }
  }
  if (eocd < 0) throw new Error('ZIP 缺少中央目录')

  const total = data.readUInt16LE(eocd + 10)
  let offset = data.readUInt32LE(eocd + 16)
  const entries = new Map()
  for (let index = 0; index < total; index += 1) {
    if (offset + 46 > data.length || data.readUInt32LE(offset) !== 0x02014b50) throw new Error('ZIP 中央目录损坏')
    const flags = data.readUInt16LE(offset + 8)
    const method = data.readUInt16LE(offset + 10)
    const compressedSize = data.readUInt32LE(offset + 20)
    const uncompressedSize = data.readUInt32LE(offset + 24)
    const nameLength = data.readUInt16LE(offset + 28)
    const extraLength = data.readUInt16LE(offset + 30)
    const commentLength = data.readUInt16LE(offset + 32)
    const localOffset = data.readUInt32LE(offset + 42)
    if (compressedSize === 0xffffffff || uncompressedSize === 0xffffffff || localOffset === 0xffffffff) {
      throw new Error('暂不支持 ZIP64')
    }
    const nameStart = offset + 46
    const name = data.toString(flags & 0x0800 ? 'utf8' : 'latin1', nameStart, nameStart + nameLength)
    offset = nameStart + nameLength + extraLength + commentLength

    if (localOffset + 30 > data.length || data.readUInt32LE(localOffset) !== 0x04034b50) {
      throw new Error('ZIP 本地文件头损坏')
    }
    const localNameLength = data.readUInt16LE(localOffset + 26)
    const localExtraLength = data.readUInt16LE(localOffset + 28)
    const dataStart = localOffset + 30 + localNameLength + localExtraLength
    if (dataStart + compressedSize > data.length) throw new Error('ZIP 条目数据越界')
    const raw = data.subarray(dataStart, dataStart + compressedSize)

    let content
    if (method === 0) content = Buffer.from(raw)
    else if (method === 8) content = inflateRawSync(raw)
    else continue
    entries.set(name, content)
  }
  return entries
}

// ---------------------------------------------------------------------------
// XML / 实体
// ---------------------------------------------------------------------------

const decodeXmlEntities = (value) => {
  if (typeof value !== 'string' || value.indexOf('&') < 0) return typeof value === 'string' ? value : ''
  return value.replace(/&(#x?[0-9a-fA-F]+|[A-Za-z][A-Za-z0-9]*);/g, (match, body) => {
    if (body[0] === '#') {
      const hex = body[1] === 'x' || body[1] === 'X'
      const code = Number.parseInt(hex ? body.slice(2) : body.slice(1), hex ? 16 : 10)
      if (Number.isFinite(code) && code > 0 && code <= 0x10ffff) {
        try {
          return String.fromCodePoint(code)
        } catch {
          return match
        }
      }
      return match
    }
    const named = HTML_ENTITIES[body.toLowerCase()]
    return named === undefined ? match : named
  })
}

const XML_SCAN_RE = /<!--[\s\S]*?-->|<!\[CDATA\[([\s\S]*?)\]\]>|<\?[\s\S]*?\?>|<!DOCTYPE[^>]*>|<\/?[A-Za-z_][^>]*?>/g

function parseTag(raw) {
  let inner = raw.slice(1, -1)
  if (!inner) return null
  const closing = inner.startsWith('/')
  if (closing) inner = inner.slice(1)
  inner = inner.trim()
  const selfClosing = inner.endsWith('/')
  if (selfClosing) inner = inner.slice(0, -1).trim()
  const nameMatch = /^([A-Za-z_][\w.:-]*)/.exec(inner)
  if (!nameMatch) return null
  const name = nameMatch[1].toLowerCase()
  const colon = name.indexOf(':')
  return {
    kind: 'tag',
    name,
    local: colon >= 0 ? name.slice(colon + 1) : name,
    closing,
    selfClosing,
  }
}

/** 把 XML 扫成 text/tag 片段；docx/pptx 按片段顺序处理即可。 */
function scanXml(xml) {
  const source = typeof xml === 'string' ? xml : ''
  const parts = []
  let last = 0
  XML_SCAN_RE.lastIndex = 0
  let match = XML_SCAN_RE.exec(source)
  while (match) {
    if (match.index > last) parts.push({ kind: 'text', value: source.slice(last, match.index) })
    const raw = match[0]
    if (match[1] !== undefined) {
      parts.push({ kind: 'text', value: match[1] })
    } else if (!raw.startsWith('<!') && !raw.startsWith('<?')) {
      const tag = parseTag(raw)
      if (tag) parts.push(tag)
    }
    last = XML_SCAN_RE.lastIndex
    match = XML_SCAN_RE.exec(source)
  }
  if (last < source.length) parts.push({ kind: 'text', value: source.slice(last) })
  return parts
}

// ---------------------------------------------------------------------------
// docx
// ---------------------------------------------------------------------------

/**
 * 从 docx 的 word/document.xml 抽正文：段落 \n 分隔，w:tab -> \t，w:br -> \n。
 * @param {Uint8Array|Buffer} buffer
 * @returns {string}
 */
export function extractDocxText(buffer) {
  const entries = readZipEntries(buffer)
  const document = entries.get('word/document.xml')
  if (!document) throw new Error('缺少 word/document.xml')
  const parts = scanXml(document.toString('utf8'))
  const paragraphs = []
  let current = []
  let inText = false
  let inTabs = false

  const flush = () => {
    const rawValue = current.join('').replace(/\u0000/g, '')
    current = []
    if (!rawValue.trim()) return
    const value = rawValue.trim()
    if (value) paragraphs.push(value)
  }

  for (const part of parts) {
    if (part.kind === 'text') {
      if (inText) current.push(decodeXmlEntities(part.value))
      continue
    }
    if (part.local === 't') {
      if (part.closing) inText = false
      else if (!part.selfClosing) inText = true
      continue
    }
    if (part.local === 'p') {
      if (part.closing || part.selfClosing) flush()
      else if (current.length > 0) flush()
      continue
    }
    if (part.local === 'tabs') {
      // <w:tabs><w:tab w:pos="720"/></w:tabs> 是制表位设置，不是正文里的 tab
      inTabs = !(part.closing || part.selfClosing)
      continue
    }
    if (part.local === 'tab') {
      if (!inTabs) current.push('\t')
      continue
    }
    if (part.local === 'br' || part.local === 'cr') {
      current.push('\n')
    }
  }
  flush()
  return paragraphs.join('\n')
}

// ---------------------------------------------------------------------------
// xlsx
// ---------------------------------------------------------------------------

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** 从一段标签属性字符串里取属性值并解码实体。 */
function getAttribute(attrs, name) {
  if (!attrs) return undefined
  const re = new RegExp(`(?:^|\\s)${escapeRegExp(name)}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`)
  const match = re.exec(attrs)
  if (!match) return undefined
  return decodeXmlEntities(match[1] !== undefined ? match[1] : match[2])
}

function tagText(xml, tag) {
  const re = new RegExp(`<${escapeRegExp(tag)}\\b[^>]*>([\\s\\S]*?)<\\/${escapeRegExp(tag)}>`, 'i')
  const match = re.exec(xml)
  return match ? decodeXmlEntities(match[1]) : ''
}

/** 拼接一段 XML 里所有 <t> 的文本（共享字符串富文本、inlineStr 都用它）。 */
function collectTextRuns(xml) {
  let value = ''
  const re = /<t\b[^>]*>([\s\S]*?)<\/t>/g
  let match = re.exec(xml)
  while (match) {
    value += decodeXmlEntities(match[1])
    match = re.exec(xml)
  }
  return value
}

function parseSharedStrings(entries) {
  const file = entries.get('xl/sharedStrings.xml')
  if (!file) return []
  const xml = file.toString('utf8')
  const values = []
  const re = /<si\b[^>]*?(?:\/>|>([\s\S]*?)<\/si>)/g
  let match = re.exec(xml)
  while (match) {
    values.push(collectTextRuns(match[1] || ''))
    match = re.exec(xml)
  }
  return values
}

/** 把 rels 里的相对 Target 解析成 zip 内路径（统一用 /）。 */
function resolveZipTarget(baseDir, target) {
  let value = String(target || '').replace(/\\/g, '/')
  if (value.startsWith('/')) value = value.slice(1)
  else value = `${baseDir}/${value}`
  const parts = []
  for (const part of value.split('/')) {
    if (!part || part === '.') continue
    if (part === '..') parts.pop()
    else parts.push(part)
  }
  return parts.join('/')
}

function parseWorkbookRels(file) {
  const map = new Map()
  if (!file) return map
  const xml = file.toString('utf8')
  const re = /<Relationship\b([^>]*?)\/?>/g
  let match = re.exec(xml)
  while (match) {
    const attrs = match[1] || ''
    const id = getAttribute(attrs, 'Id')
    const target = getAttribute(attrs, 'Target')
    if (id && target) map.set(id, resolveZipTarget('xl', target))
    match = re.exec(xml)
  }
  return map
}

function sheetFileNumber(key) {
  const match = /(\d+)\.xml$/.exec(key)
  return match ? Number.parseInt(match[1], 10) : 0
}

function parseWorkbookSheets(entries) {
  const workbook = entries.get('xl/workbook.xml')
  const rels = parseWorkbookRels(entries.get('xl/_rels/workbook.xml.rels'))
  const sheets = []
  if (workbook) {
    const xml = workbook.toString('utf8')
    const re = /<sheet\b([^>]*?)\/?>/g
    let match = re.exec(xml)
    while (match) {
      const attrs = match[1] || ''
      const name = getAttribute(attrs, 'name') || ''
      const rid = getAttribute(attrs, 'r:id') || getAttribute(attrs, 'id') || ''
      let path = rels.get(rid)
      if (!path) {
        const digits = /(\d+)$/.exec(rid)
        const index = digits ? Number.parseInt(digits[1], 10) : sheets.length + 1
        path = `xl/worksheets/sheet${index}.xml`
      }
      sheets.push({ name: name || `Sheet${sheets.length + 1}`, path })
      match = re.exec(xml)
    }
  }
  if (sheets.length === 0) {
    const keys = [...entries.keys()]
      .filter(key => /^xl\/worksheets\/sheet\d+\.xml$/.test(key))
      .sort((left, right) => sheetFileNumber(left) - sheetFileNumber(right))
    for (const key of keys) sheets.push({ name: `Sheet${sheetFileNumber(key)}`, path: key })
  }
  return sheets
}

function columnIndex(letters) {
  let value = 0
  for (const ch of String(letters || '').toUpperCase()) {
    const code = ch.charCodeAt(0)
    if (code < 65 || code > 90) return 0
    value = value * 26 + (code - 64)
  }
  return value
}

function cellText(attrs, body, shared) {
  const type = (getAttribute(attrs, 't') || '').toLowerCase()
  if (type === 's') {
    const index = Number.parseInt(tagText(body, 'v').trim(), 10)
    return Number.isInteger(index) && index >= 0 && index < shared.length ? shared[index] : ''
  }
  if (type === 'inlinestr') {
    const inline = /<is\b[^>]*>([\s\S]*?)<\/is>/.exec(body)
    return inline ? collectTextRuns(inline[1]) : collectTextRuns(body)
  }
  return tagText(body, 'v')
}

function parseWorksheetRows(xml, shared) {
  const rows = []
  let sequence = 0
  const rowRe = /<row\b([^>]*?)(?:\/>|>([\s\S]*?)<\/row>)/g
  let rowMatch = rowRe.exec(xml)
  while (rowMatch) {
    sequence += 1
    const rowNumber = Number.parseInt(getAttribute(rowMatch[1] || '', 'r') || '', 10)
    const body = rowMatch[2] || ''
    const cells = []
    let cellSequence = 0
    const cellRe = /<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g
    let cellMatch = cellRe.exec(body)
    while (cellMatch) {
      cellSequence += 1
      const attrs = cellMatch[1] || ''
      const reference = getAttribute(attrs, 'r') || ''
      const letters = /^([A-Za-z]+)/.exec(reference)
      const index = letters ? columnIndex(letters[1]) || cellSequence : cellSequence
      cells[index - 1] = cellText(attrs, cellMatch[2] || '', shared)
      cellMatch = cellRe.exec(body)
    }
    const values = Array.from({ length: cells.length }, (_, index) => (cells[index] === undefined ? '' : cells[index]))
    while (values.length > 0 && values[values.length - 1] === '') values.pop()
    if (values.length > 0) rows.push({ number: Number.isFinite(rowNumber) ? rowNumber : sequence, cells: values })
    rowMatch = rowRe.exec(xml)
  }
  rows.sort((left, right) => left.number - right.number)
  return rows.map(row => row.cells)
}

/**
 * 从 xlsx 抽正文：每张表一行 "## 表名"，再逐行输出，单元格用 \t 分隔。
 * @param {Uint8Array|Buffer} buffer
 * @returns {string}
 */
export function extractXlsxText(buffer) {
  const entries = readZipEntries(buffer)
  const shared = parseSharedStrings(entries)
  const sheets = parseWorkbookSheets(entries)
  const blocks = []
  sheets.forEach((sheet, index) => {
    const file = entries.get(sheet.path) || entries.get(`xl/worksheets/sheet${index + 1}.xml`)
    if (!file) return
    const rows = parseWorksheetRows(file.toString('utf8'), shared)
    const lines = [`## ${sheet.name}`]
    for (const cells of rows) lines.push(cells.join('\t'))
    blocks.push(lines.join('\n'))
  })
  return blocks.join('\n\n').trim()
}

// ---------------------------------------------------------------------------
// pptx
// ---------------------------------------------------------------------------

function extractSlideParagraphs(xml) {
  const paragraphs = []
  let current = []
  let inText = false
  const flush = () => {
    const value = current.join('').replace(/\u0000/g, '').trim()
    current = []
    if (value) paragraphs.push(value)
  }
  for (const part of scanXml(xml)) {
    if (part.kind === 'text') {
      if (inText) current.push(decodeXmlEntities(part.value))
      continue
    }
    if (part.local === 't') {
      if (part.closing) inText = false
      else if (!part.selfClosing) inText = true
      continue
    }
    if (part.local === 'p') {
      if (part.closing || part.selfClosing) flush()
      else if (current.length > 0) flush()
      continue
    }
    if (part.local === 'br') current.push('\n')
  }
  flush()
  return paragraphs
}

/**
 * 从 pptx 抽正文：按 slide 文件数字顺序，每页 "## Slide N" 再正文。
 * @param {Uint8Array|Buffer} buffer
 * @returns {string}
 */
export function extractPptxText(buffer) {
  const entries = readZipEntries(buffer)
  const slides = []
  for (const key of entries.keys()) {
    const match = /^ppt\/slides\/slide(\d+)\.xml$/.exec(key)
    if (match) slides.push({ number: Number.parseInt(match[1], 10), key })
  }
  slides.sort((left, right) => left.number - right.number)
  const blocks = slides.map((slide) => {
    const paragraphs = extractSlideParagraphs(entries.get(slide.key).toString('utf8'))
    return [`## Slide ${slide.number}`, ...paragraphs].join('\n')
  })
  return blocks.join('\n\n').trim()
}

// ---------------------------------------------------------------------------
// HTML
// ---------------------------------------------------------------------------

function decodeHtmlEntities(value) {
  return value.replace(/&(#x?[0-9a-fA-F]+|[A-Za-z][A-Za-z0-9]*);/g, (match, body) => {
    if (body[0] === '#') {
      const hex = body[1] === 'x' || body[1] === 'X'
      const code = Number.parseInt(hex ? body.slice(2) : body.slice(1), hex ? 16 : 10)
      if (Number.isFinite(code) && code > 0 && code <= 0x10ffff) {
        try {
          return String.fromCodePoint(code)
        } catch {
          return match
        }
      }
      return match
    }
    const named = HTML_ENTITIES[body.toLowerCase()]
    return named === undefined ? match : named
  })
}

/**
 * HTML 转纯文本：去 script/style/注释与标签，解码实体，块级标签换行。
 * @param {string} html
 * @returns {string}
 */
export function htmlToPlainText(html) {
  let source = typeof html === 'string' ? html : html == null ? '' : String(html)
  if (!source) return ''
  source = source.replace(/<!--[\s\S]*?-->/g, ' ')
  source = source.replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, ' ')
  source = source.replace(/<style\b[^>]*>[\s\S]*?<\/style\s*>/gi, ' ')
  source = source.replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript\s*>/gi, ' ')
  source = source.replace(/<br\b[^>]*\/?>/gi, '\n')
  source = source.replace(/<hr\b[^>]*\/?>/gi, '\n')
  source = source.replace(new RegExp(`</(?:${BLOCK_TAGS})\\s*>`, 'gi'), '\n')
  source = source.replace(new RegExp(`<(?:${BLOCK_TAGS})\\b[^>]*>`, 'gi'), '\n')
  source = source.replace(/<\/?td\b[^>]*>/gi, '\t')
  source = source.replace(/<\/?th\b[^>]*>/gi, '\t')
  source = source.replace(/<[^>]*>/g, '')
  source = decodeHtmlEntities(source)
  source = source.replace(/\r\n?/g, '\n').replace(/\u00a0/g, ' ')
  return source
    .split('\n')
    .map(line => line.replace(/[ \t]+/g, ' ').trim())
    .filter(line => line !== '')
    .join('\n')
}

// ---------------------------------------------------------------------------
// Word COM（仅 Windows）
// ---------------------------------------------------------------------------

// PowerShell 5.1 用 -File 调用时按当前系统代码页解析无 BOM 的脚本，
// 所以脚本本身保持纯 ASCII，路径全部通过命令行参数传入（Node 用 UTF-16 命令行，中文路径安全）。
const WORD_SCRIPT = `param(
  [Parameter(Mandatory=$true)][string]$inPath,
  [Parameter(Mandatory=$true)][string]$outPath
)
$ErrorActionPreference = 'Stop'
$code = 1
$word = $null
$doc = $null
try {
  $word = New-Object -ComObject Word.Application
  $word.Visible = $false
  $word.DisplayAlerts = 0
  $doc = $word.Documents.Open($inPath, $false, $true, $false)
  $text = [string]$doc.Content.Text
  [System.IO.File]::WriteAllText($outPath, $text, (New-Object System.Text.UTF8Encoding($false)))
  $code = 0
} catch {
  try { [Console]::Error.WriteLine($_.Exception.Message) } catch { }
} finally {
  if ($doc -ne $null) {
    try { $doc.Close(0) } catch { }
    try { [void][System.Runtime.InteropServices.Marshal]::ReleaseComObject($doc) } catch { }
    $doc = $null
  }
  if ($word -ne $null) {
    try { $word.Quit() } catch { }
    try { [void][System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) } catch { }
    $word = $null
  }
  [GC]::Collect()
  [GC]::WaitForPendingFinalizers()
}
exit $code
`

function killProcessTree(pid) {
  if (!pid) return
  try {
    spawnSync('taskkill', ['/PID', String(pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore', timeout: 10000 })
  } catch {
    // taskkill 失败时仍由下面的 child.kill 兜底
  }
}

const errorDetail = (err) => {
  const value = err && (err.code || err.message)
  return String(value || '未知错误').slice(0, 160)
}

const firstLine = (value) => {
  const line = String(value || '').split(/\r?\n/).map(item => item.trim()).filter(Boolean)[0]
  return line ? line.slice(0, 160) : ''
}

/**
 * 用 Word COM 打开文件并读取 Content.Text（pdf/doc/rtf 都由 Word 负责解析）。
 * 失败不 throw；超时会 kill powershell 进程树，临时文件在 finally 里清理。
 * @param {string} filePath
 * @param {{ timeoutMs?: number }} [options]
 * @returns {Promise<{ ok: boolean, text: string, note: string }>}
 */
export async function wordConvertToText(filePath, options = {}) {
  const opts = options && typeof options === 'object' ? options : {}
  const timeoutMs = Number.isFinite(opts.timeoutMs) && opts.timeoutMs > 0 ? Math.floor(opts.timeoutMs) : WORD_TIMEOUT_MS
  let scriptPath = ''
  let outputPath = ''
  try {
    if (process.platform !== 'win32') return { ok: false, text: '', note: 'Word 转换仅支持 Windows' }
    if (typeof filePath !== 'string' || filePath.trim() === '') return { ok: false, text: '', note: '文件路径无效' }
    try {
      const info = await stat(filePath)
      if (!info.isFile()) return { ok: false, text: '', note: '读取失败：EISDIR' }
    } catch (err) {
      return { ok: false, text: '', note: readErrorNote(err) }
    }

    const token = randomUUID().replace(/-/g, '')
    scriptPath = join(tmpdir(), `dsh-word-${token}.ps1`)
    outputPath = join(tmpdir(), `dsh-word-${token}.txt`)
    await writeFile(scriptPath, `\uFEFF${WORD_SCRIPT}`, 'utf8')

    const child = spawn('powershell.exe', [
      '-NoProfile',
      '-NonInteractive',
      '-ExecutionPolicy',
      'Bypass',
      '-File',
      scriptPath,
      '-inPath',
      filePath,
      '-outPath',
      outputPath,
    ], { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] })

    let stderr = ''
    const outcome = await new Promise((resolve) => {
      let finished = false
      let timer = null
      let hardStopTimer = null
      const finish = (value) => {
        if (finished) return
        finished = true
        if (timer) clearTimeout(timer)
        if (hardStopTimer) clearTimeout(hardStopTimer)
        resolve(value)
      }
      timer = setTimeout(() => {
        killProcessTree(child.pid)
        try {
          child.kill('SIGKILL')
        } catch {
          // 已经退出就忽略
        }
        // taskkill 之后给一点时间回收，避免清理临时文件时被占用。
        hardStopTimer = setTimeout(() => finish({ timedOut: true }), 1500)
      }, timeoutMs)
      child.stdout.on('data', () => {})
      child.stderr.on('data', (chunk) => {
        stderr = `${stderr}${chunk.toString('utf8')}`.slice(-4000)
      })
      child.on('error', err => finish({ error: err }))
      child.on('close', (code, signal) => finish({ code, signal }))
    })

    if (outcome.timedOut) return { ok: false, text: '', note: 'Word 转换超时' }
    if (outcome.error) return { ok: false, text: '', note: `Word 转换失败：${errorDetail(outcome.error)}` }
    if (outcome.code !== 0) {
      const detail = firstLine(stderr)
      return { ok: false, text: '', note: detail ? `Word 转换失败：${detail}` : 'Word 转换失败' }
    }

    let raw
    try {
      raw = await readFile(outputPath, 'utf8')
    } catch {
      return { ok: false, text: '', note: 'Word 转换没有输出文件' }
    }
    const text = normalizeConvertedText(raw)
    return { ok: true, text, note: text ? 'Word 转换' : 'Word 转换完成（无正文）' }
  } catch (err) {
    return { ok: false, text: '', note: `Word 转换失败：${errorDetail(err)}` }
  } finally {
    for (const target of [scriptPath, outputPath]) {
      if (!target) continue
      try {
        await unlink(target)
      } catch {
        // 临时文件不存在或被占用时忽略
      }
    }
  }
}

// ---------------------------------------------------------------------------
// 统一入口
// ---------------------------------------------------------------------------

async function extractByExtension(filePath, allowWord) {
  const ext = extname(filePath).toLowerCase()
  const format = formatForExtension(ext)

  if (TEXT_EXTENSIONS.has(ext)) {
    try {
      const text = stripBom(await readFile(filePath, 'utf8'))
      return success(format, text, text ? '文本文件' : '无正文')
    } catch (err) {
      return failure(format, readErrorNote(err))
    }
  }

  if (HTML_EXTENSIONS.has(ext)) {
    try {
      const text = htmlToPlainText(stripBom(await readFile(filePath, 'utf8')))
      return success(format, text, text ? 'HTML 转纯文本' : '无正文')
    } catch (err) {
      return failure(format, readErrorNote(err))
    }
  }

  const office = OFFICE_EXTENSIONS.get(ext)
  if (office) {
    let buffer
    try {
      buffer = await readFile(filePath)
    } catch (err) {
      return failure(format, readErrorNote(err))
    }
    try {
      let text
      if (ext === '.docx') text = extractDocxText(buffer)
      else if (ext === '.xlsx') text = extractXlsxText(buffer)
      else text = extractPptxText(buffer)
      return success(format, text, text ? `${office.label} 正文` : '无正文')
    } catch (err) {
      const detail = err && err.message ? `：${String(err.message).slice(0, 160)}` : ''
      return failure(format, `${office.label} 解析失败${detail}`)
    }
  }

  if (WORD_DISABLED_NOTES.has(ext)) {
    try {
      const info = await stat(filePath)
      if (!info.isFile()) return failure(format, '读取失败：EISDIR')
    } catch (err) {
      return failure(format, readErrorNote(err))
    }
    if (!allowWord) return failure(format, WORD_DISABLED_NOTES.get(ext))

    const converted = await wordConvertToText(filePath)
    if (!converted.ok) return failure(format, converted.note || 'Word 转换失败')
    const text = normalizeConvertedText(converted.text)
    if (!text) return success(format, '', '无正文')
    if (isUnreadableText(text)) {
      return failure(format, ext === '.pdf' ? 'PDF 文本层不可读，请改用摘抄' : '文本层不可读，请改用摘抄')
    }
    return success(format, text, 'Word 转换')
  }

  return failure('none', `不支持的文件类型 ${ext || '(无扩展名)'}`)
}

/**
 * 抽取文件正文；任何情况下都不 throw。
 * @param {string} filePath 绝对路径
 * @param {{ word?: boolean, maxChars?: number }} [options]
 * @returns {Promise<{ ok: boolean, format: string, text: string, chars: number, truncated: boolean, note: string }>}
 */
export async function extractDocument(filePath, options = {}) {
  const opts = options && typeof options === 'object' ? options : {}
  const allowWord = opts.word !== false
  const maxChars = normalizeMaxChars(opts.maxChars)
  let outcome
  try {
    if (typeof filePath !== 'string' || filePath.trim() === '') outcome = failure('none', '文件路径无效')
    else outcome = await extractByExtension(filePath, allowWord)
  } catch (err) {
    outcome = failure('none', readErrorNote(err))
  }

  let text = typeof outcome.text === 'string' ? outcome.text : ''
  let note = typeof outcome.note === 'string' ? outcome.note : ''
  let truncated = outcome.truncated === true
  if (text.length > maxChars) {
    text = text.slice(0, maxChars)
    truncated = true
    note = note ? `${note}，已截断至前 ${maxChars} 字` : `已截断至前 ${maxChars} 字`
  }
  return {
    ok: outcome.ok === true,
    format: typeof outcome.format === 'string' ? outcome.format : 'none',
    text,
    chars: text.length,
    truncated,
    note,
  }
}
