import { minutesToHours } from '@/utils/duration'
import { publicUrl } from '@/i18n/public-routes'
import { jsonLd } from '@/utils/json-ld'
import { requireBreed } from '@/api/breed/public-breeds'
import { priceApi } from '@/api/price/price.api'
import { Language } from '@/i18n/types'
import { Prices } from '@/modules/prices/prices'
import { fileApi } from '@/api/file/file.api'
import { ImageSectionWithoutChange } from '../main-image-section/image-section-without-change/image-section-without-change'

export default async function ProceduresById({
	locale,
	id,
	type,
}: {
	locale: Language
	id: string
	type: 'dogs' | 'cats'
}) {
	const [breed, mainImageUrl] = await Promise.all([
		requireBreed(locale, id, type),
		fileApi.findDestination(`pages/${type}`, 'main-bg'),
	])
	// Validate the route before caching prices for this ID.
	const prices = await priceApi.findMany({ breedId: id, isDeleted: false })

	const pageUrl = publicUrl(locale, breed)
	const schemas: object[] = [
		{
			'@context': 'https://schema.org',
			'@type': 'WebPage',
			name: breed.name,
			url: pageUrl,
		},
		{
			'@context': 'https://schema.org',
			'@type': 'WebPageElement',
			name: breed.name,
			url: `${pageUrl}#main`,
		},
		{
			'@context': 'https://schema.org',
			'@type': 'WebPageElement',
			name: breed.name,
			url: `${pageUrl}#prices`,
		},
	]

	prices.forEach(price => {
		schemas.push({
			'@context': 'https://schema.org',
			...(price.maxPrice == null
				? { '@type': 'Offer', price: price.price }
				: { '@type': 'AggregateOffer', lowPrice: price.price, highPrice: price.maxPrice }),
			name: [breed.name, price.procedure.name, minutesToHours(price.time, locale),
				price.weight == null ? null : price.weight + (locale === 'ru' ? ' кг' : ' kg')].filter(Boolean).join(' • '),
			description: price.description?.trim() || price.procedure.description || undefined,
			priceCurrency: 'RUB',
		})
	})

	return (
		<>
			<ImageSectionWithoutChange
				title={breed.name}
				fileUrl={mainImageUrl}
			/>
			{breed.isDeleted ? <p>{locale === 'ru' ? 'Сначала восстановите породу' : 'Restore this breed first'}</p> : <Prices published={prices} id={id} type={type} />}

			{!breed.isDeleted && schemas.map((schema, index) => (
				<script
					key={index}
					type='application/ld+json'
					suppressHydrationWarning
					dangerouslySetInnerHTML={{
						__html: jsonLd(schema),
					}}
				/>
			))}
		</>
	)
}
