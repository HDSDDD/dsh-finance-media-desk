/* 分镜阶段（0.6.0）：小节分组 + 镜头组列表 + 右侧详情（内容/数字/证据）+ 对齐/审计/导出。 */

function fmBoardWarningIndex(audit) {
  const byShot = {}
  const bySection = {}
  for (const row of (audit && audit.warnings) || []) {
    if (row.shotId) {
      if (!byShot[row.shotId]) byShot[row.shotId] = []
      byShot[row.shotId].push(row)
    } else if (row.sectionId) {
      if (!bySection[row.sectionId]) bySection[row.sectionId] = []
      bySection[row.sectionId].push(row)
    }
  }
  return { byShot, bySection }
}

function fmBoardWarningLabel(code) {
  return T('board.warn.' + code)
}

function fmBoardKindLabel(kind) {
  const item = FM_BOARD_KINDS.find((row) => row.value === kind)
  return item ? T(item.key) : kind || '-'
}

function fmBoardRouteLabel(route) {
  const item = FM_BOARD_ROUTES.find((row) => row.value === route)
  return item ? T(item.key) : route || '-'
}

function fmBoardNatureLabel(nature) {
  const item = FM_BOARD_NATURES.find((row) => row.value === nature)
  return item ? T(item.key) : nature || T('board.nature.none')
}

function fmBoardFindingMap(project) {
  const findings = (project.stages.research && project.stages.research.findings) || []
  const out = {}
  findings.forEach((row, index) => {
    out[`F${String(index + 1).padStart(2, '0')}`] = row
  })
  return out
}

function fmBoardCoverage(section, shots) {
  const length = String(section.text || '').length || 1
  const segments = []
  for (const shot of shots) {
    if (!shot.startChar && !shot.endChar) continue
    segments.push({
      id: shot.id,
      left: Math.max(0, Math.min(100, (shot.startChar / length) * 100)),
      width: Math.max(0.4, Math.min(100, ((shot.endChar - shot.startChar) / length) * 100)),
      kind: shot.kind,
    })
  }
  return segments
}

function fmBoardScreenSummary(shot) {
  const rows = []
  if (shot.onScreenText) rows.push(shot.onScreenText)
  else if (shot.numbers && shot.numbers.length) rows.push(shot.numbers.map((row) => row.display || `${row.value}${row.unit || ''}`).join(' / '))
  else if (shot.chart) rows.push(`${shot.chart.title || shot.chart.type}（${shot.chart.period || '期间未标'}）`)
  return rows.join(' · ')
}

function BoardChartPreview({ chart }) {
  if (!chart) return null
  if (chart.status === 'need_data') {
    return h('div', { className: 'fm-chart-preview is-empty' },
      h('strong', null, T('board.chart.needData')),
      h('p', null, chart.dataHint || T('board.chart.needDataHint')))
  }
  const data = Array.isArray(chart.data) ? chart.data : []
  if (!data.length) return h('div', { className: 'fm-chart-preview is-empty' }, T('board.chart.emptyPreview'))
  if (chart.type === 'stat') {
    const row = data[0]
    return h('div', { className: 'fm-chart-preview fm-chart-stat' },
      h('span', { className: 'fm-chart-stat-label' }, row.label || chart.title || ''),
      h('strong', { className: 'fm-chart-stat-value' }, row.display || `${row.value}${chart.unit || ''}`),
      h('span', { className: 'fm-chart-stat-meta' }, [chart.period, chart.source].filter(Boolean).join(' · ')))
  }
  if (chart.type === 'line') {
    const values = data.map((row) => Number(row.value) || 0)
    const min = Math.min(...values)
    const max = Math.max(...values)
    const span = max - min || 1
    const points = values.map((value, index) => {
      const x = data.length === 1 ? 0 : (index / (data.length - 1)) * 260
      const y = 90 - ((value - min) / span) * 70
      return `${Math.round(x)},${Math.round(y)}`
    }).join(' ')
    return h('div', { className: 'fm-chart-preview' },
      h('div', { className: 'fm-chart-title' }, chart.title || '', chart.unit ? `（${chart.unit}）` : ''),
      h('svg', { viewBox: '0 0 260 100', className: 'fm-chart-line' }, h('polyline', { points, fill: 'none' })),
      h('div', { className: 'fm-chart-axis' }, h('span', null, data[0].label || ''), h('span', null, data[data.length - 1].label || '')))
  }
  if (chart.type === 'table') {
    return h('div', { className: 'fm-chart-preview' },
      h('div', { className: 'fm-chart-title' }, chart.title || ''),
      h('table', { className: 'fm-chart-table' },
        h('tbody', null, data.map((row) => h('tr', { key: row.id },
          h('td', null, row.label || ''),
          h('td', null, row.display || `${row.value}${chart.unit || ''}`),
          h('td', null, row.note || ''))))))
  }
  const max = Math.max(...data.map((row) => Math.abs(Number(row.value) || 0)), 1)
  return h('div', { className: 'fm-chart-preview' },
    h('div', { className: 'fm-chart-title' }, chart.title || '', chart.period ? ` · ${chart.period}` : ''),
    data.map((row) => {
      const value = Number(row.value) || 0
      const width = Math.max(2, (Math.abs(value) / max) * 100)
      const classes = ['fm-chart-bar']
      if (chart.type === 'waterfall') classes.push('is-' + (row.kind || 'total'))
      return h('div', { className: 'fm-chart-bar-row', key: row.id },
        h('span', { className: 'fm-chart-bar-label' }, row.label || ''),
        h('span', { className: 'fm-chart-bar-track' }, h('span', { className: classes.join(' '), style: { width: width + '%' } })),
        h('span', { className: 'fm-chart-bar-value' }, row.display || `${row.value}${chart.unit || ''}`))
    }),
    h('div', { className: 'fm-chart-stat-meta' }, [chart.period, chart.source].filter(Boolean).join(' · ')))
}

