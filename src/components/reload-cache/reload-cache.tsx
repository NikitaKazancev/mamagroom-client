'use client'

import { revalidateAllTags } from '@/api/request-server'
import { ReloadIcon } from '@/ui/icons/reload/reload'
import classNames from 'classnames'
import { useLocale } from 'next-intl'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import styles from './reload-cache.module.scss'

type Props = {
	className?: string
	theme?: 'light' | 'dark'
}

export const ReloadCache = ({ className, theme }: Props) => {
	const router = useRouter()
	const en = useLocale() === 'en'
	const [pending, setPending] = useState(false)
	const [error, setError] = useState('')
	const label = en ? 'Refresh cached data' : 'Обновить кэш'

	async function reload() {
		setPending(true)
		setError('')
		try {
			const result = await revalidateAllTags()
			if (result.ok) router.refresh()
			else if (result.status === 401) setError(en ? 'Session expired. Sign in again.' : 'Сессия истекла. Войдите заново.')
			else if (result.status === 403) setError(en ? 'Access denied.' : 'Недостаточно прав.')
			else setError(en ? 'Cache refresh incomplete. Retry.' : 'Ошибка обновления кэша. Повторите попытку.')
		} catch {
			setError(en ? 'Unable to confirm refresh.' : 'Не удалось подтвердить обновление.')
		} finally {
			setPending(false)
		}
	}

	return (
		<button
			type='button'
			onClick={reload}
			disabled={pending}
			aria-busy={pending}
			aria-label={label}
			title={label}
			className={classNames(styles.main, className)}
		>
			<ReloadIcon theme={theme} />
			{error && <span role='alert'>{error}</span>}
		</button>
	)
}
