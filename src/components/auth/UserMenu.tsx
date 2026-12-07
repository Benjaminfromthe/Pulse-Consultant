'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { LogOut, Settings, UserRound } from 'lucide-react'
import { useAuthSession } from '@/components/auth/AuthSessionProvider'

export default function UserMenu({ initials }: { initials: string }) {
  const { user, logout } = useAuthSession()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [feedback, setFeedback] = useState('')
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const onDown = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey) }
  }, [])

  async function handleSignOut() {
    if (pending) return
    setPending(true); setFeedback('Signing out�')
    const ok = await logout()
    setFeedback(ok ? 'Signed out.' : 'Sign out could not be confirmed.')
    setPending(false); setOpen(false)
    router.replace('/'); router.refresh()
  }

  return (
    <div className="relative" ref={ref}>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-haspopup="menu" aria-expanded={open}
        title={user?.name || user?.email || 'My Account'}
        className="w-9 h-9 rounded-full bg-[#10243D] border-2 border-[#C5A15B] flex items-center justify-center hover:bg-[#1a3554] transition-colors">
        <span className="text-xs font-bold text-white">{initials}</span>
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-56 rounded-xl border border-[#E2E8F0] bg-white shadow-lg p-1.5 z-50" role="menu">
          <div className="px-3 py-2 border-b border-[#E2E8F0] mb-1">
            <p className="text-sm font-semibold text-[#10243D] truncate">{user?.name || 'My Account'}</p>
            {user?.email && <p className="text-xs text-[#64748B] truncate">{user.email}</p>}
          </div>
          <Link href="/settings" onClick={() => setOpen(false)} className="flex items-center gap-2 px-3 py-2 text-sm text-[#10243D] rounded hover:bg-[#F5F7FA]" role="menuitem">
            <Settings className="w-4 h-4 shrink-0" aria-hidden="true" /> Settings
          </Link>
          <Link href="/account" onClick={() => setOpen(false)} className="flex items-center gap-2 px-3 py-2 text-sm text-[#10243D] rounded hover:bg-[#F5F7FA]" role="menuitem">
            <UserRound className="w-4 h-4 shrink-0" aria-hidden="true" /> Account
          </Link>
          <button type="button" role="menuitem" onClick={handleSignOut} disabled={pending}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[#B42318] rounded hover:bg-red-50 disabled:opacity-60">
            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" /> {pending ? 'Signing out�' : 'Sign Out'}
          </button>
          {feedback && <p className="px-3 py-1 text-xs text-[#64748B]" role="status">{feedback}</p>}
        </div>
      )}
    </div>
  )
}
