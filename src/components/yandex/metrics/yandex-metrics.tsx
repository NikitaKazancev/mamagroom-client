'use client'

import Script from 'next/script'
import Cookies from 'js-cookie'
import { COOKIES } from '@/utils/cookies/cookies.general'
import { useEffect } from 'react'
import { publishedCounter } from './counter'

const counterId = publishedCounter || (process.env.NODE_ENV === 'development' ? 1 : 0)
const clicks = [
	['#go', 'dikidi_click'],
	['a[href^="tel:"]', 'phone_click'],
	['a[data-messenger="telegram"]', 'telegram_click'],
	['a[data-messenger="whatsapp"]', 'whatsapp_click'],
	['a[data-messenger="max"]', 'max_click'],
	['a[href^="https://yandex.ru/maps/"]', 'map_click'],
	['#missing', 'missing_breed'],
	['.tariff', 'price_select'],
	['#seeWork', 'before_after'],
	['header button.btn,main button.btn', 'booking_open'],
] as const

export function stopAnalytics() {
	if (!('__studioMeter' in window)) return
	Reflect.set(window, 'disableYaCounter' + counterId, true)
	location.reload()
}

export function YandexMetrika() {
	useEffect(() => {
		if (!counterId) return
		function track(event: MouseEvent) {
			if (!(event.target instanceof Element) || Cookies.get(COOKIES.analyticsChoice) !== 'yes') return
			const target = event.target
			const goal = clicks.find(([selector]) => target.closest(selector))?.[1]
			const analytics = window as Window & {
				ym?: (id: number, command: string, name: string) => void
			}
			if (goal) analytics.ym?.(counterId, 'reachGoal', goal)
		}
		document.addEventListener('click', track, true)
		return () => document.removeEventListener('click', track, true)
	}, [])
	if (!counterId) return null
	return (
		<Script
			id='yandex-metrika'
			strategy='afterInteractive'
			dangerouslySetInnerHTML={{
				__html: `
 (function(w,d,id){
 if(w.__studioMeter || !d.cookie.split(';').some(c=>c.trim()==='${COOKIES.analyticsChoice}=yes'))return;
 w.__studioMeter=true;
 w.ym=w.ym||function(){(w.ym.a=w.ym.a||[]).push(arguments)};
 w.ym.l=Date.now();
 if(location.hostname==='mamagroom.ru'){
 const tag=d.createElement('script');
 tag.async=true;
 tag.src='https://mc.yandex.ru/metrika/tag.js?id='+id;
 d.head.appendChild(tag);
 }
 w.ym(id,'init',{clickmap:true,trackLinks:true,accurateTrackBounce:true,webvisor:false});
 })(window,document,${counterId});
 `,
			}}
		/>
	)
}
