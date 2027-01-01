'use client'
import Link from 'next/link'
import { PiCat, PiDog } from 'react-icons/pi'
import { useState } from 'react'
import { useLocale } from 'next-intl'
import type { Breed } from '@/api/breed/breed.api'
export function Picker({
	breeds,
	selected,
	photos,
}: {
	breeds: (Pick<Breed, 'id' | 'name' | 'nameEn' | 'type' | 'isDeleted'> & { preview?: 'saved' | 'demo' })[]
	selected?: string
	photos: boolean
}) {
	const locale = useLocale()
	const [search, filter] = useState('')
	const marked = locale === 'ru' ? 'Помечена на удаление' : 'Marked for deletion'
	const found = breeds.filter(b => (b.name + ' ' + (b.nameEn ?? '')).toLowerCase().includes(search.trim().toLowerCase()))
	return (
		<div className='picker'>
			<input
				type='search'
				aria-label={locale === 'ru' ? 'Поиск породы' : 'Search breeds'}
				placeholder={locale === 'ru' ? 'Поиск на русском или английском' : 'Search breeds'}
				value={search}
				onChange={event => filter(event.target.value)}
			/>
			<div>
				{found.map(b => (
					<Link
						scroll={false}
						prefetch={false}
						key={b.id}
						href={
							'/' +
							locale +
							'/admin?tab=' +
							(photos ? 'photos' : 'catalog') +
							'&breed=' +
							encodeURIComponent(b.id)
						}
						aria-current={b.id === selected ? 'true' : undefined}
						data-deleted={b.isDeleted || undefined}
						aria-description={b.isDeleted ? marked : undefined}
						title={b.isDeleted ? b.name + ' · ' + marked : b.name}
					>
						{b.type === 'cat' ? <PiCat aria-hidden /> : <PiDog aria-hidden />}
						<span>{b.name}</span>
						{b.preview && (
							<small aria-hidden>
								{b.preview === 'saved'
									? locale === 'ru'
										? 'Фото'
										: 'Photos'
									: locale === 'ru'
										? 'Пример'
										: 'Example'}
							</small>
						)}
					</Link>
				))}
			</div>
			{!found.length && <p>{locale === 'ru' ? 'Нет совпадений' : 'No results'}</p>}
		</div>
	)
}
