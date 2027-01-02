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

// Persist only the salon's public service link, never calendar or visitor parameters.
export function serviceBookingUrl(value?: string | null) {
	if (!value) return
	let url: URL
	try {
		url = new URL(value)
	} catch {
		return
	}
	if (url.username || url.password) return
	let service: string | undefined
	if (url.origin === 'https://dkd.su') {
		service = /^\/544725\/s\/([1-9]\d{0,18})\/?$/.exec(url.pathname)?.[1]
	} else if (['https://dikidi.app', 'https://dikidi.ru', 'https://dikidi.net'].includes(url.origin)
		&& /^\/(544725|mamagroom)\/?$/.test(url.pathname)) {
		const ids = url.searchParams.getAll('s')
		if (ids.length === 1 && /^[1-9]\d{0,18}$/.test(ids[0])) service = ids[0]
	}
	return service ? 'https://dkd.su/544725/s/' + service : undefined
}
