/* eslint-disable no-console */
import { Language } from '@/i18n/types'
import { getToken } from '@/utils/cookies/cookies-server.api'
import axios, { AxiosRequestConfig } from 'axios'

import { SERVER_URL } from './url'

const PUBLIC_TTL_SECONDS = 30 * 60

export const request = async ({
	url,
	revalidateTag,
	method,
	auth,
	body,
	recaptchaToken,
}: {
	url: string
	revalidateTag?: RevalidateTag
	method?: 'get' | 'post' | 'put' | 'delete'
	auth?: boolean
	body?: any
	recaptchaToken?: string
}) => {
	if (!method) method = 'get'

	if (method === 'get') {
		return await fetchData({ url, auth, revalidateTag })
	}

	return await mutation({ url, method, body, recaptchaToken })
}

type ReadOptions = {
	url: string
	revalidateTag?: RevalidateTag
	auth?: boolean
}

// Route handlers need the HTTP status to distinguish missing content from an API failure.
export async function fetchResponse({
	url,
	revalidateTag,
	auth,
	token,
	signal,
}: ReadOptions & { token?: string; signal?: AbortSignal }) {
	const catalog =
		revalidateTag &&
		!['constants', 'files', 'reviews'].includes(revalidateTag)
	const config: RequestInit =
		auth || token || !revalidateTag
			? { cache: 'no-store' }
			: {
					next: {
						revalidate: PUBLIC_TTL_SECONDS,
						tags: [revalidateTag],
					},
				}
	if (token && (auth || catalog))
		config.headers = { Authorization: 'Bearer ' + token }
	const target = SERVER_URL + url
	const result = await fetch(target, { ...config, signal })
	if (result.status === 401 && !auth && token && catalog) {
		return fetch(target, { cache: 'no-store', signal })
	}
	return result
}

const fetchData = async (options: ReadOptions): Promise<unknown> => {
	const token = await getToken()
	if (options.auth && !token) return undefined
	try {
		const result = await fetchResponse({ ...options, token })
		return result.ok ? await result.json() : undefined
	} catch {
		console.error('Failed to load ' + options.url)
		return undefined
	}
}

const mutation = async ({
	url,
	method,
	body,
	recaptchaToken,
}: {
	url: string
	method: 'post' | 'put' | 'delete'
	body?: any
	recaptchaToken?: string
}): Promise<unknown> => {
	const token = await getToken()
	const config: AxiosRequestConfig = {
		method,
		timeout: 15000,
		url: `${SERVER_URL}${url}`,
		headers: {
			Accept: 'application/json',
			...(token && { Authorization: `Bearer ${token}` }),
		},
	}

	if (body) {
		processRequestByBody(body, config)
		config.data = body
	}

	if (recaptchaToken && config.headers) {
		config.headers['recaptcha'] = recaptchaToken
	}

	return await axios(config)
		.then(res => res.data)
		.catch(error =>
			console.error(`Error fetching url "${url}": `, error.message)
		)
}

const processRequestByBody = (body: any, config: AxiosRequestConfig) => {
	if (!config.headers) {
		config.headers = {}
	}

	if (body.constructor === FormData) {
		config.headers['Content-Type'] = 'multipart/form-data'
	} else {
		config.headers['Content-Type'] = 'application/json'
	}
}

export const basicQueryParams = ({
	language,
	isDeleted,
}: {
	language?: Language
	isDeleted?: boolean
}) => {
	const queryParams = new URLSearchParams()
	if (language !== undefined) queryParams.append('language', language)
	if (isDeleted !== undefined)
		queryParams.append('isDeleted', String(isDeleted))

	return queryParams.toString()
}

export const fullImageName = (imageName?: string) => {
	return imageName ? `${SERVER_URL}${imageName}` : ''
}

export const REVALIDATE_TAGS = {
	breeds: 'breeds',
	constants: 'constants',
	files: 'files',
	headerNavbarLink: 'header-navbar-links',
	mainSlider: 'main-slider',
	masters: 'masters',
	prices: 'prices',
	procedures: 'procedures',
	vacancies: 'vacancies',
	values: 'values',
	reviews: 'reviews',
} as const
export type RevalidateTag =
	(typeof REVALIDATE_TAGS)[keyof typeof REVALIDATE_TAGS]
