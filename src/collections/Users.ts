import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: { useAsTitle: 'email' },
  auth: {
    // On Vercel (HTTPS) the browser must be willing to send the auth cookie back.
    // `secure: true` marks it Secure so it is included on HTTPS requests.
    // `sameSite: 'None'` is NOT needed (we serve from the same origin); 'Lax' is correct.
    cookies: {
      secure: true,
      sameSite: 'Lax',
    },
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
      defaultValue: 'super-admin',
      required: true,
      // ✅ Include `role` in the JWT payload so req.user.role is available on every
      // server-side access check without a DB round-trip. Without this, Payload only
      // puts the user's `id`, `email`, and `collection` in the token; `role` is
      // populated via findByID but that is a cache-miss on cold Vercel starts.
      saveToJWT: true,
    },
  ],
}
