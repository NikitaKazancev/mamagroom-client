import { useState } from 'react'
import type { Price } from '@/api/price/price.api'
import type { Breed } from '@/api/breed/breed.api'
import { minutesToHours } from '@/utils/duration'
import { priceLabel, weightKey, weightLabel } from './tariff'
import { Icon } from './icon'

export function Rates({
	breed,
	prices,
	book,
}: {
	breed: Breed
	prices: Price[]
	book: (text: string) => void
}) {
	const [mass, setMass] = useState('')
	const locale = breed.language
	const ru = locale === 'ru'
	const options = new Map(prices.filter(weightKey).map(p => [weightKey(p), p]))
	const rows = prices.filter(p => !mass || !weightKey(p) || mass === weightKey(p))
	const groups = Array.from(new Set(rows.map(p => p.procedureId)))
	if (!prices.length)
		return <p>{ru ? 'Стоимость уточняйте в салоне.' : 'Please ask us for a quote.'}</p>
	return (
		<>
			{options.size > 0 && (
				<div className='filters'>
					<label>
						{ru ? 'Вес питомца' : 'Pet weight'}
						<select id='weight' value={mass} onChange={e => setMass(e.target.value)}>
							<option value=''>{ru ? 'Все варианты' : 'All options'}</option>
							{Array.from(options.values())
								.sort((a, b) => (a.weight ?? 0) - (b.weight ?? 0) || (a.maxWeight ?? 0) - (b.maxWeight ?? 0))
								.map(p => (
									<option key={weightKey(p)} value={weightKey(p)}>{weightLabel(p, locale)}</option>
								))}
						</select>
					</label>
				</div>
			)}
			<div id='result' aria-live='polite' key={mass}>
				{groups.map((id, i) => {
					const choices = rows.filter(p => p.procedureId === id)
					const { name } = choices[0].procedure
					const labels = new Set(choices.map(p => priceLabel(p, locale)))
					return (
						<details key={id} open={i === 0}>
							<summary id={'service-' + i}>
								{name}
								<b>{labels.size === 1 ? priceLabel(choices[0], locale) : (ru ? 'По весу' : 'By weight')}</b>
								<Icon name='chev' />
							</summary>
							{choices.map(p => {
								const duration = minutesToHours(p.time, locale)
								const weight = weightLabel(p, locale)
								const amount = priceLabel(p, locale)
								return (
									<button
										key={p.id}
										className='tariff'
										aria-describedby={'service-' + i}
										onClick={() => book([breed.name, name, weight + ' · ' + duration, amount].join('\n'))}
									>
										<span className='mass'>{weight}</span>
										<span><Icon name='time' /> {duration}</span>
										<b>{amount}</b>
										<Icon name='up' />
									</button>
								)
							})}
						</details>
					)
				})}
			</div>
			<small>
				{prices.some(p => p.id.startsWith('demo-')) &&
					(ru ? 'Демонстрационные тарифы. ' : 'Sample prices. ')}
				{ru
					? 'Указано минимальное время визита. Точную стоимость уточнит мастер перед началом ухода.'
					: 'Times shown are minimum visit lengths. Your groomer will confirm the cost before starting.'}
			</small>
		</>
	)
}
