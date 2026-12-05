// 文本纯函数：去引用、旁白定位、数字抽取、时间码。不依赖 DSH，也不碰文件系统。
import assert from 'node:assert/strict'
import test from 'node:test'

import {
  charCount,
  estimateSeconds,
  extractNumbers,
  findSpan,
  formatClock,
  keyNumbers,
  parseChineseNumber,
  parseClock,
  spokenText,
} from '../src/text.js'

test('spokenText 去掉引用标记与 Markdown，不改正文', () => {
  const raw = '## 标题\n\n- 第一句 [M01]，**重点**在这里。\n- 第二句 [F03] 见 [资料](https://example.com/a)。\n\n\n> 引用'
  const clean = spokenText(raw)
  assert.equal(clean, '标题\n\n第一句，重点在这里。\n第二句 见 资料。\n\n引用')
  assert.equal(charCount(clean), clean.replace(/\s+/g, '').length)
  // 只改引用标记不会改变可朗读文本
  assert.equal(spokenText('一句话 [M01]。'), spokenText('一句话 [M02]。'))
  // 0.7.0 新流程的参考资料 R 编号与联网 W 编号同样不进配音稿
  assert.equal(spokenText('一句话 [R01]。'), '一句话。')
  assert.equal(spokenText('一句话 [W2]。'), '一句话。')
  assert.equal(spokenText(''), '')
})

test('findSpan 精确优先，空白/标点不敏感兜底，找不到返回 null', () => {
  const text = '你好，世界。\n\n第二句，重点在这里。'
  assert.deepEqual(findSpan(text, '世界', 0), { start: 3, end: 6, exact: true, wrapped: false })
  assert.equal(text.slice(3, 6), '世界。')
  const fuzzy = findSpan(text, '第二句 重点在这里', 0)
  assert.ok(fuzzy)
  assert.equal(text.slice(fuzzy.start, fuzzy.end), '第二句，重点在这里。')
  assert.equal(fuzzy.exact, false)
  // 从更后面开始找不到前面的句子：可以回绕一次，由调用方决定接不接受
  const wrapped = findSpan(text, '你好', 8)
  assert.equal(wrapped.start, 0)
  assert.equal(wrapped.wrapped, true)
  assert.equal(findSpan(text, '不存在的句子', 0), null)
})

test('中文数字转换：四千万 / 二点八三 / 一亿两千万', () => {
  assert.equal(parseChineseNumber('四千万'), 40_000_000)
  assert.equal(parseChineseNumber('二点八三'), 2.83)
  assert.equal(parseChineseNumber('一亿两千万'), 120_000_000)
  assert.equal(parseChineseNumber('十'), 10)
  assert.equal(parseChineseNumber('两千五'), 2500)
  assert.ok(Number.isNaN(parseChineseNumber('乱码')))
})

test('extractNumbers 区分金额/百分比/倍数/数量与年份/日期/时间', () => {
  const tokens = extractNumbers('46 亿美元，占 2.83%，三天后到 11 月 8 日，2026 年有 25 个基点、2 倍、四千万美元。')
  const byRaw = (raw) => tokens.find((token) => token.raw === raw)
  assert.equal(byRaw('46 亿美元').value, 46)
  assert.equal(byRaw('46 亿美元').kind, 'money')
  assert.equal(byRaw('46 亿美元').severity, 'high')
  assert.equal(byRaw('2.83%').value, 2.83)
  assert.equal(byRaw('2.83%').severity, 'high')
  assert.equal(byRaw('25 个基点').unit, '个基点')
  assert.equal(byRaw('2 倍').kind, 'ratio')
  assert.equal(byRaw('四千万美元').value, 40_000_000)
  assert.equal(byRaw('三天').severity, 'low')
  assert.equal(byRaw('11 月').severity, 'low')
  assert.equal(byRaw('2026 年').severity, 'low')
  // 修辞性中文数量词不刷屏
  const rhetorical = extractNumbers('这不是某一家公司的账单。')
  assert.equal(rhetorical.length, 1)
  assert.equal(rhetorical[0].severity, 'low')
  // keyNumbers 只保留必须上屏的
  assert.deepEqual(keyNumbers('46 亿美元，占 2.83%，三天后到 11 月 8 日。').map((token) => token.raw), ['46 亿美元', '2.83%'])
})

test('extractNumbers 不重复计算被金额覆盖的阿拉伯数字', () => {
  const tokens = extractNumbers('1.1 万亿美元')
  assert.equal(tokens.length, 1)
  assert.equal(tokens[0].raw, '1.1 万亿美元')
  assert.equal(tokens[0].value, 1.1)
  assert.equal(tokens[0].unit, '万亿美元')
})

test('时间码解析/格式化与时长估算', () => {
  assert.equal(formatClock(125), '02:05.00')
  assert.equal(formatClock(0), '00:00.00')
  assert.equal(parseClock('02:05.00'), 125)
  assert.equal(parseClock('125'), 125)
  assert.equal(parseClock('2:5'), 125)
  assert.equal(parseClock('坏'), null)
  assert.equal(estimateSeconds(245, 245), 60)
  assert.equal(estimateSeconds(490, 245), 120)
  assert.equal(estimateSeconds(0, 245), 0)
})
