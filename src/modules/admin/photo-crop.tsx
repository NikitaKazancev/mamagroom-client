'use client'

import { useEffect, useRef, useState } from 'react'
import styles from './photo-crop.module.scss'

export async function readPhoto(file: File) {
	if (!file.size || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type))
		throw Error('Unsupported file')
	const photo = new Image()
	const url = URL.createObjectURL(file)
	try {
		photo.src = url
		await photo.decode()
		return photo
	} finally {
		URL.revokeObjectURL(url)
	}
}

// Coordinates in oriented source pixels, shared by preview and export.
type Frame = { x: number; y: number; size: number }
const clamp = (n: number, max: number) => Math.min(max, Math.max(0, n))
function frame(photo: HTMLImageElement, x: number, y: number, size: number): Frame {
	return { x: clamp(x, photo.naturalWidth - size), y: clamp(y, photo.naturalHeight - size), size }
}
function draw(canvas: HTMLCanvasElement, photo: HTMLImageElement, { x, y, size }: Frame) {
	const ctx = canvas.getContext('2d')!
	ctx.clearRect(0, 0, canvas.width, canvas.height)
	ctx.drawImage(photo, x, y, size, size, 0, 0, canvas.width, canvas.height)
}

export async function exportPhoto(photo: HTMLImageElement, area: Frame) {
	const canvas = document.createElement('canvas')
	// Keep two images and the form below the 1 MiB Server Action limit.
	for (const side of [1600, 1200, 900, 640]) {
		canvas.width = canvas.height = Math.min(Math.round(area.size), side)
		draw(canvas, photo, area)
		const blob = await new Promise<Blob | null>(resolve =>
			canvas.toBlob(resolve, 'image/jpeg', 0.9)
		)
		if (blob?.size && blob.size <= 470 * 1024)
			return new File([blob], 'photo.jpg', { type: blob.type })
	}
	throw Error('Image export failed')
}

export function PhotoCrop({ photo, label, cancel, apply }: {
	photo: HTMLImageElement
	label: string
	cancel: () => void
	apply: (area: Frame) => void
}) {
	const dialog = useRef<HTMLDialogElement>(null)
	const canvas = useRef<HTMLCanvasElement>(null)
	const drag = useRef<{ id: number; x: number; y: number; start: Frame } | null>(null)
	const side = Math.min(photo.naturalWidth, photo.naturalHeight)
	const [area, setArea] = useState(() => frame(photo,
		(photo.naturalWidth - side) / 2, (photo.naturalHeight - side) / 2, side))
	useEffect(() => {
		const el = dialog.current!
		el.showModal()
		canvas.current?.focus()
		return () => el.close()
	}, [])
	useEffect(() => { draw(canvas.current!, photo, area) }, [photo, area])

	return (
		<dialog ref={dialog} className={styles.crop} aria-labelledby='crop-title'
			onCancel={event => { event.preventDefault(); cancel() }}>
			<h3 id='crop-title'>Кадрирование · {label}</h3>
			<p id='crop-help'>Перетащите снимок пальцем, мышью или клавишами со стрелками.</p>
			<canvas ref={canvas} width={760} height={760} tabIndex={0} aria-label='Область кадра'
				aria-describedby='crop-help'
				onPointerDown={e => {
					if (!e.isPrimary || e.button !== 0) return
					e.currentTarget.setPointerCapture(e.pointerId)
					drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, start: area }
				}}
				onLostPointerCapture={() => { drag.current = null }}
				onPointerMove={e => {
					const d = drag.current
					if (!d || d.id !== e.pointerId) return
					const scale = d.start.size / e.currentTarget.getBoundingClientRect().width
					setArea(frame(photo, d.start.x + (d.x - e.clientX) * scale,
						d.start.y + (d.y - e.clientY) * scale, d.start.size))
				}}
				onKeyDown={e => {
					const dx = Number(e.key === 'ArrowLeft') - Number(e.key === 'ArrowRight')
					const dy = Number(e.key === 'ArrowUp') - Number(e.key === 'ArrowDown')
					if (!(dx || dy)) return
					e.preventDefault()
					const step = area.size * (e.shiftKey ? 0.1 : 0.025)
					setArea(frame(photo, area.x + dx * step, area.y + dy * step, area.size))
				}}
			/>
			<label>Масштаб
				<input type='range' min={100} max={300} step={1} value={Math.round(100 * side / area.size)}
					onChange={event => {
						const size = 100 * side / event.target.valueAsNumber
						const shift = (area.size - size) / 2
						setArea(frame(photo, area.x + shift, area.y + shift, size))
					}} />
				{Math.round(100 * side / area.size)}%
			</label>
			<footer>
				<button type='button' onClick={cancel}>Отмена</button>
				<button type='button' className='primary' onClick={() => apply(area)}>Применить</button>
			</footer>
		</dialog>
	)
}
