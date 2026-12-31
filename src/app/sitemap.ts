import type { MetadataRoute } from 'next'
import { pageLanguages, publicUrl } from '@/i18n/public-routes'
import { routing } from '@/i18n/routing'
export default function sitemap(): MetadataRoute.Sitemap {
	return routing.locales.map(locale => ({
		url: publicUrl(locale, 'home'),
		alternates: { languages: pageLanguages('home') },
	}))
}
