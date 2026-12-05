// Host 侧 HTTP 接口：/finance-media-desk/api/*。
// 每个请求都先走 DSH connection 的 Host/Origin + 浏览器凭证检查；拿不到该服务一律拒绝。
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { normalizeState } from './schema.js'
import { scanFolder, scanRoot } from './scan.js'
import { aiStatus, listModelCatalog, modelRouteInfo, pingModel, suggestTopics } from './ai.js'
import { readProject, researchDigest, researchDraft, researchFindings, researchOrganize, researchOutline } from './research.js'
import { outlineFetchRef, outlineGenerate } from './outline.js'
import { scriptAssist, scriptContext, scriptOutline } from './script.js'
import { composeVoiceScript, voiceScriptMarkdown } from './voice.js'
import { writeVoiceScriptFile } from './episode-folder.js'
import { boardExport, boardGenerate, planBoard } from './board.js'
import { dshHome } from './store.js'
import {
  addUrlMaterial,
  materialFilePath,
  moveMaterialToTrash,
  prepareMaterial,
  readMaterialDigest,
  readLatestDraftFromFile,
  readMaterialIndex,
  readMaterialText,
  repairMaterialFile,
  repairMaterialFiles,
  saveExcerptMaterial,
  saveFileMaterial,
  scanResearchFolder,
  writeMaterialIndex,
} from './research-folder.js'

export const VERSION = '0.7.1'

const PREFIX = '/finance-media-desk'
const MAX_BODY = 4_000_000
const MAX_UPLOAD_BODY = 24_000_000
const MAX_FILE_BYTES = 12_000_000

const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value)

const fail = (status, message) => Object.assign(new Error(message), { status })

function json(res, status, body) {
  if (res.headersSent) {
    res.end()
    return
  }
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  res.end(JSON.stringify(body))
}

/** 请求体上限（默认 4MB，资料上传单独放宽），超限 413。 */
async function readBody(req, limit) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > limit) throw fail(413, '请求内容太大')
    chunks.push(chunk)
  }
  return Buffer.concat(chunks)
}

async function readJson(req, limit = MAX_BODY) {
  const raw = await readBody(req, limit)
  if (!raw.length) return {}
  try {
    return JSON.parse(raw.toString('utf8'))
  } catch {
    throw fail(400, '请求不是有效的 JSON')
  }
}

function decodeSegment(value) {
  try {
    return decodeURIComponent(value)
  } catch {
    throw fail(400, '路径不合法')
  }
}

/**
 * 鉴权：Web 服务不会替插件路由检查 Host/Origin 和登录凭证，必须自己调 connection。
 * @returns {number | undefined} 拒绝时的状态码；允许继续时为 undefined。
 */
function authorize(ctx, req) {
  const connection = ctx.get('connection')
  if (typeof connection?.requestRejection !== 'function') return 403
  const rejection = connection.requestRejection({ headers: req.headers })
  return rejection || undefined
}

/** 状态里的 meta.roots：用户自己在「扫描导入」里添加的期目录根；未配置时为空。 */
function rootsOf(snapshot) {
  const rows = snapshot?.state?.meta?.roots
  return Array.isArray(rows) ? rows.filter(row => typeof row === 'string' && row.trim()) : []
}

async function healthRoute(store, res) {
  const snapshot = await store.read()
  json(res, 200, {
    ok: true,
    version: VERSION,
    revision: snapshot.revision,
    savedAt: snapshot.savedAt,
    corrupt: store.corrupt === true,
  })
}

async function stateReadRoute(store, res) {
  const snapshot = await store.read()
  json(res, 200, { state: snapshot.state, revision: snapshot.revision, savedAt: snapshot.savedAt })
}

async function stateWriteRoute(store, req, res) {
  const body = await readJson(req)
  if (!isObject(body)) throw fail(400, '请求体必须是 JSON 对象')
  if (!isObject(body.state)) throw fail(400, '缺少 state 对象')
  // 大端口径：客户端历史数据缺字段时先宽松补齐，再交给 store 严格校验
  const next = normalizeState(body.state)
  try {
    const saved = await store.write(next, body.revision)
    json(res, 200, { revision: saved.revision, savedAt: saved.savedAt })
  } catch (err) {
    if (err?.status === 409 && err.current) {
      json(res, 409, {
        state: err.current.state,
        revision: err.current.revision,
        savedAt: err.current.savedAt,
      })
      return
    }
    throw err
  }
}

