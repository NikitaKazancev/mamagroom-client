'use client'

import { failureMessage, type ActionResult } from '@/api/result'
import { login } from '@/api/auth/auth.server'
import { BreedDto } from '@/api/breed/breed.api'
import { postBreed, putBreed } from '@/api/breed/breed.server'
import { saveConstant } from '@/api/constant/constant.server'
import { ConstantDto } from '@/api/constant/constant.types'
import { postFile } from '@/api/file/file.server'
import { HeaderNavbarLinkDto } from '@/api/header-navbar-link/header-navbar-link.api'
import {
	postHeaderNavbarLink,
	putHeaderNavbarLink,
} from '@/api/header-navbar-link/header-navbar-link.server'
import { MainSliderDto } from '@/api/main-slider/main-slider.api'
import {
	postMainSlider,
	putMainSlider,
} from '@/api/main-slider/main-slider.server'
import { MasterDto } from '@/api/master/master.api'
import { postMaster, putMaster } from '@/api/master/master.server'
import { PriceDto } from '@/api/price/price.api'
import { postPrice, putPrice } from '@/api/price/price.server'
import { ProcedureDto } from '@/api/procedure/procedure.api'
import { postProcedure, putProcedure } from '@/api/procedure/procedure.server'
import { ReviewDto } from '@/api/review/review.api'
import { postReview, putReview } from '@/api/review/review.server'
import { VacancyDto } from '@/api/vacancy/vacancy.api'
import { postVacancy, putVacancy } from '@/api/vacancy/vacancy.server'
import { ValueDto } from '@/api/values/values.api'
import { postValue, putValue } from '@/api/values/values.server'
import { useRouter } from '@/i18n/routing'
import { AuthFormBtns } from '@/modules/auth/auth-form-btns'
import { Button } from '@/ui/button/button'
import { ExitIcon } from '@/ui/icons/exit/exit'
import myToast from '@/utils/dynamics/toast'
import { compressImage, isFileReceived } from '@/utils/functions'
import classNames from 'classnames'
import { useRef, useState } from 'react'
import useSettingsStore from '../utils/store'
import styles from './settings-form.module.scss'

