import type { Language } from '@/i18n/types'
import { STUDIO_NAMES } from '@/api/constant/constant.types'
import type { StudioText } from '@/api/constant/constant.api'

export type CopyKey = keyof typeof STUDIO_NAMES
export type Copy = Record<CopyKey, string>

export function studioCopy(language: Language, rows: StudioText[]) {
	const byName = new Map(rows.map(row => [row.name, row]))
	const copy = {} as Copy
	const original = {} as Copy
	for (const key of Object.keys(STUDIO_NAMES) as CopyKey[]) {
		const row = byName.get(STUDIO_NAMES[key])
		if (!row) throw new Error('Missing studio text: ' + key)
		copy[key] = language === 'ru' ? row.value : row.valueEn
		original[key] = language === 'ru' ? row.defaultValue : row.defaultValueEn
	}
	return { copy, original }
}
