/* 大纲阶段（0.7.0）：本期视频大纲是文案阶段唯一的结构来源。
   左侧维护大纲（主张 / 开场 / 小节），右侧是 AI 梳理助手与轻量参考资料。
   这里不碰研究资料库：参考资料只是手填的链接 / 摘抄 / 备注。 */

const FM_OUTLINE_SECTION_STATUS = [
  { value: 'open', key: 'outline.status.open' },
  { value: 'doing', key: 'outline.status.doing' },
  { value: 'done', key: 'outline.status.done' },
  { value: 'cut', key: 'outline.status.cut' },
]

/** 大纲小节的要点编辑器：回车或「+」加一条，点 × 删除。 */
function OutlinePointsField({ value, placeholder, onChange }) {
  const [draft, setDraft] = useState('')
  const rows = Array.isArray(value) ? value : []
  const add = () => {
    const text = draft.trim()
    if (!text) return
    onChange(rows.concat(text).slice(0, 8))
    setDraft('')
  }
  return h(
    'div',
    { className: 'fm-outline-points' },
    rows.length
      ? h(
          'div',
          { className: 'fm-outline-point-tags' },
          rows.map((point, index) =>
            h(
              'span',
              { className: 'fm-outline-point-tag', key: index + point },
              point,
              h(IconBtn, {
                icon: 'close',
                size: 11,
                title: T('action.delete'),
                onClick: () => onChange(rows.filter((_, i) => i !== index)),
              }),
            ),
          ),
        )
      : null,
    h(
      'div',
      { className: 'fm-outline-point-add' },
      h('input', {
        className: 'fm-input',
        value: draft,
        placeholder: rows.length ? T('outline.pointAddPh') : placeholder,
        onChange: (event) => setDraft(event.target.value),
        onKeyDown: (event) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            add()
          }
        },
      }),
      h(Btn, { size: 'sm', icon: 'plus', onClick: add }, T('action.add')),
    ),
  )
}

/** 小节上的参考编号选择：点一下挂上 / 取消。 */
function OutlineRefChips({ refs, codes, onToggle }) {
  if (!refs.length) return h('span', { className: 'fm-hint' }, T('outline.noRefs'))
  return h(
    'div',
    { className: 'fm-outline-ref-chips' },
    refs.map((ref, index) => {
      const code = 'R' + String(index + 1).padStart(2, '0')
      const active = codes.includes(code)
      return h(
        Chip,
        {
          key: ref.id || code,
          active,
          title: ref.title || ref.url || '',
          onClick: () => onToggle(code),
        },
        code,
      )
    }),
  )
}

/* ---------------- 右侧：AI 梳理 + 参考资料 ---------------- */

