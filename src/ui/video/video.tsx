'use client'

import type Plyr from 'plyr'
import 'plyr/dist/plyr.css'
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
		void import('plyr').then(({ default: Plyr }) => {
			if (active) player = new Plyr(video)
		})
		return () => {
			active = false
			player?.destroy()
		}
	}, [])

	return (
		<video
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
