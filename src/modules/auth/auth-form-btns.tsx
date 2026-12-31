import { SERVER_URL } from '@/api/url'
import { GithubIcon } from '@/ui/icons/github/github'
import { GoogleIcon } from '@/ui/icons/google/google'
import { YandexIcon } from '@/ui/icons/yandex/yandex'

export function AuthFormBtns() {
	return (
		<>
			<a href={SERVER_URL + '/auth/yandex'} aria-label='Войти через Яндекс'><YandexIcon /></a>
			<a href={SERVER_URL + '/auth/google'} aria-label='Войти через Google'><GoogleIcon /></a>
			<a href={SERVER_URL + '/auth/github'} aria-label='Войти через GitHub'><GithubIcon /></a>
		</>
	)
}
