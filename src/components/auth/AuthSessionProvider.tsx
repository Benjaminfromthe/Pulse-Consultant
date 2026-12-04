'use client'
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'

export type SessionStatus = 'loading' | 'authenticated' | 'anonymous'

export type SessionUser = { name?: string; email?: string } | null

type AuthSession = {
  status: SessionStatus
  user: SessionUser
}

const AuthSessionContext = createContext<AuthSession>({
  status: 'loading',
  user: null,
})

/**
 * Single source of truth for the client-side session state.
 *
 * Fetches `/api/users/me` exactly once per page view (mounted by the public
 * layout) and exposes a tri-state `status` so consumers can fail open while
 * the check is in flight:
 *   - 'loading'        — session unknown, gated actions run (no false prompts)
 *   - 'authenticated'  — signed in, `user` carries name/email
 *   - 'anonymous'      — signed out
 */
export function AuthSessionProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<SessionStatus>('loading')
  const [user, setUser] = useState<SessionUser>(null)

  useEffect(() => {
    let cancelled = false

    fetch('/api/users/me', { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: Record<string, unknown> | null) => {
        if (cancelled) return
        if (data?.user && typeof data.user === 'object') {
          setUser(data.user as SessionUser)
          setStatus('authenticated')
        } else {
          setStatus('anonymous')
        }
      })
      .catch(() => {
        if (!cancelled) setStatus('anonymous')
      })

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <AuthSessionContext.Provider value={{ status, user }}>
      {children}
    </AuthSessionContext.Provider>
  )
}

export function useAuthSession(): AuthSession {
  return useContext(AuthSessionContext)
}
