'use client'
import Link from 'next/link'
import { useState } from 'react'
import { X, LogIn, UserPlus } from 'lucide-react'
import { sanitizeReturnTo } from '@/lib/returnTo'

export default function AuthGateModal({
  open,
  onClose,
  reason,
  returnTo,
}: {
  open: boolean
  onClose: () => void
  reason?: string
  returnTo?: string
}) {
  const [googlePending, setGooglePending] = useState(false)

  const safeReturnTo = returnTo ? sanitizeReturnTo(returnTo) : ''
  const returnQuery = safeReturnTo ? `?returnTo=${encodeURIComponent(safeReturnTo)}` : ''
  const googleHref = `/api/auth/google${returnQuery}`
  const startGoogleSignIn = () => {
    if (googlePending) return
    setGooglePending(true)
    try {
      window.location.assign(googleHref)
    } catch {
      setGooglePending(false)
    }
  }

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[200] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Sign in to continue"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl p-8 max-w-sm w-full shadow-xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center text-[#59636E] hover:text-[#102337] rounded transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <h2 className="text-xl font-bold text-[#102337] mb-2 pr-8">Sign in to continue</h2>
        <p className="text-sm text-[#59636E] mb-6">
          {reason || 'To continue, please sign in or create a free account.'}
        </p>

        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={startGoogleSignIn}
            disabled={googlePending}
            className="w-full flex items-center justify-center gap-3 border border-[#D9D7D0] bg-white rounded px-6 py-3 text-sm font-semibold text-[#102337] hover:bg-[#F5F3EE] transition-colors disabled:opacity-60 disabled:cursor-not-allowed min-h-[48px]"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615Z" fill="#4285F4"/>
              <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18Z" fill="#34A853"/>
              <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z" fill="#FBBC05"/>
              <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58Z" fill="#EA4335"/>
            </svg>
            {googlePending ? 'Redirecting to Google...' : 'Continue with Google'}
          </button>

          <p className="text-center text-xs font-medium text-[#59636E]">or use email + password</p>

          <Link
            href={`/sign-in${returnQuery}`}
            className="w-full flex items-center justify-center gap-2 bg-[#087F75] text-white font-semibold rounded px-6 py-3 text-sm hover:bg-[#066860] transition-colors"
          >
            <LogIn className="w-4 h-4 shrink-0" />
            Sign In
          </Link>

          <Link
            href={`/sign-up${returnQuery}`}
            className="w-full flex items-center justify-center gap-2 border border-[#087F75] text-[#087F75] font-semibold rounded px-6 py-3 text-sm hover:bg-[#087F75]/5 transition-colors"
          >
            <UserPlus className="w-4 h-4 shrink-0" />
            Create Account
          </Link>
        </div>
      </div>
    </div>
  )
}