function BoardNumbersEditor({ numbers, onChange }) {
  const rows = Array.isArray(numbers) ? numbers : []
  const update = (id, key, value) => {
    onChange(rows.map((row) => row.id === id ? { ...row, [key]: key === 'value' ? fmNumberValue(value) : value } : row))
  }
  return h('div', { className: 'fm-num-editor' },
    rows.length
      ? rows.map((row) => h('div', { className: 'fm-num-row', key: row.id },
          h(Input, { value: row.label, placeholder: T('board.num.label'), onChange: (value) => update(row.id, 'label', value) }),
          h(Input, { type: 'number', value: row.value || '', placeholder: T('board.num.value'), onChange: (value) => update(row.id, 'value', value) }),
          h(Input, { value: row.unit, placeholder: T('board.num.unit'), onChange: (value) => update(row.id, 'unit', value) }),
          h(Input, { value: row.period, placeholder: T('board.num.period'), onChange: (value) => update(row.id, 'period', value) }),
          h(Input, { value: row.display, placeholder: T('board.num.display'), onChange: (value) => update(row.id, 'display', value) }),
          h(Input, { value: row.evidence, placeholder: T('board.num.evidence'), onChange: (value) => update(row.id, 'evidence', value.toUpperCase()) }),
          h(IconBtn, { icon: 'trash', size: 14, danger: true, title: T('board.num.remove'), onClick: () => onChange(rows.filter((item) => item.id !== row.id)) })))
      : h('p', { className: 'fm-hint' }, T('board.num.empty')),
    h(Btn, {
      size: 'sm',
      icon: 'plus',
      onClick: () => onChange(rows.concat({ id: fmNewId('num'), label: '', value: 0, unit: '', period: '', display: '', evidence: '' })),
    }, T('board.num.add')))
}

function BoardChartEditor({ chart, onChange }) {
  const value = chart || null
  const update = (patch) => onChange({ ...(value || { type: 'stat', title: '', unit: '', period: '', source: '', status: 'ready', data: [], dataHint: '' }), ...patch })
  const updateData = (id, key, next) => {
    const data = (value && value.data ? value.data : []).map((row) => row.id === id ? { ...row, [key]: key === 'value' ? fmNumberValue(next) : next } : row)
    update({ data })
  }
  if (!value) {
    return h('div', { className: 'fm-chart-editor' },
      h('p', { className: 'fm-hint' }, T('board.chart.empty')),
      h(Btn, { size: 'sm', icon: 'chart', onClick: () => update({}) }, T('board.chart.add')))
  }
  return h('div', { className: 'fm-chart-editor' },
    h('div', { className: 'fm-form-grid fm-chart-fields' },
      h(Field, { label: T('board.chart.type') }, h(Select, {
        value: value.type,
        options: FM_BOARD_CHART_TYPES.map((item) => ({ value: item.value, label: T(item.key) })),
        onChange: (next) => update({ type: next }),
      })),
      h(Field, { label: T('board.chart.title') }, h(Input, { value: value.title, onChange: (next) => update({ title: next }) })),
      h(Field, { label: T('board.chart.unit') }, h(Input, { value: value.unit, onChange: (next) => update({ unit: next }) })),
      h(Field, { label: T('board.chart.period') }, h(Input, { value: value.period, onChange: (next) => update({ period: next }) })),
      h(Field, { label: T('board.chart.source') }, h(Input, { value: value.source, onChange: (next) => update({ source: next }) })),
      h(Field, { label: T('board.chart.status') }, h(Select, {
        value: value.status,
        options: [{ value: 'ready', label: T('board.chart.ready') }, { value: 'need_data', label: T('board.chart.needData') }],
        onChange: (next) => update({ status: next }),
      }))),
    (value.data || []).map((row) => h('div', { className: 'fm-chart-data-row', key: row.id },
      h(Input, { value: row.label, placeholder: T('board.chart.label'), onChange: (next) => updateData(row.id, 'label', next) }),
      h(Input, { type: 'number', value: row.value || '', placeholder: T('board.chart.value'), onChange: (next) => updateData(row.id, 'value', next) }),
      h(Input, { value: row.display, placeholder: T('board.chart.display'), onChange: (next) => updateData(row.id, 'display', next) }),
      value.type === 'waterfall'
        ? h(Select, {
            value: row.kind || 'total',
            options: [{ value: 'increase', label: T('board.chart.increase') }, { value: 'decrease', label: T('board.chart.decrease') }, { value: 'total', label: T('board.chart.total') }],
            onChange: (next) => updateData(row.id, 'kind', next),
          })
        : null,
      h(IconBtn, { icon: 'trash', size: 14, danger: true, title: T('board.chart.removePoint'), onClick: () => update({ data: (value.data || []).filter((item) => item.id !== row.id) }) }))),
    h('div', { className: 'fm-chart-actions' },
      h(Btn, { size: 'sm', icon: 'plus', onClick: () => update({ data: (value.data || []).concat({ id: fmNewId('pt'), label: '', value: 0, display: '', kind: '', note: '' }) }) }, T('board.chart.addPoint')),
      value.status === 'need_data'
        ? h(TextArea, { rows: 2, value: value.dataHint, placeholder: T('board.chart.dataHintPh'), onChange: (next) => update({ dataHint: next }) })
        : null),
    h(BoardChartPreview, { chart: value }),
    h(Btn, { size: 'sm', icon: 'trash', danger: true, onClick: () => onChange(null) }, T('board.chart.remove')))
}

