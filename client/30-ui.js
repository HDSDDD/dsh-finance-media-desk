/* 基础控件与图标（无第三方依赖，只 require('react')）。 */

const FM_ICONS = {
  projects: [
    ['rect', { x: 4, y: 4, width: 7, height: 7, rx: 1.5 }],
    ['rect', { x: 13, y: 4, width: 7, height: 7, rx: 1.5 }],
    ['rect', { x: 4, y: 13, width: 7, height: 7, rx: 1.5 }],
    ['rect', { x: 13, y: 13, width: 7, height: 7, rx: 1.5 }],
  ],
  boardView: [
    ['rect', { x: 4, y: 5, width: 4.6, height: 14, rx: 1.3 }],
    ['rect', { x: 9.8, y: 5, width: 4.6, height: 14, rx: 1.3 }],
    ['rect', { x: 15.6, y: 5, width: 4.6, height: 14, rx: 1.3 }],
  ],
  calendar: [
    ['rect', { x: 4, y: 5.5, width: 16, height: 14, rx: 2 }],
    ['line', { x1: 4, y1: 10, x2: 20, y2: 10 }],
    ['line', { x1: 8.5, y1: 3.5, x2: 8.5, y2: 7 }],
    ['line', { x1: 15.5, y1: 3.5, x2: 15.5, y2: 7 }],
  ],
  topic: [
    ['circle', { cx: 12, cy: 12, r: 7.5 }],
    ['circle', { cx: 12, cy: 12, r: 2.6 }],
  ],
  data: [
    ['line', { x1: 4, y1: 19, x2: 20, y2: 19 }],
    ['line', { x1: 7, y1: 19, x2: 7, y2: 13 }],
    ['line', { x1: 12, y1: 19, x2: 12, y2: 9 }],
    ['line', { x1: 17, y1: 19, x2: 17, y2: 5.5 }],
  ],
  evidence: [
    ['rect', { x: 4, y: 4.5, width: 16, height: 15, rx: 2 }],
    ['line', { x1: 8, y1: 9, x2: 16, y2: 9 }],
    ['line', { x1: 8, y1: 12.5, x2: 16, y2: 12.5 }],
    ['line', { x1: 8, y1: 16, x2: 12.5, y2: 16 }],
  ],
  report: [
    ['path', { d: 'M6 3.5h7.5L19 9v11.5H6z' }],
    ['path', { d: 'M13 3.5V9h6' }],
    ['line', { x1: 9, y1: 13, x2: 16, y2: 13 }],
    ['line', { x1: 9, y1: 16.5, x2: 14, y2: 16.5 }],
  ],
  script: [
    ['path', { d: 'M4 19.5l1-4.5L16.5 3.5l4 4L9 19z' }],
    ['line', { x1: 14.5, y1: 5.5, x2: 18.5, y2: 9.5 }],
  ],
  board: [
    ['rect', { x: 3.5, y: 5, width: 7.5, height: 6, rx: 1.4 }],
    ['rect', { x: 13, y: 5, width: 7.5, height: 6, rx: 1.4 }],
    ['rect', { x: 3.5, y: 13, width: 7.5, height: 6, rx: 1.4 }],
    ['rect', { x: 13, y: 13, width: 7.5, height: 6, rx: 1.4 }],
  ],
  assets: [
    ['rect', { x: 3.5, y: 5, width: 17, height: 14, rx: 2 }],
    ['circle', { cx: 9, cy: 10, r: 1.6 }],
    ['path', { d: 'M4.5 17l4.7-4.6 3.1 3 2.6-2.3 4.6 3.9' }],
  ],
  clips: [
    ['circle', { cx: 7, cy: 17.5, r: 2.5 }],
    ['circle', { cx: 17, cy: 17.5, r: 2.5 }],
    ['line', { x1: 8.8, y1: 15.6, x2: 19, y2: 4 }],
    ['line', { x1: 15.2, y1: 15.6, x2: 5, y2: 4 }],
  ],
  voice: [
    ['rect', { x: 9, y: 3.5, width: 6, height: 10, rx: 3 }],
    ['path', { d: 'M5.5 11.5a6.5 6.5 0 0013 0' }],
    ['line', { x1: 12, y1: 18, x2: 12, y2: 21 }],
    ['line', { x1: 9, y1: 21, x2: 15, y2: 21 }],
  ],
  publish: [
    ['path', { d: 'M21 3.5L10.5 14' }],
    ['path', { d: 'M21 3.5L14 21l-3.5-7L3.5 10.5z' }],
  ],
  outline: [
    ['path', { d: 'M4.5 5.5h6.5A2.5 2.5 0 0113.5 8v11.5h-6A3 3 0 014.5 16.5z' }],
    ['path', { d: 'M13.5 8h6v11.5h-6' }],
    ['line', { x1: 7.5, y1: 9, x2: 10.5, y2: 9 }],
    ['line', { x1: 7.5, y1: 12.5, x2: 10.5, y2: 12.5 }],
    ['line', { x1: 16, y1: 9, x2: 17.5, y2: 9 }],
    ['line', { x1: 16, y1: 12.5, x2: 17.5, y2: 12.5 }],
  ],
  research: [
    ['path', { d: 'M5 4.5h8.5A2.5 2.5 0 0116 7v12.5H7.5A2.5 2.5 0 015 17z' }],
    ['line', { x1: 8, y1: 9, x2: 13, y2: 9 }],
    ['line', { x1: 8, y1: 12.5, x2: 12, y2: 12.5 }],
    ['circle', { cx: 16.5, cy: 16.5, r: 3 }],
    ['line', { x1: 18.7, y1: 18.7, x2: 21, y2: 21 }],
  ],
  search: [
    ['circle', { cx: 11, cy: 11, r: 6.5 }],
    ['line', { x1: 16, y1: 16, x2: 20.5, y2: 20.5 }],
  ],
  plus: [
    ['line', { x1: 12, y1: 5, x2: 12, y2: 19 }],
    ['line', { x1: 5, y1: 12, x2: 19, y2: 12 }],
  ],
  import: [
    ['path', { d: 'M3.5 7.5a2 2 0 012-2h4l2 2.5h7a2 2 0 012 2v8a2 2 0 01-2 2h-13a2 2 0 01-2-2z' }],
    ['line', { x1: 12, y1: 11, x2: 12, y2: 16 }],
    ['path', { d: 'M9.6 13.6L12 16l2.4-2.4' }],
  ],
  folder: [
    ['path', { d: 'M3.5 7.5a2 2 0 012-2h4l2 2.5h7a2 2 0 012 2v8a2 2 0 01-2 2h-13a2 2 0 01-2-2z' }],
  ],
  save: [
    ['path', { d: 'M5 3.5h11l3.5 3.5v13.5H5z' }],
    ['rect', { x: 8, y: 12.5, width: 8, height: 8 }],
    ['rect', { x: 8, y: 4, width: 7, height: 4 }],
  ],
  undo: [
    ['path', { d: 'M4 10h10a5 5 0 010 10H9' }],
    ['path', { d: 'M7.5 6.5L4 10l3.5 3.5' }],
  ],
  redo: [
    ['path', { d: 'M20 10H10a5 5 0 000 10h5' }],
    ['path', { d: 'M16.5 6.5L20 10l-3.5 3.5' }],
  ],
  check: [['path', { d: 'M4.5 12.5l5 5 10-11' }]],
  close: [
    ['line', { x1: 6, y1: 6, x2: 18, y2: 18 }],
    ['line', { x1: 18, y1: 6, x2: 6, y2: 18 }],
  ],
  more: [
    ['circle', { cx: 6, cy: 12, r: 1.4 }],
    ['circle', { cx: 12, cy: 12, r: 1.4 }],
    ['circle', { cx: 18, cy: 12, r: 1.4 }],
  ],
  trash: [
    ['path', { d: 'M4.5 7h15' }],
    ['path', { d: 'M9.5 7V4.5h5V7' }],
    ['path', { d: 'M6.5 7l1 13h9l1-13' }],
    ['line', { x1: 10, y1: 11, x2: 10, y2: 16.5 }],
    ['line', { x1: 14, y1: 11, x2: 14, y2: 16.5 }],
  ],
  copy: [
    ['rect', { x: 8.5, y: 8.5, width: 11, height: 11, rx: 2 }],
    ['path', { d: 'M6 15.5H5a1.5 1.5 0 01-1.5-1.5V5A1.5 1.5 0 015 3.5h9A1.5 1.5 0 0115.5 5v1' }],
  ],
  download: [
    ['path', { d: 'M12 4v11' }],
    ['path', { d: 'M8 11.5l4 4 4-4' }],
    ['path', { d: 'M4.5 19.5h15' }],
  ],
  refresh: [
    ['path', { d: 'M19.5 12a7.5 7.5 0 01-12.8 5.3' }],
    ['path', { d: 'M4.5 12a7.5 7.5 0 0112.8-5.3' }],
    ['path', { d: 'M17.5 3.5v4h-4' }],
    ['path', { d: 'M6.5 20.5v-4h4' }],
  ],
  archive: [
    ['rect', { x: 3.5, y: 4, width: 17, height: 4.5, rx: 1.2 }],
    ['path', { d: 'M5 8.5v10A1.5 1.5 0 006.5 20h11a1.5 1.5 0 001.5-1.5v-10' }],
    ['line', { x1: 10, y1: 13, x2: 14, y2: 13 }],
  ],
  link: [
    ['path', { d: 'M10 14a4 4 0 005.7 0l2.8-2.8a4 4 0 00-5.7-5.7L11.4 7' }],
    ['path', { d: 'M14 10a4 4 0 00-5.7 0L5.5 12.8a4 4 0 005.7 5.7L12.6 17' }],
  ],
  star: [
    ['path', { d: 'M12 4l2.5 5.2 5.5.8-4 3.9.9 5.6L12 16.8 7.1 19.5l.9-5.6-4-3.9 5.5-.8z' }],
  ],
  chevronLeft: [['path', { d: 'M14.5 5.5L8 12l6.5 6.5' }]],
  chevronRight: [['path', { d: 'M9.5 5.5L16 12l-6.5 6.5' }]],
  chevronDown: [['path', { d: 'M5.5 9.5L12 16l6.5-6.5' }]],
  external: [
    ['path', { d: 'M13.5 4.5H19.5V10.5' }],
    ['path', { d: 'M19.5 4.5L11 13' }],
    ['path', { d: 'M18 14.5v4a1.5 1.5 0 01-1.5 1.5h-11A1.5 1.5 0 014 18.5v-11A1.5 1.5 0 015.5 6h4' }],
  ],
  play: [['path', { d: 'M8 5.5l11 6.5-11 6.5z' }]],
  clock: [
    ['circle', { cx: 12, cy: 12, r: 8 }],
    ['path', { d: 'M12 7.5V12l3 2' }],
  ],
  info: [
    ['circle', { cx: 12, cy: 12, r: 8.5 }],
    ['line', { x1: 12, y1: 11, x2: 12, y2: 16.5 }],
    ['circle', { cx: 12, cy: 7.8, r: 0.8 }],
  ],
  edit: [
    ['path', { d: 'M4 20l4.5-1 10-10-3.5-3.5-10 10z' }],
    ['path', { d: 'M13.5 7l3.5 3.5' }],
  ],
  audio: [
    ['rect', { x: 9, y: 3.5, width: 6, height: 11, rx: 3 }],
    ['path', { d: 'M5.5 11.5a6.5 6.5 0 0013 0' }],
    ['line', { x1: 12, y1: 18, x2: 12, y2: 21 }],
  ],
  chart: [
    ['line', { x1: 4, y1: 20, x2: 20, y2: 20 }],
    ['rect', { x: 6, y: 12, width: 3, height: 8, rx: 0.8 }],
    ['rect', { x: 11, y: 8, width: 3, height: 12, rx: 0.8 }],
    ['rect', { x: 16, y: 4, width: 3, height: 16, rx: 0.8 }],
  ],
  image: [
    ['rect', { x: 3.5, y: 5, width: 17, height: 14, rx: 2 }],
    ['circle', { cx: 8.5, cy: 9.5, r: 1.4 }],
    ['path', { d: 'M4.5 17l5-5 4 4 2.5-2.5 3.5 3.5' }],
  ],
  video: [
    ['rect', { x: 3.5, y: 5.5, width: 12, height: 13, rx: 2 }],
    ['path', { d: 'M15.5 10l5-3v10l-5-3z' }],
  ],
  map: [
    ['path', { d: 'M4 6.5l5-2 6 2 5-2v13l-5 2-6-2-5 2z' }],
    ['line', { x1: 9, y1: 4.5, x2: 9, y2: 17.5 }],
    ['line', { x1: 15, y1: 6.5, x2: 15, y2: 19.5 }],
  ],
  document: [
    ['path', { d: 'M6 3.5h8l4 4v13H6z' }],
    ['path', { d: 'M14 3.5v4h4' }],
    ['line', { x1: 9, y1: 12, x2: 15, y2: 12 }],
    ['line', { x1: 9, y1: 15.5, x2: 15, y2: 15.5 }],
  ],
  alert: [
    ['path', { d: 'M12 4l9 16H3z' }],
    ['line', { x1: 12, y1: 9, x2: 12, y2: 14 }],
    ['circle', { cx: 12, cy: 17, r: 0.8 }],
  ],
  film: [
    ['rect', { x: 3.5, y: 4.5, width: 17, height: 15, rx: 2 }],
    ['line', { x1: 8, y1: 4.5, x2: 8, y2: 19.5 }],
    ['line', { x1: 16, y1: 4.5, x2: 16, y2: 19.5 }],
    ['line', { x1: 3.5, y1: 9.5, x2: 8, y2: 9.5 }],
    ['line', { x1: 3.5, y1: 14.5, x2: 8, y2: 14.5 }],
    ['line', { x1: 16, y1: 9.5, x2: 20.5, y2: 9.5 }],
    ['line', { x1: 16, y1: 14.5, x2: 20.5, y2: 14.5 }],
  ],
}

