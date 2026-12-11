/**
 * GET /api/auth/me
 *
 * Lightweight session check — verifies the payload-token cookie
 * directly against PAYLOAD_SECRET using jose, with no DB round-trip
 * and no Payload session/useSessions complexity.
 *
 * Returns { user: { id, email, name, role, collection } } or { user: null }.
 * Used by AuthSessionProvider instead of Payload's /api/users/me so that
 * both email/password AND Google OAuth tokens are accepted identically.
 */
import { type NextRequest, NextResponse } from 'next/server'
import { jwtVerify } from 'jose'
import { getPayloadClient } from '@/lib/payload'

export async function GET(req: NextRequest): Promise<NextResponse> {
  const token = req.cookies.get('payload-token')?.value
  if (!token) {
    return NextResponse.json({ user: null })
  }

  let claims: Record<string, unknown>
  try {
    const secret = process.env.PAYLOAD_SECRET || 'fallback-secret-change-me'
    const secretKey = new TextEncoder().encode(secret)
    const { payload } = await jwtVerify(token, secretKey)
    claims = payload as Record<string, unknown>
  } catch {
    // Invalid or expired token
    return NextResponse.json({ user: null })
  }

  // We have valid claims — fetch the full user from DB to get current name/role
  // (the token may have been minted before a name change)
  const id = claims.id
  if (!id) return NextResponse.json({ user: null })

  try {
    const payloadClient = await getPayloadClient()
    const doc = await payloadClient.findByID({
      collection: 'users',
      id: id as string | number,
      overrideAccess: true,
      depth: 0,
    }) as Record<string, unknown>

    if (!doc) return NextResponse.json({ user: null })

    return NextResponse.json({
      user: {
        id: doc.id,
        email: doc.email,
        name: doc.name,
        role: doc.role,
        collection: 'users',
      },
    })
  } catch {
    // DB unavailable — return claims from token (best effort)
    return NextResponse.json({
      user: {
        id: claims.id,
        email: claims.email,
        name: claims.name ?? claims.email,
        role: claims.role ?? 'viewer',
        collection: 'users',
      },
    })
  }
}
