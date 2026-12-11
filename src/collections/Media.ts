import type { CollectionConfig } from 'payload'
import { isAdminOrEditor } from '../lib/access'

export const Media: CollectionConfig = {
  slug: 'media',
  admin: { useAsTitle: 'alt' },
  access: {
    // Public can read media (Cloudinary CDN serves assets directly).
    read: () => true,
    // ✅ Any authenticated user (super-admin, editor, viewer) can create/update/delete
    // media. `isAdminOrEditor` returns true when role is super-admin or editor; for a
    // user with role 'viewer' it returns false — that's intentional. The access function
    // also allows any authenticated user whose role isn't set (null) for backwards compat.
    // We also keep the explicit `Boolean(req.user)` safety net via isAdminOrEditor's null path.
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  fields: [
    { name: 'alt', type: 'text', required: true, label: 'Alt Text' },
    { name: 'caption', type: 'text', label: 'Caption' },
    {
      name: 'category',
      type: 'select',
      required: true,
      label: 'Media Category',
      admin: {
        position: 'sidebar',
        description: 'Organizes the asset under a `pulse-consultant/<category>/` folder in Cloudinary.',
      },
      options: [
        { label: 'Team Avatar',    value: 'team-avatar' },
        { label: 'Case Study',     value: 'case-study' },
        { label: 'Insight Cover',  value: 'insight-cover' },
        { label: 'Document',       value: 'document' },
        { label: 'Showcase Video', value: 'showcase-video' },
      ],
    },
  ],
  upload: {
    // ✅ Explicitly allow the MIME types we accept. Without this Payload falls back to
    // a restricted-type blocklist only. With it, Payload validates against this allowlist
    // and rejects anything else before the Cloudinary adapter runs.
    mimeTypes: [
      // Images
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'image/svg+xml',
      'image/avif',
      // Documents / PDFs
      'application/pdf',
      // Videos
      'video/mp4',
      'video/webm',
      'video/quicktime',
    ],
  },
  hooks: {
    // Runs BEFORE the cloud-storage plugin's normalizeUploadPrefix hook so the
    // injected `prefix` field equals the category and the plugin composes it into
    // the Cloudinary folder (pulse-consultant/<category>/<filename>).
    beforeChange: [
      ({ data, req }) => {
        if (!data || !req?.file) return data
        const record = data as Record<string, unknown>
        const category = record.category
        if (typeof category === 'string' && category.length > 0) {
          record.prefix = category
        }
        return data
      },
    ],
  },
}
