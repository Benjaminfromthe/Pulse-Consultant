import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/app/actions/auth'
import SignUpForm from '@/components/auth/SignUpForm'

export const metadata: Metadata = {
  title: 'Sign Up | Pulse Consultant Ltd',
}

export default async function SignUpPage() {
  const user = await getCurrentUser()
  if (user) redirect('/')

  return (
    <div className="min-h-screen bg-[#F5F7FA] px-4 py-12">
      <SignUpForm />
    </div>
  )
}
