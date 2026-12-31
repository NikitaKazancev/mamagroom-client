import { postPrice, putPrice } from '@/api/price/price.server'
import type { Fields } from '@/modules/settings/editor'
import { SettingsForm } from '@/modules/settings/form/settings-form'
import { Input } from '@/ui/input/input'
import { Select } from '@/ui/select/select'
import { TextArea } from '@/ui/textarea/textarea'

export function SettingsPriceForm({ data, procedures }: Fields<'price'>) {
	return (
		<SettingsForm
			save={form => data.id ? putPrice(form, data) : postPrice(form, data)}
			validate={form => {
				if (Number(form.get('time')) <= 0) return 'Укажите время больше нуля.'
				if (form.get('maxPrice') && Number(form.get('maxPrice')) < Number(form.get('price')))
					return 'Максимальная цена не может быть меньше обычной.'
			}}
		>
			<Select name='procedureId' title='Процедура' required defaultValue={data.procedureId}
				options={procedures.map(({ name, id }) => ({ name, value: id }))} />
			<Input name='weight' title='Вес, кг' type='number' min={0} step='any' defaultValue={data.weight ?? ''} />
			<Input name='time' title='Время, мин' type='number' min={0} step='any' defaultValue={data.time} required />
			<Input name='price' title='Цена' type='number' min={0} max={2147483647} defaultValue={data.price} required />
			<Input name='maxPrice' title='Максимальная цена' type='number' min={0} max={2147483647} defaultValue={data.maxPrice ?? ''} />
			<TextArea name='description' title='Описание' defaultValue={data.description ?? ''} />
		</SettingsForm>
	)
}
