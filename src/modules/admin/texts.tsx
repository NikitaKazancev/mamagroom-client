'use client'

import { useState } from 'react'
import { PiCaretDownBold } from 'react-icons/pi'
import { CONSTANT_NAMES } from '@/api/constant/constant.types'
import { Settings } from '@/modules/settings/settings'
import { studioCopy, type CopyKey } from '@/modules/studio/content'

export const sections = {
	'Главный экран': {
		title: 'Заголовок',
		accent: 'Вторая строка',
		intro: 'Вступление',
		book: 'Кнопка записи',
		seePrices: 'Кнопка перехода к ценам',
	},
	'Меню': {
		navPrices: 'Ссылка на услуги',
		navGallery: 'Ссылка на работы',
		navAbout: 'Ссылка на салон',
		navContacts: 'Ссылка на контакты',
	},
	'Персик и Пломбир': {
		callCat: 'Позвать котика',
		callDog: 'Позвать пёсика',
		dogHello: 'Приглашение пёсика',
		dogOne: 'Персик · 1',
		dogTwo: 'Персик · 2',
		dogThree: 'Персик · 3',
		catHello: 'Приглашение котика',
		catOne: 'Пломбир · 1',
		catTwo: 'Пломбир · 2',
		catThree: 'Пломбир · 3',
	},
	'Услуги и поиск': {
		pricesTitle: 'Заголовок прайса',
		pricesIntro: 'Подсказка к прайсу',
		who: 'Выбор питомца',
		dog: 'Вид · собака',
		cat: 'Вид · кошка',
		breed: 'Поле породы',
		search: 'Подсказка в поиске',
		general: 'Общие варианты',
		noMatch: 'Пустой поиск',
		chooseSuggestion: 'Выбор из подсказок',
		tryAgain: 'Если порода не найдена',
		missing: 'Кнопка уточнения цены',
		linkGallery: 'Ссылка на сравнение',
	},
	'Тарифы': {
		weight: 'Поле веса',
		allWeights: 'Все диапазоны',
		options: 'Группы тарифов',
		noPrices: 'Если нет тарифов',
		ratesNote: 'Примечание под ценами',
	},
	'До и после': {
		galleryTitle: 'Заголовок галереи',
		dogs: 'Группа собак',
		cats: 'Группа кошек',
		chooseBreed: 'Выбор породы',
		pickPhotos: 'Подсказка выбора',
		before: 'Подпись до',
		after: 'Подпись после',
		slide: 'Инструкция к ползунку',
		exampleNote: 'Пояснение к иллюстрациям',
		exampleText: 'Описание примера',
		noPhotos: 'Пока нет фото',
		backPrices: 'Вернуться к ценам',
		sameBreed: 'Связь с прайсом',
	},
	'Запись': {
		bookingBrand: 'Подпись салона',
		bookingTitle: 'Заголовок записи',
		bookingNote: 'Как записаться',
		askTitle: 'Заголовок уточнения',
		askNote: 'Как уточнить цену',
		selection: 'Выбранная услуга',
		copySelection: 'Кнопка копирования',
		bookingLink: 'Кнопка перехода к записи',
		telegram: 'Кнопка Telegram',
		bookingWarning: 'Подтверждение записи',
	},
	'О салоне': {
		visitTitle: 'О визите',
		visit: 'Описание визита',
	},
	'Вопросы и ответы': {
		faqStart: 'Начало заголовка',
		faqEnd: 'Продолжение заголовка',
		questionOne: 'Вопрос 1',
		answerOne: 'Ответ 1',
		questionTwo: 'Вопрос 2',
		answerTwo: 'Ответ 2',
		questionThree: 'Вопрос 3',
		answerThree: 'Ответ 3',
		questionFour: 'Вопрос 4',
		answerFour: 'Ответ 4',
	},
	'Контакты и подвал': {
		tagline: 'Подпись под логотипом',
		welcome: 'Заголовок адреса',
		address: 'Адрес',
		hours: 'График',
		contactTitle: 'Заголовок контактов',
		staff: 'Ссылка в админку',
		top: 'Возврат наверх',
	},
} satisfies Record<string, Partial<Record<CopyKey, string>>>

type Row = { name: string; value: string; valueEn: string; updatedAt: string }
const ru = studioCopy('ru', {})
const en = studioCopy('en', {})
const normalize = (s: string) => s.trim().toLowerCase().replaceAll('ё', 'е')

export function TextGroups({ rows, canCreate, canEdit }: {
	rows: Row[]
	canCreate: boolean
	canEdit: boolean
}) {
	const [query, search] = useState('')
	const term = normalize(query)
	const saved = new Map(rows.map(row => [row.name, row]))
	const groups = Object.entries(sections).map(([title, labels], index) => {
		const items = Object.entries(labels).map(([key, label]) => {
			const name = CONSTANT_NAMES[key as CopyKey]
			const row = saved.get(name)
			const value = row?.value ?? ru[key as CopyKey]
			const valueEn = row?.valueEn ?? en[key as CopyKey]
			return { name, label, value, valueEn, row }
		}).filter(item => normalize([title, item.label, item.value, item.valueEn].join(' ')).includes(term))
		return { title, items, index }
	})
	const count = groups.reduce((sum, group) => sum + group.items.length, 0)
	return (
		<section className='panel-card texts'>
			<h2>Тексты сайта</h2>
			<input type='search' aria-label='Поиск текстов' placeholder='Заголовок или фраза на любом языке'
				value={query} onChange={event => search(event.target.value)} />
			<p role='status'>{count ? 'Найдено текстов · ' + count : 'Совпадений нет'}</p>
			{groups.map(({ title, items, index }) => items.length > 0 && (
				<details key={title + Boolean(term)} open={!!term || index === 0}>
					<summary>{title}<small>{items.length}</small><PiCaretDownBold aria-hidden /></summary>
					{items.map(({ name, label, value, valueEn, row }) => (
						<div key={name} className='data-row'>
							<div>
								<strong>{label}</strong>
								<p>{value}</p>
								<p lang='en' className='translation'>{valueEn}</p>
							</div>
							{(row ? canEdit : canCreate) && (
								<Settings type='constant_long' formTitle={label} title={label}
									data={{ create: !row, updatedAt: row?.updatedAt, type: 'studio', name, value, valueEn }} />
							)}
						</div>
					))}
				</details>
			))}
		</section>
	)
}
