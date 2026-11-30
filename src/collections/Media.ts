import type { CollectionConfig } from 'payload'
import { isAdminOrEditor } from '../lib/access'

export const Media: CollectionConfig = {
  slug: 'media',
  admin: { useAsTitle: 'alt' },
  access: {
    // Public can read media (Cloudinary CDN); any authenticated user can manage it.
    // No custom admin components; @payloadcms/plugin-cloud-storage disables payload access control for storage.
    read: () => true,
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
        { label: 'Team Avatar', value: 'team-avatar' },
        { label: 'Case Study', value: 'case-study' },
        { label: 'Insight Cover', value: 'insight-cover' },
        { label: 'Document', value: 'document' },
      ],
    },
  ],
  upload: true,
  hooks: {
    // Runs BEFORE the cloud-storage plugin's normalizeUploadPrefix hook (the plugin spreads
    // existing collection hooks first), so the injected `prefix` field becomes the category
    // and the plugin composes it into the Cloudinary folder. Guarded: only on real uploads.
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

