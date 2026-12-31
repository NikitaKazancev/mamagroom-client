'use server'

import { expireTags } from './cache-sync'
import { authApi } from './auth/auth.api'
import { resources } from './request'
import { httpError, type ActionResult } from './result'

export async function revalidateAllTags(): Promise<ActionResult> {
	const session = await authApi.me()
	if (!session.ok) return session
	if (!session.data.roles.length) return httpError(403)
	if (!await expireTags(resources)) return httpError(503)
	return { ok: true, status: 204, data: null }
}
