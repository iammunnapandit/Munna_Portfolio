import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { join, sep } from 'node:path'
import { test } from 'node:test'
import { preview } from 'vite'

test('production portfolio and wedding routes', async (t) => {
  const { httpServer } = await preview({ preview: { host: '127.0.0.1', port: 0 } })
  t.after(() => httpServer.close())
  const origin = 'http://127.0.0.1:' + httpServer.address().port
  const get = (path) => fetch(origin + path, { headers: { Accept: 'text/html' } })

  const home = await get('/')
  assert.equal(home.status, 200)
  assert.match(await home.text(), /<title>Munna Kumar<\/title>/)

  const invitation = await readFile('public/wedding/index.html', 'utf8')
  for (const path of ['/wedding', '/wedding/', '/wedding?to=Guest&lang=hi']) {
    const response = await get(path)
    assert.equal(response.status, 200, path)
    assert.equal(await response.text(), invitation, path)
  }
  for (const [, url] of invitation.matchAll(/(?:src|href)="([^"#]+)"/g)) {
    assert.ok(url.startsWith('/wedding/'), url)
  }
  for (const entry of await readdir('public', { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue
    const file = join(entry.parentPath, entry.name)
    const url = file.split(sep).slice(1).map(encodeURIComponent).join('/')
    const response = await fetch(origin + '/' + url)
    assert.equal(response.status, 200, url)
    const bytes = Buffer.from(await response.arrayBuffer())
    assert.ok(bytes.equals(await readFile(file)), url)
  }
  assert.equal((await get('/wedding/missing.webp')).status, 404)
})
