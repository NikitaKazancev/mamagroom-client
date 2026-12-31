import { Layout } from '@/ui/layout/layout'
import { Section } from '@/ui/section/section'
import Image from 'next/image'
import styles from '../main-image-section.module.scss'

type Props = {
	title?: string
	fileUrl?: string
}

export const ImageSectionWithoutChange = async ({ title, fileUrl }: Props) => {
	return (
		<Section id='main' className={styles.main} bg={false} pTop={false} pBottom={false}>
			{fileUrl && (
				<Image src={fileUrl} alt='МамагруМ' preload fill sizes='100vw' />
			)}
			<Layout>
				<div className={styles.headers}>
					{title && <h1 className={styles.title}>{title}</h1>}
				</div>
			</Layout>
		</Section>
	)
}
