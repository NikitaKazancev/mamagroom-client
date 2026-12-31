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
	return [...markup.matchAll(/<(?:xhtml:)?link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/gi)]
		.map(([, lang, href]) => lang + '=' + href).sort()
}

test('robots covers localized private routes and points to the public sitemap', async () => {
	const { text } = await read(base + '/robots.txt')
	assert.ok(text.includes('Sitemap: ' + origin + '/sitemap.xml'))
	for (const locale of locales) {
		assert.ok(text.includes('Disallow: /' + locale + '/auth/'))
		assert.ok(text.includes('Disallow: /' + locale + '/users'))
	}
})

test('every public API breed and fixed page has a working, self-canonical URL', async () => {
	const { text } = await read(base + '/sitemap.xml')
	const entries = [...text.matchAll(/<url>\s*<loc>([^<]+)<\/loc>([\s\S]*?)<\/url>/g)]
	const expected = []
	for (const locale of locales) {
		for (const page of ['', '/dogs', '/cats', '/masters', '/vacancies']) {
			expected.push(origin + '/' + locale + page)
		}
	}
	const breeds = JSON.parse((await read(api + '/breeds?isDeleted=false')).text)
	for (const breed of breeds) {
		const catalog = breed.type === 'cat' ? '/cats/' : '/dogs/'
		expected.push(origin + '/' + breed.language + catalog + encodeURIComponent(breed.id))
	}
	assert.deepEqual(entries.map(([, url]) => url).sort(), expected.sort())
	for (const [, url, xml] of entries) {
		const path = new URL(url).pathname
		const [, locale, section, id] = path.split('/')
		const suffix = section ? '/' + section : ''
		const links = id ? [] : [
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
		assert.deepEqual([...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map(m => m[1]), [url])
		assert.deepEqual([...html.matchAll(/<meta property="og:url" content="([^"]+)"/g)].map(m => m[1]), [url])
		const schemas = [...html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)]
			.map(m => JSON.parse(m[1]))
		assert.equal(schemas.find(schema => schema['@type'] === 'WebPage')?.url, url)
		assert.equal(schemas.find(schema => schema['@type'] === 'WebSite')?.url, origin + '/' + locale)
		if (id) {
			const old = await read(base + '/' + locale + '/breeds/' + id, 308)
			assert.equal(new URL(old.location, base).pathname, path)
		}
	}
})

test('unpublished routes, mismatched breeds and guest user lists are real 404s', async () => {
	const breeds = JSON.parse((await read(api + '/breeds?isDeleted=false')).text)
	const paths = locales.flatMap(locale => ['/users', '/route-test-missing', '/dogs/missing', '/breeds/missing']
		.map(path => '/' + locale + path))
	const breed = breeds[0]
	if (breed) {
		const other = breed.language === 'ru' ? 'en' : 'ru'
		const id = encodeURIComponent(breed.id)
		paths.push('/' + breed.language + (breed.type === 'cat' ? '/dogs/' : '/cats/') + id)
		paths.push('/' + other + (breed.type === 'cat' ? '/cats/' : '/dogs/') + id)
		paths.push('/' + other + '/breeds/' + id)
	}
	for (const path of paths) {
		const { text } = await read(base + path, 404)
		assert.match(text, /<meta name="robots" content="noindex/)
		assert.doesNotMatch(text, /<link rel="canonical"|<meta name="robots" content="index/)
		assert.deepEqual(alternatives(text), [])
	}
})
