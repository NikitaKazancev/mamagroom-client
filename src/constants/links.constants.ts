export const LINKS = {
	site: {
		url: 'https://mamagroom.ru',
	},
	pages: {
		home: '/',
		dogs: '/dogs',
		cats: '/cats',
		masters: '/masters',
		vacancies: '/vacancies',
		users: '/users',
	},
	foreign: {
		telegram: 'https://t.me/mamagroom',
		whatsapp: 'https://wa.me/79164842727',
		email: 'zabotamg@yandex.ru',
		phone: '+79164842727',
	},
	my: {
		telegram: 'https://t.me/NikitaKazantsev',
	},
	yandex: {
		map: 'https://yandex.ru/maps/-/CDWzeXjP',
		reviews: 'https://yandex.ru/maps-reviews-widget/127786643686?comments',
		iframeMap:
			'https://yandex.ru/map-widget/v1/?um=constructor%3A1c5f3f02206d183feacfbb4092f49742be4c23c16a8bc321e8ff1c1a7959efe7&amp;source=constructor',
	},
	dikidi: {
		book: 'https://dikidi.ru/mamagroom?p=1.pi-po',
	},
}

// Imported tariff IDs retain the DIKIDI service ID, including each weight variant.
export function serviceBookingUrl(priceId: string) {
	const service = /^dikidi-ru-([1-9]\d*)$/.exec(priceId)?.[1]
	return service ? 'https://dkd.su/544725/s/' + service : undefined
}
