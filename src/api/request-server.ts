'use server'

import { getSession } from '@/context/my-server-context'
import { revalidateTag } from 'next/cache'
import { REVALIDATE_TAGS } from './request'

export const revalidateAllTags = async () => {
	const session = await getSession()
	if (!session?.roles.length) return false
	Object.values(REVALIDATE_TAGS).forEach(tag => revalidateTag(tag))
	return true
}