async function rootsRoute(store, res) {
  json(res, 200, { roots: rootsOf(await store.read()) })
}

async function scanRootRoute(req, res) {
  const body = await readJson(req)
  if (!isObject(body)) throw fail(400, '请求体必须是 JSON 对象')
  const root = typeof body.root === 'string' ? body.root : ''
  json(res, 200, await scanRoot(root))
}

async function scanFolderRoute(store, req, res) {
  const body = await readJson(req)
  if (!isObject(body)) throw fail(400, '请求体必须是 JSON 对象')
  const target = typeof body.path === 'string' ? body.path : ''
  json(res, 200, await scanFolder(target, rootsOf(await store.read())))
}

async function versionsListRoute(store, res, projectId) {
  json(res, 200, { versions: await store.listVersions(projectId) })
}

async function versionsSaveRoute(store, req, res, projectId) {
  const body = await readJson(req)
  if (!isObject(body)) throw fail(400, '请求体必须是 JSON 对象')
  if (!isObject(body.project)) throw fail(400, '缺少 project 对象')
  const label = typeof body.label === 'string' ? body.label : ''
  json(res, 200, { versions: await store.saveVersion(projectId, body.project, label) })
}

async function versionSnapshot(store, res, projectId, versionId) {
  json(res, 200, await store.readVersion(projectId, versionId))
}

async function aiStatusRoute(ctx, res) {
  json(res, 200, { ok: true, ...(await aiStatus(ctx)) })
}

/** 可选模型目录（提供方 + 模型），供工作台内选择。 */
async function aiModelsRoute(ctx, res) {
  json(res, 200, { ok: true, ...(await listModelCatalog(ctx)) })
}

/** 模型连通性测试：只回 OK，用于区分「模型/提供方不可用」和「研究任务本身出错」。 */
async function aiPingRoute(ctx, req, res) {
  const body = await readJson(req)
  if (!isObject(body)) throw fail(400, '请求体必须是 JSON 对象')
  json(res, 200, await pingModel(ctx, body))
}

/** 选题建议：抓取链接、调模型、返回建议。失败时把抓取明细一起带回去，便于界面提示。 */
async function aiTopicRoute(ctx, req, res) {
  const body = await readJson(req)
  if (!isObject(body)) throw fail(400, '请求体必须是 JSON 对象')
  try {
    const result = await suggestTopics(ctx, body)
    json(res, 200, result)
  } catch (err) {
    json(res, err?.status || 502, {
      error: err?.message || '选题分析失败',
      sources: Array.isArray(err?.sources) ? err.sources : undefined,
      detail: typeof err?.detail === 'string' ? err.detail : undefined,
    })
  }
}

/* ---------------- 文案阶段（共写） ---------------- */

/** 读取一条模型路线的推理强度（共写助手的「思考强度」下拉）。 */
async function aiModelRoute(ctx, res, url) {
  const provider = String(url.searchParams.get('provider') || '').trim()
  const model = String(url.searchParams.get('model') || '').trim()
  try {
    const info = await modelRouteInfo(ctx, provider, model)
    json(res, 200, info)
  } catch (err) {
    json(res, err?.status || 502, { ok: false, error: err?.message || '读取模型信息失败' })
  }
}

/** 相关资料（不调模型）：按当前小节检索结论 / 资料 / 研究稿段落。 */
async function scriptContextRoute(ctx, store, req, res) {
  const body = await readJson(req)
  if (!isObject(body)) throw fail(400, '请求体必须是 JSON 对象')
  json(res, 200, await scriptContext(ctx, store, body))
}

/**
 * 共写助手流式接口：SSE 依次推送 meta → reasoning* → text* → usage → done。
 * 浏览器断开时通过 res close 中止模型调用，避免继续烧 token。
 */
