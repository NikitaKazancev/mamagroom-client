import 'server-only'
import type { Language } from '@/i18n/types'
import { z } from 'zod'
import { readApi, requireData } from '../request'
import { named, optionalText, type LocalizedFilter } from '../schema'

const menuItem = named.extend({
	order: z.number(),
	link: optionalText,
	parentLinkId: optionalText,
})

const headerNavbarLinkSchema = menuItem.extend({
	sublinks: z.array(menuItem.transform(item => ({ ...item, sublinks: [] }))),
})
const list = z.array(headerNavbarLinkSchema)

export type HeaderNavbarLink = z.infer<typeof headerNavbarLinkSchema>
export type HeaderNavbarLinkDto = {
	updatedAt?: string
	id: string
	language: Language
	name: string
	order?: number
	link?: string
	parentLinkId?: string
	isDeleted?: boolean
}

export const headerNavbarLinkApi = {
	async findMany(query: LocalizedFilter) {
		return requireData(await readApi('header-navbar-links', list, 'catalog', query))
	},
}
