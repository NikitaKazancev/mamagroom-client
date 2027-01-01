import { useState } from 'react'
import type { Price } from '@/api/price/price.api'
import type { Breed } from '@/api/breed/breed.api'
import { minutesToHours } from '@/utils/duration'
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
	const [mass, setMass] = useState(''),
		[time, setTime] = useState('')
	const ru = breed.language === 'ru'
	const number = new Intl.NumberFormat(breed.language, { maximumFractionDigits: 2 })
	const weight = (n: number | null) =>
		n === null ? (ru ? 'Любой вес' : 'Any weight') : number.format(n) + (ru ? ' кг' : ' kg')
	const duration = (n: number) => minutesToHours(n, breed.language)
	const money = (p: Price) =>
		number.format(p.price) + (p.maxPrice != null ? '–' + number.format(p.maxPrice) : '') + ' ₽'
	const rows = prices.filter(
		p => (!mass || mass === String(p.weight)) && (!time || time === String(p.time))
	)
	const groups = Array.from(new Set(rows.map(p => p.procedureId)))
	const all = ru ? 'Все' : 'All'
	if (!prices.length)
		return <p>{ru ? 'Стоимость уточняйте в салоне.' : 'Please ask us for a quote.'}</p>
	return (
		<>
			<div className='filters'>
				<label>
					{ru ? 'Вес' : 'Weight'}
					<select id='weight' value={mass} onChange={e => setMass(e.target.value)}>
						<option value=''>{all}</option>
						{Array.from(new Set(prices.map(p => p.weight)))
							.sort((a, b) => (a ?? 0) - (b ?? 0))
							.map(n => (
								<option key={String(n)} value={String(n)}>
									{weight(n)}
								</option>
							))}
					</select>
				</label>
				<label>
					{ru ? 'Длительность' : 'Duration'}
					<select id='duration' value={time} onChange={e => setTime(e.target.value)}>
						<option value=''>{all}</option>
						{Array.from(new Set(prices.map(p => p.time)))
							.sort((a, b) => a - b)
							.map(n => (
								<option key={n} value={n}>
									{duration(n)}
								</option>
							))}
					</select>
				</label>
			</div>
			<div id='result' aria-live='polite' key={mass + '/' + time}>
				{groups.map((id, i) => {
					const choices = rows.filter(p => p.procedureId === id)
					const { name, description } = choices[0].procedure
					const min = Math.min(...choices.map(p => p.price))
					return (
						<details key={id} open={i === 0}>
							<summary>
								{name}
								<b>
									{choices.length === 1
										? money(choices[0])
										: (ru ? 'от ' : 'from ') + number.format(min) + ' ₽'}
								</b>
								<Icon name='chev' />
							</summary>
							{description && <p>{description}</p>}
							{choices.map(p => {
								const summary = [
									breed.name,
									name,
									weight(p.weight) + ' · ' + duration(p.time),
									money(p),
									p.description,
								]
									.filter(Boolean)
									.join('\n')
								return (
									<button
										key={p.id}
										className='tariff'
										aria-description={(ru ? 'Выбрать ' : 'Choose ') + breed.name + ' · ' + name}
										onClick={() => book(summary)}
									>
										<span className='mass'>
											{weight(p.weight)}
											{p.description && <em>{p.description}</em>}
										</span>
										<span>
											<Icon name='time' /> {duration(p.time)}
										</span>
										<b>{money(p)}</b>
										<Icon name='up' />
									</button>
								)
							})}
						</details>
					)
				})}
				{!groups.length && (
					<>
						<p>
							{ru
								? 'Такого сочетания веса и времени нет в прайсе.'
								: 'No price matches this weight and duration.'}
						</p>
						<button
							className='link'
							id='reset'
							onClick={() => {
								setMass('')
								setTime('')
								document.getElementById('weight')?.focus()
							}}
						>
							{ru ? 'Показать все варианты' : 'Show all options'}
						</button>
					</>
				)}
			</div>
			<small>
				{prices.some(p => p.id.startsWith('demo-')) &&
					(ru ? 'Демонстрационные тарифы. ' : 'Sample prices. ')}
				{ru
					? 'Точную стоимость уточнит мастер перед визитом.'
					: 'Confirm the price with your groomer before your visit.'}
			</small>
		</>
	)
}