async function scriptAssistRoute(ctx, store, req, res) {
  const body = await readJson(req, MAX_BODY)
  if (!isObject(body)) throw fail(400, '请求体必须是 JSON 对象')

  res.statusCode = 200
  res.setHeader('content-type', 'text/event-stream; charset=utf-8')
  res.setHeader('cache-control', 'no-cache, no-transform')
  res.setHeader('connection', 'keep-alive')
  res.setHeader('x-accel-buffering', 'no')
  if (typeof res.flushHeaders === 'function') res.flushHeaders()

  let closed = false
  const send = (event, data) => {
    if (closed || res.writableEnded) return
    try {
      res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
    } catch {
      closed = true
    }
  }
  const controller = new AbortController()
  const onClose = () => {
    if (res.writableFinished) return
    closed = true
    controller.abort(new Error('客户端已断开'))
  }
  res.on('close', onClose)
  const heartbeat = setInterval(() => {
    if (!closed && !res.writableEnded) {
      try {
        res.write(': ping\n\n')
      } catch {
        closed = true
      }
    }
  }, 15000)
  if (heartbeat.unref) heartbeat.unref()

  try {
    const result = await scriptAssist(ctx, store, body, {
      signal: controller.signal,
      onEvent: (event, data) => send(event, data),
    })
    send('done', {
      model: result.model,
      provider: result.provider,
      selectionFallback: result.selectionFallback,
      finishKind: result.finishKind,
      promptVersion: result.promptVersion,
      refs: result.refs,
      web: result.web,
      webSearches: result.webSearches,
      webSkipped: result.webSkipped,
      sectionId: result.sectionId,
      sectionIndex: result.sectionIndex,
      mode: result.mode,
      auto: result.auto,
      usage: result.usage,
      elapsedMs: result.elapsedMs,
      chars: result.text.length,
      reasoningChars: result.reasoning.length,
      at: result.at,
    })
  } catch (err) {
    if (!controller.signal.aborted) {
      void logAiError(req.url || '', err, [], err?.detail)
      send('error', { error: err?.message || 'AI 小助手调用失败', status: err?.status || 502 })
    }
  } finally {
    clearInterval(heartbeat)
    if (typeof res.off === 'function') res.off('close', onClose)
    else if (typeof res.removeListener === 'function') res.removeListener('close', onClose)
    if (!res.writableEnded) res.end()
  }
}

/* ---------------- 配音阶段 ---------------- */

/**
 * 配音稿（不调模型）：逐节干净文本 + 字数/预计时长 + 指纹；可选写进本期目录。
 * 请求里可以带最新 script（outline/drafts），避免 0.6 秒保存防抖导致拿到旧稿。
 */
async function voiceScriptRoute(store, req, res) {
  const body = await readJson(req)
  if (!isObject(body)) throw fail(400, '请求体必须是 JSON 对象')
  const { project, roots } = await readProject(store, body.projectId)
  const script = isObject(body.script)
    ? { ...(project.stages.script || {}), ...body.script }
    : project.stages.script
  const latest = {
    ...project,
    __roots: roots,
    stages: { ...project.stages, script },
  }
  const result = composeVoiceScript(latest, { rate: body.rate })
  const markdown = voiceScriptMarkdown(result, latest)
  let saved = null
  let saveError = ''
  if (body.save === true) {
    try {
      saved = await writeVoiceScriptFile(latest, markdown)
    } catch (err) {
      saveError = err && err.message ? err.message : String(err)
    }
  }
  json(res, 200, {
    ok: true,
    ...result,
    markdown,
    saved,
    saveError,
  })
}

/* ---------------- 分镜阶段 ---------------- */

/**
 * 按节生成分镜（SSE）：meta → start → section → progress → done；单节失败发 section-error。
 * 浏览器断开时中止模型调用；已生成的小节由客户端合并，Host 不写 state。
 */
async function boardGenerateRoute(ctx, store, req, res) {
  const body = await readJson(req, MAX_BODY)
  if (!isObject(body)) throw fail(400, '请求体必须是 JSON 对象')

  res.statusCode = 200
  res.setHeader('content-type', 'text/event-stream; charset=utf-8')
  res.setHeader('cache-control', 'no-cache, no-transform')
  res.setHeader('connection', 'keep-alive')
  res.setHeader('x-accel-buffering', 'no')
  if (typeof res.flushHeaders === 'function') res.flushHeaders()

  let closed = false
  const send = (event, data) => {
    if (closed || res.writableEnded) return
    try {
      res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
    } catch {
      closed = true
    }
  }
  const controller = new AbortController()
  const onClose = () => {
    if (res.writableFinished) return
    closed = true
    controller.abort(new Error('客户端已断开'))
  }
  res.on('close', onClose)
  const heartbeat = setInterval(() => {
    if (!closed && !res.writableEnded) {
      try {
        res.write(': ping\n\n')
      } catch {
        closed = true
      }
    }
  }, 15000)
  if (heartbeat.unref) heartbeat.unref()

  try {
    await boardGenerate(ctx, store, body, {
      signal: controller.signal,
      onEvent: (event, data) => send(event, data),
    })
  } catch (err) {
    if (!controller.signal.aborted) {
      void logAiError(req.url || '', err, [], err?.detail)
      send('error', { error: err?.message || '分镜生成失败', status: err?.status || 502 })
    }
  } finally {
    clearInterval(heartbeat)
    if (typeof res.off === 'function') res.off('close', onClose)
    else if (typeof res.removeListener === 'function') res.removeListener('close', onClose)
    if (!res.writableEnded) res.end()
  }
}

