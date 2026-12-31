import { useRef, useState, useEffect } from 'react'
import { LINKS } from '@/constants/links.constants'
import { Icon } from './icon'

export type Visit = { mode: 'ask' | 'book' | 'selection'; text?: string }

export function Booking({ visit, ru, close }: { visit: Visit; ru: boolean; close: () => void }) {
	const ref = useRef<HTMLDialogElement>(null)
	const [copied, setCopied] = useState('')
	useEffect(() => {
		ref.current?.showModal()
	}, [])
	const ask = visit.mode === 'ask'
	const description =
		visit.text ??
		(ask
			? ru
				? 'Напишите нам породу или пришлите фото питомца. Расскажите, какой уход нужен, и мы поможем сориентироваться в цене.'
				: 'Send us a photo or the name of the breed and tell us what care you need.'
			: ru
				? 'Выберите удобное время в сервисе записи или напишите в салон.'
				: 'Pick a time in our booking service or message us.')
	async function copy() {
		try {
			await navigator.clipboard.writeText(description)
			setCopied(ru ? 'Выбор скопирован' : 'Copied')
		} catch {
			const p = ref.current?.querySelector('p')
			if (p) {
				const range = document.createRange()
				range.selectNodeContents(p)
				window.getSelection()?.removeAllRanges()
				window.getSelection()?.addRange(range)
			}
			setCopied(ru ? 'Скопируйте выделенный текст' : 'Copy the selected text')
		}
	}
	return (
		<dialog
			id='visit'
			ref={ref}
			aria-labelledby='visitTitle'
			onClose={close}
			onClick={e => {
				if (e.target !== e.currentTarget) return
				const b = e.currentTarget.getBoundingClientRect()
				if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
					e.currentTarget.close()
			}}
		>
			<button
				className='round'
				id='close'
				aria-label={ru ? 'Закрыть' : 'Close'}
				onClick={() => ref.current?.close()}
			>
				<Icon name='cross' />
			</button>
			<div className='scribble'>{ru ? 'МамагруМ · Мытищи' : 'MamagrooM · Mytishchi'}</div>
			<h2 id='visitTitle'>
				{ask
					? ru
						? 'Уточнить цену'
						: 'Ask for a quote'
					: visit.text
						? ru
							? 'Ваш выбор'
							: 'Your choice'
						: ru
							? 'Записаться'
							: 'Book a visit'}
			</h2>
			<div id='summary'>
				<p>{description}</p>
				{visit.text && (
					<button className='link' onClick={copy}>
						<Icon name='copy' />{' '}
						{copied || (ru ? 'Скопировать для сообщения' : 'Copy for a message')}
					</button>
				)}
			</div>
			{!ask && (
				<a id='go' className='btn' target='_blank' rel='noopener' href={LINKS.dikidi.book}>
					{ru ? 'Перейти в DIKIDI' : 'Book on DIKIDI'} <Icon name='up' />
				</a>
			)}
			<a className='btn outline' href={LINKS.foreign.telegram} target='_blank' rel='noopener'>
				{ru ? 'Спросить в Telegram' : 'Ask on Telegram'} <Icon name='up' />
			</a>
			<small>
				{ru
					? 'Выбор не передаётся автоматически. Подтвердите запись в сервисе или у администратора.'
					: 'Your selection is not sent automatically. Confirm your visit with us or in the booking service.'}
			</small>
		</dialog>
	)
}
