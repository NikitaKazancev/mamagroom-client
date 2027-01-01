import assert from 'node:assert/strict'
import { fork } from 'node:child_process'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { randomBytes } from 'node:crypto'
import { setTimeout as sleep } from 'node:timers/promises'
import { chromium } from '@playwright/test'

const log = message => process.stdout.write(message + '\n')
const api = 'http://127.0.0.1:8080/api'
async function listen(server) {
	server.listen(0, '127.0.0.1')
	await once(server, 'listening')
	return server.address().port
}

async function startReplicas(replicas) {
	for (let i = 0; i < 3; i++) {
		const free = createServer()
		const port = await listen(free)
		await new Promise(resolve => free.close(resolve))
		// Different upstream URLs isolate the three fetch caches even on the same local disk.
		const proxy = createServer(async (req, res) => {
			if (req.headers.authorization || req.headers.cookie || req.method !== 'GET' || !req.url.startsWith('/api/')) {
				instance.leaked = true
				res.writeHead(403).end()
				return
			}
			instance.reads++
			if (req.url.startsWith('/api/constants?') && instance.failConstants) {
				res.writeHead(503).end()
				return
			}
			if (req.url.startsWith('/api/breeds?') && req.url.includes('language=en') && !instance.invalidOnce && i === 0) {
				instance.invalidOnce = true
				res.writeHead(200, { 'content-type': 'application/json' }).end('{}')
				return
			}
			try {
				const response = await fetch('http://127.0.0.1:8080' + req.url, { redirect: 'error' })
				res.writeHead(response.status, { 'content-type': 'application/json' }).end(await response.text())
			} catch { res.writeHead(502).end() }
		})
		const instance = { proxy, port, base: 'http://localhost:' + port, reads: 0, leaked: false }
		replicas.push(instance)
		instance.publicUrl = 'http://127.0.0.1:' + await listen(proxy) + '/api'
	}
	const peers = replicas.map(r => '127.0.0.1:' + r.port).join(',')
	const secret = randomBytes(32).toString('hex')
	for (const r of replicas) {
		r.child = fork(process.env.TEST_STANDALONE || '.next/standalone/server.js', [], {
			execArgv: ['--require', './tests/cache-clock.cjs'],
			env: {
				...process.env, HOSTNAME: '127.0.0.1', PORT: String(r.port),
				INTERNAL_API_URL: api, PUBLIC_READ_API_URL: r.publicUrl,
				CACHE_PEERS: peers, CACHE_REPLICAS: '3', CACHE_SIGNING_KEY: secret,
			},
			stdio: ['ignore', 'ignore', 'ignore', 'ipc'], windowsHide: true,
		})
	}
	await Promise.all(replicas.map(async r => {
		for (let i = 0; i < 80; i++) {
			try { if ((await fetch(r.base + '/robots.txt')).ok) return } catch { /* Starting */ }
			await sleep(250)
		}
		throw new Error('Replica did not start')
	}))
}

async function advance(replicas, seconds) {
	await Promise.all(replicas.map(async r => {
		const ready = once(r.child, 'message')
		r.child.send({ seconds })
		await ready
	}))
}

