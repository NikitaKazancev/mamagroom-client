export type Failure = {
	ok: false
	kind: 'http' | 'timeout' | 'network' | 'invalid-response'
	status: number
}

export type ApiResult<T> = { ok: true; status: number; data: T } | Failure
export type ActionResult = ApiResult<null> & { cacheIncomplete?: boolean }

export const httpError = (status: number): Failure => ({ ok: false, kind: 'http', status })

export function failureMessage(error: Failure, fallback: string) {
	if (error.kind === 'timeout') return 'Сервер не ответил вовремя. Проверьте, сохранились ли изменения.'
	if (error.kind === 'network') return 'Нет соединения с сервером. Проверьте изменения перед повторной отправкой.'
	if (error.kind === 'invalid-response') return 'Сервер вернул неожиданный ответ.'
	switch (error.status) {
		case 401: return 'Сессия истекла. Войдите заново.'
		case 403: return 'Недостаточно прав для этого действия.'
		case 404: return 'Запись не найдена. Обновите страницу.'
		case 409: return 'Данные уже существуют или были изменены. Проверьте запись.'
		case 422: return 'Проверьте значения полей.'
		case 429: return 'Слишком много запросов. Попробуйте позже.'
		default: return error.status >= 500 ? 'Сервис временно недоступен.' : fallback
	}
}
