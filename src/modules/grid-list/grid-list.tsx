'use client'

import type { Value } from '@/api/values/values.api'
import { SettingsValue } from '@/components/settings/values/values-link'
import { useState } from 'react'
import Image from 'next/image'
import styles from './grid-list.module.scss'

export function GridList({ content }: { content: Value[] }) {
	const [selected, select] = useState<string | null>(null)
	const active = content.some(row => row.id === selected) ? selected : content[0]?.id
	return (
		<ul className={styles.main}>
			{content.map(item => (
				<li key={item.id}>
					{item.imageName && <Image src={item.imageName} alt='' fill sizes='(max-width: 700px) 90vw, 33vw' />}
					<h4>
						<button type='button' aria-expanded={item.id === active}
							aria-controls={'value-' + item.id}
							onPointerEnter={event => { if (event.pointerType === 'mouse') select(item.id) }}
							onClick={() => select(item.id)}>
							{item.title}
						</button>
					</h4>
					<p id={'value-' + item.id} hidden={item.id !== active}>{item.description}</p>
					<SettingsValue data={item} iconClassname={styles.settings} theme='light' formTitle={'Изменение ценности • ' + item.title} />
				</li>
			))}
		</ul>
	)
}
