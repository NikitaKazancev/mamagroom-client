'use client'

import Image from 'next/image'
import { useState, useRef, useEffect, useSyncExternalStore, type FormEvent } from 'react'
import { PiImageSquare } from 'react-icons/pi'
import { useRouter } from 'next/navigation'
import { WorkPreview } from './work-preview'
import { PhotoCrop, readPhoto, exportPhoto } from './photo-crop'
import styles from './photo-crop.module.scss'
import type { Breed } from '@/api/breed/breed.api'
import { saveWork } from '@/api/breed/work.server'
import { failureMessage } from '@/api/result'

const labels = { before: 'До', after: 'После' }
type Side = keyof typeof labels
type Draft = { side: Side; photo: HTMLImageElement }

function Thumbnail({ file }: { file: File }) {
	const [url, setUrl] = useState('')
	useEffect(() => {
		const reader = new FileReader()
		reader.onload = () => setUrl(String(reader.result))
		reader.readAsDataURL(file)
		return () => reader.abort()
	}, [file])
	return url && <Image unoptimized src={url} alt='' width={52} height={52} />
}

export function WorkForm({ breed }: { breed: Breed }) {
	const router = useRouter()
	const ready = useSyncExternalStore(
		() => () => {},
		() => true,
		() => false
	)
	const [pending, setPending] = useState(false)
	const busy = useRef(false)
	const [message, setMessage] = useState('')
	const [draft, setDraft] = useState<Draft>()
	const [photos, setPhotos] = useState<Partial<Record<Side, File>>>({})
	const present = !!(breed.beforeImage && breed.afterImage)

	async function prepare(side: Side, make: () => Promise<File | undefined>) {
		if (busy.current) return
		busy.current = true
		setPending(true)
		setMessage('')
		try {
			const file = await make()
			if (file) setPhotos(prev => ({ ...prev, [side]: file }))
		} catch {
			setMessage('Не удалось обработать фото. Выберите другой файл JPEG, PNG или WebP.')
		} finally {
			busy.current = false
			setPending(false)
		}
	}

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault()
		if (busy.current || draft) return
		const data = new FormData(event.currentTarget)
		const clear = (event.nativeEvent as SubmitEvent).submitter?.id === 'clear-work'
		if (clear && !confirm('Снять оба фото с публикации? Сохранённые правила останутся.')) return
		data.delete('before')
		data.delete('after')
		if (!clear && (photos.before || photos.after)) {
			if (!photos.before || !photos.after) return setMessage('Выберите оба фото или отмените выбор.')
			data.set('before', photos.before)
			data.set('after', photos.after)
		}
		busy.current = true
		setPending(true)
		setMessage('')
		try {
			const result = await saveWork(breed.id, breed.updatedAt, clear ? null : data)
			if (!result.ok) return setMessage(failureMessage(result, 'Проверьте поля и изображения.'))
			if (result.cacheIncomplete) window.alert('Сохранено. Часть сайта обновится позже.')
			router.refresh()
		} catch {
			setMessage('Проверьте результат перед повтором.')
		} finally {
			busy.current = false
			setPending(false)
		}
	}
	return (
		<>
			<WorkPreview breed={breed} />
			<form onSubmit={submit} className='work-editor'>
				<fieldset disabled={!ready || pending || !!draft}>
					<div className='pair'>
						{(['before', 'after'] as const).map(side => {
							const file = photos[side]
							return (
								<label key={side} className={styles.upload}>
									{file ? <Thumbnail file={file} /> : <PiImageSquare aria-hidden />}
									<span><strong>{labels[side]}</strong>{file ? 'Выбрать другое' : 'Выбрать фото'}</span>
									<input type='file' name={side} accept='image/png,image/jpeg,image/webp'
										onChange={event => {
											const selected = event.target.files?.[0]
											event.target.value = ''
											if (!selected) return
											void prepare(side, async () => {
												const photo = await readPhoto(selected)
												if (photo.naturalWidth !== photo.naturalHeight) {
													setDraft({ side, photo })
													return
												}
												return exportPhoto(photo, { x: 0, y: 0, size: photo.naturalWidth })
											})
										}} />
								</label>
							)
						})}
					</div>
					{(photos.before || photos.after) && (
						<button type='button' onClick={() => { setPhotos({}); setMessage('') }}>Отменить выбор фото</button>
					)}
					<div className='pair'>
						{(['ru', 'en'] as const).map(language => {
							const en = language === 'en'
							return (
								<div key={language} className='work-language'>
									<h3>{en ? 'English' : 'Русский'}</h3>
									<label>
										Краткие правила стрижки
										<textarea lang={language} rows={6}
											name={en ? 'workTextEn' : 'workText'}
											defaultValue={(en ? breed.workTextEn : breed.workText) ?? ''}
											required maxLength={1200} />
									</label>
								</div>
							)
						})}
					</div>
					<div className={styles.actions}>
						<button className='primary'>{pending ? '…' : 'Сохранить'}</button>
						{present && <button id='clear-work' formNoValidate>Снять с публикации</button>}
					</div>
					{message && <p role='alert'>{message}</p>}
				</fieldset>
			</form>
			{draft && (
				<PhotoCrop photo={draft.photo} label={labels[draft.side]}
					cancel={() => setDraft(undefined)}
					apply={area => {
						setDraft(undefined)
						void prepare(draft.side, () => exportPhoto(draft.photo, area))
					}} />
			)}
		</>
	)
}
