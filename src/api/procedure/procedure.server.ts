'use server'

import { objectFromFormData } from '@/utils/functions'
import { revalidateTag } from 'next/cache'
import { REVALIDATE_TAGS } from '../request'
import { procedureApi, ProcedureDto } from './procedure.api'

export const postProcedure = async (
	formData: FormData,
	permanentData: ProcedureDto
) => {
	const data = objectFromFormData(formData)

	const res = await procedureApi.post({ ...permanentData, ...data })
	if (res) revalidateTag(REVALIDATE_TAGS.procedures)

	return res
}

export const putProcedure = async (formData: FormData, data: ProcedureDto) => {
	if (!data.id) return
	const res = await procedureApi.put(data.id, {
		...data,
		...objectFromFormData(formData),
	})
	if (res) {
		revalidateTag(REVALIDATE_TAGS.procedures)
		revalidateTag(REVALIDATE_TAGS.prices)
	}
	return res
}
export const deleteProcedure = async (id: string) => {
	const result = await procedureApi.delete(id)
	if (!result) return false
	revalidateTag(REVALIDATE_TAGS.procedures)
	revalidateTag(REVALIDATE_TAGS.prices)
	return true
}
export const recoverProcedure = async (data: ProcedureDto) => {
	if (!data.id) return false
	const result = await procedureApi.put(data.id, {
		...data,
		isDeleted: false,
	})
	if (!result) return false
	revalidateTag(REVALIDATE_TAGS.procedures)
	revalidateTag(REVALIDATE_TAGS.prices)
	return true
}
