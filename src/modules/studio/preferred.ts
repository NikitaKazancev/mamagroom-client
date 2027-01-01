import type { Breed } from '@/api/breed/breed.api'

// Existing English bookmarks use the former translated row ID.
export function breedKey(id: string) {
	return id.replace(/^(demo|mg)-en-/, '$1-ru-')
}

export function preferred(breeds: Breed[], cat: boolean) {
	const type = cat ? 'cat' : 'smallDog'
	return (
		breeds.find(b => b.type === type && breedKey(b.id) === 'demo-ru-' + type) ??
		breeds.find(b => b.type === type) ??
		breeds.find(b => (b.type === 'cat') === cat)
	)
}
