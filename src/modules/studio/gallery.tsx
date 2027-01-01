import Image from 'next/image'
import { useState, type CSSProperties } from 'react'
import type { Breed } from '@/api/breed/breed.api'
import { Icon } from './icon'

const extra: Record<string, string[]> = {
	malt: ['Мальтипу', 'Maltipoo'],
	york: ['Йоркширский терьер', 'Yorkshire Terrier'],
	bichon: ['Бишон фризе', 'Bichon Frise'],
	poodle: ['Той-пудель', 'Toy Poodle'],
	brit: ['Британская', 'British Shorthair'],
	scot: ['Шотландская', 'Scottish Fold'],
	siberian: ['Сибирская', 'Siberian'],
	short: ['Домашняя короткошёрстная', 'Domestic Shorthair'],
}
const examples = {
	smallDog: [
		'Шпиц',
		'Pomeranian',
		'spitz',
		'Вычёсывание подшёрстка и бережная сушка подчёркивают пышный воротник.',
		'A gentle blow-dry brings out the ruff after brushing.',
	],
	mediumDog: [
		'Корги',
		'Corgi',
		'corgi',
		'После вычёсывания и мытья густая шерсть за ушами и на груди ложится ровнее.',
		'Washing and brushing smooth the thick coat around the chest and ears.',
	],
	bigDog: [
		'Лабрадор',
		'Labrador',
		'labrador',
		'Мягкая щётка помогает собрать выпавшую шерсть. После мытья короткая шубка блестит.',
		'A soft brush removes loose hair and a bath brings out the shine.',
	],
	cat: [
		'Мейн-кун',
		'Maine Coon',
		'coon',
		'Длинную шерсть на воротнике разбирают по прядям и аккуратно прочёсывают до самых кончиков.',
		'Long fur around the neck is gently detangled one section at a time.',
	],
}

export function workFor(b: Breed) {
	if (b.beforeImage && b.afterImage)
		return {
			before: b.beforeImage,
			after: b.afterImage,
			title: b.workTitle,
			text: b.workText,
			ai: false,
		}
	const slug = b.id.slice(('demo-' + b.language + '-').length)
	if (
		b.id === 'demo-' + b.language + '-' + slug &&
		Object.hasOwn(extra, slug) &&
		extra[slug][b.language === 'ru' ? 0 : 1] === b.name
	) {
		const base = '/studio/' + slug
		return {
			before: base + '-before.webp',
			after: base + '-after.webp',
			title: b.name,
			text:
				b.language === 'ru'
					? 'Пример того, как может выглядеть шерсть после ухода.'
					: 'An example of how the coat may look after grooming.',
			ai: true,
		}
	}
	const row = examples[b.type],
		ru = b.language === 'ru'
	if (b.id !== 'demo-' + b.language + '-' + b.type || b.name !== row[ru ? 0 : 1]) return null
	const path = '/studio/' + row[2]
	return {
		before: path + '-before.webp',
		after: path + '-after.webp',
		title: ru ? 'Экспресс-линька' : 'De-shedding',
		text: row[ru ? 3 : 4],
		ai: true,
	}
}
export function Comparison({ breed, clear }: { breed: Breed; clear: () => void }) {
	const ru = breed.language === 'ru',
		pair = workFor(breed)
	const [pos, setPos] = useState(50)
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
							<input
								type='range'
								min='0'
								max='100'
								value={pos}
								onChange={e => setPos(Number(e.target.value))}
								aria-label={
									breed.name + (ru ? ' · сравнить до и после ухода' : ' · compare before and after')
								}
							/>
						</div>
						<figcaption>
							{ru ? 'Подвигайте ползунок, чтобы сравнить фото' : 'Drag to compare the photos'}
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
					{pair?.ai && (
						<strong className='credit'>
							{ru
								? 'Иллюстрации созданы ИИ · не работа салона'
								: 'AI illustrations · not salon work'}
						</strong>
					)}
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
