import type { CollectionConfig } from 'payload'
import { isSuperAdmin } from '../lib/access'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: { useAsTitle: 'email' },
  auth: {
    cookies: {
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Lax',
    },
    // Disable sessions so the JWT is self-contained and no sid lookup
    // is required. This means our manually-minted Google OAuth tokens
    // are accepted by Payload's JWT strategy without a DB session check.
    useSessions: false,
  },
  access: {
    // Unauthenticated self-registration and Google OAuth create viewer accounts.
    // Authenticated users cannot create privileged accounts for themselves.
    create: ({ req }) => {
      if (!req.user) return true
      return (req.user as { role?: string }).role === 'super-admin'
    },
    // Never expose other users' profiles; only self or super-admin can read.
    read: ({ req, id }) => {
      const user = req.user as { id?: string | number; role?: string } | null
      if (!user) return false
      if (user.role === 'super-admin') return true
      if (id !== undefined) return String(user.id) === String(id)
      return { id: { equals: user.id } }
    },
    // Self-or-super-admin update only (prevents cross-user password/email takeover).
    update: ({ req, id }) =>
      Boolean(
        req.user &&
          (String(req.user.id) === String(id) ||
            (req.user as { role?: string }).role === 'super-admin'),
      ),
    delete: isSuperAdmin,
  },
  hooks: {
    beforeChange: [
      ({ data, operation, req }) => {
        if (operation === 'create') {
          const record = data as Record<string, unknown>
          const reqRole = (req.user as { role?: string } | null)?.role
          // Only an existing super-admin may choose a privileged role.
          if (reqRole !== 'super-admin') record.role = 'viewer'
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
      defaultValue: 'viewer',
      required: true,
      saveToJWT: true,
      access: {
        create: ({ req }) => (req.user as { role?: string } | null)?.role === 'super-admin',
        update: ({ req }) => (req.user as { role?: string } | null)?.role === 'super-admin',
      },
    },
    // NOTE: googleId field removed — the column does not exist in the current
    // Supabase schema. Adding it back requires PAYLOAD_DB_PUSH=true or a migration.
    // Google OAuth works without it; account linking by email is sufficient.
  ],
}
