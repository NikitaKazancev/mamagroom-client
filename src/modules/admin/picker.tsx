'use client'
import { PiCat, PiDog } from 'react-icons/pi'
import { useState } from 'react'
import { useLocale } from 'next-intl'
import type { Breed } from '@/api/breed/breed.api'
export function Picker({
	breeds,
	selected,
	photos,
}: {
	breeds: Pick<Breed, 'id' | 'name' | 'type' | 'isDeleted'>[]
	selected?: string
	photos: boolean
}) {
	const locale = useLocale()
	const [search, filter] = useState('')
	const found = breeds.filter(b => b.name.toLowerCase().includes(search.trim().toLowerCase()))
	return (
		<div className='picker'>
			<input
				type='search'
				aria-label='Поиск породы'
				placeholder={locale === 'ru' ? 'Найти породу' : 'Search breeds'}
				value={search}
				onChange={event => filter(event.target.value)}
			/>
			<div>
				{found.map(b => (
					<a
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
					>
						{b.type === 'cat' ? <PiCat aria-hidden /> : <PiDog aria-hidden />}
						{b.name}
						{b.isDeleted ? ' · ×' : ''}
					</a>
				))}
			</div>
			{!found.length && <p>{locale === 'ru' ? 'Нет совпадений' : 'No results'}</p>}
		</div>
	)
}
