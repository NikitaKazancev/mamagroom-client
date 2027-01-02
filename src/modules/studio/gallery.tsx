import type { Copy } from './content'
import Image from 'next/image'
import { useState, type CSSProperties } from 'react'
import type { Breed } from '@/api/breed/breed.api'
import { PhotoSlider } from '@/ui/photo-slider/photo-slider'
import { Icon } from './icon'

import { initialSplit, workFor } from './work'

export function Comparison({ breed, clear, copy, ratesUnavailable }: { ratesUnavailable: boolean; copy: Copy; breed: Breed; clear: () => void }) {
	const ru = breed.language === 'ru',
		pair = workFor(breed)
	const [pos, setPos] = useState(initialSplit)
	const [error, setError] = useState(false)
	const [retried, setRetried] = useState({ before: false, after: false })
	const before = copy.before,
		after = copy.after
	return (
		<>
			<figure>
				{pair && !error ? (
					<>
						<div className='compare' style={{ '--pos': pos + '%' } as CSSProperties}>
							{(['before', 'after'] as const).map(side => (
								<Image
									unoptimized
									key={side + retried[side]}
									id={side}
									className={side}
									src={pair[side]}
									width={900}
									height={900}
									alt={breed.name + ' · ' + (side === 'before' ? before : after)}
									onError={() => {
										if (retried[side]) setError(true)
										else setRetried(previous => ({ ...previous, [side]: true }))
									}}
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
						<figcaption>{copy.slide}</figcaption>
					</>
				) : (
					<div className='compare empty'>
						<Icon name='paw' />
						<p role='status'>
							{error
								? ru
									? 'Фото временно недоступны'
									: 'Photos unavailable'
								: copy.noPhotos}
						</p>
						{error && (
							<button type='button' className='btn outline' onClick={() => {
								setRetried({ before: false, after: false })
								setError(false)
							}}>
								{ru ? 'Повторить' : 'Retry'}
							</button>
						)}
					</div>
				)}
			</figure>
			<div className='story'>
				<div aria-live='polite' aria-atomic='true'>
					<h3 id='subject'>{breed.name}</h3>
					<p id='technique'>{breed.workText ?? copy.exampleText}</p>
				</div>
				{!ratesUnavailable && (
					<>
						<a href='#picked' onClick={clear} id='backRates' className='btn outline'>
							{copy.backPrices} <Icon name='up' />
						</a>
						<small id='breedHint'>{copy.sameBreed}</small>
					</>
				)}
			</div>
		</>
	)
}
