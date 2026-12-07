/**
 * Shared client-side logout helper.
 *
 * 1. Optionally clears caller-held user state immediately (responsive UI).
 * 2. POSTs `/api/users/logout` with `credentials: 'include'` so Payload clears
 *    the HTTP-only `payload-token` cookie. Network errors are ignored — the
 *    local state was already cleared and the user is redirected.
 * 3. `router.refresh()` busts the Next.js router cache (Server Components
 *    re-read the cookie) and `router.push('/')` lands the user on the homepage.
 */

export type LogoutRouter = {
  refresh: () => void
  push: (url: string) => void
}

export async function logout(
  router: LogoutRouter,
  onLoggedOut?: () => void,
): Promise<void> {
  onLoggedOut?.()

  try {
    await fetch('/api/users/logout', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
    })
  } catch {
    // Ignore network errors — the cookie may already be gone.
  }

  router.refresh()
  router.push('/')
}
