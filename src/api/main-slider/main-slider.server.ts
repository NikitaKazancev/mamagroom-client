'use server'

import { revalidateTag } from 'next/cache'
import { REVALIDATE_TAGS } from '../request'
import { mainSliderApi, MainSliderDto } from './main-slider.api'

export const postMainSlider = async (formData: FormData) => {
	const res = await mainSliderApi.post(formData)
	if (res) revalidateTag(REVALIDATE_TAGS.mainSlider)

	return res
}

export const putMainSlider = async (
	formData: FormData,
	initialData: MainSliderDto
) => {
	const res = await mainSliderApi.put(initialData.id, formData)
	if (res) revalidateTag(REVALIDATE_TAGS.mainSlider)

	return res
}

export const deleteMainSlider = async (id: string) => {
	const result = await mainSliderApi.delete(id)
	if (!result) return false
	revalidateTag(REVALIDATE_TAGS.mainSlider)
	return true
}

export const recoverMainSlider = async (data: MainSliderDto) => {
	const result = await mainSliderApi.put(data.id, {
		...data,
		isDeleted: false,
	})
	if (!result) return false
	revalidateTag(REVALIDATE_TAGS.mainSlider)
	return true
}
