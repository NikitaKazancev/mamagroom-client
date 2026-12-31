import { postMainSlider, putMainSlider } from '@/api/main-slider/main-slider.server'
import type { Fields } from '@/modules/settings/editor'
import { SettingsForm } from '@/modules/settings/form/settings-form'
import { Input } from '@/ui/input/input'

export function SettingsMainSliderForm({ data }: Fields<'main-slider'>) {
	return (
		<SettingsForm image={data.id ? 'optional' : 'required'}
			save={form => data.id ? putMainSlider(form, data) : postMainSlider(form)}
		>
			<Input name='order' title='Порядок' type='number' min={0} max={2147483646} defaultValue={data.order} required={!!data.id} />
			<Input name='file' title='Изображение' type='file' required={!data.id} />
		</SettingsForm>
	)
}
