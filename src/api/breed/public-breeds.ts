import 'server-only'
import { cache } from 'react'
import { notFound } from 'next/navigation'
import { catalogFor, type Catalog } from '@/i18n/public-routes'
import type { Language } from '@/i18n/types'
import { getToken } from '@/utils/cookies/cookies-server.api'
import { fetchResponse } from '../request'
import type { Breed } from './breed.api'

// Never use editor credentials when producing the public sitemap.
export async function publishedBreeds(): Promise<Breed[]> {
	const response = await fetchResponse({
		url: '/breeds?isDeleted=false',
		revalidateTag: 'breeds',
		signal: AbortSignal.timeout(15000),
	})
	if (!response.ok) throw new Error('Cannot load public breeds: ' + response.status)
	const rows: Breed[] = await response.json()
	return rows.filter(breed => !breed.isDeleted)
}

export const requireBreed = cache(async (locale: Language, id: string, catalog?: Catalog) => {
	const response = await fetchResponse({
		url: '/breeds/' + encodeURIComponent(id),
		revalidateTag: 'breeds',
		token: catalog ? await getToken() : undefined,
		signal: AbortSignal.timeout(15000),
	})
	if (response.status === 404) notFound()
	if (!response.ok) throw new Error('Cannot load breed: ' + response.status)
	const breed: Breed = await response.json()
	if (
		breed.id !== id ||
		breed.language !== locale ||
		(!catalog && breed.isDeleted) ||
		(catalog && catalogFor(breed) !== catalog)
	) notFound()
	return breed
})
