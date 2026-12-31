'use server'

import { mutate } from '../mutate'
import { httpError } from '../result'
import { EXTERNAL_PATHS } from './file.api'

export async function postFile(formData: FormData) {
	const path = formData.get('path')
	const image = formData.get('file')
	if (
		!Object.values(EXTERNAL_PATHS).some(allowed => allowed === path) ||
		!image || typeof image === 'string' || !image.size
	) return httpError(400)
	const body = new FormData()
	body.set('file', image)
	return mutate('files/' + path, 'POST', body, 'filePostPut', ['files'])
}
