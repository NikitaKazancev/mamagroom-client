'use client'

import { useRef, useState } from 'react'
import { failureMessage } from '@/api/result'
import { useViewer } from '@/context/viewer'
import { deleteBreed, recoverBreed } from '@/api/breed/breed.server'
import { deletePrice, recoverPrice } from '@/api/price/price.server'
import { deleteProcedure, recoverProcedure } from '@/api/procedure/procedure.server'
import { useRouter } from '@/i18n/routing'
import { PiPencilSimpleBold, PiTrashBold, PiArrowUUpLeftBold } from 'react-icons/pi'
import myToast from '@/utils/dynamics/toast'
import classNames from 'classnames'
import { useOpenEditor } from './editor-provider'
import type { Editor, Item } from './editor'
import { editRoles } from '@/api/user/user.types'
import type { Roles } from '@/utils/auth/auth'
import styles from './settings.module.scss'

export const isSettingElem = (elem: HTMLElement) => !!elem.closest('[data-editor]')

function actions(item: Item, roles: Roles) {
	switch (item.type) {
		case 'breed':
			return {
				edit: editRoles.breed.some(key => roles[key]),
				remove: roles.breedDelete && deleteBreed,
				recover: roles.breedRestore && (() => recoverBreed(item.data)),
			}
		case 'price':
			return {
				edit: editRoles.price.some(key => roles[key]),
				remove: roles.priceDelete && deletePrice,
				recover: roles.priceRestore && (() => recoverPrice(item.data)),
			}
		case 'procedure':
			return {
				edit: editRoles.procedure.some(key => roles[key]),
				remove: roles.procedureDelete && deleteProcedure,
				recover: roles.procedureRestore && (() => recoverProcedure(item.data)),
			}
	}
}

type Props = Editor & { iconClassname?: string; theme?: 'light' | 'dark'; isDeleted?: boolean; blocked?: boolean }

export function Settings(props: Props) {
	const { iconClassname, isDeleted } = props
	const formTitle = props.formTitle
	const { roles } = useViewer()
	const open = useOpenEditor()
	const router = useRouter()
	const [notice, setNotice] = useState('')
	const [pending, setPending] = useState(false)
	const busy = useRef(false)
	const editButton = (
		<button
			type='button'
			data-editor
			aria-haspopup='dialog'
			title={formTitle}
			aria-label={formTitle}
			disabled={pending}
			onClick={() => open(props)}
		>
			<PiPencilSimpleBold aria-hidden />
		</button>
	)

	if (props.type === 'auth' || props.type === 'file' || 'title' in props) {
		return (
			<button
				type='button'
				data-editor
				aria-haspopup='dialog'
				aria-label={formTitle}
				onClick={() => open(props)}
			>
				<PiPencilSimpleBold aria-hidden />
			</button>
		)
	}

	const { id, updatedAt } = props.data
	if (!id) return null
	const { edit, remove, recover } = actions(props, roles)
	const change = isDeleted
		? !props.blocked && recover
		: remove && updatedAt && (() => remove(id, updatedAt))

	async function update() {
		if (busy.current || !change) return
		busy.current = true
		setPending(true)
		try {
			setNotice('')
			const result = await change().catch(() => null)
			if (!result?.ok) {
				const error = result
					? failureMessage(result, 'Проверьте поля и обновите страницу.')
					: 'Не удалось получить ответ сервера.'
				setNotice(error)
				return
			}
			const message = result.cacheIncomplete
				? 'Сохранено. Часть сайта обновится позже. Повторно сохранять не нужно.'
				: isDeleted
					? 'Восстановлено'
					: 'Помечено на удаление'
			void myToast()
				.then(toast => toast.success(message))
				.catch(() => setNotice(message))
			router.refresh()
		} finally {
			busy.current = false
			setPending(false)
		}
	}

	return (
		<div data-editor className={classNames(styles.wrapper, iconClassname)}>
			{notice && (
				<span role='alert' className='bg-white text-black'>
					{notice}
				</span>
			)}
			{isDeleted && <span className={styles.hiddenStatus}>Скрыто</span>}
			{change && (
				<button
					type='button'
					title={isDeleted ? 'Восстановить' : 'Скрыть'}
					disabled={pending}
					onClick={update}
					aria-label={
						(isDeleted ? 'Восстановить • ' : 'Удалить • ') + formTitle.replace(/^Изменение /i, '')
					}
				>
					{isDeleted ? <PiArrowUUpLeftBold aria-hidden /> : <PiTrashBold aria-hidden />}
				</button>
			)}
			{!isDeleted && !props.blocked && edit && editButton}
		</div>
	)
}
