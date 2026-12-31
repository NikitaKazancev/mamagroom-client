import { publicUrl } from '@/i18n/public-routes'
import { jsonLd } from '@/utils/json-ld'
import { requireBreed } from '@/api/breed/public-breeds'
import { priceApi } from '@/api/price/price.api'
import { UseTranslation } from '@/components/use-translation/use-translation'
import { Language } from '@/i18n/types'
import { Prices } from '@/modules/prices/prices'
import { generalPageData } from '@/utils/page-data'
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
	const breed = await requireBreed(locale, id, type)
	const { mainImageUrl } = await generalPageData({
		params: { locale },
		constantsPageType: `${type}Page`,
		mainImagePageType: `pages/${type}`,
	})
	const prices = await priceApi.findMany({
		breedId: id,
		isDeleted: false,
	})

	const pageUrl = publicUrl(locale, breed)
	const schemas = [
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
	] as any[]

	prices.forEach(price => {
		schemas.push({
			'@context': 'https://schema.org',
			'@type': 'Offer',
			name: `${breed.name} (${price.procedure.name})`,
			description: `${breed.name} (${price.procedure.name})`,
			price: price.price,
			priceCurrency: 'RUB',
		})
	})

	return (
		<>
			<UseTranslation />
			<ImageSectionWithoutChange
				title={breed.name}
				fileUrl={mainImageUrl}
			/>
			<Prices id={id} type={type} />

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
