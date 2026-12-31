'use server'

import { changeItem, versioned } from '../mutate'
import type { ReviewDto } from './review.api'

export async function postReview(form: FormData, data: ReviewDto) {
	return changeItem('review', 'POST', undefined, { name: form.get('name'), description: form.get('description'), rating: form.get('rating'), date: form.get('date') })
}

export async function putReview(form: FormData, data: ReviewDto) {
	return changeItem('review', 'PUT', data?.id, versioned({ name: form.get('name'), description: form.get('description'), rating: form.get('rating'), date: data.date.toISOString().slice(0, 10) === form.get('date') ? data.date.toISOString() : form.get('date') }, data.updatedAt))
}

export async function deleteReview(id: string) {
	return changeItem('review', 'DELETE', id)
}
