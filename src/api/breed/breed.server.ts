'use server'

import { changeItem, versioned } from '../mutate'
import type { BreedDto } from './breed.api'

export async function postBreed(form: FormData) {
	return changeItem('breed', 'POST', undefined, { name: form.get('name'), nameEn: form.get('nameEn'), type: form.get('type') })
}

export async function putBreed(form: FormData, data: BreedDto) {
	return changeItem('breed', 'PUT', data?.id, versioned({
		name: form.get('name') ?? data.name,
		nameEn: form.get('nameEn') ?? data.nameEn,
		type: form.get('type') ?? data.type,
	}, data.updatedAt))
}

export async function deleteBreed(id: string, expectedUpdatedAt: string) {
	return changeItem('breed', 'DELETE', id, { expectedUpdatedAt })
}

export async function recoverBreed(data: BreedDto) {
	return changeItem('breed', 'PUT', data?.id, { expectedUpdatedAt: data.updatedAt }, true)
}
