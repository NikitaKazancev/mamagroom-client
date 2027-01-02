import classNames from 'classnames'
import { FaWhatsapp } from 'react-icons/fa'
import styles from './whatsapp.module.scss'

type Props = {
	href: string
	theme: 'light' | 'dark'
}

export const WhatsAppIcon = ({ theme, href }: Props) => {
	return (
		<a aria-label='WhatsApp' data-messenger='whatsapp' href={href} target='_blank' rel='noopener noreferrer'>
			<FaWhatsapp className={classNames(styles.icon, styles[theme])} />
		</a>
	)
}
