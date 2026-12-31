import 'server-only'
import { z } from 'zod'
import { readApi, requireData } from '../request'
import { recordSchema } from '../schema'

const reviewSchema = recordSchema.extend({
	name: z.string(),
	rating: z.number(),
	date: z.iso.datetime(),
	description: z.string(),
})
const list = z.array(reviewSchema)

export type Review = z.infer<typeof reviewSchema>
export type ReviewDto = {
	updatedAt?: string
	id: string
	name: string
	rating: number
	date: Date
	description: string
}

export const reviewApi = {
	async findMany(limit = 6, after?: string) {
		return requireData(await readApi('reviews', list, 'public', { limit, after }))
	},
}
