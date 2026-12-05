/* 文案阶段（0.7.0「大纲 → 文案」）：左侧大纲导航，中间逐节写作，右侧参考资料 / AI 小助手。
 * 大纲只有一份（大纲阶段维护）；文案不再生成/修改大纲，只按小节写作。
 * 创作者写，AI 在旁边查资料、评稿、给改法；思维链走 SSE 实时展示。
 * Host 路由：/script/context、/script/assist；提示词在 prompts/script-*.md。 */

let fmScriptCaret = { sectionId: '', start: 0, end: 0, text: '' }
const fmScriptTextareas = new Map()

/** 从模型回复里提取可替换的文本：去代码围栏、常见前缀与包裹引号。 */
function fmExtractRewrite(value) {
  let text = String(value || '').replace(/\r\n?/g, '\n').trim()
  text = text.replace(/^```[\w-]*\s*\n?/, '').replace(/\n?```\s*$/, '').trim()
  text = text.replace(/^(改写后|改写|建议|替换句|新版本)[:：]\s*/, '').trim()
  text = text.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1')
  text = text.replace(/^[-*]\s+/, '')
  text = text.replace(/^["'“”‘’]+|["'“”‘’]+$/g, '').trim()
  return text
}

/** 把改写结果替换回原文的选中范围；原文变了就按文本重新定位，找不到则提示重新选。 */
function fmApplyRewrite(store, projectId, message) {
  if (!message || !message.target) return
  const project = store.scriptProject(projectId)
  if (!project) return
  const script = project.stages.script
  const draft = fmScriptDraft(script, message.sectionId)
  if (!draft) {
    store.toast({ text: T('script.rewriteStale'), kind: 'warn' })
    return
  }
  const current = String(draft.text || '')
  const original = String(message.target.text || '')
  let start = Math.max(0, Math.min(Number(message.target.start) || 0, current.length))
  let end = Math.max(start, Math.min(Number(message.target.end) || start, current.length))
  if (original && current.slice(start, end) !== original) {
    const index = current.indexOf(original)
    if (index < 0) {
      store.toast({ text: T('script.rewriteStale'), kind: 'warn' })
      return
    }
    start = index
    end = index + original.length
  }
  const replacement = fmExtractRewrite(message.text)
  if (!replacement) {
    store.toast({ text: T('script.rewriteEmpty'), kind: 'warn' })
    return
  }
  const next = `${current.slice(0, start)}${replacement}${current.slice(end)}`
  const nextCaret = start + replacement.length
  store.updateProject(projectId, T('script.rewriteApplied'), (draftProject) => {
    const row = fmScriptDraft(draftProject.stages.script, message.sectionId)
    if (row) {
      row.text = next
      row.updatedAt = fmNowIso()
    }
    const target = (draftProject.stages.script.assistant.messages || []).find((item) => item.id === message.id)
    if (target) target.target = null
  })
  fmScriptCaret = { sectionId: message.sectionId, start: nextCaret, end: nextCaret, text: '' }
  setTimeout(() => {
    const el = fmScriptTextareas.get(message.sectionId)
    if (!el) return
    try {
      el.focus()
      el.setSelectionRange(nextCaret, nextCaret)
    } catch {
      /* ignore */
    }
  }, 30)
  store.toast({ text: T('script.rewriteApplied'), kind: 'success' })
}

/** 引用标记：参考资料用 R 编号。 */
function fmScriptMarker(ref) {
  if (!ref) return ''
  if (ref.kind === 'ref') return ref.code ? `[${ref.code}]` : ''
  if (ref.kind === 'material') return ref.code ? `[${ref.code}]` : ''
  if (ref.kind === 'finding') {
    if (ref.sourceCode) return `[${ref.sourceCode}]`
    return ref.code ? `[${ref.code}]` : ''
  }
  return ''
}

function fmScriptSectionKind(section) {
  return T('script.kind.' + (section && section.kind ? section.kind : 'question'))
}

/** 把「用户一问 + 助手一答」归成一组；渲染时整组倒序，组内仍先问后答。 */
function fmScriptMessageGroups(messages) {
  const groups = []
  for (const message of Array.isArray(messages) ? messages : []) {
    if (!groups.length || message.role === 'user') groups.push([message])
    else groups[groups.length - 1].push(message)
  }
  return groups
}

/** 把 [M07] 插到当前小节的写作区（光标处；没有光标就接在末尾）。 */
function fmScriptInsertMarker(store, projectId, sectionId, marker) {
  const project = store.scriptProject(projectId)
  if (!project || !marker) return
  const script = project.stages.script
  const draft = fmScriptDraft(script, sectionId)
  const current = draft ? String(draft.text || '') : ''
  const caret = fmScriptCaret.sectionId === sectionId ? fmScriptCaret : null
  const start = caret ? Math.max(0, Math.min(caret.start, current.length)) : current.length
  const end = caret ? Math.max(start, Math.min(caret.end, current.length)) : start
  const prefix = current.slice(0, start)
  const suffix = current.slice(end)
  const before = prefix && !/\s$/.test(prefix) ? ' ' : ''
  const after = suffix && !/^\s/.test(suffix) ? ' ' : ''
  const next = `${prefix}${before}${marker}${after}${suffix}`
  const nextCaret = (prefix + before + marker).length
  store.updateProject(projectId, T('script.refInserted'), (draftProject) => {
    const target = draftProject.stages.script
    let row = fmScriptDraft(target, sectionId)
    if (!row) {
      row = { id: fmNewId('sd'), outlineId: sectionId, text: '', updatedAt: '' }
      target.drafts.push(row)
    }
    row.text = next
    row.updatedAt = fmNowIso()
  })
  fmScriptCaret = { sectionId, start: nextCaret, end: nextCaret, text: '' }
  setTimeout(() => {
    const el = fmScriptTextareas.get(sectionId)
    if (!el) return
    try {
      el.focus()
      el.setSelectionRange(nextCaret, nextCaret)
    } catch {
      /* 浏览器不支持就算了 */
    }
  }, 30)
  store.toast({ text: T('script.refInserted'), kind: 'success' })
}

function fmScriptScrollTo(sectionId) {
  try {
    const el = document.getElementById('fm-sc-' + sectionId)
    if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  } catch {
    /* ignore */
  }
}

/** 证据编号输入：本地保留正在输入的文本，失焦时提交，避免把「M0」「M01；M02」过滤掉。 */
function ScriptEvidenceField({ value, onChange, placeholder }) {
  const key = (Array.isArray(value) ? value : []).join('；')
  const [text, setText] = useState(key)
  useEffect(() => {
    setText(key)
  }, [key])
  const commit = (raw) => {
    const codes = String(raw || '')
      .split(/[；;,，\s]+/)
      .map((row) => row.replace(/^\[|\]$/g, '').trim().toUpperCase())
      .filter((row) => /^[MF]\d{1,3}$/.test(row))
      .slice(0, 12)
    onChange(codes)
  }
  return h(Input, {
    value: text,
    placeholder,
    onChange: setText,
    onBlur: () => commit(text),
  })
}

/** 要点输入：同样只在失焦时拆分，保留正在输入的分隔符。 */
function ScriptListField({ value, onChange, placeholder }) {
  const key = (Array.isArray(value) ? value : []).join('；')
  const [text, setText] = useState(key)
  useEffect(() => {
    setText(key)
  }, [key])
  return h(Input, {
    value: text,
    placeholder,
    onChange: setText,
    onBlur: () =>
      onChange(
        String(text || '')
          .split(/[；;、]/)
          .map((row) => row.trim())
          .filter(Boolean)
          .slice(0, 8),
      ),
  })
}

/* ---------------- 写作区 ---------------- */

function ScriptWritingSection({ project, store, section, index, active, onActivate, onAsk }) {
  const patch = fmProjectPatcher(store, project.id)
  const script = project.stages.script
  const draft = fmScriptDraft(script, section.id)
  const value = draft ? String(draft.text || '') : ''
  const words = fmReadableChars(value)
  const target = Number(section.targetChars) || 0
  const [selection, setSelection] = useState({ start: 0, end: 0, text: '' })
  const selected = selection.text && value.slice(selection.start, selection.end) === selection.text
    ? selection.text
    : ''
  const ref = useRef(null)
  useEffect(() => {
    if (ref.current) fmScriptTextareas.set(section.id, ref.current)
    return () => {
      fmScriptTextareas.delete(section.id)
    }
  }, [section.id])
  useEffect(() => {
    if (!active) setSelection({ start: 0, end: 0, text: '' })
  }, [active])
  const setText = (next) =>
    patch('typing', (draftProject) => {
      const targetScript = draftProject.stages.script
      let row = fmScriptDraft(targetScript, section.id)
      if (!row) {
        row = { id: fmNewId('sd'), outlineId: section.id, text: '', updatedAt: '' }
        targetScript.drafts.push(row)
      }
      row.text = next
      row.updatedAt = fmNowIso()
    })
  return h(
    'section',
    { className: 'fm-script-section' + (active ? ' is-active' : ''), id: 'fm-sc-' + section.id },
    h(
      'div',
      { className: 'fm-script-section-head', onClick: () => onActivate(section.id) },
      h('span', { className: 'fm-script-section-no' }, String(index + 1).padStart(2, '0')),
      h(
        'div',
        { className: 'fm-script-section-titles' },
        h(Input, {
          className: 'fm-script-title-input',
          value: section.title,
          placeholder: T('script.sectionTitle.ph'),
          onFocus: () => onActivate(section.id),
          onChange: (next) =>
            patch('typing', (draftProject) => {
              const row = draftProject.stages.outline.sections.find((item) => item.id === section.id)
              if (row) row.title = next
            }),
        }),
        h(
          'div',
          { className: 'fm-script-section-meta' },
          h('span', { className: 'fm-tag' }, fmScriptSectionKind(section)),
          h(
            'span',
            { className: target ? 'fm-script-count' : 'fm-script-count is-plain' },
            target
              ? T('script.sectionWords', { n: fmInt(words), target: fmInt(target) })
              : T('script.sectionWordsNoTarget', { n: fmInt(words) }),
          ),
        ),
      ),
      h(Select, {
        className: 'fm-select-sm',
        value: section.status,
        options: optionList(FM_SCRIPT_SECTION_STATUS),
        onChange: (next) =>
          patch('typing', (draftProject) => {
            const row = draftProject.stages.outline.sections.find((item) => item.id === section.id)
            if (row) row.status = next
          }),
      }),
    ),
    section.brief ? h('p', { className: 'fm-script-brief' }, section.brief) : null,
    (section.keyPoints || []).length
      ? h(
          'div',
          { className: 'fm-script-points' },
          section.keyPoints.map((point, pointIndex) => h('span', { className: 'fm-script-point', key: pointIndex }, point)),
        )
      : null,
    (section.refs || []).length
      ? h(
          'div',
          { className: 'fm-script-evidence' },
          h('span', { className: 'fm-kv-label' }, T('script.sectionRefsLabel')),
          section.refs.map((code) => h('span', { className: 'fm-tag ok', key: code }, code)),
        )
      : null,
    h('textarea', {
      ref,
      className: 'fm-script-input',
      value,
      rows: 9,
      placeholder: T('script.draftPh'),
      onFocus: () => onActivate(section.id),
      onSelect: (event) => {
        const start = event.target.selectionStart || 0
        const end = event.target.selectionEnd || 0
        const text = value.slice(start, end)
        // 点空白处/点击按钮会让选区塌缩：保留上一次非空选区，才能点「改写选中」。
        if (text) setSelection({ start, end, text })
        fmScriptCaret = { sectionId: section.id, start, end, text }
        onActivate(section.id)
      },
      onChange: (event) => setText(event.target.value),
    }),
    selected
      ? h(
          'div',
          { className: 'fm-script-selection-bar' },
          h('span', null, T('script.selectedChars', { n: fmInt(selected.length) })),
          h(
            Btn,
            {
              size: 'sm',
              variant: 'primary',
              icon: 'script',
              disabled: store.script.assist.running,
              onClick: () => onAsk('rewrite', section.id, { start: selection.start, end: selection.end, text: selected }),
            },
            T('script.rewriteSelected'),
          ),
          h(
            Btn,
            {
              size: 'sm',
              icon: 'check',
              disabled: store.script.assist.running,
              onClick: () => onAsk('evidence', section.id, { start: selection.start, end: selection.end, text: selected }),
            },
            T('script.checkSelected'),
          ),
          h(IconBtn, {
            icon: 'close',
            size: 13,
            title: T('script.clearSelection'),
            onClick: () => setSelection({ start: 0, end: 0, text: '' }),
          }),
        )
      : null,
    h(
      'div',
      { className: 'fm-script-section-foot' },
      h('span', { className: 'fm-hint' }, T('script.sectionFootHint')),
      h(
        Btn,
        { size: 'sm', icon: 'search', disabled: store.script.assist.running, onClick: () => onAsk('review', section.id) },
        T('script.reviewSection'),
      ),
      h(
        Btn,
        { size: 'sm', icon: 'check', disabled: store.script.assist.running, onClick: () => onAsk('evidence', section.id) },
        T('script.checkEvidence'),
      ),
    ),
  )
}

/* ---------------- 右侧：相关资料 ---------------- */

function ScriptContextCard({ project, store, activeSection, open, onToggle }) {
  const [filter, setFilter] = useState('all')
  const [expanded, setExpanded] = useState('')
  const scratch = store.script
  const context = scratch.context
  const refs = Array.isArray(context.refs) ? context.refs : []
  const outline = project.stages.outline || {}
  const outlineStats = fmOutlineStats(project)
  const stats = context.stats || { refs: outlineStats.refs, outlineSections: outlineStats.sections }
  const active = activeSection ? activeSection.id : ''
  const fresh = context.sectionId === active
  const visible = fresh ? (filter === 'all' ? refs : refs.filter((ref) => (ref.refKind || 'note') === filter)) : []
  const loading = context.loading || !fresh
  return h(
    'div',
    { className: 'fm-script-card fm-script-context' + (open ? '' : ' is-collapsed') },
    h(
      'div',
      { className: 'fm-script-card-head' },
      h(
        'div',
        { className: 'fm-script-card-titles' },
        h('h3', null, T('script.sideContext')),
        h(
          'span',
          { className: 'fm-hint' },
          context.query
            ? T('script.searchHint')
            : activeSection
              ? T('script.contextFocus', { title: activeSection.title || T('script.untitledSection') })
              : T('script.sideContextHint'),
        ),
      ),
      h(
        'div',
        { className: 'fm-script-card-tools' },
        h(IconBtn, {
          icon: open ? 'chevronDown' : 'chevronRight',
          size: 14,
          title: open ? T('script.collapse') : T('script.expand'),
          onClick: onToggle,
        }),
        h(IconBtn, {
          icon: 'refresh',
          size: 14,
          title: T('script.contextRefresh'),
          disabled: loading || !activeSection,
          onClick: () => {
            const draft = activeSection ? fmScriptDraft(project.stages.script, activeSection.id) : null
            store.refreshScriptContext(project.id, active, draft ? draft.text : '', context.query || '')
          },
        }),
      ),
    ),
    h(
      'div',
      { className: 'fm-script-search' },
      h(Input, {
        value: context.query || '',
        placeholder: T('script.searchPh'),
        onChange: (value) => store.setScript({ context: { ...store.script.context, query: value } }),
      }),
      context.query
        ? h(IconBtn, {
            icon: 'close',
            size: 13,
            title: T('script.clearSearch'),
            onClick: () => store.setScript({ context: { ...store.script.context, query: '' } }),
          })
        : null,
    ),
    h(
      'div',
      { className: 'fm-script-ref-filters' },
      [
        ['all', T('script.refAll')],
        ['url', T('outline.refKind.url')],
        ['excerpt', T('outline.refKind.excerpt')],
        ['note', T('outline.refKind.note')],
      ].map(([value, label]) =>
        h(
          'button',
          {
            type: 'button',
            key: value,
            className: 'fm-script-filter' + (filter === value ? ' is-active' : ''),
            onClick: () => setFilter(value),
          },
          label,
        ),
      ),
      h('span', { className: 'fm-hint' }, T('script.contextStats', { refs: stats.refs || 0, sections: outlineStats.sections })),
    ),
    !loading && !(stats.refs || 0)
      ? h('p', { className: 'fm-hint fm-script-ref-empty' }, T('script.noRefs'))
      : null,
    loading
      ? h('div', { className: 'fm-loading-inline' }, h('i', { className: 'fm-spinner' }), h('span', null, T('script.contextLoading')))
      : null,
    context.error ? h('p', { className: 'fm-alert' }, T('script.contextError', { msg: context.error })) : null,
    !loading && !visible.length && (stats.refs || 0)
      ? h('p', { className: 'fm-hint fm-script-ref-empty' }, T('script.contextEmpty'))
      : null,
    h(
      'div',
      { className: 'fm-script-refs' },
      visible.map((ref) => {
        const marker = fmScriptMarker(ref)
        const isOpen = expanded === ref.id
        return h(
          'div',
          { className: 'fm-script-ref', key: ref.id },
          h(
            'div',
            { className: 'fm-script-ref-head' },
            h('span', { className: 'fm-script-ref-kind is-ref' }, T('outline.refKind.' + (ref.refKind || 'note'))),
            ref.code ? h('span', { className: 'fm-script-ref-code' }, ref.code) : null,
          ),
          h('p', { className: 'fm-script-ref-title' }, ref.title || ref.code || ''),
          h('p', { className: 'fm-script-ref-snippet' + (isOpen ? ' is-open' : '') }, isOpen ? ref.detail || ref.snippet : ref.snippet),
          h(
            'div',
            { className: 'fm-script-ref-actions' },
            h(Btn, { size: 'sm', onClick: () => setExpanded(isOpen ? '' : ref.id) }, isOpen ? T('script.refHide') : T('script.refView')),
            h(
              Btn,
              {
                size: 'sm',
                icon: 'copy',
                onClick: () => fmCopyText(ref.detail || ref.snippet).then(() => store.toast({ text: T('toast.copied'), kind: 'info' })),
              },
              T('script.refCopy'),
            ),
            marker
              ? h(
                  Btn,
                  {
                    size: 'sm',
                    variant: 'primary',
                    icon: 'plus',
                    onClick: () => (activeSection ? fmScriptInsertMarker(store, project.id, activeSection.id, marker) : null),
                  },
                  T('script.refInsert'),
                )
              : null,
          ),
        )
      }),
    ),
    h(
      'p',
      { className: 'fm-hint fm-script-context-foot' },
      h(
        Btn,
        {
          size: 'sm',
          icon: 'script',
          onClick: () =>
            store.updateProject(project.id, T('stage.outline'), (draft) => {
              draft.stage = 'outline'
            }),
        },
        T('script.toOutline'),
      ),
      h('span', null, T('script.refsFromOutline')),
    ),
  )
}

/* ---------------- 右侧：AI 小助手 ---------------- */

function ScriptAssistantModelBar({ project, store }) {
  const models = store.ai.models
  const selection = project.stages.script.assistant.selection || {}
  const globalAi = (store.state && store.state.meta && store.state.meta.ai) || {}
  const scratch = store.script
  const info = scratch.modelInfo
  useEffect(() => {
    store.refreshScriptModelInfo(project.id)
  }, [project.id, selection.provider, selection.model, globalAi.provider, globalAi.model])
  const chosenKey = selection.provider && selection.model ? `${selection.provider}::${selection.model}` : ''
  const options = [h('option', { key: '__follow', value: '' }, T('script.modelFollow'))]
  for (const provider of models.providers || []) {
    const rows = (provider.models || []).map((model) =>
      h('option', { key: model.id, value: `${provider.id}::${model.id}` }, model.name || model.id),
    )
    if (!rows.length) continue
    options.push(h('optgroup', { key: provider.id, label: provider.name || provider.id }, rows))
  }
  if (chosenKey && !fmModelOptionExists(models, chosenKey)) {
    options.push(h('option', { key: '__chosen', value: chosenKey }, selection.model))
  }
  const efforts = info.data && info.data.reasoning && Array.isArray(info.data.reasoning.efforts) ? info.data.reasoning.efforts : []
  useEffect(() => {
    if (!selection.effort || !info.data || !info.data.reasoning) return
    if (!efforts.some((effort) => effort.id === selection.effort)) {
      store.setScriptAssistantSelection(project.id, { ...selection, effort: '' })
    }
  }, [selection.effort, info.data])
  return h(
    'div',
    { className: 'fm-script-assistant-model' },
    h(
      'select',
      {
        className: 'fm-input fm-select fm-script-model-select',
        value: chosenKey,
        disabled: models.loading || store.ai.status.unavailable,
        onChange: (event) => {
          const value = event.target.value
          if (!value) {
            store.setScriptAssistantSelection(project.id, { provider: '', model: '', effort: '' })
            return
          }
          const parts = value.split('::')
          store.setScriptAssistantSelection(project.id, { provider: parts[0], model: parts[1], effort: '' })
        },
      },
      options,
    ),
    efforts.length
      ? h(
          'select',
          {
            className: 'fm-input fm-select fm-script-effort-select',
            value: selection.effort || '',
            title: T('script.effort'),
            onChange: (event) => store.setScriptAssistantSelection(project.id, { ...selection, effort: event.target.value }),
          },
          [h('option', { key: '__default', value: '' }, T('script.effortDefault'))].concat(
            efforts.map((effort) => h('option', { key: effort.id, value: effort.id }, effort.name || effort.id)),
          ),
        )
      : null,
    info.loading ? h('span', { className: 'fm-hint' }, T('script.modelInfoLoading')) : null,
    info.error ? h('span', { className: 'fm-script-error' }, info.error) : null,
    !info.loading && info.data && !info.data.reasoning
      ? h('span', { className: 'fm-hint' }, T('script.effortUnsupported'))
      : null,
  )
}

function ScriptChatCard({ project, store, activeSection, open, onToggle }) {
  const [question, setQuestion] = useState('')
  const scratch = store.script
  const assist = scratch.assist
  const script = project.stages.script
  const activeId = activeSection ? activeSection.id : ''
  const messages = (script.assistant.messages || []).filter((message) => message.sectionId === activeId)
  const messageGroups = fmScriptMessageGroups(messages)
  const orderedMessages = []
  for (const group of messageGroups.slice().reverse()) {
    for (const message of group) orderedMessages.push(message)
  }
  const newestAssistantId = [...messages].reverse().find((message) => message.role === 'assistant')?.id
  const listRef = useRef(null)
  const streaming = assist.running && assist.sectionId === activeId
  useEffect(() => {
    const el = listRef.current
    if (!el) return
    // 最新在上：如果用户本来就在顶部，新回复插入后保持在顶部；往上翻旧消息时不强行拽回。
    if (el.scrollTop < 80) el.scrollTop = 0
  }, [messages.length, streaming])
  const autoCheck = script.assistant.autoCheck === true
  const webOn = script.assistant.webSearch !== false
  const webAvailable = store.ai.status.checked ? store.ai.status.webSearch : true
  const runningOther = assist.running && assist.sectionId !== activeId
  const runningSection = runningOther
    ? (project.stages.outline.sections || []).find((section) => section.id === assist.sectionId)
    : null
  const ask = (mode, text) => {
    if (!activeSection || streaming) return false
    store.askScriptAssistant(project.id, { sectionId: activeSection.id, mode, question: text || '' })
    return true
  }
  // 文案页不再改大纲：把结构性意见带回大纲阶段处理。
  const goOutline = () => {
    store.updateProject(project.id, T('stage.outline'), (draft) => {
      draft.stage = 'outline'
    })
  }
  const send = () => {
    const text = question.trim()
    if (!text || streaming) return
    ask('ask', text)
    setQuestion('')
  }
  const quick = [
    ['script.quick.hook', 'script.quick.hook.q'],
    ['script.quick.plain', 'script.quick.plain.q'],
    ['script.quick.trim', 'script.quick.trim.q'],
    ['script.quick.counter', 'script.quick.counter.q'],
  ]
  return h(
    'div',
    { className: 'fm-script-card fm-script-chat' + (open ? '' : ' is-collapsed') },
    h(
      'div',
      { className: 'fm-script-card-head' },
      h(
        'div',
        { className: 'fm-script-card-titles' },
        h('h3', null, T('script.sideAssistant')),
        h(
          'span',
          { className: 'fm-hint' },
          activeSection
            ? `${T('script.chatSectionHint')} · ${String(activeSection.title || T('script.untitledSection')).slice(0, 30)}`
            : T('script.assistantHint'),
        ),
      ),
      h(
        'div',
        { className: 'fm-script-card-tools' },
        h(IconBtn, {
          icon: open ? 'chevronDown' : 'chevronRight',
          size: 14,
          title: open ? T('script.collapse') : T('script.expand'),
          onClick: onToggle,
        }),
        h(IconBtn, {
          icon: 'trash',
          size: 14,
          title: T('script.clearChat'),
          disabled: streaming || !messages.length,
          onClick: () => store.clearScriptChat(project.id, activeId),
        }),
      ),
    ),
    h(ScriptAssistantModelBar, { project, store }),
    runningOther
      ? h(
          'div',
          { className: 'fm-script-running-other' },
          h('span', null, T('script.runningOther', { title: runningSection ? runningSection.title : T('script.untitledSection') })),
          h(Btn, { size: 'sm', icon: 'close', onClick: () => store.cancelScriptAssist() }, T('script.stop')),
        )
      : null,
    h(
      'div',
      { className: 'fm-script-quickbar' },
      h(
        Btn,
        { size: 'sm', icon: 'star', variant: 'primary', disabled: streaming || !activeSection, onClick: () => ask('review', '') },
        T('script.reviewSection'),
      ),
      h(
        Btn,
        { size: 'sm', icon: 'check', disabled: streaming || !activeSection, onClick: () => ask('evidence', '') },
        T('script.checkEvidence'),
      ),
      h(
        Btn,
        { size: 'sm', icon: 'more', disabled: streaming || !activeSection, onClick: () => ask('organize', '') },
        T('script.organizeThoughts'),
      ),
      h(
        Btn,
        {
          size: 'sm',
          icon: 'script',
          title: T('script.adjustOutlineHint'),
          onClick: goOutline,
        },
        T('script.adjustOutline'),
      ),
      h(
        'button',
        {
          type: 'button',
          className: 'fm-script-auto' + (autoCheck ? ' is-active' : ''),
          title: T('script.autoCheckHint'),
          onClick: () =>
            store.updateProject(project.id, T('script.autoCheck'), (draft) => {
              draft.stages.script.assistant.autoCheck = !autoCheck
            }),
        },
        h('i', { className: 'fm-script-auto-dot' }),
        T('script.autoCheck'),
      ),
      h(
        'button',
        {
          type: 'button',
          className: 'fm-script-auto fm-script-web' + (webOn ? ' is-active' : ''),
          title: webAvailable ? T('script.webSearchHint') : T('script.webUnavailable'),
          disabled: !webAvailable,
          onClick: () =>
            store.updateProject(project.id, T('script.webSearch'), (draft) => {
              draft.stages.script.assistant.webSearch = !webOn
            }),
        },
        h('i', { className: 'fm-script-auto-dot' }),
        T('script.webSearch'),
      ),
    ),
    h(
      'div',
      { className: 'fm-script-quicktips' },
      quick.map(([label, questionKey]) =>
        h(
          'button',
          {
            type: 'button',
            className: 'fm-script-quicktip',
            key: label,
            disabled: streaming || !activeSection,
            onClick: () => ask('ask', T(questionKey)),
          },
          T(label),
        ),
      ),
    ),
    h(
      'div',
      { className: 'fm-script-messages', ref: listRef },
      !messages.length && !streaming
        ? h('p', { className: 'fm-hint fm-script-chat-empty' }, T('script.assistantEmpty'))
        : null,
      orderedMessages.map((message, index) => {
        if (message.role === 'user') {
          return h(
            'div',
            { className: 'fm-script-msg is-user', key: message.id || index },
            h('div', { className: 'fm-script-msg-role' }, T(message.mode === 'rewrite' ? 'script.rewriteSelected' : 'script.you')),
            h(
              'p',
              { className: 'fm-script-msg-text' },
              message.mode === 'rewrite'
                ? `${T('script.rewriteSelected')}：${message.text || ''}`
                : message.text || T(message.mode === 'evidence' ? 'script.checkEvidence' : 'script.reviewSection'),
            ),
          )
        }
        const isLast = message.role === 'assistant'
          && (message.id ? message.id === newestAssistantId : index === orderedMessages.length - 1)
        return h(
          'div',
          { className: 'fm-script-msg is-assistant', key: message.id || index },
          h(
            'div',
            { className: 'fm-script-msg-role' },
            h('span', null, T('script.assistant')),
            message.model ? h('span', { className: 'fm-hint' }, message.model) : null,
            message.at ? h('span', { className: 'fm-hint' }, fmFormatTime(message.at)) : null,
          ),
          message.reasoning
            ? h(
                'details',
                { className: 'fm-cot', open: isLast },
                h(
                  'summary',
                  null,
                  h('span', null, T('script.reasoning')),
                  h('span', { className: 'fm-hint' }, T('script.reasoningChars', { n: fmInt(message.reasoning.length) })),
                ),
                h('div', { className: 'fm-cot-note' }, T('script.reasoningNote')),
                h('pre', { className: 'fm-cot-text' }, message.reasoning),
              )
            : null,
          h('div', { className: 'fm-md fm-script-msg-body' }, fmMdRender(message.text)),
          h(
            'div',
            { className: 'fm-script-msg-actions' },
            h(
              Btn,
              {
                size: 'sm',
                icon: 'copy',
                onClick: () => fmCopyText(message.text || '').then(() => store.toast({ text: T('toast.copied'), kind: 'info' })),
              },
              T('action.copy'),
            ),
            message.mode === 'rewrite' && message.target
              ? h(
                  Btn,
                  {
                    size: 'sm',
                    variant: 'primary',
                    icon: 'check',
                    onClick: () => fmApplyRewrite(store, project.id, message),
                  },
                  T('script.applyRewrite'),
                )
              : null,
          ),
          (message.refs || []).length
            ? h(
                'div',
                { className: 'fm-script-msg-refs' },
                h('span', { className: 'fm-kv-label' }, T('script.usedRefs')),
                message.refs.map((ref, refIndex) =>
                  h('span', { className: 'fm-tag', key: refIndex, title: ref.title || '' }, ref.code || ref.title || ref.kind),
                ),
              )
            : null,
          (message.web || []).length
            ? h(
                'div',
                { className: 'fm-script-webrefs' },
                h('span', { className: 'fm-kv-label' }, T('script.webSources')),
                message.web.map((ref, refIndex) =>
                  h(
                    'a',
                    {
                      key: ref.id || refIndex,
                      className: 'fm-script-webref',
                      href: ref.url,
                      target: '_blank',
                      rel: 'noopener noreferrer',
                      title: ref.snippet || ref.url,
                    },
                    `${ref.id || `W${refIndex + 1}`} ${ref.title || ref.url}`,
                  ),
                ),
              )
            : null,
          message.usage
            ? h(
                'div',
                { className: 'fm-script-msg-usage' },
                `${fmInt(message.usage.outputTokens || 0)} tokens`,
                message.elapsedMs ? ` · ${(message.elapsedMs / 1000).toFixed(1)}s` : '',
              )
            : null,
        )
      }),
      streaming
        ? h(
            'div',
            { className: 'fm-script-msg is-assistant is-streaming' },
            h(
              'div',
              { className: 'fm-script-msg-role' },
              h('span', null, assist.auto ? T('script.autoReview') : T('script.assistant')),
              h('span', { className: 'fm-hint' }, T('script.thinking')),
              h(IconBtn, { icon: 'close', size: 13, title: T('script.stop'), onClick: () => store.cancelScriptAssist() }),
            ),
            assist.web && assist.web.status === 'start'
              ? h(
                  'div',
                  { className: 'fm-script-webstatus' },
                  h('i', { className: 'fm-spinner' }),
                  h('span', null, T('script.searchingWeb', { q: (assist.web.queries || []).join(' / ') || '…' })),
                )
              : assist.web && assist.web.status === 'done'
                ? h(
                    'div',
                    { className: 'fm-script-webstatus is-done' },
                    h('span', null, T('script.webFound', { n: (assist.web.sources || []).length })),
                    assist.web.skipped && !(assist.web.sources || []).length
                      ? h('span', { className: 'fm-hint' }, T('script.webFailed', { msg: assist.web.skipped }))
                      : null,
                  )
                : null,
            assist.reasoning
              ? h(
                  'details',
                  { className: 'fm-cot is-live', open: true },
                  h(
                    'summary',
                    null,
                    h('span', null, T('script.reasoning')),
                    h('span', { className: 'fm-hint' }, T('script.reasoningChars', { n: fmInt(assist.reasoning.length) })),
                  ),
                  h('div', { className: 'fm-cot-note' }, T('script.reasoningNote')),
                  h('pre', { className: 'fm-cot-text' }, assist.reasoning),
                )
              : h('div', { className: 'fm-script-thinking' }, h('i', { className: 'fm-spinner' }), h('span', null, T('script.thinking'))),
            assist.text ? h('div', { className: 'fm-md fm-script-msg-body' }, fmMdRender(assist.text)) : null,
          )
        : null,
      !streaming && assist.error && assist.sectionId === activeId && (assist.reasoning || assist.text)
        ? h(
            'div',
            { className: 'fm-script-msg is-assistant' },
            assist.reasoning
              ? h(
                  'details',
                  { className: 'fm-cot', open: true },
                  h(
                    'summary',
                    null,
                    h('span', null, T('script.reasoning')),
                    h('span', { className: 'fm-hint' }, T('script.reasoningChars', { n: fmInt(assist.reasoning.length) })),
                  ),
                  h('pre', { className: 'fm-cot-text' }, assist.reasoning),
                )
              : null,
            assist.text ? h('div', { className: 'fm-md fm-script-msg-body' }, fmMdRender(assist.text)) : null,
          )
        : null,
      !streaming && assist.error && assist.sectionId === activeId
        ? h(
            'div',
            { className: 'fm-ai-error' },
            h('div', { className: 'fm-alert' }, T('script.assistFailed') + '：' + assist.error),
            h(
              'div',
              { className: 'fm-error-model' },
              h('span', { className: 'fm-hint' }, T('script.errorHint')),
              h(Btn, { size: 'sm', icon: 'refresh', onClick: () => ask('review', '') }, T('action.retry')),
            ),
          )
        : null,
      !streaming && assist.cancelled && assist.text && assist.sectionId === activeId
        ? h('p', { className: 'fm-hint' }, T('script.cancelled') + '：' + assist.text.slice(-80))
        : null,
    ),
    h(
      'div',
      { className: 'fm-script-chat-input' },
      h('textarea', {
        className: 'fm-input fm-textarea',
        rows: 2,
        value: question,
        placeholder: T('script.askPh'),
        disabled: !activeSection,
        onChange: (event) => setQuestion(event.target.value),
        onKeyDown: (event) => {
          if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent?.isComposing && !event.isComposing) {
            event.preventDefault()
            send()
          }
        },
      }),
      h(
        Btn,
        {
          variant: 'primary',
          icon: 'play',
          disabled: streaming || !question.trim() || !activeSection,
          onClick: send,
        },
        T('script.send'),
      ),
    ),
  )
}

/* ---------------- 根组件 ---------------- */

function ScriptNavItem({ section, index, active, words, onClick }) {
  const target = fmNum(section.targetChars)
  const status = section.status || 'open'
  return h(
    'button',
    {
      type: 'button',
      className: 'fm-script-nav-item' + (active ? ' is-active' : '') + ' is-' + status,
      title: section.brief || section.title || '',
      onClick,
    },
    h('span', { className: 'fm-script-nav-no' }, String(index + 1).padStart(2, '0')),
    h(
      'span',
      { className: 'fm-script-nav-main' },
      h('span', { className: 'fm-script-nav-title' }, section.title || T('script.untitledSection')),
      h(
        'span',
        { className: 'fm-script-nav-meta' },
        h('i', { className: 'fm-script-nav-dot' }),
        h('span', null, T('script.kind.' + (section.kind || 'question'))),
        h(
          'span',
          { className: 'fm-script-nav-chars' + (words >= target && target ? ' is-done' : '') },
          target ? T('script.navChars', { n: fmInt(words), target: fmInt(target) }) : T('script.navCharsNoTarget', { n: fmInt(words) }),
        ),
      ),
    ),
  )
}

function ScriptEditor({ project, store }) {
  const script = project.stages.script
  const outline = project.stages.outline || {}
  const sections = (outline.sections || []).filter((section) => section && section.status !== 'cut')
  const [activeId, setActiveId] = useState(sections[0] ? sections[0].id : '')
  const [sideOpen, setSideOpen] = useState({ context: true, chat: true })
  const lastAutoRef = useRef('')
  const toggleSide = (key) => setSideOpen((prev) => ({ ...prev, [key]: !prev[key] }))
  const sectionIds = sections.map((section) => section.id).join(',')
  const activeIndex = Math.max(0, sections.findIndex((section) => section.id === activeId))
  const activeSection = sections.find((section) => section.id === activeId) || sections[0] || null
  const activeDraft = activeSection ? fmScriptDraft(script, activeSection.id) : null
  const activeText = activeDraft ? String(activeDraft.text || '') : ''
  const sectionSig = activeSection
    ? [
        activeSection.id,
        activeSection.title,
        activeSection.brief,
        (activeSection.keyPoints || []).join('|'),
        (activeSection.refs || []).join(','),
      ].join('\u0001')
    : ''
  const words = fmWordCount(project)
  const targetTotal = sections.reduce((total, section) => total + fmNum(section.targetChars), 0)
  const patch = fmProjectPatcher(store, project.id)
  const assist = store.script.assist
  const contextQuery = store.script.context.query || ''
  const outlineStats = fmOutlineStats(project)

  useEffect(() => {
    if (!sections.length) {
      setActiveId('')
      return
    }
    if (!sections.some((section) => section.id === activeId)) setActiveId(sections[0].id)
  }, [project.id, sectionIds])

  useEffect(() => {
    if (!store.ai.status.checked) store.refreshAiStatus()
    if (!store.ai.models.loaded && !store.ai.models.loading) store.refreshAiModels()
    store.refreshScriptModelInfo(project.id)
    // 切期时清掉上一期的资料搜索结果，避免把 A 期的搜索词带进 B 期。
    store.setScript({
      context: { ...store.script.context, sectionId: '', query: '', refs: [], stats: null, loading: true },
    })
  }, [project.id])

  // 相关资料跟随当前小节：停笔 2.5 秒才检索一次，避免边写边刷新闪烁；想立刻更新点刷新按钮。
  useEffect(() => {
    const sectionId = activeSection ? activeSection.id : ''
    const timer = setTimeout(() => {
      store.refreshScriptContext(project.id, sectionId, activeSection ? activeText : '', contextQuery)
    }, 2500)
    return () => clearTimeout(timer)
  }, [project.id, sectionSig, activeText, contextQuery])

  // 停笔自动检查：默认关闭；开启后同一段文字只自动查一次。
  useEffect(() => {
    if (!script.assistant.autoCheck || !activeSection || assist.running) return undefined
    const text = activeText.trim()
    if (text.length < 30) return undefined
    const hash = `${activeSection.id}:${text.length}:${text.slice(0, 24)}:${text.slice(-24)}`
    if (lastAutoRef.current === hash) return undefined
    const timer = setTimeout(() => {
      lastAutoRef.current = hash
      store.askScriptAssistant(project.id, { sectionId: activeSection.id, mode: 'review', auto: true })
    }, 12000)
    return () => clearTimeout(timer)
  }, [script.assistant.autoCheck, activeSection ? activeSection.id : '', activeText, assist.running])

  const askFor = (mode, sectionId, selection) => {
    store.askScriptAssistant(project.id, { sectionId, mode, selection })
  }
  const goOutline = () =>
    store.updateProject(project.id, T('stage.outline'), (draft) => {
      draft.stage = 'outline'
    })
  const goNext = () => {
    const next = sections[Math.min(activeIndex + 1, sections.length - 1)]
    if (next) setActiveId(next.id)
  }
  const goPrev = () => {
    const prev = sections[Math.max(activeIndex - 1, 0)]
    if (prev) setActiveId(prev.id)
  }

  const ids = new Set(sections.map((section) => section.id))
  const orphans = (script.drafts || []).filter((draft) => draft.outlineId && !ids.has(draft.outlineId))

  return h(
    'div',
    { className: 'fm-stage fm-script' },
    h(
      'div',
      { className: 'fm-script-bar' },
      h(
        'div',
        { className: 'fm-script-stat' },
        h('strong', null, T('script.words', { n: fmInt(words) })),
        h('span', { className: 'fm-hint' }, T('script.navSummary', { n: sections.length, target: fmInt(targetTotal), refs: outlineStats.refs })),
      ),
      h(
        'div',
        { className: 'fm-script-bar-actions' },
        h('span', { className: 'fm-hint' }, T('script.targetMinutes')),
        h(Input, {
          type: 'number',
          className: 'fm-input-narrow',
          value: script.targetMinutes || '',
          onChange: (value) =>
            patch('typing', (draft) => {
              draft.stages.script.targetMinutes = Number(value) || 0
            }),
        }),
        h(AiModelPicker, { store }),
        h(Btn, { size: 'sm', icon: 'script', onClick: goOutline }, T('script.toOutline')),
      ),
    ),
    sections.length
      ? h(
          'div',
          { className: 'fm-script-layout fm-script-layout-v2' },
          h(
            'nav',
            { className: 'fm-script-nav', 'aria-label': T('script.navTitle') },
            h(
              'div',
              { className: 'fm-script-nav-head' },
              h('strong', null, T('script.navTitle')),
              h('span', { className: 'fm-hint' }, T('script.navHint')),
            ),
            h(
              'div',
              { className: 'fm-script-nav-list' },
              sections.map((section, index) =>
                h(ScriptNavItem, {
                  key: section.id,
                  section,
                  index,
                  active: activeSection && activeSection.id === section.id,
                  words: fmScriptSectionWords(script, section.id),
                  onClick: () => setActiveId(section.id),
                }),
              ),
            ),
            h(
              'div',
              { className: 'fm-script-nav-foot' },
              h(Btn, { size: 'sm', icon: 'plus', onClick: goOutline }, T('script.addInOutline')),
              h(
                'span',
                { className: 'fm-hint' },
                T('script.navProgress', { n: fmProjectProgress(project).done, total: fmProjectProgress(project).total }),
              ),
            ),
          ),
          h(
            'div',
            { className: 'fm-script-main fm-script-write' },
            activeSection
              ? h(ScriptWritingSection, {
                  key: activeSection.id,
                  project,
                  store,
                  section: activeSection,
                  index: activeIndex,
                  active: true,
                  onActivate: setActiveId,
                  onAsk: askFor,
                })
              : null,
            h(
              'div',
              { className: 'fm-script-write-nav' },
              h(
                Btn,
                { size: 'sm', icon: 'chevronLeft', disabled: activeIndex <= 0, onClick: goPrev },
                T('script.prevSection'),
              ),
              h('span', { className: 'fm-hint' }, `${activeIndex + 1} / ${sections.length}`),
              h(
                Btn,
                { size: 'sm', icon: 'chevronRight', disabled: activeIndex >= sections.length - 1, onClick: goNext },
                T('script.nextSection'),
              ),
            ),
            orphans.length
              ? h(
                  'div',
                  { className: 'fm-block fm-script-orphans' },
                  h(SectionHead, { title: T('script.orphanTitle'), hint: T('script.orphanHint') }),
                  orphans.map((draft) =>
                    h(
                      'div',
                      { className: 'fm-script-orphan', key: draft.id },
                      h('p', null, String(draft.text || '').slice(0, 220) || T('misc.none')),
                      h(
                        'div',
                        { className: 'fm-script-orphan-actions' },
                        h(
                          Btn,
                          {
                            size: 'sm',
                            icon: 'copy',
                            onClick: () => fmCopyText(draft.text || '').then(() => store.toast({ text: T('toast.copied'), kind: 'info' })),
                          },
                          T('action.copy'),
                        ),
                        h(IconBtn, {
                          icon: 'trash',
                          size: 14,
                          danger: true,
                          title: T('script.orphanDelete'),
                          onClick: () =>
                            patch(T('script.orphanDelete'), (draftProject) => {
                              draftProject.stages.script.drafts = draftProject.stages.script.drafts.filter((row) => row.id !== draft.id)
                            }),
                        }),
                      ),
                    ),
                  ),
                )
              : null,
            h(
              'div',
              { className: 'fm-block' },
              h(Field, { label: T('script.notes') }, h(TextArea, {
                value: script.notes,
                rows: 2,
                placeholder: T('script.notes.ph'),
                onChange: (value) =>
                  patch('typing', (draft) => {
                    draft.stages.script.notes = value
                  }),
              })),
            ),
          ),
          h(
            'aside',
            { className: 'fm-script-side' },
            h(ScriptContextCard, {
              project,
              store,
              activeSection,
              open: sideOpen.context,
              onToggle: () => toggleSide('context'),
            }),
            h(ScriptChatCard, {
              project,
              store,
              activeSection,
              open: sideOpen.chat,
              onToggle: () => toggleSide('chat'),
            }),
          ),
        )
      : h(
          'div',
          { className: 'fm-script-empty-outline' },
          h(EmptyState, {
            title: T('script.needOutlineTitle'),
            body: T('script.needOutlineBody'),
            actions: h(
              'div',
              { className: 'fm-empty-actions' },
              h(Btn, { variant: 'primary', icon: 'script', onClick: goOutline }, T('script.goOutline')),
            ),
          }),
        ),
  )
}
