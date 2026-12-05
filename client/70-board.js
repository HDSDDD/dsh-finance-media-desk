/* 看板：四列（前期研究 / 内容创作 / 制作 / 发布），HTML5 拖拽推进阶段。 */

function BoardView({ store }) {
  const [dragging, setDragging] = useState(null)
  const [overColumn, setOverColumn] = useState(null)
  const projects = (store.state && store.state.projects) || []

  const grouped = {}
  for (const column of FM_BOARD_COLUMNS) grouped[column.id] = []
  for (const project of projects) grouped[fmBoardColumnOf(project)].push(project)
  for (const column of FM_BOARD_COLUMNS) {
    grouped[column.id].sort((a, b) => {
      const da = a.publishAt || a.date || ''
      const db = b.publishAt || b.date || ''
      if (da && db && da !== db) return da < db ? -1 : 1
      return (a.episodeNo || 0) - (b.episodeNo || 0)
    })
  }

  const drop = (event, columnId) => {
    let id = dragging
    try {
      id = event.dataTransfer.getData('text/plain') || dragging
    } catch {
      /* some browsers restrict dataTransfer on drop; fall back to state */
    }
    if (!id) return
    store.updateProject(id, T('boardCol.' + columnId), (draft) => {
      fmAdvanceToColumn(draft, columnId)
    })
    setDragging(null)
    setOverColumn(null)
  }

  return h(
    'div',
    { className: 'fm-board' },
    FM_BOARD_COLUMNS.map((column) =>
      h(
        'div',
        {
          key: column.id,
          className: 'fm-board-col' + (overColumn === column.id ? ' is-over' : ''),
          onDragOver: (event) => {
            event.preventDefault()
            if (overColumn !== column.id) setOverColumn(column.id)
          },
          onDragLeave: (event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setOverColumn(null)
          },
          onDrop: (event) => {
            event.preventDefault()
            drop(event, column.id)
          },
        },
        h(
          'div',
          { className: 'fm-board-col-head' },
          h('span', { className: 'fm-board-col-name' }, T('boardCol.' + column.id)),
          h('span', { className: 'fm-board-col-count' }, String(grouped[column.id].length)),
        ),
        h(
          'div',
          { className: 'fm-board-col-body' },
          grouped[column.id].length === 0
            ? h('div', { className: 'fm-board-empty' }, T('misc.none'))
            : grouped[column.id].map((project) =>
                h(
                  'div',
                  {
                    key: project.id,
                    role: 'button',
                    tabIndex: 0,
                    draggable: true,
                    className:
                      'fm-board-card' +
                      (dragging === project.id ? ' is-dragging' : '') +
                      (store.selectedId === project.id ? ' is-active' : ''),
                    onDragStart: (event) => {
                      event.dataTransfer.setData('text/plain', project.id)
                      event.dataTransfer.effectAllowed = 'move'
                      setDragging(project.id)
                    },
                    onDragEnd: () => {
                      setDragging(null)
                      setOverColumn(null)
                    },
                    onClick: () => {
                      store.select(project.id)
                      store.setView('projects')
                    },
                    onKeyDown: (event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        store.select(project.id)
                        store.setView('projects')
                      }
                    },
                  },
                  h(
                    'span',
                    { className: 'fm-board-card-top' },
                    h('span', { className: 'fm-board-card-title' }, project.title || T('misc.untitled')),
                    project.priority === 'high' ? h('i', { className: 'fm-board-flag' }) : null,
                  ),
                  h(
                    'span',
                    { className: 'fm-board-card-meta' },
                    h('span', null, T('stage.' + project.stage)),
                    project.date ? h('span', null, fmFormatDay(project.date)) : null,
                  ),
                  h(ProgressDots, { done: project.done, total: FM_STAGE_IDS.length, activeId: project.stage, compact: true }),
                ),
              ),
        ),
      ),
    ),
  )
}
