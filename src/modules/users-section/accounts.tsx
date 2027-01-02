'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { PiPencilSimpleBold, PiTrashBold, PiArrowUUpLeftBold } from 'react-icons/pi'
import { useRouter } from 'next/navigation'
import { changeAccount } from '@/api/user/user.server'
import { RoleName, roleGroups, type User, type Role } from '@/api/user/user.types'
import type { Roles } from '@/utils/auth/auth'
import { failureMessage } from '@/api/result'
import styles from './users-section.module.scss'

type Selection =
	{ action: 'create'; user?: undefined } | { action: 'edit' | 'remove' | 'restore'; user: User }
type Props = { users: User[]; roles: Roles; actorId: string }

function Editor({
	selection,
	roles,
	close,
}: {
	selection: Selection
	roles: Roles
	close: () => void
}) {
	const { user, action } = selection
	const form = action === 'edit' || action === 'create'
	const dialog = useRef<HTMLDialogElement>(null)
	const router = useRouter()
	const [selected, setSelected] = useState<Role[]>(user?.roles ?? [])
	const [error, setError] = useState('')
	const alert = useRef<HTMLParagraphElement>(null)
	useEffect(() => {
		if (error) alert.current?.focus()
	}, [error])
	const [saving, setSaving] = useState(false)
	const partial = useRef<Role[]>([])
	const full = selected.includes('fullAccess')
	useEffect(() => {
		const el = dialog.current!
		el.showModal()
		return () => el.close()
	}, [])
	async function submit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault()
		if (saving) return
		const data = new FormData(e.currentTarget)
		setSaving(true)
		setError('')
		try {
			const result = await changeAccount({
				action,
				id: user?.id,
				expectedUpdatedAt: user?.updatedAt,
				name: data.get('name'),
				email: data.get('email'),
				password: data.get('password') || undefined,
				roles: selected,
			})
			if (!result.ok) {
				setError(
					result.status === 409
						? 'Проверьте, не занят ли email и не изменились ли данные. Последнего администратора отключить нельзя.'
						: failureMessage(result, 'Проверьте введённые данные.')
				)
				return
			}
			router.refresh()
			close()
		} catch {
			setError('Не получили ответ. Перед повторной отправкой обновите список.')
		} finally {
			setSaving(false)
		}
	}
	return (
		<dialog
			aria-labelledby='account-title'
			className={styles.sheet}
			ref={dialog}
			onCancel={e => {
				e.preventDefault()
				if (!saving) close()
			}}
		>
			<form onSubmit={submit}>
				<div className={styles.formContent}>
					<h2 id='account-title'>
						{
							{
								create: 'Новый сотрудник',
								edit: 'Изменить профиль',
								remove: 'Отключить доступ?',
								restore: 'Восстановить доступ?',
							}[action]
						}
					</h2>
					{form ? (
						<>
							<label>
								Имя
								<input name='name' autoComplete='off' maxLength={150} defaultValue={user?.name} />
							</label>
							<label>
								Электронная почта
								<input
									type='email'
									name='email'
									required
									autoComplete='off'
									defaultValue={user?.email}
								/>
							</label>
							<label>
								{user ? 'Новый пароль · оставьте пустым, чтобы сохранить' : 'Пароль'}
								<input
									type='password'
									autoComplete='new-password'
									name='password'
									required={!user}
									minLength={12}
									maxLength={256}
									placeholder='Не меньше 12 символов'
								/>
							</label>
							{Object.entries(roleGroups).map(([title, keys]) => {
								const allowed = keys.filter(k => roles[k])
								if (!allowed.length) return null
								return <fieldset key={title}>
									<legend>{title}</legend>
									{allowed.map(k => (
										<label key={k}>
											<input
												type='checkbox'
												value={k}
												checked={selected.includes(k)}
												disabled={full && k !== 'fullAccess'}
												onChange={event => {
													if (k === 'fullAccess') {
														if (event.target.checked) partial.current = selected
														setSelected(event.target.checked ? ['fullAccess'] : partial.current)
													} else
														setSelected(
															event.target.checked
																? [...selected, k]
																: selected.filter(v => v !== k)
														)
												}}
											/>
											{RoleName[k]}
										</label>
									))}
									{allowed.some(key => key === 'historyGet') && (
										<p>Просмотр открывает весь журнал, включая данные сотрудников и изменения прав.</p>
									)}
									{keys.some(key => key === 'userGet') && !full && !selected.includes('userGet') &&
										(selected.includes('userPut') || selected.includes('userDelete')) && (
										<p>Для выбора сотрудника в админке требуется право просмотра пользователей.</p>
									)}
								</fieldset>
							})}
							<p>
								{full
									? 'Одна роль открывает все разделы и действия.'
									: 'Без прав сотрудник не сможет изменять сайт.'}{' '}
								{user && 'Смена почты, пароля или прав завершит сеансы сотрудника.'}
							</p>
						</>
					) : (
						<p>
							{user.email} ·{' '}
							{action === 'remove'
								? 'Будут завершены все сеансы. Учётную запись можно восстановить.'
								: 'Сотрудник снова сможет войти с прежними правами.'}
						</p>
					)}
					{error && <p role='alert' ref={alert} tabIndex={-1}>{error}</p>}
				</div>
				<footer>
					<button type='button' disabled={saving} onClick={close}>
						Отмена
					</button>
					<button className='primary' disabled={saving}>
						{saving
							? 'Сохраняем…'
							: form
								? 'Сохранить'
								: action === 'remove'
									? 'Отключить'
									: 'Восстановить'}
					</button>
				</footer>
			</form>
		</dialog>
	)
}

