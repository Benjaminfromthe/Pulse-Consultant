'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { jwtVerify } from 'jose'
import { AuthenticationError } from 'payload'
import { getPayloadClient } from '@/lib/payload'

export type AuthState = {
  success: boolean
  message: string
  errors?: Record<string, string[]>
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const DUPLICATE_MESSAGE = 'An account with this email already exists. Please sign in.'
const secureCookies = process.env.NODE_ENV === 'production'

function validPassword(password: string): string | null {
  if (!password) return 'Password is required.'
  if (password.length < 8) return 'Password must be at least 8 characters.'
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return 'Password must include at least one letter and one number.'
  }
  return null
}

function isDuplicateError(err: unknown): boolean {
  if (!(err instanceof Error)) return false
  const messages = [err.message]
  const data = (err as Error & { data?: { errors?: Array<{ message?: unknown }> } }).data
  if (Array.isArray(data?.errors)) {
    for (const fieldError of data.errors) {
      if (typeof fieldError.message === 'string') messages.push(fieldError.message)
    }
  }
  return messages.some((message) => {
    const msg = message.toLowerCase()
    return msg.includes('duplicate') || msg.includes('already exists') || msg.includes('already registered') || msg.includes('useremailalreadyregistered')
  })
}

function setAuthCookie(token: string, exp?: number): Promise<void> {
  return cookies().then((cookieStore) => {
    cookieStore.set('payload-token', token, {
      httpOnly: true,
      secure: secureCookies,
      sameSite: 'lax',
      path: '/',
      ...(exp ? { expires: new Date(exp * 1000) } : {}),
    })
  })
}

/** Create a viewer account, then immediately sign the new user in. */
export async function signUp(prevState: AuthState, formData: FormData): Promise<AuthState> {
  void prevState
  const name = (formData.get('name') as string | null)?.trim() || ''
  const email = ((formData.get('email') as string | null)?.trim() || '').toLowerCase()
  const password = (formData.get('password') as string | null) || ''

  if (!name) return { success: false, message: 'Full name is required.' }
  if (name.length < 2) return { success: false, message: 'Full name must be at least 2 characters.' }
  if (!email) return { success: false, message: 'Email is required.' }
  if (!EMAIL_PATTERN.test(email)) return { success: false, message: 'Enter a valid email address.' }
  const passwordError = validPassword(password)
  if (passwordError) return { success: false, message: passwordError }

  let payload: Awaited<ReturnType<typeof getPayloadClient>>
  try {
    payload = await getPayloadClient()
  } catch {
    return { success: false, message: 'Service unavailable. Please try again.' }
  }

  try {
    const existing = await payload.find({
      collection: 'users',
      where: { email: { equals: email } },
      limit: 1,
      overrideAccess: true,
    })
    if (existing.docs.length > 0) return { success: false, message: DUPLICATE_MESSAGE }
  } catch {
    return { success: false, message: 'Could not check for an existing account. Please try again.' }
  }

  try {
    await payload.create({
      collection: 'users',
      data: { name, email, password, role: 'viewer' },
      overrideAccess: false,
    })
  } catch (err: unknown) {
    if (isDuplicateError(err)) return { success: false, message: DUPLICATE_MESSAGE }
    return { success: false, message: 'Could not create your account. Please check your details and try again.' }
  }

  const result = await signIn({ success: false, message: '' }, formData)
  if (result.success) return { ...result, message: 'Account created. You are signed in.' }
  return { success: false, message: 'Account created, but we could not sign you in. Please try signing in.' }
}

