import type { CollectionConfig } from 'payload'
import { isAdminOrEditor } from '../lib/access'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: { useAsTitle: 'email' },
  auth: {
    cookies: {
      secure: true,
      sameSite: 'Lax',
    },
    // Disable sessions so the JWT is self-contained and no sid lookup
    // is required. This means our manually-minted Google OAuth tokens
    // are accepted by Payload's JWT strategy without a DB session check.
    useSessions: false,
  },
  access: {
    // Allow unauthenticated public self-registration (email/password + Google OAuth).
    create: () => true,
    // Allow reads so Payload's internal registerLocalStrategy duplicate-check
    // (which calls payload.find without overrideAccess) succeeds.
    read: () => true,
    // Self-or-super-admin update only (prevents cross-user password/email takeover).
    update: ({ req, id }) =>
      Boolean(
        req.user &&
          (String(req.user.id) === String(id) ||
            (req.user as { role?: string }).role === 'super-admin'),
      ),
    delete: isAdminOrEditor,
  },
  hooks: {
    beforeChange: [
      ({ data, operation, req }) => {
        // Force role='viewer' for unauthenticated self-registration and Google OAuth.
        if (operation === 'create' && !req.user) {
          const record = data as Record<string, unknown>
          record.role = 'viewer'
          return record
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'photo', type: 'upload', relationTo: 'media', label: 'Profile picture' },
    { name: 'phone', type: 'text', label: 'Phone number' },
    {
      name: 'role',
      type: 'select',
      options: [
        { label: 'Super Admin', value: 'super-admin' },
        { label: 'Editor',      value: 'editor' },
        { label: 'Viewer',      value: 'viewer' },
      ],
      defaultValue: 'super-admin',
      required: true,
      saveToJWT: true,
      access: {
        update: ({ req }) => (req.user as { role?: string } | null)?.role === 'super-admin',
      },
    },
    // NOTE: googleId field removed — the column does not exist in the current
    // Supabase schema. Adding it back requires PAYLOAD_DB_PUSH=true or a migration.
    // Google OAuth works without it; account linking by email is sufficient.
  ],
}
