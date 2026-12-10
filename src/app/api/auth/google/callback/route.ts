/**
 * GET /api/auth/google/callback
 *
 * Handles the Google OAuth callback:
 *   1. Verifies CSRF state cookie
 *   2. Exchanges authorization code for tokens
 *   3. Decodes the ID token to get user info (email, name, sub)
 *   4. Finds or creates the Payload Users record (role = 'viewer' for new users)
 *   5. Mints a Payload JWT and sets it as the `payload-token` HTTP-only cookie
 *   6. Redirects to returnTo (from the OAuth state) or /settings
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

const JWT_AUTH_VERSION = 1

async function mintPayloadToken(user: {
  id: string | number
  email: string
  role?: string
  collection: string
}): Promise<{ token: string; exp: number }> {
  const secret = process.env.PAYLOAD_SECRET || 'fallback-secret-change-me'
  const secretKey = new TextEncoder().encode(secret)
  const tokenExpiration = 7200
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

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null
    const decoded = Buffer.from(parts[1], 'base64url').toString('utf-8')
    return JSON.parse(decoded) as Record<string, unknown>
  } catch {
    return null
  }
}

export async function GET(req: NextRequest): Promise<NextResponse> {
  const redirectUri = new URL('/api/auth/google/callback', req.url).toString()

  const signInError = (code: string, detail?: string) => {
    const url = new URL('/sign-in', req.url)
    url.searchParams.set('error', code)
    if (detail) url.searchParams.set('detail', detail.slice(0, 120))
    return NextResponse.redirect(url)
  }

  // ── 1. Verify CSRF state ──────────────────────────────────────────────────
  const urlStateRaw = req.nextUrl.searchParams.get('state') ?? ''
  const cookieState = req.cookies.get('google_oauth_state')?.value ?? ''
  const code = req.nextUrl.searchParams.get('code') ?? ''
  const oauthError = req.nextUrl.searchParams.get('error')

  if (oauthError) return signInError(oauthError)

  // The state sent to Google is the raw nonce (hex string from route.ts).
  // The state cookie is base64url-encoded JSON: { nonce, returnTo? }.
  // Parse cookie to extract nonce and returnTo.
  let cookieNonce = ''
  let returnTo: string | null = null
  if (cookieState) {
    try {
      const decoded = Buffer.from(cookieState, 'base64url').toString('utf8')
      const parsed = JSON.parse(decoded) as Record<string, unknown>
      if (typeof parsed.nonce === 'string') cookieNonce = parsed.nonce
      if (typeof parsed.returnTo === 'string' && parsed.returnTo.startsWith('/') && !parsed.returnTo.startsWith('//')) {
        returnTo = parsed.returnTo
      }
    } catch {
      // The cookie might be a plain JSON string without base64 encoding (older format)
      try {
        const parsed = JSON.parse(cookieState) as Record<string, unknown>
        if (typeof parsed.nonce === 'string') cookieNonce = parsed.nonce
        if (typeof parsed.returnTo === 'string' && parsed.returnTo.startsWith('/')) returnTo = parsed.returnTo
      } catch {
        cookieNonce = cookieState // last resort: treat entire cookie as the nonce
      }
    }
  }

  // urlStateRaw might be the nonce directly (plain hex) or JSON-encoded
  let urlNonce = urlStateRaw
  try {
    const parsed = JSON.parse(urlStateRaw) as Record<string, unknown>
    if (typeof parsed.nonce === 'string') urlNonce = parsed.nonce
  } catch {
    // urlStateRaw is the raw nonce — use as-is
  }

  if (!urlNonce || !cookieNonce || urlNonce !== cookieNonce || !code) {
    console.error('[google-oauth] state mismatch', { urlNonce: urlNonce?.slice(0, 8), cookieNonce: cookieNonce?.slice(0, 8), hasCode: Boolean(code) })
    return signInError('invalid_state')
  }

  const clientId = process.env.GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET
  if (!clientId || !clientSecret) return signInError('oauth_not_configured')

  // ── 2. Exchange code for tokens ───────────────────────────────────────────
  let idToken: string
  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ code, client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri, grant_type: 'authorization_code' }),
    })
    if (!tokenRes.ok) {
      const body = await tokenRes.text().catch(() => '')
      console.error('[google-oauth] token exchange failed', tokenRes.status, body.slice(0, 200))
      return signInError('token_exchange_failed')
    }
    const tokenJson = (await tokenRes.json()) as Record<string, unknown>
    if (typeof tokenJson.id_token !== 'string') return signInError('no_id_token')
    idToken = tokenJson.id_token
  } catch (e) {
    console.error('[google-oauth] token exchange network error', e)
    return signInError('network_error')
  }

  // ── 3. Decode ID token ────────────────────────────────────────────────────
  const claims = decodeJwtPayload(idToken)
  if (!claims) return signInError('invalid_id_token')

  const googleSub = typeof claims.sub === 'string' ? claims.sub : ''
  const email = (typeof claims.email === 'string' ? claims.email : '').toLowerCase().trim()
  const displayName = (
    (typeof claims.name === 'string' && claims.name.trim()) ||
    (typeof claims.given_name === 'string' && (claims.given_name as string).trim()) ||
    email.split('@')[0] ||
    'User'
  )
  if (!email || !googleSub) return signInError('missing_email')

  // ── 4. Find or create Payload user ────────────────────────────────────────
  let payloadClient
  try {
    payloadClient = await getPayloadClient()
  } catch (e) {
    console.error('[google-oauth] getPayloadClient failed', e)
    return signInError('db_unavailable')
  }

  let userId: string | number
  let userRole = 'viewer'
  let userEmail = email

  // 4a. Try to find existing user
  let existingDocs: Record<string, unknown>[] = []
  try {
    const result = await payloadClient.find({
      collection: 'users',
      where: { email: { equals: email } },
      limit: 1,
      overrideAccess: true,
      depth: 0,
    })
    existingDocs = result.docs as Record<string, unknown>[]
  } catch (e) {
    console.error('[google-oauth] payload.find failed', e)
    return signInError('user_lookup_failed', e instanceof Error ? e.message : String(e))
  }

  if (existingDocs.length > 0) {
    // 4b. Existing user — use them
    const doc = existingDocs[0]
    userId = doc.id as string | number
    userRole = typeof doc.role === 'string' ? doc.role : 'viewer'
    userEmail = typeof doc.email === 'string' ? doc.email : email

    // Link Google ID if not set
    if (!doc.googleId) {
      try {
        await payloadClient.update({
          collection: 'users',
          id: userId,
          data: { googleId: googleSub } as Record<string, unknown>,
          overrideAccess: true,
        })
      } catch (e) {
        // Non-fatal — user can still sign in without the googleId being stored
        console.warn('[google-oauth] failed to update googleId', e)
      }
    }
  } else {
    // 4c. New user — create them
    // Generate a random password. Payload auth collections require one,
    // but this account can only be accessed via Google OAuth.
    const randomPassword = `g-${googleSub.slice(0, 12)}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`

    try {
      const created = await payloadClient.create({
        collection: 'users',
        data: {
          name: displayName,
          email,
          password: randomPassword,
          // role is set explicitly and also enforced by beforeChange hook
          role: 'viewer',
          googleId: googleSub,
        } as Record<string, unknown>,
        overrideAccess: true,
        depth: 0,
      }) as Record<string, unknown>
      userId = created.id as string | number
      userRole = 'viewer'
      userEmail = email
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e)
      console.error('[google-oauth] payload.create failed:', msg)

      // Race condition: another request created this user between our find and create
      if (msg.toLowerCase().includes('already') || msg.toLowerCase().includes('duplicate') || msg.toLowerCase().includes('registered')) {
        try {
          const retry = await payloadClient.find({
            collection: 'users',
            where: { email: { equals: email } },
            limit: 1,
            overrideAccess: true,
            depth: 0,
          })
          if (retry.docs.length > 0) {
            const doc = retry.docs[0] as Record<string, unknown>
            userId = doc.id as string | number
            userRole = typeof doc.role === 'string' ? doc.role : 'viewer'
            userEmail = typeof doc.email === 'string' ? doc.email : email
          } else {
            return signInError('user_lookup_failed', msg)
          }
        } catch (retryErr) {
          return signInError('user_lookup_failed', retryErr instanceof Error ? retryErr.message : String(retryErr))
        }
      } else {
        return signInError('user_lookup_failed', msg)
      }
    }
  }

  // ── 5. Mint Payload JWT ───────────────────────────────────────────────────
  let token: string
  let exp: number
  try {
    const minted = await mintPayloadToken({ id: userId!, email: userEmail, role: userRole, collection: 'users' })
    token = minted.token
    exp = minted.exp
  } catch (e) {
    console.error('[google-oauth] mintPayloadToken failed', e)
    return signInError('token_mint_failed')
  }

  // ── 6. Set cookie and redirect ────────────────────────────────────────────
  const destination = sanitizeReturnTo(returnTo ?? undefined) || '/settings'
  const response = NextResponse.redirect(new URL(destination, req.url))

  // Clear state cookie
  response.cookies.set('google_oauth_state', '', { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: 0 })

  // Set Payload auth cookie
  response.cookies.set('payload-token', token, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    expires: new Date(exp * 1000),
  })

  return response
}
