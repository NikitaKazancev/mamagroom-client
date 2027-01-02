import type { Breed } from '@/api/breed/breed.api'

// Existing English bookmarks use the former translated row ID.
export function breedKey(id: string) {
	return id.replace(/^(demo|mg|dikidi)-en-/, '$1-ru-')
}

export function preferred(breeds: Breed[], cat: boolean) {
	const type = cat ? 'cat' : 'smallDog'
	return (
		breeds.find(b => b.preferred && (b.type === 'cat') === cat) ??
		breeds.find(b => b.type === type) ??
		breeds.find(b => (b.type === 'cat') === cat)
	)
}
