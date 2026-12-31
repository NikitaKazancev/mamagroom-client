'use client'

import { createContext, useContext, useState, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import dynamic from 'next/dynamic'
import type { Editor } from './editor'

const EditorDialog = dynamic(() => import('./form/editor-dialog'))
const OpenEditor = createContext<((editor: Editor) => void) | null>(null)

export function useOpenEditor() {
	const open = useContext(OpenEditor)
	if (!open) throw new Error('EditorProvider is missing')
	return open
}

export function EditorProvider({ children }: { children: ReactNode }) {
	const path = usePathname()
	return <RouteEditor key={path}>{children}</RouteEditor>
}

function RouteEditor({ children }: { children: ReactNode }) {
	const [editor, open] = useState<Editor | null>(null)
	return (
		<OpenEditor value={open}>
			{children}
			{editor && <EditorDialog editor={editor} close={() => open(null)} />}
		</OpenEditor>
	)
}
