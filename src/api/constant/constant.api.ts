import 'server-only'
import { getToken } from '@/utils/cookies/cookies-server.api'
import { Language } from '@/i18n/types'
import { kebabToCamel } from '@/utils/functions'
import { request } from '../request'
import {
	Constant,
	CONSTANT_TYPES,
	ConstantType,
	FullConstantName,
} from './constant.types'

export const constantApi = {
	async findMany({
		language,
		type,
	}: {
		language: Language
		type: ConstantType
	}) {
		const query = new URLSearchParams({ language, type: CONSTANT_TYPES[type] })
		const data = await request({
			url: '/constants?' + query,
			revalidateTag: (await getToken()) ? undefined : 'constants',
		})
		if (!Array.isArray(data)) throw new Error('Unable to load constants')
		const result: FullConstantName = {}
		for (const item of data as Constant[]) {
			const key =
				`${kebabToCamel(item.type)}_${kebabToCamel(item.name)}` as keyof FullConstantName
			result[key] = item.value
		}
		return result
	},
}
