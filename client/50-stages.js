/* 十个阶段的编辑器。全部通过 store.updateProject 写回状态。 */

function fmProjectPatcher(store, projectId) {
  return (label, fn) => store.updateProject(projectId, label, fn)
}

/* ---------------- 选题 ---------------- */

function TopicEditor({ project, store }) {
  const patch = fmProjectPatcher(store, project.id)
  const topic = project.stages.topic
  const field = (key) =>
    h(TextArea, {
      value: topic[key],
      rows: key === 'riskNotes' ? 3 : 2,
      placeholder: T('topic.' + key + '.ph'),
      onChange: (value) => patch('typing', (draft) => (draft.stages.topic[key] = value)),
    })
  return h(
    'div',
    { className: 'fm-stage' },
    h(TopicAiPanel, { project, store }),
    h(
      'div',
      { className: 'fm-form-grid' },
      h(Field, { label: T('topic.event') }, field('event')),
      h(Field, { label: T('topic.question') }, field('question')),
      h(Field, { label: T('topic.audience') }, field('audience')),
      h(Field, { label: T('topic.hook') }, field('hook')),
      h(Field, { label: T('topic.angle') }, field('angle')),
      h(Field, { label: T('topic.conclusion') }, field('conclusion')),
      h(Field, { label: T('topic.riskNotes'), wide: true }, field('riskNotes')),
    ),
    h(
      'div',
      { className: 'fm-block fm-research-cta' },
      h(SectionHead, {
        title: T('outline.nextTitle'),
        hint: T('outline.nextHint'),
        actions: h(
          Btn,
          {
            size: 'sm',
            variant: 'primary',
            icon: 'script',
            onClick: () => patch(T('stage.outline'), (draft) => (draft.stage = 'outline')),
          },
          T('outline.open'),
        ),
      }),
      h('p', { className: 'fm-hint' }, T('outline.nextBody')),
    ),
    h(
      'div',
      { className: 'fm-block' },
      h(SectionHead, {
        title: T('topic.titleIdeas'),
        actions: h(
          Btn,
          {
            size: 'sm',
            icon: 'plus',
            onClick: () =>
              patch(T('topic.addIdea'), (draft) => {
                draft.stages.topic.titleIdeas.push('')
              }),
          },
          T('topic.addIdea'),
        ),
      }),
      topic.titleIdeas.length
        ? h(
            'div',
            { className: 'fm-idea-list' },
            topic.titleIdeas.map((idea, index) =>
              h(
                'div',
                { className: 'fm-idea-row', key: index },
                h(Input, {
                  value: idea,
                  placeholder: T('topic.titleIdea.ph'),
                  onChange: (value) =>
                    patch('typing', (draft) => {
                      draft.stages.topic.titleIdeas[index] = value
                    }),
                }),
                h(IconBtn, {
                  icon: 'trash',
                  size: 14,
                  danger: true,
                  title: T('topic.deleteIdea'),
                  onClick: () =>
                    patch(T('topic.deleteIdea'), (draft) => {
                      draft.stages.topic.titleIdeas.splice(index, 1)
                    }),
                }),
              ),
            ),
          )
        : h('p', { className: 'fm-hint' }, T('topic.emptyIdeas')),
    ),
  )
}

/* ---------------- 选题助手（AI） ---------------- */

const FM_AI_QUICK_FEEDBACK = ['ai.chip.angle', 'ai.chip.title', 'ai.chip.evidence', 'ai.chip.plain', 'ai.chip.one']

function fmModelOptionExists(models, key) {
  const parts = String(key || '').split('::')
  if (parts.length !== 2) return false
  return Boolean(
    models &&
      (models.providers || []).some(
        (provider) => provider.id === parts[0] && (provider.models || []).some((model) => model.id === parts[1]),
      ),
  )
}

