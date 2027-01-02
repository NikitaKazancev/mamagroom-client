import { publishedCounter as counterId } from '../src/components/yandex/metrics/counter'
import { expect, test, type Locator } from '@playwright/test'

async function pick(trigger: Locator, value: string) {
	await trigger.click()
	await trigger.page().locator('[role=option][data-option="' + value + '"]').click()
}

// Run only guest navigation on production. Never use a personal Chrome profile.
test.beforeEach(async ({ context }) => {
	await context.route('https://mc.yandex.ru/**', route => route.abort())
})

test('guest can open and dismiss login without keeping credentials', async ({ page }) => {
	await page.goto('/ru/admin', { waitUntil: 'domcontentloaded' })
	await expect(page.locator('.panel-heading')).toHaveText('Рады видеть!')
	const login = page.locator('.panel-card button.primary')
	const password = page.locator('input[name=password]')
	const close = page.getByRole('button', { name: 'Закрыть', exact: true })
	await login.click()
	const dialog = page.getByRole('dialog', { name: 'Войти' })
	await expect(dialog).toBeVisible()
	await expect(dialog.locator('input[name=email]')).toBeFocused()
	await expect(dialog.getByRole('link', { name: 'Войти через Google' })).toBeVisible()
	await expect(dialog.locator('a button')).toHaveCount(0)
	await expect(password).toBeVisible()
	await password.fill('temporary-form-test')
	await password.press('Escape')
	await expect(login).toBeFocused()
	await expect(password).toHaveCount(0)
	await login.click()
	await expect(password).toHaveValue('')
	await close.press('Enter')
	await expect(login).toBeFocused()
	await expect(password).toHaveCount(0)
})

test('OAuth providers have legible buttons in both locales', async ({ page }) => {
	for (const locale of ['ru', 'en']) {
		await page.goto('/' + locale + '/admin', { waitUntil: 'domcontentloaded' })
		await page.locator('.panel-card button.primary').click()
		const dialog = page.getByRole('dialog')
		for (const provider of ['yandex', 'google', 'github']) {
			const link = dialog.locator(`a[href$="/auth/${provider}"]`)
			await expect(link).toBeVisible()
			await expect(link).toHaveAccessibleName(locale === 'ru' ? /^Войти через / : /^Sign in with /)
			await expect(link).toHaveCSS('background-color', 'rgb(229, 241, 235)', { timeout: 3000 })
			await expect(link.locator('svg')).toHaveCSS('fill', 'rgb(20, 71, 73)')
		}
		await page.keyboard.press('Escape')
		await expect(dialog).toHaveCount(0)
	}
})

test('localized 404 page links back to the same locale', async ({ page }) => {
	for (const locale of ['ru', 'en']) {
		const response = await page.goto('/' + locale + '/route-test-missing')
		expect(response?.status()).toBe(404)
		const message = page.locator('main h1').first()
		await expect(message).toHaveText(locale === 'ru' ? /^Страница не/ : 'Page not found')
		await expect(page.locator('link[rel=canonical]')).toHaveCount(0)
		await page
			.locator('main a[href="/' + locale + '"]')
			.first()
			.click()
		await expect(page).toHaveURL('/' + locale)
		await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
			'href',
			'https://mamagroom.ru/' + locale
		)
	}
})

test('guests cannot open the history panel', async ({ page }) => {
	for (const locale of ['ru', 'en']) {
		const response = await page.goto('/' + locale + '/admin?tab=history')
		expect(response?.status()).toBe(200)
		await expect(page.locator('.welcome')).toBeVisible()
		await expect(page.getByRole('heading', { name: 'Журнал изменений' })).toHaveCount(0)
		await expect(page.locator('main details')).toHaveCount(0)
	}
})

test('guests cannot open the users table', async ({ page }) => {
	for (const locale of ['ru', 'en']) {
		const response = await page.goto('/' + locale + '/users', { waitUntil: 'domcontentloaded' })
		expect(response?.status()).toBe(200)
		await expect(page).toHaveURL('/' + locale + '/admin?tab=users')
		await expect(page.locator('table')).toHaveCount(0)
	}
})

test('a stroke gives both pets a single gentle squint unless motion is reduced', async ({page}) => {
	await page.emulateMedia({ reducedMotion: 'no-preference' })
	await page.goto('/ru')
	await page.locator('[data-decline]').click()
	const pet = page.locator('#pet')
	const eyes = pet.locator('.blink')
	for (const species of ['dog', 'cat']) {
		if (species === 'cat') await page.locator('#swap').click()
		await expect(eyes).toHaveAttribute('src', '/studio/' + species + '-blink.webp')
		await eyes.evaluate((el: HTMLImageElement) => el.decode())
		await expect(eyes).toHaveCSS('opacity', '0')
		await pet.click()
		await expect(eyes).toHaveCSS('animation-name', 'blink')
		await expect(eyes).toHaveCSS('opacity', '1')
		if (process.env.PANEL_PREVIEW) await pet.screenshot({path: '../.local-run/face-' + species + '.png'})
		await expect(eyes).toHaveCSS('opacity', '0')
	}
	await page.emulateMedia({ reducedMotion: 'reduce' })
	await pet.press('Enter')
	await expect(eyes).toHaveAttribute('data-stroked', 'true')
	await expect(eyes).toHaveCSS('animation-name', 'none')
	await expect(eyes).toHaveCSS('opacity', '0')
})

