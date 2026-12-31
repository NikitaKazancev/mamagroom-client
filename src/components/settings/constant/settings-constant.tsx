import { ConstantDto } from '@/api/constant/constant.types'
import { ConstantKind } from '@/modules/settings/editor'
import { SettingsConstantServer } from './settings-constant-server'

export const SettingsConstant = (props: {
	children: React.ReactNode
	title: string
	data: ConstantDto
	iconClassname?: string
	type: ConstantKind
	theme?: 'light' | 'dark'
	formTitle: string
}) => {
	return <SettingsConstantServer {...props} />
}
