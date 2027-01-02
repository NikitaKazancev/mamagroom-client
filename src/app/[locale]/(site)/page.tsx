import type { ResolvingMetadata } from 'next'
import { readRouteParams } from '@/i18n/route-params'
import { routeMetadata } from '@/utils/page-data'
import { optionalBlock } from '@/api/optional'
import { breedApi } from '@/api/breed/breed.api'
import { priceApi } from '@/api/price/price.api'
import { constantApi } from '@/api/constant/constant.api'
import { AcceptCookiePopUpServer } from '@/modules/accept-cookie-pop-up/accept-cookie-pop-up-server'
import { studioCopy } from '@/modules/studio/content'
import { breedKey, preferred } from '@/modules/studio/preferred'
import { LINKS } from '@/constants/links.constants'
import { Studio } from '@/modules/studio/studio'
import { Symbols } from '@/modules/studio/icon'
import { jsonLd } from '@/utils/json-ld'
import { studioGraph } from '@/modules/studio/schema'
import { publicUrl } from '@/i18n/public-routes'

export async function generateMetadata(
	{ params }: { params: Promise<{ locale: string }> },
	parent: ResolvingMetadata
) {
	const { locale } = await readRouteParams(params)
	const metadata = routeMetadata(locale, 'home')
	return { ...metadata, openGraph: { ...(await parent).openGraph, ...metadata.openGraph } }
}
export default async function Home({
	params,
	searchParams,
}: {
	params: Promise<{ locale: string }>
	searchParams: Promise<{ breed?: string; pet?: string }>
}) {
	const { locale } = await readRouteParams(params)
	const [list, rates, values, contacts, query] = await Promise.all([
		optionalBlock('breeds', breedApi.findMany({ language: locale, isDeleted: false }, 'anonymous')),
		optionalBlock('prices', priceApi.findMany({ language: locale, isDeleted: false }, 'anonymous')),
		optionalBlock('studio texts', constantApi.studioTranslations('anonymous')),
		optionalBlock('messenger links', constantApi.messengers('anonymous')),
		searchParams,
	])
	if (!values) {
		const ru = locale === 'ru'
		return (
			<main className='wrap' data-studio-error>
				<section>
					<h1>МамагруМ</h1>
					<p role='status'>{ru ? 'Не удалось загрузить сайт. Запись по телефону и онлайн доступна.' :
						'The site could not load. You can still book online or by phone.'}</p>
					<p><a href={'tel:' + LINKS.foreign.phone}>{LINKS.foreign.phone}</a></p>
					<a className='btn' href={LINKS.dikidi.book}>{ru ? 'Записаться' : 'Book online'}</a>
					<a className='btn outline' href={'/' + locale}>{ru ? 'Повторить' : 'Retry'}</a>
				</section>
			</main>
		)
	}
	const { copy, original } = studioCopy(locale, values)
	const localized = (list ?? [])
		.filter(b => b.language === locale && !b.isDeleted)
		.sort((a, b) => a.name.localeCompare(b.name, locale))
	const available = new Set(localized.map(b => b.id))
	const breeds = localized.map(b => ({ ...b, id: breedKey(b.id) }))
	const prices = (rates ?? []).filter(
		p => available.has(p.breedId) && !p.isDeleted && !p.procedure.isDeleted
	).map(p => ({ ...p, breedId: breedKey(p.breedId) }))
	const url = publicUrl(locale, 'home')
	const faq = (['One', 'Two', 'Three', 'Four'] as const).map(key => ({
		question: copy[`question${key}`],
		answer: copy[`answer${key}`],
	}))
	const links = (contacts ?? []).filter(link => link.value).map(({ name, value }) => ({ name, value }))
	const graph = studioGraph(locale, url, copy, original, faq, breeds, prices, links)
	const selected = typeof query.breed === 'string' ? breedKey(query.breed) : undefined
	const initial =
		breeds.find(b => b.id === selected) ?? preferred(breeds, query.pet === 'cats') ?? breeds[0]
	return (
		<>
			<script type='application/ld+json' dangerouslySetInnerHTML={{ __html: jsonLd(graph) }} />
			<Symbols />
			<Studio
				key={initial?.id}
				locale={locale}
				copy={copy}
				links={links}
				faq={faq}
				initial={initial?.id}
				breeds={breeds}
				prices={prices}
				failed={!list || !rates}
				missing={!!selected && initial?.id !== selected}
			>
				<AcceptCookiePopUpServer />
			</Studio>
		</>
	)
}
