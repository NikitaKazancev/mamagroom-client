import { getTranslations, getLocale } from 'next-intl/server'
import Link from 'next/link'
export default async function NotFound() {
	const t = await getTranslations('404')
	return (
		<main className='wrap unavailable'>
			<h1>{t('message')}</h1>
			<Link className='btn' href={'/' + (await getLocale())}>
				{t('linkText')}
			</Link>
		</main>
	)
}
