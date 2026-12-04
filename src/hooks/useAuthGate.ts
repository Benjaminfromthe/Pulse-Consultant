'use client'
import { useCallback, useState } from 'react'

export type AuthGateOptions = {
  returnTo?: string
  reason?: string
}

export type AuthGateState = {
  open: boolean
  options: AuthGateOptions
}

export function useAuthGate(isAuthenticated: boolean) {
  const [gateState, setGateState] = useState<AuthGateState>({
    open: false,
    options: {},
  })

  const requireAuth = useCallback(
    (action: () => void, options?: AuthGateOptions) => {
      if (isAuthenticated) {
        action()
      } else {
        setGateState({ open: true, options: options ?? {} })
      }
    },
    [isAuthenticated],
  )

  const closeGate = useCallback(() => {
    setGateState({ open: false, options: {} })
  }, [])

  return { gateState, requireAuth, closeGate }
}
