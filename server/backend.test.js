import assert from 'node:assert/strict'
import { once } from 'node:events'
import test from 'node:test'
import { createApp } from './app.js'
import { geminiError } from './errors.js'

async function localApi(t) {
  const server = createApp().listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())
  const base = 'http://127.0.0.1:' + server.address().port + '/api'
  return (path = '/health', options) => fetch(base + path, options)
}

test('health, input validation, body limits and route boundaries', async t => {
  const request = await localApi(t)
  const response = await request()
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { status: 'ok', service: 'pguide' })
  assert.equal((await request('/health?extra=1')).status, 400)
  assert.equal((await request('/generate', { method: 'POST' })).status, 404)
  const post = body => request('/health', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body,
  })
  assert.equal((await post('{}')).status, 405)
  const bad = await post('{malformed')
  assert.equal(bad.status, 400)
  assert.deepEqual(await bad.json(), { error: 'Invalid request.' })
  assert.equal((await post(JSON.stringify({ text: 'x'.repeat(8192) }))).status, 413)
  assert.equal((await request('/health', { method: 'POST', body: 'x'.repeat(8193) })).status, 413)
})

test('61st request from the same address is throttled', async t => {
  const request = await localApi(t)
  for (let i = 0; i < 60; i++) {
    const response = await request()
    assert.equal(response.status, 200)
    await response.text()
  }
  const blocked = await request()
  assert.equal(blocked.status, 429)
  assert.ok(Number(blocked.headers.get('retry-after')) > 0)
})

test('provider failures map to fixed messages without raw details', () => {
  for (const [status, expected] of [
    [400, /authentication/], [401, /authentication/], [403, /authentication/],
    [429, /quota/], [404, /model unavailable/], [503, /model unavailable/],
    [504, /timed out/], [500, /failed/],
  ]) {
    const message = geminiError({ status, message: 'API_KEY_INVALID private-detail' })
    assert.match(message, expected)
    assert.doesNotMatch(message, /private-detail/)
  }
  assert.match(geminiError({ name: 'TimeoutError' }), /timed out/)
})
