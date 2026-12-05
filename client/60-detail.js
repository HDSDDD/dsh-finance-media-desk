/* 项目详情：头部、阶段轨、阶段编辑区、速览与目录卡。 */

function fmConfirm(store, text, onConfirm) {
  store.openDialog({ type: 'confirm', text, onConfirm })
}

function StageRail({ project, store }) {
  return h(
    'div',
    { className: 'fm-rail' },
    FM_PHASES.map((phase) =>
      h(
        'div',
        { className: 'fm-rail-group', key: phase.id },
        h('span', { className: 'fm-rail-group-name' }, T('phase.' + phase.id)),
        h(
          'div',
          { className: 'fm-rail-steps' },
          phase.stages.map((stageId) => {
            const done = Boolean(project.done && project.done[stageId])
            const active = project.stage === stageId
            const classes = ['fm-step']
            if (done) classes.push('is-done')
            if (active) classes.push('is-active')
            return h(
              'button',
              {
                key: stageId,
                type: 'button',
                className: classes.join(' '),
                title: T('stage.' + stageId),
                onClick: () =>
                  store.updateProject(project.id, T('stage.' + stageId), (draft) => {
                    draft.stage = stageId
                  }),
              },
              h('span', { className: 'fm-step-icon' }, h(Icon, { name: stageId, size: 15 })),
              h('span', { className: 'fm-step-name' }, T('stage.' + stageId)),
              done ? h('span', { className: 'fm-step-check' }, h(Icon, { name: 'check', size: 11 })) : null,
            )
          }),
        ),
      ),
    ),
  )
}

