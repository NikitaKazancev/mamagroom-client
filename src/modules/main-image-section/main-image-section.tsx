import { ConstantDto } from '@/api/constant/constant.types'
import { ExternalPath } from '@/api/file/file.api'
import { SettingsConstant } from '@/components/settings/constant/settings-constant'
import { getRoles } from '@/context/viewer.server'
import { Settings } from '@/modules/settings/settings'
import { Layout } from '@/ui/layout/layout'
import { Section } from '@/ui/section/section'
import Image from 'next/image'
import styles from './main-image-section.module.scss'

type Props = {
	titleData: ConstantDto
	descriptionData: ConstantDto
	fileUrl?: string
	externalPath: ExternalPath
}

export const MainImageSection = async ({
	titleData,
	descriptionData,
	fileUrl,
	externalPath,
}: Props) => {
	const roles = await getRoles()
	const fallback: Partial<Record<ConstantDto['type'], [string,string]>> = {
		'cats-page': ['Кошки', 'Cats'], 'dogs-page': ['Собаки', 'Dogs'],
		'masters-page': ['Мастера', 'Groomers'], 'vacancies-page': ['Вакансии', 'Vacancies'],
	}
	const heading = titleData.value || fallback[titleData.type]?.[titleData.language === 'en' ? 1 : 0] || 'MamagrooM'

	return (
		<Section
			className={styles.main}
			bg={false}
			pTop={false}
			pBottom={false}
			id='main'
		>
			{fileUrl && (
				<Image
					src={fileUrl}
					alt={titleData.value ?? ''}
					preload
					fill
					sizes='100vw'
				/>
			)}
			{roles.filePostPut && (
				<Settings
					iconClassname={styles.settings}
					type='file'
					theme='light'
					data={{ path: externalPath }}
					formTitle='Фото'
				/>
			)}
			<Layout>
				<div className={styles.headers}>
					<SettingsConstant
						data={{
							type: titleData.type,
							name: titleData.name,
							value: titleData.value,
						}}
						title='Значение'
						type='constant_short'
						formTitle='Главный заголовок'
					>
						<h1 className={styles.title}>{heading}</h1>
					</SettingsConstant>
					<SettingsConstant
						data={{
							type: descriptionData.type,
							name: descriptionData.name,
							value: descriptionData.value,
						}}
						title='Значение'
						type='constant_long'
						formTitle='Главное описание'
					>
						<h2 className={styles.description}>{descriptionData.value}</h2>
					</SettingsConstant>
				</div>
			</Layout>
		</Section>
	)
}
