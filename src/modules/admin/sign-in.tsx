'use client'
import { useOpenEditor } from '@/modules/settings/editor-provider'
export function SignIn({ title }: { title: string }) {
	const open = useOpenEditor()
	return (
		<button className='primary' onClick={() => open({ type: 'auth', formTitle: title })}>
			{title}
		</button>
	)
}
