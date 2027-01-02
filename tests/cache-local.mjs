import assert from 'node:assert/strict'
import { fork } from 'node:child_process'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { randomBytes } from 'node:crypto'
import { setTimeout as sleep } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'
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
			if (req.url.startsWith('/api/prices?') && instance.failPrices) {
				instance.pricesFailed = true
				res.writeHead(503).end()
				return
			}
			if (req.url === '/api/constants/studio' && instance.failConstants) {
				instance.constantsFailed = true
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
			// Next standalone changes cwd. Image workers inherit --require after that change.
			execArgv: ['--require', fileURLToPath(new URL('./cache-clock.cjs', import.meta.url))],
			env: {
				...process.env, HOSTNAME: '127.0.0.1', PORT: String(r.port),
				INTERNAL_API_URL: r === replicas[2] ? r.publicUrl : api, PUBLIC_READ_API_URL: r.publicUrl,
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

export async function verifyCache({ email, password, data, price, request }) {
	const replicas = []
	let browser
	const path = '/ru?breed=' + data.breedId
 const panel='/ru/admin?breed='+data.breedId
	const direct = amount => request('prices/' + price.id, 'PUT', { ...data, price: amount })
	async function check(amount) {
		for (const r of replicas) {
			const response = await fetch(r.base + path, { signal: AbortSignal.timeout(15000) })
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
		await request('prices/' + hidden.id + '?expectedUpdatedAt=' + encodeURIComponent(hidden.updatedAt), 'DELETE')
		log('Fixture price hidden')
		await startReplicas(replicas)
		// All three local processes share one standalone image cache. Verify the
		// responsive variants before the browser test starts injecting API failures.
		for (const pet of ['cat', 'dog']) {
			for (const width of [48, 384, 640]) {
				const image = await fetch(replicas[0].base + '/_next/image?url=' +
					encodeURIComponent('/studio/' + pet + '.webp') + '&w=' + width + '&q=75', {
					headers: { Accept: 'image/avif' }, signal: AbortSignal.timeout(15000),
				})
				assert.equal(image.headers.get('content-type'), 'image/avif')
				assert((await image.arrayBuffer()).byteLength)
			}
		}
		replicas[2].failConstants = true
		const basic = await (await fetch(replicas[2].base + '/en')).text()
		assert(replicas[2].constantsFailed && basic.includes('data-studio-error') &&
			basic.includes('href="tel:') && basic.includes('href="https://dikidi.ru/') && !basic.includes('class="tariff"'))
		browser = await chromium.launch({ channel: 'chrome', headless: !process.argv.includes('--headed') })
		const visitor = await browser.newPage({ viewport: { width: 390, height: 844 } })
		await visitor.goto(replicas[2].base + '/en', { waitUntil: 'domcontentloaded' })
		await visitor.locator('[data-studio-error] a[href^="tel:"]').waitFor()
		await visitor.getByRole('link', { name: 'Book online' }).waitFor()
		replicas[2].failConstants = false
		await visitor.getByRole('link', { name: 'Retry' }).click()
		await visitor.locator('#price').waitFor()
		await visitor.locator('[data-cookie-settings]').waitFor({ state: 'attached' })
		log('Cold start without texts preserves contact and booking links')
		replicas[1].failPrices = true
		const gallery = await (await fetch(replicas[1].base + '/ru')).text()
		assert(replicas[1].pricesFailed && gallery.includes('data-catalog-error') && gallery.includes('id="subject"'),
			'A price failure must leave the gallery working')
		await visitor.close()
		const pricesPage = await browser.newPage({ viewport: { width: 1440, height: 900 } })
		await pricesPage.goto(replicas[1].base + '/ru', { waitUntil: 'domcontentloaded' })
		await pricesPage.locator('[data-decline]').click()
		await pricesPage.locator('[data-catalog-error]').waitFor()
		await pricesPage.locator('#subject').waitFor()
		assert.equal(await pricesPage.locator('#backRates').count(), 0)
		replicas[1].failPrices = false
		await pricesPage.getByRole('button', { name: 'Повторить' }).click({ noWaitAfter: true })
		await pricesPage.locator('.tariff').first().waitFor()
		await pricesPage.close()
		replicas[0].failConstants = true
		const unavailable = await (await fetch(replicas[0].base + path)).text()
		assert(replicas[0].constantsFailed && unavailable.includes('class="tariff"'), 'Read studio texts via the main API when the guest service fails')
		replicas[0].failConstants = false
		log('503 isolation: gallery survives prices, studio texts recovered from the main API')
		for (const r of replicas) {
			const denied = await fetch(r.base + '/api/cache/expire', { method: 'POST', signal: AbortSignal.timeout(10000) })
			assert.equal(denied.status, 403)
		}
		await check(10)
		const reads = replicas.map(r => r.reads)
		assert(reads.every(n => n > 0))
		await direct(2101)
		await check(10)
		assert.deepEqual(replicas.map(r => r.reads), reads)
		log('Three warm guest caches, zero repeat GETs, unsigned invalidation rejected')

		const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
		page.setDefaultTimeout(20000)
		const button = name => page.getByRole('button', { name, exact: true })
		const primary = replicas[0].base
		await page.context().addCookies([{ name: 'token', value: 'expired-local-fixture', url: primary + '/', httpOnly: true }])
		await page.goto(primary + panel, { waitUntil: 'domcontentloaded' })
		await page.locator('.panel-card button.primary:enabled').waitFor()
		for (let i = 0; i < 150 && (await page.context().cookies()).some(c => c.name === 'token'); i++) await sleep(100)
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
		for (const r of replicas) await (await fetch(r.base + path, { signal: AbortSignal.timeout(15000) })).text()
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
		assert.equal((await request('prices')).find(row => row.id === price.id).price, 2104)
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
