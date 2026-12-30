import 'server-only'
import { cookies } from 'next/headers'
import { COOKIES } from './cookies.general'

export const getCookie = (key: COOKIES) => cookies().get(key)?.value
export const getToken = () => getCookie(COOKIES.token)
export const setToken = (token: string) => {
	cookies().set(COOKIES.token, token, {
		httpOnly: true,
		secure: process.env.NODE_ENV === 'production',
		sameSite: 'lax',
		path: '/',
		maxAge: 7 * 86400,
	})
}
export const removeToken = () => cookies().delete(COOKIES.token)
