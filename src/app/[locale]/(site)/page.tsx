import { publicUrl } from '@/i18n/public-routes'
import { readRouteParams } from '@/i18n/route-params'
import { jsonLd } from '@/utils/json-ld'
import { getRoles } from '@/context/viewer.server'
import { mainSliderApi } from '@/api/main-slider/main-slider.api'
import { valueApi } from '@/api/values/values.api'
import { LINKS } from '@/constants/links.constants'
import { MainImageSection } from '@/modules/main-image-section/main-image-section'
import { MainPageAboutUs } from '@/page/main/about-us-section/about-us-section'
import { MainPageProcedures } from '@/page/main/procedures/procedures'
import { MainPageValues } from '@/page/main/values/values'
import type { ResolvingMetadata } from 'next'
import { generalPageData, routeMetadata } from '@/utils/page-data'

export async function generateMetadata(
	{ params }: { params: Promise<{ locale: string }> },
	parent: ResolvingMetadata
) {
	const { locale } = await readRouteParams(params)
	const metadata = routeMetadata(locale, 'home')
	return { ...metadata, openGraph: { ...(await parent).openGraph, ...metadata.openGraph } }
}

export default async function Home({
	params: routeParams,
}: {
	params: Promise<{ locale: string }>
}) {
	const params = await readRouteParams(routeParams)
	const [{ constants, mainImageUrl }, values, slides, roles] = await Promise.all([
		generalPageData({
			params,
			constantsPageType: 'homePage',
			mainImagePageType: 'pages/home',
		}),
		getRoles().then(roles => valueApi.findMany({
			language: params.locale,
			isDeleted: roles.valuePut || roles.valueDelete ? undefined : false,
		})),
		getRoles().then(roles => mainSliderApi.findMany({
			isDeleted: roles.mainSliderPut || roles.mainSliderDelete ? undefined : false,
		})),
		getRoles(),
	])

	const homeUrl = publicUrl(params.locale, 'home')
	const schemas = [
		{
			'@context': 'https://schema.org',
			'@type': 'WebPage',
			name: constants.homePage_mainTitle,
			description: constants.homePage_mainDescription,
			url: homeUrl,
		},
		{
			'@context': 'https://schema.org',
			'@type': 'WebPageElement',
			name: constants.homePage_mainTitle,
			description: constants.homePage_mainDescription,
			url: `${homeUrl}#main`,
		},
		{
			'@context': 'https://schema.org',
			'@type': 'WebPageElement',
			name: constants.homePage_aboutUsTitle,
			description: constants.homePage_aboutUsDescription,
			url: `${homeUrl}#about`,
		},
		{
			'@context': 'https://schema.org',
			'@type': 'VideoObject',
			name: constants.homePage_proceduresForDogsTitle,
			description: constants.homePage_proceduresForDogsDescription,
			uploadDate: '2025-04-13',
			contentUrl: `${LINKS.site.url}/video/dogs/video.mp4`,
			embedUrl: `${homeUrl}#procedures`,
			thumbnailUrl: `${LINKS.site.url}/video/dogs/thumbnail.webp`,
		},
		{
			'@context': 'https://schema.org',
			'@type': 'VideoObject',
			name: constants.homePage_proceduresForCatsTitle,
			description: constants.homePage_proceduresForCatsDescription,
			uploadDate: '2025-04-13',
			contentUrl: `${LINKS.site.url}/video/cats/video.mp4`,
			embedUrl: `${homeUrl}#procedures`,
			thumbnailUrl: `${LINKS.site.url}/video/cats/thumbnail.webp`,
		},
		{
			'@context': 'https://schema.org',
			'@type': 'ItemList',
			name: constants.homePage_valuesTitle,
			itemListElement: values.filter(value => !value.isDeleted).map(value => ({
				'@type': 'ListItem',
				name: value.title,
				description: value.description,
				image: value.imageName,
			})),
		},
	]

	return (
		<>
			<MainImageSection
				titleData={{
					type: 'home-page',
					name: 'main-title',
					value: constants.homePage_mainTitle,
				}}
				descriptionData={{
					type: 'home-page',
					name: 'main-description',
					value: constants.homePage_mainDescription,
				}}
				fileUrl={mainImageUrl}
				externalPath='pages/home/main-bg'
			/>
			<MainPageAboutUs
				slides={slides.filter(slide => slide.imageName || roles.mainSliderPut || roles.mainSliderDelete)}
				title={constants.homePage_aboutUsTitle}
				description={constants.homePage_aboutUsDescription}
			/>
			<MainPageProcedures
				dogsTitle={constants.homePage_proceduresForDogsTitle}
				dogsDescription={constants.homePage_proceduresForDogsDescription}
				catsTitle={constants.homePage_proceduresForCatsTitle}
				catsDescription={constants.homePage_proceduresForCatsDescription}
			/>
			<MainPageValues values={values} title={constants.homePage_valuesTitle} />

			{schemas.map((schema, index) => (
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
