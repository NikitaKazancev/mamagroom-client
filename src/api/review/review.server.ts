'use server'

import { objectFromFormData } from '@/utils/functions'
import { revalidateTag } from 'next/cache'
import { REVALIDATE_TAGS } from '../request'
import { reviewApi, ReviewDto } from './review.api'

export const postReview = async (
	formData: FormData,
	permanentData: ReviewDto
) => {
	const data = objectFromFormData(formData)

	const res = await reviewApi.post({ ...permanentData, ...data })
	if (res) revalidateTag(REVALIDATE_TAGS.reviews)

	return res
}

export const putReview = async (formData: FormData, initialData: ReviewDto) => {
	const data = objectFromFormData(formData)

	const res = await reviewApi.put(initialData.id, { ...initialData, ...data })
	if (res) revalidateTag(REVALIDATE_TAGS.reviews)

	return res
}

export const deleteReview = async (id: string) => {
	const result = await reviewApi.delete(id)
	if (!result) return false
	revalidateTag(REVALIDATE_TAGS.reviews)
	return true
}
