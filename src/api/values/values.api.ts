import 'server-only'
import type { Language } from '@/i18n/types'
import { z } from 'zod'
import { readApi, requireData } from '../request'
import { entity, language, imageUrl, type LocalizedFilter } from '../schema'

const valueSchema = entity.extend({
	language,
	title: z.string(),
	description: z.string(),
	order: z.number(),
	imageName: imageUrl,
})
const list = z.array(valueSchema)

export type Value = z.infer<typeof valueSchema>
export type ValueDto = {
	updatedAt?: string
	id: string
	language: Language
	title: string
	description: string
	imageName?: string
	order?: number
	isDeleted?: boolean
	file?: File
}

export const valueApi = {
	async findMany(query: LocalizedFilter) {
		return requireData(await readApi('values', list, 'catalog', query))
	},
}
