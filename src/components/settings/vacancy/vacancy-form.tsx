import { postVacancy, putVacancy } from '@/api/vacancy/vacancy.server'
import type { Fields } from '@/modules/settings/editor'
import { SettingsForm } from '@/modules/settings/form/settings-form'
import { Input } from '@/ui/input/input'
import { TextArea } from '@/ui/textarea/textarea'

export function SettingsVacancyForm({ data }: Fields<'vacancy'>) {
	return (
		<SettingsForm
			save={form => data.id ? putVacancy(form, data) : postVacancy(form, data)}
		>
			<Input name='name' title='Название' defaultValue={data.name} required />
			<TextArea name='description' title='Описание' defaultValue={data.description} required />
			<Input name='link' title='Ссылка' defaultValue={data.link} required />
		</SettingsForm>
	)
}
