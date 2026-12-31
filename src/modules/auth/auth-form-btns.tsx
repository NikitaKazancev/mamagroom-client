import { useViewer } from '@/context/viewer'
import { SERVER_URL } from '@/api/url'
import { GithubIcon } from '@/ui/icons/github/github'
import { GoogleIcon } from '@/ui/icons/google/google'
import { YandexIcon } from '@/ui/icons/yandex/yandex'

export function AuthFormBtns() {
	const ru = useViewer().language === 'ru'
	return (
		<>
			<a href={SERVER_URL + '/auth/yandex'} aria-label={ru ? 'Войти через Яндекс' : 'Sign in with Yandex'}><YandexIcon /></a>
			<a href={SERVER_URL + '/auth/google'} aria-label={ru ? 'Войти через Google' : 'Sign in with Google'}><GoogleIcon /></a>
			<a href={SERVER_URL + '/auth/github'} aria-label={ru ? 'Войти через GitHub' : 'Sign in with GitHub'}><GithubIcon /></a>
		</>
	)
}
