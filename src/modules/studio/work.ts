import type { Breed } from '@/api/breed/breed.api'

// Leave the groomed face visible while the visitor starts moving the slider.
export const initialSplit = 22

export function workFor(breed: Breed) {
	const { beforeImage: before, afterImage: after } = breed
	return before && after ? { before, after } : null
}