function ProjectDetail({ store }) {
  const project = store.currentProject()
  if (!project) {
    return h(EmptyState, {
      title: T('list.empty.title'),
      body: T('list.empty.body'),
      actions: h(
        'div',
        { className: 'fm-empty-btns' },
        h(Btn, { variant: 'primary', icon: 'import', onClick: () => store.openDialog({ type: 'import' }) }, T('list.empty.import')),
        h(Btn, { icon: 'plus', onClick: () => store.openDialog({ type: 'new' }) }, T('list.empty.new')),
      ),
    })
  }

  const patch = fmProjectPatcher(store, project.id)
  const stageIndex = fmStageIndex(project.stage)
  const done = Boolean(project.done && project.done[project.stage])
  const progress = fmProjectProgress(project)

  const setStage = (stageId) =>
    patch(T('stage.' + stageId), (draft) => {
      draft.stage = stageId
    })

  const toggleStageDone = () =>
    patch(done ? T('detail.markUndo') : T('detail.markDone'), (draft) => {
      draft.done[project.stage] = !done
      if (!done) {
        const next = FM_STAGE_IDS[Math.min(stageIndex + 1, FM_STAGE_IDS.length - 1)]
        if (next !== project.stage) draft.stage = next
      }
    })

  return h(
    'div',
    { className: 'fm-detail' },
    h(
      'div',
      { className: 'fm-detail-main' },
      h(
        'header',
        { className: 'fm-detail-head' },
        h(
          'div',
          { className: 'fm-detail-title-row' },
          h(
            'span',
            { className: 'fm-episode-no' },
            project.episodeNo ? T('detail.episode', { n: project.episodeNo }) : '·',
          ),
          h(Input, {
            className: 'fm-title-input',
            value: project.title,
            placeholder: T('detail.titlePh'),
            onChange: (value) =>
              patch('typing', (draft) => {
                draft.title = value
              }),
          }),
          h(
            'span',
            { className: 'fm-status-chip fm-status-' + project.publishStatus },
            T('detail.publishStatus.' + project.publishStatus),
          ),
          h(
            'div',
            { className: 'fm-title-actions' },
            h(IconBtn, {
              icon: 'star',
              title: T('detail.flag'),
              active: project.priority === 'high',
              onClick: () =>
                patch(T('detail.flag'), (draft) => {
                  draft.priority = draft.priority === 'high' ? 'normal' : 'high'
                }),
            }),
            h(IconBtn, {
              icon: 'archive',
              title: T('detail.versions'),
              onClick: () => store.openVersions(project.id),
            }),
            h(IconBtn, { icon: 'download', title: T('detail.export'), onClick: () => store.exportMarkdown(project.id) }),
            h(IconBtn, { icon: 'copy', title: T('detail.duplicate'), onClick: () => store.duplicateProject(project.id) }),
            h(
              Btn,
              {
                size: 'sm',
                variant: 'danger',
                icon: 'trash',
                title: T('detail.deleteProject'),
                onClick: () =>
                  fmConfirm(store, T('detail.deleteConfirm', { title: project.title || T('misc.untitled') }), () =>
                    store.deleteProject(project.id),
                  ),
              },
              T('action.delete'),
            ),
          ),
        ),
        h(
          'div',
          { className: 'fm-detail-meta' },
          h(
            'label',
            { className: 'fm-meta-item' },
            h('span', null, T('detail.date')),
            h(Input, {
              type: 'date',
              className: 'fm-input-inline',
              value: fmDateInputValue(project.date),
              onChange: (value) =>
                patch(T('detail.date'), (draft) => {
                  draft.date = value
                }),
            }),
          ),
          h(
            'div',
            { className: 'fm-meta-item' },
            h('span', null, T('detail.platforms')),
            h(
              'div',
              { className: 'fm-chips' },
              FM_PLATFORMS.map((platform) =>
                h(
                  Chip,
                  {
                    key: platform,
                    active: project.platforms.includes(platform),
                    onClick: () =>
                      patch(T('detail.platforms'), (draft) => {
                        draft.platforms = draft.platforms.includes(platform)
                          ? draft.platforms.filter((p) => p !== platform)
                          : draft.platforms.concat(platform)
                      }),
                  },
                  platform,
                ),
              ),
            ),
          ),
          h(
            'label',
            { className: 'fm-meta-item' },
            h('span', null, T('detail.publishAt')),
            h(Input, {
              type: 'datetime-local',
              className: 'fm-input-inline',
              value: fmPublishInputValue(project.publishAt),
              onChange: (value) =>
                patch(T('detail.publishAt'), (draft) => {
                  draft.publishAt = fmFromPublishInput(value)
                }),
            }),
          ),
          h(
            'label',
            { className: 'fm-meta-item fm-meta-check' },
            h('input', {
              type: 'checkbox',
              checked: Boolean(project.sponsor && project.sponsor.enabled),
              onChange: (event) =>
                patch(T('detail.sponsor'), (draft) => {
                  draft.sponsor.enabled = event.target.checked
                }),
            }),
            h('span', null, T('detail.sponsor')),
          ),
          h(
            'span',
            { className: 'fm-meta-progress' },
            T('list.progress', { n: progress.done, total: progress.total }),
            h(ProgressDots, { done: project.done, total: progress.total, activeId: project.stage }),
          ),
        ),
      ),
      h(StageRail, { project, store }),
      h(
        'div',
        { className: 'fm-stage-bar' },
        h(
          'div',
          { className: 'fm-stage-name' },
          h(Icon, { name: project.stage, size: 17 }),
          h('strong', null, T('stage.' + project.stage)),
          h('span', { className: 'fm-hint' }, `${stageIndex + 1} / ${FM_STAGE_IDS.length}`),
        ),
        h(
          'div',
          { className: 'fm-stage-actions' },
          h(
            Btn,
            {
              size: 'sm',
              icon: 'chevronLeft',
              disabled: stageIndex === 0,
              onClick: () => setStage(FM_STAGE_IDS[Math.max(stageIndex - 1, 0)]),
            },
            T('detail.prev'),
          ),
          h(
            Btn,
            {
              size: 'sm',
              icon: 'chevronRight',
              disabled: stageIndex === FM_STAGE_IDS.length - 1,
              onClick: () => setStage(FM_STAGE_IDS[Math.min(stageIndex + 1, FM_STAGE_IDS.length - 1)]),
            },
            T('detail.next'),
          ),
          h(
            Btn,
            {
              size: 'sm',
              variant: done ? 'subtle' : 'primary',
              icon: 'check',
              active: done,
              onClick: toggleStageDone,
            },
            done ? T('detail.markUndo') : T('detail.markDone'),
          ),
        ),
      ),
      h(
        'div',
        { className: 'fm-stage-scroll' },
        project.stage !== 'topic' ? h(StageContext, { project, store }) : null,
        h(StageEditor, { project, store }),
      ),
    ),
    h('aside', { className: 'fm-aside' }, h(OverviewCard, { project }), h(FolderCard, { project, store }), h(SponsorCard, { project, store })),
  )
}

