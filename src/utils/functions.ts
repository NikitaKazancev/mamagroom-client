import { Language } from '@/i18n/types'
import imageCompression from '@/utils/dynamics/browser-image-compression'
import myToast from '@/utils/dynamics/toast'
import { format } from 'date-fns'
import { CamelToKebab, KebabToCamel } from './types'

export const kebabToCamel = <T extends string>(str: T): KebabToCamel<T> => {
	return str.replace(/-./g, match => match[1].toUpperCase()) as KebabToCamel<T>
}

export const camelToKebab = <T extends string>(str: T): CamelToKebab<T> => {
	return str
		.replace(/([a-z])([A-Z])/g, '$1-$2')
		.toLowerCase() as CamelToKebab<T>
}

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

export const objectFromFormData = (formData: FormData) =>
	Object.fromEntries(formData.entries())

export const formatDate = (date: Date): string => {
	return format(new Date(date), 'MMM dd, yyyy HH:mm')
}

export const minutesToHours = (minutes: number): string => {
	const hours = Math.floor(minutes / 60)
	const mins = minutes % 60

	if (hours && mins) {
		return `${hours}ч ${mins}мин`
	}

	if (hours) {
		return `${hours}ч`
	}

	return `${mins}мин`
}

export const compactText = (text: string, length: number = 200): string => {
	return text.length > length ? `${text.slice(0, length)}...` : text
}

export function hasLanguageField(data: any): data is { language: Language } {
	return typeof data === 'object' && data !== null && 'language' in data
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

export const isFileReceived = (formData: FormData) => {
	const file = formData.get('file')
	return file instanceof File && file.size > 0
}

export const compressImage = async (formData: FormData, toastId: string) => {
	const file = formData.get('file')
	if (
		!(file instanceof File) ||
		!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)
	)
		throw new Error('Unsupported image')
	if (file.size <= 500 * 1024) return
	const toast = await myToast()
	toast.loading('Обработка файла...', { id: toastId })
	const compressed = await imageCompression(file, {
		maxSizeMB: 500 / 1024,
		maxWidthOrHeight: 2560,
	})
	// Leave room for multipart fields below Next.js's 1 MiB action limit.
	if (!compressed.size || compressed.size > 768 * 1024)
		throw new Error('Image too large')
	formData.set('file', compressed, file.name)
}
