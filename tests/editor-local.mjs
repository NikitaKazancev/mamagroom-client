// Integration fixture for the local client + server workspace only.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync, unlinkSync } from 'node:fs'
import { createRequire } from 'node:module'
import { parseEnv } from 'node:util'
import { STUDIO_NAMES } from '../src/api/constant/constant.types.ts'
import { RoleName, roleGroups } from '../src/api/user/user.types.ts'

const server = new URL('../../mamagroom-server/', import.meta.url)
const requireServer = createRequire(new URL('package.json', server))
const env = parseEnv(readFileSync(new URL('.env', server), 'utf8'))
const url = new URL(env.DATABASE_MAIN_URL)
assert(['localhost', '127.0.0.1'].includes(url.hostname) && url.pathname === '/mamagroom')
assert(env.NODE_ENV !== 'production' && !url.searchParams.has('host'))
const { PrismaClient, Role } = requireServer('@prisma/client')
assert.deepEqual(Object.keys(RoleName).sort(), Object.values(Role).sort())
assert.deepEqual(Object.values(roleGroups).flat().sort(), Object.keys(RoleName).sort())
const { PrismaPg } = requireServer('@prisma/adapter-pg')
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url.href }) })
const name = 'e2e-' + crypto.randomUUID()
const email = name + '@example.test'
const helperEmail = 'guest-' + email
const password = crypto.randomUUID()
const api = 'http://localhost:8080/api/'
const headers = { 'Content-Type': 'application/json' }
async function readRow(path, id) {
	const row = (await request(path)).find(item => item.id === id)
	assert(row)
	return row
}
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

