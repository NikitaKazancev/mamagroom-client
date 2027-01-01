'use client'

import { useState, useSyncExternalStore } from 'react'
import Cookies from 'js-cookie'
import { YandexMetrika, stopAnalytics } from '@/components/yandex/metrics/yandex-metrics'
import { setCookie } from '@/utils/cookies/cookies-client.api'
import { COOKIES } from '@/utils/cookies/cookies.general'

type Choice = 'yes' | 'no'
type Props = { message: string; settings: string; accept: string; decline: string }

const channelName = 'mamagroom-analytics'

function subscribe(notify: () => void) {
	// Unmounting next/script alone leaves the third-party counter running.
	const channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel(channelName) : null
	function sync() {
		if (preference() !== 'yes') stopAnalytics()
		notify()
	}
	channel?.addEventListener('message', sync)
	window.addEventListener('pageshow', sync)
	window.addEventListener('focus', sync)
	window.addEventListener('analytics-change', notify)
	return () => {
		channel?.close()
		window.removeEventListener('pageshow', sync)
		window.removeEventListener('focus', sync)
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
		// If cookies are blocked, never start tracking on an unpersisted choice.
		setSessionChoice('no')
		window.dispatchEvent(new Event('analytics-change'))
		setOpen(false)
		if (value === 'no') {
			if (typeof BroadcastChannel === 'function') {
				const channel = new BroadcastChannel(channelName)
				channel.postMessage('revoked')
				channel.close()
			}
			stopAnalytics()
		}
	}

	return (
		<>
			{choice === 'yes' && <YandexMetrika />}
			<button type='button' data-cookie-settings onClick={() => setOpen(true)}>
				{settings}
			</button>
			{(open || !choice) && (
				<section aria-label={settings} className='cookie-notice'>
					<p>{message}</p>
					<div>
						<button
							type='button'
							aria-label={decline}
							title={decline}
							className={open ? 'essential' : 'dismiss'}
							data-decline
							onClick={() => choose('no')}
						>
							{open ? decline : <span aria-hidden>×</span>}
						</button>
						<button type='button' data-accept onClick={() => choose('yes')}>
							{accept}
						</button>
					</div>
				</section>
			)}
		</>
	)
}