function Icon({ name, size, className }) {
  const shapes = FM_ICONS[name] || FM_ICONS.topic
  const px = size || 16
  return h(
    'svg',
    {
      className: 'fm-icon' + (className ? ' ' + className : ''),
      width: px,
      height: px,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 1.8,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      'aria-hidden': true,
    },
    shapes.map((shape, index) => h(shape[0], { key: index, ...shape[1] })),
  )
}

function Btn({ children, variant, size, icon, onClick, disabled, title, active, type }) {
  const classes = ['fm-btn', 'fm-btn-' + (variant || 'ghost')]
  if (size === 'sm') classes.push('fm-btn-sm')
  if (active) classes.push('is-active')
  return h(
    'button',
    {
      type: type || 'button',
      className: classes.join(' '),
      onClick,
      disabled: Boolean(disabled),
      title: title || undefined,
    },
    icon ? h(Icon, { name: icon, size: size === 'sm' ? 14 : 15 }) : null,
    children !== undefined && children !== null ? h('span', { className: 'fm-btn-label' }, children) : null,
  )
}

function IconBtn({ icon, title, onClick, disabled, active, danger, size }) {
  const classes = ['fm-icon-btn']
  if (active) classes.push('is-active')
  if (danger) classes.push('is-danger')
  return h(
    'button',
    {
      type: 'button',
      className: classes.join(' '),
      onClick,
      disabled: Boolean(disabled),
      title,
      'aria-label': title,
    },
    h(Icon, { name: icon, size: size || 16 }),
  )
}

