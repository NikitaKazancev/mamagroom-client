import { editRoles } from '@/api/user/user.types'
import Link from 'next/link'
import { breedApi } from '@/api/breed/breed.api'
import { priceApi } from '@/api/price/price.api'
import { procedureApi } from '@/api/procedure/procedure.api'
import { constantApi } from '@/api/constant/constant.api'
import { TextGroups } from './texts'
import { getRoles } from '@/context/viewer.server'
import { Settings } from '@/modules/settings/settings'
import { AddItem } from '@/modules/settings/add/add-item'
import type { Language } from '@/i18n/types'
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
		isDeleted: !photos && (roles.breedRestore || roles.breedDelete) ? undefined : false,
	})
	const breed =
		breeds.find(b => b.id === selected) ??
		breeds.find(b => !b.isDeleted) ??
		breeds[0]
	const [items, prices] = photos
		? [[], []]
		: await Promise.all([
				procedureApi.findMany({
					isDeleted: roles.procedureRestore || roles.procedureDelete ? undefined : false,
				}),
				breed
					? priceApi.findMany({
							breedId: breed.id,
							isDeleted: roles.priceRestore || roles.priceDelete ? undefined : false,
						})
					: [],
			])
	const procedures = items.filter(p => !p.isDeleted)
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
						nameEn: b.nameEn,
						type: b.type,
						isDeleted: b.isDeleted,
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
							<span>{breed.name}<small className='translation' lang='en'>{breed.nameEn}</small></span>
							{!photos && (
								<Settings
									type='breed'
									key={breed.id + breed.updatedAt}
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
								<h3>
									Цены
									{!breed.isDeleted && procedures.length > 0 && (
										<AddItem
											type='price'
											procedures={procedures}
											formTitle={ru ? 'Добавить цену' : 'New price'}
											data={{ id: '', breedId: breed.id, price: 0, procedureId: procedures[0].id }}
										/>
									)}
								</h3>
								<p className='shared-note'>Цены, вес и время общие для обеих языковых версий.</p>
								{prices.map(p => (
									<div key={p.id} className='data-row'>
										<div>
											<strong>{p.procedure.name}</strong>
											{(breed.isDeleted || p.procedure.isDeleted) && (
												<p className='shared-note'>
													Цена скрыта. Сначала восстановите {breed.isDeleted && p.procedure.isDeleted
														? 'породу и процедуру' : breed.isDeleted ? 'породу' : 'процедуру'}.
												</p>
											)}
											<p>
												{weightLabel(p, language)} · {minutesToHours(p.time, language)} · {priceLabel(p, language)}
											</p>
										</div>
										<Settings
											type='price'
											data={p}
											isDeleted={p.isDeleted}
											blocked={breed.isDeleted || p.procedure.isDeleted}
											procedures={procedures}
											formTitle={'Изменение цены · ' + p.procedure.name}
										/>
									</div>
								))}
								{!prices.length && <p>{ru ? 'Пока нет цен' : 'No prices yet'}</p>}
								{editRoles.work.some(key => roles[key]) && !breed.isDeleted && (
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

export async function Texts() {
	const [rows, links, roles] = await Promise.all([
		constantApi.studioTranslations('private'), constantApi.messengers('private'), getRoles(),
	])
	return <TextGroups rows={rows} links={links} roles={roles} canEdit={roles.constantPut} canReset={roles.constantDelete} />
}

export async function Services({ language }: { language: Language }) {
	const ru = language === 'ru'
	const roles = await getRoles()
	const items = await procedureApi.findMany({
		isDeleted: roles.procedureRestore || roles.procedureDelete ? undefined : false,
	})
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
						<small className='translation' lang='en'>{item.nameEn}</small>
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