export const SettingsForm = () => {
	const {
		hide,
		isShown,
		componentProps,
		type,
		Component,
		data,
		headerNavbarLinks,
		procedures,
		setData,
		method,
		formTitle,
	} = useSettingsStore()

	const [pending, setPending] = useState(false)
	const form = useRef<HTMLFormElement>(null)
	const router = useRouter()

	const buttonText = type === 'auth' ? 'Войти' : 'Сохранить'

	const closeAndClearForm = () => {
		if (form.current) form.current.reset()
		hide()
	}

	const onWrapperClick = (e: React.MouseEvent<HTMLDivElement>) => {
		if (!pending && e.target === e.currentTarget) {
			closeAndClearForm()
		}
	}

	const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault()
		if (pending) return
		const formData = new FormData(e.currentTarget)
		setPending(true)
		const toast = await myToast().catch(() => null)
		if (!toast) {
			setPending(false)
			return
		}
		const toastId = toast.loading(type === 'auth' ? 'Авторизация...' : 'Загрузка...')
		try {
			await submit(formData, toast, toastId)
		} catch {
			toast.error('Нет ответа сервера. Проверьте изменения перед повторной отправкой.', { id: toastId })
		} finally {
			setPending(false)
		}
	}

	const submit = async (
		formData: FormData,
		toast: Awaited<ReturnType<typeof myToast>>,
		toastId: string
	) => {
		if (type === 'auth') {
			const result = await login(formData)
			if (!result.ok) {
				const message = [400, 401, 403].includes(result.status)
					? 'Проверьте данные для входа и капчу'
					: failureMessage(result, 'Не удалось войти.')
				toast.error(message, { id: toastId })
				return
			}
			closeAndClearForm()
			toast.success('Авторизация прошла успешно', { id: toastId })
			router.refresh()
			return
		}

		let result: ActionResult | undefined
		const imageForm =
			type === 'file' ||
			type === 'master' ||
			type === 'main-slider' ||
			type === 'value'
		if (imageForm) {
			if (isFileReceived(formData)) {
				try {
					await compressImage(formData, toastId)
				} catch {
					toast.error(
						'Выберите изображение JPEG, PNG или WebP меньшего размера.',
						{ id: toastId }
					)
					return
				}
			} else {
				if (type === 'file') {
					toast.error('Выберите изображение', { id: toastId })
					return
				}
				formData.delete('file')
			}
		}
		if (type === 'file') {
			toast.loading('Отправка файла...', { id: toastId })
			result = await postFile(formData)
		} else if (type?.startsWith('constant')) {
			result = await saveConstant(formData, data as ConstantDto)
		} else if (type === 'header-navbar-link') {
			if (method === 'post') {
				if (formData.get('order') === '') {
					formData.delete('order')
				}

				result = await postHeaderNavbarLink(
					formData,
					data as HeaderNavbarLinkDto
				)
			} else {
				result = await putHeaderNavbarLink(
					formData,
					data as HeaderNavbarLinkDto
				)
			}
		} else if (type === 'value') {
			if (method === 'post') {
				if (formData.get('order') === '') {
					formData.delete('order')
				}

				result = await postValue(formData)
			} else {
				result = await putValue(formData, data as ValueDto)
			}
		} else if (type === 'main-slider') {
			if (method === 'post') {
				if (formData.get('order') === '') {
					formData.delete('order')
				}

				result = await postMainSlider(formData)
			} else {
				result = await putMainSlider(formData, data as MainSliderDto)
			}
		} else if (type === 'breed') {
			if (method === 'post') {
				result = await postBreed(formData, data as BreedDto)
			} else {
				result = await putBreed(formData, data as BreedDto)
			}
		} else if (type === 'price') {
			if (method === 'post') {
				result = await postPrice(formData, data as PriceDto)
			} else {
				result = await putPrice(formData, data as PriceDto)
			}
		} else if (type === 'procedure') {
			if (method === 'post') {
				result = await postProcedure(formData, data as ProcedureDto)
			} else {
				result = await putProcedure(formData, data as ProcedureDto)
			}
		} else if (type === 'master') {
			if (method === 'post') {
				result = await postMaster(formData)
			} else {
				result = await putMaster(formData, data as MasterDto)
			}
		} else if (type === 'vacancy') {
			if (method === 'post') {
				result = await postVacancy(formData, data as VacancyDto)
			} else {
				result = await putVacancy(formData, data as VacancyDto)
			}
		} else if (type === 'review') {
			if (method === 'post') {
				result = await postReview(formData, data as ReviewDto)
			} else {
				result = await putReview(formData, data as ReviewDto)
			}
		}

		if (!result?.ok) {
			let message = result ? failureMessage(result, 'Проверьте значения полей.') : 'Неизвестный тип формы.'
			if (imageForm && result && [400, 413, 415].includes(result.status)) {
				message = 'Проверьте поля и изображение JPEG, PNG или WebP до 24 мегапикселей.'
			}
			if (type?.startsWith('constant') && result?.status === 400) {
				message = (data as ConstantDto).type === 'reviews'
					? 'Рейтинг от 0 до 5, доля от 0 до 1, количество — целое число. Дроби вводите через точку.'
					: 'Введите непустой текст'
			}
			toast.error(message, { id: toastId })
			return
		}
		toast.success('Данные успешно сохранены', { id: toastId })
		closeAndClearForm()
		router.refresh()
	}

	return (
		<div
			className={classNames(styles.wrapper, !isShown && styles.hide)}
			onDoubleClick={onWrapperClick}
		>
			<aside className={styles.main}>
				<div className={styles.header}>
					<h3 className={styles.title}>{formTitle}</h3>
					<button type='button' aria-label='Закрыть' onClick={closeAndClearForm} disabled={pending}>
						<ExitIcon className={styles.exit} theme='dark' />
					</button>
				</div>
				<form
					onSubmit={handleSubmit}
					className={styles.form}
					ref={form}
				>
					<div className={styles.fields}>
						{Component && (
							<Component
								{...componentProps}
								data={data}
								setData={setData}
								type={type}
								headerNavbarLinks={headerNavbarLinks}
								procedures={procedures}
								method={method}
								formTitle={formTitle}
							/>
						)}
					</div>
					<div className={styles.buttons}>
						{type === 'auth' && (
							<div className={styles.leftBtns}>
								<AuthFormBtns btnStyle={styles.btn} />
							</div>
						)}
						<Button
							className={styles.btn}
							disabled={pending}
							text={buttonText}
							theme='dark'
						/>
					</div>
				</form>
			</aside>
		</div>
	)
}
