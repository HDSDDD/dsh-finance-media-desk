/* 研究阶段：研究目标 → 可编辑大纲 → 资料收件箱（网页/摘抄/文件）→ 结论与引用 → 研究稿。
 * 大纲、资料提炼、研究稿三类 AI 调用都走后端 /research/* 路由；提示词在 prompts/research-*.md。 */

function fmResearchSectionName(project, sectionId) {
  const sections = project.stages.research.outline.sections || []
  const section = sections.find((row) => row.id === sectionId)
  return section ? section.title : ''
}

function fmResearchMaterial(project, sourceId) {
  const materials = project.stages.research.materials || []
  return materials.find((row) => row.id === sourceId) || null
}

function fmResearchStats(project) {
  const research = project.stages.research
  const sections = research.outline.sections || []
  return {
    sections: sections.length,
    sectionsDone: sections.filter((row) => row.status === 'done').length,
    materials: research.materials.length,
    findings: research.findings.length,
    thesis: research.draft ? research.draft.thesis || '' : '',
  }
}

/* ---------- 极简 Markdown 渲染（研究稿展示用） ---------- */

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

/* ---------- 研究目标 ---------- */

/** AI 出错时把模型选择放在错误旁边：额度用完/模型不可用时可以当场换。 */
function AiErrorNotice({ store, children }) {
  return h(
    'div',
    { className: 'fm-ai-error' },
    h('div', { className: 'fm-alert' }, children),
    h(
      'div',
      { className: 'fm-error-model' },
      h('span', { className: 'fm-hint' }, T('research.modelSwitchHint')),
      h(AiModelPicker, { store }),
      h(
        Btn,
        { size: 'sm', icon: 'play', disabled: store.research.pinging, onClick: () => store.pingAiModel() },
        store.research.pinging ? T('research.pinging') : T('research.pingModel'),
      ),
    ),
  )
}

function ResearchGoalCard({ project, store }) {
  const patch = fmProjectPatcher(store, project.id)
  const goal = project.stages.research.goal
  const set = (key, value) =>
    patch('typing', (draft) => {
      draft.stages.research.goal[key] = value
    })
  return h(
    'div',
    { className: 'fm-block' },
    h(SectionHead, { title: T('research.goalTitle'), hint: T('research.subtitle') }),
    h(
      'div',
      { className: 'fm-form-grid' },
      h(Field, { label: T('research.goalTitle') }, h(Input, {
        value: goal.title,
        placeholder: T('research.goalTitle.ph'),
        onChange: (value) => set('title', value),
      })),
      h(Field, { label: T('research.goalSuccess') }, h(Input, {
        value: goal.success,
        placeholder: T('research.goalSuccess.ph'),
        onChange: (value) => set('success', value),
      })),
      h(Field, { label: T('research.goalQuestion'), wide: true }, h(TextArea, {
        value: goal.question,
        rows: 2,
        placeholder: T('research.goalQuestion.ph'),
        onChange: (value) => set('question', value),
      })),
      h(Field, { label: T('research.goalScope'), wide: true }, h(TextArea, {
        value: goal.scope,
        rows: 2,
        placeholder: T('research.goalScope.ph'),
        onChange: (value) => set('scope', value),
      })),
    ),
  )
}

/* ---------- 研究大纲 ---------- */