function BoardShotDetail({ project, store, shot, warnings, tab, setTab }) {
  const patch = (label, mutate) =>
    store.updateProject(project.id, label, (draft) => {
      const target = draft.stages.board.shots.find((row) => row.id === shot.id)
      if (target) mutate(target, draft)
    })
  const set = (key, value, label) => patch(label || 'typing', (target) => {
    target[key] = value
  })
  const setTime = (key, textValue) => {
    patch(T('board.detail.time'), (target) => {
      target[key] = textValue
      const start = fmClockValue(target.timeIn)
      const end = fmClockValue(target.timeOut)
      if (start !== null && end !== null && end >= start) {
        target.seconds = Math.round((end - start) * 100) / 100
        target.timingSource = 'manual'
      }
    })
  }
  const copy = (text) => fmCopyText(text || '').then(() => store.toast({ text: T('toast.copied'), kind: 'info' }))
  const codeOptions = (rows) => rows.map((item) => ({ value: item.value, label: T(item.key) }))
  const warningsRows = Array.isArray(warnings) ? warnings : []
  return h('div', { className: 'fm-shot-detail' },
    h('div', { className: 'fm-shot-detail-head' },
      h('div', { className: 'fm-shot-detail-title' },
        h('strong', null, `${T('board.shot')} ${shot.no || ''}`),
        shot.code ? h('span', { className: 'fm-tag fm-tag-soft' }, shot.code) : null,
        warningsRows.length ? h('span', { className: 'fm-tag fm-tag-warn' }, T('board.warnCount', { n: warningsRows.length })) : null),
      h('div', { className: 'fm-shot-detail-times' },
        h(Input, { className: 'fm-shot-time', value: shot.timeIn, placeholder: '00:00.00', onChange: (value) => setTime('timeIn', value) }),
        h('span', null, '→'),
        h(Input, { className: 'fm-shot-time', value: shot.timeOut, placeholder: '00:00.00', onChange: (value) => setTime('timeOut', value) }),
        h('span', { className: 'fm-hint' }, `${fmNum(shot.seconds).toFixed(1)}s`),
        h(Select, {
          className: 'fm-shot-status',
          value: shot.status,
          options: codeOptions(FM_SHOT_STATUS),
          onChange: (value) => set('status', value, T('board.status')),
        }))),
    h('div', { className: 'fm-shot-detail-selects' },
      h(Select, { value: shot.kind, options: codeOptions(FM_BOARD_KINDS), onChange: (value) => patch(T('board.kind'), (target) => {
        target.kind = value
        const allowed = FM_BOARD_KIND_ROUTES[value] || []
        if (!allowed.includes(target.route)) target.route = allowed[0] || 'card'
      }) }),
      h(Select, { value: shot.route, options: codeOptions(FM_BOARD_ROUTES), onChange: (value) => set('route', value, T('board.route')) }),
      h(Select, { value: shot.evidenceNature || '', options: [{ value: '', label: T('board.nature.none') }].concat(codeOptions(FM_BOARD_NATURES)), onChange: (value) => set('evidenceNature', value, T('board.nature')) })),
    warningsRows.length
      ? h('div', { className: 'fm-shot-warnings' }, warningsRows.map((row) => h('div', { className: 'fm-shot-warning ' + (row.severity === 'high' ? 'is-high' : ''), key: row.code + row.token + row.shotId },
          h(Icon, { name: 'alert', size: 13 }),
          h('span', null, fmBoardWarningLabel(row.code) + (row.token ? `：${row.token}` : '') + (row.message ? `｜${row.message}` : '')))))
      : null,
    h('div', { className: 'fm-shot-tabs' },
      ['content', 'numbers', 'evidence'].map((key) => h(Btn, {
        key,
        size: 'sm',
        active: tab === key,
        onClick: () => setTab(key),
      }, T('board.tab.' + key)))),
    tab === 'content'
      ? h('div', { className: 'fm-shot-tab-body' },
          h(Field, { label: T('board.detail.narration') }, h(TextArea, { rows: 4, value: shot.narration, onChange: (value) => set('narration', value) })),
          h('p', { className: 'fm-hint' }, T('board.detail.narrationHint', { start: shot.startChar || 0, end: shot.endChar || 0 })),
          h(Field, { label: T('board.detail.visual') }, h(TextArea, { rows: 4, value: shot.visual, placeholder: T('board.detail.visualPh'), onChange: (value) => set('visual', value) })),
          h(Field, { label: T('board.detail.motion') }, h(TextArea, { rows: 2, value: shot.motion, onChange: (value) => set('motion', value) })),
          h(Field, { label: T('board.detail.audio') }, h(Input, { value: shot.audio, onChange: (value) => set('audio', value) })),
          h('div', { className: 'fm-form-grid' },
            h(Field, { label: T('board.detail.shotSize') }, h(Select, { value: shot.shotSize || '', options: [{ value: '', label: T('board.none') }].concat(codeOptions(FM_BOARD_SHOT_SIZES)), onChange: (value) => set('shotSize', value) })),
            h(Field, { label: T('board.detail.camera') }, h(Select, { value: shot.camera || '', options: [{ value: '', label: T('board.none') }].concat(codeOptions(FM_BOARD_CAMERAS)), onChange: (value) => set('camera', value) })),
            h(Field, { label: T('board.detail.visualGroup') }, h(Input, { value: shot.visualGroup, onChange: (value) => set('visualGroup', value) })),
            h(Field, { label: T('board.detail.note') }, h(Input, { value: shot.note, onChange: (value) => set('note', value) }))))
      : null,
    tab === 'numbers'
      ? h('div', { className: 'fm-shot-tab-body' },
          h(Field, { label: T('board.detail.onScreenText') }, h(TextArea, { rows: 3, value: shot.onScreenText, placeholder: T('board.detail.onScreenPh'), onChange: (value) => set('onScreenText', value) })),
          h(SectionHead, { title: T('board.detail.numbers'), hint: T('board.detail.numbersHint') }),
          h(BoardNumbersEditor, { numbers: shot.numbers, onChange: (value) => set('numbers', value, T('board.detail.numbers')) }),
          h(SectionHead, { title: T('board.detail.chart'), hint: T('board.detail.chartHint') }),
          h(BoardChartEditor, { chart: shot.chart, onChange: (value) => set('chart', value, T('board.detail.chart')) }))
      : null,
    tab === 'evidence'
      ? h('div', { className: 'fm-shot-tab-body' },
          h(Field, { label: T('board.detail.evidence') }, h(Input, {
            value: (shot.evidence || []).join('、'),
            placeholder: 'F01、M02',
            onChange: (value) => set('evidence', value.split(/[、,，\s]+/).map((code) => code.trim().toUpperCase()).filter(Boolean), T('board.detail.evidence')),
          })),
          h(Field, { label: T('board.detail.assetCodes') }, h(Input, {
            value: (shot.assetCodes || []).join('、'),
            placeholder: 'P01、B03',
            onChange: (value) => set('assetCodes', value.split(/[、,，\s]+/).map((code) => code.trim().toUpperCase()).filter(Boolean), T('board.detail.assetCodes')),
          })),
          h(Field, { label: T('board.detail.sourceNote') }, h(TextArea, { rows: 3, value: shot.sourceNote, placeholder: T('board.detail.sourceNotePh'), onChange: (value) => set('sourceNote', value) })),
          h(Field, { label: T('board.detail.prompt') }, h(TextArea, { rows: 5, value: shot.prompt, placeholder: T('board.detail.promptPh'), onChange: (value) => set('prompt', value) })),
          h(Field, { label: T('board.detail.negative') }, h(Input, { value: shot.negative, onChange: (value) => set('negative', value) })),
          h(Field, { label: T('board.detail.assetHint') }, h(TextArea, { rows: 2, value: shot.assetHint, placeholder: T('board.detail.assetHintPh'), onChange: (value) => set('assetHint', value) })),
          h('div', { className: 'fm-shot-copy-actions' },
            shot.prompt ? h(Btn, { size: 'sm', icon: 'copy', onClick: () => copy(shot.prompt) }, T('board.detail.copyPrompt')) : null,
            shot.assetHint ? h(Btn, { size: 'sm', icon: 'copy', onClick: () => copy(shot.assetHint) }, T('board.detail.copyAssetHint')) : null,
            h(Btn, { size: 'sm', icon: 'trash', danger: true, onClick: () => {
              patch(T('board.delete'), (target, draft) => {
                draft.stages.board.shots = draft.stages.board.shots.filter((row) => row.id !== shot.id)
                draft.stages.board.shots = fmNormalizeBoard(draft.stages.board).shots
              })
            } }, T('board.delete'))))
      : null,
  )
}

