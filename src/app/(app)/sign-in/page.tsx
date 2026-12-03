import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/app/actions/auth'
import SignInForm from '@/components/auth/SignInForm'

export const metadata: Metadata = {
  title: 'Sign In | Pulse Consultant Ltd',
}

export default async function SignInPage() {
  const user = await getCurrentUser()
  if (user) redirect('/')

  return (
    <div className="min-h-screen bg-[#F5F7FA] px-4 py-12">
      <SignInForm />
    </div>
  )
}
