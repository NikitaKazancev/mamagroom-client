import { userApi } from '@/api/user/user.api'
import { getRoles, getSession } from '@/context/viewer.server'
import { notFound } from 'next/navigation'
import { Accounts } from './accounts'
export async function UsersSection() {
	const actor = await getSession()
	const roles = await getRoles()
	if (!actor || (!roles.userGet && !roles.userPost)) notFound()
	const users = roles.userGet ? await userApi.findMany({
		isDeleted: roles.userDelete || roles.userPut || roles.userPost ? undefined : false,
	}) : []
	return <Accounts actorId={actor.id} roles={roles} users={users} />
}
