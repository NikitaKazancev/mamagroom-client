'use server'

import { changeItem, versioned } from '../mutate'
import type { HeaderNavbarLinkDto } from './header-navbar-link.api'

function menuFields(form: FormData, data: HeaderNavbarLinkDto) {
	return {
		language: data.language,
		name: form.get('name'),
		link: form.get('link') || null,
		parentLinkId: form.get('parentLinkId') || null,
		order: form.get('order') || undefined,
	}
}

export async function postHeaderNavbarLink(form: FormData, data: HeaderNavbarLinkDto) {
	return changeItem('headerNavbarLink', 'POST', undefined, menuFields(form, data))
}

export async function putHeaderNavbarLink(form: FormData, data: HeaderNavbarLinkDto) {
	return changeItem('headerNavbarLink', 'PUT', data?.id, versioned(menuFields(form, data), data.updatedAt))
}

export async function deleteHeaderNavbarLink(id: string) {
	return changeItem('headerNavbarLink', 'DELETE', id)
}

export async function recoverHeaderNavbarLink(data: HeaderNavbarLinkDto) {
	return changeItem('headerNavbarLink', 'PUT', data?.id, { expectedUpdatedAt: data.updatedAt }, true)
}
