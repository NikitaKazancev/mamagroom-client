'use client'

import { Price } from '@/api/price/price.api'
import { Procedure } from '@/api/procedure/procedure.api'
import { roleName, User } from '@/api/user/user.types'
import { SettingsPrice } from '@/components/settings/prices/prices-link'
import { minutesToHours } from '@/utils/duration'
import { useLocale } from 'next-intl'
import { formatDate } from '@/utils/functions'
import classNames from 'classnames'
import { useState } from 'react'
import styles from './table.module.scss'

type Props =
	| {
			data: User[]
			columns: (keyof typeof userColumnsNames)[]
			className?: string
			translations: undefined
	  }
	| {
			data: Price[]
			columns: ('price' | 'weight' | 'time' | 'procedure')[]
			className?: string
			procedures: Procedure[]
			translations: {
				procedureCol: string
				timeCol: string
				priceCol: string
				weightCol: string
			}
	  }

const userColumnsNames = {
	name: 'Имя',
	email: 'Email',
	createdAt: 'Создан',
	updatedAt: 'Обновлен',
	roles: 'Права',
	id: 'ID',
	isDeleted: 'Удален',
} as const

const itIsUser = (item: User | Price): item is User => {
	return 'roles' in item
}

const itIsPrice = (item: User | Price): item is Price => {
	return 'price' in item
}

export const Table = ({
	data,
	columns,
	className,
	translations,
	...props
}: Props) => {
	const locale = useLocale()
	const [expandedId, setExpandedId] = useState<string | null>(null)
	const expandedItem = data.find((row): row is User => itIsUser(row) && row.id === expandedId)

	const isUser = !('procedures' in props)
	const isPrice = !isUser

	const priceColumnsNames = {
		procedure: translations?.procedureCol,
		time: translations?.timeCol,
		price: translations?.priceCol,
		weight: translations?.weightCol,
	} as const

	const columnsNames = { ...priceColumnsNames, ...userColumnsNames }

	const header = (
		<thead className={styles.thead}>
			<tr>
				{columns.map(column => (
					<th key={column} scope='col'>
						<span>
							{columnsNames[column]}
						</span>
					</th>
				))}
			</tr>
		</thead>
	)

	const handleClickOnTr = (item: User | Price) => {
		if (itIsUser(item)) setExpandedId(current => current === item.id ? null : item.id)
	}

	const dataByColumn = (
		item: User | Price,
		column: Props['columns'][number],
		index: number
	) => {
		let value
		const itemData = itIsUser(item) && (column === 'email' || column === 'name') ? item[column] : column === 'id' || column === 'isDeleted' ? item[column] : undefined
		if (column === 'createdAt' || column === 'updatedAt') {
			value = formatDate(item[column], locale)
		} else if (column === 'procedure' && itIsPrice(item)) {
			value = item.procedure.name
			const description = item.description?.trim() || item.procedure.description
			if (description) {
				value = (
					<details className={styles.description}>
						<summary>{value}</summary>
						<p>{description}</p>
					</details>
				)
			}
		} else if (column === 'weight' && itIsPrice(item)) {
			value = item.weight ?? '—'
		} else if (column === 'time' && itIsPrice(item)) {
			value = minutesToHours(item.time, locale)
		} else if (column === 'price' && itIsPrice(item)) {
			value =
				item.maxPrice == null
					? item.price
					: item.price + ' — ' + item.maxPrice
		} else if (typeof itemData === 'boolean') {
			value = itemData ? 'Да' : 'Нет'
		} else if (column === 'roles' && itIsUser(item)) {
			const roles = item.roles
			value = (
				<button type='button' className={styles.itemsList} aria-label={'Права • ' + item.email} aria-expanded={expandedItem?.id === item.id}>
					{!roles.length && '—'}
					{roles.length > 3 ? (
						<>
							{roles.slice(0, 2).map(role => (
								<span key={role} className={styles.itemsTag}>
									{roleName(role)}
								</span>
							))}
							<span className={styles.moreItemsTag}>
								еще +{roles.length - 2}
							</span>
						</>
					) : (
						roles.map(role => (
							<span key={role} className={styles.itemsTag}>
								{roleName(role)}
							</span>
						))
					)}
				</button>
			)
		} else if (
			typeof itemData === 'number' ||
			typeof itemData === 'string'
		) {
			value = itemData
		}

		return (
			<td
				key={column}
				className={classNames(
					index === 0 && styles.firstColumn,
					'relative'
				)}
			>
				{value}
				{index === columns.length - 1 &&
					itIsPrice(item) &&
					'procedures' in props && (item.procedure.isDeleted ? (
						<span>Сначала восстановите процедуру</span>
					) : (
						<SettingsPrice
							data={item}
							key={item.id}
							iconClassname={styles.settings}
							procedures={props.procedures}
							theme='dark'
							formTitle={
								'Изменение цены • ' + item.procedure.name
							}
						/>
					))}
			</td>
		)
	}

	const body = (
		<tbody
			className={classNames(styles.tbody, {
				[styles.isUser]: isUser,
				[styles.isPrice]: isPrice,
			})}
		>
			{data.map(item => (
				<tr key={item.id} onClick={() => handleClickOnTr(item)}>
					{columns.map((column, colIndex) =>
						dataByColumn(item, column, colIndex)
					)}
				</tr>
			))}
		</tbody>
	)

	let expandedItemBody = null
	if (expandedItem) {
		expandedItemBody = <aside>
			<h4>{columnsNames.roles} • {expandedItem.email}</h4>
			<div className={styles.expandedItemGrid}>
				{expandedItem.roles.map(role => (
					<div key={role} className={styles.expandedItemGridValue}>{roleName(role)}</div>
				))}
				{!expandedItem.roles.length && 'Нет прав'}
			</div>
		</aside>
	}

	return (
		<div className={classNames('relative', isPrice && styles.priceScroll)}>
			<table
				className={classNames(styles.table, className, {
					[styles.expandedItemIsOpen]: expandedItem,
				})}
			>
				{header}
				{body}
			</table>

			{expandedItem && (
				<div className={styles.expandedItem}>{expandedItemBody}</div>
			)}
		</div>
	)
}
