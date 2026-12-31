// Public address used by the browser for OAuth and media.
export const SERVER_URL = (
	process.env.NEXT_PUBLIC_API ||
	(process.env.NODE_ENV === 'development'
		? 'http://localhost:8080/api'
		: 'https://mamagroom.ru/api')
).replace(/\/+$/, '')
