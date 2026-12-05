/* 期列表、筛选、扫描导入、新建期弹窗。 */

const FM_FILTERS = [
  { id: 'all', key: 'list.filter.all' },
  { id: 'progress', key: 'list.filter.progress' },
  { id: 'scheduled', key: 'list.filter.scheduled' },
  { id: 'published', key: 'list.filter.published' },
  { id: 'sponsored', key: 'list.filter.sponsored' },
]

function fmFilterProject(project, filter) {
  const progress = fmProjectProgress(project)
  const allDone = progress.done >= progress.total
  if (filter === 'progress') return !allDone && project.publishStatus !== 'published'
  if (filter === 'scheduled') return project.publishStatus === 'scheduled'
  if (filter === 'published') return project.publishStatus === 'published'
  if (filter === 'sponsored') return Boolean(project.sponsor && project.sponsor.enabled)
  return true
}

function fmMatchSearch(project, query) {
  if (!query) return true
  const text = query.trim().toLowerCase()
  if (!text) return true
  const stageName = T('stage.' + project.stage)
  const haystack = [
    project.title,
    project.folder,
    project.date,
    project.stages.topic.question,
    project.stages.topic.event,
    stageName,
    project.episodeNo ? String(project.episodeNo) : '',
    (project.platforms || []).join(' '),
  ]
    .join(' ')
    .toLowerCase()
  return haystack.includes(text)
}

function ProjectList({ store }) {
  const projects = (store.state && store.state.projects) || []
  const visible = projects
    .filter((project) => fmFilterProject(project, store.filter) && fmMatchSearch(project, store.search))
    .slice()
    .sort((a, b) => {
      const da = a.date || ''
      const db = b.date || ''
      if (da && db && da !== db) return da < db ? 1 : -1
      if (da && !db) return -1
      if (!da && db) return 1
      return (b.episodeNo || 0) - (a.episodeNo || 0)
    })

  return h(
    'div',
    { className: 'fm-list' },
    h(
      'div',
      { className: 'fm-list-head' },
      h(
        'div',
        { className: 'fm-search' },
        h(Icon, { name: 'search', size: 15 }),
        h('input', {
          className: 'fm-search-input',
          value: store.search,
          placeholder: T('list.search'),
          onChange: (event) => store.setSearch(event.target.value),
          'aria-label': T('list.search'),
        }),
        store.search
          ? h(IconBtn, { icon: 'close', size: 13, title: T('action.close'), onClick: () => store.setSearch('') })
          : null,
      ),
      h(
        'div',
        { className: 'fm-filters' },
        FM_FILTERS.map((filter) =>
          h(
            Chip,
            {
              key: filter.id,
              active: store.filter === filter.id,
              onClick: () => store.setFilter(filter.id),
            },
            T(filter.key),
          ),
        ),
        h('span', { className: 'fm-list-count' }, T('list.count', { n: visible.length })),
      ),
    ),
    h(
      'div',
      { className: 'fm-list-body' },
      projects.length === 0
        ? h(EmptyState, {
            title: T('list.empty.title'),
            body: T('list.empty.body'),
            actions: h(
              'div',
              { className: 'fm-empty-btns' },
              h(Btn, { variant: 'primary', icon: 'import', onClick: () => store.openDialog({ type: 'import' }) }, T('list.empty.import')),
              h(Btn, { icon: 'plus', onClick: () => store.openDialog({ type: 'new' }) }, T('list.empty.new')),
            ),
          })
        : visible.length === 0
          ? h('div', { className: 'fm-list-none' }, T('list.noMatch'))
          : visible.map((project) => h(ProjectRow, { key: project.id, project, store })),
    ),
  )
}