await request('delete-marked-for-deletion', 'GET', undefined, 401)
await request('history', 'GET', undefined, 401)
const user = await db.user.create({
	data: { email, password: await requireServer('argon2').hash(password), roles: ['fullAccess'] },
})
let breedId
const delegates = []
try {
	const rows = await request('constants/studio')
	const defaults = await db.studioTextDefault.findMany()
	assert.deepEqual(rows.map(r => r.name).sort(), Object.values(STUDIO_NAMES).sort())
	for (const row of defaults) {
		const apiText = rows.find(t => t.name === row.name)
		assert.deepEqual([apiText.defaultValue, apiText.defaultValueEn], [row.value, row.valueEn])
	}
	const { token } = await request('auth/login', 'POST', { email, password }, 201)
	headers.Authorization = 'Bearer ' + token
	assert.equal((await request('auth/me')).id, user.id)
	const retention = await request('history/cleanup')
	assert(Number.isInteger(retention.count) && Number.isFinite(Date.parse(retention.before)))
	const yearAgo = new Date()
	yearAgo.setUTCDate(Math.min(yearAgo.getUTCDate(), new Date(Date.UTC(yearAgo.getUTCFullYear() - 1, yearAgo.getUTCMonth() + 1, 0)).getUTCDate()))
	yearAgo.setUTCFullYear(yearAgo.getUTCFullYear() - 1)
	assert(Math.abs(Date.parse(retention.before) - yearAgo.getTime()) < 10000)
	const preview = await request('delete-marked-for-deletion')
	assert.match(preview.revision, /^[a-f0-9]{64}$/)
	assert.equal(Object.keys(preview.counts).length, 6)
	const helper = await request('users', 'POST', { email: helperEmail, password, roles: [] }, 201)
	const endpoint = 'users/' + helper.id
	const version = { expectedUpdatedAt: helper.updatedAt }
	const renamed = await request(endpoint, 'PUT', { name: 'Temporary', ...version })
	await request(endpoint, 'PUT', { name: 'Conflict', ...version }, 409)
	await request(
		endpoint + '?expectedUpdatedAt=' + encodeURIComponent(helper.updatedAt),
		'DELETE',
		undefined,
		409
	)
	assert.equal((await readRow('users', helper.id)).name, renamed.name)
	const edits = await request('history?entity=user&objectId=' + helper.id)
	assert.deepEqual(edits.items.map(row => row.action), ['update', 'create'])
	assert(edits.items.every(row => row.actorId === user.id))
	assert(Math.abs(Date.parse(edits.items[0].happenedAt) - Date.now()) < 10000)
	assert(!JSON.stringify(edits).includes(password))
	await db.user.delete({ where: { id: helper.id } })
	assert.deepEqual((await request('history?objectId=' + helper.id)).items, edits.items)
	const nameEn = 'English ' + name
	breedId = (await request('breeds', 'POST', { name, nameEn, type: 'smallDog' }, 201)).id
	assert.equal((await readRow('breeds?language=en', breedId)).name, nameEn)
	await request('breeds/' + breedId, 'PUT', { name, nameEn: ' ', type: 'smallDog' }, 400)
	const work = 'breeds/' + breedId + '/work'
	const { updatedAt } = await readRow('breeds', breedId)
	const rules = { expectedUpdatedAt: updatedAt, workText: 'Правила', workTextEn: 'Rules' }
	await request(work, 'PUT', { ...rules, workTextEn: ' ' }, 400)
	await request(work, 'PUT', rules)
	await request(work, 'PUT', rules, 409)
	assert.equal((await readRow('breeds?language=en', breedId)).workText, 'Rules')
	const procedures = await request('procedures?language=ru&isDeleted=false')
	const data = { breedId, procedureId: procedures[0].id, time: 30.5, weight: 1.5, price: 10 }
	await request('prices', 'POST', { ...data, maxPrice: 1 }, 400)
	await request('prices', 'POST', { ...data, maxWeight: 1 }, 400)
	await request('prices', 'POST', { ...data, billingMinutes: -1 }, 400)
	const bookingUrl = 'https://dkd.su/544725/s/8767722'
	await request('prices', 'POST', { ...data, bookingUrl: 'https://example.test/booking' }, 400)
	const price = await request('prices', 'POST', { ...data, priceFrom: true, billingMinutes: 60, maxWeight: 6, bookingUrl }, 201)
	assert.equal(price.bookingUrl, bookingUrl)
	assert.equal(price.priceFrom, true)
	assert.equal(price.billingMinutes, 60)
	assert.equal(price.maxWeight, 6)
	assert.equal(price.weight, 1.5)
	const updated = await request('prices/' + price.id, 'PUT', { ...data, priceFrom: false, maxWeight: null, billingMinutes: null })
	assert.equal(updated.priceFrom, false)
	assert.equal(updated.billingMinutes, null)
	assert.equal(updated.maxWeight, null)
	await request('prices/' + price.id + '?expectedUpdatedAt=' + encodeURIComponent(price.updatedAt), 'DELETE', undefined, 409)
	assert.equal((await readRow('prices', price.id)).isDeleted, false)
	for (const language of ['ru', 'en']) {
		const rows = await request('prices?breedId=' + breedId + '&language=' + language)
		assert.equal(rows.length, 1)
		assert.equal(rows[0].id, price.id)
		assert.equal(rows[0].price, data.price)
		assert.equal(rows[0].bookingUrl, bookingUrl)
	}
	await request('prices/' + price.id, 'PUT', { ...data, bookingUrl: null })
	assert.equal((await readRow('prices', price.id)).bookingUrl, null)
	const log = await request('history?entity=price&objectId=' + price.id)
	assert(log.items.every(row => row.actorId === user.id))
	assert.deepEqual(log.items[0].changes.booking_url, { before: bookingUrl, after: null })
	assert.deepEqual(log.items[1].changes.billing_minutes, { before: 60, after: null })
	assert.equal(log.items[2].changes.price.after, 10)
	process.stdout.write('HTTP history, attribution, booking link, retention preview and cascade passed\n')
	if (process.argv.includes('--cache')) {
		const { verifyCache } = await import('./cache-local.mjs')
		await verifyCache({ email, password, data, price, request })
	} else {
		await db.price.delete({ where: { id: price.id, breedId } })
		for (const rights of [['historyGet'], ['historyDelete', 'constantDelete'], ['workText'], ['priceAmount']]) {
			const credentials = { email: crypto.randomUUID() + '@example.test', password: crypto.randomUUID() }
			const record = await request('users', 'POST', { ...credentials, roles: rights }, 201)
			delegates.push({ id: record.id, ...credentials })
			const session = await request('auth/login', 'POST', credentials, 201)
			headers.Authorization = 'Bearer ' + session.token
			const read = rights.includes('historyGet')
			await request('history', 'GET', undefined, read ? 200 : 403)
			if (rights.includes('workText')) {
				const breed = await readRow('breeds', breedId)
				const draft = { ...rules, expectedUpdatedAt: breed.updatedAt, workTextEn: 'Rules only' }
				await request('breeds/' + breedId, 'PUT', { name, nameEn, type: 'cat', expectedUpdatedAt: breed.updatedAt }, 403)
				assert.equal((await request(work, 'PUT', draft)).workTextEn, 'Rules only')
				await request(work, 'PUT', draft, 409)
			} else await request(work, 'PUT', rules, 403)
			await request('history/cleanup', 'GET', undefined, rights.includes('historyDelete') ? 200 : 403)
			await request('history/cleanup', 'DELETE', {}, rights.includes('historyDelete') ? 400 : 403)
			await request('delete-marked-for-deletion', 'GET', undefined, 403)
			await request('users', 'GET', undefined, 403)
			headers.Authorization = 'Bearer ' + token
		}
		process.stdout.write('All role keys and independent HTTP history permissions passed\n')
		const logout = await fetch(api + 'auth/logout', { method: 'POST', headers, redirect: 'error' })
		assert(logout.ok)
		process.stdout.write(
			'Local HTTP login, weight limits, minimum price and billing period passed\n'
		)

		const png = await requireServer('sharp')({
			create: { width: 40, height: 40, channels: 3, background: '#79c5ae' },
		})
			.png()
			.toBuffer()
		const canCreateText = !await db.constant.count({ where: { type: 'studio', name: 'intro' } })
		const canCreateNav = !await db.constant.count({ where: { type: 'studio', name: 'nav-contacts' } })
		// Exercise the aggregate UI without running a global purge on the developer's database.
		await db.changeHistory.create({ data: {
			actorId: user.id, actor: email, objectId: name, entity: 'purge', action: 'purge',
			label: 'Тест очистки ' + name, changes: { price: 4, breed: 1 },
		} })
		const fixture = { canCreateText, canCreateNav, email, password, breedId, name, removedId: helper.id, delegates,
			defaultIntro: defaults.find(t => t.name === 'intro').value, image: png.toString('base64') }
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
		assert.equal(prices[0].bookingUrl, 'https://dkd.su/544725/s/17155521')
		assert.equal(prices[0].isDeleted, false)
		assert.equal(await db.authSession.count({ where: { userId: user.id } }), 0)
		process.stdout.write('Database, file download and session revocation passed\n')
	}
} finally {
	const changes = breedId ? await db.changeHistory.findMany({ where: { entity: 'breed', objectId: breedId } }) : []
	const files = new Set(changes.flatMap(({changes}) =>
		[changes.before_image?.after, changes.after_image?.after].filter(Boolean)))
	await db.$transaction([
		// Only this disposable local fixture. No global retention or trash cleanup.
		db.changeHistory.deleteMany({ where: { OR: [
			{ actorId: { in: [user.id, ...delegates.map(d => d.id)] } }, { entity: 'user', objectId: user.id },
		] } }),
		db.user.deleteMany({ where: { id: { in: delegates.map(d => d.id) } } }),
		db.user.delete({ where: { id: user.id } }),
		db.user.deleteMany({ where: { email: helperEmail } }),
		db.procedure.deleteMany({ where: { name: 'Услуга ' + name } }),
		db.constant.updateMany({ where: { type: 'messenger', name: 'max',
			value: 'https://max.ru/u/' + name + '?ref=a%2Fb&ref=studio#Contact' }, data: { value: '' } }),
		db.constant.deleteMany({ where: { type: 'studio', name: 'nav-contacts', value: 'Связь ' + name.slice(-6),
			valueEn: 'Call ' + name.slice(-6) } }),
		db.constant.deleteMany({ where: { type: 'studio', name: 'intro', value: 'Салон ' + name,
			valueEn: { startsWith: 'Salon ' + name } } }),
		...(breedId ? [db.breed.delete({ where: { id: breedId } })] : []),
	])
	for (const image of files) {
		if (image && /^[a-f0-9-]{36}[.]webp$/.test(image))
			unlinkSync(new URL('static/breeds/' + image, server))
	}
	await db.$disconnect()
	process.stdout.write('Temporary records and files removed\n')
}
