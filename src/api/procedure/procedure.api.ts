import { Language } from '@/i18n/types'
import { basicQueryParams, request } from '../request'

export type Procedure = {
	name: string
	id: string
	createdAt: Date
	updatedAt: Date
	isDeleted: boolean
	description?: string
	language: Language
}

export type ProcedureDto = {
	id?: string
	language: Language
	name: string
	description?: string
	isDeleted?: boolean
}

class ProcedureApi {
	url = 'procedures'

	async findMany({
		language,
		isDeleted,
	}: {
		language?: Language
		isDeleted?: boolean
	}) {
		const url = `/${this.url}?${basicQueryParams({ language, isDeleted })}`
		return (
			((await request({
				url,
				revalidateTag: 'procedures',
			})) as Procedure[]) ?? []
		)
	}

	async findById(id: string) {
		const url = `/${this.url}/${id}`
		const data = (await request({
			url,
			revalidateTag: 'procedures',
		})) as Procedure

		if (data) {
			return data
		}
	}

	async post(procedure: ProcedureDto) {
		const url = `/${this.url}`
		const data = (await request({
			url,
			method: 'post',
			body: procedure,
		})) as Procedure

		if (data) {
			return data
		}
	}

	async put(id: string, procedure: ProcedureDto) {
		const url = `/${this.url}/${id}`
		const data = (await request({
			url,
			method: 'put',
			body: procedure,
		})) as Procedure

		if (data) {
			return data
		}
	}

	async delete(id: string) {
		const url = `/${this.url}/${id}`
		const data = (await request({ url, method: 'delete' })) as Procedure

		if (data) {
			return data
		}
	}
}

export const procedureApi = new ProcedureApi()
