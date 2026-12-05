/* 配音阶段（0.6.0）：配音稿 + 录音 + 按小节打点/时长。
   录音文件只在浏览器本地播放，不上传、不复制；只保存文件名、时长与时间点。 */

function fmVoiceScriptRows(project, script) {
  const rows = script && Array.isArray(script.sections) ? script.sections : fmScriptSections(project)
  const rate = fmNum(project.stages.board.timing.rate) || 245
  return rows.map((row, index) => ({
    id: row.id,
    index,
    title: row.title || `第 ${index + 1} 节`,
    kind: row.kind || 'question',
    chars: fmNum(row.chars),
    text: row.text || '',
    missing: row.missing === true || !String(row.text || '').trim(),
    estimatedSeconds: Math.round((fmNum(row.chars) / rate) * 60 * 100) / 100,
  }))
}

function fmVoiceWithStarts(rows) {
  let cursor = 0
  return rows.map((row) => {
    const start = cursor
    const end = start + fmNum(row.duration)
    cursor = end
    return { ...row, start, end }
  })
}

function fmVoiceSegmentFor(voice, sectionId) {
  return (voice.segments || []).find((row) => row.sectionId === sectionId) || null
}

/** 把 sections + segments 合成配音页的行；旧段没有 sectionId 时单独列出。 */
function fmVoiceRows(project, script) {
  const voice = project.stages.voice
  const rows = fmVoiceScriptRows(project, script)
  const mapped = rows.map((row) => {
    const seg = fmVoiceSegmentFor(voice, row.id)
    return {
      ...row,
      file: seg ? seg.file : '',
      start: seg ? fmNum(seg.startSeconds) : 0,
      end: seg ? fmNum(seg.endSeconds) : 0,
      duration: seg ? fmNum(seg.durationSeconds) : 0,
      note: seg ? seg.note : '',
    }
  })
  const ids = new Set(rows.map((row) => row.id))
  if (voice.mode === 'segments') {
    const withStarts = fmVoiceWithStarts(mapped)
    withStarts.forEach((row, index) => { mapped[index] = row })
  }
  const unassigned = (voice.segments || []).filter((seg) => !seg.sectionId || !ids.has(seg.sectionId))
  return { rows: mapped, unassigned }
}

function fmVoiceElapsed(rows, mode, audioDuration) {
  if (mode === 'single') {
    const last = rows.filter((row) => row.start > 0 || row.end > 0).slice(-1)[0]
    return Math.max(fmNum(audioDuration), last ? fmNum(last.end) : 0, rows.reduce((max, row) => Math.max(max, fmNum(row.end)), 0))
  }
  return rows.reduce((sum, row) => sum + fmNum(row.duration), 0)
}

function fmVoiceRowDurations(rows) {
  return rows.map((row, index) => {
    const next = rows[index + 1]
    const start = fmNum(row.start)
    let end = next && fmNum(next.start) > start ? fmNum(next.start) : fmNum(row.end)
    if (end < start) end = start
    return Math.round((end - start) * 100) / 100
  })
}

function fmVoiceDeltaText(seconds, estimate) {
  const value = Math.round((fmNum(seconds) - fmNum(estimate)) * 10) / 10
  if (Math.abs(value) < 0.1) return '0.0s'
  return `${value > 0 ? '+' : ''}${value.toFixed(1)}s`
}

