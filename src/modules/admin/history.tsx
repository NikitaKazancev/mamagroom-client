'use client'

import { useRef, useState, useTransition } from 'react'
import { PiCaretDownBold, PiClockCounterClockwiseBold, PiTrashBold } from 'react-icons/pi'
import {
	cleanHistory, previewHistory, readHistory, type Cleanup, type HistoryFilter, type HistoryItem,
} from '@/api/history'
import { failureMessage } from '@/api/result'
import { RoleName, type Role } from '@/api/user/user.types'
import { CONSTANT_NAMES } from '@/api/constant/constant.types'
import { messengers, messengerNames } from '@/api/constant/messenger'
import { Select } from '@/ui/select/select'
import { sections } from './texts'
import styles from './history.module.scss'

const retired: Record<string, string> = {
	userGet: 'Просмотр сотрудников', userPost: 'Добавление сотрудников',
	userPut: 'Изменение сотрудников', userDelete: 'Отключение сотрудников',
	breedPut: 'Изменение пород и фото', pricePut: 'Изменение цен',
	procedurePut: 'Изменение процедур', constantPost: 'Первая правка текста', filePostPut: 'Загрузка фона',
}

const entities: Record<string, string> = {
	price: 'Цены', breed: 'Породы и фото', procedure: 'Процедуры', constant: 'Тексты',
	user: 'Пользователи', background: 'Фоны', purge: 'Корзина', retention: 'Журнал',
}
const actions: Record<string, string> = {
	create: 'Создание', update: 'Изменение', mark: 'Пометка на удаление', restore: 'Восстановление',
	delete: 'Сброс текста', purge: 'Очистка корзины', cleanup: 'Очистка истории',
}
const totals: Record<string, string> = { ...entities, breed: 'Породы', sessions: 'Сессии' }
const fields: Record<string, string> = {
	name: 'Название', name_en: 'Название · EN', type: 'Питомец', before_image: 'Фото до',
	after_image: 'Фото после', work_title: 'Заголовок работы', work_title_en: 'Заголовок работы · EN',
	work_text: 'Правила стрижки', work_text_en: 'Правила стрижки · EN', is_deleted: 'Пометка на удаление',
	description: 'Описание', description_en: 'Описание · EN', breed_id: 'Порода', procedure_id: 'Процедура',
	weight: 'Вес, кг', max_weight: 'Вес до, кг', time: 'Длительность, мин', price: 'Цена, ₽',
	price_from: 'Цена «от»', billing_minutes: 'Период оплаты, мин', maxPrice: 'Максимум, ₽',
	booking_url: 'Ссылка на запись', value: 'Текст', value_en: 'Текст · EN', email: 'Почта',
	roles: 'Права', credential: 'Пароль', image: 'Файл фона',
}
const types: Record<string, string> = {
	cat: 'Кошка', small_dog: 'Декоративная собака', medium_dog: 'Средняя собака', big_dog: 'Крупная собака',
}
const texts = new Map<string, string>(Object.entries(sections).flatMap(([group, labels]) =>
	Object.entries(labels).map(([key, title]) =>
		['studio/' + CONSTANT_NAMES[key as keyof typeof CONSTANT_NAMES], group + ' · ' + title] as const)))
for (const name of messengers) texts.set('messenger/' + name, 'Мессенджеры · Ссылка на ' + messengerNames[name])
const date = new Intl.DateTimeFormat('ru-RU', {
	timeZone: 'Europe/Moscow', dateStyle: 'medium', timeStyle: 'medium',
})
const stamp = (value: string) => date.format(new Date(value))
const options = (values: Record<string, string>, title: string) =>
	Object.entries({ '': title, ...values }).map(([value, name]) => ({ value, name }))

function display(key: string, value: unknown) {
	if (value == null || value === '') return '—'
	if (typeof value === 'boolean') return value ? 'Да' : 'Нет'
	if (Array.isArray(value)) return value.map(role => RoleName[role as Role] ?? retired[role] ?? role).join(', ') || 'Без прав'
	if (key === 'type') return types[String(value)] ?? String(value)
	return String(value)
}

