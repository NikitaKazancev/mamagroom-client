import type { Copy } from './content'
import type { MessengerLink } from '@/api/constant/messenger'
import { useRef, useState, useEffect } from 'react'
import { LINKS, serviceBookingUrl } from '@/constants/links.constants'
import { Icon } from './icon'

export type Visit =
	| { mode: 'ask' | 'book' }
	| { mode: 'selection'; bookingUrl?: string | null; text: string }

export function Booking({ visit, ru, close, copy, links }: {
	copy: Copy; visit: Visit; ru: boolean; close: () => void; links: MessengerLink[]
}) {
	const ref = useRef<HTMLDialogElement>(null)
	const [copied, setCopied] = useState('')
	useEffect(() => {
		ref.current?.showModal()
	}, [])
	const ask = visit.mode === 'ask'
	const selected = visit.mode === 'selection'
	const serviceUrl = selected ? serviceBookingUrl(visit.bookingUrl) : undefined
	const description = selected ? visit.text : ask ? (links.length ? copy.askNote :
		ru ? 'Позвоните нам, чтобы уточнить цену.' : 'Call us for a quote.') : copy.bookingNote
	async function copyMessage() {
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
			<div className='scribble'>{copy.bookingBrand}</div>
			<h2 id='visitTitle'>
				{ask
					? copy.askTitle
					: selected
						? copy.selection
						: copy.bookingTitle}
			</h2>
			<div id='summary'>
				<p>{description}</p>
				{selected && (
					<button className='link' onClick={copyMessage}>
						<Icon name='copy' />{' '}
						{copied || copy.copySelection}
					</button>
				)}
			</div>
			{!ask && (
				<a id='go' className='btn' target='_blank' rel='noopener noreferrer' href={serviceUrl ?? LINKS.dikidi.book}>
					{copy.bookingLink} <Icon name='up' />
				</a>
			)}
			{links.map(({ name, value }) => (
				<a key={name} data-messenger={name} className='btn outline' href={value} target='_blank' rel='noopener noreferrer'>
					{copy[name]} <Icon name='up' />
				</a>
			))}
			{ask && !links.length && <a className='btn outline' href={'tel:' + LINKS.foreign.phone}>
				{LINKS.foreign.phone} <Icon name='up' />
			</a>}
			{selected && <small>{serviceUrl ? copy.bookingWarning : copy.bookingNote}</small>}
		</dialog>
	)
}
