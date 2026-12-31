'use server'

import { updateTag } from 'next/cache'
import { authApi } from './auth/auth.api'
import { resources } from './request'
import { httpError, type ActionResult } from './result'

export async function revalidateAllTags(): Promise<ActionResult> {
	const session = await authApi.me()
	if (!session.ok) return session
	if (!session.data.roles.length) return httpError(403)
	resources.forEach(tag => updateTag(tag))
	return { ok: true, status: 204, data: null }
}
