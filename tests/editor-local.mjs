// Integration fixture for the local client + server workspace only.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync, unlinkSync } from 'node:fs'
import { createRequire } from 'node:module'
import { parseEnv } from 'node:util'

const server = new URL('../../mamagroom-server/', import.meta.url)
const requireServer = createRequire(new URL('package.json', server))
const env = parseEnv(readFileSync(new URL('.env', server), 'utf8'))
const url = new URL(env.DATABASE_MAIN_URL)
assert(['localhost', '127.0.0.1'].includes(url.hostname) && url.pathname === '/mamagroom')
assert(env.NODE_ENV !== 'production' && !url.searchParams.has('host'))
const { PrismaClient } = requireServer('@prisma/client')
const { PrismaPg } = requireServer('@prisma/adapter-pg')
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url.href }) })
const name = 'e2e-' + crypto.randomUUID()
const email = name + '@example.test'
const password = crypto.randomUUID()
const api = 'http://localhost:8080/api/'
const headers = { 'Content-Type': 'application/json' }
async function request(path, method = 'GET', body, status = 200) {
	const response = await fetch(api + path, {
		redirect: 'error',
		method,
		headers,
		body: JSON.stringify(body),
		signal: AbortSignal.timeout(10000),
	})
	assert.equal(response.status, status, method + ' ' + path + ' returned ' + response.status)
	if (response.ok && response.status !== 204) return response.json()
}

const user = await db.user.create({
	data: { email, password: await requireServer('argon2').hash(password), roles: ['fullAccess'] },
})
let breedId, groupId, childId
try {
	const { token } = await request('auth/login', 'POST', { email, password }, 201)
	headers.Authorization = 'Bearer ' + token
	assert.equal((await request('auth/me')).id, user.id)
	const language = 'ru'
	const menu = 'header-navbar-links'
	const links = await request(menu + '?language=ru')
	assert(links.every(item => item.order < 9999999))
	groupId = (await request(menu, 'POST', { name: name + '-group', language, link: null }, 201)).id
	childId = (
		await request(menu, 'POST', { name, language, parentLinkId: groupId, link: '/dogs' }, 201)
	).id
	breedId = (await request('breeds', 'POST', { name, language, type: 'smallDog' }, 201)).id
	const procedures = await request('procedures?language=ru&isDeleted=false')
	const data = { breedId, procedureId: procedures[0].id, time: 30.5, weight: 1.5, price: 10 }
	await request('prices', 'POST', { ...data, maxPrice: 1 }, 400)
	const price = await request('prices', 'POST', { ...data, maxPrice: 25 }, 201)
	assert.equal(price.weight, 1.5)
	const updated = await request('prices/' + price.id, 'PUT', { ...data, maxPrice: null })
	assert.equal(updated.maxPrice, null)
	if (process.argv.includes('--cache')) {
		const { verifyCache } = await import('./cache-local.mjs')
		await verifyCache({ email, password, data, price, request, headers })
	} else {
		await db.price.delete({ where: { id: price.id, breedId } })
		const logout = await fetch(api + 'auth/logout', { method: 'POST', headers, redirect: 'error' })
		assert(logout.ok)
		process.stdout.write(
			'Local HTTP login, menu, decimal price, invalid maximum and clearing maximum passed\n'
		)

		const png = await requireServer('sharp')({
			create: { width: 40, height: 40, channels: 3, background: '#79c5ae' },
		})
			.png()
			.toBuffer()
		const fixture = { email, password, breedId, name, groupId, image: png.toString('base64') }
		const result = spawnSync(
			process.execPath,
			[
				'node_modules/@playwright/test/cli.js',
				'test',
				'tests/editor.spec.ts',
				process.argv.includes('--mobile') ? '--project=mobile' : '--project=desktop',
				...(process.argv.includes('--headed') ? ['--headed'] : []),
			],
			{ stdio: 'inherit', env: { ...process.env, E2E_EDITOR_FIXTURE: JSON.stringify(fixture) } }
		)
		assert.equal(result.status, 0)
		const prices = await db.price.findMany({ where: { breedId } })
		assert.equal(prices.length, 1)
		assert.equal(prices[0].weight, 1.5)
		assert.equal(prices[0].time, 30.5)
		assert.equal(prices[0].price, 0)
		assert.equal(prices[0].maxPrice, null)
		assert.equal(prices[0].isDeleted, false)
		const moved = await db.headerNavbarLink.findUniqueOrThrow({ where: { id: childId } })
		assert.equal(moved.parentLinkId, null)
		assert.equal(moved.order, 10000000)
		const master = await db.master.findFirstOrThrow({ where: { name } })
		assert.match(master.imageName, /^[a-f0-9-]{36}\.webp$/)
		const file = await fetch(api + 'static/masters/' + master.imageName, { redirect: 'error' })
		assert.equal(file.status, 200)
		assert.equal(file.headers.get('content-type'), 'image/webp')
		assert.equal(await db.authSession.count({ where: { userId: user.id } }), 0)
		process.stdout.write('Database, file download and session revocation passed\n')
	}
} finally {
	const pair = breedId ? await db.breed.findUnique({ where: { id: breedId } }) : null
	const masters = await db.master.findMany({ where: { name } })
	await db.$transaction([
		db.user.delete({ where: { id: user.id } }),
		...(breedId ? [db.breed.delete({ where: { id: breedId } })] : []),
		...(childId ? [db.headerNavbarLink.delete({ where: { id: childId } })] : []),
		...(groupId ? [db.headerNavbarLink.delete({ where: { id: groupId } })] : []),
		...masters.map(item => db.master.delete({ where: { id: item.id } })),
	])
	for (const { imageName } of masters) {
		if (/^[a-f0-9-]{36}\.webp$/.test(imageName))
			unlinkSync(new URL('static/masters/' + imageName, server))
	}
	for (const image of [pair?.beforeImage, pair?.afterImage]) {
		if (image && /^[a-f0-9-]{36}[.]webp$/.test(image))
			unlinkSync(new URL('static/breeds/' + image, server))
	}
	await db.$disconnect()
	process.stdout.write('Temporary records and files removed\n')
}
