'use server'

import { objectFromFormData } from '@/utils/functions'
import { revalidateTag } from 'next/cache'
import { REVALIDATE_TAGS } from '../request'
import {
	headerNavbarLinkApi,
	HeaderNavbarLinkDto,
} from './header-navbar-link.api'

export const postHeaderNavbarLink = async (
	formData: FormData,
	permanentData: HeaderNavbarLinkDto
) => {
	const data = objectFromFormData(formData)

	const res = await headerNavbarLinkApi.post({ ...permanentData, ...data })
	if (res) revalidateTag(REVALIDATE_TAGS.headerNavbarLink)

	return res
}

export const putHeaderNavbarLink = async (
	formData: FormData,
	initialData: HeaderNavbarLinkDto
) => {
	const data = objectFromFormData(formData)

	const res = await headerNavbarLinkApi.put({ ...initialData, ...data })
	if (res) revalidateTag(REVALIDATE_TAGS.headerNavbarLink)

	return res
}

export const deleteHeaderNavbarLink = async (id: string) => {
	const result = await headerNavbarLinkApi.delete(id)
	if (!result) return false
	revalidateTag(REVALIDATE_TAGS.headerNavbarLink)
	return true
}

export const recoverHeaderNavbarLink = async (data: HeaderNavbarLinkDto) => {
	const result = await headerNavbarLinkApi.put({ ...data, isDeleted: false })
	if (!result) return false
	revalidateTag(REVALIDATE_TAGS.headerNavbarLink)
	return true
}
