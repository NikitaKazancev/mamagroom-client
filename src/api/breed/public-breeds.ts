import 'server-only'
import { breedKey } from '@/modules/studio/preferred'
import { notFound } from 'next/navigation'
import { catalogFor, type Catalog } from '@/i18n/public-routes'
import type { Language } from '@/i18n/types'
import { readApi, requireData } from '../request'
import { breedSchema } from './breed.api'

const list = breedSchema.array()

export async function publishedBreeds() {
	const rows = requireData(await readApi('breeds', list, 'anonymous', { isDeleted: false }))
	return rows.filter(breed => !breed.isDeleted)
}

export async function requireBreed(locale: Language, id: string, catalog?: Catalog) {
	const result = await readApi(
		`breeds/${encodeURIComponent(id)}`,
		breedSchema,
		catalog ? 'catalog' : 'anonymous',
		{ language: locale }
	)
	if (!result.ok && result.status === 404) notFound()
	const breed = requireData(result)
	if (
		breed.id !== breedKey(id) ||
		breed.language !== locale ||
		(!catalog && breed.isDeleted) ||
		(catalog && catalogFor(breed) !== catalog)
	) notFound()
	return breed
}
