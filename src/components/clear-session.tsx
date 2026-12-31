'use client'

import { useEffect, useRef } from 'react'
import { clearRevokedSession } from '@/api/auth/auth.server'

export function ClearSession() {
	const started = useRef(false)
	useEffect(() => {
		if (started.current) return
		started.current = true
		void clearRevokedSession().catch(() => undefined)
	}, [])
	return null
}
