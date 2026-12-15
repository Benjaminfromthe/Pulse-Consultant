'use client'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { usePathname } from 'next/navigation'
import { clearExpiredBrowserCookies } from '@/lib/logout'

export type SessionStatus = 'loading' | 'authenticated' | 'anonymous'

export type SessionUser = {
  id?: string | number
  name?: string
  email?: string
  phone?: string | null
  role?: string
  googleId?: string | null
  photo?: { id?: string | number; url?: string; alt?: string } | null
} | null

type AuthSession = {
  status: SessionStatus
  user: SessionUser
  refresh: () => Promise<void>
  /** Immediately drop client session state (used before the logout POST). */
  clearUser: () => void
  logout: () => Promise<boolean>
}

const AuthSessionContext = createContext<AuthSession>({
  status: 'loading',
  user: null,
  refresh: async () => {},
  clearUser: () => {},
  logout: async () => false,
})

/**
 * Single source of truth for the client-side session state.
 * - `refresh()` GET `/api/auth/me` `credentials:'include'`, `cache:'no-store'`.
 * - `logout()` POST `/api/users/logout` `credentials:'include'`, clears client state immediately,
 *   then callers navigate/refresh. Server components re-read `payload-token`.
 */
export function AuthSessionProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<SessionStatus>('loading')
  const [user, setUser] = useState<SessionUser>(null)
  // Monotonic epoch for me-checks: only the newest check may apply its
  // result. clearUser() bumps the epoch so a refresh that was in flight
  // during logout can never resurrect the cleared session.
  const epochRef = useRef(0)

  const refresh = useCallback(async () => {
    const epoch = ++epochRef.current
    try {
      const r = await fetch('/api/auth/me', { credentials: 'include', cache: 'no-store' })
      const data: Record<string, unknown> | null = r.ok ? await r.json() : null
      if (epoch !== epochRef.current) return
      if (data?.user && typeof data.user === 'object') {
        setUser(data.user as NonNullable<SessionUser>)
        setStatus('authenticated')
      } else {
        setUser(null)
        setStatus('anonymous')
      }
    } catch {
      if (epoch !== epochRef.current) return
      setUser(null)
      setStatus('anonymous')
    }
  }, [])

  const pathname = usePathname()

  useEffect(() => {
    void refresh()
  }, [refresh, pathname])

  const clearUser = useCallback(() => {
    // Invalidate any in-flight me-check before dropping the state.
    epochRef.current += 1
    setUser(null)
    setStatus('anonymous')
  }, [])

  const logout = useCallback(async () => {
    // Clear client state immediately for responsive UI; server POST clears Payload `payload-token`.
    epochRef.current += 1
    setUser(null)
    setStatus('anonymous')
    clearExpiredBrowserCookies()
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
    epochRef.current += 1
    setUser(null)
    setStatus('anonymous')
    clearExpiredBrowserCookies()
    return ok
  }, [])

  const value = useMemo(
    () => ({ status, user, refresh, clearUser, logout }),
    [status, user, refresh, clearUser, logout],
  )

  return <AuthSessionContext.Provider value={value}>{children}</AuthSessionContext.Provider>
}

export function useAuthSession(): AuthSession {
  return useContext(AuthSessionContext)
}
