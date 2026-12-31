import 'server-only'
import { cache } from 'react'
import { getLocale } from 'next-intl/server'
import { authApi } from '@/api/auth/auth.api'
import { generateRoles } from '@/utils/auth/auth'
import { hasLocale } from 'next-intl'
import { routing } from '@/i18n/routing'

export const getSession = cache(async () => {
	const result = await authApi.me()
	return result.ok ? result.data : null
})

export const getRoles = cache(async () => generateRoles((await getSession())?.roles ?? []))

export const getLanguage = cache(async () => {
	const locale = await getLocale()
	return hasLocale(routing.locales, locale) ? locale : routing.defaultLocale
})
