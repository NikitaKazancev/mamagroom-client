'use client'

import { useState, type CSSProperties } from 'react'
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
			<figcaption>
				<strong>
					{pair.example
						? ru
							? 'Пример ухода'
							: 'Grooming example'
						: ru
							? 'Работа салона'
							: 'Salon work'}
				</strong>
				<h3>{pair.title}</h3>
				<p>{pair.text}</p>
				{pair.example && (
					<p>
						{ru
							? 'Когда вы сохраните свои снимки, они заменят пример на сайте.'
							: 'Save your own pair to replace this example on the site.'}
					</p>
				)}
			</figcaption>
		</figure>
	)
}
