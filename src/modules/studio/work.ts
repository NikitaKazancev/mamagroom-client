import type { Breed } from '@/api/breed/breed.api'

import { illustrationFor } from './illustrations'

// The pet moves between example shots. Start with the groomed face in full view.
export const exampleSplit = 22

const extra = new Set(['malt', 'york', 'bichon', 'poodle', 'brit', 'scot', 'siberian', 'short'])
const examples = { smallDog: 'spitz', mediumDog: 'corgi', bigDog: 'labrador', cat: 'coon' }

export function workFor(b: Breed) {
	if (b.beforeImage && b.afterImage)
		return { before: b.beforeImage, after: b.afterImage, example: false }

	const slug = b.id.slice('demo-ru-'.length)
	const demo = b.id.startsWith('demo-ru-') && extra.has(slug)
	const name = illustrationFor(b) ?? (demo ? slug : b.id === 'demo-ru-' + b.type ? examples[b.type] : null)
	if (!name) return null
	const base = '/studio/' + name
	return { before: base + '-before.webp', after: base + '-after.webp', example: true }
}
