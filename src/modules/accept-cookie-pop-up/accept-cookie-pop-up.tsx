'use client'

import { useState, useSyncExternalStore } from 'react'
import Cookies from 'js-cookie'
import { YandexMetrika } from '@/components/yandex/metrics/yandex-metrics'
import { setCookie } from '@/utils/cookies/cookies-client.api'
import { COOKIES } from '@/utils/cookies/cookies.general'

type Choice = 'yes' | 'no'
type Props = { message: string; settings: string; accept: string; decline: string }

function subscribe(notify: () => void) {
	window.addEventListener('focus', notify)
	window.addEventListener('analytics-change', notify)
	return () => {
		window.removeEventListener('focus', notify)
		window.removeEventListener('analytics-change', notify)
	}
}

function preference() {
	const value = Cookies.get(COOKIES.analyticsChoice)
	return value === 'yes' || value === 'no' ? value : 'unset'
}

export function AcceptCookiePopUp({ message, accept, decline, settings }: Props) {
	const saved = useSyncExternalStore(subscribe, preference, () => null)
	const [sessionChoice, setSessionChoice] = useState<Choice>()
	const [open, setOpen] = useState(false)
	if (saved === null) return null
	const choice = saved === 'unset' ? sessionChoice : saved

	function choose(value: Choice) {
		void setCookie(COOKIES.analyticsChoice, value)
		setSessionChoice(value)
		window.dispatchEvent(new Event('analytics-change'))
		setOpen(false)
		if (choice === 'yes' && value === 'no') location.reload()
	}

	return (
		<>
			{choice === 'yes' && <YandexMetrika />}
			<button type='button' data-cookie-settings onClick={() => setOpen(true)}>
				{settings}
			</button>
			{(open || !choice) && (
				<div role='alert' className='cookie-notice'>
					<p>{message}</p>
					<div className='flex justify-evenly flex-wrap gap-2 mt-3'>
						<button
							type='button'
							className='border rounded-lg p-2'
							data-decline
							onClick={() => choose('no')}
						>
							{decline}
						</button>
						<button
							type='button'
							className='border rounded-lg p-2'
							data-accept
							onClick={() => choose('yes')}
						>
							{accept}
						</button>
					</div>
				</div>
			)}
		</>
	)
}
