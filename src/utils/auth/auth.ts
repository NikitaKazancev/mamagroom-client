import { RoleName, type Role } from '@/api/user/user.types'

export type Roles = Record<Role, boolean>
export const roleKeys = Object.keys(RoleName) as Role[]

export function generateRoles(granted: readonly Role[]): Roles {
	const roles = new Set(granted)
	return Object.fromEntries(
		roleKeys.map(role => [role, roles.has('fullAccess') || roles.has(role)])
	) as Roles
}
