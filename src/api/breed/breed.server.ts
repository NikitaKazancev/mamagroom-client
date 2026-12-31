'use server'

import { changeItem } from '../mutate'
import type { BreedDto } from './breed.api'

export async function postBreed(form: FormData, data: BreedDto) {
	return changeItem('breed', 'POST', undefined, { ...data, ...Object.fromEntries(form) })
}

export async function putBreed(form: FormData, data: BreedDto) {
	return changeItem('breed', 'PUT', data?.id, { ...data, ...Object.fromEntries(form) })
}

export async function deleteBreed(id: string) {
	return changeItem('breed', 'DELETE', id)
}

export async function recoverBreed(data: BreedDto) {
	return changeItem('breed', 'PUT', data?.id, { ...data, isDeleted: false })
}
