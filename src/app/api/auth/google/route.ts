/**
 * GET /api/auth/google
 *
 * Initiates Google OAuth 2.0. Generates a random state nonce, stores it
 * in an HTTP-only cookie, then redirects to Google's authorization endpoint.
 *
 * Required environment variables:
 *   GOOGLE_CLIENT_ID  — Google Cloud Console → Credentials
 *
 * Redirect URIs to register in Google Cloud Console:
 *   https://pulse-consultant.vercel.app/api/auth/google/callback
 *   http://localhost:3000/api/auth/google/callback
 */
import { randomBytes } from 'crypto'
import { type NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest): Promise<NextResponse> {
  const clientId = process.env.GOOGLE_CLIENT_ID
  if (!clientId) {
    return NextResponse.json({ error: 'Google OAuth is not configured.' }, { status: 503 })
  }

  // Derive redirectUri from the incoming request so it always matches the
  // exact domain/protocol the browser hit (production, preview, localhost).
  const redirectUri = new URL('/api/auth/google/callback', req.url).toString()

  // Simple hex nonce — stored directly in the cookie and sent as ?state to Google.
  // We keep returnTo in a separate cookie to avoid state encoding complexity.
  const state = randomBytes(16).toString('hex')

  // Optional returnTo — stored separately so state stays a simple string
  const returnTo = req.nextUrl.searchParams.get('returnTo') || ''

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    access_type: 'offline',
    prompt: 'select_account',
  })

  const response = NextResponse.redirect(
    `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`,
  )

  // State cookie — plain hex string, matches what Google returns unchanged
  response.cookies.set('google_oauth_state', state, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 600,
  })

  // returnTo in a separate cookie so we don't complicate state encoding
  if (returnTo && returnTo.startsWith('/') && !returnTo.startsWith('//')) {
    response.cookies.set('google_oauth_return_to', returnTo, {
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 600,
    })
  }

  return response
}
