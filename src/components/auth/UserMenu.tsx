'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ChevronDown, LogOut, Settings, ShieldCheck } from 'lucide-react'
import { useAuthSession } from '@/components/auth/AuthSessionProvider'
import { logout } from '@/lib/logout'

export default function UserMenu({
  initials,
  onPendingChange,
}: {
  initials: string
  onPendingChange?: (pending: boolean) => void
}) {
  const { user, clearUser } = useAuthSession()
  const router = useRouter()
  const role = typeof user?.role === 'string' ? user.role : 'viewer'
  const roleLabel = role === 'super-admin' ? 'Admin' : role === 'editor' ? 'Editor' : 'Member'
  const roleBadgeClass =
    role === 'super-admin'
      ? 'bg-[#102337] text-white'
      : role === 'editor'
        ? 'bg-[#087F75] text-white'
        : 'bg-[#F1F5F9] text-[#59636E]'
  const canAccessAdmin = role === 'super-admin' || role === 'editor'
  const photo =
    user?.photo && typeof user.photo === 'object' && typeof user.photo.url === 'string'
      ? user.photo.url
      : ''
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [photoFailed, setPhotoFailed] = useState(false)
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => setPhotoFailed(false), [photo])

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

  async function handleLogOut() {
    if (pending) return
    setPending(true)
    onPendingChange?.(true)
    // clearUser drops the client session state immediately; logout POSTs
    // /api/users/logout, then navigates home and refreshes server components.
    try {
      await logout(router, clearUser)
    } finally {
      setPending(false)
      onPendingChange?.(false)
    }
  }

  return (
    <div className="pc-header-account relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        title={user?.name || user?.email || 'My Account'}
        aria-label={user?.name ? `Open account menu for ${user.name}` : user?.email ? `Open account menu for ${user.email}` : 'Open account menu'}
        aria-controls="account-menu"
        className="flex items-center gap-1.5 rounded-full pl-1 pr-2 py-1 hover:bg-white/10 transition-colors"
      >
        <span className="w-8 h-8 rounded-full bg-[#102337] border-2 border-[#C9AD76] flex items-center justify-center shrink-0 overflow-hidden">
          {photo && !photoFailed ? (
            <img
              src={photo}
              alt=""
              className="w-full h-full object-cover"
              onError={() => setPhotoFailed(true)}
            />
          ) : (
            <span className="pc-header-fg text-xs font-bold text-white">{initials}</span>
          )}
        </span>
        <ChevronDown className="pc-header-fg w-4 h-4 text-white/70" aria-hidden="true" />
      </button>

      {open && (
        <div
          id="account-menu"
          className="pc-header-menu absolute right-0 top-full mt-1 z-50 min-w-[210px] rounded-xl border border-[#E1DACB] bg-white p-1.5 shadow-lg ring-1 ring-[#C9AD76]/15"
          role="menu"
        >
          <div className="px-3 py-2 border-b border-[#D9D7D0] mb-1">
            <p className="text-sm font-semibold text-[#102337] truncate">
              {user?.name || user?.email || 'My Account'}
            </p>
            {user?.email && (
              <p className="text-xs text-[#59636E] truncate">{user.email}</p>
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
            className="flex items-center gap-2 px-3 py-2 text-sm text-[#102337] rounded-lg hover:bg-[#F5F3EE] transition-colors"
          >
            <Settings className="w-4 h-4 shrink-0" aria-hidden="true" />
            Settings
          </Link>

          {canAccessAdmin && (
            // Hard navigation: Payload admin is a separate root layout with its
            // own CSS layers and `data-theme`. A client-side Link would inject
            // admin styles into this document and leave them behind on Back.
            <a
              href="/admin"
              onClick={() => setOpen(false)}
              role="menuitem"
              className="flex items-center gap-2 px-3 py-2 text-sm text-[#102337] rounded-lg hover:bg-[#F5F3EE] transition-colors"
            >
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              Admin Dashboard
            </a>
          )}

          <button
            type="button"
            role="menuitem"
            onClick={handleLogOut}
            disabled={pending}
            className="pc-header-menu-logout w-full flex items-center gap-2 px-3 py-2 text-sm text-[#B42318] rounded-lg hover:bg-red-50 transition-colors disabled:opacity-60"
          >
            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
            {pending ? 'Logging out...' : 'Log Out'}
          </button>
        </div>
      )}
    </div>
  )
}
