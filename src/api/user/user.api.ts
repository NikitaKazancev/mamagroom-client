import 'server-only'
import { z } from 'zod'
import { readApi, requireData } from '../request'
import { entity, optionalText } from '../schema'
import { rolesSchema } from '../auth/auth.api'

const user = entity.extend({
	email: z.string(),
	name: optionalText,
	roles: rolesSchema,
})
const list = z.array(user)
export type User = z.infer<typeof user>

export const userApi = {
	async findMany(query: { isDeleted?: boolean }) {
		return requireData(await readApi('users', list, 'private', query))
	},
}
