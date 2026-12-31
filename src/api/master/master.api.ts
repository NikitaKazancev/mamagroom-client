import 'server-only'
import type { Language } from '@/i18n/types'
import { z } from 'zod'
import { readApi, requireData } from '../request'
import { named, imageUrl, optionalText, type LocalizedFilter } from '../schema'

const masterSchema = named.extend({
	position: optionalText,
	description: optionalText,
	imageName: imageUrl,
})
const list = z.array(masterSchema)

export type Master = z.infer<typeof masterSchema>
export type MasterDto = {
	updatedAt?: string
	id: string
	language: Language
	name: string
	description?: string
	position?: string
	imageName?: string
	isDeleted?: boolean
}

export const masterApi = {
	async findMany(query: LocalizedFilter) {
		return requireData(await readApi('masters', list, 'catalog', query))
	},
}