function ResearchOutlineCard({ project, store }) {
  const patch = fmProjectPatcher(store, project.id)
  const research = project.stages.research
  const outline = research.outline
  const scratch = store.research
  const status = store.ai.status
  const [feedback, setFeedback] = useState('')
  const sections = outline.sections || []
  const disabled = !status.checked || status.unavailable || !status.llm || scratch.outlineLoading
  const rounds = outline.rounds || []

  const setSection = (index, key, value) =>
    patch('typing', (draft) => {
      const target = draft.stages.research.outline.sections[index]
      if (target) target[key] = value
    })
  const moveSection = (index, delta) =>
    patch(T('research.outline'), (draft) => {
      const rows = draft.stages.research.outline.sections
      const next = index + delta
      if (next < 0 || next >= rows.length) return
      const [row] = rows.splice(index, 1)
      rows.splice(next, 0, row)
    })
  const removeSection = (index) =>
    patch(T('research.deleteSection'), (draft) => {
      draft.stages.research.outline.sections.splice(index, 1)
    })
  const addSection = () =>
    patch(T('research.addSection'), (draft) => {
      draft.stages.research.outline.sections.push({
        id: fmNewId('sec'),
        title: '',
        kind: 'question',
        note: '',
        status: 'open',
        priority: 'normal',
        queries: [],
      })
    })

  return h(
    'div',
    { className: 'fm-block' },
    h(SectionHead, {
      title: T('research.outline'),
      hint: T('research.outlineHint'),
      actions: h(
        'div',
        { className: 'fm-ai-actions' },
        h(AiModelPicker, { store }),
        h(
          Btn,
          {
            size: 'sm',
            icon: 'plus',
            onClick: addSection,
          },
          T('research.addSection'),
        ),
        h(
          Btn,
          {
            size: 'sm',
            variant: sections.length ? 'ghost' : 'primary',
            icon: 'refresh',
            disabled,
            onClick: () => store.generateResearchOutline(project.id, ''),
          },
          scratch.outlineLoading
            ? T('research.outlineLoading')
            : sections.length
              ? T('research.regenOutline')
              : T('research.generateOutline'),
        ),
      ),
    }),
    outline.promptVersion || outline.at
      ? h(
          'div',
          { className: 'fm-ai-meta' },
          outline.promptVersion ? h('span', { className: 'fm-tag' }, T('research.outlineVersion', { v: outline.promptVersion })) : null,
          outline.at
            ? h('span', { className: 'fm-hint' }, T('ai.lastRun', { time: fmFormatDateTime(outline.at), model: outline.model || '' }))
            : null,
          outline.change ? h('span', { className: 'fm-hint' }, outline.change) : null,
        )
      : null,
    scratch.outlineError ? h(AiErrorNotice, { store }, T('toast.error', { msg: scratch.outlineError })) : null,
    (outline.angles || []).length
      ? h(
          'div',
          { className: 'fm-research-angles' },
          h('span', { className: 'fm-kv-label' }, T('research.angles')),
          outline.angles.map((angle) => h('span', { className: 'fm-tag', key: angle }, angle)),
        )
      : null,
    sections.length
      ? h(
          'div',
          { className: 'fm-outline-list' },
          sections.map((section, index) =>
            h(
              'div',
              { className: 'fm-outline-sec', key: section.id },
              h(
                'div',
                { className: 'fm-outline-sec-head' },
                h('span', { className: 'fm-outline-index' }, 'Q' + (index + 1)),
                h(Input, {
                  className: 'fm-outline-title',
                  value: section.title,
                  placeholder: T('research.sectionTitle.ph'),
                  onChange: (value) => setSection(index, 'title', value),
                }),
                h(Select, {
                  className: 'fm-select-sm',
                  value: section.kind,
                  options: optionList(FM_RESEARCH_SECTION_KINDS),
                  onChange: (value) => setSection(index, 'kind', value),
                }),
                h(Select, {
                  className: 'fm-select-sm',
                  value: section.status,
                  options: optionList(FM_RESEARCH_SECTION_STATUS),
                  onChange: (value) => setSection(index, 'status', value),
                }),
                h(Select, {
                  className: 'fm-select-sm',
                  value: section.priority,
                  options: optionList(FM_RESEARCH_PRIORITIES),
                  onChange: (value) => setSection(index, 'priority', value),
                }),
                h(IconBtn, {
                  icon: 'chevronLeft',
                  title: T('research.moveUp'),
                  size: 14,
                  disabled: index === 0,
                  onClick: () => moveSection(index, -1),
                }),
                h(IconBtn, {
                  icon: 'chevronDown',
                  title: T('research.moveDown'),
                  size: 14,
                  disabled: index === sections.length - 1,
                  onClick: () => moveSection(index, 1),
                }),
                h(IconBtn, {
                  icon: 'trash',
                  title: T('research.deleteSection'),
                  size: 14,
                  danger: true,
                  onClick: () => removeSection(index),
                }),
              ),
              h(TextArea, {
                value: section.note,
                rows: 2,
                placeholder: T('research.sectionNote.ph'),
                onChange: (value) => setSection(index, 'note', value),
              }),
              h(
                'div',
                { className: 'fm-outline-sec-foot' },
                h(Input, {
                  className: 'fm-outline-queries',
                  value: (section.queries || []).join('；'),
                  placeholder: T('research.sectionQuery.ph'),
                  onChange: (value) =>
                    setSection(
                      index,
                      'queries',
                      value
                        .split(/[；;]/)
                        .map((row) => row.trim())
                        .filter(Boolean)
                        .slice(0, 6),
                    ),
                }),
                h(
                  Btn,
                  {
                    size: 'sm',
                    icon: 'search',
                    disabled,
                    onClick: () =>
                      store.runResearchFindings(project.id, {
                        focusSectionIds: [section.id],
                        webSearch: scratch.webSearch,
                        searchQuery: '',
                      }),
                  },
                  T('research.runSection'),
                ),
              ),
            ),
          ),
        )
      : h('p', { className: 'fm-hint' }, T('research.outlineEmpty')),
    h(
      'div',
      { className: 'fm-outline-feedback' },
      h(TextArea, {
        value: feedback,
        rows: 2,
        placeholder: T('research.outlineFeedbackPh'),
        onChange: setFeedback,
      }),
      h(
        Btn,
        {
          size: 'sm',
          variant: 'primary',
          icon: 'refresh',
          disabled: disabled || !feedback.trim(),
          onClick: () => {
            const text = feedback.trim()
            store.generateResearchOutline(project.id, text).then((ok) => {
              if (ok) setFeedback('')
            })
          },
        },
        T('research.refineOutline'),
      ),
    ),
    outline.reply ? h('div', { className: 'fm-ai-reply' }, h('strong', null, T('research.outlineReply')), h('p', null, outline.reply)) : null,
    (outline.gaps || []).length
      ? h(
          'div',
          { className: 'fm-research-gaps' },
          h('span', { className: 'fm-kv-label' }, T('research.gaps')),
          h(
            'ul',
            { className: 'fm-plan-list' },
            outline.gaps.map((gap, index) => h('li', { key: index }, gap)),
          ),
        )
      : null,
    rounds.length
      ? h(
          'div',
          { className: 'fm-research-history' },
          h('span', { className: 'fm-kv-label' }, T('research.outlineHistory')),
          rounds.map((round, index) =>
            h(
              'div',
              { className: 'fm-history-row', key: round.id || index },
              h('strong', null, 'v' + (index + 1)),
              h('span', { className: 'fm-history-change' }, round.change || round.mode || ''),
              round.feedback ? h('em', { className: 'fm-history-feedback' }, round.feedback) : null,
              h(
                Btn,
                { size: 'sm', icon: 'undo', onClick: () => store.adoptOutlineRound(project.id, round.id) },
                T('research.outlineRestore'),
              ),
            ),
          ),
        )
      : null,
  )
}

/* ---------- 资料收件箱 ---------- */