/** 非选题阶段的上下文条：带着本期问题和大纲主张工作。 */
function StageContext({ project, store }) {
  const topic = project.stages.topic
  const outline = project.stages.outline || {}
  const thesis = outline.thesis || ''
  const summary = topic.question || topic.hook || topic.conclusion || topic.event
  if (!summary && !thesis) return null
  return h(
    'div',
    { className: 'fm-context-stack' },
    summary
      ? h(
          'div',
          { className: 'fm-context' },
          h(Icon, { name: 'topic', size: 14 }),
          h('span', { className: 'fm-context-label' }, T('stage.topic') + '：'),
          h('span', { className: 'fm-context-text', title: summary }, summary),
          topic.conclusion
            ? h('span', { className: 'fm-context-sub', title: topic.conclusion }, topic.conclusion)
            : null,
          h(
            Btn,
            {
              size: 'sm',
              icon: 'chevronLeft',
              onClick: () =>
                store.updateProject(project.id, T('stage.topic'), (draft) => {
                  draft.stage = 'topic'
                }),
            },
            T('context.back'),
          ),
        )
      : null,
    thesis && project.stage !== 'outline'
      ? h(
          'div',
          { className: 'fm-context fm-context-research' },
          h(Icon, { name: 'script', size: 14 }),
          h('span', { className: 'fm-context-label' }, T('context.outline') + '：'),
          h('span', { className: 'fm-context-text', title: thesis }, thesis),
          h(
            Btn,
            {
              size: 'sm',
              icon: 'chevronLeft',
              onClick: () =>
                store.updateProject(project.id, T('stage.outline'), (draft) => {
                  draft.stage = 'outline'
                }),
            },
            T('context.outlineBack'),
          ),
        )
      : null,
  )
}

function OverviewCard({ project }) {
  const stats = fmProjectStats(project)
  const outlineStats = fmOutlineStats(project)
  const days = project.publishAt ? fmDaysUntil(project.publishAt) : null
  let countdown = T('overview.unscheduled')
  let countdownClass = ''
  if (project.publishStatus === 'published') {
    countdown = T('detail.publishStatus.published')
    countdownClass = 'is-done'
  } else if (days !== null) {
    if (days > 0) countdown = T('overview.days', { n: days })
    else if (days === 0) countdown = T('overview.today')
    else countdown = T('overview.overdue', { n: Math.abs(days) })
    if (days < 0) countdownClass = 'is-over'
    else if (days <= 2) countdownClass = 'is-warn'
  }
  const rows = [
    [T('overview.outline'), T('overview.sections') + ' ' + outlineStats.sectionsDone + '/' + outlineStats.sections],
    [T('overview.refs'), String(outlineStats.refs)],
    [T('overview.targetChars'), fmInt(outlineStats.targetChars)],
    [T('overview.words'), fmInt(stats.words)],
    [T('overview.parts'), String(stats.parts)],
    [T('overview.shots'), String(stats.shots)],
    [T('overview.assets'), String(stats.assets)],
    [T('overview.voice'), T('overview.seconds', { n: fmInt(stats.voiceSeconds) })],
  ]
  return h(
    'div',
    { className: 'fm-card' },
    h('h3', { className: 'fm-card-title' }, T('detail.overview')),
    h(
      'div',
      { className: 'fm-kv' },
      rows.map((row) =>
        h(
          'div',
          { className: 'fm-kv-row', key: row[0] },
          h('span', { className: 'fm-kv-label' }, row[0]),
          h('span', { className: 'fm-kv-value' }, row[1]),
        ),
      ),
    ),
    h(
      'div',
      { className: 'fm-countdown ' + countdownClass },
      h('span', { className: 'fm-kv-label' }, T('overview.countdown')),
      h('strong', null, countdown),
    ),
    outlineStats.thesis
      ? h(
          'div',
          { className: 'fm-card-note' },
          h('span', { className: 'fm-kv-label' }, T('overview.thesis')),
          h('p', { className: 'fm-card-note-text', title: outlineStats.thesis }, outlineStats.thesis),
        )
      : null,
  )
}

function SponsorCard({ project, store }) {
  if (!project.sponsor || !project.sponsor.enabled) return null
  const patch = fmProjectPatcher(store, project.id)
  return h(
    'div',
    { className: 'fm-card' },
    h('h3', { className: 'fm-card-title' }, T('detail.sponsor')),
    h(Field, { label: T('detail.sponsor') }, h(Input, {
      value: project.sponsor.brand,
      onChange: (value) =>
        patch('typing', (draft) => {
          draft.sponsor.brand = value
        }),
    })),
    h(Field, { label: T('publish.note') }, h(TextArea, {
      value: project.sponsor.brief,
      rows: 2,
      onChange: (value) =>
        patch('typing', (draft) => {
          draft.sponsor.brief = value
        }),
    })),
  )
}

