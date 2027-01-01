import Image from 'next/image'
import { useState, type CSSProperties } from 'react'
import type { Breed } from '@/api/breed/breed.api'
import { PhotoSlider } from '@/ui/photo-slider/photo-slider'
import { Icon } from './icon'

import { exampleSplit, workFor } from './work'

export function Comparison({ breed, clear }: { breed: Breed; clear: () => void }) {
	const ru = breed.language === 'ru',
		pair = workFor(breed)
	const [pos, setPos] = useState(pair?.example ? exampleSplit : 50)
	const [error, setError] = useState(false)
	const before = ru ? 'До' : 'Before',
		after = ru ? 'После' : 'After'
	return (
		<>
			<figure>
				{pair && !error ? (
					<>
						<div className='compare' style={{ '--pos': pos + '%' } as CSSProperties}>
							{(['before', 'after'] as const).map(side => (
								<Image
									unoptimized
									key={side}
									id={side}
									className={side}
									src={pair[side]}
									width={900}
									height={900}
									alt={breed.name + ' · ' + (side === 'before' ? before : after)}
									onError={() => setError(true)}
								/>
							))}
							<span>{before}</span>
							<span>{after}</span>
							<div className='grip'>
								<Icon name='compare' />
							</div>
							<PhotoSlider
								value={pos}
								onChange={setPos}
								label={
									breed.name + (ru ? ' · сравнить до и после ухода' : ' · compare before and after')
								}
							/>
						</div>
						<figcaption>
							{pair.example
								? ru
									? 'Визуализация возможного результата. Двигайте ползунок для сравнения.'
									: 'Illustrative grooming example. Drag the slider to compare.'
								: ru
									? 'Подвигайте ползунок, чтобы сравнить фото'
									: 'Drag to compare the photos'}
						</figcaption>
					</>
				) : (
					<div className='compare empty'>
						<Icon name='paw' />
						<p>
							{error
								? ru
									? 'Фото временно недоступны'
									: 'Photos unavailable'
								: ru
									? 'Фото этой породы пока нет'
									: 'No photos of this breed yet'}
						</p>
					</div>
				)}
			</figure>
			<div className='story'>
				<div aria-live='polite' aria-atomic='true'>
					<h3 id='subject'>{pair?.title ?? breed.name}</h3>
					<p id='technique'>{pair?.text}</p>
				</div>
				<a href='#picked' onClick={clear} id='backRates' className='btn outline'>
					{ru ? 'К ценам' : 'See prices'} <Icon name='up' />
				</a>
				<small id='breedHint'>
					{ru ? 'В прайсе выбрана та же порода.' : 'The price list uses the same breed.'}
				</small>
			</div>
		</>
	)
}