function OutlineAiCard({ project, store }) {
  const outline = project.stages.outline
  const scratch = store.outline
  const models = store.ai.models
  const [feedback, setFeedback] = useState('')
  const disabled = scratch.loading
  useEffect(() => {
    if (!store.ai.status.checked) store.refreshAiStatus()
    if (!models.loaded && !models.loading) store.refreshAiModels()
  }, [])
  const rounds = Array.isArray(outline.rounds) ? outline.rounds : []
  const run = (mode) => {
    const text = mode === 'refine' ? feedback.trim() : ''
    if (mode === 'refine' && !text) {
      store.toast({ text: T('outline.needFeedback'), kind: 'warn' })
      return
    }
    store.generateOutline(project.id, text).then((ok) => {
      if (ok && mode === 'refine') setFeedback('')
    })
  }
  return h(
    'div',
    { className: 'fm-card fm-outline-ai' },
    h(
      'div',
      { className: 'fm-card-head' },
      h(
        'div',
        { className: 'fm-card-titles' },
        h('h3', { className: 'fm-card-title' }, T('outline.aiTitle')),
        h('span', { className: 'fm-hint' }, T('outline.aiHint')),
      ),
      h(AiModelPicker, { store }),
    ),
    h('p', { className: 'fm-hint' }, T('outline.aiIntro')),
    store.ai.status.checked && !store.ai.status.llm
      ? h('div', { className: 'fm-alert' }, T('outline.aiUnavailable'))
      : null,
    h(
      'div',
      { className: 'fm-outline-ai-actions' },
      h(
        Btn,
        { variant: 'primary', icon: 'script', disabled, onClick: () => run('fresh') },
        disabled ? T('outline.generating') : outline.sections.length ? T('outline.regen') : T('outline.generate'),
      ),
      scratch.loading ? h('i', { className: 'fm-spinner fm-spinner-sm' }) : null,
    ),
    h(TextArea, {
      value: feedback,
      rows: 2,
      placeholder: T('outline.feedbackPh'),
      onChange: setFeedback,
    }),
    h(
      'div',
      { className: 'fm-outline-ai-actions' },
      h(
        Btn,
        { size: 'sm', icon: 'refresh', disabled: disabled || !feedback.trim(), onClick: () => run('refine') },
        T('outline.refine'),
      ),
      outline.promptVersion ? h('span', { className: 'fm-hint' }, T('ai.promptVersion', { v: outline.promptVersion })) : null,
    ),
    scratch.error ? h('div', { className: 'fm-alert' }, T('toast.error', { msg: scratch.error })) : null,
    outline.reply
      ? h(
          'div',
          { className: 'fm-ai-reply' },
          h('strong', null, T('outline.replyLabel')),
          h('p', null, outline.reply),
        )
      : null,
    outline.change && outline.change !== '首版'
      ? h('p', { className: 'fm-hint' }, T('outline.changeLabel') + '：' + outline.change)
      : null,
    rounds.length
      ? h(
          'div',
          { className: 'fm-research-history' },
          h('span', { className: 'fm-kv-label' }, T('outline.history')),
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
                T('outline.restore'),
              ),
            ),
          ),
        )
      : null,
  )
}

