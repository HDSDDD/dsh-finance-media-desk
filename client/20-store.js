/* 客户端 store：载入/保存/撤销/选择/版本/扫描/导出。 */

const FM_API = 'finance-media-desk/api/'
const FM_CACHE_KEY = 'finance-media-desk:cache'

async function fmApi(path, options, timeoutMs) {
  const opts = options || {}
  const init = { method: opts.method || 'GET', headers: {} }
  if (opts.body !== undefined) {
    init.headers['content-type'] = 'application/json'
    init.body = JSON.stringify(opts.body)
  }
  let timer = null
  if (timeoutMs) {
    const controller = new AbortController()
    init.signal = controller.signal
    timer = setTimeout(() => controller.abort(), timeoutMs)
  }
  let res
  try {
    res = await fetch(FM_API + path, init)
  } catch (err) {
    if (err && err.name === 'AbortError') {
      const timeout = new Error('请求超时')
      timeout.status = 0
      throw timeout
    }
    throw err
  } finally {
    if (timer) clearTimeout(timer)
  }
  let data = {}
  try {
    data = await res.json()
  } catch {
    data = {}
  }
  if (!res.ok) {
    const error = new Error(data.error || `HTTP ${res.status}`)
    error.status = res.status
    error.data = data
    throw error
  }
  return data
}

/** 发给 Host 的文案子集：不把助手对话/思维链/messages 塞进每次配音/分镜请求。 */
function fmScriptInput(project) {
  const stages = (project && project.stages) || {}
  const source = stages.script && typeof stages.script === 'object' ? stages.script : {}
  return {
    targetMinutes: source.targetMinutes,
    notes: source.notes,
    // Host 的分镜/配音仍按 script.outline 读结构：这里把大纲阶段唯一的那份大纲映射过去。
    outline: stages.outline || { sections: [] },
    drafts: source.drafts,
    parts: source.parts,
  }
}

/** 通用 SSE 读取：event: xxx / data: {...}，兼容多行 data 与 CRLF；分镜生成用。 */
async function fmConsumeSse(res, onEvent) {
  if (!res.body || typeof res.body.getReader !== 'function') throw new Error('浏览器不支持流式响应')
  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  for (;;) {
    const read = await reader.read()
    if (read.done) break
    buffer += decoder.decode(read.value, { stream: true })
    let split = buffer.search(/\r?\n\r?\n/)
    while (split >= 0) {
      const block = buffer.slice(0, split)
      buffer = buffer.slice(split + (buffer[split] === '\r' ? 4 : 2))
      let event = 'message'
      const dataLines = []
      for (const line of block.split(/\r?\n/)) {
        if (line.startsWith('event:')) event = line.slice(6).trim()
        else if (line.startsWith('data:')) dataLines.push(line.slice(5).trimStart())
      }
      if (dataLines.length) {
        let data = {}
        try {
          data = JSON.parse(dataLines.join('\n'))
        } catch {
          data = { raw: dataLines.join('\n') }
        }
        onEvent(event, data)
      }
      split = buffer.search(/\r?\n\r?\n/)
    }
  }
}

function fmCopyText(text) {  const value = String(text || '')
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(value).catch(() => fmLegacyCopy(value))
  }
  return Promise.resolve(fmLegacyCopy(value))
}

function fmLegacyCopy(value) {
  try {
    const area = document.createElement('textarea')
    area.value = value
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    document.execCommand('copy')
    document.body.removeChild(area)
  } catch {
    /* ignore */
  }
}

