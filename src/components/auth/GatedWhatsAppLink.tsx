'use client'

import type { ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import AuthGateModal from '@/components/auth/AuthGateModal'
import { useAuthSession } from '@/components/auth/AuthSessionProvider'
import { useAuthGate } from '@/hooks/useAuthGate'
import { buildWhatsAppUrl } from '@/lib/whatsapp'

/**
 * WhatsApp consultation link that requires a session. Signed-in visitors are
 * sent straight to WhatsApp; signed-out visitors get the auth gate first.
 */
export default function GatedWhatsAppLink({
  className,
  children,
  service,
  returnTo,
  ariaLabel,
}: {
  className?: string
  children: ReactNode
  service?: string
  returnTo?: string
  ariaLabel?: string
}) {
  const pathname = usePathname() || '/'
  const { status } = useAuthSession()
  const { gateState, requireAuth, closeGate } = useAuthGate(status)
  const url = buildWhatsAppUrl(service)

  const onClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    requireAuth(
      () => {
        window.location.assign(url)
      },
      {
        reason: 'To start a WhatsApp consultation, please sign in or create a free account.',
        returnTo: returnTo || pathname,
      },
    )
  }

  return (
    <>
      <a
        href={url}
        onClick={onClick}
        aria-label={ariaLabel}
        rel="noopener noreferrer"
        className={className}
      >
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
