'use client'
import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  Menu, X, Calendar, Download, ChevronRight, User
} from 'lucide-react'
import ProfileGateLink from '@/components/auth/ProfileGateLink'
import AuthGateModal from '@/components/auth/AuthGateModal'
import { useAuthGate } from '@/hooks/useAuthGate'
import { useAuthSession } from '@/components/auth/AuthSessionProvider'
import UserMenu from '@/components/auth/UserMenu'
import ThemeToggle from '@/components/theme/ThemeToggle'
import { logout } from '@/lib/logout'
import { LogOut, ShieldCheck, UserRound } from 'lucide-react'

const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'Advisory', href: '/services' },
  { label: 'Experience', href: '/projects' },
  { label: 'Insights', href: '/insights' },
  { label: 'Contact', href: '/contact' },
]

const blueprintLinks = [
  { label: 'Home', href: '/' },
  { label: 'About the Advisor', href: '/about' },
  { label: 'Advisory Services', href: '/services' },
  { label: 'Clients & Sectors', href: '/industries' },
  { label: 'Selected Experience', href: '/projects' },
  { label: 'Advisory Approach', href: '/advisory-approach' },
  { label: 'Insights & Perspectives', href: '/insights' },
  { label: 'Professional Credentials', href: '/credentials' },
  { label: 'Contact', href: '/contact' },
  { label: 'Legal', href: '/legal' },
]

