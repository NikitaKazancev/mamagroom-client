'use server'

import { changeItem } from '../mutate'
import type { VacancyDto } from './vacancy.api'

export async function postVacancy(form: FormData, data: VacancyDto) {
	return changeItem('vacancy', 'POST', undefined, { ...data, ...Object.fromEntries(form) })
}

export async function putVacancy(form: FormData, data: VacancyDto) {
	return changeItem('vacancy', 'PUT', data?.id, { ...data, ...Object.fromEntries(form) })
}

export async function deleteVacancy(id: string) {
	return changeItem('vacancy', 'DELETE', id)
}

export async function recoverVacancy(data: VacancyDto) {
	return changeItem('vacancy', 'PUT', data?.id, { ...data, isDeleted: false })
}
