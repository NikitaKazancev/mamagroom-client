import 'server-only'
import { z } from 'zod'
import { readApi, requireData } from '../request'
import { entity, imageUrl } from '../schema'

const mainSliderSchema = entity.extend({ order: z.number(), imageName: imageUrl })
const list = z.array(mainSliderSchema)

export type MainSlider = z.infer<typeof mainSliderSchema>
export type MainSliderDto = {
	updatedAt?: string
	id: string
	imageName?: string
	order?: number
	isDeleted?: boolean
	file?: File
}

export const mainSliderApi = {
	async findMany(query: { isDeleted?: boolean }) {
		return requireData(await readApi('main-slider', list, 'catalog', query))
	},
}
