'use server'

import { changeItem } from '../mutate'
import type { HeaderNavbarLinkDto } from './header-navbar-link.api'

export async function postHeaderNavbarLink(form: FormData, data: HeaderNavbarLinkDto) {
	return changeItem('headerNavbarLink', 'POST', undefined, { ...data, ...Object.fromEntries(form) })
}

export async function putHeaderNavbarLink(form: FormData, data: HeaderNavbarLinkDto) {
	return changeItem('headerNavbarLink', 'PUT', data?.id, { ...data, ...Object.fromEntries(form) })
}

export async function deleteHeaderNavbarLink(id: string) {
	return changeItem('headerNavbarLink', 'DELETE', id)
}

export async function recoverHeaderNavbarLink(data: HeaderNavbarLinkDto) {
	return changeItem('headerNavbarLink', 'PUT', data?.id, { ...data, isDeleted: false })
}
