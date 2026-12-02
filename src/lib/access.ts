import type { Access, AccessArgs } from 'payload'

export type Role = 'super-admin' | 'editor' | 'viewer'

type ReqUser = { role?: Role | string | null; email?: string | null } | null | undefined

function roleOf(req: AccessArgs['req'] | undefined): string | null {
  const user = (req?.user ?? null) as ReqUser
  const role = user?.role
  return typeof role === 'string' && role.trim().length > 0 ? role.trim().toLowerCase() : null
}

export function isAuthenticated({ req }: AccessArgs): boolean {
  return Boolean(req?.user)
}

export function isSuperAdmin({ req }: AccessArgs): boolean {
  return roleOf(req) === 'super-admin'
}

/**
 * Authenticated admin/editor management. `super-admin` + `editor` can create/manage;
 * `viewer` cannot. Any authenticated user with NO role set can manage (backwards-compatible);
 * Payload's `Users.role` is required and defaults to `super-admin`.
 */
export const isAdminOrEditor: Access = ({ req }) => {
  if (!req?.user) return false
  const role = roleOf(req)
  if (role === null) return true
  return role === 'super-admin' || role === 'editor' || role === 'admin'
}

/** Convenience aliases. */
export const allowAuthenticated: Access = ({ req }) => Boolean(req?.user)
