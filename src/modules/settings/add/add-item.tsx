'use client'

import type { Item } from '../editor'
import { useOpenEditor } from '../editor-provider'
import { useViewer } from '@/context/viewer'
import type { Role } from '@/api/user/user.types'
import classNames from 'classnames'
import styles from './add-item.module.scss'

const permissions = {
	breed: 'breedPost',
	price: 'pricePost',
	procedure: 'procedurePost',
} as const satisfies Record<Item['type'], Role>

type Props = Item & { className?: string; formTitle: string; theme?: 'light' | 'dark' }

export function AddItem(props: Props) {
	const { roles } = useViewer()
	const open = useOpenEditor()
	if (!roles[permissions[props.type]]) return null

	return (
		<button
			type='button'
			data-add
			data-editor
			aria-haspopup='dialog'
			aria-label={props.formTitle}
			className={classNames(styles.add, props.className, styles[props.theme ?? 'dark'])}
			onClick={() => open(props)}
		>
			+ {props.formTitle}
		</button>
	)
}
