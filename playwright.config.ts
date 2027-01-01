import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
	testDir: './tests',
	workers: 1,
	timeout: 120_000,
	expect: { timeout: 20_000 },
	reporter: 'list',
	use: {
		baseURL: 'http://localhost',
		locale: 'ru-RU',
		screenshot: 'only-on-failure',
		actionTimeout: 15_000,
		navigationTimeout: 75_000,
	},
	projects: [
		{ name: 'desktop', use: { channel: 'chrome', viewport: { width: 1440, height: 900 } } },
		{ name: 'mobile', use: { channel: 'chrome', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
		...(process.env.PLAYWRIGHT_WEBKIT === '1'
			? [{ name: 'webkit', use: { ...devices['iPhone 13'], browserName: 'webkit' as const } }]
			: []),
	],
})
