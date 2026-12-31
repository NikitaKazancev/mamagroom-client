import 'server-only'
import { hasLocale } from 'next-intl'
import { notFound } from 'next/navigation'
import { routing } from './routing'

export async function readRouteParams<T extends { locale: string }>(route: Promise<T>) {
	const params = await route
	const { locale } = params
	if (!hasLocale(routing.locales, locale)) notFound()
	return { ...params, locale }
}
