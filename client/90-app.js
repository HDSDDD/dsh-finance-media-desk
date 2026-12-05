/* 根组件、弹窗宿主、侧栏图标与客户端插件注册。 */

let fmStore = null
let fmLocaleSvc = null

function PanelIcon({ size, active }) {
  const px = size || 20
  return h(
    'svg',
    {
      width: px,
      height: px,
      viewBox: '0 0 36 36',
      'aria-hidden': true,
      style: { display: 'block', opacity: active ? 1 : 0.92 },
    },
    h('rect', { x: 4.5, y: 6.5, width: 27, height: 23, rx: 6, fill: '#2F6F7E' }),
    h('path', { d: 'M16.2 12.8 L24.8 18 L16.2 23.2 Z', fill: '#F3EBDD' }),
    h('rect', { x: 7.8, y: 22.4, width: 2.2, height: 3.6, rx: 1, fill: '#F2B24B' }),
    h('rect', { x: 11.1, y: 20.2, width: 2.2, height: 5.8, rx: 1, fill: '#F2B24B' }),
    h('rect', { x: 14.4, y: 17.8, width: 2.2, height: 8.2, rx: 1, fill: '#F2B24B' }),
  )
}

function SaveState({ store }) {
  const status = store.saveStatus
  if (status === 'conflict') {
    return h('span', { className: 'fm-save is-error' }, T('save.conflictTitle'))
  }
  if (status === 'error') {
    return h(
      Btn,
      { size: 'sm', variant: 'danger', icon: 'refresh', onClick: () => store.flush() },
      T('save.error'),
    )
  }
  if (store.offline) {
    return h(
      Btn,
      { size: 'sm', variant: 'danger', icon: 'refresh', onClick: () => store.retryLoad() },
      T('save.reconnect'),
    )
  }
  const text =
    status === 'saving' ? T('save.saving') : status === 'pending' ? T('save.pending') : T('save.saved')
  return h(
    'span',
    { className: 'fm-save' + (status === 'saving' ? ' is-saving' : '') },
    h('i', { className: 'fm-save-dot' }),
    text,
    status === 'saved' && store.savedAt ? h('em', { className: 'fm-save-time' }, fmFormatTime(store.savedAt)) : null,
  )
}

function Header({ store }) {
  const views = [
    { id: 'projects', icon: 'projects', key: 'view.projects' },
    { id: 'board', icon: 'boardView', key: 'view.board' },
    { id: 'schedule', icon: 'calendar', key: 'view.schedule' },
  ]
  return h(
    'header',
    { className: 'fm-header' },
    h(
      'div',
      { className: 'fm-brand' },
      h('span', { className: 'fm-logo' }, h(PanelIcon, { size: 30 })),
      h(
        'div',
        { className: 'fm-brand-text' },
        h('h1', { className: 'fm-brand-title' }, T('app.title')),
        h('p', { className: 'fm-brand-sub' }, T('app.subtitle')),
      ),
    ),
    h(
      'div',
      { className: 'fm-view-tabs', role: 'tablist' },
      views.map((view) =>
        h(
          'button',
          {
            key: view.id,
            type: 'button',
            role: 'tab',
            'aria-selected': store.view === view.id,
            className: 'fm-view-tab' + (store.view === view.id ? ' is-active' : ''),
            onClick: () => store.setView(view.id),
          },
          h(Icon, { name: view.icon, size: 15 }),
          h('span', null, T(view.key)),
        ),
      ),
    ),
    h(
      'div',
      { className: 'fm-header-right' },
      h(SaveState, { store }),
      h(IconBtn, {
        icon: 'undo',
        title: T('action.undo'),
        disabled: !store.loaded || store.undoStack.length === 0,
        onClick: () => store.undo(),
      }),
      h(IconBtn, {
        icon: 'redo',
        title: T('action.redo'),
        disabled: !store.loaded || store.redoStack.length === 0,
        onClick: () => store.redo(),
      }),
      h(
        Btn,
        {
          variant: 'primary',
          icon: 'plus',
          disabled: !store.loaded,
          onClick: () => store.openDialog({ type: 'new' }),
        },
        T('action.new'),
      ),
      h(
        Btn,
        { icon: 'import', disabled: !store.loaded, onClick: () => store.openDialog({ type: 'import' }) },
        T('action.import'),
      ),
    ),
  )
}

