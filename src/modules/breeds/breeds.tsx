import { procedureApi } from '@/api/procedure/procedure.api'
import type { Breed } from '@/api/breed/breed.api'
import { getLanguage, getRoles } from '@/context/viewer.server'
import { Layout } from '@/ui/layout/layout'
import { Section } from '@/ui/section/section'
import { getTranslations } from 'next-intl/server'
import { BreedsClient } from './breeds-client'
import styles from './breeds.module.scss'

type Props = {
	breeds: Breed[]
	type: 'dogs' | 'cats'
}

export const Breeds = async ({ type, breeds }: Props) => {
	const t = await getTranslations('Procedures')
	const tGeneral = await getTranslations('General')
	const language = await getLanguage()
	const roles = await getRoles()

	const procedures =
		roles.procedurePut || roles.procedureDelete
			? await procedureApi.findMany({ language })
			: []

	return (
		<>
			<div id='breeds' className={styles.identifier}></div>
			<Section>
				<Layout>
					<BreedsClient
						procedures={procedures}
						breeds={breeds}
						type={type}
						translations={{
							smallDog: t('smallDog'),
							mediumDog: t('mediumDog'),
							bigDog: t('bigDog'),
							searchPlaceholder: t('searchPlaceholder'),
							search: tGeneral('search'),
						}}
					/>
				</Layout>
			</Section>
		</>
	)
}