test('responsive portraits support AVIF and WebP without altering gallery files', async ({request}) => {
	for (const pet of ['cat', 'dog']) {
		const url = '/_next/image?url=' + encodeURIComponent('/studio/' + pet + '.webp') + '&w=640&q=75'
		const size: number[] = []
		for (const format of ['image/avif', 'image/webp']) {
			const image = await request.get(url, {headers: {Accept: format}})
			expect(image.status()).toBe(200)
			expect(image.headers()['content-type']).toContain(format)
			expect(image.headers().vary?.toLowerCase()).toContain('accept')
			size.push((await image.body()).length)
		}
		expect(size[0]).toBeLessThan(size[1])
	}
})

test('second pet is decoded before the swap and both portraits are reused', async ({page}) => {
	for (const first of ['dog', 'cat']) {
		await page.goto(first === 'dog' ? '/ru' : '/en?pet=cats')
		if (await page.locator('[data-decline]').isVisible()) await page.locator('[data-decline]').click()
		const other = first === 'dog' ? 'cat' : 'dog'
		const images = page.locator('[data-portrait]')
		await expect(images).toHaveCount(2)
		await images.evaluateAll(nodes => Promise.all(nodes.map(el => (el as HTMLImageElement).decode())))
		const active = page.locator('#portrait')
		await expect(active).toHaveAttribute('data-portrait', first)
		const alternate = page.locator('[data-portrait=' + other + ']')
		await expect(alternate).toHaveAttribute('fetchpriority', 'low')
		const original = await alternate.elementHandle()
		for (const kind of [other, first, other]) {
			await page.locator('#swap').click()
			await expect(active).toHaveAttribute('data-portrait', kind)
			await expect(active).toBeVisible()
			expect(await active.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true)
		}
		expect(await original!.evaluate(el => el.id)).toBe('portrait')
	}
})

test('a late portrait never blanks the hero and can be requested again', async ({page}) => {
	let release!: () => void
	const hold = new Promise<void>(resolve => { release = resolve })
	await page.route(url => url.pathname === '/studio/cat.webp' ||
		(url.searchParams.get('url') === '/studio/cat.webp' && Number(url.searchParams.get('w')) > 128), async route => {
		await hold
		await route.continue()
	})
	try {
		await page.goto('/ru', {waitUntil: 'domcontentloaded'})
		await page.locator('[data-decline]').click()
		const active = page.locator('#portrait')
		await active.evaluate((el: HTMLImageElement) => el.decode())
		await page.locator('#swap').click()
		await expect(page.locator('#swap')).toHaveAttribute('aria-busy', 'true')
		await expect(active).toHaveAttribute('data-portrait', 'dog')
		await expect(active).toBeVisible()
		await page.locator('#swap').click()
		release()
		await page.locator('[data-portrait=cat]').evaluate((el: HTMLImageElement) => el.decode())
		await expect(active).toHaveAttribute('data-portrait', 'dog')
		await page.locator('#swap').click()
		await expect(active).toHaveAttribute('data-portrait', 'cat')
	} finally {
		release()
	}
})

test('mobile menu, pet, booking and language', async ({ page, isMobile }) => {
	await page.goto('/ru')
	await page.locator('[data-decline]').click()
	if (isMobile) {
		const burger = page.locator('#burger')
		await burger.click()
		await expect(page.locator('#nav a').first()).toBeFocused()
		await page.keyboard.press('Escape')
		await expect(burger).toBeFocused()
		await burger.click()
	}
	await expect(page.locator('svg.wave')).toHaveCount(5)
	for (const wave of await page.locator('svg.wave').all()) {
		await expect(wave).toHaveCSS('pointer-events', 'none')
		expect(await wave.evaluate(node => Math.abs(node.getBoundingClientRect().width - document.documentElement.clientWidth))).toBeLessThan(2)
	}
	await page.locator('#nav a[href="#care"]').click()
	await expect(page).toHaveURL('/ru#care')
	await page.locator('.faq summary').last().click()
	await expect(page.locator('.faq details').last().locator('p')).toBeVisible()
	await expect(page.locator('head meta[name="yandex-verification"]')).toHaveAttribute(
		'content',
		'ef849d48d2f20c16'
	)
	await page.locator('#pet').click()
	await expect(page.locator('#bubble')).toContainText('Гав')
	await page.locator('#swap').click()
	await expect(page.locator('#portrait')).toHaveAttribute(
		'src',
		/(?:\/|%2F)studio(?:\/|%2F)cat\.webp(?:&|$)/
	)
	await expect(page.locator('[data-species=cat]')).toHaveAttribute('aria-pressed', 'true')
	await page.locator('header .btn').click()
	await expect(page.locator('#go')).toHaveAccessibleName('Перейти к записи')
	await expect(page.locator('#go')).toHaveAttribute('href', /^https:\/\/dikidi.ru\//)
	await page.keyboard.press('Escape')
	await expect(page.locator('header .btn')).toBeFocused()
	await expect(page.locator('footer a[hreflang]')).toHaveCount(0)
	const language = page.locator('header a[hreflang=en]')
	await expect(language).toHaveText('EN')
	await language.click()
	await expect(page).toHaveURL('/en?breed=demo-ru-cat')
	await expect(page.locator('#picked h3')).toHaveText('Maine Coon')
	await expect(page.locator('html')).toHaveAttribute('lang', 'en')
	await expect(page.locator('h1')).toContainText('Grooming')
	await expect(page.locator('header a[hreflang=ru]')).toHaveText('RU')
	await page.locator('header .btn').click()
	await expect(page.locator('#go')).toHaveAccessibleName('Continue to booking')
	await page.keyboard.press('Escape')
	await page.evaluate(() => document.fonts.ready)
	expect(
		await page.locator('.copy h1').evaluate(title => {
			const range = document.createRange()
			const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT)
			const text = walker.nextNode()!
			range.selectNodeContents(text)
			return (
				range.getBoundingClientRect().right <=
				title.querySelector('.love')!.getBoundingClientRect().left
			)
		})
	).toBe(true)
})

