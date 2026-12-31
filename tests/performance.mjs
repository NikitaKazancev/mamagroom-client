import assert from 'node:assert/strict'
import http from 'node:http'
import { spawn } from 'node:child_process'
import { setTimeout as sleep } from 'node:timers/promises'
import { chromium } from '@playwright/test'

const log = message => process.stdout.write(message + '\n')
const api = 'http://127.0.0.1:8080'
const latency = 40
const listen = server => new Promise((resolve, reject) => {
	server.once('error', reject).listen(0, '127.0.0.1', () => resolve(server.address().port))
})
const paths = ['/ru', '/ru/dogs', '/ru/dogs/demo-ru-mediumDog', '/ru/masters', '/ru/vacancies']
const requests = []
const proxy = http.createServer(async (req, res) => {
	if (req.method !== 'GET' || !req.url.startsWith('/api/') || req.headers.authorization) {
		res.writeHead(403).end()
		return
	}
	requests.push(req.url)
	try {
		await sleep(latency)
		const upstream = await fetch(api + req.url, { redirect: 'error' })
		res.writeHead(upstream.status, { 'content-type': 'application/json' }).end(await upstream.text())
	} catch { res.writeHead(502).end() }
})

const upstreamPort = await listen(proxy)
const socket = http.createServer()
const port = await listen(socket)
await new Promise(resolve => socket.close(resolve))
const base = 'http://127.0.0.1:' + port
const upstream = 'http://127.0.0.1:' + upstreamPort + '/api'
const next = spawn(process.execPath, ['.next/standalone/server.js'], {
	env: { ...process.env, HOSTNAME: '127.0.0.1', PORT: String(port), INTERNAL_API_URL: upstream, PUBLIC_READ_API_URL: upstream },
	stdio: 'ignore', windowsHide: true,
})

async function measure(path) {
	requests.length = 0
	const start = performance.now()
	const response = await fetch(base + path)
	assert.equal(response.status, 200, path)
	const html = await response.text()
	assert.match(html, /<h1/)
	return { ms: Math.round(performance.now() - start), reads: [...requests] }
}

let browser
try {
	for (let i = 0; i < 80; i++) {
		try { if ((await fetch(base + '/robots.txt')).ok) break } catch { /* Starting */ }
		await sleep(250)
	}
	await measure('/en')
	log('Loopback API, ' + latency + 'ms added per GET. Cold = first visit in sequence. Warm = median of 5.')
	for (const path of paths) {
		const first = await measure(path)
		const warm = []
		for (let i = 0; i < 5; i++) {
			const repeat = await measure(path)
			assert.deepEqual(repeat.reads, [], path + ' repeated API calls')
			warm.push(repeat.ms)
		}
		log(path + ': ' + first.ms + ' / ' + warm.sort((a, b) => a - b)[2] + ' ms. Cold GETs: ' + first.reads.length + ' ' + first.reads.join(' '))
	}
	browser = await chromium.launch({ channel: 'chrome', headless: false })
	const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
	await page.route('https://mc.yandex.ru/**', route => route.abort())
	await page.goto(base + '/ru', { waitUntil: 'domcontentloaded' })
	await page.locator('aside[role=alert] [data-decline]').click()
	await page.waitForTimeout(1000)
	const stats = await page.evaluate(() => {
		const entries = performance.getEntriesByType('resource').filter(r => r.name.startsWith(location.origin))
		const js = entries.filter(r => r.name.split('?')[0].endsWith('.js'))
		return { js: js.length, jsKiB: Math.round(js.reduce((n, r) => n + r.decodedBodySize, 0) / 1024),
			videos: entries.filter(r => r.name.includes('.mp4')).length }
	})
	log('Home Chrome: ' + JSON.stringify(stats))
	requests.length = 0
	const start = performance.now()
	await page.locator('header nav a[href="/ru/dogs"]:visible').first().click()
	await page.locator('main a[href^="/ru/dogs/"]').first().waitFor()
	log('Chrome catalog navigation ' + Math.round(performance.now() - start) + ' ms, GETs: ' + requests.length)
} finally {
	await browser?.close()
	next.kill()
	proxy.closeAllConnections()
	proxy.close()
}
