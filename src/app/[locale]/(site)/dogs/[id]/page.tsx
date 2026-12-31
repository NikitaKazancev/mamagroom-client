import { readRouteParams } from '@/i18n/route-params'
import { requireBreed } from '@/api/breed/public-breeds'
import ProceduresById from '@/modules/procedures/procedures-by-id'
import { buildMetadata } from '@/utils/page-data'
import { Metadata, ResolvingMetadata } from 'next'

export async function generateMetadata(
	{
		params: routeParams,
	}: {
		params: Promise<{ locale: string; id: string }>
	},
	parent: ResolvingMetadata
): Promise<Metadata> {
	const params = await readRouteParams(routeParams)
	const breed = await requireBreed(params.locale, params.id, 'dogs')

	return await buildMetadata({
		page: breed,
		parentMetadata: parent,
		params,
		constantsType: 'dogsPage',
	})
}

export default async function Dogs({
	params: routeParams,
}: {
	params: Promise<{ locale: string; id: string }>
}) {
	const params = await readRouteParams(routeParams)
	return <ProceduresById locale={params.locale} id={params.id} type='dogs' />
}
