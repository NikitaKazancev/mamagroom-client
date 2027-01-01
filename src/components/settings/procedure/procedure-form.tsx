import { postProcedure, putProcedure } from '@/api/procedure/procedure.server'
import type { Fields } from '@/modules/settings/editor'
import { SettingsForm } from '@/modules/settings/form/settings-form'
import { Input } from '@/ui/input/input'

export function SettingsProcedureForm({ data }: Fields<'procedure'>) {
	return (
		<SettingsForm
			save={form => data.id ? putProcedure(form, data) : postProcedure(form)}
		>
			<Input lang='ru' name='name' title='Название · Русский' defaultValue={data.name} required />
			<Input lang='en' name='nameEn' title='Название · English' defaultValue={data.nameEn} required />
		</SettingsForm>
	)
}
