import type { AccessArgs } from 'payload'

export type Role = 'super-admin' | 'editor' | 'viewer'

export function isAuthenticated({ req }: AccessArgs): boolean {
  return Boolean(req?.user)
}

export function isSuperAdmin({ req }: AccessArgs): boolean {
  const role = (req?.user as { role?: Role } | null | undefined)?.role
  return role === 'super-admin'
}

export function isAdminOrEditor({ req }: AccessArgs): boolean {
  const role = (req?.user as { role?: Role } | null | undefined)?.role
  // Backwards-compatible: any authenticated user with no role set can manage content.
  if (role === undefined || role === null) return Boolean(req?.user)
  return role === 'super-admin' || role === 'editor'
}
