import { editRoles } from '@/api/user/user.types'
import { BreedDto } from '@/api/breed/breed.api'
import { useViewer } from '@/context/viewer'
import { Settings } from '@/modules/settings/settings'

export const SettingsBreed = ({
	data,
	iconClassname,
	theme,
	formTitle,
}: {
	data: BreedDto
	iconClassname?: string
	theme?: 'light' | 'dark'
	formTitle: string
}) => {
	const roles = useViewer().roles
	if (!editRoles.breed.some(key => roles[key]) && !roles.breedRestore && !roles.breedDelete) return null

	return (
		<Settings
			iconClassname={iconClassname}
			type='breed'
			data={data}
			theme={theme}
			isDeleted={data.isDeleted}
			formTitle={formTitle}
		/>
	)
}
