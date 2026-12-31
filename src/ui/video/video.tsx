'use client'

import type Plyr from 'plyr'
import classNames from 'classnames'
import { useEffect, useRef } from 'react'
import styles from './video.module.scss'

type Props = {
	src: string
	className?: string
	label?: string
	thumbnail?: string
}

export const Video = ({ className, src, label, thumbnail }: Props) => {
	const videoRef = useRef<HTMLVideoElement>(null)

	useEffect(() => {
		const video = videoRef.current
		if (!video) return
		let active = true
		let player: Plyr | undefined
		const observer = new IntersectionObserver(entries => {
			if (!entries.some(entry => entry.isIntersecting)) return
			observer.disconnect()
			void import('./player').then(({ default: Player }) => {
				if (active && video.paused) player = new Player(video)
			}).catch(() => { /* Native controls remain usable if this chunk is offline. */ })
		}, { rootMargin: '150px' })
		observer.observe(video)
		return () => {
			observer.disconnect()
			active = false
			player?.destroy()
		}
	}, [])

	return (
		<video
			preload='none'
			ref={videoRef}
			className={classNames(styles.video, className)}
			controls
			playsInline
			aria-label={label}
			poster={thumbnail}
		>
			<source src={src} type='video/mp4' />
		</video>
	)
}
