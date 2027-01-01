import { postBreed, putBreed } from '@/api/breed/breed.server'
import type { Fields } from '@/modules/settings/editor'
import { SettingsForm } from '@/modules/settings/form/settings-form'
import { Input } from '@/ui/input/input'
import { Select } from '@/ui/select/select'

export function SettingsBreedForm({ data }: Fields<'breed'>) {
	return (
		<SettingsForm
			save={form => data.id ? putBreed(form, data) : postBreed(form)}
		>
			<Input lang='ru' name='name' title='Название · Русский' defaultValue={data.name} required />
			<Input lang='en' name='nameEn' title='Название · English' defaultValue={data.nameEn} required />
			<Select name='type' title='Тип породы' defaultValue={data.type} required options={[
				{ name: 'Мелкая собака', value: 'smallDog' },
				{ name: 'Средняя собака', value: 'mediumDog' },
				{ name: 'Крупная собака', value: 'bigDog' },
				{ name: 'Кошка', value: 'cat' },
			]} />
		</SettingsForm>
	)
}
