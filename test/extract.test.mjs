// 纯单元测试：只依赖 node:test / node:assert 与 Node 内置模块，不启动 Word，也不需要安装插件。
import assert from 'node:assert/strict'
import test from 'node:test'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { deflateRawSync } from 'node:zlib'
import {
  MAX_TEXT_CHARS,
  extractDocument,
  extractDocxText,
  extractPptxText,
  extractXlsxText,
  htmlToPlainText,
  readZipEntries,
  wordConvertToText,
} from '../src/extract.js'

// ---------------------------------------------------------------------------
// 自造最小 zip fixture：默认 store 方法（compression 0），含本地文件头、
// 中央目录与 EOCD；CRC32 自己算。测试 fixture 不允许依赖第三方 zip 库。
// ---------------------------------------------------------------------------

let crcTable = null

function crc32(buffer) {
  if (!crcTable) {
    crcTable = new Uint32Array(256)
    for (let index = 0; index < 256; index += 1) {
      let value = index
      for (let bit = 0; bit < 8; bit += 1) {
        value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1
      }
      crcTable[index] = value >>> 0
    }
  }
  let crc = 0xffffffff
  for (const byte of buffer) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

function buildZip(entries, { compression = 0 } = {}) {
  const locals = []
  const centrals = []
  let offset = 0
  for (const name of Object.keys(entries)) {
    const nameBuffer = Buffer.from(name, 'utf8')
    const data = Buffer.isBuffer(entries[name]) ? entries[name] : Buffer.from(String(entries[name]), 'utf8')
    const payload = compression === 8 ? deflateRawSync(data) : data
    const crc = crc32(data)

    const local = Buffer.alloc(30)
    local.writeUInt32LE(0x04034b50, 0)
    local.writeUInt16LE(20, 4)
    local.writeUInt16LE(0x0800, 6) // UTF-8 文件名
    local.writeUInt16LE(compression, 8)
    local.writeUInt16LE(0, 10)
    local.writeUInt16LE(0, 12)
    local.writeUInt32LE(crc, 14)
    local.writeUInt32LE(payload.length, 18)
    local.writeUInt32LE(data.length, 22)
    local.writeUInt16LE(nameBuffer.length, 26)
    local.writeUInt16LE(0, 28)

    const central = Buffer.alloc(46)
    central.writeUInt32LE(0x02014b50, 0)
    central.writeUInt16LE(20, 4)
    central.writeUInt16LE(20, 6)
    central.writeUInt16LE(0x0800, 8)
    central.writeUInt16LE(compression, 10)
    central.writeUInt16LE(0, 12)
    central.writeUInt16LE(0, 14)
    central.writeUInt32LE(crc, 16)
    central.writeUInt32LE(payload.length, 20)
    central.writeUInt32LE(data.length, 24)
    central.writeUInt16LE(nameBuffer.length, 28)
    central.writeUInt16LE(0, 30)
    central.writeUInt16LE(0, 32)
    central.writeUInt16LE(0, 34)
    central.writeUInt16LE(0, 36)
    central.writeUInt32LE(0, 38)
    central.writeUInt32LE(offset, 42)

    locals.push(local, nameBuffer, payload)
    centrals.push(central, nameBuffer)
    offset += local.length + nameBuffer.length + payload.length
  }

  const centralSize = centrals.reduce((sum, part) => sum + part.length, 0)
  const eocd = Buffer.alloc(22)
  eocd.writeUInt32LE(0x06054b50, 0)
  eocd.writeUInt16LE(0, 4)
  eocd.writeUInt16LE(0, 6)
  eocd.writeUInt16LE(Object.keys(entries).length, 8)
  eocd.writeUInt16LE(Object.keys(entries).length, 10)
  eocd.writeUInt32LE(centralSize, 12)
  eocd.writeUInt32LE(offset, 16)
  eocd.writeUInt16LE(0, 20)

  return Buffer.concat([...locals, ...centrals, eocd])
}

async function tempDir(t) {
  const dir = await mkdtemp(join(tmpdir(), 'dsh-fmd-extract-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  return dir
}

const XML_HEADER = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
const WORD_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'

function docxEntries() {
  return {
    '[Content_Types].xml': `${XML_HEADER}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="xml" ContentType="application/xml"/></Types>`,
    'word/header1.xml': `${XML_HEADER}<w:hdr xmlns:w="${WORD_NS}"><w:p><w:r><w:t>页眉不应出现</w:t></w:r></w:p></w:hdr>`,
    'word/document.xml': `${XML_HEADER}<w:document xmlns:w="${WORD_NS}"><w:body>`
      + '<w:p><w:r><w:t>第一段 Hello</w:t></w:r><w:r><w:t xml:space="preserve"> world</w:t></w:r></w:p>'
      + '<w:p><w:r><w:t>第二段</w:t><w:tab/><w:t>缩进</w:t><w:br/><w:t>换行</w:t></w:r></w:p>'
      + '<w:p/>'
      + '<w:p><w:pPr><w:tabs><w:tab w:val="left" w:pos="720"/></w:tabs></w:pPr><w:r><w:t>制表位段落</w:t></w:r></w:p>'
      + '<w:p><w:r><w:t>实体 &amp; 符号</w:t></w:r></w:p>'
      + `</w:body></w:document>`,
  }
}

function xlsxEntries() {
  const sheetNs = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'
  return {
    '[Content_Types].xml': `${XML_HEADER}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="xml" ContentType="application/xml"/></Types>`,
    'xl/workbook.xml': `${XML_HEADER}<workbook xmlns="${sheetNs}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">`
      + '<sheets><sheet name="数据" sheetId="1" r:id="rId1"/><sheet name="汇总" sheetId="2" r:id="rId2"/></sheets></workbook>',
    'xl/_rels/workbook.xml.rels': `${XML_HEADER}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">`
      + '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>'
      + '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>'
      + '</Relationships>',
    'xl/sharedStrings.xml': `${XML_HEADER}<sst xmlns="${sheetNs}" count="4" uniqueCount="4">`
      + '<si><t>姓名</t></si>'
      + '<si><t>年龄</t></si>'
      + '<si><r><t>张</t></r><r><t>三</t></r></si>'
      + '<si><t xml:space="preserve"> 带 空格 </t></si>'
      + '</sst>',
    'xl/worksheets/sheet1.xml': `${XML_HEADER}<worksheet xmlns="${sheetNs}"><sheetData>`
      + '<row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c></row>'
      + '<row r="2"><c r="A2" t="s"><v>2</v></c><c r="B2"><v>30</v></c></row>'
      + '<row r="4"><c r="A4" t="inlineStr"><is><t>内联</t></is></c><c r="C4" t="str"><v>公式</v></c></row>'
      + '<row r="5"><c r="AA5" t="s"><v>0</v></c></row>'
      + '</sheetData></worksheet>',
    'xl/worksheets/sheet2.xml': `${XML_HEADER}<worksheet xmlns="${sheetNs}"><sheetData>`
      + '<row r="1"><c r="A1" t="s"><v>3</v></c></row>'
      + '</sheetData></worksheet>',
  }
}

function pptxEntries() {
  const slideNs = 'http://schemas.openxmlformats.org/drawingml/2006/main'
  const makeSlide = paragraphs => `${XML_HEADER}<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="${slideNs}">`
    + '<p:cSld><p:spTree><p:sp><p:txBody>'
    + paragraphs.map(text => `<a:p><a:r><a:t>${text}</a:t></a:r></a:p>`).join('')
    + '</p:txBody></p:sp></p:spTree></p:cSld></p:sld>'
  return {
    'ppt/presentation.xml': `${XML_HEADER}<p:presentation xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"/>`,
    'ppt/slides/slide1.xml': makeSlide(['第一页标题', '第一页正文']),
    'ppt/slides/slide2.xml': makeSlide(['第二页正文']),
    'ppt/slides/slide10.xml': makeSlide(['第十页正文']),
  }
}

// ---------------------------------------------------------------------------
// zip
// ---------------------------------------------------------------------------

test('readZipEntries 能读回自造的 store zip', () => {
  const binary = Buffer.from([0, 1, 2, 255, 16])
  const zip = buildZip({
    'word/document.xml': '<w:document>中文正文</w:document>',
    'media/raw.bin': binary,
    '资料/说明.txt': '中文条目名',
  })
  const entries = readZipEntries(zip)
  assert.equal(entries.size, 3)
  assert.equal(entries.get('word/document.xml').toString('utf8'), '<w:document>中文正文</w:document>')
  assert.ok(entries.get('media/raw.bin').equals(binary))
  // UTF-8 文件名也要能读回
  assert.equal(entries.get('资料/说明.txt').toString('utf8'), '中文条目名')
})

test('readZipEntries 支持 deflate 压缩条目', () => {
  const content = '压缩中文'.repeat(50)
  const zip = buildZip({ 'note.txt': content }, { compression: 8 })
  assert.equal(readZipEntries(zip).get('note.txt').toString('utf8'), content)
})

// ---------------------------------------------------------------------------
// docx / xlsx / pptx 纯函数
// ---------------------------------------------------------------------------

test('extractDocxText 抽取段落、tab、换行与实体并忽略页眉', () => {
  const text = extractDocxText(buildZip(docxEntries()))
  assert.equal(text.split('\n')[0], '第一段 Hello world')
  assert.ok(text.includes('第二段\t缩进\n换行'))
  // <w:tabs> 里的制表位设置不能变成正文 tab
  assert.equal(text.split('\n').find(line => line.includes('制表位段落')), '制表位段落')
  assert.ok(text.includes('实体 & 符号'))
  assert.ok(!text.includes('页眉不应出现'))
})

test('extractXlsxText 解析共享字符串、数字、内联、公式与空列', () => {
  const text = extractXlsxText(buildZip(xlsxEntries()))
  assert.ok(text.includes('## 数据'))
  assert.ok(text.includes('姓名\t年龄'))
  assert.ok(text.includes('张三\t30'))
  // A4 有值、B4 空、C4 是 t="str" 公式结果，中间必须补空 tab
  assert.ok(text.includes('内联\t\t公式'))
  // 多字母列（AA=27）也要按列号补 tab，前面 26 个空列
  assert.ok(text.includes('\t'.repeat(26) + '姓名'))
  assert.ok(text.includes('## 汇总'))
  assert.ok(text.includes(' 带 空格'))
  // 两张表按 workbook.xml 顺序输出
  assert.ok(text.indexOf('## 数据') < text.indexOf('## 汇总'))
})

test('extractPptxText 按 slide 数字顺序输出', () => {
  const text = extractPptxText(buildZip(pptxEntries()))
  const first = text.indexOf('## Slide 1')
  const second = text.indexOf('## Slide 2')
  const tenth = text.indexOf('## Slide 10')
  assert.ok(first >= 0 && second > first && tenth > second)
  assert.ok(text.includes('第一页标题') && text.includes('第一页正文'))
  assert.ok(text.includes('第十页正文'))
})

// ---------------------------------------------------------------------------
// HTML 与文本
// ---------------------------------------------------------------------------

test('htmlToPlainText 去脚本样式、标签与实体，块级换行', () => {
  const html = '<!DOCTYPE html><html><head><title>页面标题</title>'
    + '<style>body { color: red }</style><script>alert("不要出现")</script></head><body>'
    + '<!-- 注释 --><h1>标题&nbsp;一</h1><p>第一段 &amp; 第二段</p>'
    + '<div>中文<br>换行</div><ul><li>项目 A</li><li>项目 B</li></ul>'
    + '<p>&lt;tag&gt; &#20320;&#22909; &#x4F60;&#x597D;</p></body></html>'
  const text = htmlToPlainText(html)
  assert.ok(text.includes('标题 一'))
  assert.ok(text.includes('第一段 & 第二段'))
  assert.ok(text.includes('中文\n换行'))
  assert.ok(text.includes('项目 A\n项目 B'))
  assert.ok(text.includes('<tag> 你好 你好'))
  assert.ok(!text.includes('alert'))
  assert.ok(!text.includes('color: red'))
  assert.ok(!text.includes('<h1>'))
  assert.equal(htmlToPlainText(''), '')
  assert.equal(htmlToPlainText(null), '')
})

test('extractDocument 读取文本类文件（含 srt/json/tsv）', async (t) => {
  const dir = await tempDir(t)
  const cases = [
    ['笔记.md', '# 标题\n正文 English'],
    ['字幕.srt', '1\n00:00:01,000 --> 00:00:02,000\n你好'],
    ['data.json', '{"名称":"测试"}'],
    ['表格.tsv', 'a\tb'],
  ]
  for (const [name, content] of cases) {
    const file = join(dir, name)
    await writeFile(file, content, 'utf8')
    const result = await extractDocument(file)
    assert.equal(result.ok, true, name)
    assert.equal(result.format, 'text', name)
    assert.equal(result.text, content, name)
    assert.equal(result.chars, content.length, name)
    assert.equal(result.truncated, false, name)
  }
})

test('extractDocument 读取 HTML 文件', async (t) => {
  const dir = await tempDir(t)
  const file = join(dir, '页面.htm')
  await writeFile(file, '<html><body><p>标题</p><script>var a = 1</script><p>正文 &amp; 更多</p></body></html>', 'utf8')
  const result = await extractDocument(file)
  assert.equal(result.ok, true)
  assert.equal(result.format, 'html')
  assert.equal(result.text, '标题\n正文 & 更多')
})

// ---------------------------------------------------------------------------
// extractDocument 文件级路径
// ---------------------------------------------------------------------------

test('extractDocument 抽取 docx 并返回规范形状', async (t) => {
  const dir = await tempDir(t)
  const file = join(dir, '样稿.docx')
  await writeFile(file, buildZip(docxEntries()))
  const result = await extractDocument(file)
  assert.equal(result.ok, true)
  assert.equal(result.format, 'docx')
  assert.equal(typeof result.note, 'string')
  assert.ok(result.note.length > 0)
  assert.equal(result.chars, result.text.length)
  assert.equal(result.truncated, false)
  assert.ok(result.text.includes('第一段 Hello world'))
  assert.deepEqual(Object.keys(result).sort(), ['chars', 'format', 'note', 'ok', 'text', 'truncated'])
})

test('extractDocument 抽取 xlsx 与 pptx 文件', async (t) => {
  const dir = await tempDir(t)
  const xlsx = join(dir, '数据.xlsx')
  const pptx = join(dir, '演示.pptx')
  await writeFile(xlsx, buildZip(xlsxEntries()))
  await writeFile(pptx, buildZip(pptxEntries()))

  const sheet = await extractDocument(xlsx)
  assert.equal(sheet.ok, true)
  assert.equal(sheet.format, 'xlsx')
  assert.ok(sheet.text.includes('姓名\t年龄'))

  const slides = await extractDocument(pptx)
  assert.equal(slides.ok, true)
  assert.equal(slides.format, 'pptx')
  assert.ok(slides.text.includes('## Slide 10'))
})

test('extractDocument 空文件算 ok:true 且 chars:0', async (t) => {
  const dir = await tempDir(t)
  const file = join(dir, '空.txt')
  await writeFile(file, '')
  const result = await extractDocument(file)
  assert.equal(result.ok, true)
  assert.equal(result.text, '')
  assert.equal(result.chars, 0)
  assert.equal(result.truncated, false)
})

test('extractDocument 未知扩展名返回 none', async (t) => {
  const dir = await tempDir(t)
  const file = join(dir, '图片.png')
  await writeFile(file, Buffer.from([137, 80, 78, 71]))
  const result = await extractDocument(file)
  assert.equal(result.ok, false)
  assert.equal(result.format, 'none')
  assert.equal(result.text, '')
  assert.equal(result.chars, 0)
  assert.equal(result.note, '不支持的文件类型 .png')
})

test('extractDocument 文件不存在时不 throw，note 带错误码', async (t) => {
  const dir = await tempDir(t)
  const result = await extractDocument(join(dir, '不存在.txt'))
  assert.equal(result.ok, false)
  assert.equal(result.format, 'text')
  assert.equal(result.text, '')
  assert.match(result.note, /^读取失败：/)
  assert.ok(result.note.includes('ENOENT'))
})

test('extractDocument 损坏的 docx 返回失败而不是 throw', async (t) => {
  const dir = await tempDir(t)
  const file = join(dir, '坏.docx')
  await writeFile(file, '这不是一个 zip 文件')
  const result = await extractDocument(file)
  assert.equal(result.ok, false)
  assert.equal(result.format, 'docx')
  assert.equal(result.text, '')
  assert.ok(result.note.startsWith('DOCX 解析失败'))
})

test('extractDocument 超长文本截断并标记 truncated', async (t) => {
  const dir = await tempDir(t)
  const file = join(dir, '长文.txt')
  await writeFile(file, '长'.repeat(30), 'utf8')
  const cut = await extractDocument(file, { maxChars: 10 })
  assert.equal(cut.text, '长'.repeat(10))
  assert.equal(cut.chars, 10)
  assert.equal(cut.truncated, true)
  assert.ok(cut.note.includes('已截断'))

  const whole = await extractDocument(file)
  assert.equal(whole.truncated, false)
  assert.equal(whole.chars, 30)

  // 默认上限是 MAX_TEXT_CHARS，超过即截断
  assert.equal(MAX_TEXT_CHARS, 60000)
  const longFile = join(dir, '超长.txt')
  await writeFile(longFile, 'a'.repeat(MAX_TEXT_CHARS + 5), 'utf8')
  const limited = await extractDocument(longFile)
  assert.equal(limited.text.length, MAX_TEXT_CHARS)
  assert.equal(limited.chars, MAX_TEXT_CHARS)
  assert.equal(limited.truncated, true)
  assert.ok(limited.note.includes('已截断'))
})

test('extractDocument 非法路径参数不 throw', async () => {
  for (const bad of [undefined, null, '', '   ', 42]) {
    const result = await extractDocument(bad)
    assert.equal(result.ok, false)
    assert.equal(result.format, 'none')
    assert.equal(result.text, '')
    assert.equal(result.note, '文件路径无效')
  }
})

// ---------------------------------------------------------------------------
// Word 路径（测试默认不真正启动 Word）
// ---------------------------------------------------------------------------

test('word:false 时 pdf/doc/rtf 一律不调用 Word', async (t) => {
  const dir = await tempDir(t)
  const cases = [
    ['报告.pdf', 'pdf', /PDF 未解析/],
    ['旧稿.doc', 'word', /DOC 未解析/],
    ['富文本.rtf', 'word', /RTF 未解析/],
  ]
  for (const [name, format, notePattern] of cases) {
    const file = join(dir, name)
    await writeFile(file, '假内容', 'utf8')
    const startedAt = Date.now()
    const result = await extractDocument(file, { word: false })
    assert.equal(result.ok, false, name)
    assert.equal(result.format, format, name)
    assert.equal(result.text, '', name)
    assert.match(result.note, notePattern)
    assert.ok(Date.now() - startedAt < 5000, `${name} 不应真的启动 Word`)
  }
})

test('wordConvertToText 对不存在的文件返回失败结构而不是 throw', async (t) => {
  const dir = await tempDir(t)
  const result = await wordConvertToText(join(dir, '缺失.rtf'))
  assert.deepEqual(Object.keys(result).sort(), ['note', 'ok', 'text'])
  assert.equal(result.ok, false)
  assert.equal(result.text, '')
  assert.match(result.note, /读取失败：ENOENT/)
})
