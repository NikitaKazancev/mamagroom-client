'use server'

import { changeItem, versioned } from '../mutate'
import type { ValueDto } from './values.api'

export async function postValue(form: FormData) {
	if (form.get('order') === '') form.delete('order')
	return changeItem('value', 'POST', undefined, form)
}

export async function putValue(form: FormData, data: ValueDto) {
	return changeItem('value', 'PUT', data?.id, versioned(form, data.updatedAt))
}

export async function deleteValue(id: string) {
	return changeItem('value', 'DELETE', id)
}

export async function recoverValue(data: ValueDto) {
	return changeItem('value', 'PUT', data?.id, { expectedUpdatedAt: data.updatedAt }, true)
}