function ProjectRow({ project, store }) {
  const progress = fmProjectProgress(project)
  const active = store.selectedId === project.id
  const classes = ['fm-row']
  if (active) classes.push('is-active')
  if (project.publishStatus === 'published') classes.push('is-published')
  const remove = (event) => {
    if (event && event.stopPropagation) event.stopPropagation()
    fmConfirm(store, T('detail.deleteConfirm', { title: project.title || T('misc.untitled') }), () =>
      store.deleteProject(project.id),
    )
  }
  return h(
    'div',
    {
      role: 'button',
      tabIndex: 0,
      className: classes.join(' '),
      onClick: () => store.select(project.id),
      onKeyDown: (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          store.select(project.id)
        }
      },
      title: project.title || T('misc.untitled'),
    },
    h(
      'span',
      { className: 'fm-row-top' },
      h(
        'span',
        { className: 'fm-row-title' },
        project.title || T('misc.untitled'),
        project.sponsor && project.sponsor.enabled ? h('em', { className: 'fm-tag fm-tag-warn' }, T('list.sponsor')) : null,
      ),
      project.date ? h('span', { className: 'fm-row-date' }, fmFormatDay(project.date)) : null,
    ),
    h(
      'span',
      { className: 'fm-row-bottom' },
      h(
        'span',
        { className: 'fm-row-stage' },
        project.episodeNo ? `#${project.episodeNo} · ` : '',
        T('stage.' + project.stage),
      ),
      h(ProgressDots, { done: project.done, total: progress.total, activeId: project.stage }),
    ),
    h(
      'span',
      { className: 'fm-row-actions' },
      h(IconBtn, {
        icon: 'trash',
        size: 13,
        danger: true,
        title: T('list.delete'),
        onClick: remove,
      }),
    ),
  )
}

/* ---------------- 新建一期 ---------------- */

function NewProjectDialog({ store }) {
  const [title, setTitle] = useState('')
  const [date, setDate] = useState(fmTodayKey())
  const [folder, setFolder] = useState('')
  const [platforms, setPlatforms] = useState(['B站'])
  const [picking, setPicking] = useState(false)

  const togglePlatform = (platform) => {
    setPlatforms((current) =>
      current.includes(platform) ? current.filter((p) => p !== platform) : current.concat(platform),
    )
  }

  const pick = async () => {
    setPicking(true)
    const path = await store.pickFolder()
    setPicking(false)
    if (path) setFolder(path)
    else store.toast({ text: T('toast.unsupported'), kind: 'warn' })
  }

  const create = () => {
    if (!title.trim()) {
      store.toast({ text: T('new.invalid'), kind: 'warn' })
      return
    }
    const project = fmNewProject({ title: title.trim(), date, folder: folder.trim(), platforms })
    store.addProject(project)
    store.closeDialog()
    store.toast({ text: T('action.new') + '：' + project.title, kind: 'success' })
  }

  return h(
    Modal,
    {
      title: T('new.title'),
      onClose: () => store.closeDialog(),
      footer: h(
        'div',
        { className: 'fm-modal-actions' },
        h(Btn, { onClick: () => store.closeDialog() }, T('action.cancel')),
        h(Btn, { variant: 'primary', onClick: create }, T('new.create')),
      ),
    },
    h(
      'div',
      { className: 'fm-form' },
      h(Field, { label: T('new.titleField') }, h(Input, { value: title, onChange: setTitle, placeholder: T('new.titlePh'), autoFocus: true })),
      h(Field, { label: T('new.date') }, h(Input, { type: 'date', value: date, onChange: setDate })),
      h(
        Field,
        { label: T('new.platforms') },
        h(
          'div',
          { className: 'fm-chips' },
          FM_PLATFORMS.map((platform) =>
            h(Chip, { key: platform, active: platforms.includes(platform), onClick: () => togglePlatform(platform) }, platform),
          ),
        ),
      ),
      h(
        Field,
        { label: T('new.folder'), hint: T('detail.scanHint') },
        h(
          'div',
          { className: 'fm-inline' },
          h(Input, { value: folder, onChange: setFolder, placeholder: 'D:\\视频\\20261114 标题' }),
          h(Btn, { icon: 'folder', disabled: picking, onClick: pick }, picking ? '…' : T('action.pickFolder')),
        ),
      ),
    ),
  )
}

/* ---------------- 扫描导入 ---------------- */

