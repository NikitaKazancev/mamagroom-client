import type { ZodType } from 'zod'
import type { ApiResult } from './result'

type Options = {
	method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
	body?: object
	token?: string
	captcha?: string
	purgeRevision?: string
	tag?: string
	timeout?: number
}

// The caller provides the trusted API base URL. Credentials never follow redirects.
export function send<T>(url: string, options: Options, schema: ZodType<T>): Promise<ApiResult<T>>
export function send(url: string, options: Options): Promise<ApiResult<null>>
export async function send<T>(
	url: string,
	{ method = 'GET', body, token, captcha, purgeRevision, tag, timeout = 15000 }: Options,
	schema?: ZodType<T>
): Promise<ApiResult<T | null>> {
	const caching: RequestInit = method === 'GET' && tag && !token
		? { next: { revalidate: 1800, tags: [tag] } }
		: { cache: 'no-store' }
	const signal = AbortSignal.timeout(timeout)
	let status = 0
	try {
		const headers = new Headers({ Accept: 'application/json' })
		if (token) headers.set('Authorization', 'Bearer ' + token)
		if (captcha) headers.set('recaptcha', captcha)
		if (purgeRevision && method === 'DELETE') headers.set('x-purge-revision', purgeRevision)
		const form = body instanceof FormData
		if (body && !form) headers.set('Content-Type', 'application/json')
		const response = await fetch(url, {
			...caching,
			method,
			headers,
			body: form ? body : JSON.stringify(body),
			signal,
			redirect: 'error',
		})
		status = response.status
		if (!response.ok) {
			const requestId = response.headers.get('x-request-id')
			const error = response.headers.get('content-type')?.includes('application/json')
				? await response.json().catch(() => null) : null
			const code = typeof error?.code === 'string' && ['STALE_RECORD','HIDDEN_DUPLICATE','DUPLICATE'].includes(error.code)
				? error.code : undefined
			return { ok: false, kind: 'http', status, ...(code && { code }),
				...(requestId && /^[a-f0-9-]{36}$/.test(requestId) && { requestId }) }
		}
		if (!schema) {
			// A write can succeed with 204. Do not send the returned database row to the browser.
			await response.body?.cancel().catch(() => undefined)
			return { ok: true, status, data: null }
		}
		const text = await response.text()
		let json: unknown
		try {
			json = JSON.parse(text)
		} catch {
			return { ok: false, kind: 'invalid-response', status }
		}
		const parsed = schema.safeParse(json)
		return parsed.success
			? { ok: true, status, data: parsed.data }
			: { ok: false, kind: 'invalid-response', status }
	} catch {
		return { ok: false, kind: signal.aborted ? 'timeout' : 'network', status }
	}
}
