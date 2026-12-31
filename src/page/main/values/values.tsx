import { getRoles } from '@/context/viewer.server'
import type { Value } from '@/api/values/values.api'
import { InsideCards } from '@/components/inside-cards/inside-cards'
import { SettingsConstant } from '@/components/settings/constant/settings-constant'
import { GridList } from '@/modules/grid-list/grid-list'
import { AddItem } from '@/modules/settings/add/add-item'
import { Layout } from '@/ui/layout/layout'
import { SectionTitle } from '@/ui/section-title/section-title'
import { Section } from '@/ui/section/section'
import styles from './values.module.scss'

type Props = {
	title?: string
	values: Value[]
}

export const MainPageValues = async ({ title, values }: Props) => {
	const roles = await getRoles()
	return (
		<Section className={styles.main} id='values'>
			<Layout>
				<SettingsConstant
					data={{
						type: 'home-page',
						name: 'values-title',
						value: title,
					}}
					title='Значение'
					iconClassname={styles.settings}
					type='constant_short'
					theme='dark'
					formTitle='Заголовок'
				>
					<SectionTitle text={title ?? ''} color='blue' />
				</SettingsConstant>
				<GridList className={styles.gridList} content={values} />
				<InsideCards data={values} className={styles.insideCards} />
				{roles.valuePost && (
					<AddItem
						data={{
							id: '',
							title: '',
							description: '',
						}}
						type='value'
						className={styles.addItem}
						formTitle='Добавление ценности'
					/>
				)}
			</Layout>
		</Section>
	)
}
