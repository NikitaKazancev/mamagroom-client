'use server'

import { revalidateTag } from 'next/cache'
import { getToken } from '@/utils/cookies/cookies-server.api'
import { REVALIDATE_TAGS } from '../request'
import { SERVER_URL } from '../url'
import { EXTERNAL_PATHS } from './file.api'

export const postFile = async (formData: FormData) => {
	const path = formData.get('path')
	const image = formData.get('file')
	if (
		!Object.values(EXTERNAL_PATHS).some(allowed => allowed === path) ||
		!image ||
		typeof image === 'string' ||
		!image.size
	)
		return 400
	const token = getToken()
	if (!token) return 401
	const body = new FormData()
	body.set('file', image)
	let response: Response
	try {
		response = await fetch(SERVER_URL + '/files/' + path, {
			method: 'POST',
			headers: { Authorization: 'Bearer ' + token },
			body,
			cache: 'no-store',
			signal: AbortSignal.timeout(20000),
		})
	} catch {
		return 503
	}
	if (response.ok) revalidateTag(REVALIDATE_TAGS.files)
	return response.status
}
