'use client'

import { useTranslations } from 'next-intl'

export default function PageError({ retry }: { retry: () => void }) {
	const t = useTranslations('Error')
	return (
		<section role='alert' className='mx-auto max-w-xl px-6 py-40 text-center'>
			<h1 className='text-2xl font-bold'>{t('title')}</h1>
			<p className='my-4'>{t('message')}</p>
			<button className='underline' onClick={retry}>{t('retry')}</button>
		</section>
	)
}
