'use client'
import { useActionState, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { signIn, signUp, type AuthState } from '@/app/actions/auth'

const initialState: AuthState = { success: false, message: '' }

const GoogleGIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
    <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615Z" fill="#4285F4"/>
    <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18Z" fill="#34A853"/>
    <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z" fill="#FBBC05"/>
    <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58Z" fill="#EA4335"/>
  </svg>
)

type AuthMode = 'signin' | 'signup'

export default function AuthCard({
  defaultMode = 'signin',
  returnTo = '/',
}: {
  defaultMode?: AuthMode
  returnTo?: string
}) {
  const router = useRouter()
  const [mode, setMode] = useState<AuthMode>(defaultMode)

  const [signInState, signInAction, signInPending] = useActionState(signIn, initialState)
  const [signUpState, signUpAction, signUpPending] = useActionState(signUp, initialState)

  const state = mode === 'signin' ? signInState : signUpState
  const isPending = mode === 'signin' ? signInPending : signUpPending

  useEffect(() => {
    if (state.success) {
      router.push(returnTo || '/')
      router.refresh()
    }
  }, [state.success, router, returnTo])

  const googleHref = returnTo && returnTo !== '/'
    ? `/api/auth/google?returnTo=${encodeURIComponent(returnTo)}`
    : '/api/auth/google'

  const inputClass =
    'border border-[#E2E8F0] rounded px-4 py-3 text-sm w-full focus:outline-none focus:border-[#087F75] focus:ring-2 focus:ring-[#087F75]/15'
  const labelClass = 'block text-sm font-semibold text-[#10243D] mb-1.5'

  return (
    <div className="bg-white rounded-xl shadow-sm p-8 w-full max-w-md">
      {/* Tabs */}
      <div className="flex border-b border-[#E2E8F0] mb-6" role="tablist" aria-label="Authentication mode">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'signin'}
          onClick={() => setMode('signin')}
          className={`flex-1 pb-3 pt-1 text-sm font-semibold text-center transition-colors border-b-2 -mb-px ${
            mode === 'signin'
              ? 'text-[#10243D] font-bold border-[#C5A15B]'
              : 'text-[#94A3B8] border-transparent hover:text-[#10243D]'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'signup'}
          onClick={() => setMode('signup')}
          className={`flex-1 pb-3 pt-1 text-sm font-semibold text-center transition-colors border-b-2 -mb-px ${
            mode === 'signup'
              ? 'text-[#10243D] font-bold border-[#C5A15B]'
              : 'text-[#94A3B8] border-transparent hover:text-[#10243D]'
          }`}
        >
          Create Account
        </button>
      </div>

      <h1 className="text-2xl font-bold text-[#10243D] mb-1">
        {mode === 'signin' ? 'Welcome back' : 'Join Pulse Consultant'}
      </h1>
      <p className="text-sm text-[#64748B] mb-6">
        {mode === 'signin'
          ? 'Sign in to continue to your account.'
          : 'Create a free account to get started. New accounts use the safe default role (viewer).'}
      </p>

      {/* Google OAuth — same in both modes */}
      <a
        href={googleHref}
        className="w-full flex items-center justify-center gap-3 border border-[#E2E8F0] bg-white rounded px-6 py-3 text-sm font-semibold text-[#10243D] hover:bg-[#F5F7FA] transition-colors mb-4"
      >
        <GoogleGIcon />
        Continue with Google
      </a>

      <div className="flex items-center gap-3 mb-4">
        <div className="flex-1 h-px bg-[#E2E8F0]" />
        <span className="text-xs text-[#94A3B8] font-medium">or</span>
        <div className="flex-1 h-px bg-[#E2E8F0]" />
      </div>

      {mode === 'signin' ? (
        <form action={signInAction} className="flex flex-col gap-4" key="signin">
          <div>
            <label htmlFor="signin-email" className={labelClass}>Email</label>
            <input
              id="signin-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="you@example.com"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="signin-password" className={labelClass}>Password</label>
            <input
              id="signin-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              placeholder="••••••••"
              className={inputClass}
            />
          </div>
          {state.message && !state.success && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2" role="alert">
              {state.message}
            </p>
          )}
          <button
            type="submit"
            disabled={isPending}
            className="bg-[#087F75] text-white font-semibold rounded px-6 py-3 w-full hover:bg-[#066860] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isPending ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
      ) : (
        <form action={signUpAction} className="flex flex-col gap-4" key="signup">
          <div>
            <label htmlFor="signup-name" className={labelClass}>Full Name</label>
            <input
              id="signup-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              placeholder="Jane Smith"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="signup-email" className={labelClass}>Email</label>
            <input
              id="signup-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="you@example.com"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="signup-password" className={labelClass}>Password</label>
            <input
              id="signup-password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              placeholder="At least 8 characters"
              className={inputClass}
            />
          </div>
          {state.message && !state.success && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2" role="alert">
              {state.message}
            </p>
          )}
          <button
            type="submit"
            disabled={isPending}
            className="bg-[#087F75] text-white font-semibold rounded px-6 py-3 w-full hover:bg-[#066860] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isPending ? 'Creating account…' : 'Create Account'}
          </button>
        </form>
      )}

      <p className="text-sm text-[#64748B] text-center mt-6">
        {mode === 'signin' ? "Don't have an account? " : 'Already have an account? '}
        <button
          type="button"
          onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
          className="text-[#087F75] font-semibold hover:underline"
        >
          {mode === 'signin' ? 'Create one' : 'Sign in instead'}
        </button>
      </p>
    </div>
  )
}
