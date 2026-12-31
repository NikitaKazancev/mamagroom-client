'use server'

import { getSession } from '@/context/my-server-context'
import { updateTag } from 'next/cache'
import { REVALIDATE_TAGS } from './request'

export const revalidateAllTags = async () => {
	const session = await getSession()
	if (!session?.roles.length) return false
	Object.values(REVALIDATE_TAGS).forEach(tag => updateTag(tag))
	return true
}
