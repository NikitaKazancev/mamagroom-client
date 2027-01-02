import assert from 'node:assert/strict'
import { test } from 'node:test'

const origin = 'https://mamagroom.ru'
const production = process.argv.includes('--production')
const base = production ? origin : 'http://localhost'
const api = production ? origin + '/api' : 'http://localhost:8080/api'
const locales = ['ru', 'en']

async function read(url, status = 200) {
	const res = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(60000) })
	assert.equal(res.status, status, url + ' returned ' + res.status)
	assert.doesNotMatch(res.headers.get('link') || '', /hreflang/i)
	return { text: await res.text(), location: res.headers.get('location') }
}

function alternatives(markup) {
	return [
		...markup.matchAll(/<(?:xhtml:)?link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/gi),
	]
		.map(([, lang, href]) => lang + '=' + href)
		.sort()
}

test('robots covers localized private routes and points to the public sitemap', async () => {
	const { text } = await read(base + '/robots.txt')
	assert.ok(text.includes('Sitemap: ' + origin + '/sitemap.xml'))
	for (const locale of locales) {
		assert.ok(text.includes('Disallow: /' + locale + '/auth/'))
		assert.ok(text.includes('Disallow: /' + locale + '/users'))
	}
})

test('each studio translation has a working, self-canonical URL', async () => {
	const { text } = await read(base + '/sitemap.xml')
	const entries = [...text.matchAll(/<url>\s*<loc>([^<]+)<\/loc>([\s\S]*?)<\/url>/g)]
	const expected = locales.map(lang => origin + '/' + lang)
	assert.deepEqual(entries.map(([, url]) => url).sort(), expected.sort())
	for (const [, url, xml] of entries) {
		const path = new URL(url).pathname
		const [, locale, section, id] = path.split('/')
		const suffix = section ? '/' + section : ''
		const links = id
			? []
			: [
					'en=' + origin + '/en' + suffix,
					'ru=' + origin + '/ru' + suffix,
					'x-default=' + origin + '/ru' + suffix,
				]
		assert.deepEqual(alternatives(xml), links, url)
		const { text: html } = await read(base + path)
		assert.ok(html.includes('<html lang="' + locale + '"'), url)
		assert.ok(html.includes('<h1'), url)
		assert.doesNotMatch(html, /<meta name="robots" content="[^"]*noindex/)
		assert.deepEqual(alternatives(html), links, url)
		assert.deepEqual(
			[...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map(m => m[1]),
			[url]
		)
		assert.deepEqual(
			[...html.matchAll(/<meta property="og:url" content="([^"]+)"/g)].map(m => m[1]),
			[url]
		)
		assert.match(
			html.split('</head>')[0],
			/<meta name="yandex-verification" content="ef849d48d2f20c16"/
		)
		const schemas = [
			...html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g),
		].flatMap(m => JSON.parse(m[1])['@graph'])
		const business = schemas.find(s => s['@type'] === 'LocalBusiness')
		assert.equal(business['@id'], origin + '/#studio')
		assert.equal(schemas.find(s => s['@type'] === 'WebPage').about['@id'], business['@id'])
		assert.equal(schemas.find(s => s['@type'] === 'FAQPage').mainEntity.length, 4)
		assert.ok(business.address && business.telephone && business.hasMap && business.logo)
		assert.doesNotMatch(JSON.stringify(business), /\(демо\)|\(demo\)/)
		const catalog = async resource =>
			JSON.parse((await read(api + '/' + resource + '?isDeleted=false&language=' + locale)).text)
		const breeds = new Map((await catalog('breeds')).map(b => [b.id, b.name]))
		const prices = (await catalog('prices')).filter(p =>
			breeds.has(p.breedId) && !p.procedure.isDeleted &&
			!p.id.startsWith('demo-') && !p.procedureId.startsWith('demo-')
		)
		const offers = business.hasOfferCatalog?.itemListElement ?? []
		assert.deepEqual(
			offers.map(o => o.url).sort(),
			prices.map(p => url + '?breed=' + encodeURIComponent(p.breedId) + '#price').sort()
		)
		for (const offer of offers) {
			const breedId = new URL(offer.url).searchParams.get('breed')
			assert.ok(offer.name.startsWith(offer.itemOffered.serviceType + ' · ' + breeds.get(breedId) + ' · '), offer.url)
		}
		assert.equal(schemas.find(schema => schema['@type'] === 'WebPage')?.url, url)
		assert.equal(schemas.find(schema => schema['@type'] === 'WebSite')?.url, origin + '/' + locale)
		assert.ok(
			html.includes('id="price"') &&
				html.includes('id="works"') &&
				!html.includes('data-catalog-error')
		)
		assert(!html.includes('panel-body'))
	}
})
test('legacy section and breed paths lead to the selected studio content', async () => {
	for (const lang of locales) {
		const breeds = JSON.parse((await read(api + '/breeds?isDeleted=false&language=' + lang)).text)
		assert.ok(breeds.every(b => b.language === lang))
		const path = '/' + lang
		const moves = [
			['dogs', '?pet=dogs#price'],
			['cats', '?pet=cats#price'],
			['masters', '#care'],
			['vacancies', '#contacts'],
			['reviews', '#contacts'],
			['users', '/admin?tab=users'],
		]
		for (const breed of breeds.filter(b => b.language === lang)) {
			const id = encodeURIComponent(breed.id)
			for (const section of ['breeds', breed.type === 'cat' ? 'cats' : 'dogs'])
				moves.push([section + '/' + id, '?breed=' + id + '#price'])
		}
		for (const [old, target] of moves) {
			const res = await read(base + path + '/' + old, 308)
			assert.equal(new URL(res.location, base).href, base + path + target)
		}
		const guest = await read(base + path + '/admin')
		assert.match(guest.text, /noindex/)
		assert(!guest.text.includes('<table'))
		const { text } = await read(base + path + '/route-test-missing', 404)
		assert.match(text, /<meta name="robots" content="noindex/)
		assert.doesNotMatch(text, /<link rel="canonical"|<meta name="robots" content="index/)
		assert.deepEqual(alternatives(text), [])
	}
})
