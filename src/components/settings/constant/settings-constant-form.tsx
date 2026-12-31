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
				return data.type === 'reviews'
					? 'Рейтинг от 0 до 5, доля от 0 до 1, количество — целое число. Дроби вводите через точку.'
					: 'Введите непустой текст.'
			}}
		>
			<Field name='value' title={title} defaultValue={data.value} required />
		</SettingsForm>
	)
}
