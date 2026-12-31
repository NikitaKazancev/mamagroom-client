import { salon } from '@/constants/salon'
import { AcceptCookiePopUpServer } from '../accept-cookie-pop-up/accept-cookie-pop-up-server'
import { Logout } from '@/components/logout/logout'
import { ReloadCache } from '@/components/reload-cache/reload-cache'
import { YandexMap } from '@/components/yandex/map/yandex-map'
import { LINKS } from '@/constants/links.constants'
import { getSession } from '@/context/viewer.server'
import { TelegramIcon } from '@/ui/icons/telegram/telegram'
import { WhatsAppIcon } from '@/ui/icons/whatsapp/whatsapp'
import { Layout } from '@/ui/layout/layout'
import { Logo } from '@/ui/logo/logo'
import { formatPhoneNumber } from '@/utils/functions'
import { getTranslations } from 'next-intl/server'
import Link from 'next/link'
import { Settings } from '../settings/settings'
import styles from './footer.module.scss'

export const Footer = async () => {
	const t = await getTranslations('Footer')
	const tYandex = await getTranslations('Yandex')
	const session = await getSession()

	return (
		<footer className={styles.footer} id='footer'>
			<Layout>
				<div className={styles.content}>
					<div className={styles.left}>
						<Logo
							link={LINKS.yandex.map}
							theme='light'
							className={styles.logo}
							targetBlank
						/>
						<address>
							<Link href={LINKS.yandex.map} target='_blank'>
								{t('address')}
								<br />
								<span>{t('workingHours', { opens: salon.opens, closes: salon.closes })}</span>
							</Link>
							<div className={styles.bottomLinks}>
								<Link href={`tel:${LINKS.foreign.phone}`}>
									{formatPhoneNumber(LINKS.foreign.phone)}
								</Link>
								<Link href={`mailto:${LINKS.foreign.email}`}>
									{LINKS.foreign.email}
								</Link>
								<div className={styles.socialNetworks}>
									<TelegramIcon theme='light' />
									<WhatsAppIcon theme='light' />
								</div>
							</div>
						</address>
					</div>
					<div className={styles.right}>
						<YandexMap
							className={styles.map}
							btnText={tYandex('openMap')}
						/>
					</div>
				</div>
				<div className={styles.bottom}>
					<p>{t('copyright', { year: new Intl.DateTimeFormat('en', { year: 'numeric', timeZone: 'Europe/Moscow' }).format(new Date()) })}</p>
					<AcceptCookiePopUpServer />
				</div>
			</Layout>

			<div className={styles.actions}>
				{session ? (
					<>
						{session.roles.length > 0 && <ReloadCache theme='light' />}
						<Logout />
					</>
				) : (
					<Settings iconClassname={styles.auth} type='auth' formTitle={t('login')} />
				)}
			</div>
		</footer>
	)
}
