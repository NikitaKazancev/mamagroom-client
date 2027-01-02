'use server'

import { z } from 'zod'
import { access, mutate } from './mutate'
import { apiUrl, resources } from './request'
import { httpError } from './result'
import { send } from './transport'

const path = 'delete-marked-for-deletion'
const count = z.number().int().nonnegative()
const revision = z.string().regex(/^[a-f0-9]{64}$/)
const snapshot = z.object({
	revision,
	counts: z.object({
		price: count, procedure: count, breed: count, user: count,
		dependentPrices: count, sessions: count,
	}),
})

export async function previewTrash() {
	const token = await access('deleteMarkedForDeletion')
	if (typeof token !== 'string') return token
	return send(apiUrl(path), { token }, snapshot)
}

export async function emptyTrash(version: string) {
	if (!revision.safeParse(version).success) return httpError(400)
	return mutate(path, 'DELETE', undefined, 'deleteMarkedForDeletion', [...resources], version)
}
