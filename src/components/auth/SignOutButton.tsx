'use client'

import { useState } from 'react'
import { LogOut } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useAuthSession } from '@/components/auth/AuthSessionProvider'

export default function SignOutButton({
  returnTo = '/',
  compact = false,
}: {
  returnTo?: string
  compact?: boolean
}) {
  const router = useRouter()
  const { logout } = useAuthSession()
  const [pending, setPending] = useState(false)
  const [feedback, setFeedback] = useState('')

  async function handleSignOut() {
    if (pending) return
    setPending(true)
    setFeedback('Signing out�')
    const ok = await logout()
    setFeedback(ok ? 'Signed out.' : 'Signed out on this device; server logout could not be confirmed.')
    router.replace(returnTo || '/')
    router.refresh()
    setPending(false)
  }

  if (compact) {
    return (
      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={handleSignOut}
          disabled={pending}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 border border-[#C5A15B] text-[#C5A15B] font-semibold rounded-lg hover:bg-[#C5A15B]/10 transition-colors text-sm disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
          {pending ? 'Signing out�' : 'Sign Out'}
        </button>
        {feedback && <p className="text-xs text-white/70 text-center" role="status">{feedback}</p>}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={handleSignOut}
        disabled={pending}
        className="bg-[#087F75] text-white font-semibold rounded px-6 py-3 hover:bg-[#066860] transition-colors disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
      >
        <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
        {pending ? 'Signing out�' : 'Sign Out'}
      </button>
      {feedback && (
        <p className="text-sm text-[#64748B]" role="status">
          {feedback}
        </p>
      )}
    </div>
  )
}
