import { readRouteParams } from '@/i18n/route-params'
import Procedures from '@/modules/procedures/procedures'
import { buildMetadata } from '@/utils/page-data'
import { Metadata, ResolvingMetadata } from 'next'

export async function generateMetadata(
	{
		params: routeParams,
	}: {
		params: Promise<{ locale: string }>
	},
	parent: ResolvingMetadata
): Promise<Metadata> {
	const params = await readRouteParams(routeParams)
	return await buildMetadata({
		pageName: 'cats',
		parentMetadata: parent,
		params,
		constantsType: 'catsPage',
	})
}

export default async function Cats({ params: routeParams }: { params: Promise<{ locale: string }> }) {
	const params = await readRouteParams(routeParams)
	return <Procedures locale={params.locale} type='cats' />
}
