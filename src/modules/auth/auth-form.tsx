import { useViewer } from '@/context/viewer'
import { useRef } from 'react'
import ReCAPTCHA from 'react-google-recaptcha'
import { login } from '@/api/auth/auth.server'
import { Input } from '@/ui/input/input'
import { SettingsForm } from '../settings/form/settings-form'
import { AuthFormBtns } from './auth-form-btns'
import styles from './auth-form.module.scss'

export function AuthForm() {
	const { captchaKey, language } = useViewer()
	const ru = language === 'ru'
	const captcha = useRef<ReCAPTCHA>(null)
	return (
		<SettingsForm
			save={async form => {
				try {
					return await login(form)
				} finally {
					captcha.current?.reset()
				}
			}}
			onFailure={error => [400, 401, 403].includes(error.status) ? (ru ? 'Проверьте данные для входа и капчу.' : 'Check your email, password and captcha.') : ru ? undefined : 'Sign-in failed. Try again later.'}
			actions={<AuthFormBtns />}
			submitLabel={ru ? 'Войти' : 'Sign in'}
			success={ru ? 'Авторизация прошла успешно' : 'Signed in'}
		>
			<Input name='email' title='Email' required type='email' autoComplete='username' />
			<Input name='password' title={ru ? 'Пароль' : 'Password'} required type='password' autoComplete='current-password' />
			{captchaKey && <ReCAPTCHA
				ref={captcha}
				sitekey={captchaKey}
				theme='light'
				className={styles.recaptcha}
			/>}
		</SettingsForm>
	)
}
