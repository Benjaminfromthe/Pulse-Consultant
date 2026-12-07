'use client'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

export type SessionStatus = 'loading' | 'authenticated' | 'anonymous'

export type SessionUser = {
  name?: string
  email?: string
  role?: string
} | null

type AuthSession = {
  status: SessionStatus
  user: SessionUser
  refresh: () => Promise<void>
  logout: () => Promise<boolean>
}

const AuthSessionContext = createContext<AuthSession>({
  status: 'loading',
  user: null,
  refresh: async () => {},
  logout: async () => false,
})

/**
 * Single source of truth for the client-side session state.
 * - `refresh()` GET `/api/users/me` `credentials:'include'`.
 * - `logout()` POST `/api/users/logout` `credentials:'include'`, clears client state immediately,
 *   then callers can `router.refresh()`. Server components re-read `payload-token`.
 */
export function AuthSessionProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<SessionStatus>('loading')
  const [user, setUser] = useState<SessionUser>(null)

  const refresh = useCallback(async () => {
    try {
      const r = await fetch('/api/users/me', { credentials: 'include', cache: 'no-store' })
      const data: Record<string, unknown> | null = r.ok ? await r.json() : null
      if (data?.user && typeof data.user === 'object') {
        setUser(data.user as NonNullable<SessionUser>)
        setStatus('authenticated')
      } else {
        setUser(null)
        setStatus('anonymous')
      }
    } catch {
      setUser(null)
      setStatus('anonymous')
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const logout = useCallback(async () => {
    // Clear client state immediately for responsive UI; server POST clears Payload `payload-token`.
    setUser(null)
    setStatus('anonymous')
    let ok = false
    try {
      const res = await fetch('/api/users/logout', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      })
      ok = res.ok
    } catch {
      ok = false
    }
    return ok
  }, [])

  const value = useMemo(() => ({ status, user, refresh, logout }), [status, user, refresh, logout])

  return <AuthSessionContext.Provider value={value}>{children}</AuthSessionContext.Provider>
}

export function useAuthSession(): AuthSession {
  return useContext(AuthSessionContext)
}
