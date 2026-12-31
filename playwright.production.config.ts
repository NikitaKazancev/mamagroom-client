import { defineConfig } from '@playwright/test'
import config from './playwright.config'

export default defineConfig({
	...config,
	testMatch: 'public.spec.ts',
	use: { ...config.use, baseURL: 'https://mamagroom.ru' },
})