function OutlineRefsCard({ project, store }) {
  const outline = project.stages.outline
  const scratch = store.outline
  const refs = Array.isArray(outline.refs) ? outline.refs : []
  const [url, setUrl] = useState('')
  const [manual, setManual] = useState({ title: '', text: '' })
  const [editing, setEditing] = useState('')
  const draft = scratch.refDraft
  const addUrl = async () => {
    const target = url.trim()
    if (!target) return
    const ok = await store.fetchOutlineRef(project.id, target)
    if (ok) setUrl('')
  }
  const addManual = () => {
    if (!manual.title.trim() && !manual.text.trim()) {
      store.toast({ text: T('outline.refManualEmpty'), kind: 'warn' })
      return
    }
    store.addOutlineRef(project.id, { kind: 'excerpt', title: manual.title, text: manual.text })
    setManual({ title: '', text: '' })
  }
  return h(
    'div',
    { className: 'fm-card fm-outline-refs' },
    h(
      'div',
      { className: 'fm-card-head' },
      h(
        'div',
        { className: 'fm-card-titles' },
        h('h3', { className: 'fm-card-title' }, T('outline.refsTitle')),
        h('span', { className: 'fm-hint' }, T('outline.refsHint')),
      ),
      h('span', { className: 'fm-tag' }, String(refs.length)),
    ),
    h(
      'div',
      { className: 'fm-outline-ref-add' },
      h(Input, {
        value: url,
        placeholder: T('outline.refUrlPh'),
        onChange: setUrl,
      }),
      h(
        Btn,
        { size: 'sm', icon: 'link', disabled: scratch.refLoading, onClick: addUrl },
        scratch.refLoading ? T('outline.refFetching') : T('outline.refFetch'),
      ),
    ),
    scratch.refError ? h('p', { className: 'fm-alert' }, T('outline.refFetchFailed', { msg: scratch.refError })) : null,
    draft
      ? h(
          'div',
          { className: 'fm-outline-ref-draft' },
          h('strong', null, draft.title || draft.url),
          draft.url ? h('p', { className: 'fm-hint' }, draft.url) : null,
          h(
            'p',
            { className: 'fm-outline-ref-draft-text' },
            String(draft.text || '').slice(0, 400),
            String(draft.text || '').length > 400 ? '…' : '',
          ),
          h(
            'div',
            { className: 'fm-outline-ref-draft-actions' },
            h('span', { className: 'fm-hint' }, T('outline.refChars', { n: fmInt(draft.chars || 0) })),
            h(Btn, { size: 'sm', onClick: () => store.setOutline({ refDraft: null }) }, T('action.cancel')),
            h(
              Btn,
              { size: 'sm', variant: 'primary', icon: 'check', onClick: () => store.addOutlineRef(project.id, draft) },
              T('outline.refSave'),
            ),
          ),
        )
      : null,
    h(
      'div',
      { className: 'fm-outline-ref-manual' },
      h(Input, {
        value: manual.title,
        placeholder: T('outline.refManualTitlePh'),
        onChange: (value) => setManual({ ...manual, title: value }),
      }),
      h(TextArea, {
        value: manual.text,
        rows: 2,
        placeholder: T('outline.refManualTextPh'),
        onChange: (value) => setManual({ ...manual, text: value }),
      }),
      h(
        'div',
        { className: 'fm-outline-ref-manual-actions' },
        h(Btn, { size: 'sm', icon: 'plus', onClick: addManual }, T('outline.refAddManual')),
      ),
    ),
    refs.length
      ? h(
          'div',
          { className: 'fm-outline-ref-list' },
          refs.map((ref, index) => {
            const code = 'R' + String(index + 1).padStart(2, '0')
            const open = editing === ref.id
            return h(
              'div',
              { className: 'fm-outline-ref-row' + (open ? ' is-open' : ''), key: ref.id || code },
              h(
                'div',
                { className: 'fm-outline-ref-row-head' },
                h('span', { className: 'fm-outline-ref-code' }, code),
                h('span', { className: 'fm-tag' }, T('outline.refKind.' + (ref.kind || 'note'))),
                h('span', { className: 'fm-outline-ref-row-title', title: ref.title || ref.url }, ref.title || ref.url || T('outline.refUntitled')),
                h(IconBtn, {
                  icon: open ? 'chevronDown' : 'chevronRight',
                  size: 14,
                  title: T('outline.refExpand'),
                  onClick: () => setEditing(open ? '' : ref.id),
                }),
                h(IconBtn, {
                  icon: 'trash',
                  size: 14,
                  danger: true,
                  title: T('outline.removeRef'),
                  onClick: () => store.removeOutlineRef(project.id, ref.id),
                }),
              ),
              open
                ? h(
                    'div',
                    { className: 'fm-outline-ref-row-body' },
                    h(Input, {
                      value: ref.title,
                      placeholder: T('outline.refTitlePh'),
                      onChange: (value) => store.updateOutlineRef(project.id, ref.id, { title: value }),
                    }),
                    ref.url
                      ? h(Input, {
                          value: ref.url,
                          placeholder: 'https://…',
                          onChange: (value) => store.updateOutlineRef(project.id, ref.id, { url: value }),
                        })
                      : null,
                    h(TextArea, {
                      value: ref.text,
                      rows: 4,
                      placeholder: T('outline.refTextPh'),
                      onChange: (value) => store.updateOutlineRef(project.id, ref.id, { text: value }),
                    }),
                  )
                : ref.url
                  ? h('p', { className: 'fm-hint fm-outline-ref-url' }, ref.url)
                  : null,
            )
          }),
        )
      : h('p', { className: 'fm-hint' }, T('outline.refsEmpty')),
  )
}

/* ---------------- 左侧：大纲主体 ---------------- */

