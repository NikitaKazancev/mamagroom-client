'use client'
import Image from 'next/image'
import { useState } from 'react'
export function Companion({ ru }: { ru: boolean }) {
	const [step, pet] = useState(0)
	const phrases = ru
		? ['Погладить Персика', 'Гав! Ещё за ушком', 'Вот так, спасибо!', 'Лапку? Держи!']
		: ['Pet Peach', 'Woof! Behind my ear', 'Perfect, thanks!', 'High five!']
	return (
		<button type='button' className='companion' onClick={() => pet((step + 1) % phrases.length)}>
			<span aria-live='polite'>{phrases[step]}</span>
			<Image key={step} src='/studio/dog.webp' alt='' width={135} height={135} />
		</button>
	)
}
