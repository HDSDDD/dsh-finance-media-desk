/* 极简 Markdown 渲染：AI 小助手回复、历史消息与旧研究稿共用。
 * 只支持标题 / 列表 / 表格 / 引用 / 加粗 / 行内代码 / 引用编号（Rxx、Wxx、Mxx、Fxx）。 */

function fmMdInline(text) {
  const value = String(text || '')
  const parts = []
  const regex = /(\*\*[^*]+\*\*|`[^`]+`|\[[MFWR]\d{1,3}\])/g
  let last = 0
  let match = regex.exec(value)
  while (match) {
    if (match.index > last) parts.push(value.slice(last, match.index))
    const token = match[0]
    if (token.startsWith('**')) parts.push(h('strong', { key: 'b' + parts.length }, token.slice(2, -2)))
    else if (token.startsWith('`')) parts.push(h('code', { key: 'c' + parts.length, className: 'fm-md-code' }, token.slice(1, -1)))
    else parts.push(h('span', { key: 'm' + parts.length, className: 'fm-md-cite' }, token))
    last = match.index + token.length
    match = regex.exec(value)
  }
  if (last < value.length) parts.push(value.slice(last))
  return parts
}

function fmMdRender(text) {
  const lines = String(text || '').split(/\r?\n/)
  const nodes = []
  let list = []
  let table = null
  const flushList = () => {
    if (!list.length) return
    nodes.push(
      h(
        'ul',
        { key: 'ul' + nodes.length, className: 'fm-md-list' },
        list.map((item, index) => h('li', { key: index }, fmMdInline(item))),
      ),
    )
    list = []
  }
  const flushTable = () => {
    if (!table || !table.rows.length) {
      table = null
      return
    }
    const head = table.rows[0] || []
    const body = table.rows.slice(1)
    nodes.push(
      h(
        'div',
        { key: 'tb' + nodes.length, className: 'fm-md-table-wrap' },
        h(
          'table',
          { className: 'fm-md-table' },
          h('thead', null, h('tr', null, head.map((cell, index) => h('th', { key: index }, fmMdInline(cell))))),
          h(
            'tbody',
            null,
            body.map((row, rowIndex) =>
              h('tr', { key: rowIndex }, row.map((cell, cellIndex) => h('td', { key: cellIndex }, fmMdInline(cell)))),
            ),
          ),
        ),
      ),
    )
    table = null
  }
  for (const raw of lines) {
    const line = raw.trimEnd()
    const trimmed = line.trim()
    if (!trimmed) {
      flushList()
      flushTable()
      continue
    }
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      if (/^\|[\s:|-]+\|$/.test(trimmed)) continue
      if (!table) table = { rows: [] }
      table.rows.push(
        trimmed
          .slice(1, -1)
          .split('|')
          .map((cell) => cell.trim()),
      )
      continue
    }
    flushTable()
    const heading = /^(#{1,4})\s+(.*)$/.exec(trimmed)
    if (heading) {
      flushList()
      nodes.push(
        h(
          'div',
          { key: 'h' + nodes.length, className: 'fm-md-h fm-md-h' + heading[1].length },
          fmMdInline(heading[2]),
        ),
      )
      continue
    }
    if (/^[-*]\s+/.test(trimmed)) {
      list.push(trimmed.replace(/^[-*]\s+/, ''))
      continue
    }
    const ordered = /^(\d+)[.、]\s*(.*)$/.exec(trimmed)
    if (ordered) {
      list.push(ordered[2])
      continue
    }
    if (trimmed.startsWith('>')) {
      flushList()
      nodes.push(h('div', { key: 'q' + nodes.length, className: 'fm-md-quote' }, fmMdInline(trimmed.slice(1).trim())))
      continue
    }
    if (/^-{3,}$/.test(trimmed)) {
      flushList()
      nodes.push(h('hr', { key: 'hr' + nodes.length, className: 'fm-md-hr' }))
      continue
    }
    flushList()
    nodes.push(h('p', { key: 'p' + nodes.length, className: 'fm-md-p' }, fmMdInline(trimmed)))
  }
  flushList()
  flushTable()
  return nodes
}
