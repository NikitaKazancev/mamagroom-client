import { getTranslations } from 'next-intl/server'
import { AcceptCookiePopUp } from './accept-cookie-pop-up'

export const AcceptCookiePopUpServer = async () => {
	const t = await getTranslations('Cookies')

	return (
		<AcceptCookiePopUp
			decline={t('decline')} settings={t('settings')}
			message={t('message')}
			accept={t('accept')}
		/>
	)
}