function MaterialInbox({ project, store }) {
  const patch = fmProjectPatcher(store, project.id)
  const research = project.stages.research
  const scratch = store.research
  const sections = research.outline.sections || []
  const [tab, setTab] = useState('url')
  const [urlText, setUrlText] = useState('')
  const [urlNote, setUrlNote] = useState('')
  const [excerptTitle, setExcerptTitle] = useState('')
  const [excerptText, setExcerptText] = useState('')
  const [excerptNote, setExcerptNote] = useState('')
  const [fileNote, setFileNote] = useState('')
  const [files, setFiles] = useState([])
  const [sectionId, setSectionId] = useState('')
  const [dragging, setDragging] = useState(false)
  const fileRef = useRef(null)
  const sectionOptions = [{ value: '', label: T('research.sectionAll') }].concat(
    sections.map((section) => ({ value: section.id, label: section.title || T('misc.untitled') })),
  )

  const addUrls = () => {
    const urls = urlText
      .split(/\s+/)
      .map((row) => row.trim())
      .filter(Boolean)
    if (!urls.length) {
      store.toast({ text: T('research.needUrl'), kind: 'warn' })
      return
    }
    store
      .addResearchMaterials(project.id, {
        kind: 'url',
        urls,
        note: urlNote,
        sectionIds: sectionId ? [sectionId] : [],
      })
      .then((ok) => {
        if (ok) {
          setUrlText('')
          setUrlNote('')
        }
      })
  }
  const addExcerpt = () => {
    if (!excerptText.trim()) {
      store.toast({ text: T('research.needExcerpt'), kind: 'warn' })
      return
    }
    store
      .addResearchMaterials(project.id, {
        kind: 'excerpt',
        text: excerptText,
        title: excerptTitle,
        note: excerptNote,
        sectionIds: sectionId ? [sectionId] : [],
      })
      .then((ok) => {
        if (ok) {
          setExcerptText('')
          setExcerptTitle('')
          setExcerptNote('')
        }
      })
  }
  const addFiles = () => {
    if (!files.length) {
      store.toast({ text: T('research.needFile'), kind: 'warn' })
      return
    }
    store
      .addResearchMaterials(project.id, {
        kind: 'file',
        files,
        note: fileNote,
        sectionIds: sectionId ? [sectionId] : [],
      })
      .then((ok) => {
        if (ok) {
          setFiles([])
          setFileNote('')
        }
      })
  }
  const dropFiles = (event) => {
    event.preventDefault()
    setDragging(false)
    const list = Array.from((event.dataTransfer && event.dataTransfer.files) || [])
    if (list.length) {
      setFiles(list)
      setTab('file')
    }
  }

  const materials = research.materials || []
  const folder = scratch.folder
  const digesting = scratch.digesting || { running: false, code: '', done: 0, total: 0, error: '' }
  const needsDigest = materials.filter(
    (row) => Number(row.chars) >= 20000 && (!row.digest || row.digest.status !== 'ok'),
  ).length

  return h(
    'div',
    {
      className: 'fm-block' + (dragging ? ' is-dragging' : ''),
      onDragOver: (event) => {
        event.preventDefault()
        setDragging(true)
      },
      onDragLeave: () => setDragging(false),
      onDrop: dropFiles,
    },
    h(SectionHead, {
      title: T('research.materials'),
      hint: T('research.materialsHint'),
      actions: h(
        'div',
        { className: 'fm-ai-actions' },
        h(AiModelPicker, { store }),
        needsDigest
          ? h(
              Btn,
              {
                size: 'sm',
                icon: 'script',
                disabled: digesting.running,
                onClick: () => store.digestMissingMaterials(project.id),
              },
              T('research.digestMissing', { n: needsDigest }),
            )
          : null,
        h(
          Btn,
          {
            size: 'sm',
            variant: 'primary',
            icon: 'research',
            disabled: scratch.materialLoading || !materials.length,
            onClick: () => store.organizeResearchMaterials(project.id),
          },
          scratch.materialLoading ? T('research.organizing') : T('research.organize'),
        ),
        h(
          Btn,
          { size: 'sm', icon: 'folder', onClick: () => store.refreshResearchFolder(project.id) },
          scratch.folderLoading ? '…' : T('research.refreshFolder'),
        ),
      ),
    }),
    digesting.running
      ? h(
          'div',
          { className: 'fm-digest-progress' },
          h('i', { className: 'fm-spinner fm-spinner-sm' }),
          h('span', null, T('research.digesting', { done: digesting.done, total: digesting.total, code: digesting.code })),
        )
      : digesting.total
        ? h(
            'p',
            { className: 'fm-hint' },
            digesting.error
              ? T('research.digestError', { msg: digesting.error })
              : T('research.digestDone', { n: digesting.done }),
          )
        : null,
    h(
      'div',
      { className: 'fm-folder-line' },
      h(Icon, { name: 'folder', size: 14 }),
      h(
        'span',
        { className: 'fm-folder-path', title: folder ? folder.base : '' },
        folder ? folder.base : T('research.folderNotBound'),
      ),
      folder
        ? h(
            'span',
            { className: 'fm-hint' },
            T('research.folderCounts', {
              url: folder.counts ? folder.counts.url || 0 : 0,
              excerpt: folder.counts ? folder.counts.excerpt || 0 : 0,
              file: folder.counts ? folder.counts.file || 0 : 0,
              notes: folder.notesFiles ? folder.notesFiles.length : 0,
            }),
          )
        : null,
    ),
    h('p', { className: 'fm-hint' }, T('research.folderHint')),
    h(
      'div',
      { className: 'fm-tabs' },
      FM_RESEARCH_TABS.map((item) =>
        h(
          Chip,
          { key: item.value, active: tab === item.value, onClick: () => setTab(item.value) },
          T(item.key),
        ),
      ),
    ),
    h(
      'div',
      { className: 'fm-material-model' },
      h('span', { className: 'fm-kv-label' }, T('research.model')),
      h(AiModelPicker, { store }),
      h('span', { className: 'fm-hint' }, T('research.modelHintShort')),
    ),
    h(
      'div',
      { className: 'fm-material-form' },
      tab === 'url'
        ? h(
            'div',
            { className: 'fm-material-form-body' },
            h(TextArea, {
              value: urlText,
              rows: 3,
              placeholder: T('research.urlPh'),
              onChange: setUrlText,
            }),
            h(Input, { value: urlNote, placeholder: T('research.urlNotePh'), onChange: setUrlNote }),
            h(
              'div',
              { className: 'fm-material-form-foot' },
              h(Select, {
                className: 'fm-select-sm',
                value: sectionId,
                options: sectionOptions,
                onChange: setSectionId,
              }),
              h(
                Btn,
                { size: 'sm', variant: 'primary', icon: 'download', disabled: scratch.materialLoading, onClick: addUrls },
                scratch.materialLoading ? T('research.materialLoading') : T('research.addMaterial'),
              ),
            ),
          )
        : tab === 'excerpt'
          ? h(
              'div',
              { className: 'fm-material-form-body' },
              h(Input, { value: excerptTitle, placeholder: T('research.excerptTitlePh'), onChange: setExcerptTitle }),
              h(TextArea, {
                value: excerptText,
                rows: 5,
                placeholder: T('research.excerptTextPh'),
                onChange: setExcerptText,
              }),
              h(Input, { value: excerptNote, placeholder: T('research.excerptNotePh'), onChange: setExcerptNote }),
              h(
                'div',
                { className: 'fm-material-form-foot' },
                h(Select, {
                  className: 'fm-select-sm',
                  value: sectionId,
                  options: sectionOptions,
                  onChange: setSectionId,
                }),
                h(
                  Btn,
                  { size: 'sm', variant: 'primary', icon: 'plus', disabled: scratch.materialLoading, onClick: addExcerpt },
                  scratch.materialLoading ? T('research.materialLoading') : T('research.addMaterial'),
                ),
              ),
            )
          : h(
              'div',
              { className: 'fm-material-form-body' },
              h(
                'div',
                { className: 'fm-dropzone' },
                h('p', null, T('research.dropHint')),
                h(
                  Btn,
                  { size: 'sm', icon: 'folder', onClick: () => fileRef.current && fileRef.current.click() },
                  T('research.pickFiles'),
                ),
                h('input', {
                  type: 'file',
                  multiple: true,
                  style: { display: 'none' },
                  ref: fileRef,
                  onChange: (event) => {
                    setFiles(Array.from(event.target.files || []))
                    event.target.value = ''
                  },
                }),
                files.length
                  ? h(
                      'p',
                      { className: 'fm-hint' },
                      T('research.filesSelected', {
                        n: files.length,
                        names: files.map((file) => file.name).join('、').slice(0, 200),
                      }),
                    )
                  : null,
              ),
              h(Input, { value: fileNote, placeholder: T('research.fileNotePh'), onChange: setFileNote }),
              h(
                'div',
                { className: 'fm-material-form-foot' },
                h(Select, {
                  className: 'fm-select-sm',
                  value: sectionId,
                  options: sectionOptions,
                  onChange: setSectionId,
                }),
                h(
                  Btn,
                  { size: 'sm', variant: 'primary', icon: 'download', disabled: scratch.materialLoading, onClick: addFiles },
                  scratch.materialLoading ? T('research.materialLoading') : T('research.addMaterial'),
                ),
              ),
            ),
    ),
    scratch.materialError ? h(AiErrorNotice, { store }, scratch.materialError) : null,
    scratch.materialNote ? h('p', { className: 'fm-hint' }, scratch.materialNote) : null,
    materials.length
      ? h(
          'div',
          { className: 'fm-materials' },
          materials.map((material) =>
            h(
              'div',
              { className: 'fm-material', key: material.id },
              h('span', { className: 'fm-material-code' }, material.code || 'M'),
              h('span', { className: 'fm-material-kind' }, T('materialKind.' + material.kind)),
              h(
                'button',
                {
                  type: 'button',
                  className: 'fm-material-title',
                  title: material.title || material.url,
                  onClick: () => store.openResearchText(project.id, material),
                },
                material.title || material.url || T('misc.untitled'),
              ),
              h('span', { className: 'fm-material-meta' }, `${material.chars || 0} ${T('research.chars')}`),
              material.reliability
                ? h('span', { className: 'fm-tag', title: T('research.reliability') }, material.reliability)
                : null,
              material.summary
                ? h(
                    'span',
                    {
                      className: 'fm-material-summary',
                      title: [material.summary].concat(material.keyPoints || []).join('\n'),
                    },
                    material.summary,
                  )
                : null,
              (material.sectionIds || []).length
                ? h(
                    'span',
                    { className: 'fm-material-section' },
                    material.sectionIds
                      .map((id) => fmResearchSectionName(project, id))
                      .filter(Boolean)
                      .join('、'),
                  )
                : null,
              material.status && material.status !== 'ok'
                ? h('span', { className: 'fm-tag warn' }, T('materialStatus.' + material.status))
                : null,
              material.digest && material.digest.status === 'ok'
                ? h(
                    'span',
                    { className: 'fm-tag ok' },
                    material.digest.covered && material.digest.total && material.digest.covered < material.digest.total
                      ? T('research.digestBadgePartial', { n: material.digest.segments })
                      : T('research.digestBadge', { n: material.digest.segments }),
                  )
                : Number(material.chars) >= 20000 && material.kind !== 'excerpt'
                  ? h(IconBtn, {
                      icon: 'script',
                      title: T('research.digestOne'),
                      size: 14,
                      disabled: digesting.running,
                      onClick: () => store.digestMaterials(project.id, [material.id]),
                    })
                  : null,
              material.parseNote ? h('span', { className: 'fm-material-note', title: material.parseNote }, material.parseNote) : null,
              h(IconBtn, {
                icon: 'evidence',
                title: T('research.viewText'),
                size: 14,
                onClick: () => store.openResearchText(project.id, material),
              }),
              h(IconBtn, {
                icon: 'trash',
                title: T('research.removeMaterial'),
                size: 14,
                danger: true,
                onClick: () =>
                  fmConfirm(
                    store,
                    T('research.removeConfirm', { title: material.title || material.code || '' }),
                    () => store.removeResearchMaterial(project.id, material),
                  ),
              }),
            ),
          ),
        )
      : h('p', { className: 'fm-hint' }, T('research.materialEmpty')),
  )
}

