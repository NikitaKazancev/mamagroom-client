import 'server-only'
import { z } from 'zod'
import { apiUrl, sessionRead } from '../request'
import { send } from '../transport'
export { rolesSchema } from './session-schema'

export type AuthDto = { email: string; password: string; recaptchaToken?: string }
const credentials = z.object({ token: z.string().min(1) })

export const authApi = {
	me: sessionRead,
	login: ({ email, password, recaptchaToken }: AuthDto) =>
		send(apiUrl('auth/login'), {
			method: 'POST',
			body: { email, password },
			captcha: recaptchaToken,
		}, credentials),
	logout: (token: string) => send(apiUrl('auth/logout'), { method: 'POST', token }),
}
