'use client'

import { logout } from '@/api/auth/auth.server'
import { useRouter } from '@/i18n/routing'
import { LogoutIcon } from '@/ui/icons/logout/logout'

export const Logout = ({ className }: { className?: string }) => {
	const router = useRouter()

	const handleClick = async () => {
		await logout()
		router.refresh()
	}

	return (
		<button type='button' aria-label='Выйти' onClick={handleClick}>
			<LogoutIcon className={className} />
		</button>
	)
}
