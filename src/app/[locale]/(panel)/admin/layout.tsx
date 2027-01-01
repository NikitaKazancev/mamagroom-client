import { NextIntlClientProvider } from 'next-intl'
import { readRouteParams } from '@/i18n/route-params'
import { ViewerProvider } from '@/context/viewer'
import { getRoles } from '@/context/viewer.server'
import { EditorProvider } from '@/modules/settings/editor-provider'
import { MyToaster } from '@/ui/toaster/my-toaster'
import '../../(site)/globals.scss'
import './panel.css'
import '@/ui/fields.css'

export const metadata = { title: 'МамагруМ · Управление', robots: { index: false, follow: false } }
export default async function PanelLayout({
	children,
	params,
}: {
	children: React.ReactNode
	params: Promise<{ locale: string }>
}) {
	const { locale } = await readRouteParams(params)
	return (
		<html lang={locale}>
			<body className='panel'>
				<NextIntlClientProvider>
					<ViewerProvider
						language={locale}
						roles={await getRoles()}
						captchaKey={
							process.env.NEXT_PUBLIC_GOOGLE_RECAPTCHA_KEY || process.env.CAPTCHA_SITE_KEY
						}
					>
						<MyToaster />
						<EditorProvider>{children}</EditorProvider>
					</ViewerProvider>
				</NextIntlClientProvider>
			</body>
		</html>
	)
}