function Field({ label, hint, children, wide }) {
  return h(
    'label',
    { className: 'fm-field' + (wide ? ' fm-field-wide' : '') },
    label ? h('span', { className: 'fm-field-label' }, label) : null,
    children,
    hint ? h('span', { className: 'fm-field-hint' }, hint) : null,
  )
}

function Input({ value, onChange, placeholder, type, className, onFocus, onBlur, disabled, autoFocus }) {
  return h('input', {
    className: 'fm-input' + (className ? ' ' + className : ''),
    type: type || 'text',
    value: value === undefined || value === null ? '' : value,
    placeholder,
    onChange: (event) => onChange && onChange(event.target.value),
    onFocus,
    onBlur,
    disabled: Boolean(disabled),
    autoFocus: Boolean(autoFocus),
  })
}

function TextArea({ value, onChange, placeholder, rows, className, onFocus, onBlur }) {
  return h('textarea', {
    className: 'fm-input fm-textarea' + (className ? ' ' + className : ''),
    value: value === undefined || value === null ? '' : value,
    placeholder,
    rows: rows || 3,
    onChange: (event) => onChange && onChange(event.target.value),
    onFocus,
    onBlur,
  })
}

function Select({ value, onChange, options, className, disabled }) {
  return h(
    'select',
    {
      className: 'fm-input fm-select' + (className ? ' ' + className : ''),
      value: value === undefined || value === null ? '' : value,
      onChange: (event) => onChange && onChange(event.target.value),
      disabled: Boolean(disabled),
    },
    (options || []).map((option) => h('option', { key: option.value, value: option.value }, option.label)),
  )
}

