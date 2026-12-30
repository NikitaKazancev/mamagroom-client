/* eslint-disable no-console */
import { Language } from '@/i18n/types'
import { getToken } from '@/utils/cookies/cookies-server.api'
import axios, { AxiosRequestConfig } from 'axios'

// to make variable public
export const SERVER_URL =
	process.env.NODE_ENV === 'development'
		? 'http://localhost:8080/api'
		: 'https://mamagroom.ru/api'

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
	const config: RequestInit =
		auth || !revalidateTag
			? { cache: 'no-store' }
			: { next: { revalidate: PUBLIC_TTL_SECONDS, tags: [revalidateTag] } }

	if (auth) {
		config.headers = {}
		config.headers['Authorization'] = `Bearer ${await getToken()}`
	}

	return await fetch(`${SERVER_URL}${url}`, config)
		.then(res => res.json())
		.catch(error =>
			console.error(
				`Error fetching url "${url}": `,
				error.message,
				error.response?.data
			)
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
	const config: AxiosRequestConfig = {
		method,
		url: `${SERVER_URL}${url}`,
		headers: {
			Accept: 'application/json',
			Authorization: `Bearer ${await getToken()}`,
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
			console.error(
				`Error fetching url "${url}": `,
				error.message,
				error.response?.data
			)
		)
}

const processRequestByBody = (
	body: any,
	config: AxiosRequestConfig
) => {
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
