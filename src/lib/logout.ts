/**
 * Shared client-side logout helper.
 *
 * 1. Drops caller-held user state immediately.
 * 2. POSTs `/api/users/logout` with `credentials:'include'`; the server expires
 *    Payload's HTTP-only `payload-token` cookie.
 * 3. Navigates home, then calls `router.refresh()` after session revocation.
 *    Repeated logout and network failures never leave stale client auth shown.
 */

export type LogoutRouter = {
  refresh: () => void
  push: (url: string) => void
}

const CLIENT_AUTH_COOKIES = ['payload-token', 'google_oauth_state', 'google_oauth_return_to'] as const

export function clearExpiredBrowserCookies(): void {
  if (typeof document === 'undefined') return
  for (const name of CLIENT_AUTH_COOKIES) {
    // HTTP-only cookies can only be cleared by the server; this also removes
    // any legacy non-HTTP-only copies without reading cookie contents.
    document.cookie = `${name}=; Max-Age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax`
  }
}

export async function logout(
  router: LogoutRouter,
  onLoggedOut?: () => void,
): Promise<void> {
  onLoggedOut?.()
  clearExpiredBrowserCookies()

  try {
    await fetch('/api/users/logout', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
    })
  } catch {
    // Local state is already cleared. Refresh server components so they can
    // verify actual session state; repeated logout is safe.
  }

  onLoggedOut?.()
  clearExpiredBrowserCookies()
  router.push('/')
  router.refresh()
}
