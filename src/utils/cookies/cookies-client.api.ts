'use client'

import Cookies from 'js-cookie'
import { COOKIES } from './cookies.general'

export const setCookie = async (
	cookieName: COOKIES,
	value: string,
	expires: number = 365
) => {
	Cookies.set(cookieName, value, {
		domain: process.env.NEXT_PUBLIC_DOMAIN,
		expires,
		sameSite: 'lax',
	})
}
