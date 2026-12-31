'use server'

import { changeItem } from '../mutate'
import type { PriceDto } from './price.api'

export async function postPrice(form: FormData, data: PriceDto) {
	return changeItem('price', 'POST', undefined, { ...data, ...Object.fromEntries(form) })
}

export async function putPrice(form: FormData, data: PriceDto) {
	return changeItem('price', 'PUT', data?.id, { ...data, ...Object.fromEntries(form) })
}

export async function deletePrice(id: string) {
	return changeItem('price', 'DELETE', id)
}

export async function recoverPrice(data: PriceDto) {
	return changeItem('price', 'PUT', data?.id, { ...data, isDeleted: false })
}
