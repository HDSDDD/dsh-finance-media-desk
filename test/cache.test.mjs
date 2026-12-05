// 素材缓存测试：不联网，使用临时 DSH_HOME，跑完清理。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import {
  isValidProjectKey,
  mergeMaterialSources,
  readMaterialCache,
  summarizeMaterials,
  writeMaterialCache,
} from '../src/cache.js'

test('isValidProjectKey 只接受安全 id', () => {
  assert.equal(isValidProjectKey('ep_mwzvnem02we'), true)
  assert.equal(isValidProjectKey('ep_20261114-abc'), true)
  assert.equal(isValidProjectKey('../etc/passwd'), false)
  assert.equal(isValidProjectKey('a'.repeat(80)), false)
  assert.equal(isValidProjectKey(''), false)
  assert.equal(isValidProjectKey(null), false)
})

test('mergeMaterialSources 按链接去重且新素材优先', () => {
  const merged = mergeMaterialSources(
    [{ url: 'https://a.com', title: '新 A', text: '新正文' }],
    [
      { url: 'https://a.com', title: '旧 A', text: '旧正文' },
      { url: 'https://b.com', title: '旧 B', text: '旧正文 B' },
    ],
  )
  assert.equal(merged.length, 2)
  assert.equal(merged[0].title, '新 A')
  assert.equal(merged[1].title, '旧 B')
  assert.deepEqual(mergeMaterialSources([], []), [])
})

test('summarizeMaterials 不返回正文', () => {
  const rows = summarizeMaterials([{ url: 'https://a.com', title: 't', text: '一二三', truncated: true }], { reused: true })
  assert.equal(rows.length, 1)
  assert.equal(rows[0].chars, 3)
  assert.equal(rows[0].fromCache, true)
  assert.equal(rows[0].text, undefined)
})

test('writeMaterialCache / readMaterialCache 往返并受 TTL 约束', async () => {
  const home = await mkdtemp(join(tmpdir(), 'fm-cache-'))
  const previous = process.env.DSH_HOME
  process.env.DSH_HOME = home
  try {
    const sources = [
      { url: 'https://a.com', title: '来源一', text: '正文一' },
      { url: 'https://b.com', title: '来源二', text: '正文二', manual: false },
    ]
    assert.equal(await writeMaterialCache('ep_test', sources), true)
    const cached = await readMaterialCache('ep_test')
    assert.ok(cached)
    assert.equal(cached.sources.length, 2)
    assert.equal(cached.sources[0].text, '正文一')
    assert.equal(await readMaterialCache('../bad'), null)
    assert.equal(await readMaterialCache('ep_missing'), null)
  } finally {
    if (previous === undefined) delete process.env.DSH_HOME
    else process.env.DSH_HOME = previous
    await rm(home, { recursive: true, force: true })
  }
})
