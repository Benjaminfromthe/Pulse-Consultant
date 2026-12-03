'use server'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

const BASE_URL = (process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').replace(/\/$/, '')

export type AuthState = {
  success: boolean
  message: string
  errors?: Record<string, string[]>
}

/**
 * signUp: creates a user via POST /api/users (role forced to viewer by beforeOperation hook),
 * then immediately logs them in via POST /api/users/login.
 */
export async function signUp(prevState: AuthState, formData: FormData): Promise<AuthState> {
  const name = (formData.get('name') as string | null)?.trim() || ''
  const email = (formData.get('email') as string | null)?.trim() || ''
  const password = (formData.get('password') as string | null) || ''

  if (!name) return { success: false, message: 'Name is required.' }
  if (!email) return { success: false, message: 'Email is required.' }
  if (!password || password.length < 8)
    return { success: false, message: 'Password must be at least 8 characters.' }

  // Create the user — role is forced to 'viewer' by the beforeOperation hook
  let createRes: Response
  try {
    createRes = await fetch(`${BASE_URL}/api/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    })
  } catch {
    return { success: false, message: 'Network error. Please try again.' }
  }

  if (!createRes.ok) {
    let msg = 'Sign up failed.'
    try {
      const json = (await createRes.json()) as Record<string, unknown>
      if (typeof json?.errors === 'object' && json.errors !== null) {
        const errs = json.errors as Record<string, unknown>[]
        msg = errs.map((e) => String(e?.message || '')).filter(Boolean).join(' ') || msg
      } else if (typeof json?.message === 'string') {
        msg = json.message
      }
    } catch { /* ignore */ }
    return { success: false, message: msg }
  }

  // Now sign them in to get the token
  return signIn(prevState, formData)
}

/**
 * signIn: POST /api/users/login with { email, password }.
 * Sets the returned token as an HTTP-only cookie.
 */
export async function signIn(prevState: AuthState, formData: FormData): Promise<AuthState> {
  const email = (formData.get('email') as string | null)?.trim() || ''
  const password = (formData.get('password') as string | null) || ''

  if (!email) return { success: false, message: 'Email is required.' }
  if (!password) return { success: false, message: 'Password is required.' }

  let res: Response
  try {
    res = await fetch(`${BASE_URL}/api/users/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
  } catch {
    return { success: false, message: 'Network error. Please try again.' }
  }

  if (!res.ok) {
    let msg = 'Invalid email or password.'
    try {
      const json = (await res.json()) as Record<string, unknown>
      if (typeof json?.message === 'string') msg = json.message
      else if (typeof json?.errors === 'object' && json.errors !== null) {
        const errs = json.errors as Record<string, unknown>[]
        msg = errs.map((e) => String(e?.message || '')).filter(Boolean).join(' ') || msg
      }
    } catch { /* ignore */ }
    return { success: false, message: msg }
  }

  let token: string | undefined
  try {
    const json = (await res.json()) as Record<string, unknown>
    token = typeof json?.token === 'string' ? json.token : undefined
  } catch {
    return { success: false, message: 'Unexpected response from server.' }
  }

  if (!token) return { success: false, message: 'Sign in failed — no token returned.' }

  const cookieStore = await cookies()
  cookieStore.set('payload-token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  })

  return { success: true, message: 'Signed in successfully.' }
}

/**
 * signOut: POST /api/users/logout, then clears the payload-token cookie.
 */
export async function signOut(): Promise<void> {
  const cookieStore = await cookies()
  const token = cookieStore.get('payload-token')?.value

  if (token) {
    try {
      await fetch(`${BASE_URL}/api/users/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `JWT ${token}`,
        },
      })
    } catch { /* ignore logout network errors */ }
  }

  cookieStore.delete('payload-token')
  redirect('/')
}

/**
 * getCurrentUser: reads payload-token cookie, calls GET /api/users/me, returns user or null.
 */
export async function getCurrentUser(): Promise<Record<string, unknown> | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get('payload-token')?.value
  if (!token) return null

  try {
    const res = await fetch(`${BASE_URL}/api/users/me`, {
      headers: { Authorization: `JWT ${token}` },
      cache: 'no-store',
    })
    if (!res.ok) return null
    const json = (await res.json()) as Record<string, unknown>
    return (json?.user as Record<string, unknown>) || null
  } catch {
    return null
  }
}