function VoiceTimingRow({ row, index, mode, audioCurrent, audioDuration, onChange, onMark, onPlay, onPickFile }) {
  const delta = fmVoiceDeltaText(row.duration, row.estimatedSeconds)
  const readDuration = (event) => {
    const file = event.target.files && event.target.files[0]
    if (file) onPickFile(index, file)
    event.target.value = ''
  }
  return h(
    'div',
    { className: 'fm-voice-row' + (row.missing ? ' is-missing' : '') },
    h(
      'div',
      { className: 'fm-voice-row-title' },
      h('span', { className: 'fm-voice-row-no' }, String(index + 1).padStart(2, '0')),
      h('strong', { title: row.title }, row.title),
      row.missing ? h('span', { className: 'fm-tag fm-tag-warn' }, T('voice.missing')) : null,
    ),
    h(
      'div',
      { className: 'fm-voice-row-meta' },
      h('span', { className: 'fm-hint' }, T('voice.chars', { n: row.chars })),
      h('span', { className: 'fm-hint' }, T('voice.estimate', { time: fmFormatClock(row.estimatedSeconds, 1) })),
      h('span', { className: 'fm-hint ' + (delta.startsWith('+') ? 'is-over' : '') }, T('voice.delta', { value: delta })),
    ),
    h(
      'div',
      { className: 'fm-voice-row-inputs' },
      mode === 'single'
        ? h(Input, {
            className: 'fm-voice-time',
            value: fmFormatClock(row.start),
            placeholder: '00:00.00',
            onChange: (value) => onChange(index, 'start', fmClockValue(value) || 0),
          })
        : h('span', { className: 'fm-voice-time-read' }, fmFormatClock(row.start, 1)),
      mode === 'single' ? h('span', { className: 'fm-voice-dash' }, '→') : null,
      mode === 'single'
        ? h(Input, {
            className: 'fm-voice-time',
            value: fmFormatClock(row.end),
            placeholder: '00:00.00',
            onChange: (value) => onChange(index, 'end', fmClockValue(value) || 0),
          })
        : null,
      h(Input, {
        className: 'fm-voice-seconds',
        type: 'number',
        value: row.duration || '',
        placeholder: T('voice.seconds'),
        onChange: (value) => onChange(index, 'duration', Math.max(0, Number(value) || 0)),
      }),
      mode === 'segments'
        ? h(
            'label',
            { className: 'fm-voice-file-btn', title: T('voice.pickAudio') },
            h(Icon, { name: 'audio', size: 14 }),
            row.file ? h('span', { className: 'fm-voice-file-name', title: row.file }, row.file) : h('span', null, T('voice.pickAudio')),
            h('input', { type: 'file', accept: 'audio/*,video/*', onChange: readDuration }),
          )
        : h(
            'div',
            { className: 'fm-voice-row-actions' },
            h(Btn, { size: 'sm', icon: 'clock', onClick: () => onMark(index) }, T('voice.markStart')),
            row.start > 0 || row.end > 0
              ? h(Btn, { size: 'sm', icon: 'play', onClick: () => onPlay(row.start) }, T('voice.playFrom'))
              : null,
          ),
    ),
    h('div', { className: 'fm-voice-row-time' }, T('voice.currentTime', { time: fmFormatClock(audioCurrent, 1), total: fmFormatClock(audioDuration, 1) })),
  )
}

