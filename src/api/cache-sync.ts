import 'server-only'
import { createHmac, timingSafeEqual } from 'node:crypto'
import { setTimeout as delay } from 'node:timers/promises'
import { lookup } from 'node:dns/promises'
import { updateTag } from 'next/cache'
import { resources, type Resource } from './request'

const endpoint = '/api/cache/expire'
const signature = (key: string, message: string) =>
	createHmac('sha256', key).update(message).digest()

// The only message exchanged between pods is a short-lived list of public tags.
export function verifiedTags(headers: Headers): Resource[] | null {
	const key = process.env.CACHE_SIGNING_KEY
	const message = headers.get('x-cache-tags')
	const proof = headers.get('x-cache-signature')
	if (!key || key.length < 32 || !message || message.length > 256 || !proof || !/^[a-f0-9]{64}$/.test(proof)) return null
	if (!timingSafeEqual(signature(key, message), Buffer.from(proof, 'hex'))) return null
	const [time, ...names] = message.split(',')
	if (!/^\d{13}$/.test(time) || Math.abs(Date.now() - Number(time)) > 30000) return null
	const tags = resources.filter(tag => names.includes(tag))
	return tags.length && tags.length === names.length ? tags : null
}

async function addresses(host: string) {
	const url = new URL('http://' + host)
	const records = await lookup(url.hostname, { family: 4, all: true })
	return records.map(({ address }) => 'http://' + address + ':' + (url.port || '80') + endpoint)
}

async function broadcast(tags: readonly Resource[], peers: string) {
	const key = process.env.CACHE_SIGNING_KEY
	if (!key || key.length < 32) return false
	const message = [Date.now(), ...tags].join(',')
	const headers = {
		'x-cache-tags': message,
		'x-cache-signature': signature(key, message).toString('hex'),
	}
	const resolved = await Promise.allSettled(peers.split(',').map(addresses))
	const targets = new Set(resolved.flatMap(result => result.status === 'fulfilled' ? result.value : []))
	const results = await Promise.allSettled([...targets].map(async url => {
		const response = await fetch(url, {
			method: 'POST', headers, cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(2000),
		})
		await response.body?.cancel()
		return response.status === 204
	}))
	return resolved.every(r => r.status === 'fulfilled') && targets.size > 0 &&
		targets.size >= Number(process.env.CACHE_REPLICAS || 1) &&
		results.every(result => result.status === 'fulfilled' && result.value)
}

// Local invalidation also refreshes the invoking browser. A peer failure must never retry a write.
export async function expireTags(tags: readonly Resource[]) {
	tags.forEach(tag => updateTag(tag))
	const peers = process.env.CACHE_PEERS
	if (!peers) return true
	let timer: ReturnType<typeof setTimeout> | undefined
	try {
		const timeout = new Promise<false>(resolve => { timer = setTimeout(() => resolve(false), 5000) })
		const notify = async () => {
			if (await broadcast(tags, peers)) return true
			await delay(200)
			// A rolling release may have changed the ready endpoints. Resolve them again.
			return broadcast(tags, peers)
		}
		const complete = await Promise.race([notify(), timeout]).catch(() => false)
		if (!complete) process.stderr.write('Client cache refresh incomplete: ' + tags.join(',') + '\n')
		return complete
	} finally {
		clearTimeout(timer)
	}
}
