'use client'
import { useTranslations } from 'next-intl'
export default function PageError() {
	const t = useTranslations('Error')
	return (
		<section role='alert' className='wrap unavailable'>
			<h1>{t('title')}</h1>
			<p>{t('message')}</p>
			<button className='btn' onClick={() => location.reload()}>
				{t('retry')}
			</button>
		</section>
	)
}
