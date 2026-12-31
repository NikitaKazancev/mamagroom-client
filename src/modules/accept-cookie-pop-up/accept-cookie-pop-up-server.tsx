import { getCookie } from '@/utils/cookies/cookies-server.api'
import { COOKIES } from '@/utils/cookies/cookies.general'
import { getTranslations } from 'next-intl/server'
import { AcceptCookiePopUp } from './accept-cookie-pop-up'

export const AcceptCookiePopUpServer = async () => {
	const choice = await getCookie(COOKIES.analyticsChoice)
	const t = await getTranslations('Cookies')

	return (
		<AcceptCookiePopUp
			initial={choice === 'yes' || choice === 'no' ? choice : undefined}
			decline={t('decline')} settings={t('settings')}
			message={t('message')}
			accept={t('accept')}
		/>
	)
}
