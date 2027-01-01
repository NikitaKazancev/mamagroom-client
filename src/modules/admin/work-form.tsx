'use client'
import { useState, useRef, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { useLocale } from 'next-intl'
import { WorkPreview } from './work-preview'
import type { Breed } from '@/api/breed/breed.api'
import { saveWork } from '@/api/breed/work.server'
import { failureMessage } from '@/api/result'
import { compressImage } from '@/utils/functions'

export function WorkForm({ breed }: { breed: Breed }) {
	const router = useRouter()
	const ru = useLocale() === 'ru'
	const [pending, setPending] = useState(false)
	const busy = useRef(false)
	const [message, setMessage] = useState('')
	const present = !!(breed.beforeImage && breed.afterImage)
	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault()
		const data = new FormData(event.currentTarget)
		const clear = (event.nativeEvent as SubmitEvent).submitter?.id === 'clear-work'
		if (
			busy.current ||
			(clear && !confirm(ru ? 'Убрать оба фото из публикации?' : 'Unpublish this pair?'))
		)
			return
		busy.current = true
		setPending(true)
		setMessage('')
		try {
			if (!clear) {
				const files = ['before', 'after']
				for (const key of files) {
					const f = data.get(key)
					if (!(f instanceof File) || !f.name) {
						data.delete(key)
						continue
					}
					const item = new FormData()
					item.set('file', f)
					try {
						await compressImage(item)
					} catch {
						return setMessage(
							ru ? 'Выберите JPEG, PNG или WebP до 24 Мп.' : 'Choose JPEG, PNG or WebP up to 24 MP.'
						)
					}
					data.set(key, item.get('file')!)
				}
				if (data.has('before') !== data.has('after') || (!present && !data.has('before')))
					return setMessage(ru ? 'Выберите оба фото.' : 'Choose both images.')
				const bytes = files.reduce(
					(sum, key) => sum + ((data.get(key) as File | null)?.size || 0),
					0
				)
				if (bytes > 940 * 1024)
					return setMessage(
						ru
							? 'Уменьшите изображения до 940 КиБ суммарно.'
							: 'Reduce both images to 940 KiB combined.'
					)
			}
			const result = await saveWork(breed.id, breed.updatedAt, clear ? null : data)
			if (!result.ok) return setMessage(failureMessage(result, 'Проверьте поля и изображения.'))
			if (result.cacheIncomplete)
				window.alert(ru ? 'Сохранено. Часть сайта обновится позже.' : 'Saved. Some pages may take longer to update.')
			router.refresh()
		} catch {
			setMessage(ru ? 'Проверьте результат перед повтором.' : 'Check the result before retrying.')
		} finally {
			busy.current = false
			setPending(false)
		}
	}
	return (
		<>
			{' '}
			<WorkPreview breed={breed} />{' '}
			<form onSubmit={submit} className='work-editor'>
				<p>Одна пара фотографий для обеих языковых версий.</p>
				<p>
					{!present
						? ru
							? 'Для публикации выберите два квадратных снимка одного питомца в одинаковом ракурсе.'
							: 'Choose two square photos of the same pet from the same angle.'
						: ru
							? 'Загружайте два квадратных снимка одного питомца в одинаковом ракурсе. Для правки текста можно оставить оба поля файлов пустыми.'
							: 'Use two square photos from the same angle. Leave both empty for text changes.'}
				</p>
				<fieldset disabled={pending}>
					<div className='pair'>
						{(['before', 'after'] as const).map((field, i) => {
							return (
								<label key={field}>
									{(ru ? ['До', 'После'] : ['Before', 'After'])[i]}

									<input
										type='file'
										name={field}
										accept='image/png,image/jpeg,image/webp'
										required={!present}
									/>
								</label>
							)
						})}
					</div>
					<div className='pair'>
						{(['ru', 'en'] as const).map(language => {
							const en = language === 'en'
							return (
								<div key={language} className='work-language'>
									<h3>{en ? 'English' : 'Русский'}</h3>
									<label>
										Название услуги
										<input
											lang={language}
											name={en ? 'workTitleEn' : 'workTitle'}
											defaultValue={(en ? breed.workTitleEn : breed.workTitle) ?? ''}
											required maxLength={120}
										/>
									</label>
									<label>
										Что сделали
										<textarea
											lang={language}
											rows={4}
											name={en ? 'workTextEn' : 'workText'}
											defaultValue={(en ? breed.workTextEn : breed.workText) ?? ''}
											required maxLength={1200}
										/>
									</label>
								</div>
							)
						})}
					</div>
					<button className='primary'>{pending ? '…' : ru ? 'Сохранить' : 'Save'}</button>
					{present && (
						<button id='clear-work' formNoValidate>
							{ru ? 'Снять с публикации' : 'Unpublish'}
						</button>
					)}
					{message && <p role='alert'>{message}</p>}
				</fieldset>
			</form>
		</>
	)
}
