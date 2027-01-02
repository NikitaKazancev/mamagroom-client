'use client'

import { useState, useTransition } from 'react'
import { previewTrash, emptyTrash } from '@/api/trash'

type Preview = Extract<Awaited<ReturnType<typeof previewTrash>>, { ok: true }>['data']

export function Trash({ ru, includeUsers }: { ru: boolean; includeUsers: boolean }) {
	const [snapshot, show] = useState<Preview>()
	const [message, notify] = useState('')
	const [confirmed, confirm] = useState(false)
	const [pending, start] = useTransition()
	const labels = {
		breed: ru ? 'Породы' : 'Breeds',
		procedure: ru ? 'Процедуры' : 'Services',
		price: ru ? 'Помеченные цены' : 'Marked prices',
		user: ru ? 'Пользователи' : 'Users',
		dependentPrices: ru ? 'Связанные активные цены' : 'Dependent active prices',
		sessions: ru ? 'Сессии пользователей' : 'User sessions',
	}
	const total = snapshot && Object.values(snapshot.counts).reduce((a, b) => a + b, 0)
	function review() {
		show(undefined)
		confirm(false)
		notify('')
		start(async () => {
			const result = await previewTrash().catch(() => null)
			if (result?.ok) show(result.data)
			else notify(ru ? 'Не удалось проверить корзину. Проверьте права и подключение.' : 'Cannot load trash. Check access and connection.')
		})
	}
	function remove() {
		if (!snapshot || !confirmed || !total || pending) return
		start(async () => {
			const result = await emptyTrash(snapshot.revision).catch(() => null)
			show(undefined)
			confirm(false)
			if (result?.ok) {
				notify(result.cacheIncomplete
					? ru ? 'Корзина очищена. Обновление сайта может занять до 30 минут.' : 'Trash cleared. The site may take 30 minutes to refresh.'
					: ru ? 'Корзина очищена.' : 'Trash emptied.')
			} else if (result?.status === 409) {
				notify(ru ? 'Состав изменился. Проверьте корзину заново.' : 'Contents changed. Review again.')
			} else {
				notify(ru ? 'Удаление не подтверждено. Проверьте корзину заново.' : 'Deletion unconfirmed. Review again.')
			}
		})
	}
	return (
		<section className='panel-card trash' aria-busy={pending}>
			<h2>{ru ? 'Окончательное удаление' : 'Permanent deletion'}</h2>
			<p>{!includeUsers ? 'Очистка затронет только каталог и связанные цены. Отключённые сотрудники и история сохранятся.' : ru
				? 'Вместе с породами и процедурами удалятся связанные цены, вместе с пользователями — их сессии. История удалённых записей сохранится. В журнале появится итог очистки по типам данных.'
				: 'Removing breeds and services also removes their prices. Deleted users lose their sessions. The log keeps the history of removed records and adds a summary of the totals by type.'}</p>
			<button className='primary' disabled={pending} onClick={review}>
				{ru ? 'Проверить корзину' : 'Review trash'}
			</button>
			{snapshot && (
				<dl>
					{(Object.keys(labels) as Array<keyof typeof labels>).filter(key => includeUsers || (key !== 'user' && key !== 'sessions')).map(key => (
						<div key={key}><dt>{labels[key]}</dt><dd>{snapshot.counts[key]}</dd></div>
					))}
				</dl>
			)}
			{snapshot && (
				<p data-price-impact>
					{ru
						? `Активных цен будет удалено: ${snapshot.counts.dependentPrices}. Остальные активные цены сохранятся.`
						: `Active prices to be removed: ${snapshot.counts.dependentPrices}. All other active prices will be kept.`}
				</p>
			)}
			{total === 0 && <p>{ru ? 'Корзина пуста.' : 'Trash is empty.'}</p>}
			{!!total && (
				<>
					<label>
						<input type='checkbox' checked={confirmed} disabled={pending}
							onChange={event => confirm(event.target.checked)} />
						{ru ? 'Подтверждаю удаление без возможности восстановления' : 'I understand this cannot be undone'}
					</label>
					<button className='primary danger' disabled={!confirmed || pending} onClick={remove}>
						{ru ? 'Удалить навсегда' : 'Delete permanently'} ({total})
					</button>
				</>
			)}
			<p role='status'>{pending ? (ru ? 'Подождите…' : 'Please wait…') : message}</p>
		</section>
	)
}
