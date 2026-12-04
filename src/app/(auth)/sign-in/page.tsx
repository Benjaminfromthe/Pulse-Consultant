import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/app/actions/auth'
import AuthCard from '@/components/auth/AuthCard'

export const metadata: Metadata = {
  title: 'Sign In | Pulse Consultant Ltd',
}

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const user = await getCurrentUser()
  if (user) redirect('/')

  const params = await searchParams
  const raw = params.returnTo
  const returnTo = (Array.isArray(raw) ? raw[0] : raw) || '/'

  return <AuthCard defaultMode="signin" returnTo={returnTo} />
}
