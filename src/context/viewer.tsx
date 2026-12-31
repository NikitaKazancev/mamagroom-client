'use client'

import { createContext, useContext, type ReactNode } from 'react'
import type { Language } from '@/i18n/types'
import type { Roles } from '@/utils/auth/auth'

type Viewer = { captchaKey?: string; language: Language; roles: Roles }
const ViewerContext = createContext<Viewer | null>(null)

export function ViewerProvider({ language, roles, captchaKey, children }: Viewer & { children: ReactNode }) {
	return <ViewerContext value={{ language, roles, captchaKey }}>{children}</ViewerContext>
}

export function useViewer() {
	const viewer = useContext(ViewerContext)
	if (!viewer) throw new Error('useViewer requires ViewerProvider')
	return viewer
}
