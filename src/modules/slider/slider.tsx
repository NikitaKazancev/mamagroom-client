'use client'

import { useViewer } from '@/context/viewer'
import classNames from 'classnames'
import styles from './slider.module.scss'

import { MainSlider } from '@/api/main-slider/main-slider.api'
import { SettingsMainSlider } from '@/components/settings/main-slider/main-slider-link'
import Image from 'next/image'
import { useState } from 'react'
import { AddItem } from '../settings/add/add-item'

type Props = {
	data: MainSlider[]
}

export const Slider = ({ data }: Props) => {
	const { roles, language } = useViewer()
	const [selected, select] = useState<string>()
	const activeSlideIndex = Math.max(0, data.findIndex(row => row.id === selected))
	const move = (step: number) => select(data[(activeSlideIndex + data.length + step) % data.length].id)
	if (!data.length && !roles.mainSliderPost) return null
	const ru = language === 'ru'
	return (
		<div className={styles.slider}>
			{data.length > 1 && <button type='button' aria-label={ru ? 'Предыдущее фото' : 'Previous photo'} className={styles.leftToggle} onClick={() => move(-1)}>❮</button>}
			<ul className={styles.content}>
				{data.map((slider, index) => {
					return (
						<li
							key={slider.id} hidden={index !== activeSlideIndex}
							className={classNames(
								styles.slide,
								index === activeSlideIndex ? styles.active : ''
							)}
						>
							{slider.imageName && (
								<Image
									fill
									src={slider.imageName}
									alt={(ru ? 'Фото салона ' : 'Salon photo ') + (index + 1)}
									sizes='550px'
								/>
							)}
							<SettingsMainSlider
								data={slider}
								iconClassname={styles.settings}
								theme='dark'
								formTitle='Изменение слайда'
							/>
						</li>
					)
				})}
			</ul>
			{data.length > 1 && <button type='button' aria-label={ru ? 'Следующее фото' : 'Next photo'} className={styles.rightToggle} onClick={() => move(1)}>❯</button>}
			<AddItem
				data={{
					id: '',
				}}
				type='main-slider'
				className={styles.addItem}
				formTitle='Добавление слайда'
			/>
		</div>
	)
}
