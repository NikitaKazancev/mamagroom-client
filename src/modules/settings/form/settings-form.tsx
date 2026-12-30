'use client'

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
import { useRef } from 'react'
import useSettingsStore, { SettingsFormResultType } from '../utils/store'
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

	const form = useRef<HTMLFormElement>(null)
	const router = useRouter()

	let formElems: {
		buttonText: string
	} = { buttonText: 'Сохранить' }
	if (type === 'auth') {
		formElems = { buttonText: 'Войти' }
	}

	const closeAndClearForm = () => {
		if (form.current) form.current.reset()
		hide()
	}

	const onWrapperClick = (e: React.MouseEvent<HTMLDivElement>) => {
		if (e.target === e.currentTarget) {
			closeAndClearForm()
		}
	}

	const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault()
		const formData = new FormData(e.currentTarget)
		const toast = await myToast()

		if (type === 'auth') {
			const id = toast.loading('Авторизация...')
			const ok = await login(formData).catch(() => false)
			if (!ok) {
				toast.error('Проверьте данные для входа и капчу', { id })
				return
			}
			closeAndClearForm()
			toast.success('Авторизация прошла успешно', { id })
			router.refresh()
			return
		}

		const toastId = toast.loading('Загрузка...')
		let result: SettingsFormResultType = undefined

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
			const status = await postFile(formData).catch(() => 503)
			if (status !== 201) {
				const message =
					status === 401 || status === 403
						? 'Проверьте вход и права на изменение фона'
						: status === 400 || status === 413 || status === 415
							? 'Нужен корректный JPEG, PNG или WebP до 24 мегапикселей'
							: 'Не удалось сохранить фон. Повторите попытку.'
				toast.error(message, { id: toastId })
				return
			}
			result = 'true'
		} else if (type && type.startsWith('constant')) {
			const status = await saveConstant(formData, data as ConstantDto)
			if (status !== 200 && status !== 201) {
				const errors: Record<number, string> = {
					400:
						(data as ConstantDto).type === 'reviews'
							? 'Рейтинг от 0 до 5, доля от 0 до 1, количество — целое число. Дроби вводите через точку.'
							: 'Введите непустой текст',
					401: 'Войдите на сайт заново',
					403: 'Недостаточно прав для сохранения',
					404: 'Запись удалена. Обновите страницу и откройте форму заново.',
					409: 'Запись уже создана. Обновите страницу и проверьте её значение.',
				}
				toast.error(
					errors[status] ??
						'Не удалось сохранить. Проверьте соединение и повторите попытку.',
					{ id: toastId }
				)
				return
			}
			result = 'true'
		} else if (type === 'header-navbar-link') {
			if (formData.get('parentLinkId')) {
				formData.delete('parentLinkId')
			}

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

		if (!result) {
			toast.error(
				imageForm
					? 'Не удалось сохранить. Проверьте поля и изображение.'
					: 'Не удалось сохранить. Проверьте поля, права доступа и возможные дубликаты.',
				{
					id: toastId,
				}
			)
		} else {
			toast.success('Данные успешно сохранены', {
				id: toastId,
			})
			closeAndClearForm()
		}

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
					<button>
						<ExitIcon
							className={styles.exit}
							theme='dark'
							onClick={hide}
						/>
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
							text={formElems.buttonText}
							theme='dark'
						/>
					</div>
				</form>
			</aside>
		</div>
	)
}
