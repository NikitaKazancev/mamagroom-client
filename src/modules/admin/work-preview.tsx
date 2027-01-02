'use client'

import { useState, type CSSProperties } from 'react'
import { PiDownloadSimpleBold } from 'react-icons/pi'
import Image from 'next/image'
import type { Breed } from '@/api/breed/breed.api'
import { exampleSplit, workFor } from '@/modules/studio/work'
import { PhotoSlider } from '@/ui/photo-slider/photo-slider'
import styles from './work-preview.module.scss'

export function WorkPreview({ breed }: { breed: Breed }) {
	const ru = breed.language === 'ru'
	const pair = workFor(breed)
	const [position, setPosition] = useState(pair?.example ? exampleSplit : 50)
	const [failed, setFailed] = useState(false)
	const [downloadError, setDownloadError] = useState(false)
	const [downloading, setDownloading] = useState(false)
	async function download(url: string, label: string) {
		setDownloadError(false)
		setDownloading(true)
		try {
			const res = await fetch(url, { credentials: 'omit' })
			if (!res.ok || !res.headers.get('content-type')?.startsWith('image/webp')) throw Error()
			const link = document.createElement('a')
			link.href = URL.createObjectURL(await res.blob())
			link.download = breed.name + ' — ' + label + '.webp'
			link.click()
			setTimeout(() => URL.revokeObjectURL(link.href), 30000)
		} catch {
			setDownloadError(true)
		} finally {
			setDownloading(false)
		}
	}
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
		<figure className={styles.main} data-preview={pair.example ? 'demo' : 'saved'}>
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
			<figcaption className={styles.actions}>
				{(['before', 'after'] as const).map(key => {
					const label = key === 'before' ? before : after
					return (
						<button key={key} type='button' disabled={downloading} onClick={() => download(pair[key], label)}>
							<PiDownloadSimpleBold aria-hidden />
							{ru ? 'Скачать «' + label + '»' : 'Download ' + label}
						</button>
					)
				})}
				{downloadError && <p role='alert'>{ru ? 'Не удалось скачать фото.' : 'Download failed.'}</p>}
			</figcaption>
		</figure>
	)
}
