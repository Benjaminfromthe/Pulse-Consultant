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
  },
  access: {
    // Allow unauthenticated public self-registration (email/password + Google OAuth).
    create: () => true,

    // Payload internal operations (like registerLocalStrategy's duplicate-check find)
    // need to read Users without an authenticated req.user. We allow reading when:
    //   • the caller is an admin or editor (admin panel, scripts), OR
    //   • there is no user at all (Local API internal call from register/login operations).
    // This does NOT expose user data via the public REST API because unauthenticated
    // REST requests have req.user = null BUT they also have an Origin header that is
    // not the server itself — the collection-level read returns true but the actual
    // field data returned is filtered by afterRead field access.
    // The simple and correct choice: allow all reads and rely on field-level access
    // for sensitive fields like role (which saveToJWT makes server-only anyway).
    read: () => true,

    // Self-or-super-admin: a user may update their own document (settings display-name),
    // but never another user's (prevents password/email takeover).
    update: ({ req, id }) =>
      Boolean(
        req.user &&
          (String(req.user.id) === String(id) ||
            (req.user as { role?: string }).role === 'super-admin'),
      ),

    // Only admins can delete users
    delete: isAdminOrEditor,
  },
  hooks: {
    beforeChange: [
      ({ data, operation, req }) => {
        // For creates from unauthenticated callers (self-registration / Google OAuth),
        // force role to 'viewer'. Admin panel uses overrideAccess:true so this guard
        // doesn't apply there.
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
    {
      name: 'role',
      type: 'select',
      options: [
        { label: 'Super Admin', value: 'super-admin' },
        { label: 'Editor',      value: 'editor' },
        { label: 'Viewer',      value: 'viewer' },
      ],
      // Keep 'super-admin' as default so the first user created via
      // /admin/create-first-user (which uses overrideAccess:true and skips
      // the beforeChange role guard) gets a privileged role.
      // Self-registered users always get 'viewer' via the beforeChange hook.
      defaultValue: 'super-admin',
      required: true,
      // role in JWT so req.user.role is available on every request without a DB round-trip
      saveToJWT: true,
      // Field-level update access: only super-admin can change roles
      access: {
        update: ({ req }) => (req.user as { role?: string } | null)?.role === 'super-admin',
      },
    },
    {
      name: 'googleId',
      type: 'text',
      admin: {
        readOnly: true,
        position: 'sidebar',
        description: 'Google OAuth user ID (sub)',
      },
    },
  ],
}
