'use server'

import { objectFromFormData } from '@/utils/functions'
import { revalidateTag } from 'next/cache'
import { REVALIDATE_TAGS } from '../request'
import { breedApi, BreedDto } from './breed.api'

export const postBreed = async (
	formData: FormData,
	permanentData: BreedDto
) => {
	const data = objectFromFormData(formData)

	const res = await breedApi.post({ ...permanentData, ...data })
	if (res) revalidateTag(REVALIDATE_TAGS.breeds)

	return res
}

export const putBreed = async (formData: FormData, initialData: BreedDto) => {
	const data = objectFromFormData(formData)

	const res = await breedApi.put(initialData.id, { ...initialData, ...data })
	if (res) revalidateTag(REVALIDATE_TAGS.breeds)

	return res
}

export const deleteBreed = async (id: string) => {
	const result = await breedApi.delete(id)
	if (!result) return false
	revalidateTag(REVALIDATE_TAGS.breeds)
	revalidateTag(REVALIDATE_TAGS.prices)
	return true
}

export const recoverBreed = async (data: BreedDto) => {
	const result = await breedApi.put(data.id, { ...data, isDeleted: false })
	if (!result) return false
	revalidateTag(REVALIDATE_TAGS.breeds)
	revalidateTag(REVALIDATE_TAGS.prices)
	return true
}
