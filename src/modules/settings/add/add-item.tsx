'use client'

import { HeaderNavbarLink } from '@/api/header-navbar-link/header-navbar-link.api'
import { Procedure } from '@/api/procedure/procedure.api'
import { useMyContext } from '@/context/my-context'
import useSettingsStore, {
	SettingsFormComponent,
	SettingsFormData,
	SettingsFormType,
} from '@/modules/settings/utils/store'
import classNames from 'classnames'
import styles from './add-item.module.scss'

export const AddItem = ({
	Component,
	type,
	headerNavbarLinks,
	procedures,
	data,
	className,
	formTitle,
	theme = 'dark',
}: {
	Component: SettingsFormComponent
	type: SettingsFormType
	headerNavbarLinks?: HeaderNavbarLink[]
	procedures?: Procedure[]
	data: SettingsFormData
	className?: string
	formTitle: string
	theme?: 'light' | 'dark'
}) => {
	const { show } = useSettingsStore()

	const myContextData = useMyContext()
	const roles = myContextData.roles
	const language = myContextData.language

	if (type === 'breed' && !roles.breedPost) return null
	if (type === 'price' && !roles.pricePost) return null
	if (type === 'value' && !roles.valuePost) return null
	if (type === 'master' && !roles.masterPost) return null
	if (type === 'procedure' && !roles.procedurePost) return null
	if (type === 'vacancy' && !roles.vacancyPost) return null
	if (type === 'header-navbar-link' && !roles.headerNavbarLinkPost)
		return null
	if (type === 'main-slider' && !roles.mainSliderPost) return null
	if (type === 'file' && !roles.filePostPut) return null
	if (type === 'review' && !roles.reviewPost) return null

	const handleClick = () => {
		show({
			type,
			Component,
			headerNavbarLinks,
			procedures,
			data: data ? { ...data, language } : undefined,
			method: 'post',
			formTitle,
		})
	}

	return (
		<button
			type='button'
			aria-label={formTitle}
			className={classNames(styles.add, className, styles[theme])}
			onClick={handleClick}
		>
			+
		</button>
	)
}
