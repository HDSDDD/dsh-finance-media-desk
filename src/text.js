// 文本与数字的纯函数：分镜/配音共用，不碰文件系统、不依赖 DSH。
// 这里只做三件事：
// 1) 把文案变成可朗读的干净文本（去引用标记、去 Markdown 标记）；
// 2) 在干净文本里按顺序定位旁白（精确优先，空白/标点不敏感兜底）；
// 3) 从口播里抽出数字，区分金额/百分比/数量这类必须上屏的数字与年份/日期这类低优先级数字。

const CITATION_BRACKET = /\[(?:[MFWR]\d{1,3})\]/gi
const CITATION_CORNER = /【(?:[MFWR]\d{1,3})】/gi
const MD_LINK = /\[([^\]]*)\]\((?:[^()\s]|\([^)]*\))*\)/g

/** 去掉会影响朗读的 Markdown 标记；保留数字、标点、括号里的普通内容。 */
function stripMarkdown(value) {
  return String(value || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/^[ \t]{0,3}#{1,6}[ \t]+/gm, '')
    .replace(/^[ \t]{0,3}>[ \t]?/gm, '')
    .replace(/^[ \t]{0,3}(?:[-*+]|\d{1,2}[.)])[ \t]+/gm, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/~~([^~]+)~~/g, '$1')
    .replace(/<br\s*\/?>/gi, '\n')
}

/**
 * 可朗读/可分镜的干净文本：去 [Mxx]/[Fxx]、去 Markdown、收拢空白。
 * 引用标记不算口播内容，所以只改引用标记不会让配音稿/分镜失效。
 * @param {unknown} value
 * @returns {string}
 */
export function spokenText(value) {
  let text = String(value === undefined || value === null ? '' : value)
  text = text.replace(MD_LINK, '$1')
  text = text.replace(CITATION_BRACKET, '').replace(CITATION_CORNER, '')
  text = stripMarkdown(text)
  text = text
    .replace(/[ \t]+\n/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\s+([，。！？；：、])/g, '$1')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
  return text
}

/** 去掉所有空白后的字数；与现有 wordCount 口径一致。 */
export function charCount(value) {
  return String(value || '').replace(/\s+/g, '').length
}

/** 按每分钟口播字数估算秒数。 */
export function estimateSeconds(chars, rate = 245) {
  const perMinute = Number(rate) > 0 ? Number(rate) : 245
  return Math.round((Math.max(0, Number(chars) || 0) / perMinute) * 60 * 100) / 100
}

/** 秒 → mm:ss.cc。 */
export function formatClock(value) {
  const total = Math.max(0, Number(value) || 0)
  const minutes = Math.floor(total / 60)
  const seconds = total - minutes * 60
  return `${String(minutes).padStart(2, '0')}:${seconds.toFixed(2).padStart(5, '0')}`
}

/** 'mm:ss.cc' / 'mm:ss' / 'ss' → 秒；非法返回 null。 */
export function parseClock(value) {
  const source = String(value || '').trim().replace(/：/g, ':')
  if (!source) return null
  if (/^\d+(?:\.\d+)?$/.test(source)) return Math.round(Number(source) * 100) / 100
  const match = /^(?:(\d+):)?(\d{1,2}(?:\.\d+)?)$/.exec(source)
  if (!match) return null
  const minutes = match[1] ? Number(match[1]) : 0
  const seconds = Number(match[2])
  if (!Number.isFinite(minutes) || !Number.isFinite(seconds)) return null
  return Math.round((minutes * 60 + seconds) * 100) / 100
}

