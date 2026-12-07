import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { ShieldCheck } from 'lucide-react'
import { getCurrentUser } from '@/app/actions/auth'
import SignOutButton from '@/components/auth/SignOutButton'
import SettingsPreferences from '@/components/settings/SettingsPreferences'
import ProfileNameForm from '@/components/settings/ProfileNameForm'

export const metadata: Metadata = { title: 'Settings | Pulse Consultant Ltd' }

const roleBadgeClasses: Record<string, string> = {
  'super-admin': 'bg-[#10243D] text-white',
  editor: 'bg-[#087F75] text-white',
  viewer: 'bg-[#E2E8F0] text-[#10243D]',
}
const roleLabels: Record<string, string> = { 'super-admin': 'Super Admin', editor: 'Editor', viewer: 'Viewer' }

export default async function SettingsPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/sign-in?returnTo=%2Fsettings&next=%2Fsettings')

  const userId = typeof user.id === 'string' || typeof user.id === 'number' ? String(user.id) : ''
  const signInMethod = typeof user.googleId === 'string' && user.googleId ? 'Google OAuth' : 'Email & password'
  const name = typeof user.name === 'string' ? user.name : ''
  const email = typeof user.email === 'string' ? user.email : ''
  const role = typeof user.role === 'string' ? user.role : 'viewer'
  const initials = name
    ? name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()
    : (email || 'U').slice(0, 2).toUpperCase()

  return (
    <div className="min-h-screen bg-[#F5F7FA] px-4 py-12 pt-24">
      <div className="max-w-3xl mx-auto flex flex-col gap-6">
        <div>
          <h1 className="text-3xl font-bold text-[#10243D] tracking-tight">Settings</h1>
          <p className="text-sm text-[#64748B] mt-1">Manage your account profile, session, and interface preferences.</p>
        </div>

        <section className="bg-white rounded-xl shadow-sm p-6 md:p-8" aria-labelledby="profile-heading">
          <div className="flex items-start justify-between gap-4 mb-6">
            <h2 id="profile-heading" className="text-lg font-bold text-[#10243D]">Profile</h2>
            <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${roleBadgeClasses[role] ?? 'bg-[#E2E8F0] text-[#10243D]'}`}>
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {roleLabels[role] ?? role}
            </span>
          </div>
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-full bg-[#10243D] border-2 border-[#C5A15B] flex items-center justify-center shrink-0">
              <span className="text-xl font-bold text-white">{initials}</span>
            </div>
            <div className="min-w-0">
              {name && <p className="text-base font-semibold text-[#10243D] truncate">{name}</p>}
              <p className="text-sm text-[#64748B] truncate">{email}</p>
            </div>
          </div>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="rounded-lg bg-[#F5F7FA] p-4"><dt className="font-semibold text-[#10243D]">Name</dt><dd className="text-[#64748B] mt-1 break-words">{name || 'Not set'}</dd></div>
            <div className="rounded-lg bg-[#F5F7FA] p-4"><dt className="font-semibold text-[#10243D]">Email</dt><dd className="text-[#64748B] mt-1 break-all">{email || 'Not set'}</dd></div>
            <div className="rounded-lg bg-[#F5F7FA] p-4"><dt className="font-semibold text-[#10243D]">Role</dt><dd className="text-[#64748B] mt-1"><span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${roleBadgeClasses[role] ?? 'bg-[#E2E8F0] text-[#10243D]'}`}>{roleLabels[role] ?? role}</span></dd></div>
            <div className="rounded-lg bg-[#F5F7FA] p-4"><dt className="font-semibold text-[#10243D]">Role permissions</dt><dd className="text-[#64748B] mt-1">{role === 'viewer' ? 'Viewer access; cannot self-assign elevated roles.' : 'Role changes are administered only by super admins.'}</dd></div>
            <div className="rounded-lg bg-[#F5F7FA] p-4"><dt className="font-semibold text-[#10243D]">Sign-in method</dt><dd className="text-[#64748B] mt-1">{signInMethod}</dd></div>
          </dl>
          {userId && <ProfileNameForm userId={userId} initialName={name} />}
        </section>

        <SettingsPreferences />

        <section className="bg-white rounded-xl shadow-sm p-6 md:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4" aria-labelledby="session-heading">
          <div><h2 id="session-heading" className="text-lg font-bold text-[#10243D]">Session</h2><p className="text-sm text-[#64748B] mt-1">Sign out of Pulse Consultant on this browser.</p></div>
          <SignOutButton returnTo="/sign-in" />
        </section>
      </div>
    </div>
  )
}
