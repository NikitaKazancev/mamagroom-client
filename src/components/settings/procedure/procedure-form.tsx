import { postProcedure, putProcedure } from '@/api/procedure/procedure.server'
import type { Fields } from '@/modules/settings/editor'
import { SettingsForm } from '@/modules/settings/form/settings-form'
import { Input } from '@/ui/input/input'

export function SettingsProcedureForm({ data }: Fields<'procedure'>) {
	return (
		<SettingsForm
			save={form => data.id ? putProcedure(form, data) : postProcedure(form, data)}
		>
			<Input name='name' title='Название' defaultValue={data.name} required />
		</SettingsForm>
	)
}