/** 用于模糊匹配：去掉空白与标点，只留文字/数字/字母。 */
export function matchKey(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[\s，。！？；：、,.!?;:（）()【】[\]「」“”"'·\-—_/\\|｜]/gu, '')
}

/**
 * 在文本里按顺序找旁白。
 * 1. 从 from 开始精确查找；
 * 2. 去掉空白/标点后查找，再把位置映射回原文；
 * 3. 找不到再从 0 找一次（调用方决定是否接受“顺序错乱”）。
 * @param {string} text 干净文本
 * @param {string} needle 旁白
 * @param {number} from 从这个字符开始找
 * @returns {{start:number, end:number, exact:boolean, wrapped:boolean}|null}
 */
export function findSpan(text, needle, from = 0) {
  const source = String(text || '')
  const target = String(needle || '').trim()
  if (!source || !target) return null
  const startAt = Math.max(0, Math.min(source.length, Math.round(Number(from) || 0)))
  const extend = (end) => {
    let next = end
    while (next < source.length && /[，。！？；：、,.!?;:]/.test(source[next])) next += 1
    return next
  }
  const exact = source.indexOf(target, startAt)
  if (exact >= 0) {
    return { start: exact, end: extend(exact + target.length), exact: true, wrapped: false }
  }
  const key = matchKey(target)
  if (!key) return null
  const sourceKey = []
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index]
    if (matchKey(char)) sourceKey.push({ char: matchKey(char), index })
  }
  const joined = sourceKey.map(row => row.char).join('')
  let at = joined.indexOf(key)
  while (at >= 0) {
    const start = sourceKey[at].index
    if (start >= startAt) {
      const last = sourceKey[at + key.length - 1]
      return { start, end: extend(last.index + 1), exact: false, wrapped: false }
    }
    at = joined.indexOf(key, at + 1)
  }
  // 从头再找一次：模型可能把顺序写乱，交给调用方决定是否接受。
  at = joined.indexOf(key)
  if (at >= 0) {
    const start = sourceKey[at].index
    const last = sourceKey[at + key.length - 1]
    return { start, end: extend(last.index + 1), exact: false, wrapped: true }
  }
  return null
}

/* ---------------- 数字抽取 ---------------- */

const CN_DIGITS = {
  零: 0, 〇: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9,
}
const CN_UNITS = { 十: 10, 百: 100, 千: 1000 }
const CN_BIG = { 万: 1e4, 亿: 1e8 }

/** 中文数字（含「四千万」「二点八三」「一亿两千万」）转数值；失败返回 NaN。 */
export function parseChineseNumber(value) {
  const raw = String(value || '').trim()
  if (!raw) return Number.NaN
  const [intPart, decPart] = raw.split('点')
  let total = 0
  let section = 0
  let number = 0
  for (const char of intPart) {
    if (Object.prototype.hasOwnProperty.call(CN_DIGITS, char)) {
      number = CN_DIGITS[char]
      continue
    }
    if (CN_UNITS[char]) {
      section += (number || 1) * CN_UNITS[char]
      number = 0
      continue
    }
    if (CN_BIG[char]) {
      section = (section + number) * CN_BIG[char]
      total += section
      section = 0
      number = 0
      continue
    }
    return Number.NaN
  }
  total += section + number
  // 口语简写：两千五 = 2500，一百五 = 150，三千二 = 3200。
  const shorthand = /([十百千])([零〇一二三四五六七八九两])$/.exec(intPart)
  if (shorthand && !/[万亿]/.test(intPart)) {
    const unit = CN_UNITS[shorthand[1]]
    const digit = CN_DIGITS[shorthand[2]]
    total = total - digit + digit * (unit / 10)
  }
  if (decPart) {
    let decimal = 0
    let scale = 1
    for (const char of decPart) {
      if (!Object.prototype.hasOwnProperty.call(CN_DIGITS, char)) return Number.NaN
      decimal = decimal * 10 + CN_DIGITS[char]
      scale *= 10
    }
    total += decimal / scale
  }
  return Math.round(total * 10000) / 10000
}

const MONEY_UNITS = '万亿|亿|千万|百万|万|千'
const CURRENCIES = '美元|美金|人民币|港元|欧元|日元|英镑|元'
const COUNT_UNITS = '个百分点|个基点|个bp|基点|bp|倍|兆瓦|GWh|TWh|GW|MW|个|家|人|次|条|笔|张|台|架|份|项|轮|成'
const TIME_UNITS = '年|月|日|天|周|小时|分钟|秒'

function classifySuffix(suffix, number) {
  const tail = String(suffix || '').trim()
  if (/^[%％]/.test(tail)) return { kind: 'percent', severity: 'high', unit: '%' }
  const money = new RegExp(`^(${MONEY_UNITS})?(${CURRENCIES})`).exec(tail)
  if (money) return { kind: 'money', severity: 'high', unit: `${money[1] || ''}${money[2]}` }
  const count = new RegExp(`^(${COUNT_UNITS})`, 'i').exec(tail)
  if (count) {
    const unit = count[1]
    return { kind: unit === '倍' ? 'ratio' : 'count', severity: 'high', unit }
  }
  if (/^年/.test(tail) && number >= 1900 && number <= 2100) return { kind: 'year', severity: 'low', unit: '年' }
  if (/^月/.test(tail)) return { kind: 'date', severity: 'low', unit: '月' }
  if (/^日/.test(tail)) return { kind: 'date', severity: 'low', unit: '日' }
  const time = new RegExp(`^(${TIME_UNITS})`).exec(tail)
  if (time) return { kind: 'time', severity: 'low', unit: time[1] }
  return { kind: 'number', severity: 'low', unit: '' }
}

