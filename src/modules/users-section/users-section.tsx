import { userApi } from '@/api/user/user.api'
import { Layout } from '@/ui/layout/layout'
import { SectionTitle } from '@/ui/section-title/section-title'
import { Section } from '@/ui/section/section'
import { Table } from '../table/table'
import styles from './users-section.module.scss'
import { getRoles } from '@/context/viewer.server'
import { notFound } from 'next/navigation'

export const UsersSection = async () => {
	const roles = await getRoles()
	if (!roles.userGet) notFound()

	const users = await userApi.findMany({
		isDeleted:
			roles.userDelete || roles.userPut || roles.userPost
				? undefined
				: false,
	})

	return (
		<Section className={styles.main}>
			<Layout>
				<SectionTitle text='пользователи' color='blue' />
				<Table
					data={users}
					columns={['name', 'email', 'createdAt', 'updatedAt', 'isDeleted', 'roles']}
					className={styles.table}
					translations={undefined}
				/>
			</Layout>
		</Section>
	)
}
