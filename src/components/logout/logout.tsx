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
			const message = 'Не удалось подтвердить завершение сессии на сервере.'
			void myToast().then(toast => toast.error(message)).catch(() => window.alert(message))
		}
		router.refresh()
	}

	return (
		<button type='button' aria-label='Выйти' onClick={handleClick}>
			<LogoutIcon className={className} />
		</button>
	)
}
