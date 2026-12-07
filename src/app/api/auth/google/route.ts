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

  // Build the redirect URI from the incoming request so it always matches the
  // exact origin the browser hit — consistent with the callback's own derivation.
  const redirectUri = new URL('/api/auth/google/callback', req.url).toString()

  // Optional destination to return the user to after successful auth
  const returnTo = req.nextUrl.searchParams.get('returnTo')

  // Generate a cryptographically random state nonce (CSRF protection).
  // The state payload travels to Google as the raw `state` param and is stored
  // in the cookie base64url-encoded (cookie values must be valid RFC 6265 octets).
  const nonce = randomBytes(16).toString('hex')
  const statePayload = JSON.stringify({ nonce, returnTo })

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    state: statePayload,
    access_type: 'offline',
    prompt: 'select_account',
  })

  const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`

  const response = NextResponse.redirect(authUrl)

  // Store the base64url-encoded state payload in an HTTP-only cookie
  // (10 min TTL, same-site Lax)
  response.cookies.set(
    'google_oauth_state',
    Buffer.from(statePayload, 'utf8').toString('base64url'),
    {
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 600,
    },
  )

  return response
}
