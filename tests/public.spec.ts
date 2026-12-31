import { expect, test } from '@playwright/test'

// Run only guest navigation on production. Never use a personal Chrome profile.
test.beforeEach(async ({ context }) => {
	await context.route('https://mc.yandex.ru/**', route => route.abort())
})

test('guest can open and dismiss login without keeping credentials', async ({ page }) => {
	await page.goto('/ru', { waitUntil: 'domcontentloaded' })
	await page.locator('aside[role=alert] [data-decline]').click()
	const login = page.getByRole('button', { name: 'Авторизация' })
	const password = page.locator('input[name=password]')
	const close = page.getByRole('button', { name: 'Закрыть', exact: true })
	await login.locator('svg').click()
	const dialog = page.getByRole('dialog', { name: 'Авторизация' })
	await expect(dialog).toBeVisible()
	await expect(dialog.locator('input[name=email]')).toBeFocused()
	await expect(dialog.getByRole('link', { name: 'Войти через Google' })).toBeVisible()
	await expect(dialog.locator('a button')).toHaveCount(0)
	await expect(password).toBeVisible()
	await password.fill('temporary-form-test')
	await password.press('Escape')
	await expect(login).toBeFocused()
	await expect(password).toHaveCount(0)
	await login.locator('svg').click()
	await expect(password).toHaveValue('')
	await close.press('Enter')
	await expect(login).toBeFocused()
	await expect(password).toHaveCount(0)
})

test('localized 404 page links back to the same locale', async ({ page }) => {
	for (const locale of ['ru', 'en']) {
		const response = await page.goto('/' + locale + '/route-test-missing')
		expect(response?.status()).toBe(404)
		const message = page.locator('main h1').first()
		await expect(message).toHaveText(locale === 'ru' ? /^Страница не/ : 'Page not found')
		await expect(page.locator('link[rel=canonical]')).toHaveCount(0)
		await page.locator('main a[href="/' + locale + '"]').first().click()
		await expect(page).toHaveURL('/' + locale)
		await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', 'https://mamagroom.ru/' + locale)
	}
})

test('guests cannot open the users table', async ({ page }) => {
	for (const locale of ['ru', 'en']) {
		const response = await page.goto('/' + locale + '/users', { waitUntil: 'domcontentloaded' })
		expect(response?.status()).toBe(404)
		await expect(page.locator('table')).toHaveCount(0)
	}
})

test('switches language and opens the groomers page', async ({ page, isMobile }) => {
	await page.goto('/ru/masters', { waitUntil: 'domcontentloaded' })
	await page.locator('aside[role=alert] [data-decline]').click()
	const header = page.locator('header')
	const menu = header.getByRole('button', { name: /^(Menu|Меню)$/ })
	if (isMobile) {
		await menu.click()
	} else {
		const trigger = header.getByRole('button', { name: 'Язык' })
		await trigger.press('Enter')
		await expect(trigger).toHaveAttribute('aria-expanded', 'true')
		await trigger.press('Escape')
		await expect(trigger).toBeFocused()
		await trigger.press('Enter')
	}
	await header.getByRole('link', { name: 'en', exact: true }).click()
	await expect(page).toHaveURL('/en/masters')
	await expect(page.locator('html')).toHaveAttribute('lang', 'en')
	if (isMobile && (await menu.getAttribute('aria-expanded')) !== 'true') await menu.click()
	await header.locator('nav a[href="/en/masters"]:visible').first().click()
	await expect(page).toHaveURL('/en/masters')
	await expect(page.locator('h1')).toBeVisible()
	await expect(page.locator('main article, main li').first()).toBeVisible()
})

