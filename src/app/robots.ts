import type { MetadataRoute } from 'next'
import { LINKS } from '@/constants/links.constants'
import { routing } from '@/i18n/routing'

export default function robots(): MetadataRoute.Robots {
	return {
		rules: {
			userAgent: '*',
			allow: ['/', '/api/static/'],
			disallow: [
				'/api/', '/auth/', '/*utm',
				...routing.locales.flatMap(locale => ['/' + locale + '/auth/', '/' + locale + '/users','/' + locale + '/admin']),
			],
		},
		sitemap: new URL('/sitemap.xml', LINKS.site.url).href,
	}
}
