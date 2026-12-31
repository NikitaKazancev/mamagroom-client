import { getRoles } from '@/context/viewer.server'
import { VacancyDto } from '@/api/vacancy/vacancy.api'
import { AddItem } from '@/modules/settings/add/add-item'
import { Button } from '@/ui/button/button'
import { Layout } from '@/ui/layout/layout'
import { Section } from '@/ui/section/section'
import { getTranslations } from 'next-intl/server'
import { SettingsVacancy } from '../settings/vacancy/vacancy-link'
import styles from './feed.module.scss'

type Props = {
	data: VacancyDto[]
}

export const Feed = async ({ data }: Props) => {
	const roles = await getRoles()
	const t = await getTranslations('Vacancies')

	return (
		<Section id='vacancies'>
			<Layout>
				<ul className={styles.main}>
					{data.map(item => (
						<li key={item.id} className={styles.item}>
							{(roles.vacancyPut || roles.vacancyDelete) && (
								<SettingsVacancy
									data={{
										...item,
									}}
									iconClassname={styles.settings}
									theme='dark'
									formTitle={'Изменение вакансии'}
								/>
							)}
							<div className={styles.info}>
								<h4 className={styles.title}>{item.name}</h4>
								<p className={styles.desc}>{item.description}</p>
								{item.link && <Button
									text={t('linkText')}
									theme='dark'
									href={item.link}
									isExternalLink
								/>}
							</div>
						</li>
					))}
				</ul>
				{roles.vacancyPost && (
					<AddItem
						data={{
							id: '',
							name: '',
							description: '',
							link: '',
						}}
						type='vacancy'
						className={styles.addItem}
						formTitle='Добавление вакансии'
					/>
				)}
			</Layout>
		</Section>
	)
}
