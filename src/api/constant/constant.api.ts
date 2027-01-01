import 'server-only'
import { z } from 'zod'
import { Language } from '@/i18n/types'
import { kebabToCamel } from '@/utils/functions'
import { readApi, requireData } from '../request'
import {
	CONSTANT_TYPES,
	ConstantType,
	FullConstantName,
} from './constant.types'

const list = z.array(z.object({ type: z.string(), name: z.string(), value: z.string() }))

const translations = z.array(z.object({
	name: z.string(), value: z.string(), valueEn: z.string(), updatedAt: z.iso.datetime(),
}))

export const constantApi = {
	async studioTranslations() {
		return requireData(await readApi('constants', translations, 'private', { type: 'studio' }))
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
