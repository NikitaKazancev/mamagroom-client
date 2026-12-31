import { getRoles } from '@/context/viewer.server'
import { Value } from '@/api/values/values.api'
import classNames from 'classnames'
import Image from 'next/image'
import { SettingsValue } from '../settings/values/values-link'
import styles from './inside-cards.module.scss'

type Props = {
	data: Value[]
	className?: string
}

export const InsideCards = async ({ data, className }: Props) => {
	const roles = await getRoles()
	return (
		<div className={styles.listWrapper}>
			<ul className={classNames(styles.main, className)}>
				{data.map(item => (
					<li
						className={classNames(styles.item, styles.transition)}
						key={item.title}
					>
						<h4 className={styles.title}>{item.title}</h4>
						<p className={styles.description}>{item.description}</p>
						{item.imageName && (
							<Image
								src={item.imageName}
								alt={item.title}
								fill
								className={styles.img}
								sizes='400px'
							/>
						)}
						{(roles.valuePut || roles.valueDelete) && (
							<SettingsValue
								data={{ ...item }}
								iconClassname={styles.settings}
								theme='light'
								formTitle='Изменение ценности'
							/>
						)}
					</li>
				))}
			</ul>
		</div>
	)
}
