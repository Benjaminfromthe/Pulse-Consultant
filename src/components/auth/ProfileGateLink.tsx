'use client'

import type { ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import AuthGateModal from '@/components/auth/AuthGateModal'
import { useAuthSession } from '@/components/auth/AuthSessionProvider'
import { useAuthGate } from '@/hooks/useAuthGate'
import { companyProfileUrl } from '@/lib/companyProfileUrl'

/**
 * Executive Capability Profile download link that requires a session.
 * After signing in the visitor is returned to the page they were browsing.
 */
export default function ProfileGateLink({
  className,
  children,
  download,
}: {
  className?: string
  children: ReactNode
  download?: string
}) {
  const pathname = usePathname() || '/'
  const { status } = useAuthSession()
  const { gateState, requireAuth, closeGate } = useAuthGate(status)
  const url = companyProfileUrl()

  const onClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    requireAuth(
      () => {
        window.location.assign(url)
      },
      {
        reason:
          'To download the Executive Capability Profile, please sign in or create a free account.',
        returnTo: pathname,
      },
    )
  }

  return (
    <>
      <a href={url} download={download} onClick={onClick} className={className}>
        {children}
      </a>
      <AuthGateModal
        open={gateState.open}
        onClose={closeGate}
        reason={gateState.options.reason}
        returnTo={gateState.options.returnTo}
      />
    </>
  )
}
