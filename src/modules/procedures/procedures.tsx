import { MetadataEditor } from '@/modules/metadata-editor'
import { publicUrl } from '@/i18n/public-routes'
import { jsonLd } from '@/utils/json-ld'
import { getRoles } from '@/context/viewer.server'
import { breedApi } from '@/api/breed/breed.api'
import { Language } from '@/i18n/types'
import { Breeds } from '@/modules/breeds/breeds'
import { generalPageData } from '@/utils/page-data'
import { MainImageSection } from '../main-image-section/main-image-section'

export default async function Procedures({
	locale,
	type,
}: {
	locale: Language
	type: 'dogs' | 'cats'
}) {
	const [{ constants, mainImageUrl }, breeds] = await Promise.all([
		generalPageData({
			params: { locale },
			constantsPageType: `${type}Page`,
			mainImagePageType: `pages/${type}`,
		}),
		getRoles().then(roles => breedApi.findMany({
			language: locale,
			type,
			isDeleted: roles.breedPut || roles.breedDelete ? undefined : false,
		})),
	])

	const pageUrl = publicUrl(locale, type)
	const schemas = [
		{
			'@context': 'https://schema.org',
			'@type': 'WebPage',
			name: constants[`${type}Page_mainTitle`],
			description: constants[`${type}Page_mainDescription`],
			url: pageUrl,
		},
		{
			'@context': 'https://schema.org',
			'@type': 'WebPageElement',
			name: constants[`${type}Page_mainTitle`],
			description: constants[`${type}Page_mainDescription`],
			url: `${pageUrl}#main`,
		},
		{
			'@context': 'https://schema.org',
			'@type': 'WebPageElement',
			name: constants[`${type}Page_aboutUsTitle`],
			description: constants[`${type}Page_aboutUsDescription`],
			url: `${pageUrl}#breeds`,
		},
		{
			'@context': 'https://schema.org',
			'@type': 'ItemList',
			name: constants[`${type}Page_valuesTitle`],
			itemListElement: breeds.filter(breed => !breed.isDeleted).map(breed => ({
				'@type': 'ListItem',
				name: breed.name,
			})),
		},
	]

	return (
		<>
			<MainImageSection
				titleData={{
					language: locale,
					type: `${type}-page`,
					name: 'main-title',
					value: constants[`${type}Page_mainTitle`],
				}}
				descriptionData={{
					language: locale,
					type: `${type}-page`,
					name: 'main-description',
					value: constants[`${type}Page_mainDescription`],
				}}
				fileUrl={mainImageUrl}
				externalPath={`pages/${type}/main-bg`}
			/>
			<MetadataEditor constants={constants} page={type} />
			<Breeds type={type} breeds={breeds} />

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
