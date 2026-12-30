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

const fetchData = async ({
	url,
	revalidateTag,
	auth,
}: {
	url: string
	revalidateTag?: RevalidateTag
	auth?: boolean
}): Promise<unknown> => {
	const freshImages =
		revalidateTag &&
		['files', 'values', 'masters', 'main-slider'].includes(revalidateTag) &&
		getToken()
	const config: RequestInit =
		auth || freshImages || !revalidateTag
			? { cache: 'no-store' }
			: { next: { revalidate: PUBLIC_TTL_SECONDS, tags: [revalidateTag] } }

	if (auth) {
		const token = getToken()
		if (!token) return undefined
		config.headers = { Authorization: `Bearer ${token}` }
	}

	return await fetch(`${SERVER_URL}${url}`, config)
		.then(res => (res.ok ? res.json() : undefined))
		.catch(error =>
			console.error(`Error fetching url "${url}": `, error.message)
		)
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
	const token = getToken()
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
