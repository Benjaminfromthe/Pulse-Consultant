/**
 * Sanitize a `returnTo` query value so it can only be an in-app path.
 *
 * Rejects absolute URLs (`https://evil.example`), protocol-relative URLs
 * (`//evil.example`), and anything else that does not start with a single `/`,
 * falling back to `/`. Used by the sign-in / sign-up pages before handing the
 * value to client-side `router.push`, preventing post-login open redirects.
 */
export function sanitizeReturnTo(
  value: string | string[] | undefined,
): string {
  const raw = Array.isArray(value) ? value[0] : value
  if (typeof raw !== 'string' || raw.length === 0) return '/'
  if (!raw.startsWith('/') || raw.startsWith('//')) return '/'
  return raw
}
