import 'server-only'
import type { Language } from '@/i18n/types'
import { z } from 'zod'
import { readApi, requireData } from '../request'
import { named, optionalText, type LocalizedFilter } from '../schema'

const procedureSchema = named.extend({ description: optionalText })
const list = z.array(procedureSchema)

export type Procedure = z.infer<typeof procedureSchema>
export type ProcedureDto = {
	updatedAt?: string
	id?: string
	language: Language
	name: string
	description?: string
	isDeleted?: boolean
}

export const procedureApi = {
	async findMany(query: LocalizedFilter) {
		return requireData(await readApi('procedures', list, 'catalog', query))
	},
}