for (const locale of ['ru', 'en'])
	test(locale + ' shares the price and gallery selection in both directions', async ({ page }) => {
		const demo = 'demo-ru-'
		await page.goto('/' + locale + '/dogs/demo-' + locale + '-smallDog')
		await page.locator('[data-decline]').click()
		await expect(page.locator('#workBreed')).toHaveAttribute('data-value', demo + 'smallDog')
		await expect(page.locator('#before')).toHaveAttribute('src', /\/api\/static\/breeds\/[a-f0-9-]+\.webp$/)
		await page.locator('#breed').fill('zzzzzzzz')
		await expect(page.locator('#matching')).toHaveCount(0)
		await page.locator('#missing').click()
		await expect(page.locator('#visit')).toBeVisible()
		await expect(page.locator('#go')).toHaveCount(0)
		await page.locator('#close').click()
		await page.locator('#breed').fill(locale === 'ru' ? 'йоркш' : 'yorksh')
		await page.locator('#breed').press('Enter')
		await expect(page.locator('#workBreed')).toHaveAttribute('data-value', demo + 'york')
		await expect(page.locator('#duration')).toHaveCount(0)
		const priceOption = page.locator('.tariff').first()
		await expect(priceOption).toHaveAccessibleName(
			(await priceOption.innerText()).replace(/\s+/g, ' ').trim()
		)
		await expect(page.locator('#result details')).toHaveCount(0)
		await expect(priceOption.locator('strong')).not.toBeEmpty()
		await expect(page.locator('#result')).not.toContainText(/Любой вес|Any weight/)
		await priceOption.click()
		await expect(page.locator('#summary')).not.toContainText(/Любой вес|Any weight|^·/m)
		await expect(page.locator('#summary')).toContainText(locale === 'ru' ? 'Йоркширский терьер' : 'Yorkshire Terrier')
		await expect(page.locator('#summary')).toContainText('₽')
		await page.keyboard.press('Escape')
		await page.locator('#seeWork').click()
		await expect(page.locator('#works figcaption')).toContainText(
			locale === 'ru' ? 'Подвигайте ползунок' : 'Drag to compare'
		)
		await expect(page.locator('#after')).toHaveAttribute('src', /\/api\/static\/breeds\/[a-f0-9-]+\.webp$/)
		const slider = page.locator('.compare input')
		await slider.press('ArrowRight')
		await expect(slider).toHaveValue('23')
		await pick(page.locator('#workBreed'), demo + 'malt')
		await expect(page.locator('#before')).toHaveAttribute('src', /\/api\/static\/breeds\/[a-f0-9-]+\.webp$/)
		await expect(page.locator('#works, footer').filter({ hasText: /ИИ|\bAI\b/ })).toHaveCount(0)
		await expect(page.locator('.tariff').first()).toBeVisible()
		await pick(page.locator('#workBreed'), demo + 'cat')
		await expect(slider).toHaveValue('22')
		await expect(page.locator('#before')).toHaveAttribute('src', /\/api\/static\/breeds\/[a-f0-9-]+\.webp$/)
		await expect(page.locator('#subject')).toHaveText(locale === 'ru' ? 'Мейн-кун' : 'Maine Coon')
		await page.locator('#backRates').click()
		await expect(page.locator('#picked h3')).toHaveText(locale === 'ru' ? 'Мейн-кун' : 'Maine Coon')
		await page.locator('[data-species=dog]').click()
		await expect(page.locator('#workBreed')).toHaveAttribute('data-value', demo + 'malt')
		await expect(page.locator('#after')).toHaveAttribute('src', /\/api\/static\/breeds\/[a-f0-9-]+\.webp$/)
		expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
	})
