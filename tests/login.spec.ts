import { test, expect } from '@playwright/test'

// Local, disposable account only. The production config excludes this file.
test.use({ screenshot: 'off', trace: 'off', video: 'off' })

test('session survives reload and ends on logout', async ({ page, baseURL, isMobile }) => {
	const email = process.env.E2E_LOCAL_EMAIL
	const password = process.env.E2E_LOCAL_PASSWORD
	test.skip(isMobile || !email || !password, 'Needs local test credentials')
	expect(baseURL).toBe('http://localhost')
	await page.goto('/ru', { waitUntil: 'domcontentloaded' })
	await page.locator('aside[role=alert] [data-decline]').click()
	expect(new URL(page.url()).origin).toBe(baseURL)
	const login = page.getByRole('button', { name: 'Авторизация' })
	await login.locator('svg').click()
	await page.locator('input[name="email"]').fill(email!)
	await page.locator('input[name="password"]').fill(password!)
	await page.getByRole('button', { name: 'Войти', exact: true }).click()
	const logout = page.getByRole('button', { name: 'Выйти' })
	await expect(logout).toBeAttached()
	await expect(page.locator('input[name=password]')).toBeHidden()
	await page.reload()
	await expect(logout).toBeAttached()
	const fullAccess = process.env.E2E_LOCAL_FULL_ACCESS === '1'
	const canReadUsers = fullAccess || process.env.E2E_LOCAL_USER_GET === '1'
	const refresh = page.getByRole('button', { name: 'Обновить кэш' })
	await expect(refresh).toHaveCount(canReadUsers ? 1 : 0)
	if (canReadUsers) {
		const action = page.waitForResponse(response => response.request().method() === 'POST' && response.url() === baseURL + '/ru')
		await refresh.locator('svg').click()
		expect((await action).ok()).toBe(true)
		await expect(refresh).toBeEnabled()
		await expect(page.getByRole('alert').filter({ hasText: 'Ошибка' })).toHaveCount(0)
	}
	const users = await page.goto('/ru/users')
	expect(users?.status()).toBe(canReadUsers ? 200 : 404)
	if (canReadUsers) {
		await expect(page.locator('table tbody')).toContainText(email!)
	} else {
		await expect(page.locator('table')).toHaveCount(0)
	}
	await page.goto('/ru/dogs')
	const add = page.getByRole('button', { name: 'Добавление породы' })
	await expect(add).toHaveCount(fullAccess ? 1 : 0)
	if (fullAccess) {
		await expect(page.getByRole('button', { name: 'Добавление процедуры' })).toBeVisible()
		const fixture = process.env.E2E_LOCAL_BREED
		if (fixture && /^e2e-[a-f0-9-]{36}$/.test(fixture)) {
			const row = page.getByRole('link', { name: fixture, exact: true }).locator('..')
			const edit = row.getByRole('button', { name: 'Изменение породы' })
			await edit.click()
			const field = page.locator('input[name=name]')
			const save = page.getByRole('button', { name: 'Сохранить', exact: true })
			const duplicate = fixture + '-existing'
			await field.fill(duplicate)
			await save.click()
			await expect(page.getByText('Данные уже существуют', { exact: false })).toBeVisible()
			await expect(field).toHaveValue(duplicate)
			await field.fill(fixture + '-updated')
			await save.click()
			await expect(field).toBeHidden()
			await page.reload()
			await expect(page.getByRole('link', { name: fixture + '-updated', exact: true })).toBeVisible()
		}
	}
	await page.goto('/ru')
	await logout.locator('svg').click()
	await expect(login).toBeAttached()
	await page.reload()
	await expect(login).toBeAttached()
	await expect(logout).toHaveCount(0)
})
