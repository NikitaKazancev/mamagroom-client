import { revalidateTag } from 'next/cache'
import { verifiedTags } from '@/api/cache-sync'

export function POST(request: Request) {
	const tags = verifiedTags(request.headers)
	if (!tags) return new Response(null, { status: 403 })
	for (const tag of tags) revalidateTag(tag, { expire: 0 })
	return new Response(null, { status: 204 })
}