/** 分镜对齐/审计（不调模型）：align=true 时重排时间码，否则只审计。 */
async function boardPlanRoute(store, req, res) {
  const body = await readJson(req)
  if (!isObject(body)) throw fail(400, '请求体必须是 JSON 对象')
  const { project, roots } = await readProject(store, body.projectId)
  json(res, 200, planBoard({ ...project, __roots: roots }, body))
}

/** 分镜导出：返回 md/csv；save=true 写进本期目录「分镜」。 */
async function boardExportRoute(store, req, res) {
  const body = await readJson(req)
  if (!isObject(body)) throw fail(400, '请求体必须是 JSON 对象')
  const { project, roots } = await readProject(store, body.projectId)
  json(res, 200, await boardExport({ ...project, __roots: roots }, body))
}

/* ---------------- 研究阶段 ---------------- */

function fileProjectOf(project, roots, folder) {
  return {
    ...project,
    folder: typeof folder === 'string' && folder.trim() ? folder.trim() : project.folder,
    __roots: roots,
  }
}

function projectWithMaterials(project, materials) {
  return {
    ...project,
    stages: { ...project.stages, research: { ...project.stages.research, materials } },
  }
}

/** 新增资料：网页链接 / 摘抄段落 / 上传文件。文件先落盘再抽取正文。 */
async function researchMaterialRoute(ctx, store, req, res) {
  const body = await readJson(req, MAX_UPLOAD_BODY)
  if (!isObject(body)) throw fail(400, '请求体必须是 JSON 对象')
  const kind = body.kind
  if (!['url', 'excerpt', 'file'].includes(kind)) throw fail(400, '资料类型不支持')
  const { project, roots } = await readProject(store, body.projectId)
  const fileRow = fileProjectOf(project, roots, body.folder)
  const existing = Array.isArray(body.materials) ? body.materials : project.stages.research.materials
  const sectionIds = Array.isArray(body.sectionIds) ? body.sectionIds.filter((row) => typeof row === 'string').slice(0, 12) : []
  const note = typeof body.note === 'string' ? body.note : ''
  const created = []
  const skipped = []
  const failed = []

  if (kind === 'url') {
    const urls = Array.isArray(body.urls)
      ? body.urls
      : typeof body.url === 'string'
        ? body.url.split(/[\s\n]+/)
        : []
    const list = urls.map((row) => String(row || '').trim()).filter(Boolean).slice(0, 8)
    if (!list.length) throw fail(400, '至少给一个网页链接')
    for (const url of list) {
      try {
        const material = await addUrlMaterial(fileRow, ctx, url, { note, sectionIds, from: body.from || 'manual' })
        const prepared = prepareMaterial(projectWithMaterials(fileRow, existing.concat(created)), material)
        if (prepared.duplicate) {
          skipped.push({ url, code: prepared.material.code, reason: '这条资料已经在资料库里了' })
          continue
        }
        created.push(prepared.material)
      } catch (err) {
        failed.push({ url, error: err.message || String(err) })
      }
    }
  } else if (kind === 'excerpt') {
    const text = typeof body.text === 'string' ? body.text : ''
    if (!text.trim()) throw fail(400, '摘抄内容为空')
    const material = await saveExcerptMaterial(fileRow, {
      text,
      title: typeof body.title === 'string' ? body.title : '',
      note,
      sectionIds,
      from: body.from || 'manual',
    })
    const prepared = prepareMaterial(projectWithMaterials(fileRow, existing), material)
    if (prepared.duplicate) skipped.push({ code: prepared.material.code, reason: '这段摘抄已经在资料库里了' })
    else created.push(prepared.material)
  } else {
    const files = Array.isArray(body.files) ? body.files : [{ fileName: body.fileName, dataBase64: body.dataBase64 }]
    for (const row of files.slice(0, 10)) {
      if (!isObject(row)) continue
      const fileName = typeof row.fileName === 'string' ? row.fileName : ''
      if (!fileName) continue
      let data
      try {
        data = Buffer.from(String(row.dataBase64 || ''), 'base64')
      } catch {
        failed.push({ fileName, error: '文件内容不是有效的 base64' })
        continue
      }
      if (!data.length) {
        failed.push({ fileName, error: '文件内容为空' })
        continue
      }
      if (data.length > MAX_FILE_BYTES) {
        failed.push({ fileName, error: `文件超过 ${Math.round(MAX_FILE_BYTES / 1024 / 1024)}MB，请先拆分或改用摘抄` })
        continue
      }
      try {
        const material = await saveFileMaterial(fileRow, {
          fileName,
          data,
          title: typeof row.title === 'string' ? row.title : '',
          note,
          sectionIds,
          from: body.from || 'manual',
        })
        const prepared = prepareMaterial(projectWithMaterials(fileRow, existing.concat(created)), material)
        if (prepared.duplicate) {
          skipped.push({ fileName, code: prepared.material.code, reason: '同一个文件已经在资料库里了' })
          continue
        }
        created.push(prepared.material)
      } catch (err) {
        failed.push({ fileName, error: err.message || String(err) })
      }
    }
  }

  const merged = existing.concat(created)
  const index = merged.length ? await writeMaterialIndex(fileRow, merged).catch(() => null) : null
  const folder = await scanResearchFolder(fileRow).catch(() => null)
  json(res, 200, {
    materials: created,
    skipped,
    failed,
    index,
    folder,
    note: fileRow.folder ? '' : '本期还没绑定期目录，资料保存在工作台数据目录',
  })
}

