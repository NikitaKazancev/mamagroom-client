import type { Breed } from '@/api/breed/breed.api'

import { illustrationFor } from './illustrations'

// The pet moves between example shots. Start with the groomed face in full view.
export const exampleSplit = 22

const extra = new Set(['malt', 'york', 'bichon', 'poodle', 'brit', 'scot', 'siberian', 'short'])
const examples = {
	smallDog: [
		'spitz',
		'Вычёсывание подшёрстка и бережная сушка подчёркивают пышный воротник.',
		'A gentle blow-dry brings out the ruff after brushing.',
	],
	mediumDog: [
		'corgi',
		'После вычёсывания и мытья густая шерсть за ушами и на груди ложится ровнее.',
		'Washing and brushing smooth the thick coat around the chest and ears.',
	],
	bigDog: [
		'labrador',
		'Мягкая щётка помогает собрать выпавшую шерсть. После мытья короткая шубка блестит.',
		'A soft brush removes loose hair and a bath brings out the shine.',
	],
	cat: [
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
			example: false,
		}
	const slug = b.id.slice('demo-ru-'.length)
	const illustration = illustrationFor(b)
	const demo = b.id.startsWith('demo-ru-') && extra.has(slug)
	if (illustration || demo) {
		const base = '/studio/' + (illustration ?? slug)
		return {
			before: base + '-before.webp',
			after: base + '-after.webp',
			title: b.name,
			text:
				b.language === 'ru'
					? 'Подберём уход с учётом состояния шерсти и ваших пожеланий.'
					: 'We’ll tailor the groom to your pet’s coat and your preferences.',
			example: true,
		}
	}
	const row = examples[b.type],
		ru = b.language === 'ru'
	if (b.id !== 'demo-ru-' + b.type) return null
	const path = '/studio/' + row[0]
	return {
		before: path + '-before.webp',
		after: path + '-after.webp',
		title: ru ? 'Экспресс-линька' : 'De-shedding',
		text: row[ru ? 1 : 2],
		example: true,
	}
}
