'use server'

import { changeItem, versioned } from '../mutate'
import type { MainSliderDto } from './main-slider.api'

export async function postMainSlider(form: FormData) {
	if (form.get('order') === '') form.delete('order')
	return changeItem('mainSlider', 'POST', undefined, form)
}

export async function putMainSlider(form: FormData, data: MainSliderDto) {
	return changeItem('mainSlider', 'PUT', data?.id, versioned(form, data.updatedAt))
}

export async function deleteMainSlider(id: string) {
	return changeItem('mainSlider', 'DELETE', id)
}

export async function recoverMainSlider(data: MainSliderDto) {
	return changeItem('mainSlider', 'PUT', data?.id, { expectedUpdatedAt: data.updatedAt }, true)
}
