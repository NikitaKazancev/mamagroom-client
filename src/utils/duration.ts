export function minutesToHours(minutes: number, locale: string) {
	const units = locale === 'ru' ? ['ч', 'мин'] : ['h', 'min']
	const hundredths = Math.round(minutes * 100)
	const hours = Math.floor(hundredths / 6000)
	const remainder = hundredths % 6000 / 100
	const fraction = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(remainder)
	return [hours && hours + units[0], (remainder || !hours) && fraction + units[1]].filter(Boolean).join(' ')
}
