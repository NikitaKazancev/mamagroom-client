import { defineConfig } from '@playwright/test'

export default defineConfig({
	testDir: './tests',
	workers: 1,
	timeout: 120_000,
	expect: { timeout: 20_000 },
	reporter: 'list',
	use: {
		baseURL: 'http://localhost',
		channel: 'chrome',
		locale: 'ru-RU',
		screenshot: 'only-on-failure',
		actionTimeout: 15_000,
		navigationTimeout: 75_000,
	},
	projects: [
		{ name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
		{ name: 'mobile', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
	],
})