function Chip({ active, onClick, children, title }) {
  return h(
    'button',
    { type: 'button', className: 'fm-chip' + (active ? ' is-active' : ''), onClick, title },
    children,
  )
}

function ProgressDots({ done, total, activeId, stages, compact }) {
  const stageIds = stages || FM_STAGE_IDS
  return h(
    'span',
    { className: 'fm-dots' + (compact ? ' is-compact' : ''), 'aria-hidden': true },
    stageIds.map((id) => {
      const classes = ['fm-dot']
      if (done && done[id]) classes.push('is-done')
      if (activeId === id) classes.push('is-active')
      return h('i', { key: id, className: classes.join(' ') })
    }),
  )
}

function EmptyState({ title, body, actions }) {
  return h(
    'div',
    { className: 'fm-empty' },
    h('div', { className: 'fm-empty-mark' }, h(Icon, { name: 'film', size: 26 })),
    title ? h('h3', { className: 'fm-empty-title' }, title) : null,
    body ? h('p', { className: 'fm-empty-body' }, body) : null,
    actions ? h('div', { className: 'fm-empty-actions' }, actions) : null,
  )
}

function Modal({ title, onClose, children, footer, wide }) {
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose && onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return h(
    'div',
    {
      className: 'fm-overlay',
      role: 'presentation',
      onMouseDown: (event) => {
        if (event.target === event.currentTarget && onClose) onClose()
      },
    },
    h(
      'div',
      { className: 'fm-modal' + (wide ? ' is-wide' : ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
      h(
        'div',
        { className: 'fm-modal-head' },
        h('h2', { className: 'fm-modal-title' }, title),
        h(IconBtn, { icon: 'close', title: T('action.close'), onClick: onClose }),
      ),
      h('div', { className: 'fm-modal-body' }, children),
      footer ? h('div', { className: 'fm-modal-foot' }, footer) : null,
    ),
  )
}

function Toast({ toast }) {
  if (!toast) return null
  return h('div', { className: 'fm-toast fm-toast-' + (toast.kind || 'info'), role: 'status' }, toast.text)
}

function SectionHead({ title, hint, actions }) {
  return h(
    'div',
    { className: 'fm-section-head' },
    h(
      'div',
      { className: 'fm-section-titles' },
      h('h2', { className: 'fm-section-title' }, title),
      hint ? h('p', { className: 'fm-section-hint' }, hint) : null,
    ),
    actions ? h('div', { className: 'fm-section-actions' }, actions) : null,
  )
}

/* 通用可编辑表格：columns = [{ key, label, width, kind, options, placeholder }] */
function TableEditor({ columns, rows, onChange, onDelete, onAdd, addLabel, emptyText, minWidth }) {
  const template = columns.map((column) => column.width || 'minmax(90px, 1fr)').join(' ') + ' 30px'
  return h(
    'div',
    { className: 'fm-table-wrap' },
    rows && rows.length
      ? h(
          'div',
          { className: 'fm-table', style: { minWidth: minWidth || 720 } },
          h(
            'div',
            { className: 'fm-tr fm-th', style: { gridTemplateColumns: template } },
            columns.map((column) => h('span', { key: column.key }, column.label)),
            h('span', null),
          ),
          rows.map((row) =>
            h(
              'div',
              { className: 'fm-tr', key: row.id, style: { gridTemplateColumns: template } },
              columns.map((column) => {
                const cellValue = row[column.key]
                if (column.kind === 'select') {
                  return h(Select, {
                    key: column.key,
                    value: cellValue,
                    options: column.options || [],
                    onChange: (value) => onChange(row.id, column.key, value),
                  })
                }
                if (column.kind === 'textarea') {
                  return h(TextArea, {
                    key: column.key,
                    value: cellValue,
                    rows: 2,
                    placeholder: column.placeholder,
                    onChange: (value) => onChange(row.id, column.key, value),
                  })
                }
                return h(Input, {
                  key: column.key,
                  value: cellValue,
                  type: column.kind === 'number' ? 'number' : 'text',
                  placeholder: column.placeholder,
                  onChange: (value) => onChange(row.id, column.key, value),
                })
              }),
              h(IconBtn, {
                icon: 'trash',
                title: T('action.delete'),
                danger: true,
                size: 14,
                onClick: () => onDelete(row.id),
              }),
            ),
          ),
        )
      : h('div', { className: 'fm-table-empty' }, emptyText || T('misc.none')),
    onAdd
      ? h(
          'div',
          { className: 'fm-table-foot' },
          h(Btn, { icon: 'plus', size: 'sm', onClick: onAdd }, addLabel || T('action.add')),
        )
      : null,
  )
}

function optionList(pairs) {
  return pairs.map((pair) => ({ value: pair.value, label: T(pair.key) }))
}
