import { type NextRequest, NextResponse } from 'next/server'
import { createLocalReq, logoutOperation } from 'payload'
import { getPayloadClient } from '@/lib/payload'

const AUTH_COLLECTION = 'users'

function trimTrailingSlash(value: string): string {
  return value.replace(/\/$/, '')
}

function isTrustedOrigin(req: NextRequest, allowedOrigins: Array<string | undefined>): boolean {
  const origin = req.headers.get('origin')
  const allowlist = new Set(
    [req.nextUrl.origin, ...allowedOrigins]
      .filter((value): value is string => typeof value === 'string' && value.length > 0)
      .map(trimTrailingSlash),
  )

  if (origin) return allowlist.has(trimTrailingSlash(origin))

  const secFetchSite = req.headers.get('sec-fetch-site')
  if (secFetchSite === 'cross-site') return false
  return true
}

/** POST /api/users/logout — always clear local auth, even if the session expired. */
export async function POST(req: NextRequest): Promise<NextResponse> {
  let cookiePrefix = 'payload'
  const vercelHost = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined
  const envOrigins = [process.env.NEXT_PUBLIC_SERVER_URL, vercelHost, process.env.NEXT_PUBLIC_APP_URL, process.env.APP_URL]

  try {
    const payload = await getPayloadClient()
    if (!isTrustedOrigin(req, [...envOrigins, payload.config.serverURL, ...payload.config.csrf])) {
      return NextResponse.json({ message: 'Untrusted request origin.' }, { status: 403 })
    }
    cookiePrefix = payload.config.cookiePrefix || cookiePrefix
    const collection = payload.collections[AUTH_COLLECTION]

    // Revoke Payload session state when a valid session is attached.
    // `useSessions` is currently disabled, but this keeps logout correct if
    // session persistence is enabled later. All errors still clear the cookie.
    if (collection) {
      const auth = await payload.auth({ headers: req.headers })
      const user = auth.user
      if (user && user.collection === AUTH_COLLECTION) {
        const payloadReq = await createLocalReq({}, payload)
        payloadReq.user = user
        await logoutOperation({
          allSessions: false,
          collection,
          req: payloadReq,
        })
      }
    }
  } catch {
    if (!isTrustedOrigin(req, envOrigins)) {
      return NextResponse.json({ message: 'Untrusted request origin.' }, { status: 403 })
    }
    // Logout is intentionally best-effort server-side revocation; expiring
    // the browser cookie below is still safe and must happen for invalid or
    // already-expired sessions.
  }

  const response = NextResponse.json({ message: 'Logged out.' })
  const expiredCookie = {
    expires: new Date(0),
    httpOnly: true,
    maxAge: 0,
    path: '/',
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
  }

  response.cookies.set(`${cookiePrefix}-token`, '', expiredCookie)
  response.cookies.set('google_oauth_state', '', expiredCookie)
  response.cookies.set('google_oauth_return_to', '', expiredCookie)
  return response
}