/** 工作台模型选择：只影响插件 AI 调用，不改 DSH 聊天默认模型。 */
function AiModelPicker({ store }) {
  const scratch = store.ai
  const models = scratch.models
  const metaAi = (store.state && store.state.meta && store.state.meta.ai) || { provider: '', model: '' }
  const chosenKey = metaAi.provider && metaAi.model ? `${metaAi.provider}::${metaAi.model}` : ''

  useEffect(() => {
    if (!models.loaded && !models.loading) store.refreshAiModels()
  }, [models.loaded, models.loading])

  const defaultLabel = models.defaultSelection
    ? T('ai.modelFollowWith', { model: models.defaultSelection.model })
    : T('ai.modelFollow')
  const modelCount = (models.providers || []).reduce((total, provider) => total + (provider.models || []).length, 0)
  const emptyCatalog = models.loaded && !models.error && modelCount === 0

  const options = [h('option', { key: '__default', value: '' }, defaultLabel)]
  for (const provider of models.providers || []) {
    const rows = (provider.models || []).map((model) =>
      h('option', { key: model.id, value: `${provider.id}::${model.id}` }, model.name || model.id),
    )
    if (!rows.length) continue
    options.push(h('optgroup', { key: provider.id, label: provider.name || provider.id }, rows))
  }
  if (chosenKey && !fmModelOptionExists(models, chosenKey)) {
    options.push(h('option', { key: '__chosen', value: chosenKey }, metaAi.model))
  }

  return h(
    'span',
    { className: 'fm-ai-modelbar', title: T('ai.modelHint') },
    h(
      'select',
      {
        className: 'fm-input fm-select fm-ai-model-select',
        value: chosenKey,
        // 只在这台宿主没有 AI 接口时禁用；模型列表加载中/失败都允许先按默认模型用
        disabled: scratch.status.unavailable,
        onChange: (event) => {
          const value = event.target.value
          if (!value) {
            store.setAiModel('', '')
            return
          }
          const parts = value.split('::')
          store.setAiModel(parts[0], parts[1])
        },
        'aria-label': T('ai.model'),
      },
      options,
    ),
    h(IconBtn, {
      icon: 'refresh',
      size: 14,
      title: T('ai.modelRefresh'),
      disabled: models.loading,
      onClick: () => store.refreshAiModels(),
    }),
    models.loading ? h('span', { className: 'fm-hint' }, T('ai.modelLoading')) : null,
    emptyCatalog ? h('span', { className: 'fm-hint' }, T('ai.modelEmpty')) : null,
  )
}