function BoardShotRow({ shot, active, warnings, onSelect, kindFiltered }) {
  const count = Array.isArray(warnings) ? warnings.length : 0
  return h('div', {
    role: 'button',
    tabIndex: 0,
    className: 'fm-shot-row' + (active ? ' is-active' : '') + (kindFiltered ? ' is-kind-hidden' : ''),
    onClick: onSelect,
    onKeyDown: (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        onSelect()
      }
    },
  },
    h('div', { className: 'fm-shot-row-top' },
      h('span', { className: 'fm-shot-row-no' }, String(shot.no || '').padStart(2, '0')),
      h('span', { className: 'fm-shot-row-time' }, shot.timeIn || '--:--'),
      h('span', { className: 'fm-tag fm-tag-kind is-' + (shot.kind || 'broll') }, fmBoardKindLabel(shot.kind)),
      h('span', { className: 'fm-tag fm-tag-soft' }, fmBoardRouteLabel(shot.route)),
      h('span', { className: 'fm-tag fm-tag-soft' }, fmBoardNatureLabel(shot.evidenceNature)),
      count ? h('span', { className: 'fm-shot-row-warn' }, h(Icon, { name: 'alert', size: 12 }), String(count)) : null,
      h('span', { className: 'fm-shot-row-status' }, shot.status)),
    h('p', { className: 'fm-shot-row-narration' }, shot.narration || T('board.detail.narrationEmpty')),
    h('p', { className: 'fm-shot-row-screen' }, fmBoardScreenSummary(shot) || T('board.detail.noScreen')))
}

