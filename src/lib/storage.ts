/**
 * Cloudinary storage adapter for Payload CMS 3.x `@payloadcms/plugin-cloud-storage`.
 *
 * Architecture: Supabase PostgreSQL holds ONLY lightweight structured data
 * (services, sectors, case-study text, team info, insights text, inquiries).
 * ALL unstructured binary media (images, videos, downloadable PDFs/raw) are
 * offloaded to Cloudinary's CDN. `disableLocalStorage: true`, nothing is written
 * to the local filesystem, and Supabase Storage / `@payloadcms/storage-s3` is
 * removed — Supabase is used solely for PostgreSQL (`DATABASE_URL`/`DIRECT_URL`).
 */
import { cloudStoragePlugin } from '@payloadcms/plugin-cloud-storage'
import type {
  Adapter,
  GeneratedAdapter,
  GenerateURL,
  HandleDelete,
  HandleUpload,
  StaticHandler,
} from '@payloadcms/plugin-cloud-storage/types'
import { v2 as cloudinary } from 'cloudinary'

/** Organized Cloudinary folder root. Everything lands under `pulse-consultant/...`. */
const FOLDER_ROOT = 'pulse-consultant'

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || '',
  api_key: process.env.CLOUDINARY_API_KEY || '',
  api_secret: process.env.CLOUDINARY_API_SECRET || '',
  secure: true,
})

type CloudinaryResourceType = 'image' | 'video' | 'raw'

/** Map MIME → Cloudinary destroy `resource_type`. Upload itself uses `resource_type: 'auto'`. */
function resourceTypeForMime(mimeType: string | undefined): CloudinaryResourceType {
  if (!mimeType) return 'raw'
  if (mimeType.startsWith('image/')) return 'image'
  if (mimeType.startsWith('video/')) return 'video'
  return 'raw'
}

/** Infer stored Cloudinary `resource_type` from a `secure_url`. */
function resourceTypeFromUrl(url: string | undefined): CloudinaryResourceType {
  if (!url) return 'image'
  if (/\/video\/upload\//.test(url)) return 'video'
  if (/\/raw\/upload\//.test(url)) return 'raw'
  return 'image'
}

function folderFor(prefix: string | undefined): string {
  // `prefix` is set by the Media.beforeChange hook to the document's `category`
  // (e.g. 'document', 'team-avatar'). The plugin's normalizeUploadPrefix hook
  // then writes the same value back as `data.prefix`. Using ONLY prefix here
  // prevents the double-nesting that occurred when both prefix AND category were
  // joined: `pulse-consultant/document/document/` → `pulse-consultant/document/`
  return [FOLDER_ROOT, prefix].filter(Boolean).join('/')
}

const handleUpload: HandleUpload = async ({ file, data }) => {
  const docPrefix = typeof data?.prefix === 'string' ? data.prefix : undefined
  const folder = folderFor(docPrefix)

  const buffer = file.buffer
  if (!buffer) throw new Error(`Cloudinary handleUpload: no buffer for ${file.filename}`)

  const result = await new Promise<Record<string, any>>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'auto', // images, videos, raw/PDF — Cloudinary picks the right pipeline
        use_filename: true,
        unique_filename: true,
        overwrite: false,
        invalidate: true,
        // keep PDFs/raw documents deliverable; delivery also requires
        // Cloudinary Dashboard → Settings → Security → "Allow delivery of PDF and ZIP files"
      },
      (error, res) => (error ? reject(error) : resolve((res ?? {}) as Record<string, any>)),
    )
    stream.end(buffer)
  })

  const secureUrl = typeof result.secure_url === 'string' ? result.secure_url : ''
  const publicId = typeof result.public_id === 'string' ? result.public_id : ''
  const resourceType = (result.resource_type as CloudinaryResourceType) || resourceTypeForMime(file.mimeType)

  return {
    // Payload FileData.url → direct Cloudinary CDN URL
    url: secureUrl,
    // keep original filename for reference; `public_id` is the Cloudinary key
    filename: file.filename,
    cloudinaryPublicId: publicId,
    cloudinarySecureUrl: secureUrl,
    cloudinaryResourceType: resourceType,
  }
}

const handleDelete: HandleDelete = async ({ doc }) => {
  const record = doc as unknown as Record<string, unknown>
  const publicId =
    typeof record.cloudinaryPublicId === 'string' && record.cloudinaryPublicId
      ? record.cloudinaryPublicId
      : undefined

  if (!publicId) return

  const resourceType =
    (typeof record.cloudinaryResourceType === 'string' ? (record.cloudinaryResourceType as CloudinaryResourceType) : undefined) ||
    resourceTypeFromUrl(typeof record.url === 'string' ? record.url : undefined)

  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType, invalidate: true })
  } catch {
    // Deletion in Payload should not hard-fail if the asset is already gone in Cloudinary.
  }
}

const generateURL: GenerateURL = ({ data, filename }) => {
  const record = (data ?? {}) as Record<string, unknown>
  // Prefer the stored Cloudinary secure_url captured at upload time.
  if (typeof record.url === 'string' && record.url) return record.url
  if (typeof record.cloudinarySecureUrl === 'string' && record.cloudinarySecureUrl) {
    return record.cloudinarySecureUrl
  }
  // Reconstruct a Cloudinary CDN URL as a last resort.
  const cloud = process.env.CLOUDINARY_CLOUD_NAME
  const publicId = typeof record.cloudinaryPublicId === 'string' ? record.cloudinaryPublicId : ''
  if (cloud && publicId) {
    const rt = resourceTypeFromUrl(typeof record.url === 'string' ? record.url : undefined)
    return `https://res.cloudinary.com/${cloud}/${rt}/upload/${publicId}`
  }
  return filename ?? ''
}

const staticHandler: StaticHandler = async () => {
  // Files are served directly from Cloudinary CDN via `generateURL`; Payload proxy is disabled.
  return new Response(null, { status: 404 })
}

/** Custom Cloudinary adapter factory for `cloudStoragePlugin`. */
export const cloudinaryAdapter: Adapter = ({ prefix }) => {
  const generated: GeneratedAdapter = {
    name: 'cloudinary',
    handleUpload,
    handleDelete,
    generateURL,
    staticHandler,
    fields: [
      {
        name: 'cloudinaryPublicId',
        type: 'text',
        admin: { readOnly: true, description: 'Cloudinary `public_id`.', condition: () => false },
      },
      {
        name: 'cloudinarySecureUrl',
        type: 'text',
        admin: { readOnly: true, description: 'Cloudinary `secure_url`.', condition: () => false },
      },
      {
        name: 'cloudinaryResourceType',
        type: 'text',
        admin: { readOnly: true, description: 'Cloudinary `resource_type`.', condition: () => false },
      },
    ],
  }
  void prefix
  return generated
}

/**
 * Payload `cloudStoragePlugin` instance. `disableLocalStorage: true`; `prefix` is folded
 * into the Cloudinary folder alongside `pulse-consultant/` + the Media `category`.
 */
export const cloudinaryMediaStorage = cloudStoragePlugin({
  alwaysInsertFields: true,
  enabled: true,
  collections: {
    media: {
      adapter: cloudinaryAdapter,
      disableLocalStorage: true,
      disablePayloadAccessControl: true,
      prefix: '',
    },
  },
})
