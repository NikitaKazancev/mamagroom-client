'use client'

import styles from './full-transparent-block.module.scss'
import useFullTransparentBlockStore from './utils/store'

export const FullTransparentBlock = () => {
	const { activeId, hide } = useFullTransparentBlockStore()

	return (
		<div
			className={styles.main}
			style={{ display: activeId ? 'block' : 'none' }}
			onClick={hide}
		></div>
	)
}
