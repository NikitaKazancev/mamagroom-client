import Link from 'next/link'
import { breedApi } from '@/api/breed/breed.api'
import { priceApi } from '@/api/price/price.api'
import { procedureApi } from '@/api/procedure/procedure.api'
import { constantApi } from '@/api/constant/constant.api'
import { CONSTANT_NAMES } from '@/api/constant/constant.types'
import { getRoles } from '@/context/viewer.server'
import { Settings } from '@/modules/settings/settings'
import { AddItem } from '@/modules/settings/add/add-item'
import type { Language } from '@/i18n/types'
import { copyKeys, studioCopy } from '@/modules/studio/content'
import { workFor } from '@/modules/studio/work'
import { WorkForm } from './work-form'
import { Picker } from './picker'
import { weightLabel, priceLabel } from '@/modules/studio/tariff'
import { minutesToHours } from '@/utils/duration'

export async function Catalog({
	language,
	photos,
	selected,
}: {
	language: Language
	photos: boolean
	selected?: string
}) {
	const roles = await getRoles()
	const ru = language === 'ru'
	const breeds = await breedApi.findMany({
		language,
		isDeleted: !photos && (roles.breedPut || roles.breedDelete) ? undefined : false,
	})
	const breed =
		breeds.find(b => b.id === selected) ??
		(photos
			? (breeds.find(b => b.beforeImage && b.afterImage) ?? breeds.find(b => workFor(b)))
			: undefined) ??
		breeds.find(b => !b.isDeleted) ??
		breeds[0]
	const [items, rates] = photos
		? [[], []]
		: await Promise.all([
				procedureApi.findMany({
					language,
					isDeleted: roles.procedurePut || roles.procedureDelete ? undefined : false,
				}),
				breed
					? priceApi.findMany({
							breedId: breed.id,
							isDeleted: roles.pricePut || roles.priceDelete ? undefined : false,
						})
					: [],
			])
	const procedures = items.filter(p => !p.isDeleted)
	const prices = rates.filter(p => !(p.isDeleted && p.id.startsWith('demo-') && p.procedure.isDeleted))
	return (
		<div className='columns'>
			<section className='panel-card'>
				<h2>
					{ru ? 'Породы' : 'Breeds'}
					{!photos && (
						<AddItem
							type='breed'
							data={{ id: '', name: '', type: 'smallDog' }}
							formTitle={ru ? 'Добавить породу' : 'New breed'}
						/>
					)}
				</h2>
				<Picker
					breeds={breeds.map(b => ({
						id: b.id,
						name: b.name,
						type: b.type,
						isDeleted: b.isDeleted,
						preview: photos
							? b.beforeImage && b.afterImage
								? 'saved'
								: workFor(b)
									? 'demo'
									: undefined
							: undefined,
					}))}
					selected={breed?.id}
					photos={photos}
				/>
			</section>
			<div>
				{!breed ? (
					<p>{ru ? 'Пока нет пород' : 'No breeds yet'}</p>
				) : (
					<section className='panel-card'>
						<h2>
							{breed.name}
							{!photos && (
								<Settings
									type='breed'
									isDeleted={breed.isDeleted}
									data={breed}
									formTitle={'Изменение породы · ' + breed.name}
								/>
							)}
						</h2>
						{photos ? (
							<WorkForm key={breed.id + breed.updatedAt} breed={breed} />
						) : (
							<>
								<p>
									{breed.type === 'cat' ? (ru ? 'Кошка' : 'Cat') : ru ? 'Собака' : 'Dog'} ·{' '}
									{language.toUpperCase()}
								</p>
								<h3>
									{ru ? 'Цены' : 'Prices'}
									{!breed.isDeleted && procedures.length > 0 && (
										<AddItem
											type='price'
											procedures={procedures}
											formTitle={ru ? 'Добавить цену' : 'New price'}
											data={{ id: '', breedId: breed.id, price: 0, procedureId: procedures[0].id }}
										/>
									)}
								</h3>
								{prices.map(p => (
									<div key={p.id} className='data-row'>
										<div>
											<strong>{p.procedure.name}</strong>
											<p>
												{weightLabel(p, language)} · {minutesToHours(p.time, language)} · {priceLabel(p, language)}
											</p>
										</div>
										<Settings
											type='price'
											data={p}
											isDeleted={p.isDeleted}
											procedures={procedures}
											formTitle={'Изменение цены · ' + p.procedure.name}
										/>
									</div>
								))}
								{!prices.length && <p>{ru ? 'Пока нет цен' : 'No prices yet'}</p>}
								{roles.breedPut && !breed.isDeleted && (
									<Link
										prefetch={false}
										href={
											'/' + language + '/admin?tab=photos&breed=' + encodeURIComponent(breed.id)
										}
									>
										{ru ? 'Фото до и после' : 'Before & after'} →
									</Link>
								)}
							</>
						)}
					</section>
				)}
			</div>
		</div>
	)
}

export async function Texts({ language }: { language: Language }) {
	const values = await constantApi.findMany({ language, type: 'studio' })
	const roles = await getRoles()
	const copy = studioCopy(language, values)
	const labels =
		language === 'ru'
			? [
					'Заголовок',
					'Вторая строка',
					'Вступление',
					'О визите',
					'Описание визита',
					'Адрес',
					'График',
					'Вопрос 1',
					'Ответ 1',
					'Вопрос 2',
					'Ответ 2',
					'Вопрос 3',
					'Ответ 3',
					'Вопрос 4',
					'Ответ 4',
				]
			: [
					'Title',
					'Second line',
					'Intro',
					'Visit title',
					'Visit',
					'Address',
					'Hours',
					'Question 1',
					'Answer 1',
					'Question 2',
					'Answer 2',
					'Question 3',
					'Answer 3',
					'Question 4',
					'Answer 4',
				]
	return (
		<section className='panel-card'>
			<h2>
				{language === 'ru' ? 'Главная страница' : 'Homepage'} · {language.toUpperCase()}
			</h2>
			{copyKeys.map((key, i) => {
				const create = values[`studio_${key}`] === undefined
				return (
					<div key={key} className='data-row'>
						<div>
							<strong>{labels[i]}</strong>
							<p>{copy[key]}</p>
						</div>
						{(create ? roles.constantPost : roles.constantPut) && (
							<Settings
								type='constant_long'
								formTitle={labels[i]}
								title={labels[i]}
								data={{
									create,
									language,
									type: 'studio',
									name: CONSTANT_NAMES[key],
									value: copy[key],
								}}
							/>
						)}
					</div>
				)
			})}
		</section>
	)
}

export async function Services({ language }: { language: Language }) {
	const ru = language === 'ru'
	const roles = await getRoles()
	const all = await procedureApi.findMany({
		language,
		isDeleted: roles.procedurePut || roles.procedureDelete ? undefined : false,
	})
	const items = all.filter(item => !(item.isDeleted && item.id.startsWith('demo-')))
	return (
		<section className='panel-card'>
			<h2>
				{ru ? 'Услуги салона' : 'Salon services'} · {items.length}
				<AddItem
					type='procedure'
					data={{ name: '' }}
					formTitle={ru ? 'Добавить процедуру' : 'New service'}
				/>
			</h2>
			{items.map(item => (
				<div key={item.id} className='data-row'>
					<div>
						{item.name}
					</div>
					<Settings
						type='procedure'
						data={item}
						isDeleted={item.isDeleted}
						formTitle={'Изменение процедуры · ' + item.name}
					/>
				</div>
			))}
		</section>
	)
}
