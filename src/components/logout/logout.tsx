'use client'

import myToast from '@/utils/dynamics/toast'
import { logout } from '@/api/auth/auth.server'
import { useRouter } from '@/i18n/routing'
import { LogoutIcon } from '@/ui/icons/logout/logout'

export const Logout = ({ className }: { className?: string }) => {
	const router = useRouter()

	const handleClick = async () => {
		const result = await logout().catch(() => null)
		if (!result?.ok) {
			const toast = await myToast()
			toast.error('Не удалось подтвердить завершение сессии на сервере.')
		}
		router.refresh()
	}

	return (
		<button type='button' aria-label='Выйти' onClick={handleClick}>
			<LogoutIcon className={className} />
		</button>
	)
}
