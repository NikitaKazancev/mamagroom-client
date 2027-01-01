'use client'
import Image from 'next/image'
import { PiHeartFill } from 'react-icons/pi'
import { useEffect, useState, type CSSProperties } from 'react'
export function Companion({ ru }: { ru: boolean }) {
	const [step, pet] = useState(0)
	const [burst, setBurst] = useState(0)
	useEffect(() => {
		if (!burst) return
		const timer = setTimeout(() => setBurst(0), 1150)
		return () => clearTimeout(timer)
	}, [burst])
	const phrases = ru
		? ['Погладить Персика', 'Гав! Ещё за ушком', 'Вот так, спасибо!', 'Лапку? Держи!']
		: ['Pet Peach', 'Woof! Behind my ear', 'Perfect, thanks!', 'High five!']
	return (
		<button
			type='button'
			className='companion'
			onClick={() => {
				pet(s => (s + 1) % phrases.length)
				setBurst(b => b + 1)
			}}
		>
			<span aria-live='polite'>{phrases[step]}</span>
			<Image key={step} src='/studio/dog.webp' alt='' width={135} height={135} />
			{burst > 0 && (
				<i aria-hidden key={'burst-' + burst}>
					{[-65, 35, -20, 64, 5, -43].map((x, i) => (
						<PiHeartFill
							key={x}
							style={{ '--dx': x + 'px', '--delay': i * 45 + 'ms' } as CSSProperties}
						/>
					))}
				</i>
			)}
		</button>
	)
}
