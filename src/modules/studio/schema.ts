import type { Price } from '@/api/price/price.api'
import type { Breed } from '@/api/breed/breed.api'
import type { Language } from '@/i18n/types'
import { weightLabel, isMinimum } from './tariff'
import { LINKS } from '@/constants/links.constants'
import type { Copy } from './content'
import type { MessengerLink } from '@/api/constant/messenger'

export function studioGraph(
	locale: Language,
	url: string,
	copy: Copy,
	defaults: Copy,
	faq: { question: string; answer: string }[],
	breeds: Breed[],
	prices: Price[],
	links: MessengerLink[]
) {
	const ru = locale === 'ru'
	const business = LINKS.site.url + '/#studio',
		site = url + '#site',
		page = url + '#page'
	const names = new Map(breeds.map(b => [b.id, b.name]))
	const items = prices
		.filter(
			p =>
				![p.procedureId, p.id].some(id => id.startsWith('demo-')) && names.has(p.breedId)
		)
		.map(p => {
			const name = [
				p.procedure.name,
				names.get(p.breedId),
				p.weight == null && p.maxWeight == null ? '' : weightLabel(p, locale),
				p.time + (ru ? ' мин' : ' min'),
			]
				.filter(Boolean)
				.join(' · ')
			return {
				'@type': 'Offer',
				name,
				url: url + '?breed=' + encodeURIComponent(p.breedId) + '#price',
				priceSpecification: {
					'@type': p.billingMinutes ? 'UnitPriceSpecification' : 'PriceSpecification',
					priceCurrency: 'RUB',
					...(isMinimum(p) ? { minPrice: p.price } : { price: p.price }),
					...(p.billingMinutes && {
						referenceQuantity: {
							'@type': 'QuantitativeValue',
							value: p.billingMinutes,
							unitCode: 'MIN',
						},
					}),
				},
				itemOffered: {
					'@type': 'Service',
					name,
					serviceType: p.procedure.name,
					provider: { '@id': business },
				},
			}
		})
	const logo = LINKS.site.url + '/logos/logo-full-512.png'
	return {
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'LocalBusiness',
				'@id': business,
				name: 'МамагруМ',
				alternateName: 'MamagrooM',
				url,
				description: copy.intro,
				address:
					copy.address === defaults.address
						? {
								'@type': 'PostalAddress',
								addressCountry: 'RU',
								addressRegion: ru ? 'Московская область' : 'Moscow Oblast',
								addressLocality: ru ? 'Мытищи' : 'Mytishchi',
								streetAddress: ru
									? 'Новомытищинский пр-т, 41к1'
									: '41 bldg 1, Novomytishchinsky Ave',
							}
						: copy.address,
				openingHoursSpecification:
					copy.hours === defaults.hours
						? [
								{
									'@type': 'OpeningHoursSpecification',
									dayOfWeek: [
										'Tuesday',
										'Wednesday',
										'Thursday',
										'Friday',
										'Saturday',
										'Sunday',
									].map(day => 'https://schema.org/' + day),
									opens: '10:00',
									closes: '21:00',
								},
							]
						: undefined,
				telephone: LINKS.foreign.phone,
				email: LINKS.foreign.email,
				hasMap: LINKS.yandex.map,
				sameAs: links.length ? links.map(link => link.value) : undefined,
				logo,
				image: logo,
				hasOfferCatalog: items.length
					? { '@type': 'OfferCatalog', name: ru ? 'Груминг' : 'Grooming', itemListElement: items }
					: undefined,
			},
			{
				'@type': 'WebPage',
				'@id': page,
				url,
				name: copy.title + ' ' + copy.accent,
				inLanguage: locale,
				isPartOf: { '@id': site },
				about: { '@id': business },
				hasPart: { '@id': url + '#faq' },
			},
			{
				'@type': 'WebSite',
				'@id': site,
				url,
				name: 'МамагруМ',
				inLanguage: locale,
				publisher: { '@id': business },
			},
			{
				'@type': 'FAQPage',
				'@id': url + '#faq',
				inLanguage: locale,
				mainEntity: faq.map(f => ({
					'@type': 'Question',
					name: f.question,
					acceptedAnswer: { '@type': 'Answer', text: f.answer },
				})),
			},
		],
	}
}
