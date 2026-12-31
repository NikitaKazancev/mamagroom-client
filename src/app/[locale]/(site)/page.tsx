import type { ResolvingMetadata } from 'next'
import { readRouteParams } from '@/i18n/route-params'
import { routeMetadata } from '@/utils/page-data'
import { optionalBlock } from '@/api/optional'
import { breedApi } from '@/api/breed/breed.api'
import { priceApi } from '@/api/price/price.api'
import { constantApi } from '@/api/constant/constant.api'
import { AcceptCookiePopUpServer } from '@/modules/accept-cookie-pop-up/accept-cookie-pop-up-server'
import { studioCopy } from '@/modules/studio/content'
import { Studio } from '@/modules/studio/studio'
import { Symbols } from '@/modules/studio/icon'
import { jsonLd } from '@/utils/json-ld'
import { LINKS } from '@/constants/links.constants'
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
	const [list, rates, values, query] = await Promise.all([
		optionalBlock('breeds', breedApi.findMany({ language: locale, isDeleted: false }, 'anonymous')),
		optionalBlock('prices', priceApi.findMany({ isDeleted: false }, 'anonymous')),
		optionalBlock('studio', constantApi.findMany({ language: locale, type: 'studio' })),
		searchParams,
	])
	const copy = studioCopy(locale, values ?? {})
	const breeds = (list ?? [])
		.filter(b => b.language === locale && !b.isDeleted)
		.sort((a, b) => a.name.localeCompare(b.name, locale))
	const available = new Set(breeds.map(b => b.id))
	const prices = (rates ?? []).filter(
		p => available.has(p.breedId) && !p.isDeleted && !p.procedure.isDeleted
	)
	const url = publicUrl(locale, 'home')
	const faq = (['One', 'Two', 'Three', 'Four'] as const).map(key => ({
		question: copy[`question${key}`],
		answer: copy[`answer${key}`],
	}))
	const graph = {
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'LocalBusiness',
				name: 'МамагруМ',
				url,
				description: copy.intro,
				address: copy.address,
				telephone: LINKS.foreign.phone,
				email: LINKS.foreign.email,
				hasMap: LINKS.yandex.map,
				image: LINKS.site.url + '/logos/logo-full-512.png',
			},
			{ '@type': 'WebPage', url, name: copy.title + ' ' + copy.accent, inLanguage: locale },
			{ '@type': 'WebSite', url, name: 'МамагруМ', inLanguage: locale },
			{
				'@type': 'FAQPage',
				mainEntity: faq.map(f => ({
					'@type': 'Question',
					name: f.question,
					acceptedAnswer: { '@type': 'Answer', text: f.answer },
				})),
			},
		],
	}
	const initial =
		breeds.find(b => b.id === query.breed) ??
		breeds.find(b => b.type === (query.pet === 'cats' ? 'cat' : 'smallDog')) ??
		breeds.find(b => b.type !== 'cat') ??
		breeds[0]
	return (
		<>
			<script type='application/ld+json' dangerouslySetInnerHTML={{ __html: jsonLd(graph) }} />
			<Symbols />
			<Studio
				key={initial?.id}
				locale={locale}
				copy={copy}
				faq={faq}
				initial={initial?.id}
				breeds={breeds}
				prices={prices}
				failed={!list || !rates}
				missing={!!query.breed && initial?.id !== query.breed}
			>
				<AcceptCookiePopUpServer />
			</Studio>
		</>
	)
}
