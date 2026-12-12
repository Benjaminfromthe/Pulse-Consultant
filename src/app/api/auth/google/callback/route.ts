/**
 * GET /api/auth/google/callback
 *
 * Google OAuth callback: verified identity, email linking, viewer creation,
 * Payload session, safe returnTo, graceful errors, and cookie cleanup.
 */
import { randomBytes } from 'crypto'
import { type NextRequest, NextResponse } from 'next/server'
import { createRemoteJWKSet, jwtVerify, SignJWT } from 'jose'
import { getPayloadClient } from '@/lib/payload'
import { sanitizeReturnTo } from '@/lib/returnTo'

const JWT_AUTH_VERSION = 1
const GOOGLE_ISSUERS = ['https://accounts.google.com', 'accounts.google.com']
const GOOGLE_JWKS = createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'))
const PAYLOAD_TOKEN_EXPIRATION = 7200
const secureCookies = process.env.NODE_ENV === 'production'
const KNOWN_GOOGLE_ERRORS = new Set([
  'access_denied',
  'invalid_request',
  'invalid_client',
  'invalid_grant',
  'invalid_scope',
  'server_error',
  'temporarily_unavailable',
  'unauthorized_client',
  'unsupported_response_type',
  'admin_policy_enforced',
  'org_internal',
])

async function mintPayloadToken(user: {
  id: string | number
  email: string
  role?: string
  collection: string
}): Promise<{ token: string; exp: number }> {
  const secret = process.env.PAYLOAD_SECRET || 'fallback-secret-change-me'
  const secretKey = new TextEncoder().encode(secret)
  const issuedAt = Math.floor(Date.now() / 1000)
  const exp = issuedAt + PAYLOAD_TOKEN_EXPIRATION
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

function isDuplicateError(err: unknown): boolean {
  if (!(err instanceof Error)) return false
  const msg = err.message.toLowerCase()
  return msg.includes('already') || msg.includes('duplicate') || msg.includes('registered')
}

export async function GET(req: NextRequest): Promise<NextResponse> {
  const redirectUri = new URL('/api/auth/google/callback', req.url).toString()
  const rawReturnTo = req.cookies.get('google_oauth_return_to')?.value ?? ''
  const returnTo = sanitizeReturnTo(rawReturnTo || undefined) || '/'

  const clearOAuthCookies = (response: NextResponse): NextResponse => {
    for (const name of ['google_oauth_state', 'google_oauth_return_to']) {
      response.cookies.set(name, '', {
        httpOnly: true,
        secure: secureCookies,
        sameSite: 'lax',
        path: '/',
        maxAge: 0,
        expires: new Date(0),
      })
    }
    return response
  }

  const signInError = (code: string): NextResponse => {
    const url = new URL('/sign-in', req.url)
    url.searchParams.set('error', code)
    url.searchParams.set('returnTo', returnTo)
    console.error(`[google-oauth] ${code}`)
    return clearOAuthCookies(NextResponse.redirect(url))
  }

  // ── 1. Verify CSRF state ──────────────────────────────────────────────────
  const urlState = req.nextUrl.searchParams.get('state') ?? ''
  const cookieState = req.cookies.get('google_oauth_state')?.value ?? ''
  const code = req.nextUrl.searchParams.get('code') ?? ''
  const oauthError = req.nextUrl.searchParams.get('error')

  if (oauthError) return signInError(KNOWN_GOOGLE_ERRORS.has(oauthError) ? oauthError : 'oauth_error')
  if (!urlState || !cookieState || urlState !== cookieState || !code) return signInError('invalid_state')

  const clientId = process.env.GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET
  if (!clientId || !clientSecret) return signInError('oauth_not_configured')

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
      cache: 'no-store',
    })
    if (!tokenRes.ok) return signInError('token_exchange_failed')
    const json = (await tokenRes.json()) as Record<string, unknown>
    if (typeof json.id_token !== 'string') return signInError('no_id_token')
    idToken = json.id_token
  } catch {
    return signInError('network_error')
  }

  // ── 3. Verify Google's signed identity token ──────────────────────────────
  let claims: Record<string, unknown>
  try {
    const verified = await jwtVerify(idToken, GOOGLE_JWKS, {
      issuer: GOOGLE_ISSUERS,
      audience: clientId,
    })
    claims = verified.payload as Record<string, unknown>
  } catch {
    return signInError('invalid_id_token')
  }

  const googleSub = typeof claims.sub === 'string' ? claims.sub : ''
  const email = (typeof claims.email === 'string' ? claims.email : '').toLowerCase().trim()
  const emailVerified = claims.email_verified === true || claims.email_verified === 'true'
  const name = (
    (typeof claims.name === 'string' && claims.name.trim()) ||
    (typeof claims.given_name === 'string' && claims.given_name.trim()) ||
    email.split('@')[0] ||
    'User'
  )

  if (!email || !googleSub) return signInError('missing_email')
  if (!emailVerified) return signInError('email_not_verified')

  // ── 4. Find or create Payload user ────────────────────────────────────────
  let payloadClient: Awaited<ReturnType<typeof getPayloadClient>>
  try {
    payloadClient = await getPayloadClient()
  } catch {
    return signInError('db_unavailable')
  }

  let userId: string | number
  let userRole = 'viewer'
  let userEmail = email

  async function findExistingUser(): Promise<Record<string, unknown> | null> {
    const result = await payloadClient.find({
      collection: 'users',
      where: { email: { equals: email } },
      limit: 1,
      overrideAccess: true,
      depth: 0,
    })
    return (result.docs[0] as Record<string, unknown> | undefined) ?? null
  }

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
  } catch {
    return signInError('user_lookup_failed')
  }

  if (existingDocs.length > 0) {
    const doc = existingDocs[0]
    userId = doc.id as string | number
    userRole = typeof doc.role === 'string' ? doc.role : 'viewer'
    userEmail = typeof doc.email === 'string' ? doc.email : email
  } else {
    // Google-created accounts receive only the non-privileged viewer role.
    const password = randomBytes(32).toString('base64url')
    try {
      const created = await payloadClient.create({
        collection: 'users',
        data: { name, email, password, role: 'viewer' } as Record<string, unknown>,
        overrideAccess: true,
        depth: 0,
      }) as Record<string, unknown>
      userId = created.id as string | number
      userRole = 'viewer'
      userEmail = email
    } catch (e) {
      if (isDuplicateError(e)) {
        // A concurrent request created the account between find + create.
        try {
          const retry = await findExistingUser()
          if (!retry) return signInError('user_lookup_failed')
          userId = retry.id as string | number
          userRole = typeof retry.role === 'string' ? retry.role : 'viewer'
          userEmail = typeof retry.email === 'string' ? retry.email : email
        } catch {
          return signInError('user_lookup_failed')
        }
      } else {
        return signInError('user_lookup_failed')
      }
    }
  }

  // ── 5. Mint Payload JWT ───────────────────────────────────────────────────
  let token: string
  let exp: number
  try {
    const minted = await mintPayloadToken({ id: userId, email: userEmail, role: userRole, collection: 'users' })
    token = minted.token
    exp   = minted.exp
  } catch {
    return signInError('token_mint_failed')
  }

  // ── 6. Set cookies and redirect ───────────────────────────────────────────
  const response = NextResponse.redirect(new URL(returnTo, req.url))
  clearOAuthCookies(response)
  response.cookies.set('payload-token', token, {
    httpOnly: true,
    secure: secureCookies,
    sameSite: 'lax',
    path: '/',
    expires: new Date(exp * 1000),
  })

  return response
}
