/**
 * GET /api/auth/google
 *
 * Initiates the Google OAuth 2.0 authorization code flow.
 * Generates a random `state` nonce, stores it in a short-lived HTTP-only
 * cookie, then redirects the browser to Google's authorization endpoint.
 *
 * Required environment variables (never printed here):
 *   GOOGLE_CLIENT_ID       — from Google Cloud Console → Credentials
 *
 * Redirect URI to register in Google Cloud Console → Authorized redirect URIs:
 *   https://pulse-consultant.vercel.app/api/auth/google/callback
 *   http://localhost:3000/api/auth/google/callback
 */
import { randomBytes } from 'crypto'
import { type NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest): Promise<NextResponse> {
  const clientId = process.env.GOOGLE_CLIENT_ID
  if (!clientId) {
    return NextResponse.json(
      { error: 'Google OAuth is not configured on this server.' },
      { status: 503 },
    )
  }

  const serverURL = (process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').replace(/\/$/, '')
  const redirectUri = `${serverURL}/api/auth/google/callback`

  // Optional destination to return the user to after successful auth
  const returnTo = req.nextUrl.searchParams.get('returnTo')

  // Generate a cryptographically random state nonce (CSRF protection)
  const nonce = randomBytes(16).toString('hex')
  const state = JSON.stringify({ nonce, returnTo })

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    access_type: 'offline',
    prompt: 'select_account',
  })

  const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`

  const response = NextResponse.redirect(authUrl)

  // Store state in HTTP-only cookie (10 min TTL, same-site Lax)
  response.cookies.set('google_oauth_state', state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 600,
  })

  return response
}
