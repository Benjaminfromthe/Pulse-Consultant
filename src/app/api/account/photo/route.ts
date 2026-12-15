/**
 * Profile photo upload/removal for the signed-in user.
 *
 * Why this endpoint exists:
 *  - The browser used to POST directly to Payload's REST `/api/media`, where
 *    `Media.create = isAdminOrEditor` rejects `viewer` accounts (403).
 *  - It also relied on a second REST PATCH to attach the media ID, which
 *    surfaced generic errors and lost the Cloudinary URL on the session.
 *
 * Here we authenticate with the existing Payload cookie, validate the image,
 * and use Payload's LOCAL API (`overrideAccess: true`) so the Cloudinary
 * storage plugin handles the binary. Nothing is written to the local
 * filesystem (`disableLocalStorage: true`), so this works on Vercel.
 *
 * Required server env vars: CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY,
 * CLOUDINARY_API_SECRET (see src/lib/storage.ts).
 */
import { type NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/app/actions/auth'
import { getPayloadClient } from '@/lib/payload'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
])
const MAX_BYTES = 5 * 1024 * 1024

function json(body: Record<string, unknown>, status = 200): NextResponse {
  return NextResponse.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  })
}

function cloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
      process.env.CLOUDINARY_API_KEY?.trim() &&
      process.env.CLOUDINARY_API_SECRET?.trim(),
  )
}

/** Cheap magic-byte check so a renamed non-image cannot pass MIME validation. */
function hasImageSignature(mime: string, bytes: Uint8Array): boolean {
  const text = (from: number, to: number) =>
    String.fromCharCode(...Array.from(bytes.subarray(from, to)))

  if (mime === 'image/jpeg') return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
  if (mime === 'image/png') return text(0, 4) === '\u0089PNG'
  if (mime === 'image/webp') return text(0, 4) === 'RIFF' && text(8, 12) === 'WEBP'
  if (mime === 'image/gif') return text(0, 3) === 'GIF'
  if (mime === 'image/avif') return text(4, 8) === 'ftyp' && /^(avif|avis)/.test(text(8, 12))
  return false
}

function cleanFilename(name: unknown): string {
  const base = typeof name === 'string' && name.trim() ? name.trim() : 'profile-photo'
  return base.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80)
}

function mediaUrl(doc: Record<string, unknown>): string {
  for (const key of ['url', 'cloudinarySecureUrl']) {
    const value = doc[key]
    if (typeof value === 'string' && value) return value
  }
  const cloud = process.env.CLOUDINARY_CLOUD_NAME?.trim()
  const publicId = typeof doc.cloudinaryPublicId === 'string' ? doc.cloudinaryPublicId : ''
  if (cloud && publicId) {
    const type = typeof doc.cloudinaryResourceType === 'string' ? doc.cloudinaryResourceType : 'image'
    return `https://res.cloudinary.com/${cloud}/${type}/upload/${publicId}`
  }
  return ''
}

type ProfileUser = {
  id?: string | number
  name?: string
  email?: string
  photo?: { id?: string | number } | null
}

async function removeOldAvatar(
  payload: Awaited<ReturnType<typeof getPayloadClient>>,
  photoId: string | number | undefined,
  keepId: string | number,
): Promise<void> {
  if (photoId === undefined || photoId === null || String(photoId) === String(keepId)) return
  try {
    const previous = (await payload.findByID({
      collection: 'media',
      id: photoId,
      depth: 0,
      overrideAccess: true,
    })) as unknown as Record<string, unknown>
    // Only clean up assets we created for avatars, never arbitrary media.
    if (previous.category === 'team-avatar') {
      await payload.delete({ collection: 'media', id: photoId, overrideAccess: true })
    }
  } catch {
    // Orphaned Cloudinary assets are harmless; never fail the profile update.
  }
}