function TopicAiPanel({ project, store }) {
  const ai = (project.stages.topic && project.stages.topic.ai) || {
    at: '',
    model: '',
    promptVersion: '',
    sources: [],
    suggestions: [],
    rounds: [],
  }
  const scratch = store.ai
  const status = scratch.status
  const rounds = Array.isArray(ai.rounds) ? ai.rounds : []
  let viewed = null
  if (rounds.length) {
    viewed = rounds.find((round) => round.id === scratch.viewRoundId) || rounds[rounds.length - 1]
  }
  const suggestions = viewed ? viewed.suggestions || [] : Array.isArray(ai.suggestions) ? ai.suggestions : []
  const sources = scratch.sources && scratch.sources.length ? scratch.sources : (viewed ? viewed.sources : ai.sources) || []
  const lastRun = viewed || ai

  useEffect(() => {
    if (!status.checked) store.refreshAiStatus()
  }, [status.checked])

  const disabled = scratch.loading || !status.checked || status.unavailable || !status.llm

  const appendFeedback = (text) => {
    const current = String(scratch.feedback || '').trim()
    store.setAiInput('feedback', current ? `${current}；${text}` : text)
  }

  return h(
    'div',
    { className: 'fm-ai' },
    h(
      'div',
      { className: 'fm-ai-head' },
      h('div', { className: 'fm-ai-title' }, h(Icon, { name: 'topic', size: 15 }), h('strong', null, T('ai.title'))),
      h(AiModelPicker, { store }),
      lastRun.promptVersion
        ? h('span', { className: 'fm-ai-model' }, T('ai.promptVersion', { v: lastRun.promptVersion }))
        : null,
      lastRun.at
        ? h('span', { className: 'fm-hint fm-ai-last' }, T('ai.lastRun', { time: fmFormatDateTime(lastRun.at), model: lastRun.model || '' }))
        : null,
    ),
    h('p', { className: 'fm-hint' }, T('ai.intro')),
    scratch.models.error
      ? h('p', { className: 'fm-hint' }, T('ai.modelError', { msg: scratch.models.error }))
      : null,
    status.unavailable
      ? h('div', { className: 'fm-alert' }, T('ai.unavailable'))
      : status.checked && !status.llm
        ? h('div', { className: 'fm-alert' }, status.error ? T('ai.error', { msg: status.error }) : T('ai.noModel'))
        : null,
    h(
      'div',
      { className: 'fm-ai-form' },
      h(
        Field,
        { label: T('ai.urls') },
        h(TextArea, {
          value: scratch.urls,
          rows: 3,
          placeholder: T('ai.urls.ph'),
          onChange: (value) => store.setAiInput('urls', value),
        }),
      ),
      h(
        Field,
        { label: T('ai.brief') },
        h(Input, {
          value: scratch.brief,
          placeholder: T('ai.brief.ph'),
          onChange: (value) => store.setAiInput('brief', value),
        }),
      ),
      h(
        Field,
        { label: T('ai.text') },
        h(TextArea, {
          value: scratch.text,
          rows: 3,
          placeholder: T('ai.text.ph'),
          onChange: (value) => store.setAiInput('text', value),
        }),
      ),
      h(
        'div',
        { className: 'fm-ai-search' },
        h(
          Chip,
          { active: scratch.webSearch, onClick: () => store.setAiWebSearch(!scratch.webSearch) },
          scratch.webSearch ? T('ai.webSearchOn') : T('ai.webSearchOff'),
        ),
        h('span', { className: 'fm-hint' }, T('ai.webSearchHint')),
        scratch.webSearch && status.checked && !status.webSearch
          ? h('span', { className: 'fm-hint' }, T('ai.webSearchUnavailable'))
          : null,
      ),
      scratch.webSearch
        ? h(
            Field,
            { label: T('ai.searchQuery') },
            h(Input, {
              value: scratch.searchQuery,
              placeholder: T('ai.searchQueryPh'),
              onChange: (value) => store.setAiInput('searchQuery', value),
            }),
          )
        : null,
    ),
    h(
      'div',
      { className: 'fm-ai-actions' },
      h(
        Btn,
        { variant: 'primary', icon: 'search', disabled, onClick: () => store.analyzeTopics(project.id, 'fresh') },
        scratch.loading ? T('ai.running') : T('ai.run'),
      ),
      scratch.loading ? h('i', { className: 'fm-spinner fm-spinner-sm' }) : null,
    ),
    scratch.error ? h('div', { className: 'fm-alert' }, T('ai.error', { msg: scratch.error })) : null,
    sources.length
      ? h(
          'div',
          { className: 'fm-ai-sources' },
          h('span', { className: 'fm-kv-label' }, T('ai.sources')),
          sources.map((source, index) =>
            h(
              'div',
              { className: 'fm-ai-src', key: source.url || index },
              h('i', { className: 'fm-ai-src-dot' + (source.ok ? ' is-ok' : ' is-fail') }),
              h('span', { className: 'fm-ai-src-title', title: source.url || '' }, source.title || source.url || 'manual'),
              h(
                'span',
                { className: 'fm-ai-src-meta' },
                source.fromCache ? h('em', { className: 'fm-tag' }, T('ai.cachedSource')) : null,
                source.ok ? T('ai.sourceOk', { chars: fmInt(source.chars || 0) }) : T('ai.sourceFail', { msg: source.error || '' }),
              ),
            ),
          ),
        )
      : null,
    viewed && viewed.search && ((viewed.search.queries || []).length || viewed.search.skipped)
      ? h(
          'div',
          { className: 'fm-ai-searchinfo' },
          h(Icon, { name: 'search', size: 12 }),
          viewed.search.queries && viewed.search.queries.length
            ? h('span', null, T('ai.searchQueries', { queries: viewed.search.queries.join(' · ') }))
            : null,
          viewed.search.fetched ? h('em', { className: 'fm-tag' }, T('ai.searchFetched', { n: viewed.search.fetched })) : null,
          viewed.search.skipped ? h('em', { className: 'fm-tag' }, T('ai.searchSkipped')) : null,
        )
      : null,
    rounds.length
      ? h(
          'div',
          { className: 'fm-ai-rounds' },
          rounds.map((round, index) =>
            h(
              'button',
              {
                key: round.id,
                type: 'button',
                className: 'fm-ai-round' + (viewed && viewed.id === round.id ? ' is-active' : ''),
                title: round.feedback ? T('ai.roundTooltip', { feedback: round.feedback }) : fmFormatDateTime(round.at),
                onClick: () => store.setAiRound(round.id),
              },
              T('ai.round', { n: index + 1 }),
              round.mode === 'refine' ? h('em', { className: 'fm-ai-round-mark' }, '↻') : null,
            ),
          ),
        )
      : null,
    h(
      'div',
      { className: 'fm-ai-results' },
      h(
        'div',
        { className: 'fm-ai-results-head' },
        h('strong', null, T('ai.suggestions')),
        suggestions.length ? h('span', { className: 'fm-hint' }, String(suggestions.length)) : null,
        viewed && viewed.reused ? h('em', { className: 'fm-tag fm-tag-soft' }, T('ai.reusedTag')) : null,
        viewed && viewed.baseRoundNo
          ? h('em', { className: 'fm-tag fm-tag-soft' }, T('ai.baseRound', { n: viewed.baseRoundNo }))
          : null,
        viewed && viewed.feedback ? h('span', { className: 'fm-hint fm-ai-viewfeedback' }, T('ai.roundTooltip', { feedback: viewed.feedback })) : null,
      ),
      suggestions.length
        ? suggestions.map((suggestion, index) =>
            h(AiSuggestionCard, { key: index, index, suggestion, project, store }),
          )
        : h('p', { className: 'fm-hint' }, T('ai.empty')),
    ),
    suggestions.length
      ? h(
          'div',
          { className: 'fm-ai-refine' },
          h('span', { className: 'fm-kv-label' }, T('ai.feedback')),
          viewed ? h('span', { className: 'fm-hint' }, T('ai.refineBase', { n: rounds.indexOf(viewed) + 1 })) : null,
          h(TextArea, {
            value: scratch.feedback,
            rows: 2,
            placeholder: T('ai.feedbackPh'),
            onChange: (value) => store.setAiInput('feedback', value),
          }),
          h(
            'div',
            { className: 'fm-ai-chips' },
            FM_AI_QUICK_FEEDBACK.map((key) =>
              h(Chip, { key, onClick: () => appendFeedback(T(key)) }, T(key)),
            ),
          ),
          !String(scratch.urls || '').trim() && !String(scratch.text || '').trim()
            ? h('span', { className: 'fm-hint' }, T('ai.reuseHint'))
            : null,
          h(
            'div',
            { className: 'fm-ai-actions' },
            h(
              Btn,
              {
                variant: 'primary',
                icon: 'refresh',
                disabled: disabled || !String(scratch.feedback || '').trim(),
                onClick: () => store.analyzeTopics(project.id, 'refine'),
              },
              scratch.loading ? T('ai.refining') : T('ai.refine'),
            ),
            h(
              Btn,
              { size: 'sm', icon: 'search', disabled, onClick: () => store.analyzeTopics(project.id, 'fresh') },
              T('ai.rerun'),
            ),
          ),
        )
      : null,
  )
}

