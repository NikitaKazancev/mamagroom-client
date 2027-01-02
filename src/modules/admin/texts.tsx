'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { PiCaretDownBold, PiArrowCounterClockwiseBold } from 'react-icons/pi'
import { resetStudioText } from '@/api/constant/constant.server'
import { failureMessage } from '@/api/result'
import { CONSTANT_NAMES } from '@/api/constant/constant.types'
import { Settings } from '@/modules/settings/settings'
import type { StudioText } from '@/api/constant/constant.api'
import type { Roles } from '@/utils/auth/auth'
import { linkRoles } from '@/api/user/user.types'
import { messengerNames, type MessengerSetting } from '@/api/constant/messenger'
import type { CopyKey } from '@/modules/studio/content'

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
		exampleText: 'Если правила стрижки ещё не заполнены',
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
		whatsapp: 'Кнопка WhatsApp',
		max: 'Кнопка MAX',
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

type Row = StudioText & { updatedAt: string }
const normalize = (s: string) => s.trim().toLowerCase().replaceAll('ё', 'е')

export function TextGroups({ rows, links, roles, canEdit, canReset }: {
	rows: StudioText[]
	links: MessengerSetting[]
	roles: Roles
	canEdit: boolean
	canReset: boolean
}) {
	const [query, search] = useState('')
	const [confirm, setConfirm] = useState<Row>()
	const [error, setError] = useState('')
	const [notice, setNotice] = useState('')
	const [pending, start] = useTransition()
	const router = useRouter()
	function reset(row: Row) {
		if (!canReset || pending || confirm?.updatedAt !== row.updatedAt || confirm.name !== row.name) return
		setError('')
		start(async () => {
			const result = await resetStudioText(row.name, row.updatedAt).catch(() => null)
			if (!result?.ok) {
				setError(result ? failureMessage(result, 'Не удалось сбросить текст.') : 'Проверьте соединение и обновите страницу.')
				return
			}
			setConfirm(undefined)
			setNotice(result.cacheIncomplete ? 'Текст сброшен. Обновление сайта может занять до 30 минут.' : 'Исходный текст восстановлен на обоих языках.')
			router.refresh()
		})
	}
	const term = normalize(query)
	const saved = new Map(rows.map(row => [row.name, row]))
	const groups = Object.entries(sections).map(([title, labels], index) => {
		const items = Object.entries(labels).map(([key, label]) => {
			const name = CONSTANT_NAMES[key as CopyKey]
			const text = saved.get(name)
			if (!text) throw new Error('Missing studio text: ' + name)
			const { value, valueEn, updatedAt } = text
			const row = updatedAt ? { ...text, updatedAt } : undefined
			return { name, label, value, valueEn, row }
		}).filter(item => normalize([title, item.label, item.value, item.valueEn].join(' ')).includes(term))
		return { title, items, index }
	})
	const contacts = links.map(link => ({
		link, label: 'Ссылка на ' + messengerNames[link.name],
	})).filter(({ label, link }) => normalize('Мессенджеры ' + label + ' ' + link.value).includes(term))
	const count = groups.reduce((sum, group) => sum + group.items.length, contacts.length)
	return (
		<section className='panel-card texts'>
			<h2>Тексты сайта</h2>
			<input type='search' aria-label='Поиск текстов' placeholder='Заголовок или фраза на любом языке'
				value={query} onChange={event => search(event.target.value)} />
			<p role='status'>{count ? 'Найдено · ' + count : 'Совпадений нет'}</p>
			{notice && <p role='status'>{notice}</p>}
			{contacts.length > 0 && (
				<details key={'links' + Boolean(term)} open={!!term}>
					<summary>Мессенджеры<small>{contacts.length}</small><PiCaretDownBold aria-hidden /></summary>
					{contacts.map(({ link, label }) => (
						<div key={link.name} className='data-row'>
							<div>
								<strong>{label}</strong>
								<p>{link.value || 'Кнопка скрыта'}</p>
							</div>
							{roles[linkRoles[link.name]] && <Settings type='messenger' title={label} formTitle={label} data={link} />}
						</div>
					))}
				</details>
			)}
			{groups.map(({ title, items, index }) => items.length > 0 && (
				<details key={title + Boolean(term)} open={!!term || index === 0}>
					<summary>{title}<small>{items.length}</small><PiCaretDownBold aria-hidden /></summary>
					{items.map(({ name, label, value, valueEn, row }) => (
						<div key={name} className='data-row'>
							<div>
								<strong>{label}</strong>
								<p>{value}</p>
								<p lang='en' className='translation'>{valueEn}</p>
								{canReset && row && confirm?.name === name && confirm.updatedAt === row.updatedAt && (
									<div className='text-reset' role='group' aria-label='Подтверждение сброса'>
										<strong>Вернуть исходный текст на обоих языках?</strong>
										<p>{row.defaultValue}</p>
										<p lang='en'>{row.defaultValueEn}</p>
										{error && <p role='alert'>{error}</p>}
										<button disabled={pending} onClick={() => setConfirm(undefined)}>Отмена</button>
										<button className='primary' disabled={pending} onClick={() => reset(row)}>Вернуть исходный текст</button>
									</div>
								)}
							</div>
							{canEdit && (
								<Settings type='constant_long' formTitle={label} title={label}
									data={{ create: !row, updatedAt: row?.updatedAt, type: 'studio', name, value, valueEn }} />
							)}
							{row && canReset && (
								<button type='button' data-editor title='Сбросить текст' disabled={pending}
									aria-label={'Сбросить текст · ' + label}
									onClick={() => { setNotice(''); setError(''); setConfirm(row) }}>
									<PiArrowCounterClockwiseBold aria-hidden />
								</button>
							)}
						</div>
					))}
				</details>
			))}
		</section>
	)
}
