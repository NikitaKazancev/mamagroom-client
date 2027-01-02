'use server'

import { changeItem, versioned } from '../mutate'
import type { PriceDto } from './price.api'
import { serviceBookingUrl } from '@/constants/links.constants'

function priceFields(form: FormData, data: PriceDto) {
	const link = String(form.get('bookingUrl') ?? '').trim()
	return {
		...(form.has('bookingUrl') && { bookingUrl: link ? serviceBookingUrl(link) ?? link : null }),
		breedId: data.breedId,
		procedureId: form.get('procedureId') ?? data.procedureId,
		time: form.get('time') ?? data.time,
		...(form.has('weight') && { weight: form.get('weight') || null }),
		price: form.get('price') ?? data.price,
		...(form.has('maxWeight') && { maxWeight: form.get('maxWeight') || null }),
		...(form.has('priceFrom') && { priceFrom: form.get('priceFrom') === 'true' }),
		...(form.has('billingMinutes') && { billingMinutes: form.get('billingMinutes') || null }),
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
