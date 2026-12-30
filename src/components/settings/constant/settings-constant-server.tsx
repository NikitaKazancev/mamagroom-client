import { ConstantDto } from '@/api/constant/constant.types'
import { getLanguage, getRoles } from '@/context/my-server-context'
import { Settings } from '@/modules/settings/settings'
import { SettingsFormType } from '@/modules/settings/utils/store'
import { SettingsConstantForm } from './settings-constant-form'

export const SettingsConstantServer = async ({
	children,
	title,
	data,
	iconClassname,
	type,
	theme,
	formTitle,
}: {
	children: React.ReactNode
	title: string
	data: ConstantDto
	iconClassname?: string
	type: SettingsFormType
	theme?: 'light' | 'dark'
	formTitle: string
}) => {
	const roles = await getRoles()
	const language = await getLanguage()
	const create = data.value === undefined

	return (
		<div className='relative'>
			{children}
			{(create ? roles.constantPost : roles.constantPut) && (
				<Settings
					Component={SettingsConstantForm}
					componentProps={{ title }}
					iconClassname={iconClassname}
					type={type}
					data={{ ...data, language, create, value: data.value ?? '' }}
					theme={theme}
					formTitle={create ? 'Добавить — ' + formTitle : formTitle}
				/>
			)}
		</div>
	)
}
