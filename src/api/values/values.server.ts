'use server'

import { revalidateTag } from 'next/cache'
import { REVALIDATE_TAGS } from '../request'
import { valueApi, ValueDto } from './values.api'

export const postValue = async (formData: FormData) => {
	const res = await valueApi.post(formData)
	if (res) revalidateTag(REVALIDATE_TAGS.values)

	return res
}

export const putValue = async (formData: FormData, initialData: ValueDto) => {
	const res = await valueApi.put(initialData.id, formData)
	if (res) revalidateTag(REVALIDATE_TAGS.values)

	return res
}

export const deleteValue = async (id: string) => {
	const result = await valueApi.delete(id)
	if (!result) return false
	revalidateTag(REVALIDATE_TAGS.values)
	return true
}

export const recoverValue = async (data: ValueDto) => {
	const result = await valueApi.put(data.id, { ...data, isDeleted: false })
	if (!result) return false
	revalidateTag(REVALIDATE_TAGS.values)
	return true
}
