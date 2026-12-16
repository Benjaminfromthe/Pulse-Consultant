'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Camera, Eye, LogOut, Pencil, Save, ShieldCheck, Trash2 } from 'lucide-react'
import { useAuthSession } from '@/components/auth/AuthSessionProvider'
import ThemeToggle from '@/components/theme/ThemeToggle'
import PhotoViewerModal from '@/components/settings/PhotoViewerModal'
import PhotoEditorModal from '@/components/settings/PhotoEditorModal'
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

const ALLOWED_PHOTO_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
])
const MAX_PHOTO_BYTES = 5 * 1024 * 1024

type PhotoState = { id?: string | number; url?: string } | null

function readPhoto(value: unknown): PhotoState {
  if (!value || typeof value !== 'object') return null
  const record = value as Record<string, unknown>
  return {
    id:
      typeof record.id === 'string' || typeof record.id === 'number' ? record.id : undefined,
    url: typeof record.url === 'string' && record.url ? record.url : undefined,
  }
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
  const [displayEmail, setDisplayEmail] = useState(email)
  const [phone, setPhone] = useState(typeof user.phone === 'string' ? user.phone : '')
  const [photo, setPhoto] = useState<PhotoState>(() => readPhoto(user.photo))
  const [photoUploading, setPhotoUploading] = useState(false)
  const [viewerOpen, setViewerOpen] = useState(false)
  const [editorOpen, setEditorOpen] = useState(false)
  const photoUrl = photo?.url || ''
  const hasPhoto = Boolean(photo && (photo.id !== undefined || photo.url))
  // Same-origin proxy keeps canvas exports untainted and serves full resolution.
  const photoSource = hasPhoto
    ? `/api/account/photo/image?v=${encodeURIComponent(String(photo?.id ?? photo?.url ?? ''))}`
    : ''
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(displayEmail.trim())
  const [pending, setPending] = useState(false)
  const [logoutPending, setLogoutPending] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(''); setMessage('')
    const trimmed = displayName.trim(); const emailTrimmed = displayEmail.trim(); const phoneTrimmed = phone.trim()
    if (!trimmed) { setError('Display name cannot be empty.'); return }
    if (!emailValid) { setError('Enter a valid email address.'); return }
    if (!userId) { setError('User id missing; cannot save.'); return }

    const originalPhone = typeof user.phone === 'string' ? user.phone.trim() : ''
    const changes: Record<string, unknown> = {}
    if (trimmed !== name) changes.name = trimmed
    if (emailTrimmed !== email) changes.email = emailTrimmed
    if (phoneTrimmed !== originalPhone) changes.phone = phoneTrimmed || null
    if (Object.keys(changes).length === 0) { setMessage('Display name is already up to date.'); return }

    setPending(true)
    try {
      const res = await fetch(`/api/users/${encodeURIComponent(userId)}`, { method:'PATCH', credentials:'include', headers:{'Content-Type':'application/json'}, body: JSON.stringify(changes) }) // never send role/password/googleId/privileged fields
      if (!res.ok) { let msg='Could not update profile.'; try{const json=await res.json();const errs=Array.isArray(json?.errors)?json.errors:[];msg=errs.map((x:{message?:string})=>String(x?.message||'')).filter(Boolean).join(' ')||json?.message||msg}catch{} setError(String(msg)); return }
      setMessage('Display name saved.'); void refreshSession(); router.refresh()
    } catch { setError('Network error. Please try again.') } finally { setPending(false) }
  }

  async function uploadPhoto(file: File | null, successMessage = 'Profile picture updated.') {
    if (!file || photoUploading) return
    setError('')
    setMessage('')

    const mime = (file.type || '').toLowerCase()
    if (!ALLOWED_PHOTO_TYPES.has(mime)) {
      setError('Please choose a JPG, PNG, WebP, GIF, or AVIF image.')
      return
    }
    if (!file.size) {
      setError('That image is empty. Please choose another file.')
      return
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setError('Please choose an image smaller than 5 MB.')
      return
    }

    setPhotoUploading(true)
    try {
      // One authenticated request does both the Cloudinary upload and the
      // user-record update. No manual Content-Type: the browser sets the
      // multipart boundary. `credentials: 'include'` keeps the session cookie.
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/account/photo', {
        method: 'POST',
        credentials: 'include',
        cache: 'no-store',
        body: fd,
      })
      const result = (await res.json().catch(() => ({}))) as {
        message?: string
        photo?: { id?: string | number; url?: string }
      }
      if (!res.ok) {
        setError(result?.message || 'Could not upload profile picture.')
        return
      }
      setPhoto(readPhoto(result.photo))
      setMessage(successMessage)
      void refreshSession()
      router.refresh()
    } catch {
      setError('Network error while uploading picture. Please try again.')
    } finally {
      setPhotoUploading(false)
    }
  }

  async function removePhoto() {
    if (photoUploading) return
    setError('')
    setMessage('')
    setPhotoUploading(true)
    try {
      const res = await fetch('/api/account/photo', {
        method: 'DELETE',
        credentials: 'include',
        cache: 'no-store',
      })
      const result = (await res.json().catch(() => ({}))) as { message?: string }
      if (!res.ok) {
        setError(result?.message || 'Could not remove your profile picture.')
        return
      }
      setPhoto(null)
      setMessage(result?.message || 'Profile picture removed.')
      void refreshSession()
      router.refresh()
    } catch {
      setError('Network error while removing picture. Please try again.')
    } finally {
      setPhotoUploading(false)
    }
  }

  async function handleLogOut() {
    if (logoutPending) return
    setLogoutPending(true)
    setError('')
    setMessage('')
    // clearUser drops the client session state immediately; logout POSTs
    // /api/users/logout, then navigates home and refreshes server components.
    try {
      await logout(router, clearUser)
    } finally {
      setLogoutPending(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      {/* Account info (read-only) */}
      <section className="bg-white rounded-xl shadow-sm p-6 md:p-8">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setViewerOpen(true)}
            disabled={!hasPhoto}
            aria-label={hasPhoto ? 'View full-size profile picture' : 'No profile picture set'}
            title={hasPhoto ? 'View full-size profile picture' : undefined}
            className={`w-16 h-16 rounded-full bg-[#102337] border-2 border-[#C9AD76] flex items-center justify-center shrink-0 overflow-hidden focus:outline-none focus:ring-2 focus:ring-[#087F75]/40 ${
              hasPhoto ? 'cursor-pointer' : 'cursor-default'
            }`}
          >
            {photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photoUrl} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <span className="text-xl font-bold text-white">{initials}</span>
            )}
          </button>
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
        <h2 className="text-lg font-bold text-[#102337] mb-1">Profile details</h2>
        <div className="flex items-center gap-3 mb-5">
          <label
            className={`inline-flex items-center gap-2 rounded-lg border border-[#D9D7D0] px-3 py-2 text-sm font-semibold text-[#102337] hover:bg-[#F5F3EE] ${
              photoUploading ? 'cursor-wait opacity-70' : 'cursor-pointer'
            }`}
          >
            <Camera className="w-4 h-4 shrink-0" aria-hidden="true" />
            {photoUploading ? 'Uploading...' : 'Upload photo'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
              className="sr-only"
              onChange={(e) => {
                void uploadPhoto(e.target.files?.[0] || null)
                e.target.value = ''
              }}
              disabled={photoUploading}
            />
          </label>
          {hasPhoto && (
            <div
              role="group"
              aria-label="Profile photo actions"
              className="flex flex-wrap items-center gap-2"
            >
              <button
                type="button"
                onClick={() => setViewerOpen(true)}
                disabled={photoUploading}
                aria-label="View profile picture full size"
                className="inline-flex items-center gap-2 rounded-lg border border-[#D9D7D0] px-3 py-2 text-sm font-semibold text-[#102337] hover:bg-[#F5F3EE] disabled:opacity-50"
              >
                <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
                View
              </button>
              <button
                type="button"
                onClick={() => setEditorOpen(true)}
                disabled={photoUploading}
                aria-label="Edit and crop profile picture"
                className="inline-flex items-center gap-2 rounded-lg border border-[#D9D7D0] px-3 py-2 text-sm font-semibold text-[#102337] hover:bg-[#F5F3EE] disabled:opacity-50"
              >
                <Pencil className="w-4 h-4 shrink-0" aria-hidden="true" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => void removePhoto()}
                disabled={photoUploading}
                aria-label="Remove profile picture"
                className="inline-flex items-center gap-2 rounded-lg border border-[#D9D7D0] px-3 py-2 text-sm font-semibold text-[#102337] hover:bg-[#F5F3EE] disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                Remove
              </button>
            </div>
          )}
        </div>
        <p className="text-sm text-[#59636E] mb-5">
          {hasPhoto
            ? 'Click your photo above to view it full size, or use View / Edit to inspect and reframe it.'
            : 'The name shown in your account menu and comments.'}
        </p>
        <form onSubmit={onSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-3">
            <label className="text-sm font-semibold text-[#102337]">Display name<input name="name" type="text" required minLength={2} value={displayName} onChange={(e)=>setDisplayName(e.target.value)} autoComplete="name" className="mt-1.5 w-full rounded-lg border border-[#D9D7D0] bg-white px-3 py-2.5 text-sm text-[#102337] focus:outline-none focus:ring-2 focus:ring-[#087F75]/20" /></label>
            <label className="text-sm font-semibold text-[#102337]">Email<input name="email" type="email" required value={displayEmail} onChange={(e)=>setDisplayEmail(e.target.value)} autoComplete="email" className="mt-1.5 w-full rounded-lg border border-[#D9D7D0] bg-white px-3 py-2.5 text-sm text-[#102337] focus:outline-none focus:ring-2 focus:ring-[#087F75]/20" /></label>
            <label className="text-sm font-semibold text-[#102337] md:col-span-2">Phone number<input name="phone" type="tel" value={phone} onChange={(e)=>setPhone(e.target.value)} autoComplete="tel" className="mt-1.5 w-full rounded-lg border border-[#D9D7D0] bg-white px-3 py-2.5 text-sm text-[#102337] focus:outline-none focus:ring-2 focus:ring-[#087F75]/20" /></label>
          </div>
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

      {/* Appearance */}
      <section className="bg-white rounded-xl shadow-sm p-6 md:p-8">
        <h2 className="text-lg font-bold text-[#102337] mb-1">Appearance</h2>
        <p className="text-sm text-[#59636E] mb-5">
          Choose how Pulse Consultant looks on this device. System follows your
          operating-system setting.
        </p>
        <ThemeToggle variant="full" />
      </section>

      {/* Log out */}
      <section className="bg-white rounded-xl shadow-sm p-6 md:p-8">
        <h2 className="text-lg font-bold text-[#102337] mb-1">Session</h2>
        <p className="text-sm text-[#59636E] mb-5">
          Sign out of Pulse Consultant on this browser.
        </p>
        <button
          type="button"
          onClick={() => void handleLogOut()}
          disabled={logoutPending}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-[#087F75] px-6 py-3 text-sm font-semibold text-white hover:bg-[#066860] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
          {logoutPending ? 'Logging out...' : 'Log Out'}
        </button>
      </section>

      {viewerOpen && hasPhoto && (
        <PhotoViewerModal
          src={photoSource}
          displayName={displayName || name || email}
          busy={photoUploading}
          onClose={() => setViewerOpen(false)}
          onEdit={() => {
            setViewerOpen(false)
            setEditorOpen(true)
          }}
          onReplace={(file) => {
            setViewerOpen(false)
            void uploadPhoto(file)
          }}
          onRemove={() => {
            setViewerOpen(false)
            void removePhoto()
          }}
        />
      )}

      {editorOpen && hasPhoto && (
        <PhotoEditorModal
          src={photoSource}
          displayName={displayName || name || email}
          onCancel={() => setEditorOpen(false)}
          onSave={(file) => {
            setEditorOpen(false)
            void uploadPhoto(file, 'Profile picture cropped and saved.')
          }}
        />
      )}
    </div>
  )
}
