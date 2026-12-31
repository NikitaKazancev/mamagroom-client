'use server'

import { changeItem, versioned } from '../mutate'
import type { BreedDto } from './breed.api'

export async function postBreed(form: FormData, data: BreedDto) {
	return changeItem('breed', 'POST', undefined, { language: data.language, name: form.get('name'), type: form.get('type') })
}

export async function putBreed(form: FormData, data: BreedDto) {
	return changeItem('breed', 'PUT', data?.id, versioned({ language: data.language, name: form.get('name'), type: form.get('type') }, data.updatedAt))
}

export async function deleteBreed(id: string) {
	return changeItem('breed', 'DELETE', id)
}

export async function recoverBreed(data: BreedDto) {
	return changeItem('breed', 'PUT', data?.id, { expectedUpdatedAt: data.updatedAt }, true)
}
