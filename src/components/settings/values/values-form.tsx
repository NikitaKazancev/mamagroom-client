import { postValue, putValue } from '@/api/values/values.server'
import type { Fields } from '@/modules/settings/editor'
import { SettingsForm } from '@/modules/settings/form/settings-form'
import { Input } from '@/ui/input/input'
import { TextArea } from '@/ui/textarea/textarea'

export function SettingsValueForm({ data }: Fields<'value'>) {
	return (
		<SettingsForm image={data.id ? 'optional' : 'required'}
			save={form => data.id ? putValue(form, data) : postValue(form)}
		>
			<Input name='title' title='Название' defaultValue={data.title} required />
			<TextArea name='description' title='Описание' defaultValue={data.description} required />
			<Input name='order' title='Порядок' type='number' min={0} max={2147483646} defaultValue={data.order} required={!!data.id} />
			<Input name='file' title='Изображение' type='file' required={!data.id} />
			<input type='hidden' name='language' value={data.language} />
		</SettingsForm>
	)
}
