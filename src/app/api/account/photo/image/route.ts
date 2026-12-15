/**
 * GET /api/account/photo/image
 *
 * Same-origin proxy for the signed-in user's current profile photo.
 * The viewer and the canvas-based editor load this URL instead of the raw
 * Cloudinary CDN URL, so the drawn image is never cross-origin and
 * `canvas.toBlob()` can never throw a security/taint error.
 *
 * No user-supplied URLs are accepted — only the authenticated user's own
 * Media relationship is ever fetched.
 */
import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/app/actions/auth'
import { getPayloadClient } from '@/lib/payload'
import { mediaUrl } from '@/lib/photo'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function json(message: string, status: number): NextResponse {
  return NextResponse.json(
    { message },
    { status, headers: { 'Cache-Control': 'no-store' } },
  )
}

export async function GET(): Promise<NextResponse> {
  const user = await getCurrentUser()
  if (!user?.id) return json('Please sign in to view your profile photo.', 401)

  const photo = user.photo as { id?: string | number; url?: string } | null
  if (!photo?.id && !photo?.url) return json('No profile picture is set.', 404)

  let url = photo?.url || ''
  if (!url && photo?.id !== undefined) {
    try {
      const payload = await getPayloadClient()
      const media = await payload.findByID({
        collection: 'media',
        id: photo.id,
        depth: 0,
        overrideAccess: true,
      })
      url = mediaUrl(media as unknown as Record<string, unknown>)
    } catch {
      // Fall through to the explicit error below.
    }
  }
  if (!url) return json('Your profile photo is no longer available.', 404)

  try {
    const upstream = await fetch(url, { cache: 'no-store' })
    if (!upstream.ok) return json('Your profile photo could not be loaded.', 502)

    const type = (upstream.headers.get('content-type') || 'image/jpeg').split(';')[0]
    if (!type.startsWith('image/')) return json('Your profile photo is not a valid image.', 502)

    const bytes = await upstream.arrayBuffer()
    return new NextResponse(new Uint8Array(bytes), {
      status: 200,
      headers: {
        'Content-Type': type,
        'Content-Length': String(bytes.byteLength),
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch {
    return json('Your profile photo could not be loaded. Please try again.', 502)
  }
}
