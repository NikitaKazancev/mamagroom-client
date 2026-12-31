'use server'

import { changeItem, versioned } from '../mutate'
import type { VacancyDto } from './vacancy.api'

export async function postVacancy(form: FormData, data: VacancyDto) {
	return changeItem('vacancy', 'POST', undefined, { language: data.language, name: form.get('name'), description: form.get('description'), link: form.get('link') })
}

export async function putVacancy(form: FormData, data: VacancyDto) {
	return changeItem('vacancy', 'PUT', data?.id, versioned({ language: data.language, name: form.get('name'), description: form.get('description'), link: form.get('link') }, data.updatedAt))
}

export async function deleteVacancy(id: string) {
	return changeItem('vacancy', 'DELETE', id)
}

export async function recoverVacancy(data: VacancyDto) {
	return changeItem('vacancy', 'PUT', data?.id, { expectedUpdatedAt: data.updatedAt }, true)
}