test('breed search keeps the query and scroll when selecting a result', async ({ page }) => {
	await page.goto('/ru')
	await page.locator('[data-decline]').click()
	const search = page.locator('#breed')
	const list = page.locator('#choices')
	const chosen = list.locator('[aria-pressed=true]')
	await search.fill('а')
	const last = list.locator('button').last()
	await last.scrollIntoViewIfNeeded()
	const top = await list.evaluate(el => el.scrollTop)
	expect(top).toBeGreaterThan(0)
	const name = await last.innerText()
	await last.click()
	await expect(page.locator('#subject')).toHaveText(name)
	await expect(search).toHaveValue('а', { timeout: 2000 })
	expect(await list.evaluate(el => el.scrollTop)).toBe(top)
	await expect(chosen).toHaveText(name)
	await page.locator('#seeWork').click()
	await page.locator('#backRates').click()
	await expect(search).toHaveValue('а')
	await page.getByRole('button', { name: 'Очистить поиск породы' }).click()
	await expect(search).toBeFocused()
	await expect(search).toHaveValue('')
	await expect(chosen).toHaveText(name)
	await expect.poll(() => chosen.evaluate(el => {
		const list = el.closest('#choices')!.getBoundingClientRect()
		const row = el.getBoundingClientRect()
		return row.top >= list.top - 1 && row.bottom <= list.bottom + 1
	})).toBe(true)
	await search.fill('йоркш')
	await search.press('Enter')
	await expect(search).toHaveValue('йоркш')
	await pick(page.locator('#workBreed'), 'demo-ru-malt')
	await expect(page.locator('#picked h3')).toHaveText('Мальтипу')
	await expect(search).toHaveValue('')
	await search.fill('маль')
	await page.locator('[data-species=cat]').click()
	await expect(search).toHaveValue('')
})

test('breed suggestions and initial pets follow database preferences', async ({page}) => {
	await page.goto('/ru')
	await page.locator('[data-decline]').click()
	await expect(page.locator('#picked h3')).toHaveText('Мальтипу')
	await expect(page.locator('#subject')).toHaveText('Мальтипу')
	const api = new URL(page.url()).hostname === 'localhost' ? 'http://localhost:8080/api' : '/api'
	const rows: {id: string; generalOrder: number | null; preferred: boolean; type: string}[] =
		await (await page.request.get(api + '/breeds')).json()
	const suggested = rows.filter(b => b.type !== 'cat' && b.generalOrder !== null)
		.sort((a, b) => Number(a.generalOrder) - Number(b.generalOrder))
	expect(suggested).toHaveLength(3)
	expect(await page.locator('#choices .general button').evaluateAll(nodes =>
		nodes.map(node => node.getAttribute('data-breed')))).toEqual(suggested.map(b => b.id))
	for (const cat of [false, true]) {
		if (cat) await page.locator('[data-species=cat]').click()
		const initial = rows.find(b => b.preferred && (b.type === 'cat') === cat)
		await expect(page.locator('#workBreed')).toHaveAttribute('data-value', initial!.id)
	}
	await expect(page.locator('#choices .general')).toHaveCount(0)
})

test('weight picker only accepts a click once its handlers are ready', async ({ page }) => {
	let resume!: () => void
	const gate = new Promise<void>(resolve => { resume = resolve })
	await page.route('**/_next/static/**/*.js*', async route => {
		await gate
		await route.continue()
	})
	const weight = page.locator('#weight')
	try {
		await page.goto('/en?breed=mg-ru-18214466#price', { waitUntil: 'commit' })
		await expect(weight).toBeVisible()
		expect(await weight.isDisabled()).toBe(true)
	} finally {
		resume()
	}
	await page.locator('[data-decline]').click()
	await pick(weight, '21:30')
	await expect(page.locator('.tariff')).toContainText('21–30')
})

test('booking keeps the chosen service and weight, and resets on general booking', async ({ page }) => {
	async function checkDestination(id: string, ru: boolean) {
		const api = new URL(page.url()).hostname === 'localhost' ? 'http://localhost:8080/api' : '/api'
		const response = await page.request.get(api + '/prices')
		expect(response.ok()).toBe(true)
		const { bookingUrl } = (await response.json()).find((row: { id: string }) => row.id === 'dikidi-ru-' + id)
		expect(bookingUrl).toBeDefined()
		await expect(page.locator('#go')).toHaveAttribute('href', bookingUrl ?? 'https://dikidi.ru/mamagroom?p=1.pi-po')
		await expect(page.locator('#visit small')).toContainText(bookingUrl
			? ru ? 'Услуга уже выбрана' : 'Your service is selected'
			: ru ? 'выберите услугу' : 'Choose a service')
	}
	for (const locale of ['ru', 'en']) {
		const ru = locale === 'ru'
		await page.goto('/' + locale + '?breed=mg-ru-8767722#price')
		if (ru) await page.locator('[data-decline]').click()
		const go = page.locator('#go')
		const tariff = page.locator('.tariff').filter({ hasText: ru ? 'Породная стрижка' : 'Breed styling' })
		await tariff.press('Enter')
		await expect(go).toHaveAccessibleName(ru ? 'Перейти к записи' : 'Continue to booking')
		await checkDestination('8767722', ru)
		await expect(page.locator('#visit')).not.toContainText(/dikidi/i)
		await page.keyboard.press('Escape')
		await page.locator('header .btn').click()
		await expect(go).toHaveAttribute('href', 'https://dikidi.ru/mamagroom?p=1.pi-po')
		await expect(page.locator('#visit small')).toHaveCount(0)
		await page.keyboard.press('Escape')

		await page.goto('/' + locale + '?breed=mg-ru-18214466#price')
		for (const [range, id] of [['21:30', '17155521'], ['30:60', '4821425']]) {
			await pick(page.locator('#weight'), range)
			await page.locator('.tariff').click()
			await expect(page.locator('#summary')).toContainText(range.replace(':', '–'))
			await checkDestination(id, ru)
			await page.locator('#close').click()
		}
	}
})

