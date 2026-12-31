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
		pageName: 'dogs',
		parentMetadata: parent,
		params,
		constantsType: 'dogsPage',
	})
}

export default async function Dogs({ params: routeParams }: { params: Promise<{ locale: string }> }) {
	const params = await readRouteParams(routeParams)
	return <Procedures locale={params.locale} type='dogs' />
}
