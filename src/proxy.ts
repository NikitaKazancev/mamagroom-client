import { LINKS } from '@/constants/links.constants'
import type { NextRequest } from 'next/server'
import createIntlMiddleware from 'next-intl/middleware'
import { routing } from './i18n/routing'

const intl = createIntlMiddleware(routing)
const sections = new Map([
	['dogs', '?pet=dogs#price'],
	['cats', '?pet=cats#price'],
	['masters', '#care'],
	['vacancies', '#contacts'],
	['reviews', '#contacts'],
	['users', '/admin?tab=users'],
])
export default function proxy(request: NextRequest) {
	const [, locale, section, id, ...extra] = request.nextUrl.pathname.split('/')
	if ((locale === 'ru' || locale === 'en') && !extra.length) {
		const destination = !id
			? sections.get(section)
			: ['dogs', 'cats', 'breeds'].includes(section) && /^[\w-]+$/.test(id)
				? '?breed=' + id + '#price'
				: undefined
		if (destination)
			return new Response(null, {
				status: 308,
				headers: {
					Location: new URL(
						'/' + locale + destination,
						['localhost', '127.0.0.1'].includes(request.nextUrl.hostname) &&
							request.headers.get('host')?.match(/^(localhost|127[.]0[.]0[.]1)(:\d+)?$/)
							? request.url
							: LINKS.site.url
					).href,
				},
			})
	}
	return intl(request)
}
export const config = {
	matcher: ['/((?!ready$|api|_next|static|.*\\..*).*)'],
}
