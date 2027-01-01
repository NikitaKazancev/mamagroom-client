import type { Breed } from '@/api/breed/breed.api'

// A translation edit does not change the example assigned to this catalog ID.
const illustrations: Record<string, Breed['type']> = {
	'21370684': 'mediumDog',
	'21362059': 'mediumDog',
	'20788368': 'mediumDog',
	'20208614': 'bigDog',
	'19996602': 'mediumDog',
	'18214466': 'mediumDog',
	'17927314': 'bigDog',
	'17421685': 'mediumDog',
	'17318135': 'smallDog',
	'17056029': 'mediumDog',
	'16972664': 'mediumDog',
	'16972658': 'mediumDog',
	'16692612': 'smallDog',
	'16509552': 'smallDog',
	'13157260': 'smallDog',
	'12999962': 'smallDog',
	'12296142': 'mediumDog',
	'11795366': 'mediumDog',
	'11794844': 'mediumDog',
	'11545574': 'mediumDog',
	'11207980': 'mediumDog',
	'10440984': 'bigDog',
	'10221722': 'mediumDog',
	'9365976': 'bigDog',
	'8967906': 'mediumDog',
	'8903274': 'smallDog',
	'8879698': 'mediumDog',
	'8767722': 'mediumDog',
	'8385806': 'mediumDog',
	'8006912': 'mediumDog',
	'7733286': 'smallDog',
	'7645054': 'mediumDog',
	'6904961': 'mediumDog',
	'6836817': 'smallDog',
	'6774507': 'mediumDog',
	'6773817': 'mediumDog',
	'6524543': 'smallDog',
	'6103597': 'mediumDog',
	'6000217': 'smallDog',
	'5735651': 'bigDog',
	'5662465': 'mediumDog',
	'5562311': 'mediumDog',
	'5516357': 'mediumDog',
	'5490475': 'cat',
	'5408617': 'bigDog',
	'5153197': 'mediumDog',
	'5102655': 'smallDog',
	'5097441': 'mediumDog',
	'4938015': 'mediumDog',
	'4878359': 'mediumDog',
	'4831983': 'mediumDog',
	'4820435': 'smallDog',
	'beagle': 'mediumDog',
	'4787731': 'smallDog',
	'4768995': 'mediumDog',
	'4712509': 'mediumDog',
}

export function illustrationFor(b: Breed) {
	const prefix = b.id === 'demo-ru-beagle' ? 'demo-ru-' : 'mg-ru-'
	if (!b.id.startsWith(prefix)) return
	const key = b.id.slice(prefix.length)
	if (!Object.hasOwn(illustrations, key)) return
	if (b.type === illustrations[key]) return 'breeds/' + key
}
