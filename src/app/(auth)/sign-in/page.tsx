import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/app/actions/auth'
import { sanitizeReturnTo } from '@/lib/returnTo'
import AuthCard from '@/components/auth/AuthCard'

export const metadata: Metadata = {
  title: 'Sign In | Pulse Consultant Ltd',
}

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams
  const rawReturnTo = params.returnTo || params.next
  const returnTo =
    sanitizeReturnTo(
      typeof rawReturnTo === 'string'
        ? rawReturnTo
        : Array.isArray(rawReturnTo)
          ? rawReturnTo[0]
          : undefined,
    ) || '/'

  const user = await getCurrentUser()
  if (user) redirect(returnTo)

  const rawError = params.error
  const oauthError = typeof rawError === 'string' ? rawError : null

  return <AuthCard defaultMode="signin" returnTo={returnTo} oauthError={oauthError} />
}
