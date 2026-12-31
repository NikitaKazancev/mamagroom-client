'use client'

import { Link } from '@/i18n/routing'
import useFullTransparentBlockStore from '@/modules/full-transparent-block/utils/store'
import classNames from 'classnames'
import { useId, useRef } from 'react'
import styles from './drop-down.module.scss'

type Props = {
	label?: string
	items: string[] | { title: string; href: string; locale?: string }[]
	onClick?: (
		event:
			| React.MouseEvent<HTMLLIElement, MouseEvent>
			| React.MouseEvent<HTMLAnchorElement, MouseEvent>
	) => void
	className?: string
	transparentValue?: boolean
	theme?: 'light' | 'dark'
	titleElement: React.JSX.Element | string
	direction?:
		| 'leftTop'
		| 'rightTop'
		| 'leftBottom'
		| 'rightBottom'
		| 'top'
		| 'bottom'
}

export const DropDown = ({
	items, label,
	onClick,
	className,
	transparentValue,
	theme,
	titleElement,
	direction,
}: Props) => {
	const id = useId()
	const trigger = useRef<HTMLButtonElement>(null)
	const { activeId, hide, show } = useFullTransparentBlockStore()
	const isShown = activeId === id
	const onToggle = () => (isShown ? hide() : show(id))

	const onChoose = (
		event:
			| React.MouseEvent<HTMLLIElement, MouseEvent>
			| React.MouseEvent<HTMLAnchorElement, MouseEvent>
	) => {
		hide()

		if (onClick) {
			onClick(event)
		}
	}

	const itemsAreString = items.length && typeof items[0] === 'string'

	return (
		<div
			onKeyDown={event => {
				if (event.key === 'Escape' && isShown) {
					event.stopPropagation()
					hide()
					trigger.current?.focus()
				}
			}}
			onBlur={event => {
				if (isShown && !event.currentTarget.contains(event.relatedTarget)) hide()
			}}
			className={classNames(
				styles.main,
				className,
				transparentValue && styles.transparent,
				isShown && styles.isShown,
				styles[theme || 'light'],
				styles[direction || 'leftBottom']
			)}
		>
			<button
				ref={trigger} type='button' aria-label={label} onClick={onToggle}
				aria-haspopup='true'
				aria-expanded={isShown}
				aria-controls={id}
			>
				{titleElement}
			</button>
			{itemsAreString ? (
				<ul inert={!isShown} className={styles.list} id={id}>
					{items.map((item, i) => {
						const title = item as string

						return (
							<li
								key={title}
								onClick={onChoose}
								className={classNames(
									styles.item,
									i < items.length - 1 && styles.separator
								)}
							>
								{title}
							</li>
						)
					})}
				</ul>
			) : (
				<div id={id} inert={!isShown} className={styles.list}>
					{items.map((item, i) => {
						const itemData = item as {
							title: string
							href: string
							locale?: string
						}

						return (
							<Link
								key={itemData.title}
								href={itemData.href}
								locale={itemData.locale}
								onClick={onChoose}
								className={classNames(
									styles.item,
									i < items.length - 1 && styles.separator
								)}
							>
								{itemData.title}
							</Link>
						)
					})}
				</div>
			)}
		</div>
	)
}
