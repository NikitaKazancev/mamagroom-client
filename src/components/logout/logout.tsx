'use client'

import { useLocale } from 'next-intl'
import myToast from '@/utils/dynamics/toast'
import { logout } from '@/api/auth/auth.server'
import { useRouter } from '@/i18n/routing'
import { LogoutIcon } from '@/ui/icons/logout/logout'

export const Logout = ({ className }: { className?: string }) => {
	const en = useLocale() === 'en'
	const router = useRouter()

	const handleClick = async () => {
		const result = await logout().catch(() => null)
		if (!result?.ok) {
			const message = en ? 'Could not confirm sign-out on the server.' : 'Не удалось подтвердить завершение сессии на сервере.'
			void myToast().then(toast => toast.error(message)).catch(() => window.alert(message))
		}
		router.refresh()
	}

	return (
		<button type='button' aria-label={en ? 'Sign out' : 'Выйти'} title={en ? 'Sign out' : 'Выйти'} onClick={handleClick}>
			<LogoutIcon className={className} /> <span>{en ? 'Sign out' : 'Выйти'}</span>
		</button>
	)
}
