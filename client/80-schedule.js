/* 排期：月历按 publishAt 显示每期。 */

function ScheduleView({ store }) {
  const today = new Date()
  const [cursor, setCursor] = useState({ year: today.getFullYear(), month: today.getMonth() })
  const projects = (store.state && store.state.projects) || []

  const byDay = {}
  for (const project of projects) {
    const key = fmDateKey(project.publishAt)
    if (!key) continue
    if (!byDay[key]) byDay[key] = []
    byDay[key].push(project)
  }
  for (const key of Object.keys(byDay)) {
    byDay[key].sort((a, b) => (a.publishAt || '').localeCompare(b.publishAt || ''))
  }

  const move = (delta) => {
    setCursor((current) => {
      const month = current.month + delta
      if (month < 0) return { year: current.year - 1, month: 11 }
      if (month > 11) return { year: current.year + 1, month: 0 }
      return { year: current.year, month }
    })
  }

  const cells = fmMonthMatrix(cursor.year, cursor.month)
  const todayKey = fmTodayKey()

  return h(
    'div',
    { className: 'fm-schedule' },
    h(
      'div',
      { className: 'fm-schedule-head' },
      h(
        'div',
        { className: 'fm-schedule-nav' },
        h(IconBtn, { icon: 'chevronLeft', title: T('misc.prevMonth'), onClick: () => move(-1) }),
        h('h2', { className: 'fm-schedule-title' }, T('misc.month', { y: cursor.year, m: cursor.month + 1 })),
        h(IconBtn, { icon: 'chevronRight', title: T('misc.nextMonth'), onClick: () => move(1) }),
        h(Btn, { size: 'sm', onClick: () => setCursor({ year: today.getFullYear(), month: today.getMonth() }) }, T('misc.today')),
      ),
      h(
        'div',
        { className: 'fm-schedule-legend' },
        h('span', { className: 'fm-legend fm-legend-scheduled' }, T('detail.publishStatus.scheduled')),
        h('span', { className: 'fm-legend fm-legend-published' }, T('detail.publishStatus.published')),
        h('span', { className: 'fm-legend fm-legend-draft' }, T('detail.publishStatus.draft')),
      ),
    ),
    h(
      'div',
      { className: 'fm-calendar' },
      h(
        'div',
        { className: 'fm-cal-head' },
        [1, 2, 3, 4, 5, 6, 0].map((weekday) =>
          h('span', { key: weekday, className: 'fm-cal-weekday' }, T('misc.weekday.' + weekday)),
        ),
      ),
      cells.map((date) => {
        const key = `${date.getFullYear()}-${fmPad2(date.getMonth() + 1)}-${fmPad2(date.getDate())}`
        const items = byDay[key] || []
        const isOut = date.getMonth() !== cursor.month
        const classes = ['fm-cal-cell']
        if (isOut) classes.push('is-out')
        if (key === todayKey) classes.push('is-today')
        return h(
          'div',
          { key: key, className: classes.join(' ') },
          h(
            'div',
            { className: 'fm-cal-date' },
            h('span', null, String(date.getDate())),
            items.length > 2 ? h('em', null, '+' + (items.length - 2)) : null,
          ),
          h(
            'div',
            { className: 'fm-cal-items' },
            items.slice(0, 2).map((project) =>
              h(
                'button',
                {
                  key: project.id,
                  type: 'button',
                  className: 'fm-cal-item fm-cal-' + project.publishStatus,
                  title: (project.title || T('misc.untitled')) + ' · ' + T('stage.' + project.stage),
                  onClick: () => {
                    store.select(project.id)
                    store.setView('projects')
                  },
                },
                h('span', { className: 'fm-cal-item-time' }, fmFormatTime(project.publishAt)),
                h('span', { className: 'fm-cal-item-title' }, project.title || T('misc.untitled')),
              ),
            ),
          ),
        )
      }),
    ),
    h(
      'div',
      { className: 'fm-schedule-foot' },
      h(
        'span',
        { className: 'fm-hint' },
        T('list.count', { n: projects.filter((p) => fmDateKey(p.publishAt) && p.publishStatus !== 'published').length }) +
          ' · ' +
          T('detail.publishStatus.scheduled'),
      ),
    ),
  )
}
