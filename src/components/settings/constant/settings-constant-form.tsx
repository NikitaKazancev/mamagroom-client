import { saveConstant, saveMessenger } from '@/api/constant/constant.server'
import { validMessengerLink } from '@/api/constant/messenger'
import type { ConstantKind, Fields } from '@/modules/settings/editor'
import { SettingsForm } from '@/modules/settings/form/settings-form'
import { Input } from '@/ui/input/input'
import { TextArea } from '@/ui/textarea/textarea'

const examples = {
	telegram: 'https://t.me/username',
	whatsapp: 'https://wa.me/79991234567',
	max: 'https://max.ru/u/…',
}

export function MessengerForm({ data, title }: Fields<'messenger'>) {
	const invalid = 'Укажите полную ссылку с https:// без пробелов, логина и пароля.'
	return (
		<SettingsForm
			save={form => saveMessenger(form, data)}
			validate={form => validMessengerLink(String(form.get('value'))) ? undefined : invalid}
			onFailure={error => error.status === 400 ? invalid : undefined}
		>
			<Input name='value' title={title} type='url' defaultValue={data.value} placeholder={examples[data.name]}
				autoComplete='off' autoCapitalize='none' spellCheck={false} maxLength={2048} />
			<p>Вставьте полную ссылку. Чтобы скрыть кнопку на обоих языках, очистите поле и сохраните.</p>
		</SettingsForm>
	)
}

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
