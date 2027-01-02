'use server'
import { z } from 'zod'
import { mutate } from '../mutate'
import { rolesSchema } from '../auth/session-schema'
import { httpError } from '../result'

const record = z.object({
	id: z.string().regex(/^[a-zA-Z0-9_-]+$/),
	expectedUpdatedAt: z.iso.datetime(),
})
const password = z.string().min(12).max(256)
const fields = z.object({
	name: z.string().trim().max(150),
	email: z.string().trim().pipe(z.email()),
	roles: rolesSchema,
})
const command = z.discriminatedUnion('action', [
	fields.extend({ action: z.literal('create'), password }),
	record.extend({ ...fields.shape, action: z.literal('edit'), password: password.optional() }),
	record.extend({ action: z.literal('restore') }),
	record.extend({ action: z.literal('remove') }),
])
export async function changeAccount(input: unknown) {
	const result = command.safeParse(input)
	if (!result.success) return httpError(400)
	const row = result.data
	if (row.action === 'create')
		return mutate(
			'users',
			'POST',
			{ name: row.name, email: row.email, password: row.password, roles: row.roles },
			'fullAccess',
			[]
		)
	const path = 'users/' + row.id
	const expectedUpdatedAt = row.expectedUpdatedAt
	if (row.action === 'remove')
		return mutate(
			path + '?expectedUpdatedAt=' + encodeURIComponent(expectedUpdatedAt),
			'DELETE',
			undefined,
			'fullAccess',
			[]
		)
	return mutate(
		path,
		'PUT',
		row.action === 'restore'
			? { isDeleted: false, expectedUpdatedAt }
			: {
					name: row.name,
					email: row.email,
					roles: row.roles,
					password: row.password,
					expectedUpdatedAt,
				},
		'fullAccess',
		[]
	)
}