function ConfirmDialog({ store }) {
  const dialog = store.dialog || {}
  const run = () => {
    const action = dialog.onConfirm
    store.closeDialog()
    if (typeof action === 'function') action()
  }
  return h(
    Modal,
    {
      title: T('action.confirm'),
      onClose: () => store.closeDialog(),
      footer: h(
        'div',
        { className: 'fm-modal-actions' },
        h(Btn, { onClick: () => store.closeDialog() }, T('action.cancel')),
        h(Btn, { variant: 'danger', onClick: run }, T('action.confirm')),
      ),
    },
    h('p', { className: 'fm-confirm-text' }, dialog.text || ''),
  )
}

function VersionDialog({ store }) {
  const dialog = store.dialog || {}
  const projectId = dialog.projectId
  const versions = store.versions
  const [label, setLabel] = useState('')
  const [pending, setPending] = useState(null)

  const save = () => {
    store.saveVersion(projectId, label.trim() || T('versions.defaultLabel'))
    setLabel('')
  }

  const restore = (id) => {
    if (pending !== id) {
      setPending(id)
      return
    }
    setPending(null)
    store.restoreVersion(projectId, id)
  }

  return h(
    Modal,
    {
      title: T('versions.title'),
      wide: true,
      onClose: () => store.closeDialog(),
      footer: h(
        'div',
        { className: 'fm-modal-actions' },
        h(Btn, { onClick: () => store.closeDialog() }, T('action.close')),
      ),
    },
    h(
      'div',
      { className: 'fm-versions' },
      h(
        'div',
        { className: 'fm-versions-save' },
        h(Input, { value: label, placeholder: T('versions.labelPh'), onChange: setLabel, autoFocus: true }),
        h(
          Btn,
          { variant: 'primary', icon: 'archive', disabled: versions.saving, onClick: save },
          versions.saving ? '…' : T('versions.save'),
        ),
      ),
      versions.loading
        ? h('p', { className: 'fm-hint' }, T('versions.loading'))
        : versions.error
          ? h('p', { className: 'fm-alert' }, versions.error)
          : versions.list.length === 0
            ? h('p', { className: 'fm-hint' }, T('versions.empty'))
            : h(
                'div',
                { className: 'fm-version-list' },
                versions.list.map((version) =>
                  h(
                    'div',
                    { className: 'fm-version', key: version.id },
                    h(
                      'div',
                      { className: 'fm-version-main' },
                      h('strong', { className: 'fm-version-label' }, version.label || T('versions.defaultLabel')),
                      h(
                        'span',
                        { className: 'fm-version-meta' },
                        T('versions.at', { time: fmFormatDateTime(version.at) }),
                        version.bytes ? ' · ' + T('versions.size', { n: Math.max(1, Math.round(version.bytes / 1024)) }) : '',
                      ),
                    ),
                    h(
                      Btn,
                      {
                        size: 'sm',
                        variant: pending === version.id ? 'danger' : 'subtle',
                        icon: 'undo',
                        onClick: () => restore(version.id),
                      },
                      pending === version.id ? T('versions.restoreConfirm', { label: version.label || T('versions.defaultLabel') }) : T('versions.restore'),
                    ),
                  ),
                ),
              ),
    ),
  )
}

function DialogHost({ store }) {
  const dialog = store.dialog
  if (!dialog) return null
  if (dialog.type === 'new') return h(NewProjectDialog, { store })
  if (dialog.type === 'import') return h(ImportDialog, { store })
  if (dialog.type === 'versions') return h(VersionDialog, { store })
  if (dialog.type === 'confirm') return h(ConfirmDialog, { store })
  return null
}