function Changes({ item }: { item: HistoryItem }) {
	const changes = Object.entries(item.changes)
	if (item.action === 'purge') return changes.length ? <ul>
		{changes.map(([key, total]) => <li key={key}>{totals[key] ?? key} · {String(total)}</li>)}
	</ul> : <p>Корзина была пуста.</p>
	if (item.action === 'cleanup') return <p>Удалено записей до {stamp(String(item.changes.before))} МСК — {String(item.changes.deleted)}</p>
	if (!changes.length) return <p>{item.action === 'delete' ? 'Текст сброшен.' : 'Значения не изменились.'}</p>
	const edit = item.action !== 'create'
	return <table className={styles.changes}>
		<thead><tr><th>Поле</th>{edit && <th>Было</th>}<th>Стало</th></tr></thead>
		<tbody>{changes.map(([key, entry]) => {
			const { before, after } = entry as { before: unknown; after: unknown }
			return <tr key={key}>
				<th scope="row">{key === 'name' && item.entity === 'user' ? 'Имя' : fields[key] ?? key}</th>
				{edit && <td>{display(key, before)}</td>}
				<td>{display(key, after)}</td>
			</tr>
		})}</tbody>
	</table>
}

type Result = Awaited<ReturnType<typeof readHistory>>
type Position = { filter: HistoryFilter; cursors: string[] }
const first: Position = { filter: {}, cursors: [] }

