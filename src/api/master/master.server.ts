'use server'

import { revalidateTag } from 'next/cache'
import { REVALIDATE_TAGS } from '../request'
import { masterApi, MasterDto } from './master.api'

export const postMaster = async (formData: FormData) => {
	const res = await masterApi.post(formData)
	if (res) revalidateTag(REVALIDATE_TAGS.masters)

	return res
}

export const putMaster = async (formData: FormData, initialData: MasterDto) => {
	const res = await masterApi.put(initialData.id, formData)
	if (res) revalidateTag(REVALIDATE_TAGS.masters)

	return res
}

export const deleteMaster = async (id: string) => {
	const result = await masterApi.delete(id)
	if (!result) return false
	revalidateTag(REVALIDATE_TAGS.masters)
	return true
}

export const recoverMaster = async (data: MasterDto) => {
	const result = await masterApi.put(data.id, { ...data, isDeleted: false })
	if (!result) return false
	revalidateTag(REVALIDATE_TAGS.masters)
	return true
}