/* ---------- 结论与引用 ---------- */

function FindingsPanel({ project, store }) {
  const research = project.stages.research
  const scratch = store.research
  const findings = research.findings || []
  const sections = research.outline.sections || []
  const [feedback, setFeedback] = useState('')
  const [editing, setEditing] = useState('')
  const disabled =
    !store.ai.status.checked || store.ai.status.unavailable || !store.ai.status.llm || scratch.findingsLoading
  const focusOptions = [{ value: '', label: T('research.focusAll') }].concat(
    sections.map((section, index) => ({ value: section.id, label: 'Q' + (index + 1) + '｜' + (section.title || T('misc.untitled')) })),
  )
  const groups = sections
    .map((section, index) => ({
      section,
      index,
      rows: findings.filter((row) => row.sectionId === section.id),
    }))
    .concat([{ section: null, index: -1, rows: findings.filter((row) => !row.sectionId) }])
    .filter((group) => group.rows.length || group.section)

  const run = () => {
    const focus = scratch.focusSectionId
    store.runResearchFindings(project.id, {
      focusSectionIds: focus ? [focus] : [],
      webSearch: scratch.webSearch,
      searchQuery: scratch.searchQuery,
      feedback: feedback.trim(),
    })
  }

  return h(
    'div',
    { className: 'fm-block' },
    h(SectionHead, {
      title: T('research.findings'),
      hint: T('research.findingsHint'),
      actions: h(
        'div',
        { className: 'fm-ai-actions' },
        h(AiModelPicker, { store }),
        h(Select, {
          className: 'fm-select',
          value: scratch.focusSectionId || '',
          options: focusOptions,
          onChange: (value) => store.setResearch({ focusSectionId: value }),
        }),
        h(
          Btn,
          { size: 'sm', variant: 'primary', icon: 'research', disabled, onClick: run },
          scratch.findingsLoading
            ? T('research.findingsLoading')
            : scratch.focusSectionId
              ? T('research.runSection')
              : T('research.runFindings'),
        ),
      ),
    }),
    h(
      'div',
      { className: 'fm-findings-bar' },
      h(
        'label',
        { className: 'fm-check' },
        h('input', {
          type: 'checkbox',
          checked: scratch.findingsDigestOnly !== false,
          onChange: (event) => store.setResearch({ findingsDigestOnly: event.target.checked }),
        }),
        h('span', null, T('research.digestOnly')),
      ),
      h(
        'label',
        { className: 'fm-check' },
        h('input', {
          type: 'checkbox',
          checked: scratch.webSearch !== false,
          onChange: (event) => store.setResearch({ webSearch: event.target.checked }),
        }),
        h('span', null, T('research.webSearch')),
      ),
      h(Input, {
        className: 'fm-input-grow',
        value: scratch.searchQuery || '',
        placeholder: T('research.searchQueryPh'),
        onChange: (value) => store.setResearch({ searchQuery: value }),
      }),
      h('span', { className: 'fm-hint' }, T('research.webSearchHint')),
    ),
    scratch.findingsError ? h(AiErrorNotice, { store }, scratch.findingsError) : null,
    scratch.findingsReply ? h('div', { className: 'fm-ai-reply' }, h('strong', null, T('research.findingsReply')), h('p', null, scratch.findingsReply)) : null,
    scratch.findingsSelection
      ? h(
          'div',
          { className: 'fm-selection-info' },
          h(
            'span',
            { className: 'fm-tag' },
            T('research.selectionInfo', {
              segments: (scratch.findingsSelection.picked && scratch.findingsSelection.picked.segments) || 0,
              chars: scratch.findingsSelection.usedChars || 0,
            }),
          ),
          (scratch.findingsSelection.gaps || []).length
            ? h(
                'span',
                { className: 'fm-hint' },
                T('research.selectionGaps') + '：' + scratch.findingsSelection.gaps.join('；'),
              )
            : null,
        )
      : null,
    (scratch.findingsWarnings || []).length
      ? h(
          'ul',
          { className: 'fm-alert fm-alert-list' },
          scratch.findingsWarnings.map((warning, index) => h('li', { key: index }, warning)),
        )
      : null,
    h(
      'div',
      { className: 'fm-findings-feedback' },
      h(TextArea, {
        value: feedback,
        rows: 2,
        placeholder: T('research.findingsFeedbackPh'),
        onChange: setFeedback,
      }),
    ),
    findings.length
      ? h(
          'div',
          { className: 'fm-finding-groups' },
          groups.map((group) =>
            h(
              'div',
              { className: 'fm-finding-group', key: group.section ? group.section.id : 'none' },
              h(
                'div',
                { className: 'fm-finding-group-head' },
                group.section
                  ? h('span', { className: 'fm-tag' }, 'Q' + (group.index + 1))
                  : h('span', { className: 'fm-tag' }, T('research.noSection')),
                h('strong', null, group.section ? group.section.title : ''),
                h('span', { className: 'fm-hint' }, group.rows.length + ' ' + T('research.finding')),
              ),
              group.rows.map((finding) => {
                const material = fmResearchMaterial(project, finding.sourceId)
                const metrics = [finding.metric, [finding.value, finding.unit].filter(Boolean).join(''), finding.period]
                  .filter(Boolean)
                  .join('｜')
                const isEditing = editing === finding.id
                return h(
                  'div',
                  { className: 'fm-finding', key: finding.id },
                  h(
                    'div',
                    { className: 'fm-finding-head' },
                    h('span', { className: 'fm-tag' }, T('confidence.' + (finding.confidence || 'medium'))),
                    h(Select, {
                      className: 'fm-select-sm',
                      value: finding.status || '待核',
                      options: optionList(FM_FINDING_STATUS),
                      onChange: (value) => store.updateResearchFinding(project.id, finding.id, { status: value }),
                    }),
                    finding.quote
                      ? finding.quoteVerified
                        ? h('span', { className: 'fm-tag ok' }, T('research.quoteVerified'))
                        : h('span', { className: 'fm-tag warn' }, T('research.quoteUnverified'))
                      : null,
                    h('span', { className: 'fm-finding-code' }, finding.sourceCode || '—'),
                    h(
                      'div',
                      { className: 'fm-finding-actions' },
                      material
                        ? h(Btn, {
                            size: 'sm',
                            icon: 'evidence',
                            onClick: () => store.openResearchText(project.id, material),
                          }, T('research.viewText'))
                        : null,
                      h(
                        Btn,
                        { size: 'sm', icon: 'script', onClick: () => setEditing(isEditing ? '' : finding.id) },
                        isEditing ? T('research.findingDone') : T('research.findingEdit'),
                      ),
                      h(IconBtn, {
                        icon: 'trash',
                        title: T('research.deleteFinding'),
                        size: 14,
                        danger: true,
                        onClick: () => store.deleteResearchFinding(project.id, finding.id),
                      }),
                    ),
                  ),
                  isEditing
                    ? h(TextArea, {
                        value: finding.statement,
                        rows: 3,
                        placeholder: T('research.findingPh'),
                        onChange: (value) =>
                          store.updateResearchFinding(project.id, finding.id, { statement: value }),
                      })
                    : h('p', { className: 'fm-finding-text' }, finding.statement),
                  metrics ? h('div', { className: 'fm-finding-metrics' }, metrics) : null,
                  finding.quote ? h('blockquote', { className: 'fm-finding-quote' }, finding.quote) : null,
                  finding.note ? h('p', { className: 'fm-hint' }, finding.note) : null,
                )
              }),
            ),
          ),
        )
      : h('p', { className: 'fm-hint' }, T('research.findingEmpty')),
    (scratch.findingsConflicts || []).length
      ? h(
          'div',
          { className: 'fm-research-gaps' },
          h('span', { className: 'fm-kv-label' }, T('research.conflicts')),
          scratch.findingsConflicts.map((row, index) =>
            h(
              'div',
              { className: 'fm-conflict', key: index },
              h('strong', null, row.statement),
              h('span', { className: 'fm-hint' }, (row.sources || []).join('、') + (row.note ? ' · ' + row.note : '')),
            ),
          ),
        )
      : null,
    (scratch.findingsGaps || []).length
      ? h(
          'div',
          { className: 'fm-research-gaps' },
          h('span', { className: 'fm-kv-label' }, T('research.gapsFound')),
          h('ul', { className: 'fm-plan-list' }, scratch.findingsGaps.map((gap, index) => h('li', { key: index }, gap))),
        )
      : null,
  )
}

