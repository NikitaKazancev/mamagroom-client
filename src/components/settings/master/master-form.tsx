import { postMaster, putMaster } from '@/api/master/master.server'
import type { Fields } from '@/modules/settings/editor'
import { SettingsForm } from '@/modules/settings/form/settings-form'
import { Input } from '@/ui/input/input'
import { TextArea } from '@/ui/textarea/textarea'

export function SettingsMasterForm({ data }: Fields<'master'>) {
	return (
		<SettingsForm image='optional'
			save={form => data.id ? putMaster(form, data) : postMaster(form)}
		>
			<Input name='name' title='Имя' defaultValue={data.name} required />
			<Input name='position' title='Должность' defaultValue={data.position} />
			<TextArea name='description' title='Описание' defaultValue={data.description} />
			<Input name='file' title='Изображение' type='file' />
			<input type='hidden' name='language' value={data.language} />
		</SettingsForm>
	)
}