/** 读一条资料的正文（本地文件优先，其次摘抄字段）；顺手修复没有扩展名的旧文件。 */
async function researchTextRoute(store, req, res) {
  const body = await readJson(req)
  if (!isObject(body)) throw fail(400, '请求体必须是 JSON 对象')
  const { project, roots } = await readProject(store, body.projectId)
  const fileRow = fileProjectOf(project, roots, body.folder)
  const material = isObject(body.material) ? body.material : null
  if (!material) throw fail(400, '缺少资料对象')
  const repair = await repairMaterialFile(fileRow, material).catch(() => null)
  const target = repair ? { ...material, ...repair.patch } : material
  const read = await readMaterialText(fileRow, target)
  const digest = await readMaterialDigest(fileRow, target).catch(() => null)
  const path = await materialFilePath(fileRow, target)
  json(res, 200, {
    ...read,
    path,
    digest,
    title: target.title || '',
    code: target.code || '',
    material: repair ? repair.patch : undefined,
  })
}

/** 删除资料 = 移到「研究资料/_删除」，不真正删除文件。 */
async function researchRemoveRoute(store, req, res) {
  const body = await readJson(req)
  if (!isObject(body)) throw fail(400, '请求体必须是 JSON 对象')
  const { project, roots } = await readProject(store, body.projectId)
  const fileRow = fileProjectOf(project, roots, body.folder)
  const material = isObject(body.material) ? body.material : null
  if (!material) throw fail(400, '缺少资料对象')
  let moved = { moved: false, note: '' }
  try {
    moved = await moveMaterialToTrash(fileRow, material)
  } catch (err) {
    moved = { moved: false, note: err.message || String(err) }
  }
  if (Array.isArray(body.materials)) await writeMaterialIndex(fileRow, body.materials).catch(() => null)
  json(res, 200, moved)
}

/** 本地研究目录概览；顺手修复没有扩展名的旧资料并刷新索引。 */
async function researchFolderRoute(store, res, projectId, folder) {
  const { project, roots } = await readProject(store, projectId)
  const fileRow = fileProjectOf(project, roots, folder)
  const materials = (project.stages.research && project.stages.research.materials) || []
  const repairs = await repairMaterialFiles(fileRow, materials).catch(() => [])
  if (repairs.length) {
    const patchById = new Map(repairs.map((row) => [row.id, row.patch]))
    const merged = materials.map((row) => (patchById.has(row.id) ? { ...row, ...patchById.get(row.id) } : row))
    await writeMaterialIndex(fileRow, merged).catch(() => null)
  }
  json(res, 200, { ok: true, ...(await scanResearchFolder(fileRow)), repairs })
}

