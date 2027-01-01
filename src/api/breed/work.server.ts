'use server'
import { mutate } from '../mutate'
import { httpError } from '../result'

export async function saveWork(id: string, version: string, form: FormData | null) {
	if (typeof id !== 'string' || !/^[a-zA-Z0-9_-]+$/.test(id) || !version) return httpError(400)
	const path = 'breeds/' + id + '/work'
	if (form === null)
		return mutate(path + '/clear', 'PUT', { expectedUpdatedAt: version }, 'breedPut', ['breeds'])
	const data = new FormData()
	data.set('expectedUpdatedAt', version)
	for (const key of ['workTitle', 'workText', 'workTitleEn', 'workTextEn', 'before', 'after']) {
		const value = form.get(key)
		if (value !== null) data.set(key, value)
	}
	return mutate(path, 'PUT', data, 'breedPut', ['breeds'])
}
