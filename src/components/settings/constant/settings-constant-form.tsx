import { saveConstant } from '@/api/constant/constant.server'
import type { ConstantKind, Fields } from '@/modules/settings/editor'
import { SettingsForm } from '@/modules/settings/form/settings-form'
import { Input } from '@/ui/input/input'
import { TextArea } from '@/ui/textarea/textarea'

export function SettingsConstantForm({ data, type, title }: Fields<ConstantKind>) {
	const Field = type === 'constant_short' ? Input : TextArea
	return (
		<SettingsForm
			save={form => saveConstant(form, data)}
			onFailure={error => {
				if (error.status !== 400) return
				return 'Заполните текст на обоих языках.'
			}}
		>
			<Field name='value' lang='ru' title={title + ' · Русский'} defaultValue={data.value} required />
			<Field name='valueEn' lang='en' title={title + ' · English'} defaultValue={data.valueEn} required />
		</SettingsForm>
	)
}
