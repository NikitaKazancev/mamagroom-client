'use client'

import { PiMinusBold, PiPlusBold } from 'react-icons/pi'
import classNames from 'classnames'
import { useId, useRef, type ComponentPropsWithoutRef } from 'react'
import styles from './input.module.scss'

type Props = ComponentPropsWithoutRef<'input'> & {
	name: string
	title: string
	theme?: 'white' | 'main'
}

export function Input({ title, theme = 'white', type = 'text', className, ...props }: Props) {
	const id = useId()
	const input = useRef<HTMLInputElement>(null)
	if (type === 'file') {
		return (
			<div className={classNames(styles.fileContainer, className)}>
				<label htmlFor={id}>{title}</label>
				<input {...props} type='file' id={id} accept='image/jpeg,image/png,image/webp' />
			</div>
		)
	}

	function adjust(direction: number) {
		const field = input.current
		if (!field) return
		if (field.step === 'any') {
			const next = (field.valueAsNumber || 0) + direction
			field.valueAsNumber = Math.max(Number(field.min), Number(next.toFixed(10)))
		} else field.stepUp(direction)
		field.dispatchEvent(new Event('input', { bubbles: true }))
	}

	return (
		<div className={classNames(styles.container, styles[theme])}>
			<label htmlFor={id}>{title}</label>
			<div className={styles.field}>
				<input
					placeholder={props.required ? '' : 'Не обязательно'}
					{...props}
					type={type}
					className={classNames(styles.input, className)}
					ref={input}
					id={id}
				/>
				{type === 'number' && (
					<div className={styles.numberControls}>
						<button type='button' aria-label={'Уменьшить — ' + title} onClick={() => adjust(-1)}>
							<PiMinusBold aria-hidden />
						</button>
						<button type='button' aria-label={'Увеличить — ' + title} onClick={() => adjust(1)}>
							<PiPlusBold aria-hidden />
						</button>
					</div>
				)}
			</div>
		</div>
	)
}
