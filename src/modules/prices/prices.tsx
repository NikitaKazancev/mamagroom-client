import { priceApi, type Price } from '@/api/price/price.api'
import { procedureApi } from '@/api/procedure/procedure.api'
import { LINKS } from '@/constants/links.constants'
import { getLanguage, getRoles } from '@/context/viewer.server'
import { Link } from '@/i18n/routing'
import { Layout } from '@/ui/layout/layout'
import { Section } from '@/ui/section/section'
import { getTranslations } from 'next-intl/server'
import { AddItem } from '../settings/add/add-item'
import { Table } from '../table/table'
import styles from './prices.module.scss'

export const Prices = async ({
	published,
	id,
	type,
}: {
	id: string
	published: Price[]
	type: 'dogs' | 'cats'
}) => {
	const [roles, language] = await Promise.all([getRoles(), getLanguage()])
	const [prices, procedures, t] = await Promise.all([
		roles.priceRestore || roles.priceDelete ? priceApi.findMany({ breedId: id }) : published,
		roles.pricePost || roles.priceProcedure ? procedureApi.findMany({ language, isDeleted: false }) : [],
		getTranslations('Table'),
	])
	const showWeight =
		roles.priceProcedure ||
		roles.priceDelete ||
		prices.some(row => row.weight != null || row.maxWeight != null)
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
						{roles.pricePost && (
							<AddItem
								data={{
									id: '',
									breedId: id,
									procedureId: '',
									price: 1000,
									time: 60,
								}}
								type='price'
								className={styles.addItem}
								procedures={procedures}
								formTitle='Добавление цены'
							/>
						)}
					</div>
				</Layout>
			</Section>
		</>
	)
}
