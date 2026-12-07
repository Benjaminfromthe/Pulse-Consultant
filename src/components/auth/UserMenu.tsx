'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ChevronDown, LogOut, Settings, ShieldCheck } from 'lucide-react'
import { useAuthSession } from '@/components/auth/AuthSessionProvider'
import { logout } from '@/lib/logout'

export default function UserMenu({ initials }: { initials: string }) {
  const { user, clearUser } = useAuthSession()
  const router = useRouter()
  const role = typeof user?.role === 'string' ? user.role : 'viewer'
  const roleLabel = role === 'super-admin' ? 'Admin' : role === 'editor' ? 'Editor' : 'Member'
  const roleBadgeClass =
    role === 'super-admin'
      ? 'bg-[#10243D] text-white'
      : role === 'editor'
        ? 'bg-[#087F75] text-white'
        : 'bg-[#F1F5F9] text-[#475569]'
  const canAccessAdmin = role === 'super-admin' || role === 'editor'
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  function handleLogOut() {
    if (pending) return
    setPending(true)
    setOpen(false)
    // clearUser drops the client session state immediately; logout POSTs
    // /api/users/logout, then refreshes the router and redirects home.
    void logout(router, clearUser)
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        title={user?.name || user?.email || 'My Account'}
        className="flex items-center gap-1.5 rounded-full pl-1 pr-2 py-1 hover:bg-white/10 transition-colors"
      >
        <span className="w-8 h-8 rounded-full bg-[#10243D] border-2 border-[#C5A15B] flex items-center justify-center shrink-0">
          <span className="text-xs font-bold text-white">{initials}</span>
        </span>
        <ChevronDown className="w-4 h-4 text-white/70" aria-hidden="true" />
      </button>

      {open && (
        <div
          className="absolute right-0 top-full mt-1 z-50 min-w-[200px] bg-white rounded-xl shadow-xl border border-[#E2E8F0] p-1.5"
          role="menu"
        >
          <div className="px-3 py-2 border-b border-[#E2E8F0] mb-1">
            <p className="text-sm font-semibold text-[#10243D] truncate">
              {user?.name || user?.email || 'My Account'}
            </p>
            {user?.email && (
              <p className="text-xs text-[#64748B] truncate">{user.email}</p>
            )}
            <span
              className={`inline-flex mt-2 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${roleBadgeClass}`}
            >
              {roleLabel}
            </span>
          </div>

          <Link
            href="/settings"
            onClick={() => setOpen(false)}
            role="menuitem"
            className="flex items-center gap-2 px-3 py-2 text-sm text-[#10243D] rounded-lg hover:bg-[#F5F7FA] transition-colors"
          >
            <Settings className="w-4 h-4 shrink-0" aria-hidden="true" />
            Settings
          </Link>

          {canAccessAdmin && (
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              role="menuitem"
              className="flex items-center gap-2 px-3 py-2 text-sm text-[#10243D] rounded-lg hover:bg-[#F5F7FA] transition-colors"
            >
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              Admin Dashboard
            </Link>
          )}

          <button
            type="button"
            role="menuitem"
            onClick={handleLogOut}
            disabled={pending}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[#B42318] rounded-lg hover:bg-red-50 transition-colors disabled:opacity-60"
          >
            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
            {pending ? 'Logging out…' : 'Log Out'}
          </button>
        </div>
      )}
    </div>
  )
}