export default function Header() {
  const [open, setOpen] = useState(false)
  // Tie the menu to the current pathname so route changes close it implicitly,
  // even when navigation happens outside this component.
  const [moreMenuPath, setMoreMenuPath] = useState<string | null>(null)
  const moreRef = useRef<HTMLDivElement>(null)
  const moreButtonRef = useRef<HTMLButtonElement>(null)
  const [logoutPending, setLogoutPending] = useState(false)
  const { status, user: currentUser, clearUser } = useAuthSession()
  const router = useRouter()
  const pathname = usePathname()
  const moreOpen = moreMenuPath === pathname
  const closeMore = useCallback(() => setMoreMenuPath(null), [])

  // Close on outside click / Escape. Using listeners (not synchronous effect
  // state) keeps the menu state predictable and keyboard accessible.
  useEffect(() => {
    if (!moreOpen) return
    const onPointerDown = (event: PointerEvent) => {
      if (!moreRef.current?.contains(event.target as Node)) closeMore()
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      closeMore()
      moreButtonRef.current?.focus()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [moreOpen, closeMore])
  // Status-driven gate: authenticated runs the action immediately, anonymous
  // opens the modal, and 'loading' holds the click until the me-check
  // resolves — no anonymous slip-through, no modal for signed-in users.
  const { gateState, requireAuth, closeGate } = useAuthGate(status)

  useEffect(() => {
    if (status === 'authenticated') closeGate()
  }, [status, closeGate])

  const scheduleConsultation = (e: MouseEvent) => {
    // Always preventDefault: while authenticated the action navigates via
    // router.push, while loading the click is held for the me-check.
    e.preventDefault()
    requireAuth(() => {
      router.push('/contact#inquiry-form')
    }, {
      reason: 'To schedule a consultation, please sign in or create a free account.',
      returnTo: '/contact#inquiry-form',
    })
  }

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href)

  const role = typeof currentUser?.role === 'string' ? currentUser.role : 'viewer'
  const canAccessAdmin = role === 'super-admin' || role === 'editor'

  const handleMobileLogOut = async () => {
    if (logoutPending) return
    setLogoutPending(true)
    try {
      await logout(router, clearUser)
    } finally {
      setLogoutPending(false)
    }
  }

  const userName = typeof currentUser?.name === 'string' ? currentUser.name.trim() : ''
  const userInitials = currentUser
    ? userName
      ? userName.split(/\s+/).map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()
      : (currentUser.email ?? '').slice(0, 2).toUpperCase()
    : ''

  return (
    <>
      <header className="pc-site-header fixed top-0 inset-x-0 z-50 bg-[#102337] shadow-[0_2px_12px_rgba(16,36,61,0.25)] backdrop-blur-md">
        {/* ── Main nav row ── */}
        <div className="h-14 md:h-16 max-w-7xl mx-auto px-4 md:px-8 flex items-center justify-between gap-4">

          {/* Logo */}
          <Link href="/" className="pc-header-logo flex items-center gap-2 shrink-0">
            <div className="flex flex-col leading-tight">
              <span className="text-lg font-bold text-white tracking-tight">
                Pulse Consultant
              </span>
              <span className="pc-header-logo-sub text-[10px] font-semibold text-[#C9AD76] uppercase tracking-widest hidden sm:block">
                Strategic Advisory
              </span>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-0.5 flex-1 min-w-0 max-w-[56vw] overflow-visible" aria-label="Primary">
            {navLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                onMouseEnter={closeMore}
                onFocus={closeMore}
                onClick={closeMore}
                className={`pc-header-link px-2.5 py-2 text-sm font-semibold rounded transition-colors whitespace-nowrap ${isActive(link.href) ? 'pc-header-link--active text-[#C9AD76]' : 'text-white/80 hover:text-white'}`}
              >
                {link.label}
                {isActive(link.href) && (<span className="block h-0.5 bg-[#C9AD76] rounded-full mt-0.5" />)}
              </Link>
            ))}
            <div ref={moreRef} className="relative">
              <button
                ref={moreButtonRef}
                type="button"
                onClick={() => setMoreMenuPath(moreOpen ? null : pathname)}
                aria-expanded={moreOpen}
                aria-haspopup="menu"
                aria-controls="more-menu"
                className="pc-header-link px-2.5 py-2 text-sm font-semibold rounded text-white/80 hover:text-white whitespace-nowrap"
              >
                More
              </button>
              {moreOpen && (
                <div id="more-menu" className="pc-header-menu absolute right-0 mt-2 w-72 rounded-xl border border-[#D9D7D0] bg-white shadow-xl p-1.5 z-50" role="menu">
                  {blueprintLinks.map(link=><Link key={link.href} href={link.href} onClick={closeMore} className="block rounded-lg px-3 py-2 text-sm text-[#102337] hover:bg-[#F5F3EE]" role="menuitem">{link.label}</Link>)}
                </div>
              )}
            </div>
          </nav>

          {/* Desktop CTA + auth */}
          <div className="hidden md:flex items-center gap-2 shrink-0">
            <ThemeToggle className="pc-header-theme mr-0.5" />
            {logoutPending ? (
              <span className="pc-header-muted px-3 py-2 text-sm font-semibold text-white/80" role="status">
                Logging out...
              </span>
            ) : status === 'authenticated' && currentUser ? (
              <UserMenu initials={userInitials} onPendingChange={setLogoutPending} />
            ) : status === 'anonymous' ? (
              <>
                <Link
                  href="/sign-in"
                  className="pc-header-link flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-white/80 hover:text-white transition-colors rounded"
                >
                  <User className="w-4 h-4 shrink-0" />
                  Sign In
                </Link>
                <Link
                  href="/sign-up"
                  className="pc-header-gold flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-[#C9AD76] hover:text-white transition-colors rounded border border-[#C9AD76]/40 hover:border-[#C9AD76]"
                >
                  <UserRound className="w-4 h-4 shrink-0" />
                  Create Account
                </Link>
              </>
            ) : (
              /* While the /api/auth/me check is in flight, render a neutral
                 placeholder so authenticated users never see a "Sign In" flash. */
              <span
                className="w-8 h-8 rounded-full bg-white/10 border-2 border-[#C9AD76]/40 animate-pulse"
                aria-hidden="true"
              />
            )}
            <Link
              href="/contact#inquiry-form"
              onClick={scheduleConsultation}
              className="pc-header-cta inline-flex items-center gap-2 px-4 py-2 bg-[#087F75] text-white text-sm font-semibold rounded-md hover:bg-[#066860] transition-colors"
            >
              <Calendar className="w-4 h-4 shrink-0" />
              Discuss a Mandate
            </Link>
          </div>

          {/* Mobile: Consult + Hamburger */}
          <div className="flex md:hidden items-center gap-2">
            <Link
              href="/contact#inquiry-form"
              onClick={scheduleConsultation}
              className="pc-header-cta inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#087F75] text-white text-xs font-semibold rounded-md hover:bg-[#066860] transition-colors"
            >
              <Calendar className="w-3.5 h-3.5 shrink-0" />
              Consult
            </Link>
            <button
              onClick={() => setOpen(!open)}
              aria-label={open ? 'Close menu' : 'Open menu'}
              className="pc-header-icon w-9 h-9 flex items-center justify-center text-white hover:text-[#C9AD76] transition-colors rounded"
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* single-row header — tagline removed to avoid cluttered double-header */}      </header>

      {/* ── Mobile full-screen drawer ── */}
      {open && (
        <div className="pc-site-header-drawer fixed inset-0 z-50 bg-[#102337] flex flex-col">
          {/* Drawer header */}
          <div className="h-14 flex items-center justify-between px-6 border-b border-white/10">
            <span className="pc-header-fg text-white font-bold text-base">Pulse Consultant</span>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="pc-header-link w-9 h-9 flex items-center justify-center text-white/70 hover:text-white rounded"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Nav links */}
          <nav className="flex flex-col px-4 py-4 flex-1 overflow-y-auto">
            {blueprintLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`pc-header-link flex items-center justify-between py-4 px-3 text-base font-semibold rounded-lg mb-1 transition-colors ${
                  isActive(link.href)
                    ? 'pc-header-link--active text-[#C9AD76] bg-white/5'
                    : 'text-white/85 hover:text-white hover:bg-white/5'
                }`}
              >
                {link.label}
                <ChevronRight className="w-4 h-4 opacity-40 shrink-0" />
              </Link>
            ))}
          </nav>

          {/* Resources and conversion actions */}
          <div className="px-4 pb-4 flex flex-col gap-3">
            <ProfileGateLink
              className="pc-drawer-download w-full flex items-center justify-center gap-2 px-4 py-3 border border-[#C9AD76] text-[#102337] font-bold rounded-lg shadow-sm hover:brightness-95 transition-all text-sm"
            >
              <Download className="w-4 h-4 shrink-0" />
              Executive Capability Profile
            </ProfileGateLink>
            <Link
              href="/contact#inquiry-form"
              onClick={(e) => {
                setOpen(false)
                scheduleConsultation(e)
              }}
              className="pc-header-cta w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#087F75] text-white font-semibold rounded-lg hover:bg-[#066860] transition-colors text-sm"
            >
              <Calendar className="w-4 h-4 shrink-0" />
              Discuss a Mandate
            </Link>
          </div>

          {/* Appearance + account controls, separated from page links */}
          <div className="px-4 pb-6 pt-3 border-t border-white/10 flex flex-col gap-3">
            <div className="flex items-center justify-between rounded-lg border border-white/10 px-3 py-2">
              <span className="pc-drawer-label text-sm font-semibold text-white/80">Appearance</span>
              <ThemeToggle className="pc-header-theme" />
            </div>
            {logoutPending ? (
              <p className="pc-header-muted text-sm text-white/80 text-center py-4" role="status">Logging out...</p>
            ) : status === 'authenticated' && currentUser ? (
              <>
                <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-white/5">
                  <span className="w-10 h-10 rounded-full bg-[#102337] border-2 border-[#C9AD76] flex items-center justify-center shrink-0">
                    <span className="text-sm font-bold text-white">{userInitials}</span>
                  </span>
                  <div className="min-w-0">
                    <p className="pc-header-fg text-sm font-semibold text-white truncate">
                      {currentUser.name || currentUser.email || 'Settings'}
                    </p>
                    <p className="pc-header-logo-sub text-[10px] font-semibold uppercase tracking-wide text-[#C9AD76]">
                      {role === 'super-admin' ? 'Admin' : role === 'editor' ? 'Editor' : 'Member'}
                    </p>
                  </div>
                </div>
                {canAccessAdmin && (
                  <a
                    href="/admin"
                    onClick={() => setOpen(false)}
                    className="pc-drawer-gold w-full flex items-center justify-center gap-2 px-4 py-3 border border-[#C9AD76] text-[#C9AD76] font-semibold rounded-lg hover:bg-[#C9AD76]/10 transition-colors text-sm"
                  >
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    Admin Dashboard
                  </a>
                )}
                <Link
                  href="/settings"
                  onClick={() => setOpen(false)}
                  className="pc-drawer-gold w-full flex items-center justify-center gap-2 px-4 py-3 border border-[#C9AD76] text-[#C9AD76] font-semibold rounded-lg hover:bg-[#C9AD76]/10 transition-colors text-sm"
                >
                  <UserRound className="w-4 h-4 shrink-0" />
                  Settings
                </Link>
                <button
                  type="button"
                  onClick={handleMobileLogOut}
                  disabled={logoutPending}
                  className="pc-header-link w-full flex items-center justify-center gap-2 px-4 py-3 border border-white/30 text-white/80 font-semibold rounded-lg hover:bg-white/5 transition-colors text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                  {logoutPending ? 'Logging out...' : 'Log Out'}
                </button>
              </>
            ) : status === 'anonymous' ? (
              <>
                <Link
                  href="/sign-in"
                  onClick={() => setOpen(false)}
                  className="pc-header-link w-full flex items-center justify-center gap-2 px-4 py-3 border border-white/30 text-white/80 font-semibold rounded-lg hover:bg-white/5 transition-colors text-sm"
                >
                  <User className="w-4 h-4 shrink-0" />
                  Sign In
                </Link>
                <Link
                  href="/sign-up"
                  onClick={() => setOpen(false)}
                  className="pc-drawer-gold w-full flex items-center justify-center gap-2 px-4 py-3 border border-[#C9AD76] text-[#C9AD76] font-semibold rounded-lg hover:bg-[#C9AD76]/10 transition-colors text-sm"
                >
                  <UserRound className="w-4 h-4 shrink-0" />
                  Create Account
                </Link>
              </>
            ) : null}
          </div>
        </div>
      )}

      <AuthGateModal
        open={gateState.open}
        onClose={closeGate}
        reason={gateState.options.reason}
        returnTo={gateState.options.returnTo}
      />
    </>
  )
}
