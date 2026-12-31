import type { Language } from '@/i18n/types'
import type { FullConstantName } from '@/api/constant/constant.types'
import type { Review } from '@/api/review/review.api'
import { publicUrl } from '@/i18n/public-routes'
import { jsonLd } from '@/utils/json-ld'
import { LINKS } from '@/constants/links.constants'
import { getTranslations } from 'next-intl/server'

type Props = {
	locale: Language
	constants: FullConstantName
	reviewsConstants: FullConstantName
	reviews: Review[]
}

export async function SiteSchemas({ locale, constants, reviewsConstants, reviews }: Props) {
	const tMetadata = await getTranslations({ namespace: 'Metadata', locale })
	const hasRating =
		Number(reviewsConstants.reviews_amount) > 0 &&
		!!reviewsConstants.reviews_rating
	const homeUrl = publicUrl(locale, 'home')
	const schemas: object[] = [
		{
			'@context': 'https://schema.org',
			'@type': 'LocalBusiness',
			name: tMetadata('siteName'),
			image: `${LINKS.site.url}/logos/logo-full-256.png`,
			description: constants.homePage_mainDescription,
			url: homeUrl,
			telephone: LINKS.foreign.phone,
			address: {
				'@type': 'PostalAddress',
				streetAddress: tMetadata('streetAddress'),
				addressLocality: tMetadata('addressLocality'),
				addressRegion: 'Московская область',
				postalCode: '141018',
				addressCountry: 'RU',
				telephone: LINKS.foreign.phone,
			},
			openingHours: 'Tu-Su 10:00-21:00',
			openingHoursSpecification: {
				'@type': 'OpeningHoursSpecification',
				opens: '10:00',
				closes: '21:00',
				dayOfWeek: [
					'Tuesday',
					'Wednesday',
					'Thursday',
					'Friday',
					'Saturday',
					'Sunday',
				],
			},
			geo: {
				'@type': 'GeoCoordinates',
				latitude: '55.9016',
				longitude: '37.7249',
			},
			sameAs: [LINKS.foreign.telegram, LINKS.foreign.whatsapp],
			aggregateRating: !hasRating
				? undefined
				: {
						'@type': 'AggregateRating',
						ratingValue: reviewsConstants.reviews_rating,
						reviewCount: reviewsConstants.reviews_amount,
						ratingCount: reviewsConstants.reviews_amount,
					},
		},
		{
			'@context': 'https://schema.org',
			'@type': 'WebSite',
			name: tMetadata('siteName'),
			url: homeUrl,
		},
		{
			'@context': 'https://schema.org',
			'@type': 'WPHeader',
			name: tMetadata('headerName'),
			description: tMetadata('headerDescription'),
			url: `${homeUrl}#header`,
		},
		{
			'@context': 'https://schema.org',
			'@type': 'WebPageElement',
			name: reviewsConstants.reviews_title,
			description: tMetadata('reviewsDescription'),
			url: `${homeUrl}#reviews`,
		},
		{
			'@context': 'https://schema.org',
			'@type': 'WPFooter',
			name: tMetadata('footerName'),
			description: tMetadata('footerDescription'),
			url: `${homeUrl}#footer`,
		},
	]
	reviews.forEach(review => {
		schemas.push({
			'@context': 'https://schema.org',
			'@type': 'Review',
			author: { '@type': 'Person', name: review.name },
			datePublished: review.date,
			reviewRating: {
				'@type': 'Rating',
				ratingValue: review.rating.toString(),
			},
			reviewBody: review.description,
			itemReviewed: {
				'@type': 'Organization',
				name: tMetadata('siteName'),
				logo: `${LINKS.site.url}/logos/logo-full-256.png`,
				url: LINKS.site.url,
			},
		})
	})

	return schemas.map((schema, index) => (
		<script
			key={index}
			type='application/ld+json'
			dangerouslySetInnerHTML={{ __html: jsonLd(schema) }}
		/>
	))
}
