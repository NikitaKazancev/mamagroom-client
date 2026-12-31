import { publicUrl } from '@/i18n/public-routes'
import { readRouteParams } from '@/i18n/route-params'
import { jsonLd } from '@/utils/json-ld'
import { vacancyApi } from '@/api/vacancy/vacancy.api'
import { Feed } from '@/components/feed/feed'
import { getRoles } from '@/context/viewer.server'
import { MainImageSection } from '@/modules/main-image-section/main-image-section'
import { buildMetadata, generalPageData } from '@/utils/page-data'
import { Metadata, ResolvingMetadata } from 'next'
import { getTranslations } from 'next-intl/server'

export async function generateMetadata(
	{
		params: routeParams,
	}: {
		params: Promise<{ locale: string }>
	},
	parent: ResolvingMetadata
): Promise<Metadata> {
	const params = await readRouteParams(routeParams)
	return await buildMetadata({
		page: 'vacancies',
		parentMetadata: parent,
		params,
		constantsType: 'vacanciesPage',
	})
}

export default async function Vacancies({
	params: routeParams,
}: {
	params: Promise<{ locale: string }>
}) {
	const params = await readRouteParams(routeParams)
	const [{ constants, mainImageUrl }, vacancies, metadata] = await Promise.all([
		generalPageData({
			params,
			constantsPageType: 'vacanciesPage',
			mainImagePageType: 'pages/vacancies',
		}),
		getRoles().then(roles => vacancyApi.findMany({
			language: params.locale,
			isDeleted: roles.vacancyPut || roles.vacancyDelete ? undefined : false,
		})),
		getTranslations('Metadata'),
	])

	const pageUrl = publicUrl(params.locale, 'vacancies')
	const schemas: object[] = [
		{
			'@context': 'https://schema.org',
			'@type': 'WebPage',
			name: constants.vacanciesPage_mainTitle,
			description: constants.vacanciesPage_mainDescription,
			url: pageUrl,
		},
		{
			'@context': 'https://schema.org',
			'@type': 'WebPageElement',
			name: constants.vacanciesPage_mainTitle,
			description: constants.vacanciesPage_mainDescription,
			url: `${pageUrl}#main`,
		},
		{
			'@context': 'https://schema.org',
			'@type': 'WebPageElement',
			name: constants.vacanciesPage_mainTitle,
			description: metadata('vacanciesDescription'),
			url: `${pageUrl}#vacancies`,
		},
	]
	vacancies.filter(job => !job.isDeleted).forEach(job => {
		schemas.push({
			'@context': 'https://schema.org',
			'@type': 'JobPosting',
			title: job.name,
			description: job.description,
			url: job.link || undefined,
		})
	})

	return (
		<>
			<MainImageSection
				titleData={{
					language: params.locale,
					type: 'vacancies-page',
					name: 'main-title',
					value: constants.vacanciesPage_mainTitle,
				}}
				descriptionData={{
					language: params.locale,
					type: 'vacancies-page',
					name: 'main-description',
					value: constants.vacanciesPage_mainDescription,
				}}
				fileUrl={mainImageUrl}
				externalPath='pages/vacancies/main-bg'
			/>
			<Feed data={vacancies} />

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
