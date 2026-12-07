/**
 * GET /api/auth/google/callback
 *
 * Handles the Google OAuth callback:
 *   1. Verifies CSRF state cookie
 *   2. Exchanges authorization code for tokens
 *   3. Decodes the ID token to get user info (email, name, sub)
 *   4. Finds or creates the Payload Users record (role = 'viewer' for new users)
 *   5. Mints a Payload JWT and sets it as the `payload-token` HTTP-only cookie
 *   6. Redirects to returnTo (from the OAuth state) or /account
 *
 * Required environment variables:
 *   GOOGLE_CLIENT_ID       — Google Cloud Console → Credentials
 *   GOOGLE_CLIENT_SECRET   — Google Cloud Console → Credentials
 *   PAYLOAD_SECRET         — same value as in Payload config
 */
import { type NextRequest, NextResponse } from 'next/server'
import { getPayloadClient } from '@/lib/payload'
import { sanitizeReturnTo } from '@/lib/returnTo'
import { SignJWT } from 'jose'

/** JWT_AUTH_VERSION must match Payload's internal value (1 as of Payload 3.x). */
const JWT_AUTH_VERSION = 1

/** Mint a Payload-compatible HS256 JWT for a known user (no password required). */
async function mintPayloadToken(user: {
  id: string | number
  email: string
  role?: string
  collection: string
}): Promise<{ token: string; exp: number }> {
  const secret = process.env.PAYLOAD_SECRET || 'fallback-secret-change-me'
  const secretKey = new TextEncoder().encode(secret)
  const tokenExpiration = 7200 // 2 hours — matches Payload default
  const issuedAt = Math.floor(Date.now() / 1000)
  const exp = issuedAt + tokenExpiration

  const fieldsToSign: Record<string, unknown> = {
    id: user.id,
    collection: user.collection,
    email: user.email,
  }
  if (user.role) fieldsToSign.role = user.role

  const token = await new SignJWT(fieldsToSign)
    .setProtectedHeader({ alg: 'HS256', authVersion: JWT_AUTH_VERSION, typ: 'JWT' })
    .setIssuedAt(issuedAt)
    .setExpirationTime(exp)
    .sign(secretKey)

  return { token, exp }
}

/** Decode a JWT without verification (safe — we just received it from Google's token endpoint). */
function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null
    const payload = parts[1]
    const padded = payload + '='.repeat((4 - (payload.length % 4)) % 4)
    const decoded = Buffer.from(padded, 'base64url').toString('utf-8')
    return JSON.parse(decoded) as Record<string, unknown>
  } catch {
    return null
  }
}

