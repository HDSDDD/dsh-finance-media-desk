// 状态存储：$DSH_HOME/finance-media-desk/state.json，以及按项目分文件的版本快照。
// 桌面端和 Web 端可能同时跑两个 Host 进程，所以每次读写都按 mtime 判断是否需要重读，
// 写入用调用方带来的 baseRevision 做乐观并发控制，文件本身用 tmp + rename 原子落盘。
import { copyFile, mkdir, readFile, readdir, rename, stat, unlink, writeFile } from 'node:fs/promises'
import { randomBytes } from 'node:crypto'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { emptyState, normalizeState } from './schema.js'

const MAX_STATE_BYTES = 4_000_000
const MAX_VERSIONS = 20
const ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/
const VERSION_FILE = /^(\d{10,16})-([0-9a-f]{6})\.json$/

const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value)

const fail = (status, message) => Object.assign(new Error(message), { status })

function cloneJson(value) {
  try {
    return JSON.parse(JSON.stringify(value))
  } catch {
    return null
  }
}

/** 校验插件自己生成的 id，绝不允许路径穿越。 */
function assertId(value, field) {
  if (typeof value !== 'string' || !ID_PATTERN.test(value)) throw fail(400, `${field} 不合法`)
  return value
}

/** dshHome 与其余 DSH 插件保持一致：优先 $DSH_HOME，否则 ~/.dsh。 */
export function dshHome(env = process.env) {
  return env.DSH_HOME || join(homedir(), '.dsh')
}

/** 乐观并发冲突：带 409、当前快照，API 层原样回给客户端。 */
export class ConflictError extends Error {
  constructor(current) {
    super('数据已在别处更新，请先刷新')
    this.name = 'ConflictError'
    this.status = 409
    this.current = current
  }
}

export class Store {
  constructor(root = join(dshHome(), 'finance-media-desk')) {
    this.root = root
    this.file = join(root, 'state.json')
    this.bakFile = join(root, 'state.bak.json')
    this.versionsDir = join(root, 'versions')
    this.state = null
    this.revision = 0
    this.savedAt = null
    this.mtimeMs = 0
    this.corrupt = false
    this.queue = Promise.resolve()
  }

  /** 串行执行，避免同一 Host 进程内的并发写互相覆盖。 */
  run(task) {
    const next = this.queue.then(task, task)
    this.queue = next.catch(() => {})
    return next
  }

  async writeSeed() {
    this.state = emptyState()
    this.revision = 0
    this.savedAt = new Date().toISOString()
    await this.persist({ revision: 0, savedAt: this.savedAt, state: this.state })
  }

  /** 按 mtime 决定是否重读；文件不存在时自初始化；坏 JSON 改名留底后重建。 */
  async refresh() {
    await mkdir(this.root, { recursive: true })
    let info = null
    try {
      info = await stat(this.file)
    } catch (err) {
      if (err.code !== 'ENOENT') throw err
    }
    if (!info) return this.writeSeed()
    if (this.state && info.mtimeMs === this.mtimeMs) return

    let raw
    try {
      raw = await readFile(this.file, 'utf8')
    } catch (err) {
      if (err.code === 'ENOENT') return this.writeSeed()
      throw err
    }
    let payload
    try {
      payload = JSON.parse(raw)
    } catch {
      // 损坏的文件绝不静默丢弃：先改名留底，再写一份干净的种子状态
      await rename(this.file, join(this.root, `state.corrupt-${Date.now()}.json`))
      this.corrupt = true
      return this.writeSeed()
    }
    this.state = normalizeState(payload?.state)
    this.revision = Number.isInteger(payload?.revision) && payload.revision >= 0 ? payload.revision : 0
    this.savedAt = typeof payload?.savedAt === 'string' ? payload.savedAt : new Date(info.mtimeMs).toISOString()
    this.mtimeMs = info.mtimeMs
  }

  /** 用 <file>.<pid>.tmp + rename 原子写入。 */
  async persist(payload) {
    await mkdir(this.root, { recursive: true })
    const tmp = `${this.file}.${process.pid}.tmp`
    await writeFile(tmp, JSON.stringify(payload))
    await rename(tmp, this.file)
    this.mtimeMs = (await stat(this.file)).mtimeMs
  }

  /** 覆盖前把合法 JSON 的旧文件复制为 state.bak.json；备份失败不阻塞主写入。 */
  async backup() {
    let raw
    try {
      raw = await readFile(this.file, 'utf8')
    } catch (err) {
      if (err.code === 'ENOENT') return
      throw err
    }
    try {
      JSON.parse(raw)
    } catch {
      return
    }
    try {
      await copyFile(this.file, this.bakFile)
    } catch {
      // 备份只是兜底，失败时仍然继续保存
    }
  }

  /**
   * @returns {Promise<{ state: object, revision: number, savedAt: string | null }>}
   */
  read() {
    return this.run(async () => {
      await this.refresh()
      return { state: this.state, revision: this.revision, savedAt: this.savedAt }
    })
  }

