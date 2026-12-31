import { MetadataEditor } from '@/modules/metadata-editor'
import { publicUrl } from '@/i18n/public-routes'
import { readRouteParams } from '@/i18n/route-params'
import { jsonLd } from '@/utils/json-ld'
import { masterApi } from '@/api/master/master.api'
import { Cards } from '@/components/cards/cards'
import { getRoles } from '@/context/viewer.server'
import { MainImageSection } from '@/modules/main-image-section/main-image-section'
import { buildMetadata, generalPageData } from '@/utils/page-data'
import { Metadata, ResolvingMetadata } from 'next'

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
		page: 'masters',
		parentMetadata: parent,
		params,
		constantsType: 'mastersPage',
	})
}

const MastersPage = async ({ params: routeParams }: { params: Promise<{ locale: string }> }) => {
	const params = await readRouteParams(routeParams)
	const [{ constants, mainImageUrl }, masters] = await Promise.all([
		generalPageData({
			params,
			constantsPageType: 'mastersPage',
			mainImagePageType: 'pages/masters',
		}),
		getRoles().then(roles => masterApi.findMany({
			language: params.locale,
			isDeleted: roles.masterPut || roles.masterDelete ? undefined : false,
		})),
	])

	const pageUrl = publicUrl(params.locale, 'masters')
	const schemas = [
		{
			'@context': 'https://schema.org',
			'@type': 'WebPage',
			name: constants.mastersPage_mainTitle,
			description: constants.mastersPage_mainDescription,
			url: pageUrl,
		},
		{
			'@context': 'https://schema.org',
			'@type': 'WebPageElement',
			name: constants.mastersPage_mainTitle,
			description: constants.mastersPage_mainDescription,
			url: `${pageUrl}#main`,
		},
		{
			'@context': 'https://schema.org',
			'@type': 'WebPageElement',
			name: constants.mastersPage_aboutUsTitle,
			description: constants.mastersPage_aboutUsDescription,
			url: `${pageUrl}#masters`,
		},
		{
			'@context': 'https://schema.org',
			'@type': 'ItemList',
			name: constants.mastersPage_valuesTitle,
			itemListElement: masters.filter(master => !master.isDeleted).map(master => ({
				'@type': 'ListItem',
				name: master.position ? master.name + ' (' + master.position + ')' : master.name,
				description: master.description,
				image: master.imageName || undefined,
			})),
		},
	]

	return (
		<>
			<MainImageSection
				titleData={{
					language: params.locale,
					type: 'masters-page',
					name: 'main-title',
					value: constants.mastersPage_mainTitle,
				}}
				descriptionData={{
					language: params.locale,
					type: 'masters-page',
					name: 'main-description',
					value: constants.mastersPage_mainDescription,
				}}
				fileUrl={mainImageUrl}
				externalPath='pages/masters/main-bg'
			/>
			<MetadataEditor constants={constants} page='masters' />
			<Cards title={constants.mastersPage_aboutUsTitle} data={masters} />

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

export default MastersPage
