'use client'

import { HeaderNavbarLink } from '@/api/header-navbar-link/header-navbar-link.api'
import { Navbar } from '@/components/navbar/navbar'
import { LINKS } from '@/constants/links.constants'
import { Link, routing } from '@/i18n/routing'
import { Button } from '@/ui/button/button'
import { DropDown } from '@/ui/drop-down/drop-down'
import { TelegramIcon } from '@/ui/icons/telegram/telegram'
import { WhatsAppIcon } from '@/ui/icons/whatsapp/whatsapp'
import { WorldIcon } from '@/ui/icons/world/world'
import { Logo } from '@/ui/logo/logo'
import classNames from 'classnames'
import { useState, type MouseEvent } from 'react'
import { useLocale } from 'next-intl'
import { isSettingElem } from '../settings/settings'
import styles from './header.module.scss'

type Props = {
	translations: {
		book: string
	}
	navLinks: HeaderNavbarLink[]
}

export const Header = ({ translations, navLinks }: Props) => {
	const locale = useLocale()
	const [isMenuOpen, setIsMenuOpen] = useState(false)

	const toggleMenu = (e: MouseEvent<HTMLElement>) => {
		if (isSettingElem(e.target as HTMLElement, styles.navbar)) return
		setIsMenuOpen(prev => !prev)
	}

	const theme = 'dark'

	return (
		<header className={classNames(styles.header, styles.blur)} id='header'>
			<div className={styles.line}>
				<Logo theme={theme} />
				<Navbar theme={theme} navLinks={navLinks} />
				<div className={styles.rightSection}>
					<DropDown
						items={routing.locales.map(locale => ({
							title: locale,
							href: '/',
							locale,
						}))}
						transparentValue={true}
						theme={theme}
						titleElement={<WorldIcon theme={theme} />}
						direction='bottom'
					/>
					<TelegramIcon theme={theme} />
					<WhatsAppIcon theme={theme} />
					<Button
						text={translations.book}
						theme={theme}
						href={LINKS.dikidi.book}
						isExternalLink
					/>
				</div>
			</div>
			<div
				className={classNames(styles.burger, isMenuOpen && styles.active)}
			>
				<Logo theme={theme} className={styles.logo} />
				<button
					type='button'
					className={styles.burgerCheckbox}
					onClick={toggleMenu}
					aria-label={locale === 'ru' ? 'Меню' : 'Menu'}
					aria-expanded={isMenuOpen}
				>
					<span></span>
					<span></span>
					<span></span>
				</button>
				<div
					className={styles.burgerBg}
					inert={!isMenuOpen}
					onClick={toggleMenu}
				>
					<div className={styles.burgerPanel}>
						<Navbar
							theme={'light'}
							navLinks={navLinks}
							className={styles.navbar}
						/>
						<div className={styles.links}>
							<div className={styles.langs}>
								{routing.locales.map(locale => (
									<Link href={'/'} key={locale} locale={locale}>
										{locale}
									</Link>
								))}
							</div>
							<TelegramIcon theme={'light'} />
							<WhatsAppIcon theme={'light'} />
						</div>
						<Button
							text={translations.book}
							theme={'light'}
							href={LINKS.dikidi.book}
							isExternalLink
						/>
					</div>
				</div>
			</div>
			<div className={styles.blurBlock}></div>
		</header>
	)
}
