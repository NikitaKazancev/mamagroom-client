'use server'

import { z } from 'zod'
import { getRoles } from '@/context/viewer.server'
import { getToken } from '@/utils/cookies/cookies-server.api'
import { apiUrl } from './request'
import { httpError } from './result'
import { send } from './transport'

const filters = z.strictObject({
	entity: z.string().max(30).optional(),
	action: z.string().max(30).optional(),
	objectId: z.string().max(300).optional(),
	q: z.string().max(200).optional(),
	actor: z.string().max(200).optional(),
	from: z.iso.date().optional(),
	to: z.iso.date().optional(),
	cursor: z.string().regex(/^[1-9]\d{0,17}$/).optional(),
})
const page = z.object({
	items: z.array(z.object({
		id: z.string(), happenedAt: z.iso.datetime(), actorId: z.string().nullable(), actor: z.string(),
		label: z.string(), entity: z.string(), action: z.string(), objectId: z.string(),
		changes: z.record(z.string(), z.unknown()),
	})),
	next: z.string().nullable(),
})
const count = z.number().int().nonnegative()
const preview = z.strictObject({ before: z.iso.datetime(), count })

export type HistoryFilter = z.infer<typeof filters>
export type HistoryItem = z.infer<typeof page>['items'][number]
export type Cleanup = z.infer<typeof preview>

async function access(permission: 'historyGet' | 'historyDelete') {
	const token = await getToken()
	if (!token) return httpError(401)
	if (!(await getRoles())[permission]) return httpError(403)
	return token
}

export async function readHistory(filter: HistoryFilter) {
	const token = await access('historyGet')
	if (typeof token !== 'string') return token
	const parsed = filters.safeParse(filter)
	if (!parsed.success) return httpError(400)
	return send(apiUrl('history', parsed.data), { token }, page)
}

export async function previewHistory() {
	const token = await access('historyDelete')
	if (typeof token !== 'string') return token
	return send(apiUrl('history/cleanup'), { token }, preview)
}

export async function cleanHistory(snapshot: Cleanup) {
	const token = await access('historyDelete')
	if (typeof token !== 'string') return token
	const parsed = preview.safeParse(snapshot)
	if (!parsed.success || !parsed.data.count) return httpError(400)
	return send(apiUrl('history/cleanup'), { token, method: 'DELETE', body: parsed.data }, z.object({ count }))
}
