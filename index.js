// dsh-finance-media-desk Host 半片。
// 只注册 /finance-media-desk 前缀路由；Store 首次读写时才创建目录，激活过程不做阻塞 IO。
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { handle, VERSION } from './src/api.js'
import { Store, dshHome } from './src/store.js'

export const name = 'finance-media-desk'
export const inject = ['webServer', 'connection']

const SRC_DIR = join(dirname(fileURLToPath(import.meta.url)), 'src')

/**
 * 代码指纹：把关键 Host 模块的内容拼起来取 SHA1 前 8 位。
 * 热重载后比对 host-version.json 里的 build 与当前文件指纹，就能确认「新代码真的加载了」，
 * 而不是只看版本号（同一版本可能改过多次）。
 */
async function buildStamp() {
  const hash = createHash('sha1')
  for (const file of ['api.js', 'ai.js', 'contracts.js', 'prompts.js', 'script.js', 'outline.js', 'voice.js', 'text.js', 'board.js', 'episode-folder.js', 'research.js', 'digest.js', 'schema.js']) {
    try {
      hash.update(await readFile(join(SRC_DIR, file)))
    } catch {
      hash.update(file)
    }
  }
  return hash.digest('hex').slice(0, 8)
}

/** 写一份「Host 已加载哪个版本」的标记，用于确认修改后是否真的重新加载。 */
async function markHostVersion() {
  try {
    const dir = join(dshHome(), 'finance-media-desk')
    await mkdir(dir, { recursive: true })
    const build = await buildStamp()
    await writeFile(
      join(dir, 'host-version.json'),
      JSON.stringify({ version: VERSION, build, at: new Date().toISOString(), pid: process.pid }, null, 2),
      'utf8',
    )
  } catch {
    // 标记只是诊断信息，写不了也不影响插件
  }
}

export function apply(ctx) {
  const store = new Store()
  void markHostVersion()
  ctx.effect(() => ctx.webServer.register({
    kind: 'prefix',
    path: '/finance-media-desk',
    handler: (req, res) => handle(ctx, store, req, res),
  }), 'finance-media-desk: routes')
}
