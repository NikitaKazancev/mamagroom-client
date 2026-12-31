import 'server-only'
import type { Language } from '@/i18n/types'
import { z } from 'zod'
import { readApi, requireData } from '../request'
import { named, type LocalizedFilter } from '../schema'

export const breedSchema = named.extend({
	type: z.enum(['cat', 'smallDog', 'mediumDog', 'bigDog']),
})
const list = z.array(breedSchema)

export type Breed = z.infer<typeof breedSchema>
export type BreedType = Breed['type']
export type BreedDto = {
	updatedAt?: string
	id: string
	language: Language
	name: string
	type: BreedType
	isDeleted?: boolean
}

export const breedApi = {
	async findMany(query: LocalizedFilter & { type?: 'dogs' | 'cats' }) {
		return requireData(await readApi('breeds', list, 'catalog', query))
	},
}
