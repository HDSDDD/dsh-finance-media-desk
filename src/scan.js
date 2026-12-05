// 只读扫描用户的期目录（例如 D:\视频\20261114 标题）；期目录根由用户在界面里自己填。
// 这里只用 readdir/lstat：不读文件内容，不写、不改、不删用户目录，符号链接一律跳过。
import { lstat, readdir } from 'node:fs/promises'
import { basename, extname, join, resolve } from 'node:path'
import { isUnderRoot, parseFolderName } from './schema.js'

const MATERIAL_DIRS = ['图片素材', '视频素材', '音频素材', '文案素材']
const EPISODE_LIMIT = 400
const DOC_LIMIT = 200
const SUBDIR_LIMIT = 50
const DIR_FILE_LIMIT = 2000
const CONCURRENCY = 8

const fail = (status, message) => Object.assign(new Error(message), { status })

const isoTimestamp = value => (value instanceof Date ? value.toISOString() : null)

/** 简单并发限制，避免一次对几百个期目录发起上万次 readdir。 */
async function mapLimit(items, limit, mapper) {
  const results = new Array(items.length)
  let next = 0
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const index = next
      next += 1
      results[index] = await mapper(items[index], index)
    }
  })
  await Promise.all(workers)
  return results
}

async function mustBeDirectory(path) {
  let info
  try {
    info = await lstat(path)
  } catch (err) {
    throw fail(400, err.code === 'ENOENT' ? '文件夹不存在' : `无法访问文件夹：${err.message}`)
  }
  if (!info.isDirectory()) throw fail(400, '这个路径不是文件夹')
  return info
}

/** 统计一个素材子目录里的文件数量；目录不存在算 0。 */
async function countDirectoryFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  let count = 0
  for (const entry of entries) {
    if (!entry.isFile()) continue
    count += 1
    if (count >= DIR_FILE_LIMIT) break
  }
  return count
}

/** 扫描单个期目录，供 scanRoot 使用。单个子目录失败只记 errors，不整轮失败。 */
async function scanEpisode(dir, name, errors) {
  const parsed = parseFolderName(name)
  const counts = Object.fromEntries(MATERIAL_DIRS.map(sub => [sub, 0]))
  await Promise.all(MATERIAL_DIRS.map(async (sub) => {
    try {
      counts[sub] = await countDirectoryFiles(join(dir, sub))
    } catch (err) {
      counts[sub] = 0
      if (err.code !== 'ENOENT') errors.push(`${name}/${sub}：${err.message}`)
    }
  }))

  let docs = 0
  let hasXlsx = false
  let hasMd = false
  let mtime = null
  try {
    mtime = isoTimestamp((await lstat(dir)).mtime)
  } catch (err) {
    errors.push(`${name}：${err.message}`)
  }
  try {
    const entries = await readdir(dir, { withFileTypes: true })
    for (const entry of entries) {
      if (!entry.isFile()) continue
      docs += 1
      const ext = extname(entry.name).toLowerCase()
      if (ext === '.xlsx') hasXlsx = true
      else if (ext === '.md') hasMd = true
    }
  } catch (err) {
    errors.push(`${name}：${err.message}`)
  }

  return {
    name,
    path: dir,
    date: parsed.date,
    title: parsed.title,
    counts,
    hasXlsx,
    hasMd,
    docs,
    mtime,
  }
}

/**
 * 扫描一个素材根目录（用户自己填的期目录根，例如 D:\视频）下的全部期目录。
 * @param {string} root
 * @returns {Promise<{ root: string, episodes: object[], truncated: boolean, errors: string[] }>}
 */
export async function scanRoot(root) {
  const target = typeof root === 'string' ? root.trim() : ''
  if (!target) throw fail(400, '缺少素材根目录')
  const resolved = resolve(target)
  await mustBeDirectory(resolved)

  const errors = []
  let names = []
  try {
    const entries = await readdir(resolved, { withFileTypes: true })
    names = entries.filter(entry => entry.isDirectory() && !entry.isSymbolicLink()).map(entry => entry.name)
  } catch (err) {
    throw fail(400, `读取目录失败：${err.message}`)
  }
  // 目录名以 YYYYMMDD 开头，按名字倒序即最新在前
  names.sort((a, b) => (a < b ? 1 : a > b ? -1 : 0))
  const truncated = names.length > EPISODE_LIMIT
  const selected = names.slice(0, EPISODE_LIMIT)
  const episodes = await mapLimit(selected, CONCURRENCY, name => scanEpisode(join(resolved, name), name, errors))
  return { root: resolved, episodes, truncated, errors }
}

/** 扫描素材子目录：数量 + 最新变更时间（用目录自身 mtime，避免为上万文件逐个 stat）。 */
async function scanMaterialDir(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  let count = 0
  for (const entry of entries) {
    if (!entry.isFile()) continue
    count += 1
    if (count >= DIR_FILE_LIMIT) break
  }
  let latest = null
  try {
    latest = isoTimestamp((await lstat(dir)).mtime)
  } catch {
    latest = null
  }
  return { count, latest }
}

/**
 * 扫描一期目录的根级内容（只读）。
 * @param {string} path - 必须落在 roots 之一。
 * @param {string[]} roots - 允许的素材根目录。
 * @returns {Promise<object>}
 */
export async function scanFolder(path, roots) {
  const target = typeof path === 'string' ? path.trim() : ''
  if (!target) throw fail(400, '缺少期目录路径')
  const resolved = resolve(target)
  const allowed = Array.isArray(roots) ? roots.filter(root => typeof root === 'string' && root.trim()) : []
  // 还没配置根目录时不做白名单限制（首次手填的路径要能扫）；一旦加过根目录，就只认这些根目录。
  if (allowed.length && !allowed.some(root => isUnderRoot(resolved, root))) throw fail(400, '这个路径不在允许的素材根目录下')
  await mustBeDirectory(resolved)

  const errors = []
  const dirs = Object.fromEntries(MATERIAL_DIRS.map(name => [name, { count: 0, latest: null }]))
  const docs = []
  const subdirs = []
  let entries = []
  try {
    entries = await readdir(resolved, { withFileTypes: true })
  } catch (err) {
    throw fail(400, `读取目录失败：${err.message}`)
  }

  for (const entry of entries) {
    if (entry.isSymbolicLink()) continue
    const full = join(resolved, entry.name)
    if (entry.isDirectory()) {
      subdirs.push(entry.name)
      if (MATERIAL_DIRS.includes(entry.name)) {
        try {
          dirs[entry.name] = await scanMaterialDir(full)
        } catch (err) {
          errors.push(`${entry.name}：${err.message}`)
        }
      }
      continue
    }
    if (!entry.isFile()) continue
    try {
      const info = await lstat(full)
      docs.push({
        name: entry.name,
        rel: entry.name,
        size: info.size,
        mtime: isoTimestamp(info.mtime),
        ext: extname(entry.name).toLowerCase(),
      })
    } catch (err) {
      errors.push(`${entry.name}：${err.message}`)
    }
  }

  docs.sort((a, b) => (a.mtime === b.mtime ? (a.name < b.name ? 1 : -1) : a.mtime < b.mtime ? 1 : -1))
  subdirs.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
  const name = basename(resolved)
  const parsed = parseFolderName(name)
  return {
    path: resolved,
    name,
    date: parsed.date,
    title: parsed.title,
    dirs,
    docs: docs.slice(0, DOC_LIMIT),
    subdirs: subdirs.slice(0, SUBDIR_LIMIT),
    errors,
  }
}
