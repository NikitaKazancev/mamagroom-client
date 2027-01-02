export type { User } from './user.api'

export const RoleName = {
	fullAccess: 'Полный доступ',
	breedPost: 'Добавить породу',
	breedName: 'Изменить название породы',
	breedType: 'Изменить тип породы',
	breedDelete: 'Пометить породу на удаление',
	breedRestore: 'Восстановить породу',
	workText: 'Изменить краткие правила стрижки',
	workBefore: 'Заменить фото «До»',
	workAfter: 'Заменить фото «После»',
	pricePost: 'Добавить цену',
	priceProcedure: 'Изменить процедуру в цене',
	priceWeight: 'Изменить вес от',
	priceMaxWeight: 'Изменить вес до',
	priceTime: 'Изменить длительность визита',
	priceAmount: 'Изменить цену',
	priceFrom: 'Изменить тип цены',
	priceBilling: 'Изменить период оплаты',
	priceBooking: 'Изменить ссылку на запись',
	priceDelete: 'Пометить цену на удаление',
	priceRestore: 'Восстановить цену',
	procedurePost: 'Добавить процедуру',
	procedureName: 'Изменить название процедуры',
	procedureDelete: 'Пометить процедуру на удаление',
	procedureRestore: 'Восстановить процедуру',
	constantPut: 'Изменить текст',
	constantDelete: 'Сбросить текст к исходному',
	linkTelegram: 'Изменить ссылку на Telegram',
	linkWhatsapp: 'Изменить ссылку на WhatsApp',
	linkMax: 'Изменить ссылку на MAX',
	deleteMarkedForDeletion: 'Проверять и очищать корзину каталога',
	historyGet: 'Просматривать историю',
	historyDelete: 'Очищать историю старше года',
} as const

export type Role = keyof typeof RoleName
export const roleName = (role: Role): string => RoleName[role]

export const roleGroups = {
	'Все разделы': ['fullAccess'],
	'Породы': ['breedPost', 'breedName', 'breedType', 'breedDelete', 'breedRestore'],
	'До и после': ['workText', 'workBefore', 'workAfter'],
	'Цены и ссылки на запись': ['pricePost', 'priceProcedure', 'priceWeight', 'priceMaxWeight', 'priceTime', 'priceAmount', 'priceFrom', 'priceBilling', 'priceBooking', 'priceDelete', 'priceRestore'],
	'Процедуры': ['procedurePost', 'procedureName', 'procedureDelete', 'procedureRestore'],
	'Тексты': ['constantPut', 'constantDelete', 'linkTelegram', 'linkWhatsapp', 'linkMax'],
	'Корзина': ['deleteMarkedForDeletion'],
	'История': ['historyGet', 'historyDelete'],
} satisfies Record<string, Role[]>

export const editRoles = {
	breed: ['breedName', 'breedType'],
	price: ['priceProcedure', 'priceWeight', 'priceMaxWeight', 'priceTime', 'priceAmount', 'priceFrom', 'priceBilling', 'priceBooking'],
	procedure: ['procedureName'],
	work: ['workText', 'workBefore', 'workAfter'],
} satisfies Record<string, Role[]>

export const linkRoles = {
	telegram: 'linkTelegram', whatsapp: 'linkWhatsapp', max: 'linkMax',
} as const satisfies Record<string, Role>
