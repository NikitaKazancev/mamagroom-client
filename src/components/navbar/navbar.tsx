import type { HeaderNavbarLink } from '@/api/header-navbar-link/header-navbar-link.api'
import { useViewer } from '@/context/viewer'
import { Link } from '@/i18n/routing'
import { AddItem } from '@/modules/settings/add/add-item'
import { DropDown } from '@/ui/drop-down/drop-down'
import classNames from 'classnames'
import { Fragment } from 'react'
import { SettingsHeaderNavbarLink } from '../settings/header-navbar-link/settings-header-navbar-link'
import styles from './navbar.module.scss'

type Props = {
	theme: 'light' | 'dark'
	navLinks: HeaderNavbarLink[] | null
	className?: string
}

export function Navbar({ theme, navLinks, className }: Props) {
	const { roles, language } = useViewer()
	if (!navLinks) return <nav className={classNames(styles.navbar, styles[theme], className)}>
		<ul className={styles.list}>
			{[['dogs', 'Собаки', 'Dogs'], ['cats', 'Кошки', 'Cats'], ['masters', 'Мастера', 'Groomers'], ['vacancies', 'Вакансии', 'Vacancies']].map(([path, ru, en]) =>
				<li key={path} className={styles.item}><Link href={'/' + path}>{language === 'ru' ? ru : en}</Link></li>)}
		</ul>
	</nav>
	const canManage = roles.headerNavbarLinkPut || roles.headerNavbarLinkDelete
	return (
		<nav className={classNames(styles.navbar, styles[theme], className)}>
			<ul className={styles.list}>
				{navLinks.map(({ id, name, link, sublinks, isDeleted }) => {
					if (isDeleted) return null
					if (link) return (
						<li key={id} className={styles.item}>
							<Link className={styles.hover} href={link}>{name}</Link>
						</li>
					)
					const items = sublinks.flatMap(item => item.link && !item.isDeleted
						? [{ id: item.id, title: item.name, href: item.link }] : [])
					if (!items.length) return null
					return (
						<Fragment key={id}>
							<li className={classNames(styles.item, styles.dropDown)}>
								<DropDown items={items} titleElement={name} theme={theme} direction='bottom' className={styles.hover} />
							</li>
							{items.map(item => (
								<li key={item.id} className={classNames(styles.item, styles.shownSublink)}>
									<Link className={styles.hover} href={item.href}>{item.title}</Link>
								</li>
							))}
						</Fragment>
					)
				})}
			</ul>
			{canManage && (
				<details className={styles.manage} data-editor>
					<summary>Правка меню</summary>
					<ul>
						{navLinks.flatMap(item => [item, ...item.sublinks]).map(item => (
							<li key={item.id}>
								<span>{item.parentLinkId ? '↳ ' : ''}{item.name}{item.isDeleted ? ' (удалено)' : ''}</span>
								<SettingsHeaderNavbarLink
									data={item}
									iconClassname={styles.controls}
									theme='dark'
									headerNavbarLinks={navLinks}
									formTitle={'Изменение ссылки • ' + item.name}
								/>
							</li>
						))}
					</ul>
				</details>
			)}
			<AddItem type='header-navbar-link' data={{ id: '', name: '', link: '/', parentLinkId: '' }}
				headerNavbarLinks={navLinks} formTitle='Добавление ссылки' theme={theme} className={styles.addItem} />
		</nav>
	)
}