export async function GET(req: NextRequest): Promise<NextResponse> {
  // Build the redirect URI from the incoming request so it always matches the
  // registered URI regardless of which domain handled the request (production,
  // preview, localhost).  Using req.url as the base means protocol + host are
  // always consistent with what the browser actually hit.
  const redirectUri = new URL('/api/auth/google/callback', req.url).toString()

  // Helper: redirect to sign-in with an error code using a relative URL so the
  // domain always matches the incoming request.
  const signInError = (code: string) =>
    NextResponse.redirect(new URL(`/sign-in?error=${encodeURIComponent(code)}`, req.url))

  // ── 1. Verify CSRF state ──────────────────────────────────────────────────
  const urlState = req.nextUrl.searchParams.get('state')
  const cookieState = req.cookies.get('google_oauth_state')?.value
  const code = req.nextUrl.searchParams.get('code')
  const error = req.nextUrl.searchParams.get('error')

  if (error) {
    return NextResponse.redirect(
      new URL(`/sign-in?error=${encodeURIComponent(error)}`, req.url),
    )
  }

  // Parse the state payload sent to Google: { nonce, returnTo? }
  let urlNonce = ''
  if (urlState) {
    try {
      const parsed = JSON.parse(urlState) as Record<string, unknown>
      if (typeof parsed.nonce === 'string') urlNonce = parsed.nonce
    } catch {
      urlNonce = ''
    }
  }

  // Decode the base64url-encoded cookie payload: { nonce, returnTo? }
  let cookieNonce = ''
  let returnTo: string | null = null
  if (cookieState) {
    try {
      const decoded = Buffer.from(cookieState, 'base64url').toString('utf8')
      const parsed = JSON.parse(decoded) as Record<string, unknown>
      if (typeof parsed.nonce === 'string') cookieNonce = parsed.nonce
      if (
        typeof parsed.returnTo === 'string' &&
        parsed.returnTo.startsWith('/') &&
        !parsed.returnTo.startsWith('//')
      ) {
        returnTo = parsed.returnTo
      }
    } catch {
      // fall through — nonce stays empty and state check fails below
    }
  }

  if (!urlNonce || !cookieNonce || urlNonce !== cookieNonce || !code) {
    return signInError('invalid_state')
  }

  const clientId = process.env.GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET

  if (!clientId || !clientSecret) {
    return signInError('oauth_not_configured')
  }

  // ── 2. Exchange code for tokens ───────────────────────────────────────────
  let idToken: string
  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    })
    if (!tokenRes.ok) {
      return signInError('token_exchange_failed')
    }
    const tokenJson = (await tokenRes.json()) as Record<string, unknown>
    if (typeof tokenJson.id_token !== 'string') {
      return signInError('no_id_token')
    }
    idToken = tokenJson.id_token
  } catch {
    return signInError('network_error')
  }

  // ── 3. Decode ID token (trusted — received directly from Google) ──────────
  const claims = decodeJwtPayload(idToken)
  if (!claims) {
    return signInError('invalid_id_token')
  }

  const googleSub = typeof claims.sub === 'string' ? claims.sub : ''
  const email = typeof claims.email === 'string' ? claims.email : ''
  const name = typeof claims.name === 'string' ? claims.name : email.split('@')[0] || 'User'

  if (!email || !googleSub) {
    return signInError('missing_email')
  }

  // ── 4. Find or create Payload user ────────────────────────────────────────
  let payload
  try {
    payload = await getPayloadClient()
  } catch {
    return signInError('db_unavailable')
  }

  let userId: string | number
  let userRole: string = 'viewer'
  let userEmail: string = email

  try {
    // Look up by email (primary key for Payload auth)
    const existing = await payload.find({
      collection: 'users',
      where: { email: { equals: email } },
      limit: 1,
      overrideAccess: true,
    })

    if (existing.docs.length > 0) {
      // Existing user — link Google ID if not already set
      const doc = existing.docs[0] as Record<string, unknown>
      userId = doc.id as string | number
      userRole = typeof doc.role === 'string' ? doc.role : 'viewer'
      userEmail = typeof doc.email === 'string' ? doc.email : email

      // Store googleId for future reference if not already set
      if (!doc.googleId) {
        await payload.update({
          collection: 'users',
          id: userId,
          data: { googleId: googleSub } as Record<string, unknown>,
          overrideAccess: true,
        })
      }
    } else {
      // New user — create with role 'viewer' (forced by beforeChange hook too)
      const created = await payload.create({
        collection: 'users',
        data: {
          name,
          email,
          // Random password so the account is valid but can't be used for email/password login
          // without going through "forgot password". Google sign-in is the only path.
          password: `google-oauth-${googleSub}-${Date.now()}`,
          role: 'viewer',
          googleId: googleSub,
        } as Record<string, unknown>,
        overrideAccess: true,
      }) as Record<string, unknown>
      userId = created.id as string | number
      userRole = 'viewer'
    }
  } catch {
    return signInError('user_lookup_failed')
  }

  // ── 5. Mint Payload JWT ───────────────────────────────────────────────────
  let token: string
  let exp: number
  try {
    const minted = await mintPayloadToken({
      id: userId,
      email: userEmail,
      role: userRole,
      collection: 'users',
    })
    token = minted.token
    exp = minted.exp
  } catch {
    return signInError('token_mint_failed')
  }

  // ── 6. Set cookie and redirect ────────────────────────────────────────────
  // Use a relative URL so the redirect always stays on the same domain/protocol
  // as the incoming request — prevents hardcoded production URLs from being used
  // when the callback fires on a preview deployment or localhost.
  const destination = sanitizeReturnTo(returnTo ?? undefined) || '/account'
  const response = NextResponse.redirect(new URL(destination, req.url))

  // Clear the state cookie
  response.cookies.set('google_oauth_state', '', {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  })

  // Set Payload auth cookie — matches the name and flags Payload expects.
  // secure:true is always set; Vercel is always HTTPS and local dev browsers
  // accept Secure cookies on localhost in modern versions.
  response.cookies.set('payload-token', token, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    expires: new Date(exp * 1000),
  })

  return response
}
