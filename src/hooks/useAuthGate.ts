'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { SessionStatus } from '@/components/auth/AuthSessionProvider'

export type AuthGateOptions = {
  returnTo?: string
  reason?: string
}

export type AuthGateState = {
  open: boolean
  options: AuthGateOptions
}

/**
 * Action-level auth gate.
 *
 * - `authenticated` → the action runs immediately.
 * - `anonymous` → the gate modal opens.
 * - `loading` → the click is held (callers preventDefault); once the
 *   /api/users/me check resolves, the action runs or the modal opens.
 *   This removes both races: authenticated users are never shown the
 *   modal, and anonymous users can no longer slip through the loading
 *   window to the target page unprompted.
 */
export function useAuthGate(status: SessionStatus) {
  const [gateState, setGateState] = useState<AuthGateState>({
    open: false,
    options: {},
  })

  const heldAction = useRef<{
    action: () => void
    options: AuthGateOptions
  } | null>(null)

  const requireAuth = useCallback(
    (action: () => void, options?: AuthGateOptions) => {
      if (status === 'authenticated') {
        action()
        return
      }
      if (status === 'anonymous') {
        setGateState({ open: true, options: options ?? {} })
        return
      }
      heldAction.current = { action, options: options ?? {} }
    },
    [status],
  )

  useEffect(() => {
    if (status === 'loading') return
    const held = heldAction.current
    heldAction.current = null
    if (!held) return
    if (status === 'authenticated') {
      held.action()
    } else {
      setGateState({ open: true, options: held.options })
    }
  }, [status])

  const closeGate = useCallback(() => {
    setGateState({ open: false, options: {} })
  }, [])

  return { gateState, requireAuth, closeGate }
}
