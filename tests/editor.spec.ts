import { expect, test } from '@playwright/test'

// Run only via the disposable local fixture in editor-local.mjs.
test.use({ screenshot: 'off', trace: 'off', video: 'off' })

test('staff dashboard, price lifecycle, breed gallery and public price', async ({
	page,
	baseURL,
}) => {
	let browserErrors = 0
	page.on('pageerror', () => browserErrors++)
	page.on('console', message => {
		if (
			message.type() === 'error' &&
			/same key|hydration failed|tree hydrated/i.test(message.text())
		)
			browserErrors++
	})
	const fixture = process.env.E2E_EDITOR_FIXTURE
	test.skip(!fixture, 'Requires the isolated local fixture')
	expect(baseURL).toBe('http://localhost')
	test.setTimeout(210_000)
	const { canCreateText, canCreateNav, email, password, breedId, name, image, removedId, defaultIntro, delegates } = JSON.parse(fixture!)
	expect(name).toMatch(/^e2e-[a-f0-9-]{36}$/)
	await page.route('https://mc.yandex.ru/**', route => route.abort())
	const button = (name: string | RegExp) => page.getByRole('button', { name, exact: true })
	const dialog = page.getByRole('dialog')
	const field = (name: string) => dialog.locator('[name=' + name + ']')
	const save = async () => {
		await button('Сохранить').click()
		await expect(dialog).toHaveCount(0, { timeout: 8000 })
	}

	await page.goto('/ru/admin', { waitUntil: 'domcontentloaded' })
	expect(new URL(page.url()).origin).toBe(baseURL)
	await button('Войти').click()
	await field('email').fill(email)
	await field('password').fill(password)
	await dialog.getByRole('button', { name: 'Войти', exact: true }).click()
	await expect(button('Выйти')).toBeAttached()

	await expect(page.locator('.panel-heading')).toHaveText('Породы и цены')
	const header = page.locator('.panel-header')
	const openSite = header.getByRole('link', {name: 'Открыть сайт'})
	await expect(openSite).toHaveAttribute('href', '/ru')
	await expect(header.getByRole('button', { name: 'Выйти' })).toBeVisible()
	if (page.viewportSize()!.width <= 930) {
		const original = page.viewportSize()!
		for (const width of [320, 390, 720, 930]) {
			await page.setViewportSize({width, height: 800})
			const logo = (await header.locator('.panel-bar > a').boundingBox())!
			for (const action of [openSite, button('Выйти')]) {
				await expect(action.locator('svg')).toBeVisible()
				await expect(action.locator('span')).toBeHidden()
				const box = (await action.boundingBox())!
				expect(box.x).toBeGreaterThanOrEqual(logo.x + logo.width)
				expect(box.x + box.width).toBeLessThanOrEqual(width)
				expect(Math.abs(box.y + box.height / 2 - logo.y - logo.height / 2)).toBeLessThan(2)
			}
		}
		await page.setViewportSize(original)
	} else {
		await expect(openSite.locator('span')).toBeVisible()
		await expect(button('Выйти').locator('span')).toBeVisible()
	}
	if (await page.locator('.companion').isVisible()) {
		await page.locator('.companion').click()
		await expect(page.locator('.companion')).toContainText('Гав')
		await expect(page.locator('.companion svg')).toHaveCount(6)
		await page.locator('.companion').press('Enter')
		await expect(page.locator('.companion svg')).toHaveCount(6)
		await expect(page.locator('.companion svg')).toHaveCount(0)
		const original = page.viewportSize()!
		for (const [width, height] of [
			[980, 600],
			[1280, 665],
			[1280, 720],
			[1440, 900],
		]) {
			await page.setViewportSize({ width, height })
			await expect
				.poll(() =>
					page
						.locator('.panel-bar')
						.evaluate(el =>
							Math.max(el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight)
						)
				)
				.toBe(0)
		}
		await page.setViewportSize(original)
		await expect
			.poll(() => page.locator('.panel-bar').evaluate(el => el.scrollHeight - el.clientHeight))
			.toBe(0)
	}
	await expect(page.locator('nav a[aria-current]')).toHaveText('Породы и цены')
	await expect(button('Обновить кэш')).toHaveCount(0)

	await test.step('review global trash without deleting any records', async () => {
		await page.getByRole('link', { name: 'Корзина' }).click()
		await expect(page.locator('.trash')).toContainText('История удалённых записей сохранится')
		await expect(page.locator('.trash .danger')).toHaveCount(0)
		await button('Проверить корзину').click()
		await expect(page.locator('.trash dd')).toHaveCount(6)
		await expect(page.locator('.trash dt')).toContainText(['Помеченные цены', 'Связанные активные цены'])
		const impact = await page.locator('.trash dl div').filter({ hasText: 'Связанные активные цены' }).locator('dd').innerText()
		await expect(page.locator('[data-price-impact]')).toContainText('Активных цен будет удалено: ' + impact + '.')
		if (await page.locator('.trash .danger').count()) {
			await expect(page.locator('.trash .danger')).toBeDisabled()
			await page.locator('.trash input').check()
			await expect(page.locator('.trash .danger')).toBeEnabled()
			await button('Проверить корзину').click()
			await expect(page.locator('.trash .danger')).toBeDisabled()
		}
	})

	await test.step('services are accessible from the side navigation', async () => {
		await page.getByRole('link', { name: 'Все процедуры', exact: true }).click()
		await button('Добавить процедуру').click()
		await expect(field('name')).toBeVisible()
		await page.keyboard.press('Escape')
		await expect(page.locator('.data-row').first()).toBeVisible()
		await page.goto('/en/admin?tab=procedures')
		await expect(page).toHaveURL('/ru/admin?tab=procedures')
		await expect(header.getByText('EN', { exact: true })).toHaveCount(0)
		await button('Добавить процедуру').click()
		await field('name').fill('Услуга ' + name)
		await field('nameEn').fill('Service ' + name)
		await save()
		const stale = await page.context().newPage()
		await stale.goto('/ru/admin?tab=procedures')
		const hide = stale.getByRole('button', { name: 'Удалить • процедуры · Услуга ' + name, exact: true })
		await expect(hide).toBeVisible()
		await button('Изменение процедуры · Услуга ' + name).click()
		await expect(field('nameEn')).toHaveValue('Service ' + name)
		await field('nameEn').fill('Service EN ' + name)
		await save()
		await expect(page.getByText('Service EN ' + name)).toBeVisible()
		await hide.click()
		await expect(stale.getByRole('alert').filter({ hasText: 'Запись изменилась' })).toBeVisible()
		await stale.close()
		await page.reload()
		await expect(page.getByText('Service EN ' + name)).toBeVisible()
		await page.goto('/ru/admin?breed=' + breedId)
		await page.locator('.picker input').fill('English ' + name)
		await expect(page.locator('.picker a')).toHaveText(name)
		await button('Изменение породы · ' + name).click()
		await expect(field('name')).toHaveValue(name)
		await expect(field('nameEn')).toHaveValue('English ' + name)
		await field('nameEn').fill('Translated ' + name)
		await save()
		await expect(page.locator('.columns h2 .translation')).toHaveText('Translated ' + name)
	})
	await test.step('full access has no redundant disclosure', async () => {
		await page.goto('/ru/admin?tab=users')
		await expect(page.getByRole('columnheader', { name: 'Статус' })).toBeVisible()
		const row = page.locator('tr').filter({ hasText: email })
		await expect(row.getByText('Полный доступ', { exact: true })).toHaveCount(1)
		await expect(row.locator('[aria-expanded]')).toHaveCount(0)
		await expect(button('Отключить • ' + email)).toHaveCount(0)
	})
	await test.step('manage a disposable staff account', async () => {
		const contact = 'guest-' + email
		await button('Добавить сотрудника').click()
		const lastRole = dialog.locator('fieldset label').last()
		await lastRole.evaluate(el => el.scrollIntoView({ block: 'end', behavior: 'instant' }))
		const bottomRole = (await lastRole.boundingBox())!
		expect(bottomRole.y + bottomRole.height).toBeLessThanOrEqual(
			(await dialog.locator('footer').boundingBox())!.y + 1
		)
		await expect(button('Сохранить')).toBeInViewport({ ratio: 1 })
		await field('email').fill(contact)
		await field('password').fill('short')
		await button('Сохранить').click()
		await expect(dialog).toBeVisible()
		await field('password').fill(crypto.randomUUID())
		const unlimited = dialog.getByLabel('Полный доступ')
		await expect(dialog.getByLabel('Изменить краткие правила стрижки')).toHaveCount(1)
		await expect(dialog.locator('input[value=userGet], input[value=filePostPut], input[value=breedPut], input[value=constantPost]')).toHaveCount(0)
		const editPrice = dialog.getByLabel('Изменить цену')
		const historyRead = dialog.getByLabel('Просматривать историю')
		const historyClean = dialog.getByLabel('Очищать историю старше года')
		await historyRead.check()
		await historyClean.check()
		await editPrice.check()
		await unlimited.check()
		await expect(historyRead).toBeDisabled()
		await expect(historyClean).not.toBeChecked()
		await expect(editPrice).not.toBeChecked()
		await expect(editPrice).toBeDisabled()
		await unlimited.uncheck()
		await expect(historyRead).toBeChecked()
		await expect(historyClean).toBeChecked()
		await expect(editPrice).toBeChecked()
		await save()
		const roles = button('Права • ' + contact)
		await roles.press('Enter')
		await expect(roles).toHaveAttribute('aria-expanded', 'true')
		await expect(page.locator('td li').filter({ hasText: 'Изменить цену' })).toBeVisible()
		await roles.press('Space')
		await expect(roles).toHaveAttribute('aria-expanded', 'false')
		await button('Изменить • ' + contact).click()
		await expect(historyRead).toBeChecked()
		await expect(historyClean).toBeChecked()
		await historyRead.uncheck()
		await historyClean.uncheck()
		await expect(editPrice).toBeChecked()
		await editPrice.uncheck()
		await field('name').fill('Новый сотрудник')
		await save()
		await expect(page.getByText('Новый сотрудник', { exact: true })).toBeVisible()
		await expect(roles).toHaveCount(0)
		await expect(
			page.locator('tr').filter({ hasText: contact }).getByText('Без прав', { exact: true })
		).toBeVisible()
		for (const label of ['Отключить', 'Изменить']) {
			const action = button(label + ' • ' + contact)
			await expect(action.locator('svg')).toBeVisible()
			await expect(action).toHaveAttribute('title', label)
			await expect(action).toHaveCSS('width', '40px')
			await expect(action).toHaveCSS('height', '40px')
		}
		const first = (await button('Отключить • ' + contact).boundingBox())!
		const second = (await button('Изменить • ' + contact).boundingBox())!
		expect(
			Math.max(second.x - first.x - first.width, second.y - first.y - first.height)
		).toBeGreaterThanOrEqual(10)
		await button('Отключить • ' + contact).click()
		await dialog.getByRole('button', { name: 'Отключить' }).click()
		await expect(button('Восстановить • ' + contact).locator('svg')).toBeVisible()
		await button('Восстановить • ' + contact).click()
		await dialog.getByRole('button', { name: 'Восстановить' }).click()
		await expect(button('Изменить • ' + contact)).toBeVisible()
		expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
	})
	await test.step('changing breeds preserves search, document and both scroll positions', async () => {
		const viewport = page.viewportSize()!
		const wide = viewport.width > 720
		if (wide) await page.setViewportSize({ width: 1536, height: 714 })
		for (const tab of ['catalog', 'photos']) {
			await page.goto('/ru/admin?tab=' + tab + '&breed=demo-ru-malt')
			const list = page.locator('.picker>div')
			await expect(list).toBeVisible()
			await page.evaluate(() => document.fonts.ready)
			if (wide) {
				await expect.poll(() => list.evaluate(el => {
					const box = el.getBoundingClientRect()
					const rows = Array.from(el.querySelectorAll('a'), link => link.getBoundingClientRect())
					return {
						height: el.clientHeight,
						rows: rows.filter(row => row.top >= box.top - 0.5 && row.bottom <= box.bottom + 0.5).length,
						next: Math.round(Math.abs(rows[7].top - box.bottom)),
						scroll: el.scrollTop,
					}
				}), { timeout: 3000 }).toEqual({ height: 336, rows: 7, next: 0, scroll: 0 })
				await expect(page.locator('.panel-card').filter({ has: list })).toBeInViewport({ ratio: 1 })
				expect(await page.locator('.picker input').evaluate((input: HTMLInputElement) => {
					const style = getComputedStyle(input)
					const context = document.createElement('canvas').getContext('2d')!
					context.font = style.font
					return context.measureText(input.placeholder).width + parseFloat(style.paddingLeft) +
						parseFloat(style.paddingRight) <= input.clientWidth
				})).toBe(true)
			}
			const last = list.locator('a').last()
			await last.scrollIntoViewIfNeeded()
			const state = () =>
				list.evaluate(el => [performance.timeOrigin, el.scrollTop, Math.round(scrollY)])
			const before = await state()
			expect(before[1]).toBeGreaterThan(0)
			await last.click()
			await expect(last).toHaveAttribute('aria-current', 'true')
			await expect.poll(state).toEqual(before)
			const search = page.locator('.picker input')
			await search.fill('мальт')
			const malt = list.getByRole('link', { name: 'Мальтипу', exact: true })
			await malt.click()
			await expect(malt).toHaveAttribute('aria-current', 'true')
			await expect(search).toHaveValue('мальт')
		}
		if (wide) await page.setViewportSize(viewport)
		await page.getByRole('link', { name: 'Породы и цены' }).click()
		await expect(page.locator('.panel-heading h1')).toHaveText('Породы и цены')
		await expect(page.locator('.picker a[aria-current]')).toHaveText('Мальтипу')
	})
	await test.step('decimal time and weight, zero price, validation and double submit', async () => {
		await page.goto('/ru/admin?breed=' + breedId)
		await expect(page.locator('.picker')).toBeVisible()
		expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
		if (process.env.PANEL_PREVIEW)
			await page.screenshot({ path: '../.local-run/admin-' + page.viewportSize()?.width + '.png' })
		await expect(page.locator('.columns')).not.toContainText(/· (RU|EN)\b/)
		await button('Добавить цену').click()
		if (process.env.PANEL_PREVIEW) {
			await expect(dialog).toBeVisible()
			await page.screenshot({ path: '../.local-run/form-' + page.viewportSize()?.width + '.png' })
		}
		const procedure = dialog.getByRole('combobox', { name: 'Процедура' })
		await procedure.click()
		await expect(page.getByRole('listbox')).toBeVisible()
		await page.keyboard.press('Escape')
		await expect(page.getByRole('listbox')).toHaveCount(0)
		await expect(procedure).toBeFocused()
		await procedure.click()
		await page.getByRole('option', { name: 'Услуга ' + name, exact: true }).click()
		await expect(dialog).toBeInViewport()
		expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
		const appearance = (el: HTMLElement) => {
			const style = getComputedStyle(el)
			return [style.borderRadius, style.fontSize, style.backgroundColor, style.minHeight]
		}
		expect(await procedure.evaluate(appearance)).toEqual(await field('price').evaluate(appearance))
		const bounds = await field('price').boundingBox()
		for (const name of ['Уменьшить — Цена', 'Увеличить — Цена']) {
			const icon = await button(name).locator('svg').boundingBox()
			expect(Math.abs(icon!.y + icon!.height / 2 - bounds!.y - bounds!.height / 2)).toBeLessThan(1)
		}
		for (const label of await dialog.locator('label').all())
			await expect(label).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
		await field('weight').fill('1.5')
		await field('time').fill('30.5')
		await field('price').fill('1e3')
		await button('Сохранить').click()
		await expect(dialog.getByRole('alert')).toContainText('экспоненты')
		await field('price').fill('100')
		await field('maxWeight').fill('1')
		await button('Сохранить').click()
		await expect(dialog.getByRole('alert')).toContainText('Верхняя граница веса')
		await field('maxWeight').fill('6')
		await dialog.getByRole('combobox', { name: 'Тип цены' }).click()
		await page.locator('[role=option][data-option="true"]').click()
		await field('billingMinutes').fill('15')
		await field('price').fill('1')
		await button('Уменьшить — Цена').click()
		await expect(field('price')).toHaveValue('0')
		const booking = field('bookingUrl')
		const preview = dialog.getByRole('link', { name: /Проверить ссылку/ })
		await booking.fill('https://dkd.su/123/s/456')
		await button('Сохранить').click()
		await expect(dialog.getByRole('alert')).toContainText('Вставьте ссылку')
		await expect(preview).toHaveCount(0)
		await booking.fill('https://dikidi.app/544725?p=3.pi-po-ss-sd&o=2&s=8767722&rl=0_0')
		await expect(preview).toHaveAttribute('href', 'https://dkd.su/544725/s/8767722')
		let requests = 0
		page.on('request', request => {
			if (request.method() === 'POST' && request.headers()['next-action']) requests++
		})
		await dialog.locator('form').evaluate(form => {
			if (!(form instanceof HTMLFormElement)) throw new Error('Missing editor form')
			form.requestSubmit()
			form.requestSubmit()
		})
		await expect(dialog).toHaveCount(0)
		expect(requests).toBe(1)
		await expect(page.locator('.columns')).toContainText('от 0 ₽ за 15 мин')
		await page.reload()
		await button(/^Изменение цены/).click()
		await expect(field('weight')).toHaveValue('1.5')
		await expect(field('time')).toHaveValue('30.5')
		await expect(booking).toHaveValue('https://dkd.su/544725/s/8767722')
		const viewport = page.viewportSize()!
		await page.setViewportSize({ width: viewport.width, height: 560 })
		const period = field('billingMinutes')
		await expect(period).toHaveValue('15')
		await expect(field('maxWeight')).toHaveValue('6')
		await period.evaluate(el => el.scrollIntoView({ block: 'end', behavior: 'instant' }))
		await expect(period).toBeInViewport({ ratio: 1 })
		const footer = button('Сохранить').locator('..')
		const actions = (await footer.boundingBox())!
		const rect = (await period.boundingBox())!
		expect(rect.y + rect.height).toBeLessThanOrEqual(actions.y + 1)
		await button('Увеличить — Период оплаты, мин').focus()
		await page.keyboard.press('Tab')
		await expect(booking).toBeFocused()
		await page.keyboard.press('Tab')
		await expect(preview).toBeFocused()
		await page.keyboard.press('Tab')
		await expect(button('Сохранить')).toBeFocused()
		await field('weight').scrollIntoViewIfNeeded()
		await expect(button('Сохранить')).toBeInViewport({ ratio: 1 })
		await page.setViewportSize(viewport)
		await field('billingMinutes').clear()
		await dialog.getByRole('combobox', { name: 'Тип цены' }).click()
		await page.locator('[role=option][data-option="false"]').click()
		await field('maxWeight').clear()
		await booking.clear()
		await expect(preview).toHaveCount(0)
		await save()
		await expect(page.locator('.columns')).not.toContainText('от 0 ₽ за 15 мин')
		const guest = await page.context().newPage()
		await guest.goto('/ru?breed=' + breedId)
		await guest.locator('.tariff').click()
		await expect(guest.locator('#go')).toHaveAttribute('href', 'https://dikidi.ru/mamagroom?p=1.pi-po')
		await expect(guest.locator('#visit small')).toContainText('выберите услугу')
		await guest.close()
		await button(/^Удалить • цены/).click()
		await button(/^Восстановить • цены/).click()
		await button(/^Изменение цены/).click()
		await expect(field('billingMinutes')).toHaveValue('')
		await expect(field('priceFrom')).toHaveValue('false')
		await expect(field('maxWeight')).toHaveValue('')
		await expect(booking).toHaveValue('')
		await booking.fill('https://dkd.su/544725/s/17155521')
		await save()
	})

	await test.step('upload both images and see them in a guest API read', async () => {
		await page.goto('/ru/admin?tab=photos&breed=' + breedId)
		await expect(page.locator('[data-preview]')).toHaveCount(0)
		await expect(page.getByText('Для этой породы пока нет фотографий.')).toHaveCount(0)
		await expect(page.locator('[name=workTitle], [name=workTitleEn]')).toHaveCount(0)
		await expect(page.getByText('Краткие правила стрижки')).toHaveCount(2)
		await page.locator('[name=workText]').fill(name)
		await page.locator('[name=workTextEn]').fill('English ' + name)
		const saved = page.getByText('Данные успешно сохранены', { exact: true })
		await expect(saved).toHaveCount(0)
		await button('Сохранить').click()
		await expect(saved).toBeVisible()
		await expect(page.locator('[name=workText]')).toHaveValue(name)
		await expect.poll(async () => (await (await page.request.get(
			'http://localhost:8080/api/breeds/' + breedId
		)).json()).workText).toBe(name)
		await page.reload()
		await expect(page.locator('[name=workTextEn]')).toHaveValue('English ' + name)
		const select = (field: string, buffer: Buffer) =>
			page.locator('input[name=' + field + ']').setInputFiles({
				name: field + '.png', mimeType: 'image/png', buffer,
			})
		const thumbs = page.locator('.work-editor label img')
		await select('before', Buffer.from('broken'))
		await expect(page.locator('.work-editor [role=alert]')).toBeVisible()
		await select('before', Buffer.from(image, 'base64'))
		await expect(thumbs).toHaveCount(1)
		await expect(dialog).toHaveCount(0)
		await button('Сохранить').click()
		await expect(page.locator('.work-editor [role=alert]')).toContainText('оба фото')
		await expect(saved).toHaveCount(0)
		for (const side of ['before', 'after']) {
			const bytes = await page.evaluate(vertical => {
				const c = document.createElement('canvas')
				c.width = vertical ? 300 : 600
				c.height = vertical ? 600 : 300
				const ctx = c.getContext('2d')!
				ctx.fillStyle = '#234'
				ctx.fillRect(0, 0, c.width, c.height)
				ctx.fillStyle = '#fff'
				ctx.fillRect(0, 0, 300, 300)
				return c.toDataURL().split(',')[1]
			}, side === 'before')
			const file = Buffer.from(bytes, 'base64')
			if (side === 'before') {
				await select(side, file)
				await expect(dialog).toBeVisible()
				await page.keyboard.press('Escape')
				await expect(dialog).toHaveCount(0)
				await expect(thumbs).toHaveCount(1)
			}
			await select(side, file)
			await expect(dialog).toBeVisible()
			const canvas = dialog.locator('canvas')
			const pixels = () => canvas.evaluate(el => (el as HTMLCanvasElement).toDataURL())
			const initial = await pixels()
			await canvas.press(side === 'before' ? 'ArrowUp' : 'ArrowLeft')
			await expect.poll(pixels).not.toEqual(initial)
			await dialog.getByRole('slider').press('ArrowRight')
			await expect(dialog.getByRole('slider')).toHaveValue('101')
			const bounds = (await canvas.boundingBox())!
			expect(bounds.width).toBeCloseTo(bounds.height, 0)
			expect(bounds.x + bounds.width).toBeLessThanOrEqual(page.viewportSize()!.width)
			const x = bounds.x + bounds.width / 2, y = bounds.y + bounds.height / 2
			const previous = await pixels()
			await page.mouse.move(x, y)
			await page.mouse.down()
			await page.mouse.move(x + 40, y + 40, { steps: 4 })
			await page.mouse.up()
			await expect.poll(pixels).not.toEqual(previous)
			await button('Применить').click()
			await expect(dialog).toHaveCount(0)
			await expect(button('Сохранить')).toBeEnabled()
		}
		await expect(thumbs).toHaveCount(2)
		await button('Сохранить').click()
		await expect(saved).toBeVisible()
		async function download(label: string) {
			const downloading = page.waitForEvent('download')
			await button('Скачать «' + label + '»').click()
			const file = await downloading
			expect(file.suggestedFilename()).toContain(label + '.webp')
			expect(await file.failure()).toBeNull()
		}
		const published = page.locator('[data-preview]')
		await expect(published.getByRole('slider')).toHaveValue('22')
		await expect(published.locator('img')).toHaveCount(2)
		await download('До')
		await download('После')
		await expect.poll(() => published.locator('img').first().evaluate(el => (el as HTMLImageElement).naturalWidth)).toBe(297)
		await published.locator('input').press('ArrowLeft')
		await expect(published.locator('input')).toHaveValue('21')
		await expect(page.getByText('Снять с публикации')).toHaveCount(0)
		const originalAfter = await published.locator('img').first().getAttribute('src')
		const originalBefore = await published.locator('img').last().getAttribute('src')
		await select('before', Buffer.from(image, 'base64'))
		await expect(thumbs).toHaveCount(1)
		await button('Сохранить').click()
		await expect(thumbs).toHaveCount(0)
		await expect(published.locator('img').first()).toHaveAttribute('src', originalAfter!)
		await expect(published.locator('img').last()).not.toHaveAttribute('src', originalBefore!)
		await page.locator('[name=workText]').fill('Правила ' + name)
		await button('Сохранить').click()
		await expect.poll(async () => (await (await page.request.get('http://localhost:8080/api/breeds/' + breedId)).json()).workText).toBe('Правила ' + name)
		await page.reload()
		await expect(page.locator('[name=workText]')).toHaveValue('Правила ' + name)
		const data = await (
			await page.request.get('http://localhost:8080/api/breeds/' + breedId)
		).json()
		expect(data.beforeImage).not.toEqual(data.afterImage)
		for (const path of [data.beforeImage, data.afterImage])
			expect((await page.request.get('http://localhost:8080/api' + path)).status()).toBe(200)
		await page.goto('/ru?breed=' + breedId)
		await expect(page.locator('#technique')).toHaveText('Правила ' + name)
		await expect(page.locator('#works figcaption')).not.toContainText('Визуализация')
		await expect(page.locator('#before')).toHaveAttribute(
			'src',
			'http://localhost:8080/api' + data.beforeImage
		)
		await expect(page.locator('#after')).toHaveAttribute(
			'src',
			'http://localhost:8080/api' + data.afterImage
		)
		await expect(page.locator('#result')).toContainText('1,5')
		await expect(page.locator('#result')).toContainText('30,5')
		await page.locator('.tariff').click()
		await expect(page.locator('#go')).toHaveAttribute('href', 'https://dkd.su/544725/s/17155521')
		await page.keyboard.press('Escape')
		await page.locator('header a[hreflang=en]').click()
		await expect(page.locator('#picked h3')).toHaveText('Translated ' + name)
		await expect(page.locator('#result')).toContainText('Service EN ' + name)
		await expect(page.locator('#result')).toContainText('30.5')
		await page.locator('.tariff').click()
		await expect(page.locator('#go')).toHaveAttribute('href', 'https://dkd.su/544725/s/17155521')
		await page.keyboard.press('Escape')
		await expect(page.locator('#result')).toContainText('0 ₽')
		await expect(page.locator('#technique')).toHaveText('English ' + name)
		await expect(page.locator('#before')).toHaveAttribute('src', 'http://localhost:8080/api' + data.beforeImage)
		await page.goto('/ru/admin?tab=photos&breed=demo-ru-malt')
		await download('До')
		await download('После')
		await expect(page.locator('.picker small')).toHaveCount(0)
		for (const [side, label] of [['before', 'До'], ['after', 'После']]) {
			const choose = (await page.locator('input[name=' + side + ']').boundingBox())!
			const downloadBox = (await button('Скачать «' + label + '»').boundingBox())!
			expect(downloadBox.x).toBeGreaterThan(choose.x + choose.width)
			expect(Math.abs(choose.y + choose.height / 2 - downloadBox.y - downloadBox.height / 2)).toBeLessThan(2)
			expect(downloadBox.x + downloadBox.width).toBeLessThanOrEqual(page.viewportSize()!.width)
		}
		if (page.viewportSize()!.width > 1180) {
			const preview = (await published.boundingBox())!
			const first = (await page.locator('input[name=before]').boundingBox())!
			expect(first.x).toBeGreaterThan(preview.x + preview.width)
			expect(Math.abs(first.y - preview.y)).toBeLessThan(3)
		}
		for (const img of await published.locator('img').all())
			await img.evaluate(el => (el as HTMLImageElement).decode())
		await published.getByRole('slider').press('ArrowRight')
		await expect(published.getByRole('slider')).toHaveValue('23')
		const photos = published.locator('div').first()
		const bounds = (await photos.boundingBox())!
		await photos.click({ position: { x: bounds.width / 4, y: bounds.height / 4 } })
		await expect(published.getByRole('slider')).toHaveValue('25')
		await expect(page.locator('#clear-work')).toHaveCount(0)
		await expect(page.locator('[name=workTitle]')).toHaveCount(0)
		await page.goto('/ru/admin?tab=texts')
		await expect(page.locator('.panel-card h2').first()).not.toContainText('RU')
		await expect(page.locator('.texts details')).toHaveCount(11)
		await expect(page.locator('.texts .data-row')).toHaveCount(83)
		const findText = page.getByRole('searchbox', { name: 'Поиск текстов' })
		await findText.fill('мессенджеры')
		for (const [channel, example] of [['Telegram', 'https://t.me/username'], ['WhatsApp', 'https://wa.me/79991234567'], ['MAX', 'https://max.ru/u/…']]) {
			await button('Ссылка на ' + channel).click()
			await expect(field('value')).toHaveAttribute('placeholder', example)
			await expect(field('valueEn')).toHaveCount(0)
			await page.keyboard.press('Escape')
		}
		await button('Ссылка на MAX').click()
		if (!await field('value').inputValue()) {
			const link = 'https://max.ru/u/' + name + '?ref=a%2Fb&ref=studio#Contact'
			await field('value').fill('http://example.test')
			await button('Сохранить').click()
			await expect(dialog.getByRole('alert')).toContainText('https://')
			await field('value').fill(link)
			await save()
			await expect(page.getByText(link, { exact: true })).toBeVisible()
			for (const lang of ['ru', 'en']) {
				await page.goto('/' + lang)
				await expect(page.locator('#contacts [data-messenger=max]')).toHaveAttribute('href', link)
				await page.locator('header .btn').click()
				await expect(page.locator('#visit [data-messenger=max]')).toHaveAttribute('href', link)
				await page.keyboard.press('Escape')
			}
			await page.goto('/ru/admin?tab=texts')
			await findText.fill('Ссылка на MAX')
			await button('Ссылка на MAX').click()
			await expect(field('value')).toHaveValue(link)
			await field('value').clear()
			await save()
			await expect(page.locator('.texts')).toContainText('Кнопка скрыта')
			await page.goto('/ru')
			await expect(page.locator('#contacts')).toBeVisible()
			await expect(page.locator('[data-messenger=max]')).toHaveCount(0)
			await page.goto('/ru/admin?tab=texts')
		} else await page.keyboard.press('Escape')
		if (canCreateNav) {
			await findText.fill('Contact')
			await button('Ссылка на контакты').click()
			await expect(field('value')).toHaveValue('Контакты')
			await expect(field('valueEn')).toHaveValue('Contact')
			await field('value').fill('Связь ' + name.slice(-6))
			await field('valueEn').fill('Call ' + name.slice(-6))
			await save()
			for (const [locale, text] of [['ru', 'Связь '], ['en', 'Call ']]) {
				await page.goto('/' + locale)
				await expect(page.locator('#nav a[href="#contacts"]')).toHaveText(text + name.slice(-6))
			}
			await page.goto('/ru/admin?tab=texts')
		}
		await findText.fill('пломбир')
		await expect(page.locator('.texts details')).toHaveCount(1)
		await findText.clear()
		await button('Вступление').click()
		await expect(field('value')).toBeVisible()
		await expect(field('valueEn')).toBeVisible()
		if (canCreateText) {
			await field('value').fill('Салон ' + name)
			await field('valueEn').fill('Salon ' + name)
			await save()
			await expect(page.getByText('Salon ' + name)).toBeVisible()
			await button('Вступление').click()
			await field('valueEn').fill('Salon ' + name + ' updated')
			await save()
			await page.goto('/ru')
			await expect(page.getByText('Салон ' + name)).toBeVisible()
			await page.goto('/en')
			await expect(page.getByText('Salon ' + name + ' updated')).toBeVisible()
		} else await page.keyboard.press('Escape')
	})
	await test.step('limit editors to grooming rules or the amount, even on a direct account URL', async () => {
		await page.goto('/ru/admin')
		await button('Выйти').click()
		async function signInAs(account: { email: string; password: string }) {
			await expect(button('Войти')).toBeAttached()
			await page.goto('/ru/admin?tab=users&breed=' + breedId)
			await button('Войти').click()
			await field('email').fill(account.email)
			await field('password').fill(account.password)
			await dialog.getByRole('button', { name: 'Войти', exact: true }).click()
			await expect(button('Выйти')).toBeAttached()
		}
		await signInAs(delegates[2])
		await expect(header.locator('nav a')).toHaveText(['До и после'])
		await page.goto('/ru/admin?tab=photos&breed=' + breedId)
		await expect(page.locator('.work-editor input[type=file]')).toHaveCount(0)
		await expect(page.locator('[data-preview]')).toBeVisible()
		const readBreed = async () => (await page.request.get('http://localhost:8080/api/breeds/' + breedId)).json()
		const before = await readBreed()
		await page.locator('[name=workText]').fill('Только правила')
		await page.locator('[name=workTextEn]').fill('Grooming tips')
		await button('Сохранить').click()
		await expect.poll(readBreed).toMatchObject({
			workText: 'Только правила', workTextEn: 'Grooming tips', name,
			beforeImage: before.beforeImage, afterImage: before.afterImage,
		})
		await page.reload()
		await expect(page.locator('[name=workTextEn]')).toHaveValue('Grooming tips')
		await button('Выйти').click()
		await signInAs(delegates[3])
		await expect(header.locator('nav a')).toHaveText(['Породы и цены'])
		await page.goto('/ru/admin?tab=catalog&breed=' + breedId)
		await expect(button(/^Изменение породы/)).toHaveCount(0)
		await expect(button(/^Удалить • цены/)).toHaveCount(0)
		for (const amount of ['42', '0']) {
			await button(/^Изменение цены/).click()
			await expect(dialog.locator('input[name]')).toHaveCount(1)
			await field('price').fill(amount)
			await save()
			await expect.poll(async () => (await (await page.request.get(
				'http://localhost:8080/api/prices?breedId=' + breedId
			)).json())[0].price).toBe(Number(amount))
		}
		await button('Выйти').click()
		await signInAs({ email, password })
	})
	// Hide only our disposable breed through the UI before the direct database cleanup.
	// This expires guest prices and breed caches without a manual refresh button.
	await page.goto('/ru/admin?breed=' + breedId)
	const selected = page.locator('.picker a[aria-current]')
	await expect(selected).toHaveText(name)
	await expect(selected).not.toHaveAttribute('data-deleted')
	await button('Удалить • породы · ' + name).click()
	await expect(button('Восстановить • породы · ' + name)).toBeVisible()
	await expect(selected).toHaveText(name)
	await expect(selected).toHaveAccessibleDescription('Помечена на удаление')
	await expect(page.locator('.columns')).toContainText('Цена скрыта. Сначала восстановите породу.')
	await expect(button(/^Изменение цены/)).toHaveCount(0)
	await expect(selected).toHaveCSS('background-color', 'rgb(251, 224, 218)')
	await expect(selected).not.toHaveCSS('box-shadow', 'none')
	await page.locator('.picker input').fill(name)
	await expect(selected).toBeVisible()
	if (process.env.PANEL_PREVIEW)
		await page.screenshot({path: '../.local-run/marked-' + page.viewportSize()?.width + '.png'})
	await test.step('review staff history and preview retention without deleting records', async () => {
		await page.getByRole('link', { name: 'История', exact: true }).click()
		await expect(page.getByRole('heading', { name: 'Журнал изменений' })).toBeVisible()
		const events = page.locator('main details')
		const query = page.getByPlaceholder('Название или ID')
		await query.fill(removedId)
		await button('Показать').click()
		await expect(events).toHaveCount(2)
		await expect(events.first()).toContainText('Изменение')
		await expect(events.last()).toContainText('Создание')
		if (canCreateText) {
			await query.fill('studio/intro')
			await page.getByPlaceholder('Имя или почта').fill(email)
			await button('Показать').click()
			await expect(events.last()).toContainText('Вступление')
			await expect(events.last()).toContainText('Изменение')
			await events.last().locator('summary').press('Enter')
			await expect(events.last().locator('tbody')).toContainText(defaultIntro)
			await expect(events.last().locator('tbody')).toContainText('Салон ' + name)
		}
		await page.getByPlaceholder('Название или ID').fill(breedId)
		await page.getByPlaceholder('Имя или почта').fill(email)
		await button('Показать').click()
		await expect(events.first()).toContainText('Пометка на удаление')
		await expect(events.first()).toContainText(email)
		await expect(events.first()).toContainText(name)
		await events.first().locator('summary').click()
		await expect(events.first().locator('td')).toHaveText(['Нет', 'Да'])
		await expect(page.locator('section[aria-busy=true]')).toHaveCount(0)
		await button('История объекта').first().click()
		await expect(page.getByText('История объекта · ' + breedId)).toBeVisible()
		await expect(events.last()).toContainText('Создание')
		await expect(page.locator('section[aria-busy=true]')).toHaveCount(0)
		await button('Очистить историю').click()
		await expect(button('Отмена')).toBeVisible()
		await expect(page.getByRole('status').filter({ hasText: /старше года|За последний год/ })).toBeVisible()
		await button('Отмена').click()
		expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
		if (process.env.PANEL_PREVIEW)
			await page.screenshot({path: '../.local-run/history-' + page.viewportSize()?.width + '.png', fullPage: true})
		await button('Сбросить').click()
		await expect(page.getByPlaceholder('Название или ID')).toHaveValue('')
		await page.getByPlaceholder('Имя или почта').fill(email)
		await page.getByRole('combobox', { name: 'Раздел' }).click()
		await page.locator('[role=option][data-option="purge"]').click()
		await button('Показать').click()
		await expect(events).toHaveCount(1)
		await expect(events.first()).toContainText('Тест очистки ' + name)
		await events.first().locator('summary').click()
		const totals = events.first().locator('li')
		await expect(totals).toHaveCount(2)
		expect((await totals.allTextContents()).sort()).toEqual(['Породы · 1', 'Цены · 4'])
	})
	await button('Выйти').click()
	await expect(button('Войти')).toBeAttached()
	for (const [index, account] of delegates.slice(0, 2).entries()) {
		await test.step(index ? 'cleanup without reading events' : 'read history without cleanup', async () => {
			await page.goto('/ru/admin?tab=history')
			await button('Войти').click()
			await field('email').fill(account.email)
			await field('password').fill(account.password)
			await dialog.getByRole('button', { name: 'Войти', exact: true }).click()
			await expect(button('Выйти')).toBeAttached()
			await page.getByRole('link', { name: 'История', exact: true }).click()
			await expect(page.getByRole('heading', { name: 'Журнал изменений' })).toBeVisible()
			await expect(page.getByRole('link', { name: 'Корзина' })).toHaveCount(0)
			if (index === 0) {
				await expect(page.locator('main details').first()).toBeVisible()
				await expect(button('Очистить историю')).toHaveCount(0)
				await expect(page.getByRole('link', { name: 'Пользователи' })).toHaveCount(0)
			} else {
				await expect(page.locator('main details, main form')).toHaveCount(0)
				await button('Очистить историю').click()
				await expect(page.getByRole('status').filter({ hasText: /старше года|За последний год/ })).toBeVisible()
				await button('Отмена').click()
				await expect(page.getByRole('link', { name: 'Пользователи' })).toHaveCount(0)
				if (canCreateText) {
					await page.getByRole('link', { name: 'Тексты', exact: true }).click()
					await expect(button('Вступление')).toHaveCount(0)
					await expect(button('Ссылка на MAX')).toHaveCount(0)
					await button('Сбросить текст · Вступление').click()
					await expect(page.getByRole('group', { name: 'Подтверждение сброса' })).toContainText(defaultIntro)
					await button('Отмена').click()
					await button('Сбросить текст · Вступление').click()
					await button('Вернуть исходный текст').click()
					await expect(button('Сбросить текст · Вступление')).toHaveCount(0)
					await expect(page.locator('.texts')).toContainText(defaultIntro)
				}
			}
			await button('Выйти').click()
			await expect(button('Войти')).toBeAttached()
		})
	}
	expect(browserErrors).toBe(0)
})
