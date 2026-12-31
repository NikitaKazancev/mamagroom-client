import { useViewer } from '@/context/viewer'
import { useRef } from 'react'
import ReCAPTCHA from 'react-google-recaptcha'
import { login } from '@/api/auth/auth.server'
import { Input } from '@/ui/input/input'
import { SettingsForm } from '../settings/form/settings-form'
import { AuthFormBtns } from './auth-form-btns'
import styles from './auth-form.module.scss'

export function AuthForm() {
	const { captchaKey } = useViewer()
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
			onFailure={error => [400, 401, 403].includes(error.status) ? 'Проверьте данные для входа и капчу.' : undefined}
			actions={<AuthFormBtns />}
			submitLabel='Войти'
			success='Авторизация прошла успешно'
		>
			<Input name='email' title='Email' required type='email' autoComplete='username' />
			<Input name='password' title='Пароль' required type='password' autoComplete='current-password' />
			{captchaKey && <ReCAPTCHA
				ref={captcha}
				sitekey={captchaKey}
				theme='light'
				className={styles.recaptcha}
			/>}
		</SettingsForm>
	)
}
