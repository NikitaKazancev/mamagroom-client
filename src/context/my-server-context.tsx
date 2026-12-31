import 'server-only'
import { SERVER_URL } from '@/api/url'
import type { Role } from '@/api/user/user.types'
import { Language } from '@/i18n/types'
import { generateRoles } from '@/utils/auth/auth'
import { getToken } from '@/utils/cookies/cookies-server.api'
import { getLocale } from 'next-intl/server'
import { cache } from 'react'

export const getSession = cache(async () => {
	const token = await getToken()
	if (!token) return null
	try {
		const response = await fetch(SERVER_URL + '/auth/me', {
			headers: { Authorization: 'Bearer ' + token },
			cache: 'no-store',
			signal: AbortSignal.timeout(5000),
		})
		if (!response.ok) return null
		const user = await response.json()
		if (typeof user.id !== 'string' || !Array.isArray(user.roles)) return null
		return { id: user.id as string, roles: user.roles as Role[] }
	} catch {
		return null
	}
})

export const getRoles = cache(async () => generateRoles((await getSession())?.roles ?? []))
export const getLanguage = cache(getLocale) as () => Promise<Language>
