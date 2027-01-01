import 'server-only'
import { z } from 'zod'
import type { Language } from '@/i18n/types'
import { SERVER_URL } from './url'

export type LocalizedFilter = { language?: Language; isDeleted?: boolean }
export const language = z.enum(['ru', 'en'])
export const optionalText = z.string().nullish().transform(value => value ?? undefined)
export const imageUrl = z.string().nullable().transform(path => path ? SERVER_URL + path : '')

export const recordSchema = z.object({
	id: z.string().min(1),
	createdAt: z.iso.datetime(),
	updatedAt: z.iso.datetime(),
})
export const entity = recordSchema.extend({ isDeleted: z.boolean() })
export const named = entity.extend({ language, name: z.string(), nameEn: z.string().optional() })
