import { UsersSection } from '@/modules/users-section/users-section'
import { Metadata } from 'next'

export async function generateMetadata(): Promise<Metadata> {
	return {
		robots: {
			index: false,
			follow: false,
			googleBot: {
				index: false,
				follow: false,
			},
		},
		title: 'Пользователи',
		description: 'Пользователи',
	}
}

export default async function Users() {
	return <UsersSection />
}
