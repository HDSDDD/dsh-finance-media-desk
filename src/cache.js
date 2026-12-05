// 选题素材缓存：把上一轮抓到的正文存在本机，供「按反馈再出一版」复用，不必重新贴链接。
// 缓存不进入 state.json（避免工作台状态膨胀），文件在 ~/.dsh/finance-media-desk/cache/。
import { mkdir, readFile, rename, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { dshHome } from './store.js'

const PROJECT_KEY = /^[A-Za-z0-9_-]{1,64}$/
const TTL_MS = 14 * 24 * 60 * 60 * 1000
const MAX_SOURCES = 8
const MAX_TEXT = 7000

export function isValidProjectKey(value) {
  return typeof value === 'string' && PROJECT_KEY.test(value)
}

function cacheDir() {
  return join(dshHome(), 'finance-media-desk', 'cache')
}

function cacheFile(projectId) {
  return join(cacheDir(), `materials-${projectId}.json`)
}

/** 读取某期最近的素材快照；过期或损坏返回 null。 */
export async function readMaterialCache(projectId) {
  if (!isValidProjectKey(projectId)) return null
  const file = cacheFile(projectId)
  try {
    const info = await stat(file)
    if (Date.now() - info.mtimeMs > TTL_MS) return null
    const data = JSON.parse(await readFile(file, 'utf8'))
    if (!data || !Array.isArray(data.sources)) return null
    const sources = data.sources.filter((row) => row && typeof row.url === 'string' && typeof row.text === 'string')
    if (!sources.length) return null
    return { at: typeof data.at === 'string' ? data.at : '', sources }
  } catch {
    return null
  }
}

/** 保存素材快照（原子写）；失败不阻塞主流程。 */
export async function writeMaterialCache(projectId, sources) {
  if (!isValidProjectKey(projectId)) return false
  const rows = (Array.isArray(sources) ? sources : [])
    .filter((row) => row && typeof row.url === 'string' && typeof row.text === 'string' && row.text.trim())
    .slice(0, MAX_SOURCES)
    .map((row) => ({
      url: row.url,
      title: String(row.title || row.url).slice(0, 200),
      text: String(row.text).slice(0, MAX_TEXT),
      truncated: Boolean(row.truncated),
      manual: Boolean(row.manual),
      via: row.via || (row.manual ? 'manual' : 'cache'),
    }))
  if (!rows.length) return false
  try {
    const dir = cacheDir()
    await mkdir(dir, { recursive: true })
    const file = cacheFile(projectId)
    const tmp = `${file}.${process.pid}.tmp`
    await writeFile(tmp, JSON.stringify({ at: new Date().toISOString(), sources: rows }))
    await rename(tmp, file)
    return true
  } catch {
    return false
  }
}

/** 合并新抓取素材与缓存素材：同一链接只保留一份，新抓取的优先。 */
export function mergeMaterialSources(fresh, cached) {
  const seen = new Set()
  const rows = []
  for (const source of [...(Array.isArray(fresh) ? fresh : []), ...(Array.isArray(cached) ? cached : [])]) {
    if (!source || typeof source.url !== 'string' || typeof source.text !== 'string' || !source.text.trim()) continue
    if (seen.has(source.url)) continue
    seen.add(source.url)
    rows.push(source)
    if (rows.length >= MAX_SOURCES) break
  }
  return rows
}

/** 摘要（返回给客户端落状态用，不含正文）。 */
export function summarizeMaterials(sources, options) {
  const reused = Boolean(options && options.reused)
  return (Array.isArray(sources) ? sources : []).map((source) => ({
    url: source.url,
    title: String(source.title || source.url || '').slice(0, 200),
    ok: true,
    chars: String(source.text || '').length,
    truncated: Boolean(source.truncated),
    via: source.via || (source.manual ? 'manual' : 'cache'),
    manual: Boolean(source.manual),
    fromCache: reused,
  }))
}
