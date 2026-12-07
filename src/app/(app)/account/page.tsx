import { redirect } from 'next/navigation'

export const metadata = { title: 'My Account | Pulse Consultant Ltd' }

// Account settings now live at /settings — /account redirects there so
// existing links keep working (and unauthenticated users get bounced to
// sign-in with returnTo=/settings by the settings page itself).
export default function AccountPage() {
  redirect('/settings')
}
