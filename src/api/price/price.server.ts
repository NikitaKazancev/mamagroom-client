'use server'

import { changeItem, versioned } from '../mutate'
import type { PriceDto } from './price.api'
import { serviceBookingUrl } from '@/constants/links.constants'

function priceFields(form: FormData, data: PriceDto) {
	const link = String(form.get('bookingUrl') ?? '').trim()
	return {
		...(form.has('bookingUrl') && { bookingUrl: link ? serviceBookingUrl(link) ?? link : null }),
		breedId: data.breedId,
		procedureId: form.get('procedureId'),
		time: form.get('time'),
		weight: form.get('weight') || null,
		price: form.get('price'),
		maxWeight: form.get('maxWeight') || null,
		priceFrom: form.get('priceFrom') === 'true',
		billingMinutes: form.get('billingMinutes') || null,
		maxPrice: null,
	}
}

export async function postPrice(form: FormData, data: PriceDto) {
	return changeItem('price', 'POST', undefined, priceFields(form, data))
}

export async function putPrice(form: FormData, data: PriceDto) {
	return changeItem('price', 'PUT', data?.id, versioned(priceFields(form, data), data.updatedAt))
}

export async function deletePrice(id: string, expectedUpdatedAt: string) {
	return changeItem('price', 'DELETE', id, { expectedUpdatedAt })
}

export async function recoverPrice(data: PriceDto) {
	return changeItem('price', 'PUT', data?.id, { expectedUpdatedAt: data.updatedAt }, true)
}
