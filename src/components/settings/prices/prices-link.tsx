'use client'

import { editRoles } from '@/api/user/user.types'
import { PriceDto } from '@/api/price/price.api'
import { Procedure } from '@/api/procedure/procedure.api'
import { Settings } from '@/modules/settings/settings'
import { useViewer } from '@/context/viewer'

export const SettingsPrice = ({
	data,
	iconClassname,
	theme,
	procedures,
	formTitle,
}: {
	data: PriceDto
	iconClassname?: string
	theme?: 'light' | 'dark'
	procedures: Procedure[]
	formTitle: string
}) => {
	const roles = useViewer().roles
	if (!editRoles.price.some(key => roles[key]) && !roles.priceRestore && !roles.priceDelete) return null

	return (
		<Settings
			iconClassname={iconClassname}
			type='price'
			data={data}
			theme={theme}
			isDeleted={data.isDeleted}
			procedures={procedures}
			formTitle={formTitle}
		/>
	)
}
