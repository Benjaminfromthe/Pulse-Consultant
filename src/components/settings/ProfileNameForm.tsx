'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function ProfileNameForm({ userId, initialName }: { userId: string; initialName: string }) {
  const router = useRouter()
  const [name, setName] = useState(initialName)
  const [savedName, setSavedName] = useState(initialName)
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(''); setMessage('')
    const trimmed = name.trim()
    if (trimmed.length < 2) { setError('Display name must be at least 2 characters.'); return }
    if (trimmed === savedName.trim()) { setMessage('Name is already up to date.'); return }
    setPending(true)
    try {
      const res = await fetch(`/api/users/${encodeURIComponent(userId)}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: trimmed }), // only safe profile field; role/email/privileged fields are not sent
      })
      if (!res.ok) { let msg = 'Could not update name.'; try { const j = await res.json(); msg = String(j?.errors?.[0]?.message || j?.message || msg) } catch {} setError(msg); return }
      setSavedName(trimmed); setName(trimmed); setMessage('Display name saved.'); router.refresh()
    } catch { setError('Network error. Please try again.') } finally { setPending(false) }
  }

  return (
    <form onSubmit={onSubmit} className="mt-5 rounded-lg border border-[#E2E8F0] bg-[#F5F7FA] p-4">
      <label htmlFor="display-name" className="block text-sm font-semibold text-[#10243D] mb-1.5">Display name</label>
      <div className="flex flex-col sm:flex-row gap-3">
        <input id="display-name" name="name" type="text" required minLength={2} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name"
          className="flex-1 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2.5 text-sm text-[#10243D] focus:outline-none focus:ring-2 focus:ring-[#087F75]/20 focus:border-[#087F75]" />
        <button type="submit" disabled={pending} className="rounded-lg bg-[#087F75] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#066860] disabled:opacity-60 disabled:cursor-not-allowed">{pending ? 'Saving�' : 'Save name'}</button>
      </div>
      {error && <p className="text-sm text-red-600 mt-2" role="alert">{error}</p>}
      {message && <p className="text-sm text-[#087F75] mt-2" role="status">{message}</p>}
    </form>
  )
}