function AiSuggestionCard({ suggestion, project, store, index }) {
  const fields = [
    ['event', suggestion.event],
    ['question', suggestion.question],
    ['angle', suggestion.angle],
    ['hook', suggestion.hook],
    ['conclusion', suggestion.conclusion],
    ['evidence', suggestion.evidence],
    ['risk', suggestion.risk],
  ].filter((row) => row[1])
  const titles = Array.isArray(suggestion.titles) ? suggestion.titles : []
  return h(
    'div',
    { className: 'fm-ai-sugg' },
    h(
      'div',
      { className: 'fm-ai-sugg-head' },
      h('span', { className: 'fm-ai-sugg-no' }, String(index + 1).padStart(2, '0')),
      suggestion.priority === 'high' ? h('em', { className: 'fm-tag fm-tag-warn' }, T('ai.priority.high')) : null,
      h('strong', { className: 'fm-ai-sugg-title' }, suggestion.title || T('misc.untitled')),
      h(
        'div',
        { className: 'fm-ai-sugg-actions' },
        h(
          Btn,
          { size: 'sm', variant: 'primary', icon: 'check', onClick: () => store.adoptSuggestion(project.id, suggestion, 'full') },
          T('ai.adopt'),
        ),
        h(
          Btn,
          { size: 'sm', icon: 'plus', onClick: () => store.adoptSuggestion(project.id, suggestion, 'title') },
          T('ai.adoptTitle'),
        ),
      ),
    ),
    titles.length
      ? h(
          'div',
          { className: 'fm-ai-sugg-titles' },
          h('span', { className: 'fm-kv-label' }, T('ai.titles')),
          titles.map((title) => h('span', { className: 'fm-tag', key: title }, title)),
        )
      : null,
    h(
      'div',
      { className: 'fm-ai-sugg-grid' },
      fields.map(([key, value]) =>
        h(
          'div',
          { className: 'fm-ai-sugg-field', key },
          h('span', { className: 'fm-ai-sugg-label' }, T('ai.field.' + key)),
          h('p', { className: 'fm-ai-sugg-text' }, value),
        ),
      ),
    ),
    suggestion.change
      ? h(
          'p',
          { className: 'fm-ai-sugg-change' },
          h('span', { className: 'fm-kv-label' }, T('ai.changeLabel')),
          suggestion.change,
        )
      : null,
    suggestion.fit
      ? h(
          'p',
          { className: 'fm-ai-sugg-fit' },
          h('span', { className: 'fm-kv-label' }, T('ai.field.fit')),
          suggestion.fit,
        )
      : null,
  )
}

