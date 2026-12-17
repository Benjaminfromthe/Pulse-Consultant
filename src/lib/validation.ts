/**
 * Small, shared boundary validation helpers.
 *
 * Kept intentionally dependency-free so both client components and server
 * actions can use the same rules without importing a form library.
 */

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function isValidEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim())
}