function BoardSectionGroup({ project, store, group, selectedId, onSelect, shotWarnings, filter, generating, onToggleFeedback, feedbackOpen, feedback, setFeedback, onStartRefine, onGenerate }) {
  const section = group.section
  const findings = fmBoardFindingMap(project)
  const dataCodes = (section.evidence || []).filter((code) => findings[code] && String(findings[code].value || '').trim())
  const coverage = fmBoardCoverage(section, group.shots)
  const visibleShots = group.shots.filter((shot) => {
    if (filter === 'all') return true
    if (filter === 'warn') return (shotWarnings[shot.id] || []).length > 0
    return shot.kind === filter
  })
  const meta = group.meta || {}
  const audit = store.board.projectId === project.id ? store.board.audit : null
  const sectionWarnings = (audit && audit.warnings ? audit.warnings : [])
    .filter((row) => row.sectionId === section.id && !row.shotId)
  return h('div', { className: 'fm-board-section' },
    h('div', { className: 'fm-board-section-head' },
      h('div', { className: 'fm-board-section-title' },
        h('strong', null, `${section.index + 1}. ${section.title}`),
        h('span', { className: 'fm-tag fm-tag-soft' }, T('script.kind.' + section.kind)),
        h('span', { className: 'fm-hint' }, T('board.section.stats', { chars: section.chars, seconds: fmFormatClock(group.seconds, 1), shots: group.shots.length })),
        meta.coverage !== undefined
          ? h('span', { className: 'fm-hint' }, T('board.section.coverage', { pct: Math.round(fmNum(meta.coverage) * 100) }))
          : null,
        h('span', { className: 'fm-hint' }, T('board.timing.' + (meta.timingSource || section.timingSource)))),
      h('div', { className: 'fm-board-section-actions' },
        h(Btn, { size: 'sm', icon: 'plus', onClick: () => {
          const id = fmNewId('shot')
          store.updateProject(project.id, T('board.add'), (draft) => {
            const target = draft.stages.board
            target.shots.push(fmNormalizeBoardShot({
              id, sectionId: section.id, kind: 'broll', route: 'stock', visual: '', narration: '',
              status: '待制作', timingSource: 'estimate',
            }, target.shots.length))
            target.shots = fmNormalizeBoard(target).shots
          })
          onSelect(id)
        } }, T('board.section.addShot')),
        h(Btn, { size: 'sm', icon: 'refresh', disabled: generating || section.missing, onClick: () => onGenerate(section.id) }, T('board.section.generate')),
        h(Btn, { size: 'sm', icon: 'edit', disabled: section.missing, onClick: () => onToggleFeedback(section.id) }, T('board.section.refine')),
        group.shots.length
          ? h(IconBtn, { icon: 'trash', size: 14, danger: true, title: T('board.section.clear'), onClick: () => {
              fmConfirm(store, T('board.section.clearConfirm', { title: section.title }), () => {
                store.updateProject(project.id, T('board.section.clear'), (draft) => {
                  draft.stages.board.shots = draft.stages.board.shots.filter((shot) => shot.sectionId !== section.id)
                })
              })
            } })
          : null)),
    meta.plan ? h('p', { className: 'fm-board-section-plan' }, meta.plan) : null,
    h('div', { className: 'fm-coverage' }, coverage.map((row) => h('span', {
      key: row.id,
      className: 'fm-coverage-seg is-' + row.kind,
      style: { left: row.left + '%', width: row.width + '%' },
      title: T('board.section.jump'),
      onClick: () => onSelect(row.id),
    }))),
    sectionWarnings.length
      ? h('div', { className: 'fm-board-section-warnings' }, sectionWarnings.map((row) => h('span', { className: 'fm-tag fm-tag-warn', key: row.code + row.message }, fmBoardWarningLabel(row.code))))
      : null,
    dataCodes.length
      ? h('div', { className: 'fm-board-data-chips' }, dataCodes.map((code) => h('span', { className: 'fm-tag fm-tag-data', key: code }, `${code} ${findings[code].value}${findings[code].unit || ''}`)))
      : null,
    feedbackOpen
      ? h('div', { className: 'fm-board-feedback' },
          h(TextArea, { rows: 2, value: feedback, placeholder: T('board.section.feedbackPh'), onChange: setFeedback }),
          h(Btn, { size: 'sm', variant: 'primary', icon: 'refresh', disabled: generating, onClick: () => onStartRefine(section.id, true) }, T('board.section.refineStart')))
      : null,
    visibleShots.length
      ? visibleShots.map((shot) => h(BoardShotRow, {
          key: shot.id,
          shot,
          active: selectedId === shot.id,
          warnings: shotWarnings[shot.id] || [],
          onSelect: () => onSelect(shot.id),
        }))
      : h('p', { className: 'fm-board-section-empty' }, filter === 'all' ? T('board.section.noShots') : T('board.filter.none')))
}

