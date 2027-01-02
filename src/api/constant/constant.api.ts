import 'server-only'
import { z } from 'zod'
import { readApi, requireData } from '../request'
import { messengers, validMessengerLink } from './messenger'
import { STUDIO_NAMES } from './constant.types'

const addresses = z.array(z.object({
	name: z.enum(messengers), value: z.string().refine(validMessengerLink), updatedAt: z.iso.datetime(),
})).length(messengers.length).refine(rows => new Set(rows.map(row => row.name)).size === rows.length)

const text = z.string().regex(/\S/)
const translation = z.object({
	name: z.string(), value: text, valueEn: text, updatedAt: z.iso.datetime().nullable(),
	defaultValue: text, defaultValueEn: text,
})
export type StudioText = z.infer<typeof translation>
const translations = z.array(translation).refine(rows => {
	const keys = new Set(rows.map(r => r.name))
	return keys.size === rows.length && Object.values(STUDIO_NAMES).every(name => keys.has(name))
})

export const constantApi = {
	async messengers(scope: 'private' | 'anonymous') {
		const rows = requireData(await readApi('constants', addresses, scope, { type: 'messenger' }))
		return rows.sort((a, b) => messengers.indexOf(a.name) - messengers.indexOf(b.name))
	},
	async studioTranslations(scope: 'private' | 'anonymous') {
		return requireData(await readApi('constants/studio', translations, scope))
	},
}
