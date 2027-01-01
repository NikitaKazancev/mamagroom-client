'use client'

import { useState, type CSSProperties } from 'react'
import Image from 'next/image'
import type { Breed } from '@/api/breed/breed.api'
import { workFor } from '@/modules/studio/work'
import styles from './work-preview.module.scss'

export function WorkPreview({ breed }: { breed: Breed }) {
	const ru = breed.language === 'ru'
	const [position, setPosition] = useState(50)
	const [failed, setFailed] = useState(false)
	const pair = workFor(breed)
	if (!pair)
		return (
			<p data-preview='empty'>
				{ru ? 'Для этой породы пока нет фотографий.' : 'This breed has no photos yet.'}
			</p>
		)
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
		<figure className={styles.main} data-preview={pair.ai ? 'demo' : 'saved'}>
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
				<input
					type='range'
					min='0'
					max='100'
					value={position}
					onChange={event => setPosition(event.currentTarget.valueAsNumber)}
					aria-label={
						breed.name + (ru ? ' · сравнить до и после ухода' : ' · compare before and after')
					}
				/>
			</div>
			<figcaption>
				<strong>
					{pair.ai
						? ru
							? 'ИИ-иллюстрации · пример, не работа салона'
							: 'AI illustrations · not salon work'
						: ru
							? 'Работа салона'
							: 'Salon work'}
				</strong>
				<h3>{pair.title}</h3>
				<p>{pair.text}</p>
				{pair.ai && (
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
