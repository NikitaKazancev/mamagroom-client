import { useId, type ComponentPropsWithoutRef } from 'react'
import styles from './textarea.module.scss'

export function TextArea({ title, ...props }: ComponentPropsWithoutRef<'textarea'> & { title: string; name: string }) {
	const id = useId()
	return (
		<div className={styles.container + ' ' + styles.white}>
			<label htmlFor={id}>{title}</label>
			<textarea placeholder={props.required ? '' : 'Не обязательно'} {...props} className={styles.textarea} id={id} />
		</div>
	)
}
