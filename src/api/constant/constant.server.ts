'use server'

import { getToken } from '@/utils/cookies/cookies-server.api'
import { revalidateTag } from 'next/cache'
import { REVALIDATE_TAGS } from '../request'
import { SERVER_URL } from '../url'
import type { ConstantDto } from './constant.types'

export async function saveConstant(formData: FormData, initial: ConstantDto) {
	const token = getToken()
	if (!token) return 401
	const value = formData.get('value')
	if (typeof value !== 'string' || !value.trim() || !initial?.language)
		return 400
	const { language, type, name } = initial
	let response: Response
	try {
		response = await fetch(SERVER_URL + '/constants', {
			method: initial.create ? 'POST' : 'PUT',
			headers: {
				Authorization: 'Bearer ' + token,
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({ language, type, name, value }),
			cache: 'no-store',
			signal: AbortSignal.timeout(15000),
		})
	} catch {
		return 503
	}
	if (response.ok || response.status === 409 || response.status === 404)
		revalidateTag(REVALIDATE_TAGS.constants)
	return response.status
}
