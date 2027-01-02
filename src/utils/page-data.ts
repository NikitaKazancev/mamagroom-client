import 'server-only'
import type { Breed } from '@/api/breed/breed.api'
import { pageLanguages, publicUrl, type PublicPage } from '@/i18n/public-routes'
import { Language } from '@/i18n/types'
import { Metadata } from 'next'

export function routeMetadata(locale: Language, page: PublicPage | Breed) {
	const url = publicUrl(locale, page)
	const translated = typeof page === 'string'
	return {
		alternates: {
			canonical: url,
			languages: translated ? pageLanguages(page) : undefined,
		},
		openGraph: {
			url,
			alternateLocale: translated ? (locale === 'ru' ? 'en' : 'ru') : undefined,
		},
		robots: {
			index: true,
			follow: true,
			googleBot: {
				index: true,
				follow: true,
				'max-video-preview': -1,
				'max-image-preview': 'large',
				'max-snippet': -1,
			},
		},
	} satisfies Metadata
}
