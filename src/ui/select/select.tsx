import { useId, type ComponentPropsWithoutRef } from 'react'
import styles from './select.module.scss'

type Props = ComponentPropsWithoutRef<'select'> & {
	name: string
	title: string
	options: { name: string; value: string }[]
	empty?: string
}

export function Select({ title, options, empty = 'Выберите…', ...props }: Props) {
	const id = useId()
	return (
		<div className={styles.wrapper}>
			<label htmlFor={id}>{title}</label>
			<select {...props} className={styles.select} id={id}>
				<option value=''>{empty}</option>
				{options.map(({ name, value }) => (
					<option key={value} value={value}>{name}</option>
				))}
			</select>
		</div>
	)
}
