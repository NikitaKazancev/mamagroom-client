import 'server-only'
import { z } from 'zod'
import { Language } from '@/i18n/types'
import { kebabToCamel } from '@/utils/functions'
import { readApi, requireData } from '../request'
import {
	CONSTANT_TYPES,
	STUDIO_NAMES,
	ConstantType,
	FullConstantName,
} from './constant.types'

const list = z.array(z.object({ type: z.string(), name: z.string(), value: z.string() }))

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
	async studioTranslations(scope: 'private' | 'anonymous') {
		return requireData(await readApi('constants/studio', translations, scope))
	},
	async findMany({
		language,
		type,
	}: {
		language: Language
		type: ConstantType
	}) {
		const data = requireData(await readApi('constants', list, 'public', { language }))
		const result: FullConstantName = {}
		for (const item of data) {
			if (item.type !== CONSTANT_TYPES[type]) continue
			const key =
				`${kebabToCamel(item.type)}_${kebabToCamel(item.name)}` as keyof FullConstantName
			result[key] = item.value
		}
		return result
	},
}