/** 读取本地最近一版研究稿（只在工作台里还没有稿时用于恢复）。 */
async function researchDraftLatestRoute(store, res, projectId, folder) {
  const { project, roots } = await readProject(store, projectId)
  const fileRow = fileProjectOf(project, roots, folder)
  const latest = await readLatestDraftFromFile(fileRow)
  json(res, 200, { ok: true, draft: latest ? latest.draft : null, roundNo: latest ? latest.roundNo : 0 })
}

/** 读取本地索引（状态丢失时用于恢复资料清单）。 */
async function researchIndexRoute(store, res, projectId, folder) {
  const { project, roots } = await readProject(store, projectId)
  const fileRow = fileProjectOf(project, roots, folder)
  const read = await readMaterialIndex(fileRow)
  json(res, 200, { ok: true, ...read, folder: await scanResearchFolder(fileRow).catch(() => null) })
}

/** 把 AI 失败详情写到本地，方便排查（最近一次）。写不了也不影响响应。 */
async function logAiError(url, err, warnings, detail) {
  try {
    const dir = join(dshHome(), 'finance-media-desk')
    await mkdir(dir, { recursive: true })
    await writeFile(
      join(dir, 'last-ai-error.json'),
      `${JSON.stringify(
        {
          at: new Date().toISOString(),
          url,
          error: err?.message || String(err),
          detail: typeof detail === 'string' ? detail.slice(0, 4000) : undefined,
          failures: Array.isArray(err?.failures) ? err.failures : undefined,
          warnings,
        },
        null,
        2,
      )}\n`,
      'utf8',
    )
  } catch {
    /* 诊断文件不是必需 */
  }
}

/** 研究 AI 路由的统一包装：错误里带 detail / 已写入的素材 / 重试 warnings，方便界面提示。 */
async function researchAiRoute(run, ctx, store, req, res, fallbackMessage) {
  const body = await readJson(req)
  if (!isObject(body)) throw fail(400, '请求体必须是 JSON 对象')
  try {
    const result = await run(ctx, store, body)
    json(res, 200, result)
  } catch (err) {
    const warnings = Array.isArray(err?.warnings) ? err.warnings : []
    const detail = typeof err?.detail === 'string' ? err.detail : undefined
    void logAiError(req.url || '', err, warnings, detail)
    json(res, err?.status || 502, {
      error: err?.message || fallbackMessage,
      detail,
      materials: Array.isArray(err?.materials) ? err.materials : undefined,
      warnings,
    })
  }
}

/** 大纲阶段抓取一条参考链接的正文（不落盘，由客户端确认后存成参考资料）。 */
async function outlineRefRoute(ctx, req, res) {
  const body = await readJson(req)
  if (!isObject(body)) throw fail(400, '请求体必须是 JSON 对象')
  json(res, 200, await outlineFetchRef(ctx, body))
}

