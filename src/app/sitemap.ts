import type { MetadataRoute } from 'next'
import { publishedBreeds } from '@/api/breed/public-breeds'
import { pageLanguages, publicPages, publicUrl } from '@/i18n/public-routes'
import { routing } from '@/i18n/routing'

// Regenerate the XML from tagged catalog data, without baking the build-time API into it.
export const revalidate = 0

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	const breeds = await publishedBreeds()
	return [
		...publicPages.flatMap(page =>
			routing.locales.map(locale => ({
				url: publicUrl(locale, page),
				alternates: { languages: pageLanguages(page) },
			}))
		),
		...breeds.map(breed => ({ url: publicUrl(breed.language, breed) })),
	]
}