function FolderCard({ project, store }) {
  const scan = project.folderScan
  const dirs = (scan && scan.dirs) || {}
  const dirNames = Object.keys(dirs)
  const [draftPath, setDraftPath] = useState(project.folder || '')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    setDraftPath(project.folder || '')
  }, [project.folder])

  const bind = (path) => {
    const target = String(path || '').trim()
    if (!target) return
    store.updateProject(project.id, T('detail.folder.bind'), (draft) => {
      draft.folder = target
    })
    rescan()
    store.toast({ text: T('toast.linked'), kind: 'success' })
  }

  const rescan = async () => {
    setBusy(true)
    try {
      await store.scanProjectFolder(project.id)
    } finally {
      setBusy(false)
    }
  }

  const pick = async () => {
    const path = await store.pickFolder()
    if (path) bind(path)
    else store.toast({ text: T('toast.unsupported'), kind: 'warn' })
  }

  const unbind = () =>
    store.updateProject(project.id, T('detail.folder.clear'), (draft) => {
      draft.folder = ''
      draft.folderScan = null
    })

  return h(
    'div',
    { className: 'fm-card' },
    h(
      'div',
      { className: 'fm-card-head' },
      h('h3', { className: 'fm-card-title' }, T('detail.folder')),
      h(
        'div',
        { className: 'fm-card-head-actions' },
        project.folder
          ? h(IconBtn, { icon: 'refresh', title: T('detail.folder.scan'), onClick: rescan })
          : null,
        h(IconBtn, { icon: 'folder', title: T('detail.chooseFolder'), onClick: pick }),
        project.folder
          ? h(IconBtn, { icon: 'close', title: T('detail.folder.clear'), danger: true, onClick: unbind })
          : null,
      ),
    ),
    project.folder
      ? h(
          'div',
          { className: 'fm-folder' },
          h(
            'div',
            { className: 'fm-folder-path', title: project.folder },
            h('span', null, project.folder),
            h(IconBtn, { icon: 'copy', size: 13, title: T('action.copy'), onClick: () => store.copyPath(project.folder) }),
          ),
          h('p', { className: 'fm-hint' }, T('detail.scanHint')),
          busy ? h('p', { className: 'fm-hint' }, T('detail.folder.scanning')) : null,
          scan && scan.error ? h('p', { className: 'fm-alert' }, scan.error) : null,
          dirNames.length
            ? h(
                'div',
                { className: 'fm-folder-dirs' },
                dirNames.map((name) =>
                  h(
                    'span',
                    { className: 'fm-folder-dir', key: name },
                    h('em', null, name),
                    h('strong', null, String((dirs[name] && dirs[name].count) || 0)),
                  ),
                ),
              )
            : null,
          scan && scan.subdirs && scan.subdirs.length
            ? h(
                'div',
                { className: 'fm-folder-subdirs' },
                h('span', { className: 'fm-kv-label' }, T('detail.subdirs')),
                scan.subdirs.slice(0, 12).map((name) => h('span', { className: 'fm-tag', key: name }, name)),
              )
            : null,
          scan && scan.docs && scan.docs.length
            ? h(
                'div',
                { className: 'fm-docs' },
                h('span', { className: 'fm-kv-label' }, T('detail.docs')),
                scan.docs.slice(0, 10).map((doc) =>
                  h(
                    'div',
                    { className: 'fm-doc', key: doc.rel || doc.name },
                    h('span', { className: 'fm-doc-name', title: doc.rel || doc.name }, doc.name),
                    h('span', { className: 'fm-doc-size' }, fmBytes(doc.size)),
                  ),
                ),
              )
            : scan && scan.at
              ? h('p', { className: 'fm-hint' }, T('detail.noDocs'))
              : null,
          scan && scan.at
            ? h('p', { className: 'fm-hint' }, T('detail.folder.scannedAt', { time: fmFormatDateTime(scan.at) }))
            : null,
        )
      : h('div', { className: 'fm-folder-empty' }, h('p', { className: 'fm-hint' }, T('detail.folder.none'))),
    h(
      'div',
      { className: 'fm-inline' },
      h(Input, {
        value: draftPath,
        placeholder: T('detail.folder.ph'),
        onChange: setDraftPath,
      }),
      h(Btn, { size: 'sm', icon: 'check', onClick: () => bind(draftPath) }, T('detail.folder.bind')),
    ),
  )
}
