import type { Price } from '@/api/price/price.api'

type Terms = Pick<Price, 'weight' | 'maxWeight' | 'price' | 'priceFrom' | 'maxPrice' | 'billingMinutes'>

export function isMinimum(p: Terms) {
	return p.priceFrom || p.maxPrice != null
}

export function weightKey(p: Terms) {
	return p.weight == null && p.maxWeight == null ? '' : [p.weight, p.maxWeight].join(':')
}

export function weightLabel({ weight, maxWeight }: Terms, locale: string) {
	const ru = locale === 'ru'
	const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 6 }).format
	const kg = ru ? ' кг' : ' kg'
	if (maxWeight != null)
		return (weight == null ? (ru ? 'до ' : 'up to ') : format(weight) + '–') + format(maxWeight) + kg
	return weight == null ? (ru ? 'Любой вес' : 'Any weight') : format(weight) + kg
}

export function priceLabel(p: Terms, locale: string) {
	const ru = locale === 'ru'
	const prefix = isMinimum(p) ? (ru ? 'от ' : 'from ') : ''
	const minutes = p.billingMinutes
	const amount = prefix + new Intl.NumberFormat(locale).format(p.price) + ' ₽'
	if (!minutes) return amount
	if (minutes === 60) return amount + (ru ? ' за час' : ' per hour')
	return amount + (ru ? ' за ' : ' per ') + minutes + (ru ? ' мин' : ' min')
}
