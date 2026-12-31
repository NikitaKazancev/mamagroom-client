import 'server-only'
import { constantApi } from '@/api/constant/constant.api'
import { ConstantType } from '@/api/constant/constant.types'
import { fileApi, FilePath } from '@/api/file/file.api'
import type { Breed } from '@/api/breed/breed.api'
import { pageLanguages, publicUrl, type PublicPage } from '@/i18n/public-routes'
import { Language } from '@/i18n/types'
import { Metadata, ResolvingMetadata } from 'next'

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

export const buildMetadata = async ({
	params,
	constantsType,
	parentMetadata,
	page,
}: {
	params: { locale: Language }
	constantsType: ConstantType
	parentMetadata: ResolvingMetadata
	page: PublicPage | Breed
}): Promise<Metadata> => {
	const constants = await constantApi.findMany({
		language: params.locale,
		type: constantsType,
	})

	if (typeof page !== 'string' && page.isDeleted) {
		return { title: page.name, robots: { index: false, follow: false }, openGraph: null }
	}
	const parent = await parentMetadata
	const title = typeof page === 'string' ? constants[`${constantsType}_mainTitle`] : page.name
	const description = constants[`${constantsType}_mainDescription`]
	const metadata = routeMetadata(params.locale, page)
	return {
		...metadata,
		title,
		description,
		openGraph: {
			...parent.openGraph,
			...metadata.openGraph,
			title,
			description,
		},
	}
}

export const generalPageData = async ({
	params,
	constantsPageType,
	mainImagePageType,
}: {
	params: { locale: Language }
	constantsPageType: ConstantType
	mainImagePageType: FilePath
}) => {
	const constants = await constantApi.findMany({
		language: params.locale,
		type: constantsPageType,
	})

	const mainImageUrl = await fileApi.findDestination(
		mainImagePageType,
		'main-bg'
	)

	return { constants, mainImageUrl }
}
