import 'server-only'
import { z } from 'zod'
import { apiUrl, readApi } from '../request'
import { send } from '../transport'
import { roleKeys } from '@/utils/auth/auth'

export type AuthDto = { email: string; password: string; recaptchaToken?: string }
export const rolesSchema = z.array(z.enum(roleKeys))
const session = z.object({ id: z.string().min(1), roles: rolesSchema })
const credentials = z.object({ token: z.string().min(1) })

export const authApi = {
	me: () => readApi('auth/me', session, 'private'),
	login: ({ email, password, recaptchaToken }: AuthDto) =>
		send(apiUrl('auth/login'), {
			method: 'POST',
			body: { email, password },
			captcha: recaptchaToken,
		}, credentials),
	logout: (token: string) => send(apiUrl('auth/logout'), { method: 'POST', token }),
}
