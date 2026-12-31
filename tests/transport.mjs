import assert from 'node:assert/strict'
import { test } from 'node:test'
import { z } from 'zod'
import { send } from '../src/api/transport.ts'

// No real credentials or remote writes. Observe exactly what Next passes to fetch.
const url = 'http://localhost:8080/api/breeds'
const rows = z.array(z.object({ id: z.string() }))

test('an empty collection is valid, an empty or malformed response is not', async t => {
	const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json([]))
	const result = await send(url, { tag: 'breeds' }, rows)
	assert.deepEqual(result, { ok: true, status: 200, data: [] })
	assert.deepEqual(fetch.mock.calls[0].arguments[1].next, { revalidate: 1800, tags: ['breeds'] })
	for (const text of ['', 'null', 'not JSON', '{}', '[{"id":42}]']) {
		fetch.mock.mockImplementation(async () => new Response(text))
		const result = await send(url, {}, rows)
		assert.equal(result.kind, 'invalid-response')
	}
})

test('authenticated reads and untagged reads bypass the public cache', async t => {
	const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json([{ id: 'one', private: 'unused' }]))
	for (const options of [{}, { token: 'test', tag: 'breeds' }]) {
		const result = await send(url, options, rows)
		assert.deepEqual(result.data, [{ id: 'one' }])
		const init = fetch.mock.calls.at(-1).arguments[1]
		assert.equal(init.cache, 'no-store')
		assert.equal(init.next, undefined)
		assert.equal(init.headers.get('authorization'), options.token ? 'Bearer test' : null)
	}
})

test('HTTP errors preserve status without exposing the body or retrying a write', async t => {
	for (const status of [400, 401, 403, 404, 409, 422, 500, 503]) {
		const fetch = t.mock.method(globalThis, 'fetch', async () => new Response('private', { status }))
		const result = await send(url, { method: 'PUT', body: { price: 42, value: null }, token: 'test' })
		assert.deepEqual(result, { ok: false, status, kind: 'http' })
		assert.equal(fetch.mock.callCount(), 1)
		const init = fetch.mock.calls[0].arguments[1]
		assert.equal(init.body, '{"price":42,"value":null}')
		assert.equal(init.headers.get('content-type'), 'application/json')
		assert.equal(init.cache, 'no-store')
		assert.equal(init.redirect, 'error')
		fetch.mock.restore()
	}
})

test('file uploads keep the FormData boundary and accept a bodyless success', async t => {
	const fetch = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 204 }))
	const body = new FormData()
	body.set('file', new File(['ok'], 'test.jpg'))
	assert.deepEqual(await send(url, { method: 'POST', body }), { ok: true, status: 204, data: null })
	const init = fetch.mock.calls[0].arguments[1]
	assert.equal(init.body, body)
	assert.equal(init.headers.has('content-type'), false)
})

test('transport failures and timeouts are distinct', async t => {
	const fetch = t.mock.method(globalThis, 'fetch', async () => { throw new Error('offline') })
	assert.equal((await send(url, {}, rows)).kind, 'network')
	fetch.mock.mockImplementation(async (_, { signal }) => {
		await new Promise(resolve => setTimeout(resolve, 20))
		signal.throwIfAborted()
	})
	assert.equal((await send(url, { timeout: 1 }, rows)).kind, 'timeout')
})

test('only approved error fields cross the action boundary', async t => {
	const requestId = '12345678-1234-1234-1234-123456789012'
	t.mock.method(globalThis, 'fetch', async () => Response.json({ code:'STALE_RECORD', message:'private' },
		{ status:409, headers:{'x-request-id': requestId} }))
	assert.deepEqual(await send(url, {method:'PUT'}), {ok:false, kind:'http', status:409, code:'STALE_RECORD', requestId})
})
