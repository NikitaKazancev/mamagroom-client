'use client'

import { useState } from 'react'
import { YandexMetrika } from '@/components/yandex/metrics/yandex-metrics'
import { setCookie } from '@/utils/cookies/cookies-client.api'
import { COOKIES } from '@/utils/cookies/cookies.general'

type Choice = 'yes' | 'no'
type Props = { initial?: Choice; message: string; settings: string; accept: string; decline: string }

export function AcceptCookiePopUp({ initial, message, accept, decline, settings }: Props) {
	const [choice, setChoice] = useState(initial)
	const [open, setOpen] = useState(!initial)

	function choose(value: Choice) {
		void setCookie(COOKIES.analyticsChoice, value)
		setChoice(value)
		setOpen(false)
		if (choice === 'yes' && value === 'no') location.reload()
	}

	return <>
		{choice === 'yes' && <YandexMetrika />}
		<button type='button' data-cookie-settings onClick={() => setOpen(true)}>{settings}</button>
		{open && <aside role='alert' className='fixed bottom-4 inset-x-4 mx-auto z-[9999] max-w-lg rounded-xl bg-white text-black text-base p-4 shadow-xl'>
			<p>{message}</p>
			<div className='flex justify-evenly flex-wrap gap-2 mt-3'>
				<button type='button' className='border rounded-lg p-2' data-decline onClick={() => choose('no')}>{decline}</button>
				<button type='button' className='border rounded-lg p-2' data-accept onClick={() => choose('yes')}>{accept}</button>
			</div>
		</aside>}
	</>
}