/* ---------- 研究稿 ---------- */

function ResearchDraftCard({ project, store }) {
  const research = project.stages.research
  const scratch = store.research
  const draft = research.draft
  const [feedback, setFeedback] = useState('')
  const disabled = !store.ai.status.checked || store.ai.status.unavailable || !store.ai.status.llm || scratch.draftLoading
  const depth = (store.state.meta.research && store.state.meta.research.depth) || 'normal'
  const history = draft.rounds || []
  const hasDraft = Boolean(draft.markdown)

  return h(
    'div',
    { className: 'fm-block' },
    h(SectionHead, {
      title: T('research.draft'),
      hint: T('research.draftHint'),
      actions: h(
        'div',
        { className: 'fm-ai-actions' },
        h(Select, {
          className: 'fm-select-sm',
          value: depth,
          options: optionList(FM_RESEARCH_DEPTHS),
          onChange: (value) => store.setResearchDepth(value),
        }),
        h(AiModelPicker, { store }),
        h(
          Btn,
          { size: 'sm', icon: 'download', disabled: !hasDraft, onClick: () => store.exportResearchDraft(project.id) },
          T('research.exportDraft'),
        ),
        h(
          Btn,
          {
            size: 'sm',
            variant: hasDraft ? 'ghost' : 'primary',
            icon: 'script',
            disabled,
            onClick: () => store.generateResearchDraft(project.id, { feedback: '' }),
          },
          scratch.draftLoading
            ? T('research.draftLoading')
            : hasDraft
              ? T('research.regenDraft')
              : T('research.generateDraft'),
        ),
      ),
    }),
    h('p', { className: 'fm-hint' }, T('research.depthHint'), depth === 'deep' ? ' ' + T('research.deepNotice') : ''),
    scratch.draftError ? h(AiErrorNotice, { store }, T('toast.error', { msg: scratch.draftError })) : null,
    (scratch.draftWarnings || []).length
      ? h(
          'ul',
          { className: 'fm-alert fm-alert-list' },
          scratch.draftWarnings.map((warning, index) => h('li', { key: index }, warning)),
        )
      : null,
    hasDraft
      ? h(
          'div',
          { className: 'fm-draft' },
          h(
            'div',
            { className: 'fm-draft-meta' },
            h('span', { className: 'fm-tag' }, T('research.draftVersion', { n: history.length + 1 })),
            draft.promptVersion ? h('span', { className: 'fm-tag' }, T('ai.promptVersion', { v: draft.promptVersion })) : null,
            draft.at ? h('span', { className: 'fm-hint' }, T('ai.lastRun', { time: fmFormatDateTime(draft.at), model: draft.model || '' })) : null,
            draft.file ? h('span', { className: 'fm-hint' }, draft.file) : null,
          ),
          draft.thesis
            ? h(
                'div',
                { className: 'fm-draft-thesis' },
                h('span', { className: 'fm-kv-label' }, T('research.thesis')),
                h('p', null, draft.thesis),
              )
            : null,
          draft.reply ? h('div', { className: 'fm-ai-reply' }, h('strong', null, T('research.draftReply')), h('p', null, draft.reply)) : null,
          draft.change ? h('p', { className: 'fm-hint' }, T('research.outlineChange') + '：' + draft.change) : null,
          (draft.conclusions || []).length
            ? h(
                'div',
                { className: 'fm-conclusions' },
                h('span', { className: 'fm-kv-label' }, T('research.conclusions')),
                draft.conclusions.map((conclusion, index) =>
                  h(
                    'div',
                    { className: 'fm-conclusion', key: index },
                    h('p', { className: 'fm-conclusion-text' }, conclusion.text),
                    h(
                      'div',
                      { className: 'fm-conclusion-meta' },
                      h('span', { className: 'fm-tag' }, T('confidence.' + (conclusion.confidence || 'medium'))),
                      (conclusion.evidence || []).map((code) => h('span', { className: 'fm-tag', key: code }, code)),
                      conclusion.caveat ? h('span', { className: 'fm-hint' }, T('research.note') + '：' + conclusion.caveat) : null,
                      h(
                        Btn,
                        { size: 'sm', icon: 'topic', onClick: () => store.adoptResearchConclusion(project.id, conclusion) },
                        T('research.adoptConclusion'),
                      ),
                    ),
                  ),
                ),
              )
            : null,
          h('div', { className: 'fm-md' }, fmMdRender(draft.markdown)),
          (draft.citations || []).length
            ? h(
                'div',
                { className: 'fm-citations' },
                h('span', { className: 'fm-kv-label' }, T('research.citations')),
                draft.citations.map((citation) =>
                  h(
                    'div',
                    { className: 'fm-citation', key: citation.code },
                    h('strong', { className: 'fm-citation-code' }, citation.code),
                    h('span', { className: 'fm-citation-title' }, citation.title || ''),
                    citation.url
                      ? h(
                          'a',
                          { className: 'fm-link', href: citation.url, target: '_blank', rel: 'noreferrer' },
                          citation.url,
                        )
                      : null,
                    citation.quote ? h('em', { className: 'fm-citation-quote' }, citation.quote) : null,
                  ),
                ),
              )
            : null,
          (draft.openQuestions || []).length
            ? h(
                'div',
                { className: 'fm-research-gaps' },
                h('span', { className: 'fm-kv-label' }, T('research.openQuestions')),
                h('ul', { className: 'fm-plan-list' }, draft.openQuestions.map((question, index) => h('li', { key: index }, question))),
              )
            : null,
          (draft.coverage || []).length
            ? h(
                'div',
                { className: 'fm-research-gaps' },
                h('span', { className: 'fm-kv-label' }, T('research.coverage')),
                h(
                  'div',
                  { className: 'fm-coverage' },
                  draft.coverage.map((row, index) =>
                    h(
                      'div',
                      { className: 'fm-coverage-row', key: index },
                      h('span', { className: 'fm-tag' }, 'Q' + (index + 1)),
                      h('span', null, fmResearchSectionName(project, row.section) || row.section || ''),
                      h('span', { className: 'fm-tag' }, T('research.coverage.' + (row.status || 'partial'))),
                      row.note ? h('span', { className: 'fm-hint' }, row.note) : null,
                    ),
                  ),
                ),
              )
            : null,
          history.length
            ? h(
                'div',
                { className: 'fm-research-history' },
                h('span', { className: 'fm-kv-label' }, T('research.draftHistory')),
                history.map((round, index) =>
                  h(
                    'div',
                    { className: 'fm-history-row', key: round.id || index },
                    h('strong', null, 'v' + (index + 1)),
                    h('span', { className: 'fm-history-change' }, round.change || ''),
                    round.feedback ? h('em', { className: 'fm-history-feedback' }, round.feedback) : null,
                    h(
                      Btn,
                      { size: 'sm', icon: 'undo', onClick: () => store.adoptResearchDraftRound(project.id, round.id) },
                      T('research.draftRestore'),
                    ),
                  ),
                ),
              )
            : null,
        )
      : h('p', { className: 'fm-hint' }, T('research.draftEmpty')),
    h(
      'div',
      { className: 'fm-outline-feedback' },
      h(TextArea, {
        value: feedback,
        rows: 2,
        placeholder: T('research.draftFeedbackPh'),
        onChange: setFeedback,
      }),
      h(
        Btn,
        {
          size: 'sm',
          variant: 'primary',
          icon: 'refresh',
          disabled: disabled || !feedback.trim(),
          onClick: () => {
            const text = feedback.trim()
            store.generateResearchDraft(project.id, { feedback: text }).then((ok) => {
              if (ok) setFeedback('')
            })
          },
        },
        T('research.refineDraft'),
      ),
    ),
  )
}