/** POST /api/account/photo — multipart form data with a `file` field. */
export async function POST(req: NextRequest): Promise<NextResponse> {
  const user = (await getCurrentUser()) as ProfileUser | null
  if (!user?.id) return json({ message: 'Please sign in to upload a profile photo.' }, 401)
  if (!cloudinaryConfigured()) {
    return json(
      { message: 'Photo uploads are not configured on this server. Please try again later.' },
      503,
    )
  }

  let form: FormData
  try {
    form = await req.formData()
  } catch {
    return json({ message: 'The photo could not be read. Please choose the file again.' }, 400)
  }

  const entry = form.get('file')
  if (!entry || typeof entry === 'string' || typeof entry.arrayBuffer !== 'function') {
    return json({ message: 'Choose an image file to upload.' }, 400)
  }
  const file = entry as File
  const mime = (file.type || '').toLowerCase()
  if (!ALLOWED_TYPES.has(mime)) {
    return json({ message: 'Please choose a JPG, PNG, WebP, GIF, or AVIF image.' }, 400)
  }
  if (!file.size || file.size > MAX_BYTES) {
    return json({ message: 'Please choose an image smaller than 5 MB.' }, 400)
  }

  let bytes: Uint8Array
  try {
    bytes = new Uint8Array(await file.arrayBuffer())
  } catch {
    return json({ message: 'The image could not be read. Please try another file.' }, 400)
  }
  if (!hasImageSignature(mime, bytes)) {
    return json({ message: 'That file is not a valid image. Please choose a different file.' }, 400)
  }

  let payload: Awaited<ReturnType<typeof getPayloadClient>>
  try {
    payload = await getPayloadClient()
  } catch {
    return json({ message: 'The service is unavailable. Please try again.' }, 503)
  }

  let mediaId: string | number
  let url: string
  try {
    const media = (await payload.create({
      collection: 'media',
      data: {
        alt: `Profile photo for ${user.name || user.email || 'user'}`,
        category: 'team-avatar',
      },
      file: {
        data: Buffer.from(bytes),
        mimetype: mime,
        name: cleanFilename(file.name),
        size: file.size,
      },
      overrideAccess: true,
      depth: 0,
    })) as unknown as Record<string, unknown>
    mediaId = media.id as string | number
    url = mediaUrl(media)
  } catch (err) {
    console.error('[avatar] Cloudinary upload failed:', err instanceof Error ? err.message : err)
    return json(
      { message: 'The photo could not be uploaded to storage. Please try again.' },
      502,
    )
  }

  try {
    await payload.update({
      collection: 'users',
      id: user.id,
      data: { photo: mediaId },
      overrideAccess: true,
      depth: 0,
    })
  } catch (err) {
    console.error('[avatar] Could not save photo to user:', err instanceof Error ? err.message : err)
    try {
      await payload.delete({ collection: 'media', id: mediaId, overrideAccess: true })
    } catch {
      // best-effort rollback
    }
    return json(
      { message: 'The photo uploaded but could not be saved to your profile. Please try again.' },
      502,
    )
  }

  await removeOldAvatar(payload, user.photo?.id, mediaId)
  return json({
    message: 'Profile picture updated.',
    photo: { id: String(mediaId), url },
  })
}

/** DELETE /api/account/photo — unlink the current avatar (own account only). */
export async function DELETE(): Promise<NextResponse> {
  const user = (await getCurrentUser()) as ProfileUser | null
  if (!user?.id) return json({ message: 'Please sign in to change your profile photo.' }, 401)

  try {
    const payload = await getPayloadClient()
    await payload.update({
      collection: 'users',
      id: user.id,
      data: { photo: null },
      overrideAccess: true,
      depth: 0,
    })
    await removeOldAvatar(payload, user.photo?.id, '')
  } catch (err) {
    console.error('[avatar] Could not remove photo:', err instanceof Error ? err.message : err)
    return json({ message: 'Could not remove your profile picture. Please try again.' }, 502)
  }

  return json({ message: 'Profile picture removed.', photo: null })
}