  /**
   * 校验后保存整份状态。
   * @param {object} state - 必须是 version 1、projects 为数组的普通对象。
   * @param {number} baseRevision - 调用方读到的 revision，用于检测并发覆盖。
   * @returns {Promise<{ revision: number, savedAt: string }>}
   */
  write(state, baseRevision) {
    return this.run(async () => {
      await this.refresh()
      if (!isObject(state)) throw fail(400, '状态必须是普通对象')
      if (state.version !== 1) throw fail(400, '状态版本不受支持')
      if (!Array.isArray(state.projects)) throw fail(400, '状态里的 projects 必须是数组')
      let serialized
      try {
        serialized = JSON.stringify(state)
      } catch {
        throw fail(400, '状态无法序列化')
      }
      if (Buffer.byteLength(serialized, 'utf8') > MAX_STATE_BYTES) throw fail(413, '状态太大，无法保存')
      if (baseRevision !== this.revision) {
        throw new ConflictError({ state: cloneJson(this.state), revision: this.revision, savedAt: this.savedAt })
      }
      const revision = this.revision + 1
      const savedAt = new Date().toISOString()
      await this.backup()
      await this.persist({ revision, savedAt, state })
      this.state = cloneJson(state)
      this.revision = revision
      this.savedAt = savedAt
      return { revision, savedAt }
    })
  }

  versionDir(projectId) {
    return join(this.versionsDir, assertId(projectId, 'projectId'))
  }

  async listVersions(projectId) {
    this.versionDir(projectId)
    return this.listVersionFiles(projectId)
  }

  /** 读版本目录（内部实现，不占串行队列，供已持有队列的 saveVersion 调用）。 */
  async listVersionFiles(projectId) {
    const dir = join(this.versionsDir, projectId)
    let names
    try {
      names = await readdir(dir)
    } catch (err) {
      if (err.code === 'ENOENT') return []
      throw err
    }
    const rows = []
    for (const name of names) {
      const match = VERSION_FILE.exec(name)
      if (!match) continue
      const id = name.slice(0, -'.json'.length)
      let bytes = 0
      try {
        bytes = (await stat(join(dir, name))).size
      } catch {
        continue
      }
      let label = ''
      let at = new Date(Number(match[1])).toISOString()
      try {
        const payload = JSON.parse(await readFile(join(dir, name), 'utf8'))
        if (typeof payload?.label === 'string') label = payload.label
        if (typeof payload?.at === 'string') at = payload.at
      } catch {
        // 快照本身坏了也列出来，至少让用户看到文件还在
      }
      rows.push({ id, label, at, bytes })
    }
    rows.sort((a, b) => {
      if (a.at !== b.at) return a.at < b.at ? 1 : -1
      return a.id < b.id ? 1 : a.id > b.id ? -1 : 0
    })
    return rows.slice(0, MAX_VERSIONS)
  }

  /** 超过 20 个时删除最旧的快照文件。 */
  async pruneVersions(projectId) {
    const dir = join(this.versionsDir, projectId)
    let names
    try {
      names = await readdir(dir)
    } catch (err) {
      if (err.code === 'ENOENT') return
      throw err
    }
    const rows = names
      .map((name) => {
        const match = VERSION_FILE.exec(name)
        return match ? { name, at: Number(match[1]), id: name.slice(0, -'.json'.length) } : null
      })
      .filter(Boolean)
      .sort((a, b) => (a.at !== b.at ? a.at - b.at : (a.id < b.id ? -1 : 1)))
    while (rows.length > MAX_VERSIONS) {
      const oldest = rows.shift()
      await unlink(join(dir, oldest.name)).catch(() => {})
    }
  }

  /**
   * 写一份项目快照，返回写后的版本列表。
   * @param {string} projectId
   * @param {object} project
   * @param {string} [label]
   * @returns {Promise<Array<{ id: string, label: string, at: string, bytes: number }>>}
   */
  async saveVersion(projectId, project, label = '') {
    const dir = join(this.versionsDir, assertId(projectId, 'projectId'))
    if (!isObject(project)) throw fail(400, 'project 必须是普通对象')
    return this.run(async () => {
      await mkdir(dir, { recursive: true })
      const stamp = Date.now()
      const at = new Date(stamp).toISOString()
      let body
      try {
        body = JSON.stringify({ label: typeof label === 'string' ? label.slice(0, 200) : '', at, project })
      } catch {
        throw fail(400, 'project 无法序列化')
      }
      let saved = false
      for (let attempt = 0; attempt < 3 && !saved; attempt += 1) {
        const file = join(dir, `${stamp}-${randomBytes(3).toString('hex')}.json`)
        try {
          await writeFile(file, body, { flag: 'wx' })
          saved = true
        } catch (err) {
          if (err.code !== 'EEXIST') throw err
        }
      }
      if (!saved) throw fail(500, '版本快照写入失败')
      await this.pruneVersions(projectId)
      return this.listVersionFiles(projectId)
    })
  }

  /**
   * @returns {Promise<{ project: object | null, label: string, at: string }>}
   */
  async readVersion(projectId, versionId) {
    const dir = this.versionDir(projectId)
    assertId(versionId, 'versionId')
    let raw
    try {
      raw = await readFile(join(dir, `${versionId}.json`), 'utf8')
    } catch (err) {
      if (err.code === 'ENOENT') throw fail(404, '版本不存在')
      throw err
    }
    let payload
    try {
      payload = JSON.parse(raw)
    } catch {
      throw fail(500, '版本文件已损坏')
    }
    return {
      project: isObject(payload?.project) ? payload.project : null,
      label: typeof payload?.label === 'string' ? payload.label : '',
      at: typeof payload?.at === 'string' ? payload.at : '',
    }
  }
}
