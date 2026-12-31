'use server'

import { authApi } from './auth.api'
import { removeToken, setToken } from '@/utils/cookies/cookies-server.api'

export const login = async (formData: FormData) => {
	const email = formData.get('email')
	const password = formData.get('password')
	if (typeof email !== 'string' || typeof password !== 'string') return false
	const data = await authApi.login({
		email, password,
		recaptchaToken: formData.get('g-recaptcha-response')?.toString(),
	})
	if (!data?.token) return false
	await setToken(data.token)
	return true
}

export const logout = async () => {
	try {
		await authApi.logout()
	} finally {
		await removeToken()
	}
}
