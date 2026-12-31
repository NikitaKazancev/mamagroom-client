import { notFound } from 'next/navigation'
import { reviewApi } from '@/api/review/review.api'
import { SettingsReview } from '@/components/settings/review/review-link'
import { getRoles } from '@/context/viewer.server'
import { Link } from '@/i18n/routing'

export const metadata = { robots: { index: false, follow: false } }

export default async function ReviewArchive({ searchParams }: {
	searchParams: Promise<{ after?: string }>
}) {
	const roles = await getRoles()
	if (!roles.reviewPut && !roles.reviewDelete) notFound()
	const { after } = await searchParams
	if (after !== undefined && (typeof after !== 'string' || after.length > 128)) notFound()
	const rows = await reviewApi.findMany(21, after)
	return <section className='mx-auto max-w-3xl px-12 py-32'>
		<h1>Все отзывы</h1>
		{after && <Link href='/reviews'>К началу</Link>}
		{rows.slice(0, 20).map(row => <article key={row.id} className='relative my-6'>
			<h2>{row.name} • {row.date.slice(0, 10)}</h2>
			<p className='whitespace-pre-wrap break-words'>{row.description}</p>
			<SettingsReview data={{ ...row, date: new Date(row.date) }} theme='dark' formTitle={'Изменение отзыва • ' + row.name} />
		</article>)}
		{rows.length > 20 && <Link href={'/reviews?after=' + encodeURIComponent(rows[19].id)}>Следующие отзывы</Link>}
	</section>
}