export function Accounts({ users, roles, actorId }: Props) {
	const [expanded, expand] = useState('')
	const [selection, select] = useState<Selection>()
	const [query, search] = useState('')
	const shown = users.filter(u =>
		(u.email + ' ' + (u.name ?? '')).toLowerCase().includes(query.trim().toLowerCase())
	)
	return (
		<section className={'panel-card ' + styles.main}>
			<h2>
				Команда салона{' '}
				{roles.userPost && (
					<button className='primary' onClick={() => select({ action: 'create' })}>
						Добавить сотрудника
					</button>
				)}
			</h2>
			{roles.userGet ? <>
			<input
				type='search'
				aria-label='Найти сотрудника'
				placeholder='Поиск по имени или почте'
				value={query}
				onChange={e => search(e.target.value)}
			/>
			<table>
				<thead>
					<tr>
						<th>Сотрудник</th>
						<th>Права</th>
						<th>Статус</th>
						<th>Действия</th>
					</tr>
				</thead>
				<tbody>
					{shown.map(u => {
						const allowed = u.roles.every(r => roles[r])
						const own = actorId === u.id
						return (
							<tr key={u.id}>
								<td>
									<strong>
										{u.name || u.email.split('@')[0]}
										{own ? ' · Вы' : ''}
									</strong>
									<br />
									{u.email}
								</td>
								<td>
									{u.roles.includes('fullAccess') || !u.roles.length ? (
										<span className={styles.badge}>
											{u.roles.length ? 'Полный доступ' : 'Без прав'}
										</span>
									) : (
										<>
											<button
												aria-expanded={expanded === u.id}
												aria-label={'Права • ' + u.email}
												onClick={() => expand(expanded === u.id ? '' : u.id)}
											>
												Права · {u.roles.length} {expanded === u.id ? '−' : '+'}
											</button>
											{expanded === u.id && (
												<ul>
													{u.roles.map(key => (
														<li key={key}>{RoleName[key]}</li>
													))}
												</ul>
											)}
										</>
									)}
								</td>
								<td>{u.isDeleted ? 'Отключён' : 'Активен'}</td>
								<td>
									<div data-editor data-account-actions>
										{allowed && !own && roles.userDelete && !u.isDeleted && (
											<button
												type='button'
												title='Отключить'
												data-destructive
												aria-haspopup='dialog'
												aria-label={'Отключить • ' + u.email}
												onClick={() => select({ action: 'remove', user: u })}
											>
												<PiTrashBold aria-hidden />
											</button>
										)}
										{allowed && roles.userPut && (
											<button
												type='button'
												title={u.isDeleted ? 'Восстановить' : 'Изменить'}
												aria-haspopup='dialog'
												aria-label={(u.isDeleted ? 'Восстановить' : 'Изменить') + ' • ' + u.email}
												onClick={() =>
													select({ action: u.isDeleted ? 'restore' : 'edit', user: u })
												}
											>
												{u.isDeleted ? <PiArrowUUpLeftBold aria-hidden /> : <PiPencilSimpleBold aria-hidden />}
											</button>
										)}
									</div>
								</td>
							</tr>
						)
					})}
				</tbody>
			</table>
			{!shown.length && <p>Никого не нашли</p>}
			</> : <p>Вы можете добавить сотрудника. Просмотр списка пользователей недоступен.</p>}
			{selection && <Editor roles={roles} selection={selection} close={() => select(undefined)} />}
		</section>
	)
}
