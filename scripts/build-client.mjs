#!/usr/bin/env node
/**
 * 把 client/*.js 按文件名顺序拼装成浏览器模块（__ModuleLoader__ 格式）。
 * 客户端源码共享同一个 factory 作用域，不要写 import/export。
 */
import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const pluginRoot = dirname(dirname(fileURLToPath(import.meta.url)))
const clientDir = join(pluginRoot, 'client')
const distDir = join(pluginRoot, 'dist')
const outFile = join(distDir, 'client.js')
// DSH 的 client module graph 以 npm 包名为行 id；产物里的 id 必须与 package.json name 完全一致。
const manifest = JSON.parse(await readFile(join(pluginRoot, 'package.json'), 'utf8'))
const PLUGIN_ID = manifest.name

const HEADER = `/**
 * ${PLUGIN_ID} · 财经自媒体工作台（浏览器半片，由 scripts/build-client.mjs 生成）
 * 不要直接编辑本文件；改 client/*.js 后重新构建。
 */
window.__ModuleLoader__.load({
  id: '${PLUGIN_ID}',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useMemo, useRef, useCallback, useSyncExternalStore } = React

`

const FOOTER = `
    return { inject: ['slots', 'locale'], apply }
  },
})
`

const files = (await readdir(clientDir)).filter((name) => name.endsWith('.js')).sort()
if (!files.length) {
  console.error('client/ 下没有找到源码文件')
  process.exit(1)
}

const chunks = []
for (const name of files) {
  const source = await readFile(join(clientDir, name), 'utf8')
  chunks.push(`/* ===== ${name} ===== */\n${source.trim()}`)
}

const output = HEADER + chunks.join('\n\n') + FOOTER

// 只解析不执行：捕获语法错误，不触碰浏览器全局。
try {
  // eslint-disable-next-line no-new-func
  new Function(output)
} catch (error) {
  console.error('客户端产物语法错误：', error.message)
  process.exit(1)
}

const forbidden = [/require\(\s*['"]@deepseek-ai\//, /from\s+['"]@deepseek-ai\//]
for (const pattern of forbidden) {
  if (pattern.test(output)) {
    console.error('客户端源码不允许 require/import Harness 客户端包：', pattern)
    process.exit(1)
  }
}

await mkdir(distDir, { recursive: true })
await writeFile(outFile, output, 'utf8')
const info = await stat(outFile)
console.log(
  `已生成 dist/client.js：${files.length} 个源文件，${(info.size / 1024).toFixed(1)} KB`,
)
console.log('源文件：' + files.join(', '))
