import type { Language } from '@/i18n/types'
import type { FullConstantName } from '@/api/constant/constant.types'

const defaults = {
	ru: {
		title: 'Груминг',
		accent: 'с любовью',
		intro: 'Стрижём собак, вычёсываем кошек\nи приучаем щенков к уходу за шерстью.',
		visitTitle: 'Как проходит визит',
		visit:
			'Покажите мастеру фото стрижки, которая вам нравится. Или просто расскажите, что хочется поменять. Например, оставить длинные ушки, а шерсть на лапах убрать покороче.\n\nПеред началом вместе посмотрим, в каком состоянии шерсть, выберем уход и договоримся о цене. Если питомец волнуется, дадим ему время освоиться.\n\nКогда заберёте любимца, покажем, как ухаживать за шерстью дома.',
		address: 'Мытищи, Новомытищинский пр-т, 41к1',
		hours: 'Вт – Вс, 10:00 – 21:00',
		questionOne: 'Как подготовиться к визиту?',
		answerOne:
			'Возьмите любимое лакомство и фото желаемой стрижки. Перед визитом с собакой запланируйте небольшую прогулку. Для кошки подойдёт привычная переноска.',
		questionTwo: 'Что делать, если питомец волнуется?',
		answerTwo:
			'Расскажите об этом при записи. Уточните, что беспокоит питомца и что обычно помогает ему расслабиться. Так мы сможем заранее обсудить план знакомства.',
		questionThree: 'Сколько времени займёт груминг?',
		answerThree:
			'Время указано для каждого варианта в разделе услуг. Плотная шерсть, колтуны и перерывы могут увеличить длительность визита.',
		questionFour: 'Что означает «от» в прайсе?',
		answerFour:
			'Это минимальная цена. Стоимость зависит от мастера и состояния шерсти. Если указана ставка за час или другой период, итог зависит от времени работы. Обсудим его до начала ухода.',
	},
	en: {
		title: 'Grooming',
		accent: 'with love',
		intro: 'Haircuts for dogs, brushing for cats\nand gentle first visits for puppies.',
		visitTitle: 'Your visit',
		visit:
			'Bring a photo of a style you like, or just tell us what you have in mind. Perhaps you would like to keep the ears long and trim the paws a little shorter.\n\nWe’ll check your pet’s coat together, choose the care routine and agree on the price before we start. If your pet feels nervous, we’ll give them time to settle in.\n\nWhen you come to pick them up, we’ll show you how to care for their coat at home.',
		address: '41 bldg 1, Novomytishchinsky Ave, Mytishchi',
		hours: 'Tue – Sun, 10:00 – 21:00',
		questionOne: 'What should I bring?',
		answerOne:
			'Bring a favourite treat and a picture of the haircut you like. Take your dog for a short walk before the visit. For cats, bring a familiar carrier.',
		questionTwo: 'What if my pet is nervous?',
		answerTwo:
			'Tell us when booking. Let us know what worries them and what usually helps them relax so we can plan the introduction.',
		questionThree: 'How long will it take?',
		answerThree:
			'Each option lists the expected time. A thick coat, tangles or breaks can make a visit longer.',
		questionFour: 'What does “from” mean in the price list?',
		answerFour:
			'This is the minimum price. The groomer and coat condition can affect the cost. For timed rates, the total depends on the time spent. We will discuss it with you before grooming.',
	},
}
export type CopyKey = keyof typeof defaults.ru
export type Copy = Record<CopyKey, string>
export const copyKeys = Object.keys(defaults.ru) as CopyKey[]

export function studioCopy(language: Language, values: FullConstantName): Copy {
	const copy = { ...defaults[language] }
	for (const key of copyKeys) copy[key] = values[`studio_${key}`] ?? copy[key]
	return copy
}
