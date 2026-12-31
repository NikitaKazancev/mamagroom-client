import { permanentRedirect } from 'next/navigation'
import { requireBreed } from '@/api/breed/public-breeds'
import { breedPath } from '@/i18n/public-routes'
import { readRouteParams } from '@/i18n/route-params'

// Previous sitemap versions advertised /[locale]/breeds/[id].
export default async function LegacyBreed({
	params,
}: {
	params: Promise<{ locale: string; id: string }>
}) {
	const { locale, id } = await readRouteParams(params)
	const breed = await requireBreed(locale, id)
	permanentRedirect('/' + locale + breedPath(breed))
}
