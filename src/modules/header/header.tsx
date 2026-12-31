'use client'

import { HeaderNavbarLink } from '@/api/header-navbar-link/header-navbar-link.api'
import { Navbar } from '@/components/navbar/navbar'
import { LINKS } from '@/constants/links.constants'
import { Link, routing, usePathname } from '@/i18n/routing'
import { Button } from '@/ui/button/button'
import { DropDown } from '@/ui/drop-down/drop-down'
import { TelegramIcon } from '@/ui/icons/telegram/telegram'
import { WhatsAppIcon } from '@/ui/icons/whatsapp/whatsapp'
import { WorldIcon } from '@/ui/icons/world/world'
import { Logo } from '@/ui/logo/logo'
import classNames from 'classnames'
import { useRef, useState, type MouseEvent } from 'react'
import { useLocale } from 'next-intl'
import { isSettingElem } from '../settings/settings'
import styles from './header.module.scss'

type Props = {
	translations: {
		book: string
	}
	navLinks: HeaderNavbarLink[] | null
}

export const Header = ({ translations, navLinks }: Props) => {
	const locale = useLocale()
	const path = usePathname()
	const translated = path.match(/^\/(dogs|cats)(?:\/|$)/)?.[1]
	const destination = translated ? '/' + translated : path
	const [isMenuOpen, setIsMenuOpen] = useState(false)

	const trigger = useRef<HTMLButtonElement>(null)
	const toggleMenu = (e: MouseEvent<HTMLElement>) => {
		if (isSettingElem(e.target as HTMLElement)) return
		setIsMenuOpen(prev => !prev)
	}

	const theme = 'dark'

	return (
		<header className={classNames(styles.header, styles.blur)} id='header'>
			<div className={styles.line}>
				<Logo theme={theme} />
				<Navbar theme={theme} navLinks={navLinks} />
				<div className={styles.rightSection}>
					<DropDown label={locale === 'ru' ? 'Язык' : 'Language'}
						items={routing.locales.map(locale => ({
							title: locale,
							href: destination,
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
				onKeyDown={event => {
					if (!isMenuOpen) return
					const links = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button:enabled, a[href], summary'))
						.filter(node => node.getClientRects().length && !node.closest('[inert]'))
					if (event.key === 'Escape') {
						setIsMenuOpen(false)
						trigger.current?.focus()
					} else if (event.key === 'Tab') {
						const edge = event.shiftKey ? links[0] : links.at(-1)
						if (event.target === edge) {
							event.preventDefault()
							;(event.shiftKey ? links.at(-1) : links[0])?.focus()
						}
					}
				}}
				className={classNames(styles.burger, isMenuOpen && styles.active)}
			>
				<Logo theme={theme} className={styles.logo} />
				<button
					type='button'
					className={styles.burgerCheckbox}
					ref={trigger} onClick={toggleMenu}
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
					onClick={event => {
						if (event.target === event.currentTarget || (event.target as Element).closest('a')) setIsMenuOpen(false)
					}}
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
									<Link href={destination} key={locale} locale={locale}>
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
