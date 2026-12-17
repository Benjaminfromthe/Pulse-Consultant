/**
 * Safe, shareable helpers for the user's profile photo relationship.
 *
 * Payload stores `users.photo` as an ID at depth 0, while the UI needs a
 * deliverable CDN URL. These helpers normalize the relationship and resolve
 * the Media document's Cloudinary URL without exposing any other user data.
 */
import type { getPayloadClient } from './payload'

type PayloadClient = Awaited<ReturnType<typeof getPayloadClient>>

export type SafePhoto = {
  id: string | number
  url?: string
  alt?: string
} | null

/** Single source of truth for avatar uploads, shared by client and API route. */
export const PHOTO_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
] as const

export type PhotoMimeType = (typeof PHOTO_MIME_TYPES)[number]

export const MAX_PHOTO_BYTES = 5 * 1024 * 1024
export const PHOTO_ACCEPT = PHOTO_MIME_TYPES.join(',')

export function isPhotoMime(value: string): value is PhotoMimeType {
  return (PHOTO_MIME_TYPES as readonly string[]).includes(value.toLowerCase())
}

/** Strip a Media relationship down to the fields the browser may see. */
export function toSafePhoto(value: unknown): SafePhoto {
  if (typeof value === 'string' || typeof value === 'number') return { id: value }
  if (!value || typeof value !== 'object') return null

  const record = value as Record<string, unknown>
  if (record.id === undefined || record.id === null) return null
  const id = record.id as string | number
  const url = typeof record.url === 'string' && record.url ? record.url : undefined
  const alt = typeof record.alt === 'string' && record.alt ? record.alt : undefined
  return { id, ...(url ? { url } : {}), ...(alt ? { alt } : {}) }
}

/** Prefer the stored CDN URL, then fall back to a deterministic Cloudinary URL. */
export function mediaUrl(doc: Record<string, unknown>): string {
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

/**
 * Resolve the Cloudinary URL for a photo that only arrived as a relationship
 * ID. Best effort: a missing Media row never breaks the session response.
 */
export async function resolvePhoto(
  payload: PayloadClient,
  value: unknown,
): Promise<SafePhoto> {
  const photo = toSafePhoto(value)
  if (!photo || photo.url) return photo

  try {
    const media = await payload.findByID({
      collection: 'media',
      id: photo.id,
      depth: 0,
      overrideAccess: true,
    })
    const record = media as unknown as Record<string, unknown>
    const url = typeof record.url === 'string' && record.url ? record.url : undefined
    return { ...photo, ...(url ? { url } : {}) }
  } catch {
    return photo
  }
}
