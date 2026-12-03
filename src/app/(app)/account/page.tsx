import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/app/actions/auth'
import SignOutButton from '@/components/auth/SignOutButton'

export const metadata: Metadata = {
  title: 'My Account | Pulse Consultant Ltd',
}

const roleBadgeClasses: Record<string, string> = {
  'super-admin': 'bg-[#10243D] text-white',
  editor: 'bg-[#087F75] text-white',
  viewer: 'bg-[#E2E8F0] text-[#10243D]',
}

const roleLabels: Record<string, string> = {
  'super-admin': 'Super Admin',
  editor: 'Editor',
  viewer: 'Viewer',
}

export default async function AccountPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/sign-in')

  const name = typeof user.name === 'string' ? user.name : ''
  const email = typeof user.email === 'string' ? user.email : ''
  const role = typeof user.role === 'string' ? user.role : 'viewer'
  const initials = name
    ? name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()
    : email.slice(0, 2).toUpperCase()

  return (
    <div className="min-h-screen bg-[#F5F7FA] px-4 py-12">
      <div className="bg-white rounded-xl shadow-sm p-8 max-w-md mx-auto">
        <div className="flex items-center gap-4 mb-6">
          {/* Avatar circle with initials */}
          <div className="w-16 h-16 rounded-full bg-[#10243D] border-2 border-[#C5A15B] flex items-center justify-center shrink-0">
            <span className="text-xl font-bold text-white">{initials}</span>
          </div>
          <div>
            {name && (
              <h1 className="text-xl font-bold text-[#10243D]">{name}</h1>
            )}
            <p className="text-sm text-[#64748B]">{email}</p>
          </div>
        </div>

        <div className="border-t border-[#E2E8F0] pt-5 mb-6">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[#10243D]">Account Role</span>
            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                roleBadgeClasses[role] ?? 'bg-[#E2E8F0] text-[#10243D]'
              }`}
            >
              {roleLabels[role] ?? role}
            </span>
          </div>
        </div>

        <SignOutButton />
      </div>
    </div>
  )
}
