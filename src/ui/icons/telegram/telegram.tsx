import classNames from 'classnames'
import { FaTelegramPlane } from 'react-icons/fa'
import styles from './telegram.module.scss'

type Props = {
	href: string
	theme: 'light' | 'dark'
}

export const TelegramIcon = ({ theme, href }: Props) => {
	return (
		<a aria-label='Telegram' data-messenger='telegram' href={href} target='_blank' rel='noopener noreferrer'>
			<FaTelegramPlane className={classNames(styles.icon, styles[theme])} />
		</a>
	)
}
