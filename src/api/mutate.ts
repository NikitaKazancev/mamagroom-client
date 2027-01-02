import 'server-only'
import { expireTags } from './cache-sync'
import { generateRoles } from '@/utils/auth/auth'
import { getToken } from '@/utils/cookies/cookies-server.api'
import { authApi } from './auth/auth.api'
import { apiUrl, type Resource } from './request'
import { httpError, type ActionResult } from './result'
import { send } from './transport'
import { editRoles, type Role } from './user/user.types'

type Method = 'POST' | 'PUT' | 'DELETE'

// Preserve the session read failure. Only an authenticated user can lack a permission.
export async function access(role: Role | Role[]) {
	const session = await authApi.me()
	if (!session.ok) return session
	const granted = generateRoles(session.data.roles)
	if (!(Array.isArray(role) ? role.some(key => granted[key]) : granted[role])) return httpError(403)
	const token = await getToken()
	return token || httpError(401)
}

// Each action fixes its own endpoint, permission and cache dependencies.
export async function mutate(
	path: string,
	method: Method,
	body: object | undefined,
	role: Role | Role[],
	tags: Resource[],
	purgeRevision?: string
): Promise<ActionResult> {
	const token = await access(role)
	if (typeof token !== 'string') return token
	const result = await send(apiUrl(path), {
		method, token, body, purgeRevision, timeout: body instanceof FormData ? 20000 : 15000,
	})
	if (tags.length && !result.ok && (result.kind !== 'http' || result.status >= 500)) {
		// A lost response cannot tell us whether the transaction committed. Never replay a write.
		await expireTags(tags).catch(() => false)
	}
	if (tags.length && result.ok && !await expireTags(tags)) return { ...result, cacheIncomplete: true }
	return result
}

const catalog = {
	breed: 'breeds',
	price: 'prices',
	procedure: 'procedures',
} as const satisfies Record<string, Resource>


export function versioned(body: object, expectedUpdatedAt?: string) {
	if (!expectedUpdatedAt) throw new Error('Missing record version')
	if (body instanceof FormData) {
		body.set('expectedUpdatedAt', expectedUpdatedAt)
		return body
	}
	return { ...body, expectedUpdatedAt }
}

export function changeItem(
	entity: keyof typeof catalog,
	method: Method,
	id?: string,
	body?: object,
	restore = false
): Promise<ActionResult> {
	const resource = catalog[entity]
	let path: string = resource
	if (method !== 'POST') {
		if (typeof id !== 'string' || !id.trim() || id === '.' || id === '..')
			return Promise.resolve(httpError(400))
		path += '/' + encodeURIComponent(id) + (restore ? '/restore' : '')
	}
	if (method === 'DELETE') {
		if (!body || !('expectedUpdatedAt' in body) || typeof body.expectedUpdatedAt !== 'string' || !body.expectedUpdatedAt)
			return Promise.resolve(httpError(400))
		path += '?' + new URLSearchParams({ expectedUpdatedAt: body.expectedUpdatedAt })
		body = undefined
	}
	const tags: Resource[] = [resource]
	if (entity === 'breed' || entity === 'procedure') tags.push('prices')
	const required: Role | Role[] = method === 'POST' ? `${entity}Post`
		: method === 'DELETE' ? `${entity}Delete`
		: restore ? `${entity}Restore` : editRoles[entity]
	return mutate(path, method, body, required, tags)
}
