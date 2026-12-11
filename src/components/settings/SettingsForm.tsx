'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { LogOut, Save, ShieldCheck } from 'lucide-react'
import { useAuthSession } from '@/components/auth/AuthSessionProvider'
import { logout } from '@/lib/logout'

const roleBadgeClasses: Record<string, string> = {
  'super-admin': 'bg-[#102337] text-white',
  editor: 'bg-[#087F75] text-white',
  viewer: 'bg-[#F1F5F9] text-[#59636E]',
}

const roleLabels: Record<string, string> = {
  'super-admin': 'Admin',
  editor: 'Editor',
  viewer: 'Member',
}

export default function SettingsForm({
  user,
}: {
  // Payload user record, cast as a plain record — payload-types are never
  // imported in client components.
  user: Record<string, unknown>
}) {
  const router = useRouter()
  const { refresh: refreshSession, clearUser } = useAuthSession()

  const name = typeof user.name === 'string' ? user.name : ''
  const email = typeof user.email === 'string' ? user.email : ''
  const role = typeof user.role === 'string' ? user.role : 'viewer'
  const googleId = typeof user.googleId === 'string' ? user.googleId : null
  const signInMethod = googleId ? 'Google Account' : 'Email & Password'
  const userId =
    typeof user.id === 'string' || typeof user.id === 'number' ? String(user.id) : ''

  const initials = name
    ? name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : (email || 'U').slice(0, 2).toUpperCase()

  const [displayName, setDisplayName] = useState(name)
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setMessage('')
    const trimmed = displayName.trim()
    if (!trimmed) {
      setError('Display name cannot be empty.')
      return
    }
    if (trimmed === name) {
      setMessage('Display name is already up to date.')
      return
    }
    if (!userId) {
      setError('User id missing — cannot save.')
      return
    }
    setPending(true)
    try {
      const res = await fetch(`/api/users/${encodeURIComponent(userId)}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        // Only the safe profile field is sent — role, email, password, and
        // googleId are never editable from this form.
        body: JSON.stringify({ name: trimmed }),
      })
      if (!res.ok) {
        let msg = 'Could not update display name.'
        try {
          const json = (await res.json()) as Record<string, unknown>
          const errs = Array.isArray(json?.errors)
            ? (json.errors as Record<string, unknown>[])
            : []
          msg =
            errs
              .map((err) => String(err?.message || ''))
              .filter(Boolean)
              .join(' ') || (typeof json?.message === 'string' ? json.message : msg)
        } catch {
          /* keep default message */
        }
        setError(msg)
        return
      }
      setMessage('Display name saved.')
      // Refresh the session context first so the header pill (client state)
      // picks up the new name, then the router so this page re-renders.
      void refreshSession()
      router.refresh()
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setPending(false)
    }
  }

  function handleLogOut() {
    if (pending) return
    // clearUser drops the client session state immediately; logout POSTs
    // /api/users/logout, then refreshes the router and redirects home.
    void logout(router, clearUser)
  }

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      {/* Account info (read-only) */}
      <section className="bg-white rounded-xl shadow-sm p-6 md:p-8">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-[#102337] border-2 border-[#C9AD76] flex items-center justify-center shrink-0">
            <span className="text-xl font-bold text-white">{initials}</span>
          </div>
          <div className="min-w-0">
            {name && (
              <h1 className="text-lg font-bold text-[#102337] truncate">{name}</h1>
            )}
            <p className="text-sm text-[#59636E] truncate">{email}</p>
            <span
              className={`inline-flex items-center gap-1 mt-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${roleBadgeClasses[role] ?? roleBadgeClasses.viewer}`}
            >
              <ShieldCheck className="w-3 h-3 shrink-0" aria-hidden="true" />
              {roleLabels[role] ?? role}
            </span>
          </div>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 text-sm">
          <div className="rounded-lg bg-[#F5F3EE] p-4">
            <dt className="font-semibold text-[#102337]">Email</dt>
            <dd className="text-[#59636E] mt-1 break-all">{email}</dd>
          </div>
          <div className="rounded-lg bg-[#F5F3EE] p-4">
            <dt className="font-semibold text-[#102337]">Sign-in method</dt>
            <dd className="text-[#59636E] mt-1">{signInMethod}</dd>
          </div>
        </dl>
        <p className="text-xs text-[#59636E] mt-4">
          Email, role, and sign-in method are managed by the firm and cannot be
          changed here.
        </p>
      </section>

      {/* Update display name */}
      <section className="bg-white rounded-xl shadow-sm p-6 md:p-8">
        <h2 className="text-lg font-bold text-[#102337] mb-1">Display name</h2>
        <p className="text-sm text-[#59636E] mb-5">
          The name shown in your account menu and comments.
        </p>
        <form onSubmit={onSubmit} className="flex flex-col sm:flex-row gap-3">
          <label htmlFor="display-name" className="sr-only">
            Display name
          </label>
          <input
            id="display-name"
            name="name"
            type="text"
            required
            minLength={2}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            autoComplete="name"
            className="flex-1 rounded-lg border border-[#D9D7D0] bg-white px-3 py-2.5 text-sm text-[#102337] focus:outline-none focus:ring-2 focus:ring-[#087F75]/20 focus:border-[#087F75]"
          />
          <button
            type="submit"
            disabled={pending}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#087F75] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#066860] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <Save className="w-4 h-4 shrink-0" aria-hidden="true" />
            {pending ? 'Saving…' : 'Save'}
          </button>
        </form>
        {error && (
          <p className="text-sm text-red-600 mt-2" role="alert">
            {error}
          </p>
        )}
        {message && (
          <p className="text-sm text-[#087F75] mt-2" role="status">
            {message}
          </p>
        )}
      </section>

      {/* Log out */}
      <section className="bg-white rounded-xl shadow-sm p-6 md:p-8">
        <h2 className="text-lg font-bold text-[#102337] mb-1">Session</h2>
        <p className="text-sm text-[#59636E] mb-5">
          Sign out of Pulse Consultant on this browser.
        </p>
        <button
          type="button"
          onClick={handleLogOut}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-[#087F75] px-6 py-3 text-sm font-semibold text-white hover:bg-[#066860] transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
          Log Out
        </button>
      </section>
    </div>
  )
}