function OutlineSectionCard({ project, store, section, index, sections, refs }) {
  const patch = fmProjectPatcher(store, project.id)
  const [open, setOpen] = useState(true)
  const draft = fmScriptDraft(project.stages.script, section.id)
  const written = draft ? String(draft.text || '').replace(/\s+/g, '').length : 0
  const setField = (key, value) =>
    patch('typing', (draftProject) => {
      const row = draftProject.stages.outline.sections.find((item) => item.id === section.id)
      if (row) row[key] = value
    })
  const move = (delta) =>
    patch(T('outline.moveSection'), (draftProject) => {
      const rows = draftProject.stages.outline.sections
      const at = rows.findIndex((row) => row.id === section.id)
      const next = at + delta
      if (at < 0 || next < 0 || next >= rows.length) return
      const [row] = rows.splice(at, 1)
      rows.splice(next, 0, row)
    })
  const remove = () =>
    patch(T('outline.deleteSection'), (draftProject) => {
      draftProject.stages.outline.sections = draftProject.stages.outline.sections.filter((row) => row.id !== section.id)
    })
  const toggleRef = (code) =>
    setField(
      'refs',
      (Array.isArray(section.refs) ? section.refs : []).includes(code)
        ? section.refs.filter((row) => row !== code)
        : (Array.isArray(section.refs) ? section.refs : []).concat(code).sort(),
    )
  return h(
    'div',
    { className: 'fm-outline-sec' + (open ? ' is-open' : '') },
    h(
      'div',
      { className: 'fm-outline-sec-head' },
      h('span', { className: 'fm-outline-sec-no' }, String(index + 1).padStart(2, '0')),
      h(Input, {
        className: 'fm-outline-sec-title',
        value: section.title,
        placeholder: T('outline.sectionTitlePh'),
        onChange: (value) => setField('title', value),
      }),
      h(Select, {
        className: 'fm-select-sm',
        value: section.kind,
        options: optionList(FM_SCRIPT_SECTION_KINDS),
        onChange: (value) => setField('kind', value),
      }),
      h(Select, {
        className: 'fm-select-sm',
        value: section.status,
        options: optionList(FM_OUTLINE_SECTION_STATUS),
        onChange: (value) => setField('status', value),
      }),
      h(Input, {
        type: 'number',
        className: 'fm-input-narrow',
        value: section.targetChars || '',
        placeholder: T('outline.targetChars'),
        onChange: (value) => setField('targetChars', Number(value) || 0),
      }),
      h(IconBtn, {
        icon: 'chevronLeft',
        size: 14,
        title: T('outline.moveUp'),
        disabled: index === 0,
        onClick: () => move(-1),
      }),
      h(IconBtn, {
        icon: 'chevronDown',
        size: 14,
        title: T('outline.moveDown'),
        disabled: index === sections.length - 1,
        onClick: () => move(1),
      }),
      h(IconBtn, {
        icon: open ? 'chevronDown' : 'chevronRight',
        size: 14,
        title: open ? T('outline.collapse') : T('outline.expand'),
        onClick: () => setOpen(!open),
      }),
      h(IconBtn, { icon: 'trash', size: 14, danger: true, title: T('outline.deleteSection'), onClick: remove }),
    ),
    open
      ? h(
          'div',
          { className: 'fm-outline-sec-body' },
          h(TextArea, {
            value: section.brief,
            rows: 2,
            placeholder: T('outline.sectionBriefPh'),
            onChange: (value) => setField('brief', value),
          }),
          h(OutlinePointsField, {
            value: section.keyPoints || [],
            placeholder: T('outline.sectionPointsPh'),
            onChange: (rows) => setField('keyPoints', rows),
          }),
          h(
            'div',
            { className: 'fm-outline-sec-foot' },
            h('span', { className: 'fm-kv-label' }, T('outline.sectionRefs')),
            h(OutlineRefChips, {
              refs,
              codes: Array.isArray(section.refs) ? section.refs : [],
              onToggle: toggleRef,
            }),
            written
              ? h('span', { className: 'fm-tag is-soft', title: T('outline.writtenHint') }, T('outline.written', { n: fmInt(written) }))
              : null,
          ),
        )
      : null,
  )
}