test('gallery stays in place when the length of the grooming rules changes', async ({page, isMobile}) => {
	for (const width of isMobile ? [390] : [1521, 1024, 800]) {
		await page.setViewportSize({width, height: isMobile ? 844 : 713})
		await page.goto('/ru?breed=mg-ru-12999962')
		const picker = page.locator('#workBreed')
		await expect(picker).toBeEnabled()
		if (await page.locator('[data-decline]').isVisible()) await page.locator('[data-decline]').click()
		await page.evaluate(() => document.fonts.ready)
		await page.locator('#works').evaluate(el => el.scrollIntoView({behavior: 'instant'}))
		const position = () => page.evaluate(() => ['.compare', '#workBreed']
			.map(s => document.querySelector(s)!.getBoundingClientRect().top))
		const start = await position()
		for (const id of ['mg-ru-11795366', 'mg-ru-5408617', 'demo-ru-cat', 'mg-ru-12999962']) {
			await pick(picker, id)
			await expect(picker).toHaveAttribute('data-value', id)
			await page.locator('#after').evaluate((img: HTMLImageElement) => img.decode())
			const end = await position()
			for (const i of [0, 1]) expect(Math.abs(start[i] - end[i]), width + ' ' + id + ' ' + i).toBeLessThan(1.1)
		}
	}
})

test('gallery recovers after a dropped image and offers a retry after repeated failure', async ({ page }) => {
	await page.goto('/en?breed=mg-ru-12999962')
	await page.locator('[data-decline]').click()
	const picker = page.locator('#workBreed')
	let blocked = 1
	let failed = 0
	await page.route('**/api/static/breeds/**', route => {
		if (!blocked) return route.continue()
		blocked--
		failed++
		return route.abort('connectionreset')
	})
	await pick(picker, 'mg-ru-11795366')
	const loaded = () => page.locator('.compare img').evaluateAll(nodes =>
		nodes.filter(node => (node as HTMLImageElement).naturalWidth > 0).length)
	await expect.poll(loaded, { timeout: 5000 }).toBe(2)
	expect(failed).toBe(1)
	blocked = 10
	await pick(picker, 'mg-ru-5408617')
	const retry = page.locator('#works').getByRole('button', { name: 'Retry' })
	await expect(retry).toBeVisible()
	expect(failed).toBeLessThanOrEqual(5)
	blocked = 0
	await retry.click()
	await expect.poll(loaded).toBe(2)
	await expect(picker).toHaveAttribute('data-value', 'mg-ru-5408617')
})

test('photo comparison follows the visible handle, taps and keyboard', async ({ page, isMobile, browserName }) => {
	await page.goto('/ru')
	await page.locator('[data-decline]').click()
	const photo = page.locator('.compare')
	const slider = photo.getByRole('slider')
	await expect(slider).toHaveValue('22')
	await photo.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
	const box = (await photo.boundingBox())!
	const grip = (await photo.locator('.grip .i').boundingBox())!
	const x = (fraction: number) => box.x + box.width * fraction
	const y = grip.y + grip.height / 2
	const handleX = grip.x + grip.width / 2
	const at = async (percent: number) => {
		await expect(slider).toHaveValue(String(percent), { timeout: 3000 })
		const line = (await photo.locator('.grip').boundingBox())!
		expect(Math.abs(line.x + line.width / 2 - x(percent / 100))).toBeLessThan(1)
	}
	if (isMobile && browserName === 'chromium') {
		const session = await page.context().newCDPSession(page)
		const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', left: number, top: number) =>
			session.send('Input.dispatchTouchEvent', {
				type, touchPoints: type === 'touchEnd' ? [] : [{ x: left, y: top }],
			})
		await touch('touchStart', handleX, y)
		await touch('touchMove', x(0.65), y - 2)
		await touch('touchMove', x(0.9), y - 4)
		await at(90)
		await touch('touchEnd', x(0.9), y - 4)
		const initialScroll = await page.evaluate(() => scrollY)
		await touch('touchStart', x(0.3), y)
		for (let delta = 20; delta <= 120; delta += 20) await touch('touchMove', x(0.3), y - delta)
		await touch('touchEnd', x(0.3), y - 120)
		await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(initialScroll)
		await at(90)
		await session.detach()
	} else {
		await page.mouse.move(handleX, y)
		await page.mouse.down()
		await page.mouse.move(x(0.9), y - 4, { steps: 6 })
		await page.mouse.up()
		await at(90)
	}
	await photo.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
	const tap = { position: { x: box.width * 0.1, y: box.height * 0.25 } }
	if (isMobile) await photo.tap(tap)
	else {
		await photo.click(tap)
		await expect(slider).toBeFocused()
	}
	await at(10)
	await slider.press('ArrowRight')
	await at(11)
	await slider.press('End')
	await at(100)
	await slider.press('Home')
	await at(0)
})

