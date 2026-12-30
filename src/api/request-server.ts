'use server'

import { getToken } from '@/utils/cookies/cookies-server.api'
import { jwtVerify } from 'jose'
import { revalidateTag } from 'next/cache'
import { REVALIDATE_TAGS } from './request'

export const revalidateAllTags = async () => {
	const token = await getToken()
	const secret = process.env.JWT_SECRET
	if (!token || !secret) return false

	const session = await jwtVerify(token, new TextEncoder().encode(secret), {
		algorithms: ['HS256'],
	}).catch(() => null)
	if (!session) return false

	Object.values(REVALIDATE_TAGS).forEach(tag => revalidateTag(tag))
	return true
}
