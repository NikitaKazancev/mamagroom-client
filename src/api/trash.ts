'use server'

import { z } from 'zod'
import { getRoles } from '@/context/viewer.server'
import { getToken } from '@/utils/cookies/cookies-server.api'
import { mutate } from './mutate'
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
	const token = await getToken()
	if (!token) return httpError(401)
	if (!(await getRoles()).deleteMarkedForDeletion) return httpError(403)
	return send(apiUrl(path), { token }, snapshot)
}

export async function emptyTrash(version: string) {
	if (!revision.safeParse(version).success) return httpError(400)
	return mutate(path, 'DELETE', undefined, 'deleteMarkedForDeletion', [...resources], version)
}
