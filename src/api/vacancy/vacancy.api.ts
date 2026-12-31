import 'server-only'
import type { Language } from '@/i18n/types'
import { z } from 'zod'
import { readApi, requireData } from '../request'
import { named, optionalText, type LocalizedFilter } from '../schema'

const vacancySchema = named.extend({ description: optionalText, link: z.string().nullable().transform(value => value ?? '') })
const list = z.array(vacancySchema)

export type Vacancy = z.infer<typeof vacancySchema>
export type VacancyDto = {
	updatedAt?: string
	id: string
	language: Language
	name: string
	description?: string
	link: string
	isDeleted?: boolean
}

export const vacancyApi = {
	async findMany(query: LocalizedFilter) {
		return requireData(await readApi('vacancies', list, 'catalog', query))
	},
}
