import { postReview, putReview } from '@/api/review/review.server'
import type { Fields } from '@/modules/settings/editor'
import { SettingsForm } from '@/modules/settings/form/settings-form'
import { Input } from '@/ui/input/input'
import { TextArea } from '@/ui/textarea/textarea'

export function SettingsReviewForm({ data }: Fields<'review'>) {
	return (
		<SettingsForm
			save={form => data.id ? putReview(form, data) : postReview(form, data)}
		>
			<Input name='name' title='Имя пользователя' defaultValue={data.name} required />
			<Input name='date' title='Дата отзыва' type='date' defaultValue={data.date.toISOString().slice(0, 10)} required />
			<Input name='rating' title='Оценка от 1 до 5' type='number' min={1} max={5} defaultValue={data.rating} required />
			<TextArea name='description' title='Описание' defaultValue={data.description} required />
		</SettingsForm>
	)
}
