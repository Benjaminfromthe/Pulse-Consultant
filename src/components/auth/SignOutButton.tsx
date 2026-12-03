'use client'
import { signOut } from '@/app/actions/auth'

export default function SignOutButton() {
  return (
    <form action={signOut}>
      <button
        type="submit"
        className="bg-[#087F75] text-white font-semibold rounded px-6 py-3 hover:bg-[#066860] transition-colors"
      >
        Sign Out
      </button>
    </form>
  )
}