/* ---------------- 文案 ---------------- */

// 文案编辑器在 56-script.js（0.5.0 共写）：口播大纲 + 逐节写作 + 右侧资料/小助手。

/* ---------------- 分镜 ---------------- */

// 分镜编辑器在 57-storyboard.js（0.6.0）：AI 镜头组 + 数字/图表 + 配音对齐 + 审计。

/* ---------------- 素材 ---------------- */

function AssetsEditor({ project, store }) {
  const patch = fmProjectPatcher(store, project.id)
  return h(
    'div',
    { className: 'fm-stage' },
    h(TableEditor, {
      rows: project.stages.assets,
      minWidth: 1000,
      columns: [
        { key: 'code', label: T('asset.code'), width: '76px' },
        { key: 'kind', label: T('asset.kind'), width: '104px', kind: 'select', options: optionList(FM_ASSET_KINDS) },
        { key: 'usage', label: T('asset.usage'), width: 'minmax(200px, 1.8fr)', kind: 'textarea' },
        { key: 'source', label: T('asset.source'), width: 'minmax(140px, 1.2fr)' },
        { key: 'file', label: T('asset.file'), width: 'minmax(150px, 1.3fr)' },
        { key: 'status', label: T('asset.status'), width: '96px', kind: 'select', options: optionList(FM_ASSET_STATUS) },
        { key: 'note', label: T('data.note'), width: 'minmax(120px, 1fr)' },
      ],
      onChange: (id, key, value) =>
        patch('typing', (draft) => {
          const row = draft.stages.assets.find((r) => r.id === id)
          if (row) row[key] = value
        }),
      onDelete: (id) =>
        patch(T('action.delete'), (draft) => {
          draft.stages.assets = draft.stages.assets.filter((r) => r.id !== id)
        }),
      onAdd: () =>
        patch(T('asset.add'), (draft) => {
          draft.stages.assets.push({ id: fmNewId('row'), code: '', kind: 'video', usage: '', source: '', file: '', status: '待找', note: '' })
        }),
      addLabel: T('asset.add'),
      emptyText: T('asset.empty'),
    }),
  )
}

/* ---------------- 切片 ---------------- */

function ClipsEditor({ project, store }) {
  const patch = fmProjectPatcher(store, project.id)
  return h(
    'div',
    { className: 'fm-stage' },
    h(TableEditor, {
      rows: project.stages.clips,
      minWidth: 900,
      columns: [
        { key: 'code', label: T('clip.code'), width: '80px' },
        { key: 'file', label: T('clip.file'), width: 'minmax(220px, 2fr)' },
        { key: 'start', label: T('clip.start'), width: '110px' },
        { key: 'end', label: T('clip.end'), width: '110px' },
        { key: 'use', label: T('clip.use'), width: '100px', kind: 'select', options: optionList(FM_CLIP_USES) },
        { key: 'note', label: T('data.note'), width: 'minmax(160px, 1.4fr)' },
      ],
      onChange: (id, key, value) =>
        patch('typing', (draft) => {
          const row = draft.stages.clips.find((r) => r.id === id)
          if (row) row[key] = value
        }),
      onDelete: (id) =>
        patch(T('action.delete'), (draft) => {
          draft.stages.clips = draft.stages.clips.filter((r) => r.id !== id)
        }),
      onAdd: () =>
        patch(T('clip.add'), (draft) => {
          draft.stages.clips.push({ id: fmNewId('row'), code: '', file: '', start: '', end: '', use: '正片', note: '' })
        }),
      addLabel: T('clip.add'),
      emptyText: T('clip.empty'),
    }),
  )
}

