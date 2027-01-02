const toast = async () => {
	const { toast } = await import('react-hot-toast')
	return toast
}

export default toast

export function notifySaved(cacheIncomplete?: boolean, message = 'Данные успешно сохранены') {
	const text = cacheIncomplete
		? 'Сохранено. Часть сайта обновится позже. Повторно сохранять не нужно.'
		: message
	void toast().then(api => api.success(text)).catch(() => undefined)
}
