'use server'

import { objectFromFormData } from '@/utils/functions'
import { revalidateTag } from 'next/cache'
import { REVALIDATE_TAGS } from '../request'
import { priceApi, PriceDto } from './price.api'

export const postPrice = async (
	formData: FormData,
	permanentData: PriceDto
) => {
	const data = objectFromFormData(formData)

	const res = await priceApi.post({ ...permanentData, ...data })
	if (res) revalidateTag(REVALIDATE_TAGS.prices)

	return res
}

export const putPrice = async (formData: FormData, initialData: PriceDto) => {
	const data = objectFromFormData(formData)

	const res = await priceApi.put(initialData.id, { ...initialData, ...data })
	if (res) revalidateTag(REVALIDATE_TAGS.prices)

	return res
}

export const deletePrice = async (id: string) => {
	const result = await priceApi.delete(id)
	if (!result) return false
	revalidateTag(REVALIDATE_TAGS.prices)
	return true
}

export const recoverPrice = async (data: PriceDto) => {
	const result = await priceApi.put(data.id, { ...data, isDeleted: false })
	if (!result) return false
	revalidateTag(REVALIDATE_TAGS.prices)
	return true
}