function VoiceEditor({ project, store }) {
  const patch = fmProjectPatcher(store, project.id)
  const voice = project.stages.voice
  const scriptState = store.voice.projectId === project.id ? store.voice : null
  const [audio, setAudio] = useState({ name: '', url: '', duration: 0, current: 0 })
  const audioRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [mode, setMode] = useState(voice.mode || (voice.audioName ? 'single' : 'segments'))
  const [draftRows, setDraftRows] = useState(null)
  const script = scriptState ? scriptState.script : null
  const rowsSource = fmVoiceRows(project, script)
  const rows = draftRows !== null ? draftRows : rowsSource.rows
  const totalMarked = mode === 'single'
    ? fmVoiceElapsed(rows, mode, audio.duration || voice.audioDuration)
    : rows.reduce((sum, row) => sum + fmNum(row.duration), 0)
  const estimatedTotal = rows.reduce((sum, row) => sum + fmNum(row.estimatedSeconds), 0)
  const scriptKey = [
    (project.stages.outline && project.stages.outline.at) || '',
    ...(project.stages.script.drafts || []).map((draft) => `${draft.id}:${String(draft.text || '').length}:${draft.updatedAt || ''}`),
  ].join('|')

  useEffect(() => {
    if (!store.voice.loading && (!store.voice.script || store.voice.projectId !== project.id)) {
      store.refreshVoiceScript(project.id, { silent: true })
    }
  }, [project.id])

  // 文案在其他页改过：回到配音页时重新拉一次，才能显示「稿件已改」和新的字数。
  useEffect(() => {
    if (store.voice.projectId === project.id && store.voice.script) {
      store.refreshVoiceScript(project.id, { silent: true, force: true })
    }
  }, [scriptKey, project.id])

  useEffect(() => () => {
    if (audio.url) URL.revokeObjectURL(audio.url)
  }, [audio.url])

  useEffect(() => {
    setDraftRows(null)
    setMode(project.stages.voice.mode || (project.stages.voice.audioName ? 'single' : 'segments'))
  }, [project.id])

  const persistRows = (nextRows, nextMode) => {
    const finalMode = nextMode || mode
    const durations = fmVoiceRowDurations(nextRows)
    const segments = nextRows
      .map((row, index) => {
        const start = finalMode === 'single' ? fmNum(row.start) : 0
        const end = finalMode === 'single' ? fmNum(row.end) : 0
        const duration = finalMode === 'single' ? durations[index] : fmNum(row.duration)
        return {
          id: (fmVoiceSegmentFor(voice, row.id) || {}).id || fmNewId('vo'),
          no: index + 1,
          sectionId: row.id,
          title: row.title,
          file: row.file || audio.name || voice.audioName || '',
          startSeconds: Math.round(start * 100) / 100,
          endSeconds: Math.round(end * 100) / 100,
          durationSeconds: Math.round(duration * 100) / 100,
          seconds: Math.round(duration * 100) / 100,
          note: row.note || '',
        }
      })
      .filter((row) => row.durationSeconds > 0 || row.startSeconds > 0 || row.endSeconds > 0)
    const total = finalMode === 'single'
      ? Math.max(audio.duration || voice.audioDuration || 0, ...segments.map((row) => row.endSeconds || 0), 0)
      : segments.reduce((sum, row) => sum + row.durationSeconds, 0)
    const version = script && script.version ? script.version : voice.scriptVersion
    const fingerprint = script && script.fingerprint ? script.fingerprint : voice.scriptFingerprint
    patch(T('voice.saveTiming'), (draft) => {
      const target = draft.stages.voice
      target.mode = finalMode
      target.segments = segments
      target.totalSeconds = Math.round(total * 100) / 100
      target.audioName = audio.name || voice.audioName || ''
      target.audioDuration = Math.round((audio.duration || voice.audioDuration || 0) * 100) / 100
      target.scriptVersion = version || ''
      target.scriptFingerprint = fingerprint || ''
      target.updatedAt = fmNowIso()
      if (target.status === '未录') target.status = '试听'
    })
  }

  const updateRow = (index, key, value) => {
    let next = rows.map((row, rowIndex) => {
      if (rowIndex !== index) return row
      if (key === 'start') {
        const start = Math.max(0, fmNum(value))
        return { ...row, start, end: Math.max(start, fmNum(row.end)) }
      }
      if (key === 'end') return { ...row, end: Math.max(fmNum(row.start), fmNum(value)) }
      if (key === 'duration') {
        if (mode === 'single') return { ...row, end: fmNum(row.start) + Math.max(0, fmNum(value)) }
        return { ...row, duration: Math.max(0, fmNum(value)) }
      }
      return { ...row, [key]: value }
    })
    if (mode === 'segments') next = fmVoiceWithStarts(next)
    // 单条录音：把上一节的终点接到本节的起点，避免手动输入后出现空档。
    if (mode === 'single' && key === 'start' && index > 0) {
      next[index - 1] = { ...next[index - 1], end: next[index].start }
    }
    setDraftRows(next)
    persistRows(next, mode)
  }

  const markStart = (index) => {
    const current = fmNum(audioRef.current ? audioRef.current.currentTime : audio.current)
    const next = rows.map((row, rowIndex) => {
      if (rowIndex === index) return { ...row, start: Math.round(current * 100) / 100 }
      return row
    })
    if (index > 0) next[index - 1] = { ...next[index - 1], end: Math.round(current * 100) / 100 }
    const last = next.length - 1
    if (index === last) next[last] = { ...next[last], end: Math.round((audio.duration || current) * 100) / 100 }
    for (let cursor = index + 1; cursor <= last; cursor += 1) {
      if (next[cursor].start <= next[index].start) next[cursor] = { ...next[cursor], start: 0, end: 0 }
    }
    setDraftRows(next)
    persistRows(next, mode)
  }

  const autoDistribute = () => {
    const total = audio.duration || voice.audioDuration || 0
    if (!total) {
      store.toast({ text: T('voice.needAudioDuration'), kind: 'warn' })
      return
    }
    const weights = rows.map((row) => Math.max(1, row.chars))
    const sum = weights.reduce((a, b) => a + b, 0) || 1
    let cursor = 0
    const next = rows.map((row, index) => {
      const start = Math.round(cursor * 100) / 100
      cursor += (weights[index] / sum) * total
      const end = index === rows.length - 1 ? Math.round(total * 100) / 100 : Math.round(cursor * 100) / 100
      return { ...row, start, end }
    })
    setDraftRows(next)
    persistRows(next, 'single')
  }

  const pickAudio = (file) => {
    if (!file) return
    if (audio.url) URL.revokeObjectURL(audio.url)
    const url = URL.createObjectURL(file)
    const next = { name: file.name || '录音', url, duration: 0, current: 0 }
    setAudio(next)
    const probe = new Audio()
    probe.preload = 'metadata'
    probe.onloadedmetadata = () => {
      const duration = Number(probe.duration) || 0
      setAudio((prev) => ({ ...prev, duration }))
      patch(T('voice.audioLoaded'), (draft) => {
        draft.stages.voice.audioName = next.name
        draft.stages.voice.audioDuration = Math.round(duration * 100) / 100
        draft.stages.voice.updatedAt = fmNowIso()
      })
    }
    probe.src = url
  }

  const pickSegmentFile = (index, file) => {
    if (!file) return
    const url = URL.createObjectURL(file)
    const probe = new Audio()
    probe.preload = 'metadata'
    probe.onloadedmetadata = () => {
      const duration = Number(probe.duration) || 0
      const next = rows.map((row, rowIndex) => rowIndex === index
        ? { ...row, file: file.name || '录音', duration: Math.round(duration * 100) / 100 }
        : row)
      const withStarts = fmVoiceWithStarts(next)
      setDraftRows(withStarts)
      persistRows(withStarts, 'segments')
      URL.revokeObjectURL(url)
    }
    probe.onerror = () => URL.revokeObjectURL(url)
    probe.src = url
  }

  const setModeAndPersist = (nextMode) => {
    let next = rows
    if (nextMode === 'single') {
      let cursor = 0
      next = rows.map((row) => {
        const duration = fmNum(row.duration)
        const start = duration > 0 ? cursor : 0
        const end = duration > 0 ? cursor + duration : 0
        if (duration > 0) cursor = end
        return { ...row, start, end }
      })
    } else {
      const durations = fmVoiceRowDurations(rows)
      next = fmVoiceWithStarts(rows.map((row, index) => ({ ...row, duration: durations[index] })))
    }
    setDraftRows(next)
    setMode(nextMode)
    persistRows(next, nextMode)
  }

  const copyAll = () =>
    fmCopyText(script && script.markdown ? script.markdown : '').then(() => store.toast({ text: T('toast.copied'), kind: 'info' }))
  const copySection = (row) =>
    fmCopyText(row.text || '').then(() => store.toast({ text: T('toast.copied'), kind: 'info' }))
  const downloadScript = () => {
    if (!script || !script.markdown) {
      store.toast({ text: T('voice.needScript'), kind: 'warn' })
      return
    }
    fmDownload(`配音稿-${(project.title || '未命名').replace(/[\\/:*?"<>|]/g, '_')}.md`, script.markdown)
  }
  const saveToFolder = () => store.refreshVoiceScript(project.id, { save: true, force: true })
  const lockVersion = () => {
    if (!script) return
    patch(T('voice.lockVersion'), (draft) => {
      draft.stages.voice.scriptVersion = script.version
      draft.stages.voice.scriptFingerprint = script.fingerprint
      draft.stages.voice.updatedAt = fmNowIso()
    })
    store.toast({ text: T('voice.versionLocked'), kind: 'success' })
  }
  const gotoTarget = (stageId) =>
    patch(T('stage.' + stageId), (draft) => {
      draft.stage = stageId
    })

  const scriptChanged = Boolean(script && voice.scriptFingerprint && script.fingerprint
    && voice.scriptFingerprint !== script.fingerprint)
  const totalDelta = Math.round((totalMarked - estimatedTotal) * 10) / 10

  return h(
    'div',
    { className: 'fm-stage fm-voice' },
    h(
      'div',
      { className: 'fm-voice-bar' },
      h(
        'div',
        { className: 'fm-voice-bar-stat' },
        h('strong', null, T('voice.totalChars', { n: rows.reduce((sum, row) => sum + row.chars, 0) })),
        h('span', { className: 'fm-hint' }, T('voice.estimateTotal', { time: fmFormatClock(estimatedTotal, 1) })),
        h('span', { className: 'fm-hint' }, T('voice.markedTotal', { time: fmFormatClock(totalMarked, 1) })),
        h('span', { className: 'fm-hint ' + (Math.abs(totalDelta) > 1 ? 'is-over' : '') }, T('voice.totalDelta', { value: fmVoiceDeltaText(totalMarked, estimatedTotal) })),
      ),
      h(
        'div',
        { className: 'fm-voice-bar-actions' },
        h('span', { className: 'fm-hint' }, T('voice.rate')),
        h(Input, {
          type: 'number',
          className: 'fm-input-narrow',
          value: project.stages.board.timing.rate || 245,
          onChange: (value) =>
            patch('typing', (draft) => {
              draft.stages.board.timing.rate = Math.max(120, Math.min(400, Number(value) || 245))
            }),
        }),
        h(Btn, { size: 'sm', icon: 'refresh', disabled: store.voice.loading, onClick: () => store.refreshVoiceScript(project.id, { force: true }) }, T('voice.refresh')),
        h(Btn, { size: 'sm', icon: 'download', onClick: downloadScript }, T('voice.downloadScript')),
        h(Btn, { size: 'sm', icon: 'archive', onClick: saveToFolder }, T('voice.saveToFolder')),
        h(Btn, { size: 'sm', icon: 'film', onClick: () => gotoTarget('board') }, T('voice.gotoBoard')),
      ),
    ),
    scriptChanged
      ? h('p', { className: 'fm-alert' }, T('voice.scriptChanged'))
      : null,
    h(
      'div',
      { className: 'fm-voice-meta' },
      h(Field, { label: T('voice.status') }, h(Select, {
        value: voice.status,
        options: FM_VOICE_STATUS.map((item) => ({ value: item.value, label: T(item.key) })),
        onChange: (value) => patch(T('voice.status'), (draft) => { draft.stages.voice.status = value }),
      })),
      h(Field, { label: T('voice.scriptVersion') }, h(Input, {
        value: voice.scriptVersion,
        placeholder: 'V1',
        onChange: (value) => patch('typing', (draft) => { draft.stages.voice.scriptVersion = value }),
      })),
      voice.scriptFingerprint ? h('span', { className: 'fm-hint' }, T('voice.fingerprint', { code: voice.scriptFingerprint })) : null,
      script ? h('span', { className: 'fm-hint' }, T('voice.currentScript', { version: script.version || '', code: script.fingerprint || '' })) : null,
    ),
    scriptState && scriptState.error ? h('p', { className: 'fm-alert' }, T('toast.error', { msg: scriptState.error })) : null,
    h(
      'div',
      { className: 'fm-voice-layout' },
      h(
        'div',
        { className: 'fm-voice-script' },
        h(
          'div',
          { className: 'fm-voice-panel-head' },
          h(SectionHead, {
            title: T('voice.scriptTitle'),
            hint: T('voice.scriptHint'),
            actions: h(
              'div',
              { className: 'fm-ai-actions' },
              h(Btn, { size: 'sm', icon: 'copy', onClick: copyAll }, T('voice.copyAll')),
              h(Btn, { size: 'sm', icon: 'check', onClick: lockVersion }, T('voice.lockVersion')),
            ),
          }),
        ),
        scriptState && scriptState.loading
          ? h('p', { className: 'fm-hint' }, T('voice.loading'))
          : rows.length === 0
            ? h(EmptyState, {
                title: T('voice.noScript'),
                body: T('voice.noScriptBody'),
                actions: h(Btn, { variant: 'primary', icon: 'script', onClick: () => gotoTarget('script') }, T('voice.gotoScript')),
              })
            : rows.map((row) =>
                h(
                  'div',
                  { className: 'fm-voice-script-row' + (row.missing ? ' is-missing' : ''), key: row.id },
                  h(
                    'div',
                    { className: 'fm-voice-script-head' },
                    h('strong', null, `${row.index + 1}. ${row.title}`),
                    row.missing ? h('span', { className: 'fm-tag fm-tag-warn' }, T('voice.missing')) : null,
                    h('span', { className: 'fm-hint' }, T('script.kind.' + row.kind)),
                    h('span', { className: 'fm-hint' }, T('voice.chars', { n: row.chars })),
                    h('span', { className: 'fm-hint' }, T('voice.estimate', { time: fmFormatClock(row.estimatedSeconds, 1) })),
                    h(IconBtn, { icon: 'copy', size: 14, title: T('action.copy'), onClick: () => copySection(row) }),
                  ),
                  h('div', { className: 'fm-voice-script-text' }, row.text || T('voice.sectionEmpty')),
                ),
              ),
      ),
      h(
        'div',
        { className: 'fm-voice-timing' },
        h(SectionHead, {
          title: T('voice.timingTitle'),
          hint: T('voice.timingHint'),
          actions: h(
            'div',
            { className: 'fm-voice-mode' },
            FM_VOICE_MODES.map((item) =>
              h(Btn, {
                key: item.value,
                size: 'sm',
                active: mode === item.value,
                onClick: () => setModeAndPersist(item.value),
              }, T(item.key)),
            ),
            h(Btn, {
              size: 'sm',
              icon: 'audio',
              onClick: () => {
                const target = document.getElementById('fm-voice-audio')
                if (target && typeof target.scrollIntoView === 'function') target.scrollIntoView({ behavior: 'smooth', block: 'center' })
              },
            }, T('voice.gotoAudio')),
          ),
        }),
        h(
          'div',
          {
            id: 'fm-voice-audio',
            className: 'fm-voice-drop' + (dragging ? ' is-dragging' : ''),
            onDragOver: (event) => {
              event.preventDefault()
              setDragging(true)
            },
            onDragLeave: () => setDragging(false),
            onDrop: (event) => {
              event.preventDefault()
              setDragging(false)
              const file = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0]
              if (file) pickAudio(file)
            },
          },
          mode === 'single'
            ? h(
                'div',
                { className: 'fm-voice-audio' },
                h('div', { className: 'fm-voice-audio-head' },
                  h(Icon, { name: 'audio', size: 16 }),
                  h('strong', null, audio.name || voice.audioName || T('voice.noAudio')),
                  h('span', { className: 'fm-hint' }, voice.audioName ? T('voice.audioSaved', { name: voice.audioName }) : ''),
                ),
                h('audio', {
                  ref: audioRef,
                  className: 'fm-voice-audio-player',
                  controls: true,
                  src: audio.url || undefined,
                  onLoadedMetadata: (event) => {
                    const duration = Number(event.currentTarget.duration) || 0
                    if (duration) setAudio((prev) => ({ ...prev, duration }))
                  },
                  onTimeUpdate: (event) => setAudio((prev) => ({ ...prev, current: Number(event.currentTarget.currentTime) || 0 })),
                }),
                h(
                  'div',
                  { className: 'fm-voice-audio-actions' },
                  h('label', { className: 'fm-btn fm-btn-sm' },
                    h(Icon, { name: 'audio', size: 14 }),
                    h('span', null, T('voice.pickAudio')),
                    h('input', {
                      type: 'file',
                      accept: 'audio/*,video/*',
                      onChange: (event) => {
                        const file = event.target.files && event.target.files[0]
                        if (file) pickAudio(file)
                        event.target.value = ''
                      },
                    }),
                  ),
                  h(Btn, { size: 'sm', icon: 'clock', onClick: autoDistribute }, T('voice.autoDistribute')),
                  h('span', { className: 'fm-hint' }, T('voice.audioTotal')),
                  h(Input, {
                    type: 'number',
                    className: 'fm-input-narrow',
                    value: Math.round((audio.duration || voice.audioDuration || 0) * 100) / 100 || '',
                    onChange: (value) => {
                      const duration = Math.max(0, Number(value) || 0)
                      setAudio((prev) => ({ ...prev, duration }))
                      patch('typing', (draft) => {
                        const target = draft.stages.voice
                        target.audioDuration = Math.round(duration * 100) / 100
                        target.totalSeconds = Math.max(fmNum(target.totalSeconds), target.audioDuration)
                        target.updatedAt = fmNowIso()
                      })
                    },
                  }),
                  h('span', { className: 'fm-hint' }, T('voice.audioNotSaved')),
                ),
              )
            : h(
                'div',
                { className: 'fm-voice-segments-hint' },
                h(Icon, { name: 'audio', size: 16 }),
                h('span', null, T('voice.segmentsHint')),
              ),
        ),
        rows.length
          ? h(
              'div',
              { className: 'fm-voice-rows' },
              rows.map((row, index) =>
                h(VoiceTimingRow, {
                  key: row.id,
                  row: {
                    ...row,
                    duration: mode === 'single' ? fmVoiceRowDurations(rows)[index] : row.duration,
                  },
                  index,
                  mode,
                  audioCurrent: audio.current,
                  audioDuration: audio.duration || voice.audioDuration || 0,
                  onChange: updateRow,
                  onMark: markStart,
                  onPlay: (startSeconds) => {
                    if (!audioRef.current) {
                      store.toast({ text: T('voice.pickAudioFirst'), kind: 'warn' })
                      return
                    }
                    audioRef.current.currentTime = Math.max(0, fmNum(startSeconds))
                    audioRef.current.play().catch(() => {})
                  },
                  onPickFile: pickSegmentFile,
                }),
              ),
            )
          : null,
        mode === 'single' && rows.length
          ? h('p', { className: 'fm-hint' }, T('voice.markHint'))
          : null,
        rowsSource.unassigned.length
          ? h(
              'div',
              { className: 'fm-voice-unassigned' },
              h(SectionHead, { title: T('voice.unassigned'), hint: T('voice.unassignedHint') }),
              rowsSource.unassigned.map((seg) =>
                h(
                  'div',
                  { className: 'fm-voice-unassigned-row', key: seg.id },
                  h('span', null, `${seg.file || T('voice.file')}（${fmFormatClock(seg.durationSeconds || seg.seconds, 1)}）`),
                  h(Select, {
                    value: seg.sectionId || '',
                    options: [{ value: '', label: T('voice.assignNone') }].concat(rows.map((row) => ({ value: row.id, label: row.title }))),
                    onChange: (sectionId) => {
                      if (!sectionId) return
                      patch(T('voice.assign'), (draft) => {
                        const target = draft.stages.voice.segments.find((row) => row.id === seg.id)
                        if (!target) return
                        target.sectionId = sectionId
                        target.title = (rows.find((row) => row.id === sectionId) || {}).title || ''
                        draft.stages.voice.updatedAt = fmNowIso()
                      })
                    },
                  }),
                ),
              ),
            )
          : null,
      ),
    ),
  )
}