for (const [locale, section] of [['ru', 'dogs'], ['en', 'cats']] as const) {
	test(locale + ' guest opens the catalog and prices', async ({ page, isMobile }) => {
		const errors: string[] = []
		page.on('pageerror', error => errors.push(error.message))
		const home = '/' + locale
		const catalog = home + '/' + section
		const response = await page.goto(home, { waitUntil: 'domcontentloaded' })
		expect(response?.status()).toBe(200)
		await expect(page.locator('html')).toHaveAttribute('lang', locale)
		await expect(page.locator('h1')).toBeVisible()
		expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1)
		const hero = page.locator('#main img').first()
		await expect(hero).toBeVisible()
		await page.locator('aside[role=alert] [data-decline]').click()
		await expect.poll(() => hero.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
		if (isMobile) await page.getByRole('button', { name: /^(Menu|Меню)$/ }).click()
		await page.locator('header nav a[href="' + catalog + '"]:visible').first().click()
		await expect(page).toHaveURL(catalog)
		await expect(page.locator('[data-decline]')).toHaveCount(0)
		const links = page.locator('main a[href^="' + catalog + '/"]')
		const link = links.first()
		await expect(link).toBeVisible()
		const name = (await link.innerText()).trim()
		{
			const search = page.locator('input[name=search]')
			await search.fill('no-such-breed-917263')
			await expect(links).toHaveCount(0)
			await expect(page.getByRole('status').filter({ hasText: /Породы не найдены|No breeds found/ })).toBeVisible()
			await search.fill('  ' + name.toLowerCase() + '  ')
			await expect(link).toHaveText(name)
		}
		const path = (await link.getAttribute('href'))!.split('#')[0]
		await link.click()
		await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', 'https://mamagroom.ru' + path)
		await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', 'https://mamagroom.ru' + path)
		await expect(page.locator('link[hreflang]')).toHaveCount(0)
		await expect(page.locator('h1')).toHaveText(name)
		await expect(page.locator('table tbody tr').first()).toBeVisible()
		await expect(page.locator('table tbody')).toContainText(/[0-9]/)
		await page.reload({ waitUntil: 'domcontentloaded' })
		await expect(page.locator('h1')).toHaveText(name)
		await expect(page.locator('table tbody tr').first()).toBeVisible()
		await expect(page.getByRole('button', { name: /^(Delete|Edit|Удалить|Изменение)/ })).toHaveCount(0)
		await page.locator('main nav a[href$="#breeds"]').click()
		await expect(page).toHaveURL(catalog + '#breeds')
		expect(errors).toEqual([])
	})
}

test('home loads two videos on demand and plays after a click', async ({ page }) => {
	const media: string[] = []
	page.on('request', request => {
		if (request.url().includes('/video/') && request.resourceType() === 'media') media.push(request.url())
	})
	await page.goto('/ru', { waitUntil: 'domcontentloaded' })
	await page.locator('aside[role=alert] [data-decline]').click()
	const videos = page.locator('#procedures video')
	await expect(videos).toHaveCount(2)
	await expect(videos.first()).toHaveAttribute('preload', 'none')
	expect(media).toHaveLength(0)
	await videos.first().scrollIntoViewIfNeeded()
	const player = page.locator('#procedures .plyr').first()
	await expect(player).toBeVisible()
	const video = player.locator('video')
	await video.evaluate((element: HTMLVideoElement) => { element.muted = true })
	await player.locator('button.plyr__control--overlaid').click()
	await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.currentTime)).toBeGreaterThan(0)
	await video.evaluate((element: HTMLVideoElement) => element.pause())
	expect(media.length).toBeGreaterThan(0)
})

test('analytics requires a choice and consent can be withdrawn', async ({ page }) => {
	await page.goto('/en', { waitUntil: 'domcontentloaded' })
	const script = page.locator('#yandex-metrika')
	await expect(script).toHaveCount(0)
	await page.locator('[data-decline]').click()
	await page.reload()
	await expect(page.locator('[data-cookie-settings]')).toBeVisible()
	await expect(page.locator('[data-decline]')).toHaveCount(0)
	await expect(script).toHaveCount(0)
	await page.locator('[data-cookie-settings]').click()
	await page.locator('[data-accept]').click()
	await expect(script).toHaveCount(1)
	await page.locator('[data-cookie-settings]').click()
	await Promise.all([page.waitForEvent('domcontentloaded'), page.locator('[data-decline]').click()])
	await expect(script).toHaveCount(0)
})