test('messenger links match the shared settings in both locales and booking modes', async ({page, baseURL}) => {
	const api = new URL(baseURL!).hostname === 'localhost' ? 'http://localhost:8080/api' : '/api'
	const response = await page.request.get(api + '/constants?type=messenger')
	expect(response.ok()).toBe(true)
	const rows: { name: string; value: string }[] = await response.json()
	expect(rows.map(r => r.name).sort()).toEqual(['max', 'telegram', 'whatsapp'])
	async function verify(container: string) {
		for (const { name, value } of rows) {
			const link = page.locator(container + ' [data-messenger="' + name + '"]')
			if (!value) await expect(link).toHaveCount(0)
			else {
				await expect(link).toHaveAttribute('href', value)
				await expect(link).toBeVisible()
			}
		}
	}
	for (const lang of ['ru', 'en']) {
		await page.goto('/' + lang)
		if (lang === 'ru') await page.locator('[data-decline]').click()
		await verify('#contacts')
		const graph = JSON.parse((await page.locator('script[type="application/ld+json"]').first().textContent())!)
		expect((graph['@graph'][0].sameAs ?? []).sort()).toEqual(rows.map(row => row.value).filter(Boolean).sort())
		for (const selector of ['header .btn', '#missing', '.tariff']) {
			await page.locator(selector).first().click()
			await expect(page.locator('#visit')).toBeVisible()
			await verify('#visit')
			expect(await page.locator('#visit').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
			await page.keyboard.press('Escape')
		}
	}
})

test('analytics requires a choice and consent can be withdrawn', async ({ page }) => {
	const requests: string[] = []
	page.on('request', request => {
		if (request.url().startsWith('https://mc.yandex.ru/')) requests.push(request.url())
	})
	await page.goto('/en', { waitUntil: 'domcontentloaded' })
	const script = page.locator('#yandex-metrika')
	await expect(script).toHaveCount(0)
	await page.locator('[data-decline]').click()
	await page.reload()
	await expect(page.locator('[data-cookie-settings]')).toBeVisible()
	await expect(page.locator('[data-decline]')).toHaveCount(0)
	await expect(script).toHaveCount(0)
	expect(requests).toEqual([])
	await page.locator('[data-cookie-settings]').click()
	await page.locator('[data-accept]').click()
	const enabled = new URL(page.url()).hostname === 'localhost' || Boolean(counterId)
	await expect(script).toHaveCount(enabled ? 1 : 0)
	if (enabled) {
		const production = new URL(page.url()).hostname === 'mamagroom.ru'
		if (production) {
			await expect.poll(() => requests).toEqual([
				'https://mc.yandex.ru/metrika/tag.js?id=' + counterId,
			])
		} else expect(requests).toEqual([])
		// Exercise real links without leaving the site or opening phone and messaging apps.
		await page.evaluate(() => {
			document.addEventListener('click', event => {
				if (event.target instanceof Element && event.target.closest('a')) event.preventDefault()
			}, true)
		})
		await page.locator('header button.btn').click()
		await page.locator('#go').click()
		await page.keyboard.press('Escape')
		await page.locator('#missing').click()
		await page.keyboard.press('Escape')
		await page.locator('.tariff').first().click()
		await page.keyboard.press('Escape')
		await page.locator('#seeWork').click()
		await page.locator('#contacts a[href^="tel:"]').click()
		const messengerGoals: string[] = []
		for (const name of ['telegram', 'whatsapp', 'max']) {
			const link = page.locator('#contacts a[data-messenger="' + name + '"]')
			if (await link.count()) {
				await link.click()
				messengerGoals.push(name + '_click')
			}
		}
		await page.locator('a[href^="https://yandex.ru/maps/"]:visible').last().click()
		const queue = await page.evaluate(() => {
			const w = window as Window & { ym?: { a?: unknown[][] } }
			return w.ym?.a?.map(call => Array.from(call).slice(0, 3))
		})
		expect(queue?.filter(item => item[1] === 'init')).toHaveLength(1)
		const goals = [
			'booking_open', 'dikidi_click', 'missing_breed', 'price_select', 'before_after',
			'phone_click', ...messengerGoals, 'map_click',
		]
		expect(queue?.filter(item => item[1] === 'reachGoal')).toEqual(
			goals.map(goal => [counterId || 1, 'reachGoal', goal])
		)
	}

	// Even a visitor who opted in must not load analytics in the staff dashboard.
	requests.length = 0
	await page.goto('/ru/admin')
	await expect(page.locator('.panel-card button.primary')).toBeVisible()
	await expect(script).toHaveCount(0)
	expect(requests).toEqual([])
	await page.goto('/ru')
	await expect(page.locator('[data-cookie-settings]')).toBeVisible()
	await expect(script).toHaveCount(enabled ? 1 : 0)
	if (enabled && new URL(page.url()).hostname === 'mamagroom.ru') {
		await expect.poll(() => requests.length).toBe(1)
	}
	requests.length = 0
	await page.locator('[data-cookie-settings]').click()
	await Promise.all([page.waitForEvent('domcontentloaded'), page.locator('[data-decline]').click()])
	await expect(page.locator('[data-cookie-settings]')).toBeVisible()
	await expect(script).toHaveCount(0)
	expect(requests).toEqual([])
})

for (const locale of ['ru', 'en'])
	test(locale + ' filters mixed breeds by weight and keeps billing separate from duration', async ({page}) => {
		const ru = locale === 'ru'
		await page.goto('/' + locale)
		await page.locator('[data-decline]').click()
		const breed = page.locator('#breed')
		await breed.fill(ru ? 'метис' : 'mixed breed')
		const option = page.locator('#choices button').first()
		test.skip(!await option.count(), 'Mixed breed tiers are absent from the demo seed')
		await option.click()
		await expect(page.locator('#duration')).toHaveCount(0)
		const weights = page.locator('#weight')
		const variants = page.locator('#result .tariff')
		await expect(weights).toBeVisible()
		const count = await variants.count()
		expect(count).toBeGreaterThan(1)
		await expect(page.locator('#result details')).toHaveCount(1)
		await pick(weights, '30:60')
		await expect(page.locator('#result details')).toHaveCount(0)
		await expect(variants).toHaveCount(1)
		await expect(variants).toContainText('30–60')
		await expect(variants).toContainText(ru ? 'за час' : 'per hour')
		await expect(variants).toContainText(ru ? 'от ' : 'from ')
		await variants.click()
		await expect(page.locator('#summary')).toContainText(ru ? 'за час' : 'per hour')
		await expect(page.locator('#summary')).toContainText('30–60')
		await page.keyboard.press('Escape')
		await pick(weights, '21:30')
		await expect(variants).toHaveCount(1)
		await expect(variants).not.toContainText(ru ? 'за час' : 'per hour')
		await pick(weights, '')
		await expect(variants).toHaveCount(count)
		await page.locator('[data-species=cat]').click()
		await expect(weights).toHaveCount(0)
		await expect(variants.first()).toBeVisible()
		expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
	})

for (const locale of ['ru', 'en'])
	test(locale + ' separates general choices in prices and gallery', async ({page}) => {
		const ru = locale === 'ru'
		await page.goto('/' + locale)
		await page.locator('[data-decline]').click()
		const group = page.locator('#choices .general button')
		await expect(group).toHaveText(ru
			? ['Декоративная собака', 'Средняя собака', 'Крупная собака']
			: ['Toy dog', 'Medium dog', 'Large dog'])
		await group.last().click()
		await expect(page.locator('#picked h3')).toHaveText(ru ? 'Крупная собака' : 'Large dog')
		await page.locator('#workBreed').click()
		await expect(page.getByRole('group').filter({ has: page.getByRole('option') }).first().getByRole('option')).toHaveCount(3)
		await page.keyboard.press('Escape')
		await page.locator('[data-species=cat]').click()
		await expect(page.locator('#choices .general')).toHaveCount(0)
		await page.locator('#choices').getByRole('button', { name: ru ? 'Кошка' : 'Cat', exact: true }).click()
		await expect(page.locator('#picked h3')).toHaveText(ru ? 'Кошка' : 'Cat')
	})

for (const locale of ['ru', 'en'])
	test(locale + ' compares each imported breed without downloading the whole gallery initially', async ({page}) => {
		await page.goto('/' + locale)
		await page.locator('[data-decline]').click()
		const picker = page.locator('#workBreed')
		test.slow()
		await picker.click()
		const ids = await page.getByRole('option').evaluateAll(options =>
			options.map(option => option.getAttribute('data-option')!)
		)
		const api = new URL(page.url()).hostname === 'localhost' ? 'http://localhost:8080' : 'https://mamagroom.ru'
		const breeds = await (await page.request.get(api + '/api/breeds?language=' + locale)).json()
		type Photos = { id: string; workText: string; beforeImage: string; afterImage: string }
		const catalog = new Map<string, Photos>(breeds.map((b: Photos) => [b.id, b]))
		expect(ids.length).toBeGreaterThan(0)
		await page.keyboard.press('Escape')
		expect(new Set(ids).size).toBe(ids.length)
		expect(await page.evaluate(() => performance.getEntriesByType('resource')
			.filter(r => r.name.includes('/api/static/breeds/')).length)).toBeLessThanOrEqual(2)
		await picker.scrollIntoViewIfNeeded()
		for (const id of ids.filter(key => /^(mg|demo)-/.test(key))) {
			await pick(picker, id)
			const rules = catalog.get(id)?.workText
			if (rules) await expect(page.locator('#technique')).toHaveText(rules)
			const images = page.locator('.compare img')
			await expect(images).toHaveCount(2)
			const paths = await images.evaluateAll(nodes => Promise.all(nodes.map(async node => {
				const image = node as HTMLImageElement
				image.loading = 'eager'
				await image.decode()
				return image.getAttribute('src')
			})))
			expect(paths[0]).not.toEqual(paths[1])
			const row = catalog.get(id)!
			expect(paths).toEqual([api + '/api' + row.beforeImage, api + '/api' + row.afterImage])
		}
	})

test('header controls fit at narrow and intermediate widths', async ({page, isMobile}) => {
	const widths = isMobile ? [320, 360, 390, 421, 510, 511, 768] : [921, 1024, 1201, 1211, 1361, 1440]
	for (const language of ['ru', 'en']) {
		await page.goto('/' + language)
		await page.evaluate(() => document.fonts.ready)
		for (const width of widths) {
			await page.setViewportSize({width, height: 800})
			const bounds = await page.locator('.bar').evaluate(el =>
				[el.scrollWidth - el.clientWidth, ...Array.from(el.querySelectorAll('nav a')).map(a => a.getBoundingClientRect().height)]
			)
			expect(bounds[0], language + width).toBeLessThanOrEqual(1)
			if (width > 920) expect(Math.max(...bounds.slice(1)), language + width).toBeLessThan(30)
		}
	}
})

test('declining cookies sends no analytics on real network or after navigation', async ({ context, page }) => {
	// No network stubs for this scenario. Observe all off-site requests, including beacons.
	await context.unroute('https://mc.yandex.ru/**')
	const external: string[] = []
	context.on('request', request => {
		const url = new URL(request.url())
		if (/^https?:$/.test(url.protocol) && !['localhost', '127.0.0.1', 'mamagroom.ru'].includes(url.hostname))
			external.push(url.origin + url.pathname)
	})
	await page.goto('/ru')
	await expect(page.locator('[data-decline]')).toBeVisible()
	await expect(page.locator('#yandex-metrika')).toHaveCount(0)
	await page.locator('[data-decline]').click()
	await expect(page.locator('[data-decline]')).toHaveCount(0)
	expect((await context.cookies()).find(c => c.name === 'analyticsChoice')?.value).toBe('no')
	await page.locator('header .btn').click()
	await page.keyboard.press('Escape')
	await page.locator('.tariff').first().click()
	await page.keyboard.press('Escape')
	await page.locator('#seeWork').click()
	await page.reload()
	await page.locator('header a[hreflang=en]').click()
	await expect(page.locator('html')).toHaveAttribute('lang', 'en')
	await expect(page.locator('[data-cookie-settings]')).toBeVisible()
	await expect(page.locator('[data-decline]')).toHaveCount(0)
	await expect(page.locator('#yandex-metrika')).toHaveCount(0)
	expect(await page.evaluate(() => 'ym' in window)).toBe(false)
	await page.goto('about:blank')
	expect((await context.cookies()).filter(c => c.name.startsWith('_ym'))).toEqual([])
	expect(external).toEqual([])
})

test('withdrawing analytics consent stops previously opened tabs', async ({ context, page }) => {
	await page.goto('/ru')
	await page.locator('[data-accept]').click()
	await expect(page.locator('#yandex-metrika')).toHaveCount(1)
	const second = await context.newPage()
	await second.goto('/en')
	await expect(second.locator('#yandex-metrika')).toHaveCount(1)
	await second.locator('[data-cookie-settings]').click()
	await Promise.all([second.waitForEvent('domcontentloaded'), second.locator('[data-decline]').click()])
	await expect(second.locator('[data-cookie-settings]')).toBeVisible()
	await expect.poll(() => page.evaluate(() => 'ym' in window).catch(() => true), {timeout: 5000}).toBe(false)
	await expect(page.locator('[data-cookie-settings]')).toBeVisible()
	await expect(page.locator('#yandex-metrika')).toHaveCount(0)
	await second.close()
})

test('FAQ keeps the two editable heading parts separated at every width', async ({page, baseURL, isMobile}) => {
	const api = new URL(baseURL!).hostname === 'localhost' ? 'http://localhost:8080/api' : '/api'
	const response = await page.request.get(api + '/constants/studio')
	expect(response.ok()).toBe(true)
	const texts: { name: string; value: string; valueEn: string }[] = await response.json()
	for (const language of ['ru', 'en']) {
		const key = language === 'ru' ? 'value' : 'valueEn'
		const parts = ['faq-start', 'faq-end'].map(name => texts.find(row => row.name === name)![key].trim())
		await page.goto('/' + language)
		const title = page.locator('#faq h2')
		for (const width of isMobile ? [320, 390, 760] : [761, 1440]) {
			await page.setViewportSize({width, height: 844})
			expect(await title.innerText()).toBe(parts.join(width <= 760 ? ' ' : '\n'))
		}
	}
})

test('FAQ expands downward while the heading and first question stay put', async ({page}) => {
	for (const language of ['ru', 'en']) {
		await page.goto('/' + language)
		if (language === 'ru') await page.locator('[data-decline]').click()
		await page.evaluate(() => document.fonts.ready)
		const section = page.locator('#faq')
		const first = section.locator('details').first()
		const last = section.locator('details').last()
		await section.evaluate(el => el.scrollIntoView({ block: 'start', behavior: 'instant' }))
		expect.soft(await first.evaluate(el => getComputedStyle(el).borderTopWidth)).toBe('0px')
		expect(await section.locator('details').nth(1).evaluate(el => parseFloat(getComputedStyle(el).borderTopWidth))).toBeGreaterThan(0)
		const positions = () => section.evaluate(el => {
			const y = (target: Element) => Math.round(target.getBoundingClientRect().top + scrollY)
			return [y(el.querySelector('h2')!), y(el.querySelector('summary')!)]
		})
		const initial = await positions()
		const height = (await section.boundingBox())!.height
		await last.locator('summary').click()
		await expect(last.locator('p')).toBeVisible()
		expect((await section.boundingBox())!.height).toBeGreaterThan(height)
		expect(await positions()).toEqual(initial)
		await last.locator('summary').press('Enter')
		await expect(last.locator('p')).toBeHidden()
		expect(await positions()).toEqual(initial)
	}
})