function OutlineEditor({ project, store }) {
  const outline = project.stages.outline
  const scratch = store.outline
  const sections = Array.isArray(outline.sections) ? outline.sections : []
  const refs = Array.isArray(outline.refs) ? outline.refs : []
  const stats = fmOutlineStats(project)
  const patch = fmProjectPatcher(store, project.id)
  const target = sections.reduce((total, row) => total + fmNum(row.targetChars), 0)
  useEffect(() => {
    store.setOutline({ projectId: project.id, error: '', feedback: '', refDraft: null, refError: '' })
  }, [project.id])
  useEffect(() => {
    if (!store.ai.status.checked) store.refreshAiStatus()
    if (!store.ai.models.loaded && !store.ai.models.loading) store.refreshAiModels()
  }, [])
  const goScript = () => {
    store.updateProject(project.id, T('outline.toScript'), (draftProject) => {
      draftProject.stage = 'script'
    })
  }
  return h(
    'div',
    { className: 'fm-stage fm-outline' },
    h(
      'div',
      { className: 'fm-outline-top' },
      h(
        'div',
        { className: 'fm-outline-top-titles' },
        h('h2', { className: 'fm-section-title' }, T('outline.title')),
        h('p', { className: 'fm-section-hint' }, T('outline.subtitle')),
      ),
      h(
        'div',
        { className: 'fm-outline-top-actions' },
        h('span', { className: 'fm-hint' }, T('outline.stats', { n: sections.length, chars: fmInt(target), refs: refs.length })),
        h(Btn, { icon: 'plus', onClick: () => store.addOutlineSection(project.id) }, T('outline.addSection')),
        h(Btn, { variant: 'primary', icon: 'script', disabled: !sections.length, onClick: goScript }, T('outline.toScript')),
      ),
    ),
    h(
      'div',
      { className: 'fm-outline-layout' },
      h(
        'div',
        { className: 'fm-outline-main' },
        h(
          'div',
          { className: 'fm-card fm-outline-base' },
          h(
            'div',
            { className: 'fm-card-head' },
            h('h3', { className: 'fm-card-title' }, T('outline.baseTitle')),
            h('span', { className: 'fm-hint' }, T('outline.baseHint')),
          ),
          h(Field, { label: T('outline.thesis'), wide: true }, h(TextArea, {
            value: outline.thesis,
            rows: 2,
            placeholder: T('outline.thesisPh'),
            onChange: (value) =>
              patch('typing', (draftProject) => {
                draftProject.stages.outline.thesis = value
              }),
          })),
          h(Field, { label: T('outline.hook'), wide: true }, h(TextArea, {
            value: outline.hook,
            rows: 2,
            placeholder: T('outline.hookPh'),
            onChange: (value) =>
              patch('typing', (draftProject) => {
                draftProject.stages.outline.hook = value
              }),
          })),
        ),
        sections.length
          ? h(
              'div',
              { className: 'fm-outline-sections' },
              sections.map((section, index) =>
                h(OutlineSectionCard, {
                  key: section.id,
                  project,
                  store,
                  section,
                  index,
                  sections,
                  refs,
                }),
              ),
            )
          : h(
              'div',
              { className: 'fm-card fm-outline-empty' },
              h(EmptyState, {
                title: T('outline.emptyTitle'),
                body: T('outline.emptyBody'),
                actions: h(
                  'div',
                  { className: 'fm-empty-actions' },
                  h(
                    Btn,
                    { variant: 'primary', icon: 'script', disabled: scratch.loading, onClick: () => store.generateOutline(project.id, '') },
                    scratch.loading ? T('outline.generating') : T('outline.generate'),
                  ),
                  h(Btn, { icon: 'plus', onClick: () => store.addOutlineSection(project.id) }, T('outline.addSectionManual')),
                ),
              }),
            ),
        sections.length
          ? h(
              'div',
              { className: 'fm-outline-add-row' },
              h(Btn, { icon: 'plus', onClick: () => store.addOutlineSection(project.id) }, T('outline.addSection')),
              h('span', { className: 'fm-hint' }, T('outline.addSectionHint')),
            )
          : null,
      ),
      h('aside', { className: 'fm-outline-aside' }, h(OutlineAiCard, { project, store }), h(OutlineRefsCard, { project, store })),
    ),
  )
}
