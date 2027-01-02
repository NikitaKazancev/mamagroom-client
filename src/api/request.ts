import 'server-only'
import { sessionSchema } from './auth/session-schema'
import { cache } from 'react'
import type { ZodType } from 'zod'
import { getToken } from '@/utils/cookies/cookies-server.api'
import { SERVER_URL } from './url'
import { send } from './transport'
import { httpError, type ApiResult } from './result'

export const resources = ['breeds','constants','files','prices','procedures'] as const
export type Resource = (typeof resources)[number]
type Query = Record<string, string | number | boolean | undefined>
type Scope = 'public' | 'catalog' | 'private' | 'anonymous'

const base = (process.env.INTERNAL_API_URL || SERVER_URL).replace(/\/+$/, '')
const guestBase = (process.env.PUBLIC_READ_API_URL || base).replace(/\/+$/, '')

export function apiUrl(path: string, query?: Query) {
	const params = new URLSearchParams()
	for (const [key, value] of Object.entries(query ?? {})) {
		if (value !== undefined) params.set(key, String(value))
	}
	return base + '/' + path + (params.size ? '?' + params : '')
}

// React cache is scoped to the current render. Only tagged guest reads use the Next Data Cache.
const readOnce = cache(async function readOnce<T>(
	url: string,
	schema: ZodType<T>,
	scope: Scope,
	tag?: Resource
): Promise<ApiResult<T>> {
	let cookie = scope === 'anonymous' ? undefined : await getToken()
	if (cookie && (scope === 'catalog' || scope === 'public')) {
		const session = await sessionRead()
		if (!session.ok && session.status === 401) cookie = undefined
		else if (!session.ok) return send(url, {}, schema)
	}
	if (scope === 'private' && !cookie) return httpError(401)
	const token = scope === 'private' || scope === 'catalog' ? cookie : undefined
	// Only anonymous, tagged reads may use the internal service. Never forward a user token there.
	const target = !cookie && tag ? guestBase + url.slice(base.length) : url
	const result = await send(target, {
		token,
		tag: cookie || scope === 'private' ? undefined : tag,
		timeout: scope === 'private' ? 5000 : 15000,
	}, schema)
	// Retry only a guest GET against a different origin, without credentials.
	if (scope === 'anonymous' && url === apiUrl('constants/studio') && target !== url && !result.ok &&
		(result.kind !== 'http' || result.status >= 500)) {
		return send(url, { timeout: 5000 }, schema)
	}
	// An invalid 200 may already be in the Next fetch cache. Bypass it once.
	if (!cookie && tag && !result.ok && result.status === 200 && result.kind === 'invalid-response') {
		return send(target, {}, schema)
	}
	// Retry only a catalog GET with an expired session, without credentials or caching.
	if (!result.ok && result.status === 401 && token && scope === 'catalog') {
		return send(url, {}, schema)
	}
	return result
})

export const sessionRead = cache(() => readOnce(apiUrl('auth/me'), sessionSchema, 'private'))

type Endpoint = Resource | 'constants/studio' | 'auth/me' | 'users' | `breeds/${string}`

export function readApi<T>(
	path: Endpoint,
	schema: ZodType<T>,
	scope: Scope,
	query?: Query
) {
	const tag = resources.find(resource => path === resource || path.startsWith(resource + '/'))
	return readOnce(apiUrl(path, query), schema, scope, tag)
}

export function requireData<T>(result: ApiResult<T>): T {
	if (!result.ok) throw new Error('API read failed (' + result.kind + ', ' + result.status + ')')
	return result.data
}
