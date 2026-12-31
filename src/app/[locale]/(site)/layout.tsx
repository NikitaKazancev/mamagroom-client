import { getToken } from '@/utils/cookies/cookies-server.api'
import { sessionRead } from '@/api/request'
import { ClearSession } from '@/components/clear-session'
import { optionalBlock } from '@/api/optional'
import { SiteSchemas } from '@/modules/site-schemas'
import { readRouteParams } from '@/i18n/route-params'
import { constantApi } from '@/api/constant/constant.api'
import { headerNavbarLinkApi } from '@/api/header-navbar-link/header-navbar-link.api'
import { reviewApi } from '@/api/review/review.api'
import { LINKS } from '@/constants/links.constants'
import { ViewerProvider } from '@/context/viewer'
import { getRoles } from '@/context/viewer.server'
import { Footer } from '@/modules/footer/footer'
import { FullTransparentBlock } from '@/modules/full-transparent-block/full-transparent-block'
import { Header } from '@/modules/header/header'
import { Reviews } from '@/modules/reviews/reviews'
import { EditorProvider } from '@/modules/settings/editor-provider'
import { MyToaster } from '@/ui/toaster/my-toaster'
import { Metadata, Viewport } from 'next'
import { NextIntlClientProvider } from 'next-intl'
import { getTranslations } from 'next-intl/server'
import { Raleway } from 'next/font/google'
import './globals.scss'

const inter = Raleway({
	subsets: ['latin'],
	weight: ['500', '700'],
	display: 'swap',
	style: ['normal'],
})

export async function generateMetadata({
	params: routeParams,
}: {
	params: Promise<{ locale: string }>
}): Promise<Metadata> {
	const params = await readRouteParams(routeParams)
	const [t, constants] = await Promise.all([
		getTranslations({ namespace: 'Metadata', locale: params.locale }),
		optionalBlock('metadata', constantApi.findMany({ language: params.locale, type: 'homePage' })),
	])

	const me = t('me')
	const siteName = t('siteName')
	const title = t('baseTitle')
	const description = constants?.homePage_mainDescription
	const locale = params.locale

	return {
		generator: 'Next.js',
		applicationName: siteName,
		referrer: 'origin-when-cross-origin',
		keywords: t('baseKeywords'),
		authors: {
			name: me,
			url: LINKS.my.telegram,
		},
		creator: me,
		publisher: me,
		title: {
			default: title,
			template: `%s | ${siteName}`,
		},
		description,
		icons: {
			icon: [
				{
					url: '/logos/logo-32.png',
					sizes: '32x32',
					type: 'image/png',
				},
				{
					url: '/logos/logo-192.png',
					sizes: '192x192',
					type: 'image/png',
				},
				{
					url: '/logos/logo-full-256.png',
					sizes: '256x256',
					type: 'image/png',
				},
				{
					url: '/logos/logo-full-512.png',
					sizes: '512x512',
					type: 'image/png',
				},
			],
			apple: '/logos/logo-180.png',
		},
		metadataBase: new URL(LINKS.site.url),
		openGraph: {
			title,
			description,
			type: 'website',
			locale,
			siteName,
			images: {
				url: `${LINKS.site.url}/logos/logo-full-256.png`,
				width: 256,
				height: 256,
				alt: siteName,
			},
			emails: LINKS.foreign.email,
			phoneNumbers: LINKS.foreign.phone,
		},
		verification: {
			google: 'H36KGQNSmi2SdKelkImPwdO69JOYLUcSvNfabDWJ9wU',
			yandex: 'adefe41fd50ead4c',
		},
		manifest: '/manifest.json',
		category: t('category'),
	}
}

export const viewport: Viewport = {
	themeColor: '#0987A0',
}

export default async function RootLayout({
	children,
	params: routeParams,
}: Readonly<{
	children: React.ReactNode
	params: Promise<{ locale: string }>
}>) {
	const params = await readRouteParams(routeParams)
	const language = params.locale
	const [t, roles, constants, reviewsConstants, reviews, navLinks] = await Promise.all([
		getTranslations('General'),
		getRoles(),
		optionalBlock('homePage', constantApi.findMany({ language, type: 'homePage' })),
		optionalBlock('reviews', constantApi.findMany({ language, type: 'reviews' })),
		optionalBlock('review-list', reviewApi.findMany()),
		optionalBlock('menu', getRoles().then(roles => headerNavbarLinkApi.findMany({
			language,
			isDeleted: roles.headerNavbarLinkPut || roles.headerNavbarLinkDelete ? undefined : false,
		}))),
	])

	const session = await sessionRead()
	const revoked = !session.ok && session.status === 401 && !!await getToken()
	return (
		<html lang={params.locale} data-scroll-behavior='smooth'>
			<body className={inter.className}>
				<NextIntlClientProvider>
					<ViewerProvider captchaKey={process.env.NEXT_PUBLIC_GOOGLE_RECAPTCHA_KEY || process.env.CAPTCHA_SITE_KEY} roles={roles} language={params.locale}>
						<MyToaster />
						{revoked && <ClearSession />}
						<FullTransparentBlock />

						<SiteSchemas
							locale={language}
							constants={constants ?? {}}
							reviewsConstants={reviewsConstants ?? {}}
							reviews={reviews ?? []}
						/>

						<EditorProvider>
							<Header translations={{ book: t('book') }} navLinks={navLinks} />
							<main>
								{children}
								{reviews && reviewsConstants
									? <Reviews constants={reviewsConstants} reviews={reviews} />
									: <p role='status' id='reviews'>{language === 'ru' ? 'Отзывы временно недоступны' : 'Reviews temporarily unavailable'}</p>}
							</main>
							<Footer />
						</EditorProvider>
					</ViewerProvider>
				</NextIntlClientProvider>
			</body>
		</html>
	)
}