function fmDownload(filename, text, type) {
  const blob = new Blob([text], { type: type || 'text/markdown;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  setTimeout(() => URL.revokeObjectURL(url), 3000)
}

/** ArrayBuffer → base64（分块，避免大文件爆栈）。 */
function fmBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  const chunk = 0x8000
  for (let index = 0; index < bytes.length; index += chunk) {
    binary += String.fromCharCode.apply(null, bytes.subarray(index, index + chunk))
  }
  return window.btoa(binary)
}

/** 浏览器 File → 上传载荷。 */
async function fmFilePayload(file) {
  const buffer = await file.arrayBuffer()
  return { fileName: file.name || '文件', dataBase64: fmBufferToBase64(buffer) }
}

function fmResearchQuery(projectId, folder) {
  const params = new URLSearchParams({ projectId })
  if (folder) params.set('folder', folder)
  return params.toString()
}

/** 期目录排序：能解析出日期的（真正的期）在前，日期新的在前；其余按名称。 */
function fmSortScanEpisodes(episodes) {
  return (episodes || []).slice().sort((a, b) => {
    const da = a.date || ''
    const db = b.date || ''
    if (da && db) return da < db ? 1 : da > db ? -1 : 0
    if (da) return -1
    if (db) return 1
    return String(a.name || '').localeCompare(String(b.name || ''), 'zh-CN')
  })
}

function fmReadCache() {
  try {
    const raw = window.localStorage.getItem(FM_CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed && parsed.state) return parsed
  } catch {
    /* ignore */
  }
  return null
}

function fmWriteCache(state, savedAt, dirty) {
  try {
    window.localStorage.setItem(FM_CACHE_KEY, JSON.stringify({ savedAt, dirty: Boolean(dirty), state }))
  } catch {
    /* 缓存写不进去（配额）时忽略，不阻塞主流程 */
  }
}

function fmCreateStore(env) {
  const services = env || {}
  let tick = 0
  let toastSeq = 0
  let saveTimer = null
  let cacheTimer = null
  let saveInFlight = false
  let saveQueued = false
  let lastTypingPush = 0
  let initStarted = false
  const listeners = new Set()

  const store = {
    tick: 0,
    state: null,
    revision: 0,
    savedAt: '',
    loaded: false,
    loading: true,
    loadError: '',
    offline: false,
    saveStatus: 'idle',
    saveError: '',
    view: 'projects',
    search: '',
    filter: 'all',
    selectedId: null,
    dialog: null,
    toastMessage: null,
    undoStack: [],
    redoStack: [],
    conflict: null,
    writable: true,
    cachedEdits: false,
    versions: { projectId: null, list: [], loading: false, saving: false, error: '' },
    scan: { open: false, root: '', loading: false, episodes: [], error: '', selected: {}, truncated: false },
    ai: {
      projectId: null,
      urls: '',
      brief: '',
      text: '',
      feedback: '',
      webSearch: true,
      searchQuery: '',
      viewRoundId: null,
      loading: false,
      error: '',
      sources: [],
      planLoading: false,
      planError: '',
      models: { loading: false, loaded: false, error: '', providers: [], defaultSelection: null },
      status: { checked: false, llm: false, web: false, webSearch: false, webFetch: false, model: '', unavailable: false, error: '' },
    },
    research: {
      projectId: null,
      tab: 'url',
      folder: null,
      folderLoading: false,
      materialLoading: false,
      materialError: '',
      materialNote: '',
      outlineLoading: false,
      outlineError: '',
      outlineFeedback: '',
      findingsLoading: false,
      findingsError: '',
      findingsReply: '',
      findingsWarnings: [],
      findingsConflicts: [],
      findingsGaps: [],
      findingsSelection: null,
      findingsDigestOnly: true,
      focusSectionId: '',
      webSearch: true,
      searchQuery: '',
      draftLoading: false,
      draftError: '',
      draftFeedback: '',
      draftWarnings: [],
      depth: 'normal',
      textModal: null,
      digesting: { running: false, code: '', done: 0, total: 0, error: '', cancelRequested: false },
      pinging: false,
    },
    outline: {
      projectId: null,
      loading: false,
      error: '',
      feedback: '',
      refLoading: false,
      refError: '',
      refDraft: null,
    },
    script: {
      projectId: null,
      context: { sectionId: '', loading: false, error: '', refs: [], stats: null, seq: 0, query: '' },
      assist: {
        running: false,
        sectionId: '',
        mode: '',
        question: '',
        auto: false,
        reasoning: '',
        text: '',
        error: '',
        startedAt: 0,
        refs: [],
        model: '',
        provider: '',
        promptVersion: '',
        usage: null,
        abort: null,
      },
      modelInfo: { loading: false, key: '', error: '', data: null },
    },
    voice: {
      projectId: null,
      script: null,
      loading: false,
      error: '',
      saving: false,
      saveNote: '',
    },
    board: {
      projectId: null,
      generating: false,
      progress: { done: 0, failed: 0, total: 0, current: '', sectionId: '' },
      failures: [],
      error: '',
      audit: null,
      auditLoading: false,
      auditError: '',
      auditAt: '',
      planSeq: 0,
      feedbackOpen: false,
      feedbackSectionId: '',
      feedback: '',
      granularity: 'normal',
      exporting: false,
      exportNote: '',
      abort: null,
    },
    uiService: services.ui || null,
    ctxRef: services.ctx || null,

    subscribe(fn) {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    getTick() {
      return store.tick
    },
    emit() {
      tick += 1
      store.tick = tick
      for (const fn of Array.from(listeners)) {
        try {
          fn()
        } catch (err) {
          console.warn('[finance-media-desk] listener failed', err)
        }
      }
    },

    /* ---------- 载入 ---------- */

    init() {
      if (initStarted) return
      initStarted = true
      store.load()
      window.addEventListener('beforeunload', store.onUnload)
    },

    onUnload() {
      if (saveTimer) {
        clearTimeout(saveTimer)
        saveTimer = null
      }
      if (cacheTimer) {
        clearTimeout(cacheTimer)
        cacheTimer = null
      }
      if (store.state) fmWriteCache(store.state, store.savedAt, store.cachedEdits)
      if (!store.state || !store.writable || store.saveStatus === 'saved' || store.saveStatus === 'idle') return
      try {
        store.state.ui = { view: store.view, projectId: store.selectedId }
        const body = JSON.stringify({ state: store.state, revision: store.revision })
        navigator.sendBeacon(FM_API + 'state', new Blob([body], { type: 'application/json' }))
      } catch {
        /* ignore */
      }
    },

    async load(options) {
      const keepLocal = Boolean(options && options.keepLocal) && Boolean(store.state)
      try {
        const data = await fmApi('state')
        if (keepLocal) {
          // 重新连接但保留本机未保存内容：只同步 revision，不覆盖本地 state
          store.revision = fmNum(data.revision)
          store.savedAt = data.savedAt || ''
        } else {
          store.state = fmNormalizeState(data.state)
          store.revision = fmNum(data.revision)
          store.savedAt = data.savedAt || ''
        }
        store.loading = false
        store.loaded = true
        store.loadError = ''
        store.offline = false
        store.writable = true
        store.conflict = null
        if (!keepLocal) store.cachedEdits = false
      } catch (err) {
        store.offline = true
        store.writable = false
        store.loadError = err.message || String(err)
        if (!keepLocal) {
          const cached = fmReadCache()
          store.state = fmNormalizeState(cached ? cached.state : null)
          store.revision = 0
          store.savedAt = cached ? cached.savedAt : ''
          store.cachedEdits = Boolean(cached && cached.dirty)
          store.saveStatus = store.cachedEdits ? 'offline' : 'error'
        }
        store.loading = false
        store.loaded = true
      }
      if (!keepLocal) {
        store.view = store.state.ui.view || 'projects'
        const wanted = store.state.ui.projectId
        store.selectedId = store.state.projects.some((p) => p.id === wanted)
          ? wanted
          : store.state.projects.length
            ? store.state.projects[0].id
            : null
      }
      store.emit()
    },

    /** 服务不可用后重新连接；本机有未保存内容时保留本地并覆盖服务器。 */
    async retryLoad() {
      const hadEdits = store.offline && store.cachedEdits
      await store.load({ keepLocal: hadEdits })
      if (store.offline) {
        store.toast({ text: T('save.offline'), kind: 'error' })
        return
      }
      if (hadEdits) {
        store.cachedEdits = false
        store.writable = true
        store.flush()
        store.toast({ text: T('save.overwriteWarning'), kind: 'warn' })
      }
    },

    /* ---------- 保存 ---------- */

    scheduleCache() {
      if (cacheTimer) clearTimeout(cacheTimer)
      cacheTimer = setTimeout(() => {
        cacheTimer = null
        if (store.state) fmWriteCache(store.state, store.savedAt, store.cachedEdits)
      }, 800)
    },

    scheduleSave() {
      if (!store.writable) {
        store.saveStatus = 'offline'
        store.cachedEdits = true
        store.scheduleCache()
        store.emit()
        return
      }
      store.saveStatus = 'pending'
      if (saveTimer) clearTimeout(saveTimer)
      saveTimer = setTimeout(() => {
        saveTimer = null
        store.flush()
      }, 600)
    },

    async flush() {
      if (!store.state || !store.writable) return
      if (saveInFlight) {
        saveQueued = true
        return
      }
      saveInFlight = true
      store.state.ui = { view: store.view, projectId: store.selectedId }
      store.state.updatedAt = fmNowIso()
      const payload = { state: store.state, revision: store.revision }
      store.saveStatus = 'saving'
      store.saveError = ''
      store.emit()
      try {
        const result = await fmApi('state', { method: 'POST', body: payload })
        store.revision = fmNum(result.revision)
        store.savedAt = result.savedAt || ''
        store.saveStatus = 'saved'
        store.offline = false
        store.cachedEdits = false
        fmWriteCache(store.state, store.savedAt, false)
      } catch (err) {
        if (err.status === 409 && err.data && err.data.state) {
          // 不静默覆盖：交给用户选择载入服务器版本或用本机覆盖
          store.conflict = {
            state: err.data.state,
            revision: fmNum(err.data.revision),
            savedAt: err.data.savedAt || '',
          }
          store.saveStatus = 'conflict'
          store.saveError = T('save.conflictTitle')
          fmWriteCache(store.state, store.savedAt, true)
          store.cachedEdits = true
        } else {
          store.saveStatus = 'error'
          store.saveError = err.message || String(err)
          store.offline = !err.status
          if (!err.status) {
            store.writable = false
            store.cachedEdits = true
            store.scheduleCache()
          }
        }
      } finally {
        saveInFlight = false
        store.emit()
        if (saveQueued) {
          saveQueued = false
          store.flush()
        }
      }
    },

    /** 409 后：放弃本机未保存改动，载入服务器最近版本。 */
    adoptServerVersion() {
      const conflict = store.conflict
      if (!conflict) return
      store.state = fmNormalizeState(conflict.state)
      store.revision = fmNum(conflict.revision)
      store.savedAt = conflict.savedAt || ''
      store.conflict = null
      store.saveStatus = 'saved'
      store.cachedEdits = false
      store.writable = true
      fmWriteCache(store.state, store.savedAt, false)
      const wanted = store.state.ui.projectId
      store.selectedId = store.state.projects.some((p) => p.id === wanted)
        ? wanted
        : store.state.projects.length
          ? store.state.projects[0].id
          : null
      store.toast({ text: T('save.loadServer'), kind: 'info' })
      store.emit()
    },

    /** 409 后：明确用本机内容覆盖服务器。 */
    overwriteWithLocal() {
      const conflict = store.conflict
      if (!conflict) return
      store.revision = fmNum(conflict.revision)
      store.conflict = null
      store.writable = true
      store.flush()
    },

    /* ---------- 修改 ---------- */

    pushUndo(label, beforeState) {
      store.undoStack.push({ label: label || '', state: beforeState })
      if (store.undoStack.length > 25) store.undoStack.shift()
      store.redoStack = []
    },

    /**
     * @param {string} label - 撤销入口上的说明；'typing' 表示连续输入（合并撤销点）。
     * @param {(draft: object) => void} mutate - 就地修改草稿。
     */
    update(label, mutate) {
      if (!store.state) return
      const before = store.state
      const draft = fmClone(before)
      mutate(draft)
      draft.updatedAt = fmNowIso()
      const isTyping = label === 'typing'
      const now = Date.now()
      if (!isTyping || now - lastTypingPush > 2000) {
        store.pushUndo(isTyping ? 'typing' : label, before)
        if (isTyping) lastTypingPush = now
      }
      store.state = draft
      store.scheduleSave()
      store.scheduleCache()
      store.emit()
    },

    updateProject(projectId, label, fn) {
      store.update(label, (draft) => {
        const project = draft.projects.find((p) => p.id === projectId)
        if (project) fn(project, draft)
      })
    },

    undo() {
      const entry = store.undoStack.pop()
      if (!entry) return
      store.redoStack.push({ label: entry.label, state: store.state })
      store.state = entry.state
      store.scheduleSave()
      store.toast({ text: T('action.undo'), kind: 'info' })
      store.emit()
    },

    redo() {
      const entry = store.redoStack.pop()
      if (!entry) return
      store.undoStack.push({ label: entry.label, state: store.state })
      store.state = entry.state
      store.scheduleSave()
      store.emit()
    },

    /* ---------- UI 状态 ---------- */

    setView(view) {
      if (store.view === view) return
      store.view = view
      store.scheduleSave()
      store.emit()
    },

    select(projectId) {
      store.selectedId = projectId
      store.scheduleSave()
      store.emit()
    },

    setSearch(text) {
      store.search = text
      store.emit()
    },

    setFilter(filter) {
      store.filter = filter
      store.emit()
    },

    openDialog(dialog) {
      store.dialog = dialog
      store.emit()
    },

    closeDialog() {
      store.dialog = null
      store.emit()
    },

    toast(input) {
      toastSeq += 1
      const seq = toastSeq
      const text = typeof input === 'string' ? input : input.text
      const kind = typeof input === 'string' ? 'info' : input.kind || 'info'
      store.toastMessage = { text, kind, seq }
      store.emit()
      setTimeout(() => {
        if (store.toastMessage && store.toastMessage.seq === seq) {
          store.toastMessage = null
          store.emit()
        }
      }, 2800)
    },

    /* ---------- 项目操作 ---------- */

    currentProject() {
      if (!store.state) return null
      return store.state.projects.find((p) => p.id === store.selectedId) || null
    },

    addProject(project) {
      store.update(T('action.new'), (draft) => {
        draft.projects.push(project)
        fmRenumber(draft.projects)
      })
      store.selectedId = project.id
      store.view = 'projects'
      store.emit()
    },

    deleteProject(projectId) {
      const index = store.state.projects.findIndex((p) => p.id === projectId)
      store.update(T('action.delete'), (draft) => {
        draft.projects = draft.projects.filter((p) => p.id !== projectId)
        fmRenumber(draft.projects)
      })
      if (store.selectedId === projectId) {
        const remaining = store.state.projects
        store.selectedId = remaining[Math.min(index, remaining.length - 1)]
          ? remaining[Math.min(index, remaining.length - 1)].id
          : null
      }
      store.emit()
      store.toast({ text: T('toast.deleted'), kind: 'info' })
    },

    duplicateProject(projectId) {
      const source = store.state.projects.find((p) => p.id === projectId)
      if (!source) return
      const copy = fmNormalizeProject(fmClone(source))
      copy.id = fmNewId('ep')
      copy.title = `${source.title}（副本）`
      copy.createdAt = fmNowIso()
      copy.updatedAt = fmNowIso()
      copy.done = {}
      copy.stage = 'topic'
      copy.publishStatus = 'draft'
      copy.publishAt = ''
      copy.folder = ''
      copy.folderScan = null
      store.addProject(copy)
      store.toast({ text: T('detail.duplicate'), kind: 'info' })
    },

    /* ---------- 目录扫描 ---------- */

    async scanRoot(root) {
      const target = String(root || '').trim()
      if (!target) return
      store.scan = { ...store.scan, root: target, loading: true, error: '' }
      store.emit()
      try {
        const data = await fmApi('scan/root', { method: 'POST', body: { root: target } })
        const episodes = fmSortScanEpisodes(Array.isArray(data.episodes) ? data.episodes : [])
        const imported = new Set(store.state.projects.map((p) => (p.folder || '').toLowerCase()))
        const available = episodes.filter((ep) => !imported.has(String(ep.path || '').toLowerCase()))
        const selected = {}
        available.slice(0, 10).forEach((ep) => {
          selected[ep.path] = true
        })
        store.scan = {
          open: true,
          root: target,
          loading: false,
          episodes,
          error: '',
          errors: Array.isArray(data.errors) ? data.errors : [],
          selected,
          truncated: Boolean(data.truncated),
        }
      } catch (err) {
        store.scan = { ...store.scan, loading: false, error: err.message || String(err) }
      }
      store.emit()
    },

    toggleScanEpisode(path) {
      const selected = { ...store.scan.selected }
      if (selected[path]) delete selected[path]
      else selected[path] = true
      store.scan = { ...store.scan, selected }
      store.emit()
    },

    selectScanEpisodes(mode) {
      const imported = new Set(store.state.projects.map((p) => (p.folder || '').toLowerCase()))
      const available = fmSortScanEpisodes(store.scan.episodes).filter(
        (ep) => !imported.has(String(ep.path || '').toLowerCase()),
      )
      const selected = {}
      if (mode === 'all') available.forEach((ep) => (selected[ep.path] = true))
      else if (mode === 'recent') available.slice(0, 10).forEach((ep) => (selected[ep.path] = true))
      store.scan = { ...store.scan, selected }
      store.emit()
    },

    importSelected() {
      const paths = Object.keys(store.scan.selected).filter((p) => store.scan.selected[p])
      if (!paths.length) return 0
      const episodes = paths
        .map((path) => store.scan.episodes.find((ep) => ep.path === path))
        .filter(Boolean)
      const created = []
      for (const ep of episodes) {
        const project = fmNewProject({
          title: ep.title || ep.name,
          date: ep.date || '',
          folder: ep.path,
        })
        project.folderScan = {
          at: fmNowIso(),
          name: ep.name,
          date: ep.date || '',
          counts: ep.counts || {},
          hasXlsx: Boolean(ep.hasXlsx),
          hasMd: Boolean(ep.hasMd),
          docs: [],
          subdirs: [],
          errors: [],
        }
        project.stage = ep.hasXlsx ? 'script' : ep.hasMd ? 'research' : 'topic'
        created.push(project)
      }
      store.update(T('import.confirm'), (draft) => {
        for (const project of created) draft.projects.push(project)
        fmRenumber(draft.projects)
      })
      store.scan = { open: false, root: store.scan.root, loading: false, episodes: [], error: '', selected: {}, truncated: false }
      if (created.length) store.selectedId = created[0].id
      store.view = 'projects'
      store.emit()
      return created.length
    },

    async scanProjectFolder(projectId) {
      const project = store.state.projects.find((p) => p.id === projectId)
      if (!project || !project.folder) return
      try {
        const data = await fmApi('scan/folder', { method: 'POST', body: { path: project.folder } })
        store.updateProject(projectId, T('detail.folder.scan'), (draft) => {
          draft.folderScan = {
            at: fmNowIso(),
            name: data.name || '',
            date: data.date || '',
            dirs: data.dirs || {},
            docs: Array.isArray(data.docs) ? data.docs.slice(0, 60) : [],
            subdirs: Array.isArray(data.subdirs) ? data.subdirs.slice(0, 40) : [],
            errors: Array.isArray(data.errors) ? data.errors : [],
          }
        })
        store.toast({ text: T('toast.scanned'), kind: 'info' })
      } catch (err) {
        store.updateProject(projectId, T('detail.folder.scan'), (draft) => {
          draft.folderScan = { ...(draft.folderScan || {}), error: err.message || String(err) }
        })
        store.toast({ text: T('toast.error', { msg: err.message || String(err) }), kind: 'error' })
      }
    },

    /* ---------- AI 选题助手（多轮迭代） ---------- */

    setAiInput(field, value) {
      if (!['urls', 'brief', 'text', 'feedback', 'searchQuery'].includes(field)) return
      store.ai = { ...store.ai, [field]: value }
      store.emit()
    },

    setAiWebSearch(enabled) {
      store.ai = { ...store.ai, webSearch: Boolean(enabled) }
      store.emit()
    },

    setAiRound(roundId) {
      store.ai = { ...store.ai, viewRoundId: roundId || null }
      store.emit()
    },

    /** 工作台自己的模型选择（只影响插件 AI，不改 DSH 聊天默认模型）。 */
    setAiModel(provider, model) {
      const next = { provider: provider || '', model: model || '' }
      store.update(T('ai.model'), (draft) => {
        draft.meta.ai = next
      })
      // 切换模型时清掉旧的模型报错，并让正在跑的摘要队列在下一份前停下（当前请求无法中断）
      const digesting = store.research && store.research.digesting
      store.setResearch({
        materialError: '',
        outlineError: '',
        findingsError: '',
        draftError: '',
        ...(digesting && digesting.running ? { digesting: { ...digesting, cancelRequested: true } } : {}),
      })
      store.setScript({
        outlineError: '',
        assist: { ...store.script.assist, error: '' },
      })
      store.toast({ text: T('ai.modelChanged'), kind: 'success' })
    },

    async refreshAiModels() {
      if (store.ai.models.loading) return
      store.ai = { ...store.ai, models: { ...store.ai.models, loading: true, error: '' } }
      store.emit()
      try {
        const data = await fmApi('ai/models', undefined, 9000)
        store.ai = {
          ...store.ai,
          models: {
            loading: false,
            loaded: true,
            error: data.error || '',
            providers: Array.isArray(data.providers) ? data.providers : [],
            defaultSelection: data.default || null,
          },
        }
      } catch (err) {
        store.ai = {
          ...store.ai,
          models: { ...store.ai.models, loading: false, error: err.message || String(err) },
        }
      }
      store.emit()
    },

    aiSelection() {
      const metaAi = store.state && store.state.meta ? store.state.meta.ai : null
      if (metaAi && metaAi.provider && metaAi.model) return { provider: metaAi.provider, model: metaAi.model }
      return { provider: '', model: '' }
    },

    /** 模型连通性测试：同时验证「结构化提交（工具调用）」这条路是否可用。 */
    async pingAiModel() {
      if (store.research.pinging) return
      store.setResearch({ pinging: true })
      try {
        const data = await fmApi('ai/ping', {
          method: 'POST',
          body: { selection: store.aiSelection(), tool: true },
        }, 45000)
        const model = `${data.provider}/${data.model}`
        if (data.ok && data.toolUsed) {
          store.toast({ text: T('research.pingToolOk', { model, ms: data.elapsedMs || 0 }), kind: 'success' })
        } else if (data.ok) {
          store.toast({
            text: T('research.pingToolWarn', { model }),
            kind: 'warn',
            duration: 9000,
          })
        } else {
          store.toast({ text: T('research.pingFail', { msg: data.error || '未知错误' }), kind: 'error' })
        }
      } catch (err) {
        store.toast({ text: T('research.pingFail', { msg: err.message || String(err) }), kind: 'error' })
      }
      store.setResearch({ pinging: false })
    },

    async refreshAiStatus() {      try {
        const data = await fmApi('ai/status', undefined, 6000)
        store.ai = {
          ...store.ai,
          status: {
            checked: true,
            llm: Boolean(data.llm),
            web: Boolean(data.web),
            webSearch: Boolean(data.webSearch),
            webFetch: Boolean(data.webFetch),
            model: data.model || '',
            unavailable: false,
            error: '',
          },
        }
      } catch (err) {
        store.ai = {
          ...store.ai,
          status: {
            checked: true,
            llm: false,
            web: false,
            webSearch: false,
            webFetch: false,
            model: '',
            unavailable: err.status === 404,
            error: err.message || String(err),
          },
        }
      }
      store.emit()
    },

    /**
     * 选题分析。
     * @param {string} projectId
     * @param {'fresh'|'refine'} [mode] - refine 时带上上一版与创作者反馈
     */
    async analyzeTopics(projectId, mode) {
      if (store.ai.loading) return
      const refine = mode === 'refine'
      const urls = store.ai.urls
        .split(/\s+/)
        .map((row) => row.trim())
        .filter(Boolean)
      const text = store.ai.text.trim()
      const feedback = store.ai.feedback.trim()
      if (!refine && !urls.length && !text) {
        store.toast({ text: T('ai.noInput'), kind: 'warn' })
        return
      }
      if (refine && !feedback) {
        store.toast({ text: T('ai.feedbackRequired'), kind: 'warn' })
        return
      }
      const project = store.state.projects.find((p) => p.id === projectId)
      if (!project) return
      const topicAi = project.stages.topic.ai || {}
      const rounds = Array.isArray(topicAi.rounds) ? topicAi.rounds : []
      // 以「当前查看的那一稿」为基线去改；没选就用最新一稿
      let base = null
      if (rounds.length) {
        base = rounds.find((round) => round.id === store.ai.viewRoundId) || rounds[rounds.length - 1]
      }
      const baseSuggestions = base ? base.suggestions || [] : topicAi.suggestions || []
      const baseRoundNo = base ? rounds.findIndex((round) => round.id === base.id) + 1 : 0
      store.ai = { ...store.ai, projectId, loading: true, error: '', sources: [] }
      store.emit()
      try {
        const data = await fmApi('ai/topic', {
          method: 'POST',
          body: {
            urls,
            text,
            brief: store.ai.brief.trim(),
            project: {
              title: project.title,
              topic: project.stages.topic.question || project.stages.topic.event,
            },
            projectId,
            previous: refine ? baseSuggestions : undefined,
            feedback: refine ? feedback : '',
            webSearch: Boolean(store.ai.webSearch),
            searchQuery: store.ai.searchQuery.trim(),
            selection: store.aiSelection(),
          },
        })
        const sources = Array.isArray(data.sources) ? data.sources : []
        const suggestions = Array.isArray(data.suggestions) ? data.suggestions : []
        const round = {
          id: fmNewId('ai'),
          at: data.at || fmNowIso(),
          model: data.model || '',
          promptVersion: data.promptVersion || '',
          mode: data.mode || (refine ? 'refine' : 'fresh'),
          feedback: refine ? feedback : '',
          baseRoundNo: refine ? baseRoundNo : 0,
          baseRoundId: refine && base ? base.id : '',
          reused: Boolean(data.materialsFromCache),
          search: data.search || null,
          sources,
          suggestions,
        }
        store.update(refine ? T('ai.refine') : T('ai.title'), (draft) => {
          const target = draft.projects.find((p) => p.id === projectId)
          if (!target) return
          const ai = target.stages.topic.ai
          const list = Array.isArray(ai.rounds) ? ai.rounds : []
          list.push(round)
          while (list.length > 10) list.shift()
          ai.rounds = list
          ai.at = round.at
          ai.model = round.model
          ai.promptVersion = round.promptVersion
          ai.sources = round.sources
          ai.suggestions = round.suggestions
        })
        store.ai = {
          ...store.ai,
          loading: false,
          error: '',
          sources,
          viewRoundId: round.id,
          feedback: refine ? '' : store.ai.feedback,
        }
        store.toast(
          data.selectionFallback
            ? { text: T('ai.modelFallback'), kind: 'warn' }
            : { text: T('ai.done', { n: suggestions.length }), kind: 'success' },
        )
      } catch (err) {
        const payload = err.data || {}
        store.ai = {
          ...store.ai,
          loading: false,
          error: err.message || String(err),
          sources: Array.isArray(payload.sources) ? payload.sources : [],
        }
        store.toast({ text: T('ai.error', { msg: err.message || String(err) }), kind: 'error' })
      }
      store.emit()
    },

    /** 把一条 AI 建议写回选题字段；mode='title' 只加标题候选。 */
    adoptSuggestion(projectId, suggestion, mode) {
      if (!suggestion) return
      const titles = [suggestion.title]
        .concat(Array.isArray(suggestion.titles) ? suggestion.titles : [])
        .map((row) => String(row || '').trim())
        .filter(Boolean)
      store.updateProject(projectId, mode === 'title' ? T('ai.adoptTitle') : T('ai.adopt'), (draft) => {
        const topic = draft.stages.topic
        const merged = []
        for (const title of titles.concat(topic.titleIdeas || [])) {
          if (title && !merged.includes(title)) merged.push(title)
        }
        topic.titleIdeas = merged
        if (mode === 'title') return
        if (suggestion.event) topic.event = suggestion.event
        if (suggestion.question) topic.question = suggestion.question
        if (suggestion.angle) topic.angle = suggestion.angle
        if (suggestion.hook) topic.hook = suggestion.hook
        if (suggestion.conclusion) topic.conclusion = suggestion.conclusion
        if (suggestion.risk) topic.riskNotes = suggestion.risk
      })
      store.toast({
        text: mode === 'title' ? T('ai.adoptedTitle') : T('ai.adopted'),
        kind: 'success',
      })
    },

    /* ---------- 研究阶段 ---------- */

    setResearch(patch) {
      store.research = { ...store.research, ...patch }
      store.emit()
    },

    researchProject(projectId) {
      if (!store.state) return null
      return store.state.projects.find((p) => p.id === projectId) || null
    },

    /** 批量把 Host 返回的资料补丁写回状态（修复扩展名、AI 整理等）。 */
    applyMaterialPatches(projectId, patches, label) {
      const rows = Array.isArray(patches) ? patches.filter((row) => row && row.id && row.patch) : []
      if (!rows.length) return
      store.updateProject(projectId, label || T('research.fixMaterials'), (draft) => {
        for (const row of rows) {
          const target = draft.stages.research.materials.find((item) => item.id === row.id)
          if (target) Object.assign(target, row.patch)
        }
      })
    },

    /** 本地研究目录概览（资料数、研究笔记文件）；顺手应用 Host 对旧文件的修复。 */
    async refreshResearchFolder(projectId) {
      const project = store.researchProject(projectId)
      if (!project) return
      store.setResearch({ projectId, folderLoading: true })
      try {
        const data = await fmApi(`research/folder?${fmResearchQuery(projectId, project.folder)}`, undefined, 30000)
        const repairs = Array.isArray(data.repairs) ? data.repairs : []
        if (repairs.length) {
          store.applyMaterialPatches(projectId, repairs)
          store.toast({ text: T('research.repaired', { n: repairs.length }), kind: 'info' })
        }
        store.setResearch({ projectId, folderLoading: false, folder: data })
        // 上次生成研究稿如果因页面刷新/宿主重载丢了 HTTP 回复：状态里没有稿，但期目录里已经写好了
        // `研究稿-rNN.md`。进入研究阶段时顺手恢复，避免用户白等几分钟。
        const current = store.researchProject(projectId)
        const hasDraft = current && String((current.stages.research.draft || {}).markdown || '').trim()
        if (!hasDraft) {
          try {
            const latest = await fmApi(
              `research/draft/latest?${fmResearchQuery(projectId, project.folder)}`,
              undefined,
              20000,
            )
            if (latest && latest.draft && String(latest.draft.markdown || '').trim()) {
              store.updateProject(projectId, T('research.draftRecovered'), (draft) => {
                const target = draft.stages.research
                if (String((target.draft || {}).markdown || '').trim()) return
                target.draft = { ...latest.draft, id: fmNewId('dr'), rounds: [] }
              })
              store.toast({ text: T('research.draftRecovered'), kind: 'info', duration: 9000 })
            }
          } catch {
            /* 恢复是尽力而为，失败不影响研究阶段 */
          }
        }
      } catch (err) {
        store.setResearch({
          projectId,
          folderLoading: false,
          folder: null,
          materialError: err.message || String(err),
        })
      }
    },

    /**
     * 丢资料：网页链接 / 摘抄段落 / 上传文件。文件先由 Host 落盘再抽正文。
     * @param {string} projectId
     * @param {{kind: 'url'|'excerpt'|'file', urls?: string[], text?: string, title?: string, files?: File[], note?: string, sectionIds?: string[]}} input
     */
    async addResearchMaterials(projectId, input) {
      const project = store.researchProject(projectId)
      if (!project) return false
      const research = project.stages.research
      const options = input || {}
      const body = {
        projectId,
        folder: project.folder,
        kind: options.kind,
        note: options.note || '',
        sectionIds: Array.isArray(options.sectionIds) ? options.sectionIds : [],
        materials: research.materials,
      }
      if (options.kind === 'url') body.urls = options.urls || []
      if (options.kind === 'excerpt') {
        body.text = options.text || ''
        body.title = options.title || ''
      }
      if (options.kind === 'file') {
        const files = Array.isArray(options.files) ? options.files : []
        const tooBig = files.filter((file) => Number(file.size) > 12 * 1024 * 1024)
        if (tooBig.length) {
          store.toast({
            text: T('research.fileTooBig', { names: tooBig.map((file) => file.name).join('、') }),
            kind: 'error',
          })
          return false
        }
        try {
          body.files = await Promise.all(files.map((file) => fmFilePayload(file)))
        } catch (err) {
          store.toast({ text: T('toast.error', { msg: err.message || String(err) }), kind: 'error' })
          return false
        }
      }
      store.setResearch({ projectId, materialLoading: true, materialError: '', materialNote: '' })
      try {
        const data = await fmApi('research/material', { method: 'POST', body }, 300000)
        const list = Array.isArray(data.materials) ? data.materials : []
        if (list.length) {
          store.updateProject(projectId, T('research.addMaterial'), (draft) => {
            const target = draft.stages.research.materials
            for (const material of list) {
              const index = target.findIndex((row) => row.id === material.id)
              if (index >= 0) target[index] = material
              else target.push(material)
            }
          })
        }
        const skipped = Array.isArray(data.skipped) ? data.skipped.length : 0
        const failed = Array.isArray(data.failed) ? data.failed : []
        const notes = []
        if (skipped) notes.push(T('research.materialSkipped', { n: skipped }))
        if (failed.length) notes.push(T('research.materialFailed', { n: failed.length }))
        store.setResearch({
          materialLoading: false,
          materialNote: notes.join('；'),
          materialError: failed.map((row) => `${row.fileName || row.url}：${row.error}`).join('；'),
          folder: data.folder || store.research.folder,
        })
        store.toast({
          text: list.length ? T('research.materialAdded', { n: list.length }) : T('research.materialNoop'),
          kind: list.length ? 'success' : 'warn',
        })
        const longOnes = list
          .filter(
            (row) => row.kind === 'file' && Number(row.chars) >= 20000 && (!row.digest || row.digest.status !== 'ok'),
          )
          .sort((a, b) => Number(a.chars) - Number(b.chars))
        if (longOnes.length) store.queueDigestMaterials(projectId, longOnes.map((row) => row.id))
        return list.length > 0
      } catch (err) {
        store.setResearch({ materialLoading: false, materialError: err.message || String(err) })
        store.toast({ text: T('toast.error', { msg: err.message || String(err) }), kind: 'error' })
        return false
      }
    },

    /** AI 整理资料：可读标题 / 一句话摘要 / 要点 / 来源性质 / 自动归类到研究大纲小节。 */
    async organizeResearchMaterials(projectId) {
      const project = store.researchProject(projectId)
      if (!project) return false
      const research = project.stages.research
      if (!research.materials.length) {
        store.toast({ text: T('research.organizeEmpty'), kind: 'warn' })
        return false
      }
      store.setResearch({ projectId, materialLoading: true, materialError: '', materialNote: '' })
      try {
        const data = await fmApi('research/organize', {
          method: 'POST',
          body: {
            projectId,
            folder: project.folder,
            topic: project.stages.topic,
            goal: research.goal,
            sections: research.outline.sections,
            materials: research.materials,
            selection: store.aiSelection(),
          },
        }, 300000)
        const updates = Array.isArray(data.updates) ? data.updates : []
        if (updates.length) {
          store.updateProject(projectId, T('research.organize'), (draft) => {
            for (const update of updates) {
              const row = draft.stages.research.materials.find((item) => item.id === update.id)
              if (row) Object.assign(row, update.patch)
            }
          })
        }
        store.setResearch({
          materialLoading: false,
          materialNote: data.reply || data.note || '',
        })
        store.toast({ text: T('research.organized', { n: updates.length }), kind: 'success' })
        return updates.length > 0
      } catch (err) {
        const payload = err.data || {}
        const detail = payload.detail ? `：${String(payload.detail).slice(0, 300)}` : ''
        store.setResearch({ materialLoading: false, materialError: `${err.message || String(err)}${detail}` })
        store.toast({ text: T('toast.error', { msg: err.message || String(err) }), kind: 'error' })
        return false
      }
    },

    /**
     * 给长资料生成摘要卡片（分段精读 + 归并）。逐个调用，界面显示进度。
     * @param {string} projectId
     * @param {string[]} materialIds
     */
    async digestMaterials(projectId, materialIds) {
      const ids = (Array.isArray(materialIds) ? materialIds : []).filter(Boolean)
      if (!ids.length) return 0
      if (store.research.digesting && store.research.digesting.running) {
        store.toast({ text: T('research.digestingBusy'), kind: 'warn' })
        return 0
      }
      const project = store.researchProject(projectId)
      if (!project) return 0
      let ok = 0
      let failed = 0
      let lastError = ''
      store.setResearch({
        projectId,
        digesting: { running: true, code: '', done: 0, total: ids.length, error: '', cancelRequested: false },
      })
      let cancelled = false
      for (let index = 0; index < ids.length; index += 1) {
        if (store.research.digesting && store.research.digesting.cancelRequested) {
          cancelled = true
          break
        }
        const id = ids[index]
        const current = store.researchProject(projectId)
        const material = current && current.stages.research.materials.find((row) => row.id === id)
        if (!material) {
          failed += 1
          continue
        }
        store.setResearch({ digesting: { ...store.research.digesting, code: material.code || '' } })
        try {
          const data = await fmApi('research/digest', {
            method: 'POST',
            body: {
              projectId,
              folder: project.folder,
              materials: current.stages.research.materials,
              materialIds: [id],
              goal: current.stages.research.goal,
              selection: store.aiSelection(),
            },
          }, 1800000)
          const result = (Array.isArray(data.results) ? data.results : [])[0]
          if (result && result.patch) {
            store.applyMaterialPatches(projectId, [{ id, patch: result.patch }])
            ok += 1
          } else {
            failed += 1
            if (result && result.error) lastError = result.error
          }
        } catch (err) {
          failed += 1
          lastError = err.message || String(err)
        }
        const nextDone = index + 1
        store.setResearch({
          digesting: { ...store.research.digesting, done: nextDone, ...(cancelled ? { cancelRequested: true } : {}) },
        })
        if (store.research.digesting && store.research.digesting.cancelRequested) {
          cancelled = true
          break
        }
      }
      if (cancelled && !lastError) lastError = T('research.digestCancelled')
      store.setResearch({
        projectId,
        digesting: {
          running: false,
          code: '',
          done: store.research.digesting.done || 0,
          total: ids.length,
          error: lastError,
          cancelRequested: false,
        },
      })
      store.toast({
        text: cancelled
          ? T('research.digestCancelled')
          : failed
            ? T('research.digestDoneFailed', { ok, failed })
            : T('research.digestDone', { n: ok }),
        kind: cancelled ? 'info' : failed ? 'warn' : 'success',
      })
      return ok
    },

    /** 上传后自动排队生成摘要；已有摘要任务在跑时等它结束。 */
    queueDigestMaterials(projectId, materialIds) {
      const ids = (Array.isArray(materialIds) ? materialIds : []).filter(Boolean)
      if (!ids.length) return
      if (store.research.digesting && store.research.digesting.running) {
        setTimeout(() => store.queueDigestMaterials(projectId, ids), 3000)
        return
      }
      store.digestMaterials(projectId, ids)
    },

    /** 给所有还没有摘要的长资料排队生成摘要。 */
    digestMissingMaterials(projectId) {
      const project = store.researchProject(projectId)
      if (!project) return Promise.resolve(0)
      const ids = project.stages.research.materials
        .filter((row) => Number(row.chars) >= 20000 && (!row.digest || row.digest.status !== 'ok'))
        // 小的先做，界面能更快看到进度；超大文件放最后
        .sort((a, b) => Number(a.chars) - Number(b.chars))
        .map((row) => row.id)
      if (!ids.length) {
        store.toast({ text: T('research.digestNothing'), kind: 'info' })
        return Promise.resolve(0)
      }
      return store.digestMaterials(projectId, ids)
    },

    /** 查看资料正文（本地文件优先，其次摘抄字段）。 */
    async openResearchText(projectId, material) {
      const project = store.researchProject(projectId)
      if (!project || !material) return
      store.setResearch({ textModal: { material, loading: true, content: '', error: '', path: '', chars: 0, digest: null } })
      try {
        const data = await fmApi('research/text', {
          method: 'POST',
          body: { projectId, folder: project.folder, material },
        }, 60000)
        if (data.material) store.applyMaterialPatches(projectId, [{ id: material.id, patch: data.material }])
        store.setResearch({
          textModal: {
            material,
            loading: false,
            content: data.text || '',
            error: data.note || '',
            path: data.path || '',
            chars: data.chars || 0,
            digest: data.digest || null,
          },
        })
      } catch (err) {
        store.setResearch({
          textModal: { material, loading: false, content: '', error: err.message || String(err), path: '', chars: 0 },
        })
      }
    },

    closeResearchText() {
      store.setResearch({ textModal: null })
    },

    async removeResearchMaterial(projectId, material) {
      const project = store.researchProject(projectId)
      if (!project || !material) return
      const remaining = project.stages.research.materials.filter((row) => row.id !== material.id)
      try {
        const data = await fmApi('research/remove', {
          method: 'POST',
          body: { projectId, folder: project.folder, material, materials: remaining },
        }, 40000)
        store.updateProject(projectId, T('research.removeMaterial'), (draft) => {
          draft.stages.research.materials = draft.stages.research.materials.filter((row) => row.id !== material.id)
        })
        store.toast({
          text: data.moved ? T('research.materialTrashed') : data.note || T('research.materialRemoved'),
          kind: 'success',
        })
      } catch (err) {
        store.toast({ text: T('toast.error', { msg: err.message || String(err) }), kind: 'error' })
      }
    },

    /** 生成 / 按反馈修订研究大纲。 */
    async generateResearchOutline(projectId, feedback) {
      const project = store.researchProject(projectId)
      if (!project) return false
      const research = project.stages.research
      const text = String(feedback || '').trim()
      if (text && !research.outline.sections.length) {
        store.toast({ text: T('research.outlineNeedFirst'), kind: 'warn' })
        return false
      }
      store.setResearch({ projectId, outlineLoading: true, outlineError: '' })
      try {
        const data = await fmApi('research/outline', {
          method: 'POST',
          body: {
            projectId,
            folder: project.folder,
            topic: project.stages.topic,
            goal: research.goal,
            sections: research.outline.sections,
            materials: research.materials,
            feedback: text,
            selection: store.aiSelection(),
          },
        }, 300000)
        const outline = data.outline || {}
        store.updateProject(projectId, text ? T('research.outlineRefine') : T('research.outline'), (draft) => {
          const target = draft.stages.research
          const previous = target.outline
          const rounds = Array.isArray(previous.rounds) ? previous.rounds.slice() : []
          rounds.push({
            id: fmNewId('ol'),
            at: data.at || '',
            model: data.model || '',
            promptVersion: data.promptVersion || '',
            feedback: text,
            baseRoundNo: rounds.length,
            mode: data.mode || (text ? 'refine' : 'fresh'),
            angles: Array.isArray(outline.angles) ? outline.angles : [],
            sections: Array.isArray(outline.sections) ? outline.sections : [],
            gaps: Array.isArray(outline.gaps) ? outline.gaps : [],
            reply: outline.reply || '',
            change: outline.change || '',
          })
          while (rounds.length > 8) rounds.shift()
          target.outline = {
            at: data.at || '',
            model: data.model || '',
            promptVersion: data.promptVersion || '',
            angles: Array.isArray(outline.angles) ? outline.angles : [],
            sections: Array.isArray(outline.sections) ? outline.sections : [],
            gaps: Array.isArray(outline.gaps) ? outline.gaps : [],
            reply: outline.reply || '',
            change: outline.change || '',
            rounds,
          }
        })
        store.setResearch({ outlineLoading: false, outlineFeedback: '' })
        store.toast({ text: T('research.outlineDone', { n: (outline.sections || []).length }), kind: 'success' })
        return true
      } catch (err) {
        store.setResearch({ outlineLoading: false, outlineError: err.message || String(err) })
        store.toast({ text: T('toast.error', { msg: err.message || String(err) }), kind: 'error' })
        return false
      }
    },

    /** 把大纲历史稿恢复为当前稿（当前稿自动进历史）。 */
    adoptOutlineRound(projectId, roundId) {
      const project = store.researchProject(projectId)
      if (!project) return
      const rounds = project.stages.research.outline.rounds || []
      const round = rounds.find((row) => row.id === roundId)
      if (!round) return
      const index = rounds.findIndex((row) => row.id === roundId) + 1
      store.updateProject(projectId, T('research.outlineRestore'), (draft) => {
        const outline = draft.stages.research.outline
        outline.angles = (round.angles || []).slice()
        outline.sections = fmClone(round.sections || [])
        outline.gaps = (round.gaps || []).slice()
        outline.reply = round.reply || ''
        outline.change = T('research.outlineRestored', { n: index })
      })
      store.toast({ text: T('research.outlineRestored', { n: index }), kind: 'success' })
    },

    /** 资料提炼：按小节从资料（＋可选联网补充）里抽结论和引用。 */
    async runResearchFindings(projectId, options) {
      const project = store.researchProject(projectId)
      if (!project) return false
      const research = project.stages.research
      if (!research.outline.sections.length) {
        store.toast({ text: T('research.needOutline'), kind: 'warn' })
        return false
      }
      const opts = options || {}
      store.setResearch({
        projectId,
        findingsLoading: true,
        findingsError: '',
        findingsReply: '',
        findingsWarnings: [],
        findingsConflicts: [],
        findingsGaps: [],
      })
      try {
        const data = await fmApi('research/findings', {
          method: 'POST',
          body: {
            projectId,
            folder: project.folder,
            topic: project.stages.topic,
            goal: research.goal,
            sections: research.outline.sections,
            materials: research.materials,
            findings: research.findings,
            focusSectionIds: Array.isArray(opts.focusSectionIds) ? opts.focusSectionIds : [],
            feedback: opts.feedback || '',
            webSearch: opts.webSearch !== false,
            digestOnly: store.research.findingsDigestOnly !== false,
            searchQuery: opts.searchQuery || '',
            selection: store.aiSelection(),
          },
        }, 360000)
        const addedMaterials = Array.isArray(data.materials) ? data.materials : []
        const findings = Array.isArray(data.findings) ? data.findings : []
        store.updateProject(projectId, T('research.findings'), (draft) => {
          const target = draft.stages.research
          if (addedMaterials.length) {
            for (const material of addedMaterials) {
              if (!target.materials.some((row) => row.id === material.id)) target.materials.push(material)
            }
          }
          const focus = new Set(Array.isArray(data.focusSectionIds) ? data.focusSectionIds : [])
          const kept = target.findings.filter((row) => !row.sectionId || !focus.has(row.sectionId))
          target.findings = kept.concat(findings)
          const gaps = Array.isArray(target.outline.gaps) ? target.outline.gaps.slice() : []
          for (const gap of Array.isArray(data.gaps) ? data.gaps : []) {
            if (!gaps.includes(gap)) gaps.push(gap)
          }
          target.outline.gaps = gaps.slice(0, 20)
          target.ai = {
            at: data.at || '',
            model: data.model || '',
            promptVersion: data.promptVersion || '',
            reply: data.reply || '',
          }
        })
        store.setResearch({
          findingsLoading: false,
          findingsReply: data.reply || '',
          findingsWarnings: Array.isArray(data.warnings) ? data.warnings : [],
          findingsConflicts: Array.isArray(data.conflicts) ? data.conflicts : [],
          findingsGaps: Array.isArray(data.gaps) ? data.gaps : [],
          findingsSelection: data.selection || null,
          folder: data.folder || store.research.folder,
        })
        store.toast({ text: T('research.findingsDone', { n: findings.length }), kind: 'success' })
        return true
      } catch (err) {
        const payload = err.data || {}
        const detail = payload.detail ? `：${String(payload.detail).slice(0, 300)}` : ''
        store.setResearch({
          findingsLoading: false,
          findingsError: `${err.message || String(err)}${detail}`,
          findingsWarnings: Array.isArray(payload.warnings) ? payload.warnings : [],
        })
        store.toast({ text: T('toast.error', { msg: err.message || String(err) }), kind: 'error' })
        return false
      }
    },

    updateResearchFinding(projectId, findingId, patch) {
      store.updateProject(projectId, T('research.editFinding'), (draft) => {
        const row = draft.stages.research.findings.find((item) => item.id === findingId)
        if (!row) return
        for (const [key, value] of Object.entries(patch || {})) row[key] = value
      })
    },

    deleteResearchFinding(projectId, findingId) {
      store.updateProject(projectId, T('research.deleteFinding'), (draft) => {
        draft.stages.research.findings = draft.stages.research.findings.filter((row) => row.id !== findingId)
      })
    },

    /** 生成 / 按反馈修订研究稿（结论 + 引用，不是口播）。 */
    async generateResearchDraft(projectId, options) {
      const project = store.researchProject(projectId)
      if (!project) return false
      const research = project.stages.research
      if (!research.findings.length) {
        store.toast({ text: T('research.needFindings'), kind: 'warn' })
        return false
      }
      const opts = options || {}
      const feedback = String(opts.feedback || '').trim()
      if (feedback && !String(research.draft.markdown || '').trim()) {
        store.toast({ text: T('research.draftNeedFirst'), kind: 'warn' })
        return false
      }
      store.setResearch({ projectId, draftLoading: true, draftError: '' })
      const depth = (store.state.meta.research && store.state.meta.research.depth) || 'normal'
      try {
        const data = await fmApi('research/draft', {
          method: 'POST',
          body: {
            projectId,
            folder: project.folder,
            topic: project.stages.topic,
            goal: research.goal,
            sections: research.outline.sections,
            materials: research.materials,
            findings: research.findings,
            feedback,
            depth,
            selection: store.aiSelection(),
          },
        }, depth === 'deep' ? 1200000 : 360000)
        const next = data.draft || {}
        store.updateProject(projectId, feedback ? T('research.draftRefine') : T('research.draft'), (draft) => {
          const target = draft.stages.research
          const history = Array.isArray(target.draft.rounds) ? target.draft.rounds.slice() : []
          if (String(target.draft.markdown || '').trim()) {
            const body = fmClone(target.draft)
            delete body.rounds
            history.push(body)
          }
          while (history.length > 5) history.shift()
          target.draft = { ...next, id: fmNewId('dr'), rounds: history }
        })
        store.setResearch({ draftLoading: false, draftFeedback: '', draftWarnings: Array.isArray(data.warnings) ? data.warnings : [] })
        store.toast({ text: T('research.draftDone'), kind: 'success' })
        return true
      } catch (err) {
        const payload = err.data || {}
        const detail = payload.detail ? `：${String(payload.detail).slice(0, 300)}` : ''
        store.setResearch({
          draftLoading: false,
          draftError: `${err.message || String(err)}${detail}`,
          draftWarnings: Array.isArray(payload.warnings) ? payload.warnings : [],
        })
        store.toast({ text: T('toast.error', { msg: err.message || String(err) }), kind: 'error' })
        return false
      }
    },

    /** 把某版历史研究稿恢复为当前稿。 */
    adoptResearchDraftRound(projectId, roundId) {
      const project = store.researchProject(projectId)
      if (!project) return
      const draft = project.stages.research.draft
      const round = (draft.rounds || []).find((row) => row.id === roundId)
      if (!round) return
      store.updateProject(projectId, T('research.draftRestore'), (target) => {
        const current = target.stages.research.draft
        const history = (current.rounds || []).filter((row) => row.id !== roundId)
        if (String(current.markdown || '').trim()) {
          const body = fmClone(current)
          delete body.rounds
          history.push(body)
        }
        target.stages.research.draft = { ...fmClone(round), rounds: history.slice(-5) }
      })
      store.toast({ text: T('research.draftRestored'), kind: 'success' })
    },

    setResearchDepth(depth) {
      store.update(T('research.depth'), (draft) => {
        draft.meta.research = { ...(draft.meta.research || {}), depth }
      })
    },

    /** 把一条研究结论回填到选题的「核心结论」，文案阶段会用到。 */
    adoptResearchConclusion(projectId, conclusion) {
      if (!conclusion || !conclusion.text) return
      store.updateProject(projectId, T('research.adoptConclusion'), (draft) => {
        draft.stages.topic.conclusion = conclusion.text
      })
      store.toast({ text: T('research.conclusionAdopted'), kind: 'success' })
    },

    exportResearchDraft(projectId) {
      const project = store.researchProject(projectId)
      if (!project) return
      const draft = project.stages.research.draft
      if (!draft || !draft.markdown) {
        store.toast({ text: T('research.needDraft'), kind: 'warn' })
        return
      }
      const title = (draft.title || project.title || T('misc.untitled')).replace(/[\\/:*?"<>|]/g, '_')
      fmDownload(`${title}-研究稿.md`, draft.markdown)
      store.toast({ text: T('toast.exported'), kind: 'success' })
    },

    /* ---------- 文案阶段（共写） ---------- */

    setScript(patch) {
      store.script = { ...store.script, ...patch }
      store.emit()
    },

    scriptProject(projectId) {
      return store.researchProject(projectId)
    },

    /* ---------- 配音阶段（0.6.0） ---------- */

    setVoice(patch) {
      store.voice = { ...store.voice, ...patch }
      store.emit()
    },

    voiceProject(projectId) {
      return store.researchProject(projectId)
    },

    /**
     * 拉取配音稿（不调模型）。save=true 时同时写进本期目录的「文案素材」。
     * 带最新 script，避免自动保存防抖导致读到旧稿。
     */
    async refreshVoiceScript(projectId, options) {
      const project = store.voiceProject(projectId)
      if (!project) return null
      const opts = options || {}
      if (store.voice.loading && !opts.force) return null
      store.setVoice({ projectId, loading: true, error: '', saveNote: '' })
      try {
        const data = await fmApi('voice/script', {
          method: 'POST',
          body: {
            projectId,
            script: fmScriptInput(project),
            rate: project.stages.board.timing.rate || 245,
            save: opts.save === true,
          },
        }, 30000)
        store.setVoice({
          projectId,
          loading: false,
          error: '',
          script: data,
          saveNote: data.saved && data.saved.relative ? data.saved.relative : '',
        })
        if (opts.save === true) {
          if (data.saved && data.saved.relative) {
            store.toast({ text: T('voice.saved', { path: data.saved.relative }), kind: 'success' })
          } else if (data.saveError) {
            store.toast({ text: T('voice.saveFailed', { msg: data.saveError }), kind: 'warn' })
          }
        }
        return data
      } catch (err) {
        store.setVoice({ projectId, loading: false, error: err.message || String(err), script: null })
        if (!opts.silent) store.toast({ text: T('toast.error', { msg: err.message || String(err) }), kind: 'error' })
        return null
      }
    },

    /** 配音稿全文复制/下载用。 */
    voiceScriptText() {
      return store.voice.script && typeof store.voice.script.markdown === 'string' ? store.voice.script.markdown : ''
    },

    /* ---------- 分镜阶段（0.6.0） ---------- */

    setBoard(patch) {
      store.board = { ...store.board, ...patch }
      store.emit()
    },

    boardProject(projectId) {
      return store.researchProject(projectId)
    },

    /** 打开分镜页时拉一次审计（不调模型、不重排时间）。 */
    async refreshBoardAudit(projectId, options) {
      return store.planBoard(projectId, { ...(options || {}), align: false, silent: true })
    },

    /**
     * 生成 / 按反馈重拟分镜（SSE）。每节完成立即合并；完成后自动对齐 + 审计。
     * @param {string} projectId
     * @param {{sectionIds?:string[], mode?:'fresh'|'refine', feedback?:string, granularity?:string}} options
     */
    async generateBoard(projectId, options) {
      const project = store.boardProject(projectId)
      if (!project) return false
      if (store.board.generating) return false
      const opts = options || {}
      const contextSections = fmScriptSections(project)
      if (!contextSections.length) {
        store.toast({ text: T('board.needScript'), kind: 'warn' })
        return false
      }
      const sectionIds = Array.isArray(opts.sectionIds) && opts.sectionIds.length
        ? opts.sectionIds
        : contextSections.filter((section) => !section.missing && section.chars > 0).map((section) => section.id)
      if (!sectionIds.length) {
        store.toast({ text: T('board.noTargets'), kind: 'warn' })
        return false
      }
      const controller = new AbortController()
      const granularity = opts.granularity || store.board.granularity || project.stages.board.timing.granularity || 'normal'
      store.setBoard({
        projectId,
        generating: true,
        error: '',
        failures: [],
        abort: () => controller.abort(),
        progress: { done: 0, failed: 0, total: sectionIds.length, current: '', sectionId: '' },
        granularity,
      })
      let emitTimer = null
      const emitSoon = () => {
        if (emitTimer) return
        emitTimer = setTimeout(() => {
          emitTimer = null
          store.emit()
        }, 80)
      }
      const handleEvent = (event, data) => {
        if (event === 'meta') {
          store.board.progress.total = fmNum(data.total) || sectionIds.length
          store.board.model = data.model || ''
          store.board.promptVersion = data.promptVersion || ''
          emitSoon()
          return
        }
        if (event === 'start') {
          store.board.progress.current = data.title || ''
          store.board.progress.sectionId = data.sectionId || ''
          store.board.progress.done = fmNum(store.board.progress.done)
          emitSoon()
          return
        }
        if (event === 'progress') {
          store.board.progress.done = fmNum(data.done)
          store.board.progress.failed = fmNum(data.failed)
          store.board.progress.total = fmNum(data.total) || store.board.progress.total
          emitSoon()
          return
        }
        if (event === 'section') {
          store.updateProject(projectId, T('board.sectionGenerated'), (draft) => {
            const board = draft.stages.board
            const meta = {
              model: data.model || '',
              promptVersion: data.promptVersion || '',
              plan: data.plan || '',
              reply: data.reply || '',
              change: data.change || '',
              mode: opts.mode === 'refine' ? 'refine' : 'fresh',
              feedback: opts.feedback || '',
              timingSource: data.timingSource || 'estimate',
              seconds: data.seconds || 0,
              scriptUpdatedAt: data.scriptUpdatedAt || '',
              voiceUpdatedAt: data.voiceUpdatedAt || '',
            }
            fmMergeBoardShots(draft, data.sectionId, data.shots || [], meta)
          })
          store.board.progress.done = fmNum(store.board.progress.done) + 1
          store.board.progress.sectionId = data.sectionId || ''
          emitSoon()
          return
        }
        if (event === 'section-error') {
          store.board.failures.push({
            sectionId: data.sectionId || '',
            title: data.title || '',
            error: data.error || T('board.generateFailed'),
          })
          store.board.progress.failed = store.board.failures.length
          emitSoon()
          return
        }
        if (event === 'error') {
          store.board.error = data.error || T('board.generateFailed')
          emitSoon()
        }
      }
      try {
        const res = await fetch(`${FM_API}board/generate`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            projectId,
            sectionIds,
            mode: opts.mode === 'refine' ? 'refine' : 'fresh',
            feedback: opts.feedback || '',
            script: fmScriptInput(project),
            previousShots: project.stages.board.shots,
            rate: project.stages.board.timing.rate || 245,
            granularity,
            selection: store.aiSelection(),
          }),
          signal: controller.signal,
        })
        if (!res.ok) {
          let data = {}
          try {
            data = await res.json()
          } catch {
            data = {}
          }
          throw new Error(data.error || `HTTP ${res.status}`)
        }
        await fmConsumeSse(res, handleEvent)
        if (emitTimer) {
          clearTimeout(emitTimer)
          emitTimer = null
        }
        store.board.generating = false
        store.board.abort = null
        const failures = store.board.failures.slice()
        if (failures.length) {
          store.board.error = T('board.partialFailed', { n: failures.length })
          store.toast({ text: T('board.partialFailed', { n: failures.length }), kind: 'warn' })
        } else {
          store.toast({ text: T('board.generated'), kind: 'success' })
        }
        store.emit()
        await store.planBoard(projectId, { align: true, silent: true })
        return failures.length === 0
      } catch (err) {
        const aborted = err && (err.name === 'AbortError' || String(err.message || '').includes('已取消'))
        store.board.generating = false
        store.board.abort = null
        if (aborted) {
          store.toast({ text: T('board.cancelled'), kind: 'info' })
        } else {
          store.board.error = err.message || String(err)
          store.toast({ text: T('toast.error', { msg: err.message || String(err) }), kind: 'error' })
        }
        store.emit()
        if (!aborted) await store.planBoard(projectId, { align: false, silent: true }).catch(() => {})
        return false
      } finally {
        if (emitTimer) clearTimeout(emitTimer)
      }
    },

    cancelBoardGeneration() {
      if (typeof store.board.abort === 'function') store.board.abort()
    },

    /**
     * 对齐/审计。align=true 时按配音重排时间码；align=false 只刷新警告。
     * 审计请求带当前 shots，避免 0.6 秒保存防抖拿到旧镜头。
     */
    async planBoard(projectId, options) {
      const project = store.boardProject(projectId)
      if (!project) return null
      const opts = options || {}
      const align = opts.align === true
      const seq = (store.board.planSeq || 0) + 1
      store.setBoard({ projectId, auditLoading: true, auditError: '', planSeq: seq })
      try {
        const data = await fmApi('board/plan', {
          method: 'POST',
          body: {
            projectId,
            shots: project.stages.board.shots,
            script: fmScriptInput(project),
            rate: project.stages.board.timing.rate || 245,
            granularity: project.stages.board.timing.granularity || 'normal',
            align,
          },
        }, 60000)
        if (store.board.planSeq !== seq) return null
        if (store.board.generating && !opts.allowDuringGeneration) return null
        store.updateProject(projectId, align ? T('board.aligned') : 'typing', (draft) => {
          const board = draft.stages.board
          board.shots = data.shots || board.shots
          if (align && data.timing) board.timing = data.timing
          board.meta.bySection = { ...board.meta.bySection, ...(data.sectionMeta || {}) }
          board.meta.audit = { at: data.at || fmNowIso(), summary: data.summary || {} }
          board.meta.at = data.at || board.meta.at
        })
        store.setBoard({ auditLoading: false, audit: data, auditAt: data.at || fmNowIso(), auditError: '' })
        if (align && !opts.silent) {
          store.toast({ text: T('board.alignedDone', { time: fmFormatClock(data.timing ? data.timing.totalSeconds : 0, 1) }), kind: 'success' })
        }
        return data
      } catch (err) {
        if (store.board.planSeq !== seq) return null
        store.setBoard({ auditLoading: false, auditError: err.message || String(err) })
        if (!opts.silent) store.toast({ text: T('toast.error', { msg: err.message || String(err) }), kind: 'error' })
        return null
      }
    },

    /**
     * 导出：format = md | csv | save。
     * - md/csv 走浏览器下载；
     * - save 写进本期目录「分镜」。
     */
    async exportBoard(projectId, format) {
      const project = store.boardProject(projectId)
      if (!project) return null
      const save = format === 'save'
      store.setBoard({ exporting: true, exportNote: '' })
      try {
        const data = await fmApi('board/export', {
          method: 'POST',
          body: {
            projectId,
            shots: project.stages.board.shots,
            script: fmScriptInput(project),
            save,
          },
        }, 30000)
        const name = (project.title || '未命名').replace(/[\\/:*?"<>|]/g, '_')
        if (save) {
          if (data.saved && data.saved.files && data.saved.files.length) {
            const paths = data.saved.files.map((row) => row.relative || row.file).join('；')
            store.setBoard({ exporting: false, exportNote: paths })
            store.toast({ text: T('board.exportSaved', { path: paths }), kind: 'success' })
          } else {
            store.setBoard({ exporting: false, exportNote: data.saveError || '' })
            store.toast({ text: T('board.exportFailed', { msg: data.saveError || '未知错误' }), kind: 'warn' })
          }
        } else if (format === 'csv') {
          fmDownload(`分镜表-${name}.csv`, data.csv || '', 'text/csv;charset=utf-8')
          store.setBoard({ exporting: false })
          store.toast({ text: T('toast.exported'), kind: 'success' })
        } else {
          fmDownload(`分镜表-${name}.md`, data.markdown || '')
          store.setBoard({ exporting: false })
          store.toast({ text: T('toast.exported'), kind: 'success' })
        }
        return data
      } catch (err) {
        store.setBoard({ exporting: false, exportNote: err.message || String(err) })
        store.toast({ text: T('toast.error', { msg: err.message || String(err) }), kind: 'error' })
        return null
      }
    },


    /** 右侧相关资料：按当前小节检索（不调模型）；传了 query 就进入本期资料全库搜索。seq 用来丢弃过期的在途请求。 */
    async refreshScriptContext(projectId, sectionId, draftText, query) {
      const project = store.scriptProject(projectId)
      if (!project) return
      const search = String(query || '').trim()
      const seq = (store.script.context.seq || 0) + 1
      store.setScript({
        context: { ...store.script.context, seq, sectionId: sectionId || '', query: search, loading: true, error: '' },
      })
      try {
        const data = await fmApi('script/context', {
          method: 'POST',
          body: {
            projectId,
            sectionId,
            draftText: typeof draftText === 'string' ? draftText : '',
            outline: project.stages.outline,
            question: search,
            searchOnly: Boolean(search),
          },
        }, 20000)
        if (store.script.context.seq !== seq) return
        store.setScript({
          context: {
            ...store.script.context,
            loading: false,
            error: '',
            sectionId: data.sectionId || sectionId || '',
            query: data.query || search,
            refs: Array.isArray(data.refs) ? data.refs : [],
            stats: data.stats || null,
          },
        })
      } catch (err) {
        if (store.script.context.seq !== seq) return
        store.setScript({ context: { ...store.script.context, loading: false, error: err.message || String(err) } })
      }
    },

    /* ---------- 大纲阶段（0.7.0） ---------- */

    setOutline(patch) {
      store.outline = { ...store.outline, ...patch }
      store.emit()
    },

    outlineProject(projectId) {
      return store.researchProject(projectId)
    },

    /** 生成 / 按反馈修订本期大纲（AI 只出结构，不写正文）。 */
    async generateOutline(projectId, feedback) {
      const project = store.outlineProject(projectId)
      if (!project) return false
      const outline = project.stages.outline
      const text = String(feedback || '').trim()
      if (text && !outline.sections.length) {
        store.toast({ text: T('outline.needFirst'), kind: 'warn' })
        return false
      }
      store.setOutline({ projectId, loading: true, error: '' })
      try {
        const data = await fmApi('outline/generate', {
          method: 'POST',
          body: {
            projectId,
            topic: project.stages.topic,
            targetMinutes: project.stages.script.targetMinutes || 0,
            sections: outline.sections,
            refs: outline.refs,
            feedback: text,
            selection: store.aiSelection(),
          },
        }, 300000)
        const result = data.outline || {}
        store.updateProject(projectId, text ? T('outline.refine') : T('outline.generate'), (draft) => {
          const target = draft.stages.outline
          const rounds = Array.isArray(target.rounds) ? target.rounds.slice() : []
          rounds.push({
            id: fmNewId('ol'),
            at: data.at || '',
            model: data.model || '',
            promptVersion: data.promptVersion || '',
            feedback: text,
            mode: data.mode || (text ? 'refine' : 'fresh'),
            thesis: result.thesis || '',
            hook: result.hook || '',
            sections: Array.isArray(result.sections) ? result.sections : [],
            reply: result.reply || '',
            change: result.change || '',
          })
          while (rounds.length > 8) rounds.shift()
          draft.stages.outline = {
            at: data.at || '',
            model: data.model || '',
            promptVersion: data.promptVersion || '',
            thesis: result.thesis || '',
            hook: result.hook || '',
            sections: Array.isArray(result.sections) ? result.sections : [],
            refs: Array.isArray(target.refs) ? target.refs : [],
            reply: result.reply || '',
            change: result.change || '',
            feedback: text,
            rounds,
          }
        })
        store.setOutline({ loading: false, error: '', feedback: '' })
        store.toast({ text: T('outline.done', { n: (result.sections || []).length }), kind: 'success' })
        if (data.droppedRefs) {
          store.toast({ text: T('outline.droppedRefs', { n: data.droppedRefs }), kind: 'warn' })
        }
        return true
      } catch (err) {
        store.setOutline({ loading: false, error: err.message || String(err) })
        store.toast({ text: T('toast.error', { msg: err.message || String(err) }), kind: 'error' })
        return false
      }
    },

    /** 恢复大纲历史稿；逐节写的稿按小节 id 保留，不会被回滚。 */
    adoptOutlineRound(projectId, roundId) {
      const project = store.outlineProject(projectId)
      if (!project) return
      const rounds = project.stages.outline.rounds || []
      const round = rounds.find((row) => row.id === roundId)
      if (!round) return
      const index = rounds.findIndex((row) => row.id === roundId) + 1
      store.updateProject(projectId, T('outline.restore'), (draft) => {
        const outline = draft.stages.outline
        outline.thesis = round.thesis || ''
        outline.hook = round.hook || ''
        outline.sections = fmClone(round.sections || [])
        outline.reply = round.reply || ''
        outline.change = T('outline.restored', { n: index })
      })
      store.toast({ text: T('outline.restored', { n: index }), kind: 'success' })
    },

    /** 手动加一节大纲（也可以在大纲页直接编辑）。 */
    addOutlineSection(projectId) {
      const project = store.outlineProject(projectId)
      if (!project) return ''
      const id = fmNewId('sc')
      store.updateProject(projectId, T('outline.addSection'), (draft) => {
        draft.stages.outline.sections.push({
          id,
          title: T('outline.untitledSection'),
          brief: '',
          keyPoints: [],
          targetChars: 0,
          kind: draft.stages.outline.sections.length ? 'question' : 'hook',
          status: 'open',
          refs: [],
        })
      })
      return id
    },

    /** 加一条参考资料（链接 / 摘抄 / 备注）。 */
    addOutlineRef(projectId, ref) {
      const source = ref && typeof ref === 'object' ? ref : {}
      if (!String(source.title || '').trim() && !String(source.url || '').trim() && !String(source.text || '').trim()) return
      store.updateProject(projectId, T('outline.addRef'), (draft) => {
        if (draft.stages.outline.refs.length >= 30) return
        draft.stages.outline.refs.push({
          id: fmNewId('ref'),
          kind: source.kind || 'note',
          title: String(source.title || '').slice(0, 200),
          url: String(source.url || '').slice(0, 1200),
          text: String(source.text || '').slice(0, 8000),
          at: fmNowIso(),
        })
      })
      store.setOutline({ refDraft: null, refError: '' })
      store.toast({ text: T('outline.refAdded'), kind: 'success' })
    },

    updateOutlineRef(projectId, refId, patch) {
      store.updateProject(projectId, 'typing', (draft) => {
        const ref = draft.stages.outline.refs.find((row) => row.id === refId)
        if (!ref) return
        for (const key of ['title', 'url', 'text']) {
          if (patch && Object.prototype.hasOwnProperty.call(patch, key)) ref[key] = String(patch[key] || '')
        }
      })
    },

    removeOutlineRef(projectId, refId) {
      store.updateProject(projectId, T('outline.removeRef'), (draft) => {
        draft.stages.outline.refs = draft.stages.outline.refs.filter((row) => row.id !== refId)
      })
    },

    /** 抓一条链接的正文（不落盘）；成功后先放进 scratch 让用户确认再加进参考资料。 */
    async fetchOutlineRef(projectId, url) {
      const target = String(url || '').trim()
      if (!target) {
        store.toast({ text: T('outline.refUrlPh'), kind: 'warn' })
        return false
      }
      store.setOutline({ refLoading: true, refError: '' })
      try {
        const data = await fmApi('outline/ref', { method: 'POST', body: { url: target } }, 30000)
        store.setOutline({
          refLoading: false,
          refError: '',
          refDraft: {
            kind: 'url',
            title: data.title || target,
            url: data.url || target,
            text: data.text || '',
            chars: fmNum(data.chars),
            truncated: Boolean(data.truncated),
          },
        })
        return true
      } catch (err) {
        store.setOutline({ refLoading: false, refError: err.message || String(err) })
        return false
      }
    },

    /** 小助手的模型与推理强度（只影响文案页，默认跟随工作台）。 */
    setScriptAssistantSelection(projectId, selection) {
      const next = selection || {}
      store.updateProject(projectId, T('script.assistantModel'), (draft) => {
        draft.stages.script.assistant.selection = {
          provider: next.provider || '',
          model: next.model || '',
          effort: next.effort || '',
        }
      })
      store.setScript({
        assist: { ...store.script.assist, error: '' },
        modelInfo: { loading: false, key: '', error: '', data: null },
      })
    },

    /** 读取当前路线支持的推理强度（模型信息缓存在 scratch 里）。 */
    async refreshScriptModelInfo(projectId) {
      const project = store.scriptProject(projectId)
      if (!project) return
      const stored = project.stages.script.assistant.selection || {}
      const effective = stored.provider && stored.model ? stored : store.aiSelection()
      if (!effective.provider || !effective.model) {
        store.setScript({ modelInfo: { loading: false, key: '', error: '', data: null } })
        return
      }
      const key = `${effective.provider}::${effective.model}`
      if (store.script.modelInfo.key === key && (store.script.modelInfo.data || store.script.modelInfo.loading)) return
      store.setScript({ modelInfo: { ...store.script.modelInfo, loading: true, key, error: '' } })
      try {
        const query = new URLSearchParams({ provider: effective.provider, model: effective.model })
        const data = await fmApi(`ai/model?${query.toString()}`, undefined, 15000)
        if (store.script.modelInfo.key !== key) return
        store.setScript({ modelInfo: { loading: false, key, error: data.ok === false ? data.error || '' : '', data } })
      } catch (err) {
        if (store.script.modelInfo.key !== key) return
        store.setScript({ modelInfo: { loading: false, key, error: err.message || String(err), data: null } })
      }
    },

    cancelScriptAssist() {
      const abort = store.script.assist && store.script.assist.abort
      if (typeof abort === 'function') abort()
    },

    clearScriptChat(projectId, sectionId) {
      store.updateProject(projectId, T('script.clearChat'), (draft) => {
        const messages = draft.stages.script.assistant.messages || []
        draft.stages.script.assistant.messages = sectionId
          ? messages.filter((message) => message.sectionId !== sectionId)
          : []
      })
      store.setScript({ assist: { ...store.script.assist, text: '', reasoning: '', error: '' } })
      store.toast({ text: T('script.chatCleared'), kind: 'success' })
    },

    /**
     * 问 AI 小助手（SSE 流式）。每次调用自动带：当前节全文、整片大纲、相关研究材料。
     * @param {string} projectId
     * @param {{sectionId?: string, mode?: 'review'|'evidence'|'ask', question?: string, auto?: boolean}} options
     */
    async askScriptAssistant(projectId, options) {
      const project = store.scriptProject(projectId)
      if (!project) return false
      if (store.script.assist.running) return false
      const script = project.stages.script
      const sections = (project.stages.outline.sections || [])
      if (!sections.length) {
        store.toast({ text: T('script.needOutline'), kind: 'warn' })
        return false
      }
      const opts = options || {}
      const sectionId = opts.sectionId || (store.script.context.sectionId || '')
      const section = sections.find((row) => row.id === sectionId) || sections[0]
      const mode = ['review', 'evidence', 'ask', 'rewrite', 'organize'].includes(opts.mode) ? opts.mode : opts.question ? 'ask' : 'review'
      const question = String(opts.question || '').trim()
      if (mode === 'ask' && !question) {
        store.toast({ text: T('script.needQuestion'), kind: 'warn' })
        return false
      }
      const target = ['rewrite', 'evidence'].includes(mode) && opts.selection && String(opts.selection.text || '').trim()
        ? {
            start: Math.max(0, Math.round(Number(opts.selection.start) || 0)),
            end: Math.max(0, Math.round(Number(opts.selection.end) || 0)),
            text: String(opts.selection.text || '').slice(0, 4000),
          }
        : null
      if (mode === 'rewrite' && !target) {
        store.toast({ text: T('script.needSelection'), kind: 'warn' })
        return false
      }
      const draft = fmScriptDraft(script, section.id)
      const stored = script.assistant.selection || {}
      const selection = stored.provider && stored.model
        ? { provider: stored.provider, model: stored.model }
        : store.aiSelection()
      const controller = new AbortController()
      const state = {
        running: true,
        sectionId: section.id,
        mode,
        question,
        auto: Boolean(opts.auto),
        target,
        web: { status: '', queries: [], sources: [], skipped: '' },
        reasoning: '',
        text: '',
        error: '',
        cancelled: false,
        startedAt: Date.now(),
        refs: [],
        model: selection.model || '',
        provider: selection.provider || '',
        promptVersion: '',
        usage: null,
        abort: () => controller.abort(),
      }
      store.setScript({ assist: state })
      let emitTimer = null
      const emitSoon = () => {
        if (emitTimer) return
        emitTimer = setTimeout(() => {
          emitTimer = null
          store.emit()
        }, 60)
      }
      const flush = () => {
        if (emitTimer) {
          clearTimeout(emitTimer)
          emitTimer = null
        }
        store.emit()
      }
      try {
        const res = await fetch(`${FM_API}script/assist`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            projectId,
            sectionId: section.id,
            draftText: draft ? draft.text : '',
            outline: project.stages.outline,
            mode,
            question,
            selection,
            selectionText: target ? target.text : '',
            effort: stored.effort || '',
            auto: Boolean(opts.auto),
            webSearch: script.assistant.webSearch !== false,
          }),
          signal: controller.signal,
        })
        if (!res.ok) {
          let data = {}
          try {
            data = await res.json()
          } catch {
            data = {}
          }
          throw new Error(data.error || `HTTP ${res.status}`)
        }
        if (!res.body || typeof res.body.getReader !== 'function') throw new Error(T('script.streamUnsupported'))
        const reader = res.body.getReader()
        const decoder = new TextDecoder()
        let buffer = ''
        let done = null
        let failure = ''
        for (;;) {
          const read = await reader.read()
          if (read.done) break
          buffer += decoder.decode(read.value, { stream: true })
          let index = buffer.indexOf('\n\n')
          while (index >= 0) {
            const block = buffer.slice(0, index)
            buffer = buffer.slice(index + 2)
            const event = { type: '', data: '' }
            for (const line of block.split('\n')) {
              if (line.startsWith('event:')) event.type = line.slice(6).trim()
              else if (line.startsWith('data:')) event.data += line.slice(5).trim()
            }
            let payload = {}
            if (event.data) {
              try {
                payload = JSON.parse(event.data)
              } catch {
                payload = {}
              }
            }
            if (event.type === 'meta') {
              state.refs = Array.isArray(payload.refs) ? payload.refs : state.refs
              state.promptVersion = payload.promptVersion || state.promptVersion
              state.sectionId = payload.sectionId || state.sectionId
              flush()
            } else if (event.type === 'search') {
              if (payload.status === 'start') {
                state.web = { status: 'start', queries: payload.queries || [], sources: [], skipped: '' }
              } else if (payload.status === 'done') {
                state.web = {
                  status: 'done',
                  queries: state.web.queries,
                  sources: Array.isArray(payload.sources) ? payload.sources : [],
                  skipped: payload.skipped || '',
                }
              } else if (payload.status === 'error') {
                state.web = { status: 'error', queries: state.web.queries, sources: [], skipped: payload.error || '' }
              }
              flush()
            } else if (event.type === 'reasoning') {
              state.reasoning += String(payload.text || '')
              emitSoon()
            } else if (event.type === 'text') {
              state.text += String(payload.text || '')
              emitSoon()
            } else if (event.type === 'usage') {
              state.usage = payload.usage || null
            } else if (event.type === 'done') {
              done = payload
              state.model = payload.model || state.model
              state.provider = payload.provider || state.provider
              state.usage = payload.usage || state.usage
              state.refs = Array.isArray(payload.refs) ? payload.refs : state.refs
              state.web = {
                status: 'done',
                queries: state.web.queries,
                sources: Array.isArray(payload.web) ? payload.web : state.web.sources,
                skipped: payload.webSkipped || state.web.skipped || '',
              }
              flush()
            } else if (event.type === 'error') {
              failure = payload.error || T('script.assistFailed')
            }
            index = buffer.indexOf('\n\n')
          }
        }
        if (failure) throw new Error(failure)
        const finalText = state.text.trim()
        if (!finalText) throw new Error(T('script.assistEmpty'))
        const at = (done && done.at) || fmNowIso()
        const refs = (done && Array.isArray(done.refs) ? done.refs : state.refs).map((ref) => ({
          kind: ref.kind || '',
          code: ref.code || '',
          title: ref.title || '',
          sourceId: ref.sourceId || '',
          sourceCode: ref.sourceCode || '',
        }))
        const userMessage = {
          id: fmNewId('sm'),
          at,
          role: 'user',
          sectionId: section.id,
          mode,
          question: question || '',
          target,
          text: mode === 'rewrite'
            ? target.text
            : question || (opts.auto ? T('script.autoCheck') : ''),
        }
        const assistantMessage = {
          id: fmNewId('sm'),
          at,
          role: 'assistant',
          sectionId: section.id,
          mode,
          question: question || '',
          target,
          text: finalText,
          reasoning: state.reasoning.trim(),
          model: state.model,
          provider: state.provider,
          refs,
          web: (state.web && Array.isArray(state.web.sources) ? state.web.sources : []).slice(0, 6),
          usage: state.usage ? { inputTokens: state.usage.inputTokens || 0, outputTokens: state.usage.outputTokens || 0 } : null,
          elapsedMs: (done && done.elapsedMs) || Date.now() - state.startedAt,
        }
        store.updateProject(projectId, T('script.chatSaved'), (draft) => {
          const messages = draft.stages.script.assistant.messages
          messages.push(userMessage, assistantMessage)
          while (messages.length > 30) messages.shift()
        })
        store.setScript({
          assist: {
            ...state,
            running: false,
            abort: null,
            text: '',
            reasoning: '',
            error: '',
            cancelled: false,
          },
        })
        return true
      } catch (err) {
        const aborted = controller.signal.aborted
        const message = err && err.message ? err.message : String(err)
        if (!aborted) store.toast({ text: T('toast.error', { msg: message }), kind: 'error' })
        store.setScript({
          assist: {
            ...state,
            running: false,
            abort: null,
            error: aborted ? '' : message,
            cancelled: aborted,
          },
        })
        return false
      }
    },

    /* ---------- 版本快照 ---------- */

    async openVersions(projectId) {
      store.openDialog({ type: 'versions', projectId })
      store.versions = { projectId, list: [], loading: true, saving: false, error: '' }
      store.emit()
      try {
        const data = await fmApi(`versions/${encodeURIComponent(projectId)}`)
        store.versions = { projectId, list: data.versions || [], loading: false, saving: false, error: '' }
      } catch (err) {
        store.versions = { projectId, list: [], loading: false, saving: false, error: err.message || String(err) }
      }
      store.emit()
    },

    async saveVersion(projectId, label) {
      const project = store.state.projects.find((p) => p.id === projectId)
      if (!project) return
      store.versions = { ...store.versions, saving: true }
      store.emit()
      try {
        const data = await fmApi(`versions/${encodeURIComponent(projectId)}`, {
          method: 'POST',
          body: { project: fmClone(project), label: label || T('versions.defaultLabel') },
        })
        store.versions = { ...store.versions, saving: false, list: data.versions || [] }
        store.toast({ text: T('toast.savedVersion'), kind: 'success' })
      } catch (err) {
        store.versions = { ...store.versions, saving: false }
        store.toast({ text: T('toast.error', { msg: err.message || String(err) }), kind: 'error' })
      }
      store.emit()
    },

    async restoreVersion(projectId, versionId) {
      // 恢复前先自动存档当前内容
      try {
        const current = store.state.projects.find((p) => p.id === projectId)
        if (current) {
          await fmApi(`versions/${encodeURIComponent(projectId)}`, {
            method: 'POST',
            body: { project: fmClone(current), label: T('versions.defaultLabel') },
          })
        }
        const data = await fmApi(
          `versions/${encodeURIComponent(projectId)}/${encodeURIComponent(versionId)}/restore`,
          { method: 'POST' },
        )
        const restored = fmNormalizeProject({ ...data.project, id: projectId })
        store.update(T('versions.restore'), (draft) => {
          const index = draft.projects.findIndex((p) => p.id === projectId)
          if (index >= 0) draft.projects[index] = restored
        })
        store.closeDialog()
        store.flush()
        store.toast({ text: T('toast.restored'), kind: 'success' })
      } catch (err) {
        store.toast({ text: T('toast.error', { msg: err.message || String(err) }), kind: 'error' })
      }
    },

    /* ---------- 导出 ---------- */

    exportMarkdown(projectId) {
      const project = store.state.projects.find((p) => p.id === projectId)
      if (!project) return
      const text = fmProjectMarkdown(project)
      const safeTitle = (project.title || T('misc.untitled')).replace(/[\\/:*?"<>|]/g, '_')
      fmDownload(`${safeTitle}.md`, text)
      store.toast({ text: T('toast.exported'), kind: 'success' })
    },

    exportBackup() {
      const text = JSON.stringify(store.state, null, 2)
      fmDownload(`finance-media-desk-backup-${fmTodayKey()}.json`, text, 'application/json;charset=utf-8')
    },

    copyPath(path) {
      fmCopyText(path).then(() => store.toast({ text: T('toast.copied'), kind: 'info' }))
    },

    async pickFolder() {
      const context = store.ctxRef
      const service =
        store.uiService ||
        (context && typeof context.get === 'function' ? context.get('uiWorkspace') : null)
      if (service && typeof service.pickDirectory === 'function') {
        try {
          const path = await service.pickDirectory()
          return path || ''
        } catch {
          return ''
        }
      }
      return ''
    },
  }

  return store
}

/** 单期导出 Markdown（四列脚本 + 素材索引 + 文案段落）。 */
function fmProjectMarkdown(project) {
  const lines = []
  const stageName = (id) => T('stage.' + id)
  const stat = fmProjectStats(project)
  lines.push(`# ${project.title || T('misc.untitled')}`)
  const meta = []
  if (project.date) meta.push(project.date)
  if (project.episodeNo) meta.push(T('detail.episode', { n: project.episodeNo }))
  if (project.platforms && project.platforms.length) meta.push(project.platforms.join(' / '))
  meta.push(T('detail.publishStatus.' + project.publishStatus))
  meta.push(fmInt(stat.words) + ' ' + T('misc.total'))
  lines.push('')
  lines.push(`> ${meta.join(' · ')}`)
  lines.push('')

  const topic = project.stages.topic
  lines.push(`## ${stageName('topic')}`)
  appendField(lines, T('topic.event'), topic.event)
  appendField(lines, T('topic.question'), topic.question)
  appendField(lines, T('topic.audience'), topic.audience)
  appendField(lines, T('topic.hook'), topic.hook)
  appendField(lines, T('topic.conclusion'), topic.conclusion)
  appendField(lines, T('topic.riskNotes'), topic.riskNotes)
  if (topic.titleIdeas && topic.titleIdeas.length) {
    lines.push(`- **${T('topic.titleIdeas')}**：${topic.titleIdeas.join(' ／ ')}`)
  }
  lines.push('')

  const outline = project.stages.outline || { sections: [], refs: [] }
  const outlineSections = (outline.sections || []).filter((section) => section && section.status !== 'cut')
  if (outline.thesis || outline.hook || outlineSections.length || (outline.refs || []).length) {
    lines.push(`## ${stageName('outline')}`)
    appendField(lines, T('outline.thesis'), outline.thesis)
    appendField(lines, T('outline.hook'), outline.hook)
    if (outlineSections.length) {
      lines.push(`### ${T('outline.sectionsTitle')}`)
      for (const section of outlineSections) {
        const target = section.targetChars ? `（约 ${section.targetChars} 字）` : ''
        lines.push(
          `- [${T('outline.status.' + (section.status || 'open'))}] ${section.title || T('script.untitledSection')}${target}${section.brief ? `——${section.brief}` : ''}`,
        )
      }
      lines.push('')
    }
    if ((outline.refs || []).length) {
      lines.push(`### ${T('outline.refsTitle')}`)
      outline.refs.forEach((ref, index) => {
        const code = 'R' + String(index + 1).padStart(2, '0')
        lines.push(`- [${code}] ${ref.title || ref.url || T('outline.refUntitled')}${ref.url ? `｜${ref.url}` : ''}`)
      })
      lines.push('')
    }
  }

  const scriptStage = project.stages.script
  if (outlineSections.length) {
    lines.push(`## ${stageName('script')}`)
    if (outline.thesis) {
      lines.push(`> ${T('script.thesis')}：${outline.thesis}`)
      lines.push('')
    }
    outlineSections.forEach((section, index) => {
      lines.push(`### ${index + 1}. ${section.title || T('script.untitledSection')}`)
      if (section.brief) {
        lines.push(`> ${section.brief}`)
        lines.push('')
      }
      const draft = (scriptStage.drafts || []).find((row) => row.outlineId === section.id)
      if (draft && draft.text && draft.text.trim()) {
        lines.push(draft.text.trim())
        lines.push('')
      }
    })
  }
  const parts = scriptStage.parts
  if (parts.length && !outlineSections.length) {
    lines.push(`## ${stageName('script')}`)
    for (const part of parts) {
      lines.push(`### ${part.part || T('script.part')}`)
      for (const paragraph of part.paragraphs) {
        lines.push(paragraph.text || '')
        lines.push('')
      }
    }
  }
  if (scriptStage.notes) {
    lines.push(`**${T('script.notes')}**：${scriptStage.notes}`)
    lines.push('')
  }

  const boardShots = project.stages.board.shots || []
  if (boardShots.length) {
    lines.push(`## ${stageName('board')}`)
    lines.push(`| ${T('board.no')} | ${T('board.timeIn')} | ${T('board.timeOut')} | ${T('board.desc')} | ${T('board.narration')} | ${T('board.assets')} |`)
    lines.push('|---|---|---|---|---|---|')
    for (const shot of boardShots) {
      const screen = [shot.kind, shot.route, shot.onScreenText].filter(Boolean).join(' · ')
      lines.push(
        `| ${cell(shot.no)} | ${cell(shot.timeIn)} | ${cell(shot.timeOut)} | ${cell(screen)} | ${cell(shot.narration)} | ${cell((shot.assetCodes || []).join('、'))} |`,
      )
    }
    lines.push('')
  }

  if (project.stages.assets.length) {
    lines.push(`## ${stageName('assets')}`)
    lines.push(`| ${T('asset.code')} | ${T('asset.kind')} | ${T('asset.usage')} | ${T('asset.source')} | ${T('asset.file')} | ${T('asset.status')} |`)
    lines.push('|---|---|---|---|---|---|')
    for (const row of project.stages.assets) {
      lines.push(
        `| ${cell(row.code)} | ${cell(row.kind)} | ${cell(row.usage)} | ${cell(row.source)} | ${cell(row.file)} | ${cell(row.status)} |`,
      )
    }
    lines.push('')
  }

  if (project.stages.clips.length) {
    lines.push(`## ${stageName('clips')}`)
    lines.push(`| ${T('clip.code')} | ${T('clip.start')} | ${T('clip.end')} | ${T('clip.use')} | ${T('clip.file')} |`)
    lines.push('|---|---|---|---|---|')
    for (const row of project.stages.clips) {
      lines.push(`| ${cell(row.code)} | ${cell(row.start)} | ${cell(row.end)} | ${cell(row.use)} | ${cell(row.file)} |`)
    }
    lines.push('')
  }

  const voice = project.stages.voice
  lines.push(`## ${stageName('voice')}`)
  lines.push(`- ${T('voice.status')}：${voice.status} · ${T('misc.total')} ${voice.totalSeconds || fmVoiceSeconds(project)} 秒${voice.scriptVersion ? ' · ' + voice.scriptVersion : ''}`)
  for (const segment of voice.segments) {
    lines.push(`- ${segment.file || T('voice.file')}${segment.seconds ? `（${segment.seconds} 秒）` : ''}`)
  }
  lines.push('')

  const publish = project.stages.publish
  lines.push(`## ${stageName('publish')}`)
  lines.push(`- ${T('publish.platform')}：${publish.platform} · ${T('detail.publishStatus.' + project.publishStatus)}`)
  if (project.publishAt) lines.push(`- ${T('detail.publishAt')}：${project.publishAt.replace('T', ' ')}`)
  if (publish.url) lines.push(`- ${T('publish.url')}：${publish.url}`)
  if (project.sponsor && project.sponsor.enabled) {
    lines.push(`- ${T('detail.sponsor')}：${project.sponsor.brand || T('misc.none')}`)
  }
  const metrics = publish.metrics || {}
  const metricText = FM_METRIC_KEYS.map((key) => `${T('metric.' + key)} ${fmInt(metrics[key])}`).join(' · ')
  lines.push(`- ${T('publish.metrics')}：${metricText}`)
  if (publish.note) lines.push(`- ${T('publish.note')}：${publish.note}`)
  lines.push('')
  lines.push(`> ${T('misc.exportTable')} · ${fmNowIso()}`)
  return lines.join('\n')
}

function appendField(lines, label, value) {
  if (!value) return
  lines.push(`- **${label}**：${value}`)
}

function cell(value) {
  return String(value === undefined || value === null ? '' : value)
    .replace(/\|/g, '\\|')
    .replace(/\n/g, '<br>')
}