/* ---------------- 配音 ---------------- */

// 配音编辑器在 58-voice.js（0.6.0）：配音稿 + 录音打点 + 时长表 + 与分镜对齐。

/* ---------------- 排期发布 ---------------- */

function PublishEditor({ project, store }) {
  const patch = fmProjectPatcher(store, project.id)
  const publish = project.stages.publish
  const metrics = publish.metrics || {}

  return h(
    'div',
    { className: 'fm-stage' },
    h(
      'div',
      { className: 'fm-form-grid' },
      h(
        Field,
        { label: T('publish.platform') },
        h(Select, {
          value: publish.platform,
          options: FM_PLATFORMS.map((platform) => ({ value: platform, label: platform })),
          onChange: (value) =>
            patch(T('publish.platform'), (draft) => {
              draft.stages.publish.platform = value
            }),
        }),
      ),
      h(Field, { label: T('detail.publishAt') }, h(Input, {
        type: 'datetime-local',
        value: fmPublishInputValue(project.publishAt),
        onChange: (value) =>
          patch(T('detail.publishAt'), (draft) => {
            draft.publishAt = fmFromPublishInput(value)
          }),
      })),
      h(
        Field,
        { label: T('detail.publishStatus') },
        h(Select, {
          value: project.publishStatus,
          options: FM_PUBLISH_STATUS.map((status) => ({ value: status, label: T('detail.publishStatus.' + status) })),
          onChange: (value) =>
            patch(T('detail.publishStatus'), (draft) => {
              draft.publishStatus = value
            }),
        }),
      ),
      h(
        Field,
        { label: T('publish.review') },
        h(Select, {
          value: publish.review,
          options: optionList(FM_REVIEW_OPTIONS),
          onChange: (value) =>
            patch(T('publish.review'), (draft) => {
              draft.stages.publish.review = value
            }),
        }),
      ),
      h(Field, { label: T('publish.url') }, h(Input, {
        value: publish.url,
        placeholder: 'https://www.bilibili.com/video/…',
        onChange: (value) =>
          patch('typing', (draft) => {
            draft.stages.publish.url = value
          }),
      })),
      h(Field, { label: T('publish.cover') }, h(Input, {
        value: publish.cover,
        onChange: (value) =>
          patch('typing', (draft) => {
            draft.stages.publish.cover = value
          }),
      })),
    ),
    h(
      'div',
      { className: 'fm-block' },
      h(SectionHead, { title: T('publish.metrics') }),
      h(
        'div',
        { className: 'fm-metrics' },
        FM_METRIC_KEYS.map((key) =>
          h(
            Field,
            { key, label: T('metric.' + key) },
            h(Input, {
              type: 'number',
              value: metrics[key] || '',
              onChange: (value) =>
                patch('typing', (draft) => {
                  draft.stages.publish.metrics[key] = Number(value) || 0
                }),
            }),
          ),
        ),
      ),
    ),
    h(
      'div',
      { className: 'fm-block' },
      h(Field, { label: T('publish.note') }, h(TextArea, {
        value: publish.note,
        rows: 3,
        onChange: (value) =>
          patch('typing', (draft) => {
            draft.stages.publish.note = value
          }),
      })),
    ),
  )
}

const FM_STAGE_EDITORS = {
  topic: TopicEditor,
  outline: OutlineEditor,
  script: ScriptEditor,
  voice: VoiceEditor,
  board: StoryboardEditor,
  assets: AssetsEditor,
  clips: ClipsEditor,
  publish: PublishEditor,
}

function StageEditor({ project, store }) {
  const Editor = FM_STAGE_EDITORS[project.stage] || TopicEditor
  return h(Editor, { project, store, key: project.id })
}
