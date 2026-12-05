// 期目录落盘：把配音稿/分镜表写到创作者绑定的一期目录。
// 只写「文案素材」和「分镜」两个子目录；同名文件自动加后缀，绝不覆盖。
import { access, mkdir, writeFile } from 'node:fs/promises'
import { isAbsolute, join, relative } from 'node:path'
import { resolveProjectRoot, safeFileName } from './research-folder.js'

const SCRIPT_DIR = '文案素材'
const BOARD_DIR = '分镜'

function stamp(date = new Date()) {
  const pad = (value) => String(value).padStart(2, '0')
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}`
}

async function exists(path) {
  try {
    await access(path)
    return true
  } catch {
    return false
  }
}

async function uniquePath(dir, baseName, ext) {
  let candidate = join(dir, `${safeFileName(baseName, '文件')}${ext}`)
  let index = 2
  while (await exists(candidate)) {
    candidate = join(dir, `${safeFileName(baseName, '文件')}-${index}${ext}`)
    index += 1
  }
  return candidate
}

function rel(base, file) {
  const value = relative(base, file)
  return value && !value.startsWith('..') && !isAbsolute(value) ? value.split('\\').join('/') : ''
}

function layout(project) {
  const root = resolveProjectRoot(project.id, project.folder, project.__roots || [])
  return {
    base: root.base,
    bound: root.bound,
    note: root.note,
    scriptDir: join(root.base, SCRIPT_DIR),
    boardDir: join(root.base, BOARD_DIR),
  }
}

/** 写配音稿；返回保存路径与提示。目录不可写时抛错，由路由转成提示。 */
export async function writeVoiceScriptFile(project, markdown) {
  const target = layout(project)
  await mkdir(target.scriptDir, { recursive: true })
  const file = await uniquePath(target.scriptDir, `配音稿-${stamp()}`, '.md')
  await writeFile(file, String(markdown || ''), 'utf8')
  return {
    file,
    relative: rel(target.base, file),
    folder: target.base,
    bound: target.bound,
    note: target.note,
  }
}

/** 写分镜表 Markdown + CSV；返回两个文件路径。 */
export async function writeBoardFiles(project, markdown, csv) {
  const target = layout(project)
  await mkdir(target.boardDir, { recursive: true })
  const name = `分镜表-${stamp()}`
  const files = []
  if (typeof markdown === 'string' && markdown.trim()) {
    const file = await uniquePath(target.boardDir, name, '.md')
    await writeFile(file, markdown, 'utf8')
    files.push({ kind: 'markdown', file, relative: rel(target.base, file) })
  }
  if (typeof csv === 'string' && csv.trim()) {
    const file = await uniquePath(target.boardDir, `${name}-数据`, '.csv')
    await writeFile(file, csv, 'utf8')
    files.push({ kind: 'csv', file, relative: rel(target.base, file) })
  }
  return {
    files,
    folder: target.base,
    bound: target.bound,
    note: target.note,
  }
}
