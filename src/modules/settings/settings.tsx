'use client'

import { useRef, useState } from 'react'
import { failureMessage } from '@/api/result'
import { useViewer } from '@/context/viewer'
import { deleteBreed, recoverBreed } from '@/api/breed/breed.server'
import { deletePrice, recoverPrice } from '@/api/price/price.server'
import { deleteProcedure, recoverProcedure } from '@/api/procedure/procedure.server'
import { deleteReview } from '@/api/review/review.server'
import { deleteVacancy, recoverVacancy } from '@/api/vacancy/vacancy.server'
import { deleteMaster, recoverMaster } from '@/api/master/master.server'
import { deleteValue, recoverValue } from '@/api/values/values.server'
import { deleteMainSlider, recoverMainSlider } from '@/api/main-slider/main-slider.server'
import { deleteHeaderNavbarLink, recoverHeaderNavbarLink } from '@/api/header-navbar-link/header-navbar-link.server'
import { useRouter } from '@/i18n/routing'
import { CheckIcon } from '@/ui/icons/check/check'
import { ExitIcon } from '@/ui/icons/exit/exit'
import { SettingsIcon } from '@/ui/icons/settings/settings'
import myToast from '@/utils/dynamics/toast'
import classNames from 'classnames'
import { useOpenEditor } from './editor-provider'
import type { Editor, Item } from './editor'
import type { Roles } from '@/utils/auth/auth'
import styles from './settings.module.scss'

export const isSettingElem = (elem: HTMLElement) => !!elem.closest('[data-editor]')

function actions(item: Item, roles: Roles) {
	switch (item.type) {
		case 'breed':
			return {
				edit: roles.breedPut, remove: roles.breedDelete && deleteBreed,
				recover: () => recoverBreed(item.data),
			}
		case 'price':
			return {
				edit: roles.pricePut, remove: roles.priceDelete && deletePrice,
				recover: () => recoverPrice(item.data),
			}
		case 'procedure':
			return {
				edit: roles.procedurePut, remove: roles.procedureDelete && deleteProcedure,
				recover: () => recoverProcedure(item.data),
			}
		case 'review':
			return {
				edit: roles.reviewPut, remove: roles.reviewDelete && deleteReview,
				recover: undefined,
			}
		case 'vacancy':
			return {
				edit: roles.vacancyPut, remove: roles.vacancyDelete && deleteVacancy,
				recover: () => recoverVacancy(item.data),
			}
		case 'master':
			return {
				edit: roles.masterPut, remove: roles.masterDelete && deleteMaster,
				recover: () => recoverMaster(item.data),
			}
		case 'value':
			return {
				edit: roles.valuePut, remove: roles.valueDelete && deleteValue,
				recover: () => recoverValue(item.data),
			}
		case 'main-slider':
			return {
				edit: roles.mainSliderPut, remove: roles.mainSliderDelete && deleteMainSlider,
				recover: () => recoverMainSlider(item.data),
			}
		case 'header-navbar-link':
			return {
				edit: roles.headerNavbarLinkPut, remove: roles.headerNavbarLinkDelete && deleteHeaderNavbarLink,
				recover: () => recoverHeaderNavbarLink(item.data),
			}
	}
}

type Props = Editor & { iconClassname?: string; theme?: 'light' | 'dark'; isDeleted?: boolean }

export function Settings(props: Props) {
	const { iconClassname, theme, isDeleted } = props
	const formTitle = props.type === 'master' || props.type === 'vacancy'
		? props.formTitle + ' • ' + props.data.name + ' #' + props.data.id
		: props.formTitle
	const { roles } = useViewer()
	const open = useOpenEditor()
	const router = useRouter()
	const [notice, setNotice] = useState('')
	const [pending, setPending] = useState(false)
	const busy = useRef(false)
	const editButton = (
		<button type='button' data-editor aria-haspopup='dialog' aria-label={formTitle}
			disabled={pending} onClick={() => open(props)}>
			<SettingsIcon theme={theme} />
		</button>
	)

	if (props.type === 'auth' || props.type === 'file' || 'title' in props) {
		return (
			<button type='button' data-editor aria-haspopup='dialog' aria-label={formTitle} onClick={() => open(props)}>
				<SettingsIcon className={classNames(styles.wrapper, iconClassname)} theme={theme} />
			</button>
		)
	}

	const { id } = props.data
	if (!id) return null
	const { edit, remove, recover } = actions(props, roles)
	const change = isDeleted ? edit && recover : remove && (() => remove(id))
	const permanent = props.type === 'review'

	async function update() {
		if (busy.current || !change) return
		if (permanent && !window.confirm('Удалить отзыв без возможности восстановления?')) return
		busy.current = true
		setPending(true)
		try {
			setNotice('')
			const result = await change().catch(() => null)
			if (!result?.ok) {
				const error = result ? failureMessage(result, 'Проверьте поля и обновите страницу.')
					: 'Не удалось получить ответ сервера.'
				setNotice(error)
				return
			}
			const message = result.cacheIncomplete ? 'Изменения сохранены. Обновите кэш ещё раз через минуту.' : isDeleted ? 'Восстановлено' : permanent ? 'Удалено' : 'Помечено на удаление'
			void myToast().then(toast => toast.success(message)).catch(() => setNotice(message))
			router.refresh()
		} finally {
			busy.current = false
			setPending(false)
		}
	}

	return (
		<div data-editor className={classNames(styles.wrapper, iconClassname)}>
			{notice && <span role='alert' className='bg-white text-black'>{notice}</span>}
			{isDeleted && <span className={styles.hiddenStatus}>Скрыто</span>}
			{change && (
				<button type='button' disabled={pending} onClick={update}
					aria-label={(isDeleted ? 'Восстановить • ' : 'Удалить • ') + formTitle.replace(/^Изменение /i, '')}>
					{isDeleted ? <CheckIcon theme={theme} /> : <ExitIcon theme={theme} />}
				</button>
			)}
			{!isDeleted && edit && editButton}
		</div>
	)
}
