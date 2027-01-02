export const capitalizeFirst = (str: string) =>
	str.charAt(0).toUpperCase() + str.slice(1)

export const formatPhoneNumber = (phone: string) => {
	if (!/^(\+\d{11})$/.test(phone)) {
		throw new Error('Неверный формат номера телефона.')
	}

	const countryCode = phone.slice(0, 2)
	const areaCode = phone.slice(2, 5)
	const firstPart = phone.slice(5, 8)
	const secondPart = phone.slice(8, 10)
	const thirdPart = phone.slice(10)

	return `${countryCode} (${areaCode}) ${firstPart}-${secondPart}-${thirdPart}`
}

export const formatDate = (date: string, locale: string): string => {
	return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Moscow' }).format(new Date(date))
}

export const wordByAmount = (amount: number, words: string) => {
	const listOfWords = words.split(',')

	if (amount === 1) {
		return listOfWords[0]
	}

	if (amount % 10 === 1 && amount % 100 !== 11) {
		return listOfWords[3]
	} else if (
		amount % 10 >= 2 &&
		amount % 10 <= 4 &&
		(amount % 100 < 10 || amount % 100 >= 20)
	) {
		return listOfWords[1]
	} else {
		return listOfWords[2]
	}
}
