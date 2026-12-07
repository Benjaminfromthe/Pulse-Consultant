import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/app/actions/auth'
import SettingsForm from '@/components/settings/SettingsForm'

export const metadata: Metadata = {
  title: 'Settings | Pulse Consultant Ltd',
}

export default async function SettingsPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/sign-in?returnTo=/settings')

  return (
    <div className="min-h-screen bg-[#F5F7FA] py-12 px-4">
      <SettingsForm user={user} />
    </div>
  )
}
