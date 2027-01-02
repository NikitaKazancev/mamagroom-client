import 'server-only'
import { z } from 'zod'
import { readApi, requireData } from '../request'
import { imageUrl, named, type LocalizedFilter } from '../schema'

export const breedSchema = named.extend({
	generalOrder: z.number().int().positive().nullable(),
	preferred: z.boolean(),
	beforeImage: imageUrl.optional(),
	afterImage: imageUrl.optional(),
	workText: z.string().nullish(),
	workTextEn: z.string().nullish(),
	type: z.enum(['cat', 'smallDog', 'mediumDog', 'bigDog']),
})
const list = z.array(breedSchema)

export type Breed = z.infer<typeof breedSchema>
export type BreedType = Breed['type']
export type BreedDto = {
	updatedAt?: string
	id: string
	nameEn?: string
	name: string
	type: BreedType
	isDeleted?: boolean
}

export const breedApi = {
	async findMany(
		query: LocalizedFilter & { type?: 'dogs' | 'cats' },
		scope: 'catalog' | 'anonymous' = 'catalog'
	) {
		return requireData(await readApi('breeds', list, scope, query))
	},
}
