import 'server-only'
import { z } from 'zod'
import { readApi, requireData } from '../request'
import { entity } from '../schema'

const priceSchema = entity.extend({
	breedId: z.string(),
	procedureId: z.string(),
	price: z.number(),
	maxPrice: z.number().nullable(),
	priceFrom: z.boolean().optional(),
	billingMinutes: z.number().nullable().optional(),
	bookingUrl: z.string().nullish(),
	maxWeight: z.number().nullable().optional(),
	weight: z.number().nullable(),
	time: z.number(),
	description: z.string().nullable(),
	procedure: z.object({
		id: z.string(),
		name: z.string(),
		isDeleted: z.boolean().optional(),
		description: z.string().nullish(),
	}),
})
const list = z.array(priceSchema)

export type Price = z.infer<typeof priceSchema>
export type PriceDto = {
	updatedAt?: string
	id: string
	breedId: string
	procedureId: string
	weight?: number | null
	time?: number
	price: number
	maxPrice?: number | null
	priceFrom?: boolean
	billingMinutes?: number | null
	bookingUrl?: string | null
	maxWeight?: number | null
	description?: string | null
	isDeleted?: boolean
}

export const priceApi = {
	async findMany(
		query: { language?: 'ru' | 'en'; breedId?: string; isDeleted?: boolean },
		scope: 'catalog' | 'anonymous' = 'catalog'
	) {
		return requireData(await readApi('prices', list, scope, query))
	},
}