export async function verifyCache({ email, password, data, price, request, headers }) {
	const replicas = []
	let browser
	const path = '/ru?breed=' + data.breedId
 const panel='/ru/admin?breed='+data.breedId
	const direct = amount => request('prices/' + price.id, 'PUT', { ...data, price: amount })
	async function check(amount) {
		for (const r of replicas) {
			const response = await fetch(r.base + path)
			assert.equal(response.status, 200)
			const html = await response.text()
			assert(html.replaceAll('\\','').includes('"price":' + amount + ','), 'Guest price expected ' + amount + ' on ' + r.port)
			assert(!html.includes('98765432'))
			assert(!html.includes('Добавление цены'))
			assert(!r.leaked, 'Unexpected credentials in the public API')
		}
	}
	try {
		const hidden = await request('prices', 'POST', { ...data, time: 55, price: 98765432 }, 201)
		assert((await fetch(api + '/prices/' + hidden.id, { method: 'DELETE', headers })).ok)
		await startReplicas(replicas)
		replicas[0].failConstants = true
		const unavailable = await (await fetch(replicas[0].base + path)).text()
		assert(unavailable.includes('Груминг') && unavailable.includes('class="tariff"'))
		replicas[0].failConstants = false
		log('A 503 from constants preserves prices and fallback content')
		for (const r of replicas) {
			const denied = await fetch(r.base + '/api/cache/expire', { method: 'POST' })
			assert.equal(denied.status, 403)
		}
		await check(10)
		const reads = replicas.map(r => r.reads)
		assert(reads.every(n => n > 0))
		await direct(2101)
		await check(10)
		assert.deepEqual(replicas.map(r => r.reads), reads)
		log('Three warm guest caches, zero repeat GETs, unsigned invalidation rejected')

		browser = await chromium.launch({ channel: 'chrome', headless: !process.argv.includes('--headed') })
		const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
		page.setDefaultTimeout(15000)
		await page.route('https://mc.yandex.ru/**', route => route.abort())
		const button = name => page.getByRole('button', { name, exact: true })
		const primary = replicas[0].base
		await page.context().addCookies([{ name: 'token', value: 'expired-local-fixture', url: primary, httpOnly: true }])
		await page.goto(primary + panel, { waitUntil: 'domcontentloaded' })
		await page.locator('.panel-card button.primary').waitFor()
		for (let i = 0; i < 50 && (await page.context().cookies()).some(c => c.name === 'token'); i++) await sleep(100)
		assert(!(await page.context().cookies()).some(c => c.name === 'token'))
		log('A rejected session cookie was removed before the next login')
		await page.locator('.panel-card button.primary').click()
		await page.locator('input[name=email]').fill(email)
		await page.locator('input[name=password]').fill(password)
		await page.getByRole('dialog').getByRole('button',{name:'Войти',exact:true}).click()
 await button('Выйти').waitFor()
 await page.goto(primary+panel)
		await page.locator('.data-row').filter({hasText:/98\s*765\s*432/}).waitFor()
 await page.locator('.data-row').filter({hasText:/2\s*101/}).waitFor()
 await check(10)
		assert.equal(await button('Обновить кэш').count(), 0)
		log('Editor bypasses cache, hidden row stays private')

		await page.locator('.data-row').filter({hasText:/2\s*101/}).getByRole('button',{name:/^Изменение цены/}).click()
		await page.locator('input[name=price]').fill('2102')
		await button('Сохранить').click()
		await page.getByRole('dialog').waitFor({ state: 'detached' })
		await check(2102)
		log('One editor save refreshed 3/3')
		await direct(2103)
		await advance(replicas, 1700)
		await check(2102)
		await advance(replicas, 1810)
		// Next may return stale data once and refresh the entry in the background.
		for (const r of replicas) await (await fetch(r.base + path)).text()
		for (let i = 0; ; i++) {
			try { await check(2103); break } catch (error) {
				if (i >= 12) throw error
				await sleep(250)
			}
		}
		log('Simulated cache age 1700s and 1810s: all 3 replicas refreshed after TTL')

		for (const replica of [replicas[0], replicas[0], replicas[1]]) {
			const html = await (await fetch(replica.base + '/en?pet=cats')).text()
			assert(html.includes('data-breed=') && !html.includes('data-catalog-error'), 'catalog must recover from invalid upstream')
		}
		assert(replicas[0].invalidOnce, 'invalid 200 fixture did not run')
		log('Malformed guest 200 recovered on the same URL and adjacent replica')

		// Only the notification may be retried if another pod is offline.
		await page.reload()
		const last = replicas[2].child
		const exit = once(last, 'exit')
		last.kill()
		await exit
		await page.locator('.data-row').filter({hasText:/2\s*103/}).getByRole('button',{name:/^Изменение цены/}).click()
		await page.locator('input[name=price]').fill('2104')
		await button('Сохранить').click()
		await page.getByText('Сохранено. Часть сайта обновится позже.', { exact: false }).first().waitFor()
		assert.equal((await request('prices/' + price.id)).price, 2104)
		log('Offline peer reported to editor, price saved')
	} finally {
		await browser?.close()
		for (const r of replicas) {
			r.child?.kill()
			r.proxy.closeAllConnections()
			r.proxy.close()
		}
	}
}
