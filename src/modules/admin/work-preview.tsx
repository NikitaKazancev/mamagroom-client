'use client'

import { useState, type CSSProperties } from 'react'
import { PiDownloadSimpleBold } from 'react-icons/pi'
import Image from 'next/image'
import type { Breed } from '@/api/breed/breed.api'
import { initialSplit, workFor } from '@/modules/studio/work'
import { PhotoSlider } from '@/ui/photo-slider/photo-slider'
import styles from './work-preview.module.scss'

export function WorkPreview({ breed }: { breed: Breed }) {
	const ru = breed.language === 'ru'
	const pair = workFor(breed)
	const [position, setPosition] = useState(initialSplit)
	const [failed, setFailed] = useState(false)
	if (!pair) return null
	if (failed)
		return (
			<p role='alert'>
				{ru
					? 'Не удалось открыть фото. Загрузите новую пару или обновите страницу.'
					: 'Photo unavailable. Try reloading or uploading a new pair.'}
			</p>
		)
	const before = ru ? 'До' : 'Before',
		after = ru ? 'После' : 'After'
	return (
		<figure className={styles.main} data-preview>
			<div className={styles.photos} style={{ '--split': position + '%' } as CSSProperties}>
				<Image
					src={pair.after}
					loading='eager'
					width={600}
					height={600}
					unoptimized
					alt={breed.name + ' · ' + after}
					onError={() => setFailed(true)}
				/>
				<Image
					src={pair.before}
					loading='eager'
					width={600}
					height={600}
					unoptimized
					alt={breed.name + ' · ' + before}
					onError={() => setFailed(true)}
				/>
				<b>{before}</b>
				<b>{after}</b>
				<span aria-hidden>↔</span>
				<PhotoSlider
					value={position}
					onChange={setPosition}
					label={
						breed.name + (ru ? ' · сравнить до и после ухода' : ' · compare before and after')
					}
				/>
			</div>
		</figure>
	)
}

export function DownloadPhoto({ name, label, url }: { name: string; label: string; url: string }) {
	const [downloadError, setDownloadError] = useState(false)
	const [downloading, setDownloading] = useState(false)
	async function download() {
		setDownloadError(false)
		setDownloading(true)
		try {
			const res = await fetch(url, { credentials: 'omit' })
			if (!res.ok || !res.headers.get('content-type')?.startsWith('image/webp')) throw Error()
			const link = document.createElement('a')
			link.href = URL.createObjectURL(await res.blob())
			link.download = name + ' — ' + label + '.webp'
			link.click()
			setTimeout(() => URL.revokeObjectURL(link.href), 30000)
		} catch {
			setDownloadError(true)
		} finally {
			setDownloading(false)
		}
	}
	const title = 'Скачать «' + label + '»'
	return (
		<>
			<button className={styles.download} type='button' disabled={downloading}
				title={title} aria-label={title} onClick={download}>
				<PiDownloadSimpleBold aria-hidden />
			</button>
			{downloadError && <p className={styles.error} role='alert'>Не удалось скачать фото.</p>}
		</>
	)
}
