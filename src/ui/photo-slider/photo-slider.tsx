'use client'

import { useRef, type PointerEvent } from 'react'
import styles from './photo-slider.module.scss'

type Props = {
	label: string
	value: number
	onChange: (value: number) => void
}

export function PhotoSlider({ label, value, onChange }: Props) {
	const input = useRef<HTMLInputElement>(null)
	const gesture = useRef<{
		id: number
		x: number
		y: number
		dragging: boolean
	} | null>(null)

	function move(event: PointerEvent<HTMLDivElement>, released = false) {
		const start = gesture.current
		if (!start || event.pointerId !== start.id) return
		if (released) gesture.current = null
		if (!start.dragging) {
			// Leave vertical swipes to the page. A tap seeks only on release.
			const dx = Math.abs(event.clientX - start.x)
			const dy = Math.abs(event.clientY - start.y)
			if (dy > dx && dy >= 5) {
				gesture.current = null
				return
			}
			if (!released && dx < 5) return
			start.dragging = true
		}
		const { left, width } = event.currentTarget.getBoundingClientRect()
		if (!width) return
		const percent = Math.round((100 * (event.clientX - left)) / width)
		onChange(Math.max(0, Math.min(100, percent)))
	}

	function cancel(event: PointerEvent<HTMLDivElement>) {
		if (gesture.current?.id === event.pointerId) gesture.current = null
	}

	return (
		<div
			className={styles.surface}
			onPointerDown={event => {
				if (!event.isPrimary || event.button !== 0) return
				event.currentTarget.setPointerCapture(event.pointerId)
				gesture.current = {
					id: event.pointerId,
					x: event.clientX,
					y: event.clientY,
					dragging: event.pointerType === 'mouse',
				}
				if (event.pointerType === 'mouse') {
					event.preventDefault()
					input.current?.focus({ preventScroll: true })
					move(event)
				}
			}}
			onPointerMove={event => move(event)}
			onPointerUp={event => move(event, true)}
			onPointerCancel={cancel}
			onLostPointerCapture={cancel}
		>
			<input
				ref={input}
				type='range'
				min='0'
				max='100'
				value={value}
				onChange={event => onChange(event.currentTarget.valueAsNumber)}
				aria-label={label}
			/>
		</div>
	)
}
