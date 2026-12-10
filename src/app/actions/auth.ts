'use server'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { jwtVerify } from 'jose'
import { getPayloadClient } from '@/lib/payload'

export type AuthState = {
  success: boolean
  message: string
  errors?: Record<string, string[]>
}

/**
 * signUp: creates a user via the Payload Local API (role forced to 'viewer' by beforeChange hook),
 * then immediately logs them in.
 */
export async function signUp(prevState: AuthState, formData: FormData): Promise<AuthState> {
  const name = (formData.get('name') as string | null)?.trim() || ''
  const email = (formData.get('email') as string | null)?.trim() || ''
  const password = (formData.get('password') as string | null) || ''

  if (!name) return { success: false, message: 'Name is required.' }
  if (!email) return { success: false, message: 'Email is required.' }
  if (!password || password.length < 8)
    return { success: false, message: 'Password must be at least 8 characters.' }

  let payload: Awaited<ReturnType<typeof getPayloadClient>>
  try {
    payload = await getPayloadClient()
  } catch {
    return { success: false, message: 'Service unavailable. Please try again.' }
  }

  // Check for duplicate email first so we can give a clear error message
  try {
    const existing = await payload.find({
      collection: 'users',
      where: { email: { equals: email } },
      limit: 1,
      overrideAccess: true,
    })
    if (existing.docs.length > 0) {
      return {
        success: false,
        message: 'An account with this email already exists. Please sign in.',
      }
    }
  } catch {
    return { success: false, message: 'Sign up failed. Please try again.' }
  }

  // Create the user — overrideAccess: false so the beforeChange hook runs and forces role='viewer'
  try {
    await payload.create({
      collection: 'users',
      data: { name, email, password, role: 'viewer' },
      overrideAccess: false,
    })
  } catch (err: unknown) {
    const msg =
      err instanceof Error
        ? err.message.toLowerCase().includes('duplicate') ||
          err.message.toLowerCase().includes('already exists')
          ? 'An account with this email already exists. Please sign in.'
          : err.message
        : 'Sign up failed. Please try again.'
    return { success: false, message: msg }
  }

  // Log the new user in immediately
  return signIn(prevState, formData)
}

/**
 * signIn: authenticates via the Payload Local API login operation and sets the
 * payload-token HTTP-only cookie.
 */
export async function signIn(prevState: AuthState, formData: FormData): Promise<AuthState> {
  const email = (formData.get('email') as string | null)?.trim() || ''
  const password = (formData.get('password') as string | null) || ''

  if (!email) return { success: false, message: 'Email is required.' }
  if (!password) return { success: false, message: 'Password is required.' }

  let payload: Awaited<ReturnType<typeof getPayloadClient>>
  try {
    payload = await getPayloadClient()
  } catch {
    return { success: false, message: 'Service unavailable. Please try again.' }
  }

  // Verify the user exists before attempting login (gives a cleaner error than Payload's throw)
  try {
    const existing = await payload.find({
      collection: 'users',
      where: { email: { equals: email } },
      limit: 1,
      overrideAccess: true,
    })
    if (existing.docs.length === 0) {
      return { success: false, message: 'Invalid email or password.' }
    }
  } catch {
    return { success: false, message: 'Sign in failed. Please try again.' }
  }

  // Authenticate using the Payload Local API login — throws on wrong password
  let token: string | undefined
  let exp: number | undefined
  try {
    const result = await payload.login({
      collection: 'users',
      data: { email, password },
    })
    token = result.token
    exp = result.exp
  } catch {
    return { success: false, message: 'Invalid email or password.' }
  }

  if (!token) {
    return { success: false, message: 'Sign in failed — no token returned.' }
  }

  const cookieStore = await cookies()
  cookieStore.set('payload-token', token, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    ...(exp ? { expires: new Date(exp * 1000) } : {}),
  })

  return { success: true, message: 'Signed in successfully.' }
}

/**
 * signOut: clears the payload-token cookie and redirects to home.
 * Deleting the cookie is sufficient to end the session — no self-referential HTTP call needed.
 */
export async function signOut(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete('payload-token')
  redirect('/')
}

/**
 * getCurrentUser: verifies the payload-token JWT locally and returns the claims.
 * Avoids any HTTP call, which would fail in Vercel serverless self-referential requests.
 */
export async function getCurrentUser(): Promise<Record<string, unknown> | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get('payload-token')?.value
  if (!token) return null

  try {
    const secret = process.env.PAYLOAD_SECRET || 'fallback-secret-change-me'
    const secretKey = new TextEncoder().encode(secret)
    const { payload: claims } = await jwtVerify(token, secretKey)
    return claims as Record<string, unknown>
  } catch {
    return null
  }
}
