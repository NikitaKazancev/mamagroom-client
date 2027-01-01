'use client'

import { createContext, useContext, useId, useLayoutEffect, useRef, useState, useTransition, type FormEvent, type ReactNode } from 'react'
import { failureMessage, type ActionResult, type Failure } from '@/api/result'
import { useLocale } from 'next-intl'
import { useRouter } from '@/i18n/routing'
import { ExitIcon } from '@/ui/icons/exit/exit'
import { Button } from '@/ui/button/button'
import myToast from '@/utils/dynamics/toast'
import { compressImage } from '@/utils/functions'
import styles from './settings-form.module.scss'

export const DialogContext = createContext<{ title: string; close: () => void } | null>(null)

type Props = {
	children: ReactNode
	save: (form: FormData) => Promise<ActionResult>
	validate?: (form: FormData) => string | undefined
	onFailure?: (error: Failure) => string | undefined
	image?: 'optional' | 'required'
	actions?: ReactNode
	submitLabel?: string
	success?: string
}

export function SettingsForm({
	children, save, validate, onFailure, image, actions,
	submitLabel = 'Сохранить', success = 'Данные успешно сохранены',
}: Props) {
	const en = useLocale() === 'en'
	const dialog = useContext(DialogContext)
	const router = useRouter()
	const titleId = useId()
	const panel = useRef<HTMLDivElement>(null)
	const message = useRef<HTMLParagraphElement>(null)
	const busy = useRef(false)
	const [saving, setPending] = useState(false)
	const [refreshing, transition] = useTransition()
	const pending = saving || refreshing
	const [error, setError] = useState('')

	useLayoutEffect(() => {
		const previous = document.activeElement
		const root = panel.current!
		// Leave external reCAPTCHA challenge frames interactive outside the site content.
		const background = Array.from(document.querySelectorAll('body > header, body > main, body > footer'))
			.filter((node): node is HTMLElement => node instanceof HTMLElement && !node.inert)
		const overflow = document.body.style.overflow
		document.body.style.overflow = 'hidden'
		background.forEach(node => { node.inert = true })
		const first = root.querySelector<HTMLElement>('input:not([type=hidden], [tabindex="-1"]), textarea, [role=combobox]')
		;(first ?? root).focus()
		return () => {
			background.forEach(node => { node.inert = false })
			document.body.style.overflow = overflow
			if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true })
		}
	}, [])

	useLayoutEffect(() => {
		if (error) message.current?.focus()
	}, [error])

	if (!dialog) throw new Error('Editor dialog is missing')
	const { title, close } = dialog

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault()
		if (busy.current || pending) return
		const form = new FormData(event.currentTarget)
		for (const field of event.currentTarget.querySelectorAll<HTMLInputElement>('input[type=number]')) {
			if (field.value && !/^\d+(?:\.\d+)?$/.test(field.value)) {
				return setError('Введите число без знака и экспоненты, например 10 или 1.5.')
			}
		}
		const encoder = new TextEncoder()
		let total = 0
		for (const value of form.values()) {
			if (typeof value !== 'string') continue
			const size = encoder.encode(value).length
			total += size
			if (size >= 64 * 1024 || total > 160 * 1024) return setError('Слишком длинный текст. Сократите описание.')
		}
		const invalid = validate?.(form)
		if (invalid) return setError(invalid)
		busy.current = true
		setPending(true)
		setError('')
		try {
			if (image) {
				const file = form.get('file')
				if (file instanceof File && file.name) {
					try {
						await compressImage(form)
					} catch (error) {
						setError(error instanceof Error && error.message === 'Image too large'
							? 'После сжатия файл больше 768 КиБ. Уменьшите изображение.'
							: error instanceof Error && error.message === 'Image dimensions'
								? 'Разрешение больше 24 мегапикселей. Уменьшите изображение.'
								: 'Выберите непустое изображение JPEG, PNG или WebP.')
						return
					}
				} else if (image === 'required') {
					setError('Выберите изображение.')
					return
				} else form.delete('file')
			}
			const result = await save(form)
			if (!result.ok) {
				const fallback = image && [400, 413, 415].includes(result.status)
					? 'Проверьте поля и изображение JPEG, PNG или WebP до 24 мегапикселей.'
					: 'Проверьте значения полей.'
				setError(onFailure?.(result) ?? failureMessage(result, fallback))
				return
			}
			transition(() => {
				router.refresh()
				close()
			})
			void myToast().then(toast => toast.success(result.cacheIncomplete ? 'Сохранено. Часть сайта обновится позже. Повторно сохранять не нужно.' : success)).catch(() => undefined)
		} catch {
			setError(en ? 'No response. Check the result before retrying.' : 'Нет ответа сервера. Проверьте изменения перед повторной отправкой.')
		} finally {
			busy.current = false
			setPending(false)
		}
	}

	return (
		<div className={styles.wrapper}
			onClick={event => { if (!busy.current && event.target === event.currentTarget) close() }}
			onKeyDown={event => {
				if (event.key === 'Tab' && panel.current) {
					const targets = panel.current.querySelectorAll<HTMLElement>(
						'button:enabled, input:enabled:not([type=hidden]), textarea:enabled, select:enabled, a[href], iframe'
					)
					const first = targets[0]
					const last = targets[targets.length - 1]
					if (event.shiftKey && event.target === first) {
						event.preventDefault()
						last?.focus()
					} else if (!event.shiftKey && event.target === last) {
						event.preventDefault()
						first?.focus()
					}
				}
				if (event.key === 'Escape' && !event.defaultPrevented && !document.querySelector('[role=listbox]') && !busy.current) {
					event.preventDefault()
					close()
				}
			}}>
			<div className={styles.main} role='dialog' aria-modal='true' aria-labelledby={titleId} ref={panel} tabIndex={-1}>
				<div className={styles.header}>
					<h2 id={titleId}>{title}</h2>
					<button type='button' aria-label={en ? 'Close' : 'Закрыть'} onClick={close} disabled={pending}>
						<ExitIcon theme='dark' />
					</button>
				</div>
				<form onSubmit={submit} aria-busy={pending}>
					<div className={styles.content}>
						<fieldset disabled={pending} className={styles.fields}>{children}</fieldset>
						{error && <p ref={message} tabIndex={-1} className={styles.error} role='alert'>{error}</p>}
					</div>
					<div className={styles.buttons}>
						{!pending && actions}
						<Button disabled={pending} text={pending ? (en ? 'Sending…' : 'Отправка…') : submitLabel} theme='dark' />
					</div>
				</form>
			</div>
		</div>
	)
}
