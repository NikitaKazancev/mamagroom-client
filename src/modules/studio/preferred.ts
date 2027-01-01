import type { Breed } from '@/api/breed/breed.api'

export function preferred(breeds: Breed[], cat: boolean) {
	const type = cat ? 'cat' : 'smallDog'
	return (
		breeds.find(b => b.type === type && b.id === 'demo-' + b.language + '-' + type) ??
		breeds.find(b => b.type === type) ??
		breeds.find(b => (b.type === 'cat') === cat)
	)
}
