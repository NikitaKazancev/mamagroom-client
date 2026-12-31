'use client'
import { failureMessage } from '@/api/result'
import { useViewer } from '@/context/viewer'
import {
	deleteProcedure,
	recoverProcedure,
} from '@/api/procedure/procedure.server'

import { Breed } from '@/api/breed/breed.api'
import { deleteBreed, recoverBreed } from '@/api/breed/breed.server'
import {
	HeaderNavbarLink,
	HeaderNavbarLinkDto,
} from '@/api/header-navbar-link/header-navbar-link.api'
import {
	deleteHeaderNavbarLink,
	recoverHeaderNavbarLink,
} from '@/api/header-navbar-link/header-navbar-link.server'
import { MainSlider } from '@/api/main-slider/main-slider.api'
import {
	deleteMainSlider,
	recoverMainSlider,
} from '@/api/main-slider/main-slider.server'
import { Master } from '@/api/master/master.api'
import { deleteMaster, recoverMaster } from '@/api/master/master.server'
import { Price } from '@/api/price/price.api'
import { deletePrice, recoverPrice } from '@/api/price/price.server'
import { Procedure } from '@/api/procedure/procedure.api'
import { Review } from '@/api/review/review.api'
import { deleteReview } from '@/api/review/review.server'
import { Vacancy } from '@/api/vacancy/vacancy.api'
import { deleteVacancy, recoverVacancy } from '@/api/vacancy/vacancy.server'
import { ValueDto } from '@/api/values/values.api'
import { deleteValue, recoverValue } from '@/api/values/values.server'
import { useRouter } from '@/i18n/routing'
import useSettingsStore, {
	SettingsFormComponent,
	SettingsFormData,
	SettingsFormType,
} from '@/modules/settings/utils/store'
import { CheckIcon } from '@/ui/icons/check/check'
import { ExitIcon } from '@/ui/icons/exit/exit'
import { SettingsIcon } from '@/ui/icons/settings/settings'
import myToast from '@/utils/dynamics/toast'
import classNames from 'classnames'
import styles from './settings.module.scss'

export const isSettingElem = (elem: HTMLElement, containerClass: string) => {
	if (!elem) return false

	let parent = elem
	while (
		parent &&
		!parent.classList.contains(containerClass) &&
		parent !== document.body
	) {
		for (let i = 0; i < parent.classList.length; i++) {
			const className = parent.classList[i]
			if (className.startsWith('settings')) return true
			if (className.startsWith('add-item')) return true
		}
		parent = parent.parentElement as HTMLElement
	}

	return false
}

export const Settings = ({
	iconClassname,
	Component,
	componentProps,
	type,
	data,
	theme,
	isDeleted,
	headerNavbarLinks,
	procedures,
	formTitle,
}: {
	iconClassname?: string
	Component: SettingsFormComponent
	componentProps?: Record<string, any>
	type: SettingsFormType
	data?: SettingsFormData
	theme?: 'light' | 'dark'
	isDeleted?: boolean
	headerNavbarLinks?: HeaderNavbarLink[]
	procedures?: Procedure[]
	formTitle: string
}) => {
	const { roles } = useViewer()
	const { show } = useSettingsStore()
	const router = useRouter()

	const handleClick = () => {
		show({
			componentProps,
			type,
			Component,
			data,
			headerNavbarLinks,
			procedures,
			formTitle,
			method: 'put',
		})
	}

	const actions = {
		breed: [
			roles.breedPut,
			roles.breedDelete,
			deleteBreed,
			() => recoverBreed(data as Breed),
		],
		procedure: [
			roles.procedurePut,
			roles.procedureDelete,
			deleteProcedure,
			() => recoverProcedure(data as Procedure),
		],
		price: [
			roles.pricePut,
			roles.priceDelete,
			deletePrice,
			() => recoverPrice(data as Price),
		],
		'header-navbar-link': [
			roles.headerNavbarLinkPut,
			roles.headerNavbarLinkDelete,
			deleteHeaderNavbarLink,
			() => recoverHeaderNavbarLink(data as HeaderNavbarLinkDto),
		],
		'main-slider': [
			roles.mainSliderPut,
			roles.mainSliderDelete,
			deleteMainSlider,
			() => recoverMainSlider(data as MainSlider),
		],
		value: [
			roles.valuePut,
			roles.valueDelete,
			deleteValue,
			() => recoverValue(data as ValueDto),
		],
		master: [
			roles.masterPut,
			roles.masterDelete,
			deleteMaster,
			() => recoverMaster(data as Master),
		],
		vacancy: [
			roles.vacancyPut,
			roles.vacancyDelete,
			deleteVacancy,
			() => recoverVacancy(data as Vacancy),
		],
		review: [roles.reviewPut, roles.reviewDelete, deleteReview, undefined],
	} as const
	if (!type || !(type in actions)) {
		return (
			<button type='button' aria-label={formTitle} onClick={handleClick}>
				<SettingsIcon
					className={classNames(styles.wrapper, iconClassname)}
					theme={theme}
				/>
			</button>
		)
	}
	if (!data || !('id' in data) || !data.id) return null
	const { id } = data
	const [canEdit, canDelete, remove, recover] =
		actions[type as keyof typeof actions]
	const update = async () => {
		if (
			!isDeleted &&
			type === 'review' &&
			!window.confirm('Удалить отзыв без возможности восстановления?')
		)
			return
		const toast = await myToast()
		const toastId = toast.loading(
			isDeleted ? 'Восстановление...' : 'Удаление...'
		)
		const result = await (isDeleted ? recover?.() : remove(id))?.catch(() => null)
		if (!result?.ok) {
			toast.error(result
				? failureMessage(result, 'Проверьте поля и обновите страницу.')
				: 'Не удалось получить ответ сервера.', { id: toastId })
			return
		}
		toast.success(
			isDeleted
				? 'Восстановлено'
				: type === 'review'
					? 'Удалено'
					: 'Помечено на удаление',
			{ id: toastId }
		)
		router.refresh()
	}
	return (
		<div className={classNames(styles.wrapper, iconClassname)}>
			{isDeleted
				? canEdit &&
					recover && (
						<button
							type='button'
							aria-label={
								'Восстановить • ' +
								formTitle.replace(/^Изменение /i, '')
							}
							onClick={update}
						>
							<CheckIcon theme={theme} />
						</button>
					)
				: canDelete && (
						<button
							type='button'
							aria-label={
								'Удалить • ' +
								formTitle.replace(/^Изменение /i, '')
							}
							onClick={update}
						>
							<ExitIcon theme={theme} />
						</button>
					)}
			{!isDeleted && canEdit && (
				<button
					type='button'
					aria-label={formTitle}
					onClick={handleClick}
				>
					<SettingsIcon theme={theme} />
				</button>
			)}
		</div>
	)
}