export function History({ initial, canClean }: { initial: Result | null; canClean: boolean }) {
	const [result, setResult] = useState(initial)
	const [position, setPosition] = useState(first)
	const [draft, setDraft] = useState<HistoryFilter>({})
	const [preview, setPreview] = useState<Cleanup>()
	const [message, notify] = useState('')
	const [pending, start] = useTransition()
	const top = useRef<HTMLHeadingElement>(null)
	const { filter, cursors } = position
	const next = result?.ok && result.data.next

	async function load(target: Position) {
		const response = await readHistory({ ...target.filter, cursor: target.cursors.at(-1) })
		setPosition(target)
		setDraft({ ...target.filter, objectId: undefined, q: target.filter.objectId ?? target.filter.q })
		setResult(response)
		top.current?.focus()
	}
	function navigate(filter: HistoryFilter, cursors: string[] = []) {
		if (!initial || pending) return
		setPreview(undefined)
		notify('')
		start(async () => {
			try { await load({ filter, cursors }) }
			catch { notify('Не удалось загрузить историю. Проверьте соединение и повторите поиск.') }
		})
	}
	function review() {
		notify('')
		start(async () => {
			const response = await previewHistory().catch(() => null)
			if (response?.ok) setPreview(response.data)
			else notify('Не удалось проверить журнал. Проверьте права и подключение.')
		})
	}
	function remove() {
		if (!preview?.count || pending) return
		start(async () => {
			const response = await cleanHistory(preview).catch(() => null)
			setPreview(undefined)
			if (response?.ok) {
				notify('История очищена. Удалено записей — ' + response.data.count)
				if (initial) await load(first).catch(() => notify('История очищена. Обновите страницу для просмотра.'))
			} else notify(response?.status === 409
				? 'Состав журнала изменился. Проверьте количество ещё раз.'
				: 'Очистка не подтверждена. Обновите страницу и проверьте журнал.')
		})
	}
	function field(key: 'q' | 'actor' | 'from' | 'to', label: string, placeholder?: string) {
		return <label>{label}<input type={placeholder ? 'search' : 'date'} maxLength={200}
			placeholder={placeholder} value={draft[key] ?? ''} min={key === 'to' ? draft.from : undefined}
			max={key === 'from' ? draft.to : undefined}
			onChange={e => setDraft({ ...draft, [key]: e.target.value.trimStart() || undefined })} /></label>
	}
	return <section className={styles.history} aria-busy={pending}>
		<div className="panel-card">
			<div className={styles.line}>
				<h2>Журнал изменений</h2>
				{canClean && <button className={styles.subtle} disabled={pending} onClick={() => preview ? setPreview(undefined) : review()}>
					<PiTrashBold aria-hidden />{preview ? 'Отмена' : 'Очистить историю'}
				</button>}
			</div>
			{!initial && <p>Доступна только очистка записей старше года. Перед подтверждением вы увидите их количество.</p>}
			{canClean && preview && <div className={styles.review} role="status">
				{preview.count === 0 ? 'Записей старше года нет.' : <>
					<p>Из всего журнала безвозвратно исчезнут записи до {stamp(preview.before)} МСК, независимо от фильтров. За последний год всё сохранится.</p>
					<button className={styles.danger} disabled={pending} onClick={remove}>Удалить навсегда ({preview.count})</button>
				</>}
			</div>}
			{message && <p role="status">{message}</p>}
			{initial && <form onSubmit={event => { event.preventDefault(); navigate(draft) }}>
				<fieldset disabled={pending} className={styles.grid}>
					{field('q', 'Объект', 'Название или ID')}
					{field('actor', 'Автор', 'Имя или почта')}
					<Select title="Раздел" empty="Все разделы" options={options(entities, 'Все разделы')} value={draft.entity ?? ''}
						onChange={entity => setDraft({ ...draft, entity: entity || undefined })} />
					<Select title="Действие" empty="Все действия" options={options(actions, 'Все действия')} value={draft.action ?? ''}
						onChange={action => setDraft({ ...draft, action: action || undefined })} />
					{field('from', 'С даты · МСК')}
					{field('to', 'По дату · МСК')}
				</fieldset>
				<div className={styles.buttons}>
					<button className="primary" disabled={pending}>Показать</button>
					<button type="button" className={styles.subtle} disabled={pending} onClick={() => navigate({})}>Сбросить</button>
				</div>
			</form>}
		</div>
		{initial && result && <div className="panel-card">
			<div className={styles.line}>
				<h2 ref={top} tabIndex={-1}>События</h2>
				<button className={styles.subtle} disabled={pending} onClick={() => navigate(filter)}>
					<PiClockCounterClockwiseBold aria-hidden />Обновить
				</button>
			</div>
			{filter.objectId && <p>История объекта · {filter.objectId}</p>}
			{!result.ok ? <p role="alert">{failureMessage(result, 'Проверьте фильтры и повторите поиск.')}</p>
				: !result.data.items.length ? <p role="status">{Object.values(filter).some(Boolean)
					? 'Событий по заданным условиям нет.' : 'Здесь появятся новые изменения данных сайта.'}</p>
				: result.data.items.map(item => {
					const title = item.entity === 'constant' ? texts.get(item.label) ?? item.label : item.label
					const operation = item.action === 'purge' || item.action === 'cleanup'
					return <details key={item.id} className={styles.event}>
						<summary>
							<span>
								<span className={styles.badge} data-action={item.action}>{actions[item.action]}</span>
								{!operation && <span>{entities[item.entity]}</span>}
								<strong>{title}</strong>
							</span>
							<span>{item.actor}<time dateTime={item.happenedAt}>{stamp(item.happenedAt)} МСК</time></span>
							<PiCaretDownBold aria-hidden />
						</summary>
						<Changes item={item} />
						<div className={styles.meta}>
							{!operation && <span>ID объекта · {item.objectId}</span>}
							{item.actorId && <span>ID автора · {item.actorId}</span>}
							{!operation && !filter.objectId && <button className={styles.subtle} disabled={pending}
								onClick={() => navigate({ entity: item.entity, objectId: item.objectId })}>История объекта</button>}
						</div>
					</details>
				})}
			{(!!cursors.length || next) && <div className={styles.buttons}>
				{cursors.length > 0 && <button className={styles.subtle} disabled={pending}
					onClick={() => navigate(filter, cursors.slice(0, -1))}>Назад</button>}
				Страница {cursors.length + 1}
				{next && <button className={styles.subtle} disabled={pending}
					onClick={() => navigate(filter, [...cursors, next])}>Далее</button>}
			</div>}
		</div>}
	</section>
}