function BoardHelp({ onClose }) {
  const routeKeys = { chart: 'chart', card: 'card', 'ai-image': 'aiImage', 'ai-video': 'aiVideo', stock: 'stock', archive: 'archive', screenshot: 'screenshot' }
  return h('div', { className: 'fm-board-help' },
    h('div', { className: 'fm-board-help-head' },
      h('strong', null, T('board.help.title')),
      h(Btn, { size: 'sm', icon: 'close', onClick: onClose }, T('action.close'))),
    h('div', { className: 'fm-board-help-grid' },
      h('div', null,
        h('strong', null, T('board.kind')),
        h('ul', null, FM_BOARD_KINDS.map((item) => h('li', { key: item.value }, `${T(item.key)}：${T('board.help.kind.' + item.value)}`)))),
      h('div', null,
        h('strong', null, T('board.route')),
        h('ul', null, FM_BOARD_ROUTES.map((item) => h('li', { key: item.value }, `${T(item.key)}：${T('board.help.route.' + routeKeys[item.value])}`)))),
      h('div', null,
        h('strong', null, T('board.nature')),
        h('ul', null, FM_BOARD_NATURES.map((item) => h('li', { key: item.value }, `${T(item.key)}：${T('board.help.nature.' + item.value)}`))))),
    h('p', { className: 'fm-hint' }, T('board.help.rules')))
}

function BoardHeader({ project, store, stats, audit, filter, setFilter, granularity, setGranularity, onGenerateAll, onGenerateMissing, onAlign, onAudit, onExport, onHelp }) {
  const summary = audit && audit.summary ? audit.summary : null
  const kinds = stats.kinds || {}
  return h('div', { className: 'fm-board-header' },
    h('div', { className: 'fm-board-header-stats' },
      h('strong', null, T('board.header.shots', { n: stats.shots })),
      h('span', { className: 'fm-hint' }, T('board.header.seconds', { time: fmFormatClock(stats.seconds, 1) })),
      h('span', { className: 'fm-hint' }, T('board.header.coverage', { pct: summary ? Math.round(fmNum(summary.coverage) * 100) : 0 })),
      summary && summary.offscreen ? h('span', { className: 'fm-tag fm-tag-warn' }, T('board.header.offscreen', { n: summary.offscreen })) : null,
      summary && summary.missingFindings ? h('span', { className: 'fm-tag fm-tag-warn' }, T('board.header.missingFindings', { n: summary.missingFindings })) : null,
      summary && summary.warnings ? h('span', { className: 'fm-tag fm-tag-soft' }, T('board.header.warnings', { n: summary.warnings })) : null),
    h('div', { className: 'fm-board-header-actions' },
      h('span', { className: 'fm-hint' }, T('board.granularity')),
      h(Select, {
        className: 'fm-input-narrow',
        value: granularity,
        options: FM_BOARD_GRANULARITIES.map((item) => ({ value: item.value, label: T(item.key) })),
        onChange: setGranularity,
      }),
      h(AiModelPicker, { store }),
      h(Btn, { size: 'sm', variant: 'primary', icon: 'refresh', disabled: store.board.generating, onClick: onGenerateMissing }, T('board.action.generateMissing')),
      h(Btn, { size: 'sm', icon: 'refresh', disabled: store.board.generating, onClick: onGenerateAll }, T('board.action.generateAll')),
      h(Btn, { size: 'sm', icon: 'clock', disabled: store.board.generating || store.board.auditLoading, onClick: onAlign }, T('board.action.align')),
      h(Btn, { size: 'sm', icon: 'check', disabled: store.board.auditLoading, onClick: onAudit }, T('board.action.audit')),
      h(Btn, { size: 'sm', icon: 'download', onClick: () => onExport('md') }, T('board.action.exportMd')),
      h(Btn, { size: 'sm', icon: 'download', onClick: () => onExport('csv') }, T('board.action.exportCsv')),
      h(Btn, { size: 'sm', icon: 'archive', onClick: () => onExport('save') }, T('board.action.saveFolder')),
      h(Btn, { size: 'sm', icon: 'info', onClick: onHelp }, T('board.help.button'))),
    h('div', { className: 'fm-board-filters' },
      h(Btn, { size: 'sm', active: filter === 'all', onClick: () => setFilter('all') }, T('board.filter.all')),
      h(Btn, { size: 'sm', active: filter === 'warn', onClick: () => setFilter('warn') }, T('board.filter.warn')),
      FM_BOARD_KINDS.filter((item) => kinds[item.value]).map((item) => h(Btn, {
        key: item.value,
        size: 'sm',
        active: filter === item.value,
        onClick: () => setFilter(filter === item.value ? 'all' : item.value),
      }, `${T(item.key)} ${kinds[item.value]}`))))
}

