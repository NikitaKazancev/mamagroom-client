'use server'

import { authApi } from './auth.api'
import { getToken, removeToken, setToken } from '@/utils/cookies/cookies-server.api'
import { httpError, type ActionResult } from '../result'

export async function login(formData: FormData): Promise<ActionResult> {
	const email = formData.get('email')
	const password = formData.get('password')
	if (typeof email !== 'string' || typeof password !== 'string') return httpError(400)
	const result = await authApi.login({
		email, password,
		recaptchaToken: formData.get('g-recaptcha-response')?.toString(),
	})
	if (!result.ok) return result
	await setToken(result.data.token)
	return { ok: true, status: result.status, data: null }
}

export async function logout(): Promise<ActionResult> {
	const token = await getToken()
	try {
		if (token) {
			const result = await authApi.logout(token)
			if (!result.ok && result.status !== 401) return result
		}
		return { ok: true, status: 204, data: null }
	} finally {
		await removeToken()
	}
}

export async function clearRevokedSession() {
	if (!await getToken()) return
	const session = await authApi.me()
	if (!session.ok && session.status === 401) await removeToken()
}
