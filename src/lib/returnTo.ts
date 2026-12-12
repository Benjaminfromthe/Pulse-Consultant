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
  // Reject backslash separators, control characters, and any URL that a
  // browser/router could reinterpret as a cross-origin or protocol-relative URL.
  if (raw.includes('\\') || /[\u0000-\u001f\u007f]/.test(raw)) return '/'
  try {
    const parsed = new URL(raw, 'http://localhost')
    if (parsed.origin !== 'http://localhost') return '/'
  } catch {
    return '/'
  }
  return raw
}
