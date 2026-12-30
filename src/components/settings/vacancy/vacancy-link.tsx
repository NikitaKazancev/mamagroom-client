'use server'

import { VacancyDto } from '@/api/vacancy/vacancy.api'
import { getRoles } from '@/context/my-server-context'
import { Settings } from '@/modules/settings/settings'
import { SettingsVacancyForm } from './vacancy-form'

export const SettingsVacancy = async ({
	data,
	iconClassname,
	theme,
	formTitle,
}: {
	data: VacancyDto
	iconClassname?: string
	theme?: 'light' | 'dark'
	formTitle: string
}) => {
	const roles = await getRoles()
	if (!roles.vacancyPut && !roles.vacancyDelete) return null

	return (
		<Settings
			Component={SettingsVacancyForm}
			iconClassname={iconClassname}
			type='vacancy'
			data={data}
			theme={theme}
			isDeleted={data.isDeleted}
			formTitle={formTitle}
		/>
	)
}
