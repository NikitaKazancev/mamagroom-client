'use server'

import { linkRoles } from '../user/user.types'
import { mutate } from '../mutate'
import { httpError } from '../result'
import type { ConstantDto } from './constant.types'
import { z } from 'zod'
import { messengers, validMessengerLink, type MessengerSetting } from './messenger'

export async function saveMessenger(form: FormData, { name, updatedAt }: MessengerSetting) {
	const value = form.get('value')
	if (!messengers.includes(name) || !z.iso.datetime().safeParse(updatedAt).success ||
		typeof value !== 'string' || !validMessengerLink(value)) return httpError(400)
	return mutate('constants', 'PUT', {
		type: 'messenger', name, value, expectedUpdatedAt: updatedAt,
	}, linkRoles[name], ['constants'])
}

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
		'constantPut', ['constants'])
}
