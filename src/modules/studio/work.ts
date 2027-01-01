import type { Breed } from '@/api/breed/breed.api'

import { illustrationFor } from './illustrations'

const extra: Record<string, string[]> = {
	malt: ['Мальтипу', 'Maltipoo'],
	york: ['Йоркширский терьер', 'Yorkshire Terrier'],
	bichon: ['Бишон фризе', 'Bichon Frise'],
	poodle: ['Той-пудель', 'Toy Poodle'],
	brit: ['Британская', 'British Shorthair'],
	scot: ['Шотландская', 'Scottish Fold'],
	siberian: ['Сибирская', 'Siberian'],
	short: ['Домашняя короткошёрстная', 'Domestic Shorthair'],
}
const examples = {
	smallDog: [
		'Шпиц',
		'Pomeranian',
		'spitz',
		'Вычёсывание подшёрстка и бережная сушка подчёркивают пышный воротник.',
		'A gentle blow-dry brings out the ruff after brushing.',
	],
	mediumDog: [
		'Корги',
		'Corgi',
		'corgi',
		'После вычёсывания и мытья густая шерсть за ушами и на груди ложится ровнее.',
		'Washing and brushing smooth the thick coat around the chest and ears.',
	],
	bigDog: [
		'Лабрадор',
		'Labrador',
		'labrador',
		'Мягкая щётка помогает собрать выпавшую шерсть. После мытья короткая шубка блестит.',
		'A soft brush removes loose hair and a bath brings out the shine.',
	],
	cat: [
		'Мейн-кун',
		'Maine Coon',
		'coon',
		'Длинную шерсть на воротнике разбирают по прядям и аккуратно прочёсывают до самых кончиков.',
		'Long fur around the neck is gently detangled one section at a time.',
	],
}

export function workFor(b: Breed) {
	if (b.beforeImage && b.afterImage)
		return {
			before: b.beforeImage,
			after: b.afterImage,
			title: b.workTitle,
			text: b.workText,
			ai: false,
		}
	const slug = b.id.slice(('demo-' + b.language + '-').length)
	const illustration = illustrationFor(b)
	const demo =
		b.id === 'demo-' + b.language + '-' + slug &&
		Object.hasOwn(extra, slug) &&
		extra[slug][b.language === 'ru' ? 0 : 1] === b.name
	if (illustration || demo) {
		const base = '/studio/' + (illustration ?? slug)
		return {
			before: base + '-before.webp',
			after: base + '-after.webp',
			title: b.name,
			text:
				b.language === 'ru'
					? 'Пример того, как может выглядеть шерсть после ухода.'
					: 'An example of how the coat may look after grooming.',
			ai: true,
		}
	}
	const row = examples[b.type],
		ru = b.language === 'ru'
	if (b.id !== 'demo-' + b.language + '-' + b.type || b.name !== row[ru ? 0 : 1]) return null
	const path = '/studio/' + row[2]
	return {
		before: path + '-before.webp',
		after: path + '-after.webp',
		title: ru ? 'Экспресс-линька' : 'De-shedding',
		text: row[ru ? 3 : 4],
		ai: true,
	}
}
