'use server'
import { editRoles } from '../user/user.types'
import { mutate } from '../mutate'
import { httpError } from '../result'

export async function saveWork(id: string, version: string, form: FormData) {
	if (typeof id !== 'string' || !/^[a-zA-Z0-9_-]+$/.test(id) || !version || !(form instanceof FormData)) return httpError(400)
	const path = 'breeds/' + id + '/work'
	const data = new FormData()
	data.set('expectedUpdatedAt', version)
	for (const key of ['workText', 'workTextEn', 'before', 'after']) {
		const value = form.get(key)
		if (value !== null) data.set(key, value)
	}
	return mutate(path, 'PUT', data, editRoles.work, ['breeds'])
}
