'use server'

import { changeItem } from '../mutate'
import type { ReviewDto } from './review.api'

export async function postReview(form: FormData, data: ReviewDto) {
	return changeItem('review', 'POST', undefined, { ...data, ...Object.fromEntries(form) })
}

export async function putReview(form: FormData, data: ReviewDto) {
	return changeItem('review', 'PUT', data?.id, { ...data, ...Object.fromEntries(form) })
}

export async function deleteReview(id: string) {
	return changeItem('review', 'DELETE', id)
}
