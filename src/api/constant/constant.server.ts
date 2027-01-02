'use server'

import { mutate } from '../mutate'
import { httpError } from '../result'
import type { ConstantDto } from './constant.types'
import { z } from 'zod'

export async function resetStudioText(name: string, version: string) {
	if (!z.string().regex(/^[a-z0-9-]+$/).max(100).safeParse(name).success ||
		!z.iso.datetime().safeParse(version).success) return httpError(400)
	const query = new URLSearchParams({ type: 'studio', name, expectedUpdatedAt: version })
	return mutate('constants?' + query, 'DELETE', undefined, 'constantDelete', ['constants'])
}

export async function saveConstant(formData: FormData, initial: ConstantDto) {
	const value = formData.get('value')
	const valueEn = formData.get('valueEn')
	if (typeof value !== 'string' || !value.trim() || typeof valueEn !== 'string' || !valueEn.trim())
		return httpError(400)
	const { type, name, create, updatedAt } = initial
	if (!create && !updatedAt) return httpError(400)
	return mutate('constants', create ? 'POST' : 'PUT',
		{ type, name, value, valueEn, expectedUpdatedAt: create ? undefined : updatedAt },
		create ? 'constantPost' : 'constantPut', ['constants'])
}
