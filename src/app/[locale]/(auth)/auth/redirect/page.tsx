import { redirect } from 'next/navigation'
import { getLocale } from 'next-intl/server'

export default async function AuthRedirectPage({ searchParams }: {
	searchParams: Promise<{ failure?: string }>
}) {
	const locale = await getLocale()
	const { failure } = await searchParams
	if (!failure) redirect('/' + locale + '/admin')
	const ru = locale === 'ru'
	const conflict = failure === 'conflict'
	return <main>
		<h1>{ru ? 'Вход не выполнен' : 'Sign-in failed'}</h1>
		<p>{conflict
			? (ru ? 'Используйте исходный способ входа для этой почты.' : 'Use the original sign-in method for this email.')
			: (ru ? 'Вход отменён или сервис недоступен. Попробуйте снова.' : 'Sign-in cancelled or unavailable. Please try again.')}</p>
		<a href={'/' + locale}>{ru ? 'Вернуться на сайт' : 'Back to the site'}</a>
	</main>
}
