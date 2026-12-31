import type { Breed } from '@/api/breed/breed.api'
import { LINKS } from '@/constants/links.constants'
import { routing } from './routing'
import type { Language } from './types'

export const publicPages = ['home', 'dogs', 'cats', 'masters', 'vacancies'] as const
export type PublicPage = (typeof publicPages)[number]
export type Catalog = 'dogs' | 'cats'

export function catalogFor(breed: Pick<Breed, 'type'>): Catalog {
	return breed.type === 'cat' ? 'cats' : 'dogs'
}

export function breedPath(breed: Pick<Breed, 'id' | 'type'>) {
	return LINKS.pages[catalogFor(breed)] + '/' + encodeURIComponent(breed.id)
}

export function publicUrl(locale: Language, page: PublicPage | Breed) {
	const path = typeof page === 'string' ? LINKS.pages[page] : breedPath(page)
	return new URL('/' + locale + (path === '/' ? '' : path), LINKS.site.url).href
}

// Breed IDs are locale-specific. Only fixed pages have known translations.
export function pageLanguages(page: PublicPage) {
	return {
		...Object.fromEntries(routing.locales.map(locale => [locale, publicUrl(locale, page)])),
		'x-default': publicUrl(routing.defaultLocale, page),
	}
}
