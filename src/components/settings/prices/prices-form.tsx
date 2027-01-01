import { postPrice, putPrice } from '@/api/price/price.server'
import type { Fields } from '@/modules/settings/editor'
import { SettingsForm } from '@/modules/settings/form/settings-form'
import { Input } from '@/ui/input/input'
import { Select } from '@/ui/select/select'
import { useLocale } from 'next-intl'

export function SettingsPriceForm({ data, procedures }: Fields<'price'>) {
	const ru = useLocale() === 'ru'
	return (
		<SettingsForm
			save={form => data.id ? putPrice(form, data) : postPrice(form, data)}
			validate={form => {
				if (Number(form.get('time')) <= 0) return ru ? 'Укажите время больше нуля.' : 'Enter a positive duration.'
				if (form.get('maxWeight') && Number(form.get('maxWeight')) <= Number(form.get('weight')))
					return ru ? 'Верхняя граница веса должна быть больше нижней.' : 'The upper weight must exceed the lower weight.'
			}}
		>
			<Select name='procedureId' title={ru ? 'Процедура' : 'Service'} required defaultValue={data.procedureId}
				options={procedures.map(({ name, id }) => ({ name, value: id }))} />
			<Input name='weight' title={ru ? 'Вес от, кг' : 'Weight from, kg'} type='number' min={0} step='any' defaultValue={data.weight ?? ''} />
			<Input name='maxWeight' title={ru ? 'Вес до, кг' : 'Weight up to, kg'} type='number' min={0} step='any' defaultValue={data.maxWeight ?? ''} />
			<small>{ru ? 'Оба поля пустые — любой вес. Только первое — точный вес.' : 'Leave both blank for any weight. The first field alone means an exact weight.'}</small>
			<Input name='time' title={ru ? 'Длительность визита, мин' : 'Visit length, min'} type='number' min={0} step='any' defaultValue={data.time} required />
			<Select name='priceFrom' title={ru ? 'Тип цены' : 'Price type'} required defaultValue={String(Boolean(data.priceFrom || data.maxPrice != null))}
				options={[{ name: ru ? 'Фиксированная' : 'Fixed', value: 'false' }, { name: ru ? 'От указанной суммы' : 'Starting at', value: 'true' }]} />
			<Input name='price' title={ru ? 'Цена' : 'Price'} type='number' min={0} max={2147483647} defaultValue={data.price} required />
			<small>{ru ? 'Для цены за весь визит оставьте период пустым. Для почасовой ставки введите 60.' : 'Leave blank for the whole visit. Enter 60 for an hourly rate.'}</small>
			<Input name='billingMinutes' title={ru ? 'Период оплаты, мин' : 'Billing period, min'} type='number' min={1} max={2147483647} step={1} defaultValue={data.billingMinutes ?? ''} />
		</SettingsForm>
	)
}
