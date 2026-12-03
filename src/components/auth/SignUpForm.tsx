'use client'
import { useActionState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { signUp, type AuthState } from '@/app/actions/auth'

const initialState: AuthState = { success: false, message: '' }

export default function SignUpForm() {
  const router = useRouter()
  const [state, formAction, isPending] = useActionState(signUp, initialState)

  useEffect(() => {
    if (state.success) {
      router.push('/')
      router.refresh()
    }
  }, [state.success, router])

  return (
    <div className="bg-white rounded-xl shadow-sm p-8 max-w-md mx-auto mt-16">
      <h1 className="text-2xl font-bold text-[#10243D] mb-2">Create Account</h1>
      <p className="text-sm text-[#64748B] mb-6">
        Join Pulse Consultant Ltd
      </p>

      {/* Google OAuth */}
      <a
        href="/api/auth/google"
        className="w-full flex items-center justify-center gap-3 border border-[#E2E8F0] rounded px-6 py-3 text-sm font-semibold text-[#10243D] hover:bg-[#F5F7FA] transition-colors mb-4"
      >
        {/* Google "G" logo SVG */}
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
          <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615Z" fill="#4285F4"/>
          <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18Z" fill="#34A853"/>
          <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z" fill="#FBBC05"/>
          <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58Z" fill="#EA4335"/>
        </svg>
        Continue with Google
      </a>

      <div className="flex items-center gap-3 mb-4">
        <div className="flex-1 h-px bg-[#E2E8F0]" />
        <span className="text-xs text-[#94A3B8] font-medium">or</span>
        <div className="flex-1 h-px bg-[#E2E8F0]" />
      </div>

      <form action={formAction} className="flex flex-col gap-4">
        <div>
          <label htmlFor="name" className="block text-sm font-semibold text-[#10243D] mb-1.5">
            Full Name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            required
            placeholder="Jane Smith"
            className="border border-[#E2E8F0] rounded px-4 py-3 text-sm w-full focus:outline-none focus:border-[#087F75] focus:ring-2 focus:ring-[#087F75]/15"
          />
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-semibold text-[#10243D] mb-1.5">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@example.com"
            className="border border-[#E2E8F0] rounded px-4 py-3 text-sm w-full focus:outline-none focus:border-[#087F75] focus:ring-2 focus:ring-[#087F75]/15"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-semibold text-[#10243D] mb-1.5">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            placeholder="At least 8 characters"
            className="border border-[#E2E8F0] rounded px-4 py-3 text-sm w-full focus:outline-none focus:border-[#087F75] focus:ring-2 focus:ring-[#087F75]/15"
          />
        </div>

        {state.message && !state.success && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
            {state.message}
          </p>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="bg-[#087F75] text-white font-semibold rounded px-6 py-3 w-full hover:bg-[#066860] transition-colors disabled:opacity-60 disabled:cursor-not-allowed mt-1"
        >
          {isPending ? 'Creating account…' : 'Create Account'}
        </button>
      </form>

      <p className="text-sm text-[#64748B] text-center mt-6">
        Already have an account?{' '}
        <Link href="/sign-in" className="text-[#087F75] font-semibold hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  )
}
