'use client'

import { useId, useRef, useSyncExternalStore } from 'react'
import { Select as Base } from '@base-ui/react/select'
import { PiCaretDownBold, PiCheckBold } from 'react-icons/pi'
import styles from './select.module.scss'

type Option = { name: string; value: string; group?: string }
type Props = {
	id?: string
	name?: string
	title: string
	options: Option[]
	empty?: string
	required?: boolean
	defaultValue?: string
	value?: string | null
	hint?: string
	onChange?: (value: string, trigger: HTMLButtonElement) => void
}

function item({ name, value }: Option) {
	return (
		<Base.Item key={value} value={value} data-option={value} className={styles.item}>
			<Base.ItemText>{name}</Base.ItemText>
			<Base.ItemIndicator><PiCheckBold aria-hidden /></Base.ItemIndicator>
		</Base.Item>
	)
}

const subscribe = () => () => {}

export function Select({ title, options, empty = 'Выберите…', hint, onChange, ...props }: Props) {
	// Before hydration the server-rendered trigger cannot open its portal.
	const ready = useSyncExternalStore(subscribe, () => true, () => false)
	const uniqueId = useId()
	const id = props.id ?? uniqueId
	const trigger = useRef<HTMLButtonElement>(null)
	const groups = new Map<string | undefined, Option[]>()
	for (const option of options) {
		const group = groups.get(option.group)
		if (group) group.push(option)
		else groups.set(option.group, [option])
	}

	return (
		<div className={styles.wrapper}>
			<label htmlFor={id}>{title}</label>
			<Base.Root<string> {...props} id={id} modal={false} disabled={!ready}
				items={options.map(({ name, value }) => ({ label: name, value }))}
				onValueChange={value => {
					if (value !== null && trigger.current) onChange?.(value, trigger.current)
				}}>
				<Base.Trigger ref={trigger} className={styles.trigger} data-value={props.value ?? ''} aria-describedby={hint}>
					<Base.Value placeholder={empty} />
					<Base.Icon className={styles.arrow}><PiCaretDownBold aria-hidden /></Base.Icon>
				</Base.Trigger>
				<Base.Portal>
					<Base.Positioner className={styles.positioner} sideOffset={6} alignItemWithTrigger={false}>
						<Base.Popup className={styles.popup}>
							<Base.List className={styles.list}>
								{Array.from(groups, ([group, rows]) => group === undefined ? rows.map(item) : (
									<Base.Group key={group}>
										<Base.GroupLabel className={styles.heading}>{group}</Base.GroupLabel>
										{rows.map(item)}
									</Base.Group>
								))}
							</Base.List>
						</Base.Popup>
					</Base.Positioner>
				</Base.Portal>
			</Base.Root>
		</div>
	)
}
