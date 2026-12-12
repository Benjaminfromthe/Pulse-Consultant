/**
 * GET /api/auth/google
 *
 * Starts Google OAuth 2.0 with CSRF state and a safe in-app returnTo path.
 * Required production environment variables: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET.
 */
import { randomBytes } from 'crypto'
import { type NextRequest, NextResponse } from 'next/server'
import { sanitizeReturnTo } from '@/lib/returnTo'

const secureCookies = process.env.NODE_ENV === 'production'

export async function GET(req: NextRequest): Promise<NextResponse> {
  const requestedReturnTo = req.nextUrl.searchParams.get('returnTo') || req.nextUrl.searchParams.get('next') || undefined
  const returnTo = sanitizeReturnTo(requestedReturnTo)
  const clientId = process.env.GOOGLE_CLIENT_ID

  if (!clientId) {
    const url = new URL('/sign-in', req.url)
    url.searchParams.set('error', 'oauth_not_configured')
    url.searchParams.set('returnTo', returnTo)
    return NextResponse.redirect(url)
  }

  // The callback must byte-for-byte match an authorized redirect URI registered
  // with Google. It is derived from this request's public origin + exact path.
  const redirectUri = new URL('/api/auth/google/callback', req.url).toString()
  const state = randomBytes(16).toString('hex')

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    access_type: 'offline',
    prompt: 'select_account',
  })

  const response = NextResponse.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`)
  const cookieOptions = {
    httpOnly: true,
    secure: secureCookies,
    sameSite: 'lax' as const,
    path: '/',
    maxAge: 600,
  }

  response.cookies.set('google_oauth_state', state, cookieOptions)
  response.cookies.set('google_oauth_return_to', returnTo, cookieOptions)
  return response
}
