import { createNavigation } from 'next-intl/navigation'
import { defineRouting } from 'next-intl/routing'

export const routing = defineRouting({
	locales: ['en', 'ru'],
	defaultLocale: 'ru',
	// Metadata and sitemap declare only translations that exist.
	alternateLinks: false,
})

export const { Link, redirect, usePathname, useRouter, getPathname } =
	createNavigation(routing)
