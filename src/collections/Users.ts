import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: { useAsTitle: 'email' },
  auth: {
    // On Vercel (HTTPS) the browser must be willing to send the auth cookie back.
    // `secure: true` marks it Secure so it is included on HTTPS requests.
    cookies: {
      secure: true,
      sameSite: 'Lax',
    },
  },
  access: {
    // Allow unauthenticated public self-registration.
    // The beforeChange hook enforces role = 'viewer' for all unauthenticated creates.
    create: () => true,
    // Self-or-super-admin only: an authenticated user may update their own
    // document (settings display-name save), but never another user's —
    // otherwise any viewer could reset a super-admin's password/email.
    update: ({ req, id }) =>
      Boolean(
        req.user &&
          (String(req.user.id) === String(id) ||
            (req.user as { role?: string }).role === 'super-admin'),
      ),
  },
  hooks: {
    beforeChange: [
      ({ data, operation, req }) => {
        // For creates from unauthenticated callers (self-registration / Google OAuth callback
        // that doesn't use overrideAccess), force role to 'viewer'.
        // Payload admin panel and scripts use Local API with overrideAccess, which bypasses
        // this hook's data mutation but still runs the hook — we guard on `req.user` and
        // the custom `_googleOAuth` flag set by our callback route for Google-created users.
        if (operation === 'create' && !req.user) {
          const record = data as Record<string, unknown>
          // Always default to viewer for public registration.
          // Google OAuth callback sets role = 'viewer' explicitly anyway.
          if (record.role !== 'viewer') {
            record.role = 'viewer'
          }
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
      // Field-level access prevents viewer/editor self-escalation. Only super-admin can assign roles.
      access: {
        create: ({ req }) => !req.user || (req.user as { role?: string }).role === 'super-admin',
        update: ({ req }) => (req.user as { role?: string } | null)?.role === 'super-admin',
      },
      options: [
        { label: 'Super Admin', value: 'super-admin' },
        { label: 'Editor',      value: 'editor' },
        { label: 'Viewer',      value: 'viewer' },
      ],
      // Keep 'super-admin' as default so the first user created via
      // /admin/create-first-user (which uses overrideAccess:true and skips
      // the beforeChange role guard) gets a privileged role.
      defaultValue: 'super-admin',
      required: true,
      // ✅ Include `role` in the JWT so req.user.role is available on every request.
      saveToJWT: true,
    },
    // Optional: store Google OAuth sub for account linking without requiring a password
    {
      name: 'googleId',
      type: 'text',
      admin: { readOnly: true, position: 'sidebar', description: 'Google OAuth user ID (sub)' },
    },
  ],
}