function StoryboardEditor({ project, store }) {
  const board = project.stages.board
  const groupsData = fmBoardGroups(project)
  const groups = groupsData.groups
  const stats = fmBoardStats(project)
  const audit = store.board.projectId === project.id ? store.board.audit : null
  const warningIndex = fmBoardWarningIndex(audit)
  const [selectedId, setSelectedId] = useState((board.shots[0] || {}).id || '')
  const [tab, setTab] = useState('content')
  const [filter, setFilter] = useState('all')
  const [feedbackSectionId, setFeedbackSectionId] = useState('')
  const [feedback, setFeedback] = useState('')
  const [granularity, setGranularity] = useState(board.timing.granularity || 'normal')
  const [helpOpen, setHelpOpen] = useState(false)
  const lastAuditKey = useRef('')
  const selected = board.shots.find((shot) => shot.id === selectedId) || null
  const hasScript = groups.some((group) => !group.section.missing && group.section.chars > 0)

  useEffect(() => {
    if (!store.board.projectId || store.board.projectId !== project.id) {
      store.setBoard({
        projectId: project.id,
        audit: null,
        auditError: '',
        progress: { done: 0, failed: 0, total: 0, current: '', sectionId: '' },
        failures: [],
        error: '',
      })
    }
    if (board.shots.length) store.refreshBoardAudit(project.id)
  }, [project.id])

  useEffect(() => {
    if (board.shots.length && !board.shots.some((shot) => shot.id === selectedId)) {
      setSelectedId(board.shots[0].id)
    }
  }, [board.shots, selectedId, project.id])

  // 内容改动后只刷新审计，不重排时间；1.5 秒防抖。
  useEffect(() => {
    if (!board.shots.length || store.board.generating) return undefined
    const key = JSON.stringify(board.shots.map((shot) => [
      shot.id, shot.narration, shot.onScreenText, shot.numbers, shot.chart,
      shot.evidence, shot.assetCodes, shot.visual, shot.kind, shot.route, shot.evidenceNature, shot.seconds,
    ]))
    if (lastAuditKey.current === key) return undefined
    const timer = setTimeout(() => {
      lastAuditKey.current = key
      store.planBoard(project.id, { align: false, silent: true })
    }, 1500)
    return () => clearTimeout(timer)
  }, [board.shots, store.board.generating])

  const targetSections = (mode) => {
    const list = groups.filter((group) => !group.section.missing && group.section.chars > 0)
    if (mode === 'missing') return list.filter((group) => !group.shots.length).map((group) => group.section.id)
    return list.map((group) => group.section.id)
  }
  const generate = (sectionIds, options) => {
    if (!sectionIds.length) {
      store.toast({ text: T('board.noTargets'), kind: 'warn' })
      return
    }
    store.generateBoard(project.id, { sectionIds, granularity, ...(options || {}) })
  }
  const generateAll = () => {
    const ids = targetSections('all')
    if (!ids.length) {
      store.toast({ text: T('board.needScript'), kind: 'warn' })
      return
    }
    if (board.shots.length) {
      fmConfirm(store, T('board.confirm.regenerate'), () => generate(ids, { mode: 'fresh' }))
    } else {
      generate(ids, { mode: 'fresh' })
    }
  }
  const startRefine = (sectionId, submit) => {
    if (!submit) {
      setFeedbackSectionId(feedbackSectionId === sectionId ? '' : sectionId)
      setFeedback('')
      return
    }
    const text = feedback.trim()
    if (!text) {
      store.toast({ text: T('board.needFeedback'), kind: 'warn' })
      return
    }
    generate([sectionId], { mode: 'refine', feedback: text })
    setFeedbackSectionId('')
    setFeedback('')
  }

  const changeGranularity = (value) => {
    setGranularity(value)
    store.updateProject(project.id, T('board.granularity'), (draft) => {
      draft.stages.board.timing.granularity = value
    })
  }
  const generating = store.board.generating
  const progress = store.board.progress
  const bannerText = board.timing.mode === 'voice'
    ? T('board.banner.voice', { time: fmFormatClock(board.timing.totalSeconds, 1) })
    : board.timing.mode === 'mixed'
      ? T('board.banner.mixed')
      : T('board.banner.estimate', { rate: board.timing.rate || 245 })
  const auditFresh = audit && audit.at && board.meta.audit && board.meta.audit.at === audit.at

  return h('div', { className: 'fm-stage fm-storyboard' },
    h(BoardHeader, {
      project, store, stats, audit, filter, setFilter, granularity, setGranularity: changeGranularity,
      onGenerateAll: generateAll,
      onGenerateMissing: () => generate(targetSections('missing'), { mode: 'fresh' }),
      onAlign: () => store.planBoard(project.id, { align: true }),
      onAudit: () => store.planBoard(project.id, { align: false }),
      onExport: (format) => store.exportBoard(project.id, format),
      onHelp: () => setHelpOpen((value) => !value),
    }),
    helpOpen ? h(BoardHelp, { onClose: () => setHelpOpen(false) }) : null,
    h('div', { className: 'fm-board-banner' },
      h(Icon, { name: 'info', size: 14 }),
      h('span', null, bannerText),
      auditFresh ? h('span', { className: 'fm-tag fm-tag-ok' }, T('board.banner.audited')) : null,
      audit && audit.stale && audit.stale.script ? h('span', { className: 'fm-tag fm-tag-warn' }, T('board.banner.staleScript')) : null,
      audit && audit.stale && audit.stale.voice ? h('span', { className: 'fm-tag fm-tag-warn' }, T('board.banner.staleVoice')) : null),
    generating
      ? h('div', { className: 'fm-board-progress' },
          h('strong', null, T('board.generate.progress', { done: progress.done, total: progress.total })),
          progress.current ? h('span', { className: 'fm-hint' }, progress.current) : null,
          h('span', { className: 'fm-board-progress-bar' }, h('span', { style: { width: `${progress.total ? Math.round((progress.done / progress.total) * 100) : 0}%` } })),
          h(Btn, { size: 'sm', icon: 'close', onClick: () => store.cancelBoardGeneration() }, T('board.action.cancel')))
      : null,
    store.board.error ? h('p', { className: 'fm-alert' }, store.board.error) : null,
    store.board.auditError ? h('p', { className: 'fm-alert' }, T('toast.error', { msg: store.board.auditError })) : null,
    store.board.exportNote ? h('p', { className: 'fm-hint' }, store.board.exportNote) : null,
    !hasScript
      ? h(EmptyState, {
          title: T('board.empty.noScript'),
          body: T('board.empty.noScriptBody'),
          actions: h(Btn, { variant: 'primary', icon: 'script', onClick: () => store.updateProject(project.id, T('stage.script'), (draft) => { draft.stage = 'script' }) }, T('board.empty.gotoScript')),
        })
      : h('div', { className: 'fm-storyboard-layout' },
          h('div', { className: 'fm-storyboard-list' },
            groups.map((group) => h(BoardSectionGroup, {
              key: group.section.id,
              project, store, group,
              selectedId,
              onSelect: setSelectedId,
              shotWarnings: warningIndex.byShot,
              filter,
              generating,
              onToggleFeedback: () => startRefine(group.section.id),
              feedbackOpen: feedbackSectionId === group.section.id,
              feedback,
              setFeedback,
              onStartRefine: (sectionId, submit) => startRefine(sectionId, submit),
              onGenerate: (sectionId) => generate([sectionId], { mode: 'fresh' }),
            })),
            groupsData.orphans.length
              ? h('div', { className: 'fm-board-section fm-board-orphans' },
                  h(SectionHead, { title: T('board.orphans'), hint: T('board.orphansHint') }),
                  groupsData.orphans.map((shot) => h(BoardShotRow, {
                    key: shot.id,
                    shot,
                    active: selectedId === shot.id,
                    warnings: warningIndex.byShot[shot.id] || [],
                    onSelect: () => setSelectedId(shot.id),
                  })))
              : null),
          h('div', { className: 'fm-storyboard-detail-pane' },
            selected
              ? h(BoardShotDetail, { key: selected.id, project, store, shot: selected, warnings: warningIndex.byShot[selected.id] || [], tab, setTab })
              : h(EmptyState, {
                  title: T('board.empty.noSelection'),
                  body: T('board.empty.noSelectionBody'),
                }))))
}
