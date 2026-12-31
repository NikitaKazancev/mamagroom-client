'use client'

import type { Item } from '../editor'
import { useOpenEditor } from '../editor-provider'
import { useViewer } from '@/context/viewer'
import type { Role } from '@/api/user/user.types'
import classNames from 'classnames'
import styles from './add-item.module.scss'

const permissions = {
	'breed': 'breedPost',
	'price': 'pricePost',
	'procedure': 'procedurePost',
	'review': 'reviewPost',
	'vacancy': 'vacancyPost',
	'master': 'masterPost',
	'value': 'valuePost',
	'main-slider': 'mainSliderPost',
	'header-navbar-link': 'headerNavbarLinkPost',
} as const satisfies Record<Item['type'], Role>

type NewItem<T> = T extends { data: infer D extends { language: string } }
	? Omit<T, 'data'> & { data: Omit<D, 'language'> }
	: T

type Props = NewItem<Item> & { className?: string; formTitle: string; theme?: 'light' | 'dark' }

export function AddItem(props: Props) {
	const { roles, language } = useViewer()
	const open = useOpenEditor()
	if (!roles[permissions[props.type]]) return null

	function show() {
		switch (props.type) {
			case 'breed': return open({ ...props, data: { ...props.data, language } })
			case 'procedure': return open({ ...props, data: { ...props.data, language } })
			case 'vacancy': return open({ ...props, data: { ...props.data, language } })
			case 'master': return open({ ...props, data: { ...props.data, language } })
			case 'value': return open({ ...props, data: { ...props.data, language } })
			case 'header-navbar-link': return open({ ...props, data: { ...props.data, language } })
			default: open(props)
		}
	}

	return (
		<button
			type='button'
			data-editor
			aria-haspopup='dialog'
			aria-label={props.formTitle}
			className={classNames(styles.add, props.className, styles[props.theme ?? 'dark'])}
			onClick={show}
		>
			+
		</button>
	)
}
