'use server'

import { changeItem } from '../mutate'
import type { PriceDto } from './price.api'

function priceFields(form: FormData, data: PriceDto) {
	return {
		breedId: data.breedId,
		procedureId: form.get('procedureId'),
		time: form.get('time'),
		weight: form.get('weight') || null,
		price: form.get('price'),
		maxPrice: form.get('maxPrice') || null,
		description: form.get('description'),
	}
}

export async function postPrice(form: FormData, data: PriceDto) {
	return changeItem('price', 'POST', undefined, priceFields(form, data))
}

export async function putPrice(form: FormData, data: PriceDto) {
	return changeItem('price', 'PUT', data?.id, priceFields(form, data))
}

export async function deletePrice(id: string) {
	return changeItem('price', 'DELETE', id)
}

export async function recoverPrice(data: PriceDto) {
	return changeItem('price', 'PUT', data?.id, { ...data, isDeleted: false })
}