/** 按 method + 去掉前缀后的路径分发；未匹配统一 404。 */
async function route(ctx, store, req, res) {
  const url = new URL(req.url || '/', 'http://local')
  const pathname = url.pathname
  let path = null
  if (pathname === PREFIX || pathname === `${PREFIX}/`) path = ''
  else if (pathname.startsWith(`${PREFIX}/`)) path = pathname.slice(PREFIX.length + 1)
  if (path === null) {
    json(res, 404, { error: '接口不存在' })
    return
  }
  const segments = path.replace(/\/+$/, '').split('/').filter(Boolean).map(decodeSegment)
  const method = String(req.method || 'GET').toUpperCase()
  const [api, area, ...rest] = segments
  const notFound = () => json(res, 404, { error: '接口不存在' })

  if (api !== 'api') return notFound()
  if (method === 'GET') {
    if (area === 'health' && rest.length === 0) return healthRoute(store, res)
    if (area === 'state' && rest.length === 0) return stateReadRoute(store, res)
    if (area === 'roots' && rest.length === 0) return rootsRoute(store, res)
    if (area === 'ai' && rest.length === 1 && rest[0] === 'status') return aiStatusRoute(ctx, res)
    if (area === 'ai' && rest.length === 1 && rest[0] === 'models') return aiModelsRoute(ctx, res)
    if (area === 'ai' && rest.length === 1 && rest[0] === 'model') return aiModelRoute(ctx, res, url)
    if (area === 'versions' && rest.length === 1) return versionsListRoute(store, res, rest[0])
    if (area === 'versions' && rest.length === 2) return versionSnapshot(store, res, rest[0], rest[1])
    if (area === 'research' && rest.length === 1 && rest[0] === 'folder') {
      return researchFolderRoute(store, res, url.searchParams.get('projectId') || '', url.searchParams.get('folder') || '')
    }
    if (area === 'research' && rest.length === 2 && rest[0] === 'draft' && rest[1] === 'latest') {
      return researchDraftLatestRoute(store, res, url.searchParams.get('projectId') || '', url.searchParams.get('folder') || '')
    }
    if (area === 'research' && rest.length === 1 && rest[0] === 'index') {
      return researchIndexRoute(store, res, url.searchParams.get('projectId') || '', url.searchParams.get('folder') || '')
    }
    return notFound()
  }
  if (method === 'POST') {
    if (area === 'state' && rest.length === 0) return stateWriteRoute(store, req, res)
    if (area === 'scan' && rest.length === 1 && rest[0] === 'root') return scanRootRoute(req, res)
    if (area === 'scan' && rest.length === 1 && rest[0] === 'folder') return scanFolderRoute(store, req, res)
    if (area === 'ai' && rest.length === 1 && rest[0] === 'topic') return aiTopicRoute(ctx, req, res)
    if (area === 'ai' && rest.length === 1 && rest[0] === 'ping') return aiPingRoute(ctx, req, res)
    if (area === 'versions' && rest.length === 1) return versionsSaveRoute(store, req, res, rest[0])
    if (area === 'versions' && rest.length === 3 && rest[2] === 'restore') {
      return versionSnapshot(store, res, rest[0], rest[1])
    }
    if (area === 'research' && rest.length === 1) {
      if (rest[0] === 'material') return researchMaterialRoute(ctx, store, req, res)
      if (rest[0] === 'text') return researchTextRoute(store, req, res)
      if (rest[0] === 'remove') return researchRemoveRoute(store, req, res)
      if (rest[0] === 'outline') return researchAiRoute(researchOutline, ctx, store, req, res, '研究大纲生成失败')
      if (rest[0] === 'organize') return researchAiRoute(researchOrganize, ctx, store, req, res, '资料整理失败')
      if (rest[0] === 'digest') return researchAiRoute(researchDigest, ctx, store, req, res, '资料摘要生成失败')
      if (rest[0] === 'findings') return researchAiRoute(researchFindings, ctx, store, req, res, '资料提炼失败')
      if (rest[0] === 'draft') return researchAiRoute(researchDraft, ctx, store, req, res, '研究稿生成失败')
    }
    if (area === 'script' && rest.length === 1) {
      if (rest[0] === 'outline') return researchAiRoute(scriptOutline, ctx, store, req, res, '口播大纲生成失败')
      if (rest[0] === 'context') return scriptContextRoute(ctx, store, req, res)
      if (rest[0] === 'assist') return scriptAssistRoute(ctx, store, req, res)
    }
    if (area === 'outline' && rest.length === 1) {
      if (rest[0] === 'generate') return researchAiRoute(outlineGenerate, ctx, store, req, res, '大纲生成失败')
      if (rest[0] === 'ref') return outlineRefRoute(ctx, req, res)
    }
    if (area === 'voice' && rest.length === 1 && rest[0] === 'script') {
      return voiceScriptRoute(store, req, res)
    }
    if (area === 'board' && rest.length === 1) {
      if (rest[0] === 'generate') return boardGenerateRoute(ctx, store, req, res)
      if (rest[0] === 'plan') return boardPlanRoute(store, req, res)
      if (rest[0] === 'export') return boardExportRoute(store, req, res)
    }
    return notFound()
  }
  return json(res, 405, { error: '不支持的方法' })
}

/**
 * 前缀路由总入口：先鉴权，再分发；所有异常都转成 JSON 错误。
 * @param {object} ctx - Cordis 上下文。
 * @param {import('./store.js').Store} store
 * @param {import('node:http').IncomingMessage} req
 * @param {import('node:http').ServerResponse} res
 */
export async function handle(ctx, store, req, res) {
  try {
    const rejection = authorize(ctx, req)
    if (rejection) {
      json(res, rejection, { error: 'unauthorized' })
      return
    }
    await route(ctx, store, req, res)
  } catch (err) {
    if (res.headersSent) {
      res.end()
      return
    }
    json(res, err?.status || 500, { error: err?.message || '服务器错误' })
  }
}
