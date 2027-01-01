'use client'
import { useSyncExternalStore } from 'react'
import { useOpenEditor } from '@/modules/settings/editor-provider'
export function SignIn({ title }: { title: string }) {
	const ready = useSyncExternalStore(
		() => () => {},
		() => true,
		() => false
	)
	const open = useOpenEditor()
	return (
		<button
			disabled={!ready}
			className='primary'
			onClick={event => {
				// Give the dialog a return target even when a click doesn't focus the button.
				event.currentTarget.focus({ preventScroll: true })
				open({ type: 'auth', formTitle: title })
			}}
		>
			{title}
		</button>
	)
}