/** Authenticate with email + password and set Payload's HTTP-only session cookie. */
export async function signIn(prevState: AuthState, formData: FormData): Promise<AuthState> {
  void prevState
  const email = ((formData.get('email') as string | null)?.trim() || '').toLowerCase()
  const password = (formData.get('password') as string | null) || ''

  if (!email) return { success: false, message: 'Email is required.' }
  if (!EMAIL_PATTERN.test(email)) return { success: false, message: 'Enter a valid email address.' }
  if (!password) return { success: false, message: 'Password is required.' }

  let payload: Awaited<ReturnType<typeof getPayloadClient>>
  try {
    payload = await getPayloadClient()
  } catch {
    return { success: false, message: 'Service unavailable. Please try again.' }
  }

  let token: string | undefined
  let exp: number | undefined
  try {
    const result = await payload.login({
      collection: 'users',
      data: { email, password },
    })
    token = result.token
    exp = result.exp
  } catch (err: unknown) {
    if (err instanceof AuthenticationError) return { success: false, message: 'Invalid email or password.' }
    if (isDuplicateError(err)) return { success: false, message: 'Invalid email or password.' }
    return { success: false, message: 'Sign in failed. Please try again.' }
  }

  if (!token) return { success: false, message: 'Sign in failed. Please try again.' }

  try {
    await setAuthCookie(token, exp)
  } catch {
    return { success: false, message: 'Session creation failed. Please try again.' }
  }

  return { success: true, message: 'Signed in successfully.' }
}

/** Clear the server-side logout path's session cookie. */
export async function signOut(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete({ name: 'payload-token', path: '/' })
  redirect('/')
}

function payloadSecret(): string {
  return process.env.PAYLOAD_SECRET || 'fallback-secret-change-me'
}

function safePhoto(photo: unknown): unknown {
  if (typeof photo === 'string' || typeof photo === 'number') return photo
  if (!photo || typeof photo !== 'object') return null
  const record = photo as Record<string, unknown>
  return {
    id: record.id,
    url: typeof record.url === 'string' ? record.url : undefined,
    alt: typeof record.alt === 'string' ? record.alt : undefined,
  }
}

function safeUser(doc: Record<string, unknown>, claims: Record<string, unknown>): Record<string, unknown> {
  const email = typeof doc.email === 'string' ? doc.email : typeof claims.email === 'string' ? claims.email : ''
  const name = typeof doc.name === 'string' && doc.name.trim() ? doc.name : typeof claims.name === 'string' ? claims.name : email
  return {
    id: doc.id ?? claims.id,
    name,
    email,
    role: typeof doc.role === 'string' ? doc.role : typeof claims.role === 'string' ? claims.role : 'viewer',
    phone: typeof doc.phone === 'string' ? doc.phone : null,
    photo: safePhoto(doc.photo),
    googleId: typeof doc.googleId === 'string' ? doc.googleId : null,
    collection: 'users',
  }
}

function safeClaims(claims: Record<string, unknown>): Record<string, unknown> {
  return safeUser({}, claims)
}

/** Return a safe, current session user; never expose password hashes or tokens. */
export async function getCurrentUser(): Promise<Record<string, unknown> | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get('payload-token')?.value
  if (!token) return null

  let claims: Record<string, unknown>
  try {
    const secretKey = new TextEncoder().encode(payloadSecret())
    const verified = await jwtVerify(token, secretKey, { algorithms: ['HS256'] })
    claims = verified.payload as Record<string, unknown>
  } catch {
    return null
  }

  const id = claims.id
  if (id === undefined || id === null || id === '') return null
  if (claims.collection !== undefined && claims.collection !== 'users') return null

  const claimsFallback = safeClaims(claims)
  try {
    const payloadClient = await getPayloadClient()
    const doc = await payloadClient.findByID({
      collection: 'users',
      id: id as string | number,
      overrideAccess: true,
      depth: 1,
      disableErrors: true,
      showHiddenFields: false,
    }) as Record<string, unknown> | null

    if (!doc) return null
    return safeUser(doc, claims)
  } catch {
    // The signed session remains valid if profile hydration is temporarily
    // unavailable. Only safe, signed claims are returned; no secrets leak.
    return claimsFallback
  }
}
