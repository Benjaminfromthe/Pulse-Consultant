/**
 * GET /api/auth/me
 *
 * Lightweight session check backed by Payload's verified `payload.auth()` path.
 * Returns a safe session user (including a deliverable profile-photo URL) or
 * `{ user: null }`.
 */
import { type NextRequest, NextResponse } from 'next/server'
import { getPayloadClient } from '@/lib/payload'
import { resolvePhoto } from '@/lib/photo'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest): Promise<NextResponse> {
  try {
    const payloadClient = await getPayloadClient()
    const { user } = await payloadClient.auth({ headers: req.headers })
    if (!user || (user.collection && user.collection !== 'users')) {
      return NextResponse.json(
        { user: null },
        { headers: { 'Cache-Control': 'no-store' } },
      )
    }

    const photo = await resolvePhoto(payloadClient, user.photo)
    return NextResponse.json(
      {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          phone: user.phone ?? null,
          role: user.role ?? 'viewer',
          photo,
          collection: 'users',
        },
      },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  } catch (err) {
    // The session check is intentionally non-fatal for the visitor, but the
    // failure must be visible in server logs instead of being swallowed.
    console.error('[auth/me] session lookup failed:', err)
    return NextResponse.json(
      { user: null },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  }
}
