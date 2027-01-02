export type { User } from './user.api'

export const RoleName = {
	fullAccess: 'Полный доступ',
	deleteMarkedForDeletion: 'Проверять и очищать корзину',
	historyGet: 'Просматривать историю',
	historyDelete: 'Очищать историю старше года',
	userGet: 'Просматривать пользователей',
	userPost: 'Добавить пользователя',
	userPut: 'Изменить или восстановить пользователя',
	userDelete: 'Отключить пользователя',
	breedPost: 'Добавить породу',
	breedPut: 'Изменить или восстановить породу и управлять фото до и после',
	breedDelete: 'Пометить породу на удаление',
	constantPost: 'Впервые изменить исходный текст',
	constantPut: 'Изменить сохранённый текст или ссылку на мессенджер',
	constantDelete: 'Сбросить текст к исходному',
	pricePost: 'Добавить цену',
	pricePut: 'Изменить цену или восстановить её',
	priceDelete: 'Пометить цену на удаление',
	procedurePost: 'Добавить процедуру',
	procedurePut: 'Изменить процедуру или восстановить её',
	procedureDelete: 'Пометить процедуру на удаление',
	filePostPut: 'Загрузить фон страницы через API',
} as const

export const roleName = (role: Role): string => {
	return RoleName[role]
}

export type Role = keyof typeof RoleName

export const roleGroups = {
	'Все разделы': ['fullAccess'],
	'История': ['historyGet', 'historyDelete'],
	'Породы и фотографии': ['breedPost', 'breedPut', 'breedDelete'],
	'Цены и ссылки на запись': ['pricePost', 'pricePut', 'priceDelete'],
	'Процедуры': ['procedurePost', 'procedurePut', 'procedureDelete'],
	'Тексты': ['constantPost', 'constantPut', 'constantDelete'],
	'Пользователи': ['userGet', 'userPost', 'userPut', 'userDelete'],
	'Корзина': ['deleteMarkedForDeletion'],
	'Фоны страниц': ['filePostPut'],
} satisfies Record<string, Role[]>
