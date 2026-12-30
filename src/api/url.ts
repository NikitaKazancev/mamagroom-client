export const SERVER_URL = process.env.NODE_ENV === 'development'
	? 'http://localhost:8080/api'
	: 'https://mamagroom.ru/api'