const SEVERITY_RANK = { high: 2, low: 1 }

/**
 * 口播里的数字。返回按出现顺序排列的 token，带原文位置/数值/单位/优先级。
 * 只把金额、百分比、倍数、数量等视为 high；年份、日期、相对时间、普通数字为 low。
 * 中文数量词（一家、三家）默认降为 low，避免「这不是某一家公司的账单」这类修辞刷屏警告；
 * 但中文的金额/百分比/倍数仍是 high。
 * @param {string} value
 * @returns {Array<{raw:string,value:number,unit:string,kind:string,severity:string,start:number,end:number}>}
 */
export function extractNumbers(value) {
  const text = String(value || '')
  const tokens = []
  const occupied = []

  const overlap = (start, end) => occupied.some(([a, b]) => start < b && end > a)
  const push = (raw, start, end, numeric, suffix) => {
    if (!raw || !Number.isFinite(numeric) || overlap(start, end)) return
    const info = classifySuffix(suffix, numeric)
    let finalEnd = end
    const after = text.slice(end)
    let extension = null
    if (info.kind === 'percent') extension = /^\s*[%％]/u.exec(after)
    else if (info.kind === 'money') extension = new RegExp(`^\\s*(?:${MONEY_UNITS})?(?:${CURRENCIES})`, 'u').exec(after)
    else if (info.kind === 'count' || info.kind === 'ratio' || info.kind === 'time' || info.kind === 'year' || info.kind === 'date') {
      extension = new RegExp(`^\\s*(?:${COUNT_UNITS}|${TIME_UNITS})`, 'iu').exec(after)
    }
    if (extension) finalEnd = end + extension[0].length
    const finalRaw = text.slice(start, finalEnd).trim()
    let severity = info.severity
    if (/[\u4e00-\u9fff]/u.test(raw) && info.kind === 'count' && numeric < 10 && !/百分点|基点/u.test(info.unit)) {
      severity = 'low'
    }
    tokens.push({ raw: finalRaw, value: numeric, unit: info.unit, kind: info.kind, severity, start, end: finalEnd })
    occupied.push([start, finalEnd])
  }

  // 阿拉伯数字：先看后面最多 10 个字符里的单位，决定金额/百分比/数量/时间。
  const arabic = /\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?/g
  for (const match of text.matchAll(arabic)) {
    const start = match.index
    const end = start + match[0].length
    const suffix = text.slice(end, end + 10)
    const numeric = Number(match[0].replace(/,/g, ''))
    if (!Number.isFinite(numeric)) continue
    push(match[0], start, end, numeric, suffix)
  }

  // 百分之二点八三 / 20%
  for (const match of text.matchAll(/百分之([零〇一二三四五六七八九两十百千点]+)/g)) {
    const start = match.index
    const end = start + match[0].length
    const numeric = parseChineseNumber(match[1])
    if (!Number.isFinite(numeric)) continue
    push(match[0], start, end, numeric, text.slice(end, end + 2))
  }

  // 中文数字 + 单位（四千万美元、三天、两倍……）。
  const chinese = /[零〇一二三四五六七八九两十百千万亿点]+/g
  for (const match of text.matchAll(chinese)) {
    const raw = match[0]
    if (!/[零〇一二三四五六七八九两]/u.test(raw)) continue
    const start = match.index
    const end = start + raw.length
    const suffix = text.slice(end, end + 10)
    if (!new RegExp(`^\\s*(?:${MONEY_UNITS})?(?:${CURRENCIES}|${COUNT_UNITS}|${TIME_UNITS}|[%％])`, 'u').test(suffix)) continue
    const numeric = parseChineseNumber(raw)
    if (!Number.isFinite(numeric)) continue
    push(raw, start, end, numeric, suffix)
  }

  tokens.sort((a, b) => a.start - b.start)
  return tokens
}

/** 高优先级数字（必须上屏）。 */
export function keyNumbers(value) {
  return extractNumbers(value).filter(token => token.severity === 'high')
}

/** 两个数字 token 的数值是否一致（百分比容忍 0.0001，其它容忍 0.01）。 */
export function sameNumber(a, b) {
  const left = Number(a)
  const right = Number(b)
  if (!Number.isFinite(left) || !Number.isFinite(right)) return false
  const tolerance = Math.min(0.0001, Math.abs(left) * 0.001)
  return Math.abs(left - right) <= Math.max(tolerance, 0.0001)
}

export function severityRank(value) {
  return SEVERITY_RANK[value] || 0
}
