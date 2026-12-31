import { getRoles } from '@/context/viewer.server'
import { masterApi } from '@/api/master/master.api'
import { vacancyApi } from '@/api/vacancy/vacancy.api'
import { reviewApi } from '@/api/review/review.api'
import { headerNavbarLinkApi } from '@/api/header-navbar-link/header-navbar-link.api'
import { valueApi } from '@/api/values/values.api'
import { mainSliderApi } from '@/api/main-slider/main-slider.api'
import { Settings } from '@/modules/settings/settings'
import { AddItem } from '@/modules/settings/add/add-item'
import type { Language } from '@/i18n/types'

export async function Archive({ language }: { language: Language }) {
	const r = await getRoles()
	const [links, masters, vacancies, values, slides, reviews] = await Promise.all([
		r.headerNavbarLinkPost || r.headerNavbarLinkPut || r.headerNavbarLinkDelete
			? headerNavbarLinkApi.findMany({ language })
			: null,
		r.masterPost || r.masterPut || r.masterDelete ? masterApi.findMany({ language }) : null,
		r.vacancyPost || r.vacancyPut || r.vacancyDelete ? vacancyApi.findMany({ language }) : null,
		r.valuePost || r.valuePut || r.valueDelete ? valueApi.findMany({ language }) : null,
		r.mainSliderPost || r.mainSliderPut || r.mainSliderDelete ? mainSliderApi.findMany({}) : null,
		r.reviewPost || r.reviewPut || r.reviewDelete ? reviewApi.findMany() : null,
	])
	return (
		<>
			<p className='mb-5'>
				{language === 'ru'
					? 'Материалы прежнего сайта. На новой главной эти разделы не отображаются.'
					: 'Legacy content. These sections are not shown on the new homepage.'}
			</p>
			{masters && (
				<section className='panel-card'>
					<h2>
						Мастера
						<AddItem type='master' formTitle='Добавление мастера' data={{ id: '', name: '' }} />
					</h2>
					{masters.map(row => (
						<div className='data-row' key={row.id}>
							<strong>{row.name}</strong>
							<Settings
								type='master'
								data={row}
								isDeleted={row.isDeleted}
								formTitle='Изменение мастера'
							/>
						</div>
					))}
				</section>
			)}
			{links && (
				<section className='panel-card'>
					<h2>
						Меню
						<AddItem
							type='header-navbar-link'
							formTitle='Добавление ссылки'
							headerNavbarLinks={links}
							data={{ id: '', name: '' }}
						/>
					</h2>
					{links
						.flatMap(link => [link, ...link.sublinks])
						.map(row => (
							<div className='data-row' key={row.id}>
								<div>
									{row.name}
									<p>{row.link}</p>
								</div>
								<Settings
									type='header-navbar-link'
									data={row}
									isDeleted={row.isDeleted}
									headerNavbarLinks={links}
									formTitle={'Изменение ссылки • ' + row.name}
								/>
							</div>
						))}
				</section>
			)}
			{vacancies && (
				<section className='panel-card'>
					<h2>
						Вакансии
						<AddItem
							type='vacancy'
							formTitle='Добавление вакансии'
							data={{ id: '', name: '', link: '' }}
						/>
					</h2>
					{vacancies.map(row => (
						<div className='data-row' key={row.id}>
							{row.name}
							<Settings
								type='vacancy'
								data={row}
								isDeleted={row.isDeleted}
								formTitle='Изменение вакансии'
							/>
						</div>
					))}
				</section>
			)}
			{values && (
				<section className='panel-card'>
					<h2>
						Ценности
						<AddItem
							type='value'
							formTitle='Добавление ценности'
							data={{ id: '', title: '', description: '' }}
						/>
					</h2>
					{values.map(row => (
						<div className='data-row' key={row.id}>
							{row.title}
							<Settings
								type='value'
								data={row}
								isDeleted={row.isDeleted}
								formTitle='Изменение ценности'
							/>
						</div>
					))}
				</section>
			)}
			{slides && (
				<section className='panel-card'>
					<h2>
						Слайды
						<AddItem type='main-slider' formTitle='Добавление слайда' data={{ id: '' }} />
					</h2>
					{slides.map(row => (
						<div className='data-row' key={row.id}>
							<a href={row.imageName}>Слайд {row.order}</a>
							<Settings
								type='main-slider'
								data={row}
								isDeleted={row.isDeleted}
								formTitle='Изменение слайда'
							/>
						</div>
					))}
				</section>
			)}
			{reviews && (
				<section className='panel-card'>
					<h2>
						Последние отзывы
						<AddItem
							type='review'
							formTitle='Добавление отзыва'
							data={{ id: '', name: '', date: new Date(), description: '', rating: 5 }}
						/>
					</h2>
					{reviews.map(row => (
						<div className='data-row' key={row.id}>
							{row.name}
							<Settings
								type='review'
								data={{ ...row, date: new Date(row.date) }}
								formTitle='Изменение отзыва'
							/>
						</div>
					))}
				</section>
			)}
		</>
	)
}
