import { Button } from '@/ui/button/button'
import { useTranslations } from 'next-intl'
import styles from './not-found.module.scss'

export default function NotFound() {
	const t = useTranslations('404')

	return (
		<div className={styles.main}>
			<section aria-hidden='true' className={styles._404} id='_404'>
				<span className={styles.four}></span>
				<span className={styles.zero}></span>
				<span className={styles.four}></span>
			</section>
			<div className={styles.bottom}>
				<h1>{t('message')}</h1>
				<Button theme='dark' text={t('linkText')} href={'/'} />
			</div>
		</div>
	)
}