/* ---------- 资料正文弹窗 ---------- */

function MaterialTextModal({ store }) {
  const modal = store.research.textModal
  if (!modal) return null
  const material = modal.material || {}
  return h(
    Modal,
    {
      title: [material.code, material.title].filter(Boolean).join(' · ') || T('research.viewText'),
      wide: true,
      onClose: () => store.closeResearchText(),
      footer: h(
        'div',
        { className: 'fm-modal-actions' },
        modal.path
          ? h(Btn, { icon: 'copy', onClick: () => store.copyPath(modal.path) }, T('action.copy'))
          : null,
        material.url
          ? h(
              Btn,
              {
                icon: 'external',
                onClick: () => window.open(material.url, '_blank', 'noopener,noreferrer'),
              },
              T('research.openSource'),
            )
          : null,
        h(Btn, { onClick: () => store.closeResearchText() }, T('action.close')),
      ),
    },
    modal.loading
      ? h('div', { className: 'fm-loading-inline' }, h('i', { className: 'fm-spinner' }), h('span', null, T('misc.loading')))
      : h(
          'div',
          { className: 'fm-material-text-body' },
          modal.digest && modal.digest.overview
            ? h(
                'div',
                { className: 'fm-digest' },
                h(
                  'div',
                  { className: 'fm-digest-head' },
                  h('span', { className: 'fm-tag ok' }, T('research.digestBadge', { n: (modal.digest.segments || []).length })),
                  h('strong', null, modal.digest.overview.title || material.title || ''),
                  h('span', { className: 'fm-hint' }, modal.digest.truncated ? T('research.digestPartialTip') : T('research.digestHint')),
                ),
                h('p', { className: 'fm-digest-summary' }, modal.digest.overview.summary || ''),
                (modal.digest.overview.conclusions || []).length
                  ? h(
                      'div',
                      { className: 'fm-digest-block' },
                      h('span', { className: 'fm-kv-label' }, T('research.conclusions')),
                      h(
                        'ul',
                        { className: 'fm-plan-list' },
                        modal.digest.overview.conclusions.slice(0, 6).map((row, index) => h('li', { key: index }, row)),
                      ),
                    )
                  : null,
                (modal.digest.overview.dataPoints || []).length
                  ? h(
                      'div',
                      { className: 'fm-digest-block' },
                      h('span', { className: 'fm-kv-label' }, T('research.dataPoints')),
                      h(
                        'ul',
                        { className: 'fm-plan-list' },
                        modal.digest.overview.dataPoints.slice(0, 8).map((row, index) =>
                          h(
                            'li',
                            { key: index },
                            [row.metric, [row.value, row.unit].filter(Boolean).join(''), row.period ? `（${row.period}）` : '']
                              .filter(Boolean)
                              .join(' ') + (row.where ? `　@${row.where}` : ''),
                          ),
                        ),
                      ),
                    )
                  : null,
                (modal.digest.segments || []).length
                  ? h(
                      'div',
                      { className: 'fm-digest-block' },
                      h('span', { className: 'fm-kv-label' }, T('research.segments')),
                      (modal.digest.segments || []).map((segment) =>
                        h(
                          'div',
                          { className: 'fm-digest-segment', key: segment.index },
                          h('strong', null, `第 ${segment.index} 段`),
                          h('span', { className: 'fm-digest-segment-title' }, segment.title || ''),
                          h('span', { className: 'fm-hint' }, segment.summary || ''),
                        ),
                      ),
                    )
                  : null,
              )
            : null,
          modal.error ? h('p', { className: 'fm-alert' }, modal.error) : null,
          h('pre', { className: 'fm-material-text' }, modal.content || T('research.textEmpty')),
        ),
  )
}

/* ---------- 研究阶段根组件 ---------- */

function ResearchEditor({ project, store }) {
  useEffect(() => {
    store.refreshResearchFolder(project.id)
  }, [project.id, project.folder])
  useEffect(() => {
    if (!store.ai.status.checked) store.refreshAiStatus()
    if (!store.ai.models.loaded && !store.ai.models.loading) store.refreshAiModels()
  }, [])
  return h(
    'div',
    { className: 'fm-stage fm-research' },
    h(
      'div',
      { className: 'fm-research-modelbar' },
      h('span', { className: 'fm-kv-label' }, T('research.model')),
      h(AiModelPicker, { store }),
      h(
        Btn,
        {
          size: 'sm',
          icon: 'play',
          disabled: store.research.pinging,
          onClick: () => store.pingAiModel(),
        },
        store.research.pinging ? T('research.pinging') : T('research.pingModel'),
      ),
      h('span', { className: 'fm-hint' }, T('research.modelHint')),
    ),
    h(ResearchGoalCard, { project, store }),
    h(ResearchOutlineCard, { project, store }),
    h(MaterialInbox, { project, store }),
    h(FindingsPanel, { project, store }),
    h(ResearchDraftCard, { project, store }),
    h(MaterialTextModal, { store }),
  )
}
