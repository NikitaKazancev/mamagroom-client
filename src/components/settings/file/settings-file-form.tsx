import { postFile } from '@/api/file/file.server'
import type { Fields } from '@/modules/settings/editor'
import { SettingsForm } from '@/modules/settings/form/settings-form'
import { Input } from '@/ui/input/input'

export function SettingsFileForm({ data }: Fields<'file'>) {
	return (
		<SettingsForm save={postFile} image='required'>
			<Input type='file' name='file' title='Изображение' required />
			<input type='hidden' name='path' value={data.path} />
		</SettingsForm>
	)
}
