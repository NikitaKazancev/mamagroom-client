export type { User } from './user.api'

export const RoleName = {
	fullAccess: 'Полный доступ',
	deleteMarkedForDeletion: 'Удалить помеченные для удаления',
	userGet: 'Получить пользователей',
	userPost: 'Добавить пользователя',
	userPut: 'Изменить пользователя',
	userDelete: 'Удалить пользователя',
	breedPost: 'Добавить породу',
	breedPut: 'Изменить породу',
	breedDelete: 'Удалить породу',
	constantPost: 'Добавить текст на сайте',
	constantPut: 'Изменить текст на сайте',
	constantDelete: 'Удалить текст на сайте',
	pricePost: 'Добавить цену',
	pricePut: 'Изменить цену',
	priceDelete: 'Удалить цену',
	procedurePost: 'Добавить процедуру',
	procedurePut: 'Изменить процедуру',
	procedureDelete: 'Удалить процедуру',
	filePostPut: 'Изменить картинку',
} as const

export const roleName = (role: Role): string => {
	return RoleName[role]
}

export type Role = keyof typeof RoleName
