import { editRoles, linkRoles } from '@/api/user/user.types'
import { redirect } from 'next/navigation'
import { breedKey } from '@/modules/studio/preferred'
import { getRoles, getSession } from '@/context/viewer.server'
import { readRouteParams } from '@/i18n/route-params'
import {
	PiTrashBold,
	PiClockCounterClockwiseBold,
	PiArrowSquareOutBold,
	PiScissorsBold,
	PiPawPrintFill,
	PiImagesBold,
	PiTextTBold,
	PiUsersThreeBold,
} from 'react-icons/pi'
import { Companion } from '@/modules/admin/companion'
import { Logo } from '@/ui/logo/logo'
import { Trash } from '@/modules/admin/trash'
import { History } from '@/modules/admin/history'
import { readHistory } from '@/api/history'
import { Logout } from '@/components/logout/logout'
import { SignIn } from '@/modules/admin/sign-in'
import { Catalog, Services, Texts } from '@/modules/admin/sections'
import { UsersSection } from '@/modules/users-section/users-section'
import { ClearSession } from '@/components/clear-session'
import { sessionRead } from '@/api/request'
import { getToken } from '@/utils/cookies/cookies-server.api'
import { Link } from '@/i18n/routing'

export default async function Panel({
	params,
	searchParams,
}: {
	params: Promise<{ locale: string }>
	searchParams: Promise<{ tab?: string; breed?: string }>
}) {
	const { locale } = await readRouteParams(params)
	const { tab, breed: requested } = await searchParams
	const breed = typeof requested === 'string' ? breedKey(requested) : undefined
	const ru = locale === 'ru'
	const [user, roles] = await Promise.all([getSession(), getRoles()])
	if (user && !ru) {
		const query = new URLSearchParams()
		if (typeof tab === 'string') query.set('tab', tab)
		if (breed) query.set('breed', breed)
		redirect('/ru/admin' + (query.size ? '?' + query : ''))
	}
	const session = await sessionRead()
	const tabs = [
		[
			'catalog',
			ru ? 'Породы и цены' : 'Breeds & prices',
			roles.breedPost ||
				roles.breedRestore || editRoles.breed.some(key => roles[key]) ||
				roles.breedDelete ||
				roles.priceRestore || editRoles.price.some(key => roles[key]) ||
				roles.pricePost ||
				roles.priceDelete,
		],
		[
			'procedures',
			ru ? 'Все процедуры' : 'All services',
			roles.procedureRestore || roles.procedureName ||
				roles.procedurePost ||
				roles.procedureDelete,
		],
		['photos', ru ? 'До и после' : 'Before & after', editRoles.work.some(key => roles[key])],
		['texts', ru ? 'Тексты' : 'Content', roles.constantPut || Object.values(linkRoles).some(key => roles[key]) || roles.constantDelete],
		['users', ru ? 'Пользователи' : 'Users', roles.fullAccess],
		['trash', ru ? 'Корзина' : 'Trash', roles.deleteMarkedForDeletion],
		['history', ru ? 'История' : 'History', roles.historyGet || roles.historyDelete],
	] as const
	const allowed = tabs.filter(row => row[2])
	const active = allowed.find(row => row[0] === tab) ?? allowed[0]
	const icons = {
		procedures: <PiScissorsBold />,
		catalog: <PiPawPrintFill />,
		photos: <PiImagesBold />,
		texts: <PiTextTBold />,
		users: <PiUsersThreeBold />,
		trash: <PiTrashBold />,
		history: <PiClockCounterClockwiseBold />,
	}
	const path = '/admin'
	const openSite = ru ? 'Открыть сайт' : 'View site'
	return (
		<>
			<header className='panel-header'>
				<div className='panel-bar'>
					<Logo theme='light' />
					{user && active && (
						<nav aria-label={ru ? 'Разделы' : 'Sections'}>
							{allowed.map(([key, title]) => (
								<Link
									prefetch={false}
									key={key}
									href={{
										pathname: path,
										query: {
											tab: key,
											...(breed && (key === 'catalog' || key === 'photos') ? { breed } : {}),
										},
									}}
									aria-current={key === active[0] ? 'page' : undefined}
								>
									{icons[key]}
									{title}
								</Link>
							))}
						</nav>
					)}
					<Companion ru={ru} />
				</div>
				<div className='panel-tools'>
					<Link href='/' aria-label={openSite} title={openSite}>
						<PiArrowSquareOutBold aria-hidden />
						<span>{openSite} ↗</span>
					</Link>
					{user && (
						<div>
							<Logout />
						</div>
					)}
				</div>
			</header>
			<main className={user ? 'panel-body' : 'panel-body welcome'}>
				<div className='panel-heading'>
					<h1>{user && active ? active[1] : ru ? 'Рады видеть!' : 'Welcome!'}</h1>
				</div>
				{!user ? (
					<section className='panel-card'>
						{!session.ok && session.status !== 401 ? (
							<p role='alert'>
								{ru ? 'Сервис входа временно недоступен.' : 'Sign-in unavailable.'}
							</p>
						) : (
							<>
								{!!(await getToken()) && <ClearSession />}
								<p>
									{ru
										? 'Войдите под своей учётной записью сотрудника.'
										: 'Sign in with your staff account.'}
								</p>
								<SignIn title={ru ? 'Войти' : 'Sign in'} />
							</>
						)}
					</section>
				) : !active ? (
					<p>
						{ru
							? 'Нет прав на управление разделами сайта.'
							: 'You have no access to these sections.'}
					</p>
				) : (
					<>
						{active[0] === 'history' ? (
							<History initial={roles.historyGet ? await readHistory({}) : null} canClean={roles.historyDelete} />
						) : active[0] === 'trash' ? (
							<Trash includeUsers={roles.fullAccess} ru={ru} />
						) : active[0] === 'procedures' ? (
							<Services language={locale} />
						) : active[0] === 'users' ? (
							<UsersSection />
						) : active[0] === 'texts' ? (
							<Texts />
						) : (
							<Catalog language={locale} photos={active[0] === 'photos'} selected={breed} />
						)}
					</>
				)}
			</main>
		</>
	)
}