function ImportDialog({ store }) {
  const scan = store.scan
  const roots = (store.state && store.state.meta.roots) || []
  const [root, setRoot] = useState(scan.root || roots[0] || '')
  const importedFolders = new Set(((store.state && store.state.projects) || []).map((p) => (p.folder || '').toLowerCase()))
  const available = (scan.episodes || []).filter((ep) => !importedFolders.has(String(ep.path || '').toLowerCase()))
  const selectedCount = Object.keys(scan.selected || {}).filter((path) => scan.selected[path]).length

  const startScan = () => {
    const target = root.trim()
    if (!target) return
    if (!roots.includes(target)) {
      store.update('roots', (draft) => {
        if (!draft.meta.roots.includes(target)) draft.meta.roots.push(target)
      })
    }
    store.scanRoot(target)
  }

  const confirm = () => {
    const count = store.importSelected()
    if (count) store.toast({ text: T('toast.imported', { n: count }), kind: 'success' })
    store.closeDialog()
  }

  return h(
    Modal,
    {
      title: T('import.title'),
      wide: true,
      onClose: () => store.closeDialog(),
      footer: h(
        'div',
        { className: 'fm-modal-actions' },
        h('span', { className: 'fm-modal-note' }, T('import.selected', { n: selectedCount })),
        h(Btn, { onClick: () => store.closeDialog() }, T('action.cancel')),
        h(Btn, { variant: 'primary', icon: 'import', disabled: scan.loading || selectedCount === 0, onClick: confirm }, T('import.confirm')),
      ),
    },
    h(
      'div',
      { className: 'fm-import' },
      h(
        'div',
        { className: 'fm-import-bar' },
        h(
          'div',
          { className: 'fm-inline fm-inline-grow' },
          h(Input, { value: root, onChange: setRoot, placeholder: 'D:\\视频', autoFocus: true }),
          h(Btn, { variant: 'primary', icon: 'refresh', disabled: scan.loading, onClick: startScan }, scan.loading ? T('import.scanning') : T('import.scan')),
        ),
      ),
      h('p', { className: 'fm-hint' }, T('import.hint')),
      scan.error ? h('div', { className: 'fm-alert' }, T('import.error', { msg: scan.error })) : null,
      scan.truncated ? h('p', { className: 'fm-hint' }, T('import.truncated')) : null,
      scan.errors && scan.errors.length
        ? h('p', { className: 'fm-hint' }, T('import.errors', { n: scan.errors.length }))
        : null,
      scan.episodes && scan.episodes.length
        ? h(
            'div',
            { className: 'fm-import-tools' },
            h(Btn, { size: 'sm', onClick: () => store.selectScanEpisodes('recent') }, T('import.selectRecent')),
            h(Btn, { size: 'sm', onClick: () => store.selectScanEpisodes('all') }, T('import.selectAll')),
            h(Btn, { size: 'sm', onClick: () => store.selectScanEpisodes('none') }, T('import.selectNone')),
            h('span', { className: 'fm-hint' }, T('import.episodes') + ' ' + scan.episodes.length),
          )
        : null,
      h(
        'div',
        { className: 'fm-import-list' },
        scan.loading
          ? h('div', { className: 'fm-import-loading' }, T('import.scanning'))
          : scan.episodes && scan.episodes.length === 0 && scan.root
            ? h('div', { className: 'fm-import-loading' }, T('import.empty'))
            : scan.episodes.map((episode) => {
                const imported = importedFolders.has(String(episode.path || '').toLowerCase())
                const checked = Boolean(scan.selected && scan.selected[episode.path])
                const counts = episode.counts || {}
                return h(
                  'label',
                  {
                    key: episode.path,
                    className: 'fm-import-row' + (imported ? ' is-imported' : '') + (checked ? ' is-checked' : ''),
                  },
                  h('input', {
                    type: 'checkbox',
                    checked: checked,
                    disabled: imported,
                    onChange: () => store.toggleScanEpisode(episode.path),
                  }),
                  h(
                    'span',
                    { className: 'fm-import-main' },
                    h(
                      'span',
                      { className: 'fm-import-title' },
                      episode.title || episode.name,
                      episode.date ? h('em', { className: 'fm-import-date' }, fmFormatFullDay(episode.date)) : null,
                    ),
                    h(
                      'span',
                      { className: 'fm-import-meta' },
                      T('import.files', {
                        i: counts['图片素材'] || 0,
                        v: counts['视频素材'] || 0,
                        a: counts['音频素材'] || 0,
                        d: counts['文案素材'] || 0,
                      }),
                    ),
                    h(
                      'span',
                      { className: 'fm-import-tags' },
                      episode.hasXlsx ? h('em', { className: 'fm-tag' }, T('import.hasXlsx')) : null,
                      episode.hasMd ? h('em', { className: 'fm-tag' }, T('import.hasMd')) : null,
                      imported ? h('em', { className: 'fm-tag fm-tag-soft' }, T('import.exists')) : null,
                    ),
                  ),
                )
              }),
      ),
    ),
  )
}