function Workbench() {
  useLocaleTick(fmLocaleSvc)
  const store = fmStore
  useSyncExternalStore(store.subscribe, store.getTick)
  useEffect(() => {
    store.init()
  }, [])
  useEffect(() => {
    const onKey = (event) => {
      if (!(event.metaKey || event.ctrlKey) || String(event.key).toLowerCase() !== 'z') return
      const tag = (event.target && event.target.tagName ? event.target.tagName : '').toLowerCase()
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || (event.target && event.target.isContentEditable)) {
        return
      }
      event.preventDefault()
      if (event.shiftKey) store.redo()
      else store.undo()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const children = []
  children.push(h(Header, { key: 'header', store }))
  if (!store.loaded) {
    children.push(
      h(
        'div',
        { className: 'fm-loading', key: 'loading' },
        h('i', { className: 'fm-spinner' }),
        h('span', null, T('misc.loading')),
      ),
    )
  } else {
    if (store.offline) {
      children.push(
        h(
          'div',
          { key: 'offline', className: 'fm-offline' },
          h('span', { className: 'fm-offline-text' }, T('misc.offline')),
          h(
            Btn,
            { size: 'sm', icon: 'refresh', onClick: () => store.retryLoad() },
            T('save.reconnect'),
          ),
        ),
      )
    }
    if (store.conflict) {
      children.push(
        h(
          'div',
          { key: 'conflict', className: 'fm-conflict' },
          h(
            'div',
            { className: 'fm-conflict-text' },
            h('strong', null, T('save.conflictTitle')),
            h('span', null, T('save.conflictHint')),
          ),
          h(Btn, { size: 'sm', onClick: () => store.adoptServerVersion() }, T('save.loadServer')),
          h(Btn, { size: 'sm', variant: 'primary', onClick: () => store.overwriteWithLocal() }, T('save.useLocal')),
        ),
      )
    }
    children.push(
      h(
        'div',
        { className: 'fm-main', key: 'main' },
        store.view === 'projects'
          ? h('div', { className: 'fm-split' }, h(ProjectList, { store }), h(ProjectDetail, { store }))
          : store.view === 'board'
            ? h(BoardView, { store })
            : h(ScheduleView, { store }),
      ),
    )
  }
  children.push(h(DialogHost, { key: 'dialog', store }))
  children.push(h(Toast, { key: 'toast', toast: store.toastMessage }))

  return h('div', { className: 'fm-root' }, h('style', null, FM_STYLES), children)
}

/** 注册 zh / en 字典；同时覆盖当前激活语言 id，避免只注册 'zh' 而激活的是 'zh-CN'。 */
function registerDictionaries(ctx) {
  const seen = new Set()
  const disposers = []
  let active = ''
  try {
    const snapshot = ctx.locale.getLocale()
    active = snapshot && snapshot.active ? String(snapshot.active) : ''
  } catch {
    active = ''
  }
  const ids = ['zh', 'zh-CN', 'zh-Hans', 'en', 'en-US']
  if (active) ids.unshift(active)
  for (const id of ids) {
    if (!id || seen.has(id)) continue
    seen.add(id)
    const dict = /^zh/i.test(id) ? FM_DICT.zh : FM_DICT.en
    try {
      disposers.push(ctx.locale.register(FM_NS, id, dict))
    } catch (err) {
      console.warn('[finance-media-desk] locale register skipped for', id, err)
    }
  }
  return () => {
    for (const dispose of disposers) {
      try {
        dispose()
      } catch {
        /* ignore */
      }
    }
  }
}

/** 客户端插件入口：注册字典、主面板页面与侧栏图标。 */
function apply(ctx) {
  fmLocaleSvc = ctx.locale
  T = ctx.locale.bind(FM_NS)
  ctx.effect(() => registerDictionaries(ctx), 'finance-media-desk: dictionaries')

  const uiWorkspace = ctx.get ? ctx.get('uiWorkspace') : null
  fmStore = fmCreateStore({ ui: uiWorkspace, ctx })

  ctx.slots.inject('main', () =>
    ctx.slots.register({ name: 'main', key: 'finance-media-desk' }, Workbench),
  )
  ctx.slots.inject('sidebar.panellist', () =>
    ctx.slots.register(
      {
        name: 'sidebar.panellist',
        id: 'finance-media-desk',
        order: 6,
        label: () => T('app.sidebar'),
      },
      PanelIcon,
    ),
  )

  try {
    const betterSidebar = ctx.get ? ctx.get('betterSidebar') : null
    if (betterSidebar && typeof betterSidebar.registerTab === 'function') {
      ctx.effect(
        () =>
          betterSidebar.registerTab({
            id: 'finance-media-desk:desk',
            title: () => T('app.sidebar'),
            description: () => T('app.subtitle'),
            icon: (size) => h(PanelIcon, { size }),
            order: 60,
            single: true,
            component: Workbench,
          }),
        'finance-media-desk: better-sidebar tab',
      )
    }
  } catch (err) {
    console.warn('[finance-media-desk] better-sidebar tab skipped:', err)
  }
}
