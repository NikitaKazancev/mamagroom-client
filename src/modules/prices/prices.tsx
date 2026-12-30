import { priceApi } from '@/api/price/price.api'
import { procedureApi } from '@/api/procedure/procedure.api'
import { SettingsPriceForm } from '@/components/settings/prices/prices-form'
import { LINKS } from '@/constants/links.constants'
import { getLanguage, getRoles } from '@/context/my-server-context'
import { Link } from '@/i18n/routing'
import { Layout } from '@/ui/layout/layout'
import { Section } from '@/ui/section/section'
import { getTranslations } from 'next-intl/server'
import { AddItem } from '../settings/add/add-item'
import { Table } from '../table/table'
import styles from './prices.module.scss'

export const Prices = async ({
	id,
	type,
}: {
	id: string
	type: 'dogs' | 'cats'
}) => {
	const roles = await getRoles()
	const language = await getLanguage()
	const prices = await priceApi.findMany({
		breedId: id,
		isDeleted:
			roles.priceDelete || roles.pricePut || roles.pricePost
				? undefined
				: false,
	})
	const procedures =
		roles.pricePost || roles.pricePut
			? await procedureApi.findMany({ language, isDeleted: false })
			: []
	const t = await getTranslations('Table')
	const showWeight =
		roles.pricePut ||
		roles.priceDelete ||
		prices.some(row => row.weight != null)
	return (
		<>
			<div id='prices' className={styles.identifier}></div>
			<Section className={styles.main}>
				<Layout>
					<nav className={styles.breadCrumbs}>
						<Link
							href={`${
								type === 'dogs'
									? LINKS.pages.dogs
									: LINKS.pages.cats
							}#breeds`}
						>
							← {type === 'dogs' ? t('dogsLink') : t('catsLink')}
						</Link>
					</nav>
					<div className={styles.prices}>
						{prices.length > 0 ? (
							<Table
								data={prices}
								columns={
									showWeight
										? [
												'procedure',
												'time',
												'weight',
												'price',
											]
										: ['procedure', 'time', 'price']
								}
								procedures={procedures}
								translations={{
									procedureCol: t('procedureCol'),
									timeCol: t('timeCol'),
									priceCol: t('priceCol'),
									weightCol: t('weightCol'),
								}}
							/>
						) : (
							<div>{t('noData')}</div>
						)}
						<AddItem
							data={{
								id: '',
								breedId: id,
								procedureId: '',
								price: 1000,
								time: 60,
							}}
							type='price'
							Component={SettingsPriceForm}
							className={styles.addItem}
							procedures={procedures}
							formTitle='Добавление цены'
						/>
					</div>
				</Layout>
			</Section>
		</>
	)
}
