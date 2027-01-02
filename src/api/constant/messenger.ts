export const messengers = ['telegram', 'whatsapp', 'max'] as const
export type Messenger = typeof messengers[number]
export type MessengerLink = { name: Messenger; value: string }
export type MessengerSetting = MessengerLink & { updatedAt: string }

export const messengerNames = { telegram: 'Telegram', whatsapp: 'WhatsApp', max: 'MAX' }

// Check the address, but never serialize the parsed URL back into the stored link.
export function validMessengerLink(value: string) {
	if (!value) return true
	if (value.length > 2048 || !/^https:\/\/[^/]/i.test(value) || /[\s\\\p{Cc}]/u.test(value)) return false
	try {
		const url = new URL(value)
		return url.protocol === 'https:' && !url.username && !url.password
	} catch {
		return false
	}
}
