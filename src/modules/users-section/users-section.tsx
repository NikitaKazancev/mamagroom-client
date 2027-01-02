import { userApi } from '@/api/user/user.api'
import { getRoles, getSession } from '@/context/viewer.server'
import { notFound } from 'next/navigation'
import { Accounts } from './accounts'
export async function UsersSection() {
	const actor = await getSession()
	const roles = await getRoles()
	if (!actor || !roles.fullAccess) notFound()
	const users = await userApi.findMany({})
	return <Accounts actorId={actor.id} users={users} />
}
