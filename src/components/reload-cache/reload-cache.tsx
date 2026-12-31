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
	const [failed, setFailed] = useState(false)
	const label = en ? 'Refresh cached data' : 'Обновить кэш'

	async function reload() {
		setPending(true)
		setFailed(false)
		try {
			if ((await revalidateAllTags()).ok) router.refresh()
			else setFailed(true)
		} catch {
			setFailed(true)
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
			{failed && <span role='alert'>{en ? 'Cache refresh incomplete. Retry.' : 'Ошибка обновления кэша. Повторите попытку.'}</span>}
		</button>
	)
}
