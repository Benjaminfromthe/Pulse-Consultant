'use client'

import { useActionState, useEffect, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle, Eye, EyeOff, Lock, Mail, ShieldCheck, User as UserIcon } from 'lucide-react'
import { signIn, signUp, type AuthState } from '@/app/actions/auth'

const initialState: AuthState = { success: false, message: '' }
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const GoogleGIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
    <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615Z" fill="#4285F4" />
    <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18Z" fill="#34A853" />
    <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z" fill="#FBBC05" />
    <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58Z" fill="#EA4335" />
  </svg>
)

function PasswordInput({
  id,
  name,
  autoComplete,
  minLength,
  placeholder,
  label,
  show,
  onToggle,
  disabled,
  invalid,
  describedBy,
}: {
  id: string
  name: string
  autoComplete: string
  minLength?: number
  placeholder: string
  label: string
  show: boolean
  onToggle: () => void
  disabled: boolean
  invalid: boolean
  describedBy?: string
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-[#102337] mb-1.5">{label}</label>
      <div className="relative">
        <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#59636E]" aria-hidden="true" />
        <input
          id={id}
          name={name}
          type={show ? 'text' : 'password'}
          autoComplete={autoComplete}
          required
          minLength={minLength}
          placeholder={placeholder}
          disabled={disabled}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          className="border border-[#D9D7D0] rounded-lg pl-10 pr-12 py-3 text-sm w-full focus:outline-none focus:border-[#087F75] focus:ring-2 focus:ring-[#087F75]/15 disabled:opacity-60 disabled:cursor-not-allowed"
        />
        <button
          type="button"
          onClick={onToggle}
          disabled={disabled}
          aria-label={show ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={show}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-md text-[#59636E] hover:text-[#102337] hover:bg-[#F5F3EE] transition-colors flex items-center justify-center disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {show ? <EyeOff className="w-4 h-4 shrink-0" /> : <Eye className="w-4 h-4 shrink-0" />}
        </button>
      </div>
    </div>
  )
}

const oauthErrorMessages: Record<string, string> = {
  invalid_state: 'The sign-in request expired or was invalid. Please try again.',
  invalid_id_token: 'Google did not return a valid identity token.',
  token_exchange_failed: 'Could not complete Google sign-in. Please try again.',
  no_id_token: 'Google did not return a valid identity token.',
  missing_email: 'Your Google account did not share an email address.',
  email_not_verified: 'Your Google account email is not verified. Please verify it with Google and try again.',
  user_lookup_failed: 'Could not find or create your account. Please try again.',
  token_mint_failed: 'Session creation failed. Please try again.',
  oauth_not_configured: 'Google sign-in is not configured on this server. Please use email and password.',
  db_unavailable: 'Database is temporarily unavailable. Please try again.',
  network_error: 'Network error during sign-in. Please try again.',
  oauth_error: 'Google sign-in failed. Please try again or use email and password.',
  access_denied: 'Google sign-in was cancelled. You can try again or use email and password.',
  cancelled: 'Google sign-in was cancelled. You can try again or use email and password.',
  temporarily_unavailable: 'Google sign-in is temporarily unavailable. Please try again.',
  server_error: 'Google could not complete sign-in. Please try again.',
  invalid_request: 'Google could not start sign-in. Please try again.',
  invalid_client: 'Google sign-in is not configured correctly. Please use email and password.',
  invalid_scope: 'Google sign-in permissions are not configured correctly. Please contact support.',
}

type AuthMode = 'signin' | 'signup'

export default function AuthCard({
  defaultMode = 'signin',
  returnTo = '/',
  oauthError = null,
  onClose,
}: {
  defaultMode?: AuthMode
  returnTo?: string
  oauthError?: string | null
  onClose?: () => void
}) {
  const router = useRouter()
  const [mode, setMode] = useState<AuthMode>(defaultMode)
  const [showSignInPassword, setShowSignInPassword] = useState(false)
  const [showSignUpPassword, setShowSignUpPassword] = useState(false)
  const [localError, setLocalError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [googlePending, setGooglePending] = useState(false)
  const [oauthErrorDismissed, setOauthErrorDismissed] = useState(false)

  const [signInState, signInAction, signInPending] = useActionState(signIn, initialState)
  const [signUpState, signUpAction, signUpPending] = useActionState(signUp, initialState)

  const state = mode === 'signin' ? signInState : signUpState
  const isPending = mode === 'signin' ? signInPending : signUpPending
  const authBusy = isPending || googlePending
  const destination = returnTo || '/'
  const formId = mode === 'signin' ? 'sign-in' : 'create-account'
  const errorId = `${formId}-error`
  const successId = `${formId}-success`

  const oauthErrorMessage = oauthError && !oauthErrorDismissed
    ? oauthErrorMessages[oauthError] ?? 'Google sign-in failed. Please try again or use email and password.'
    : ''
  const serverError = state.message && !state.success ? state.message : ''
  const errorMessage = localError || serverError || oauthErrorMessage

  useEffect(() => {
    if (!state.success) return

    let cancelled = false
    setLocalError('')
    setSuccessMessage(state.message || 'You are signed in.')
    setOauthErrorDismissed(true)

    async function completeAuthentication() {
      try {
        await fetch('/api/users/me', { credentials: 'include', cache: 'no-store' })
      } catch {
        // The server has already created the session; router.refresh() retries
        // server rendering and the mounted session provider refreshes on navigation.
      }
      if (cancelled) return
      router.push(destination)
      router.refresh()
      onClose?.()
    }

    void completeAuthentication()
    return () => { cancelled = true }
  }, [state.success, state.message, router, destination, onClose])

  function changeMode(nextMode: AuthMode) {
    if (authBusy || mode === nextMode) return
    setMode(nextMode)
    setLocalError('')
    setSuccessMessage('')
    setOauthErrorDismissed(true)
  }

  function checkSignIn(e: FormEvent<HTMLFormElement>) {
    if (authBusy) { e.preventDefault(); return }
    setLocalError('')
    setSuccessMessage('')
    setOauthErrorDismissed(true)

    const fd = new FormData(e.currentTarget)
    const email = String(fd.get('email') || '').trim()
    const password = String(fd.get('password') || '')

    if (!email) { e.preventDefault(); setLocalError('Email is required.'); return }
    if (!emailPattern.test(email)) { e.preventDefault(); setLocalError('Enter a valid email address.'); return }
    if (!password) { e.preventDefault(); setLocalError('Password is required.'); return }
  }

  function checkSignUp(e: FormEvent<HTMLFormElement>) {
    if (authBusy) { e.preventDefault(); return }
    setLocalError('')
    setSuccessMessage('')
    setOauthErrorDismissed(true)

    const fd = new FormData(e.currentTarget)
    const name = String(fd.get('name') || '').trim()
    const email = String(fd.get('email') || '').trim()
    const password = String(fd.get('password') || '')

    if (!name) { e.preventDefault(); setLocalError('Full name is required.'); return }
    if (name.length < 2) { e.preventDefault(); setLocalError('Full name must be at least 2 characters.'); return }
    if (!email) { e.preventDefault(); setLocalError('Email is required.'); return }
    if (!emailPattern.test(email)) { e.preventDefault(); setLocalError('Enter a valid email address.'); return }
    if (!password) { e.preventDefault(); setLocalError('Password is required.'); return }
    if (password.length < 8) { e.preventDefault(); setLocalError('Password must be at least 8 characters.'); return }
    if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      e.preventDefault()
      setLocalError('Password must include at least one letter and one number.')
      return
    }
  }

  const googleHref = `/api/auth/google?returnTo=${encodeURIComponent(destination)}`
  const inputClass = 'border border-[#D9D7D0] rounded-lg px-4 py-3 pl-10 text-sm w-full focus:outline-none focus:border-[#087F75] focus:ring-2 focus:ring-[#087F75]/15 disabled:opacity-60 disabled:cursor-not-allowed'
  const labelClass = 'block text-sm font-semibold text-[#102337] mb-1.5'

  function startGoogleSignIn() {
    if (authBusy) return
    setLocalError('')
    setSuccessMessage('')
    setOauthErrorDismissed(true)
    setGooglePending(true)
    try {
      window.location.assign(googleHref)
    } catch {
      setGooglePending(false)
      setLocalError('Could not open Google sign-in. Please try again or use email and password.')
    }
  }

  return (
    <div className="w-full max-w-lg">
      <div className="bg-white rounded-3xl shadow-[0_32px_90px_-40px_rgba(16,36,61,0.55)] border border-[#D9D7D0] p-7 sm:p-9 md:p-10">
        <div
          key={mode}
          className="pc-auth-reveal relative mb-7 overflow-hidden rounded-2xl border border-[#C9AD76]/35 bg-[#102337] px-5 py-5 text-white shadow-[0_18px_40px_-24px_rgba(16,36,61,0.8)]"
        >
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 85% 0%, rgba(8,127,117,0.45), transparent 55%), linear-gradient(100deg, rgba(201,173,118,0.16), transparent 45%)',
            }}
            aria-hidden="true"
          />
          <div className="relative">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C9AD76]">
              {mode === 'signin' ? 'Returning leader access' : 'New advisory account'}
            </p>
            <p className="mt-1.5 text-lg font-bold leading-snug tracking-tight sm:text-xl">
              {mode === 'signin'
                ? 'Welcome back — your mandate awaits.'
                : 'Onboard with confidence.'}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-white/70">
              {mode === 'signin'
                ? 'A secure, uninterrupted route back to your advisory workspace.'
                : 'Institutional-grade access begins with a simple, safe account.'}
            </p>
          </div>
        </div>

        <div
          className="mb-7 flex gap-1 rounded-xl border border-[#D9D7D0] bg-[#F5F3EE] p-1"
          role="tablist"
          aria-label="Authentication mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signin'}
            onClick={() => changeMode('signin')}
            disabled={authBusy}
            className={`flex-1 rounded-lg px-3 py-2.5 text-center text-sm font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-60 ${
              mode === 'signin'
                ? 'bg-white text-[#102337] shadow-sm ring-1 ring-[#C9AD76]/40'
                : 'text-[#59636E] hover:text-[#102337]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            onClick={() => changeMode('signup')}
            disabled={authBusy}
            className={`flex-1 rounded-lg px-3 py-2.5 text-center text-sm font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-60 ${
              mode === 'signup'
                ? 'bg-white text-[#102337] shadow-sm ring-1 ring-[#C9AD76]/40'
                : 'text-[#59636E] hover:text-[#102337]'
            }`}
          >
            Create Account
          </button>
        </div>

        <h1 className="text-2xl font-bold text-[#102337] mb-1 tracking-tight">
          {mode === 'signin' ? 'Welcome back' : 'Join Pulse Consultant'}
        </h1>
        <p className="text-sm text-[#59636E] mb-4">
          {mode === 'signin'
            ? 'Sign in with Google or your email and password.'
            : 'Create an account with Google or your email and password. New accounts use safe viewer access.'}
        </p>

        <button
          type="button"
          onClick={startGoogleSignIn}
          disabled={authBusy}
          className="w-full flex items-center justify-center gap-3 border border-[#D9D7D0] bg-white rounded-lg px-6 py-3 text-sm font-semibold text-[#102337] hover:bg-[#F5F3EE] transition-colors mb-4 disabled:opacity-60 disabled:cursor-not-allowed min-h-[48px]"
        >
          <GoogleGIcon />
          {googlePending ? 'Redirecting to Google...' : 'Continue with Google'}
        </button>
        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1 h-px bg-[#D9D7D0]" />
          <span className="text-xs text-[#59636E] font-medium">or use email + password</span>
          <div className="flex-1 h-px bg-[#D9D7D0]" />
        </div>

        {mode === 'signin' ? (
          <form
            action={signInAction}
            className="flex flex-col gap-4"
            key="signin"
            onSubmit={checkSignIn}
            noValidate
            aria-busy={isPending}
          >
            <div className="relative">
              <label htmlFor="signin-email" className={labelClass}>Email</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#59636E]" aria-hidden="true" />
                <input
                  id="signin-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="you@example.com"
                  disabled={authBusy}
                  aria-invalid={Boolean(errorMessage)}
                  aria-describedby={errorMessage ? errorId : undefined}
                  className={inputClass}
                />
              </div>
            </div>
            <PasswordInput
              id="signin-password"
              name="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              label="Password"
              show={showSignInPassword}
              onToggle={() => setShowSignInPassword((v) => !v)}
              disabled={authBusy}
              invalid={Boolean(errorMessage)}
              describedBy={errorMessage ? errorId : undefined}
            />
            {errorMessage && <p id={errorId} className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2" role="alert">{errorMessage}</p>}
            {successMessage && <p id={successId} className="text-sm text-[#087F75] bg-[#087F75]/10 border border-[#087F75]/20 rounded px-3 py-2 flex items-center gap-2" role="status"><CheckCircle className="w-4 h-4 shrink-0" />{successMessage}</p>}
            <button type="submit" disabled={authBusy} className="bg-[#087F75] text-white font-semibold rounded-lg px-6 py-3 w-full hover:bg-[#066860] transition-colors disabled:opacity-60 disabled:cursor-not-allowed min-h-[48px]">
              {isPending ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        ) : (
          <form
            action={signUpAction}
            className="flex flex-col gap-4"
            key="signup"
            onSubmit={checkSignUp}
            noValidate
            aria-busy={isPending}
          >
            <div>
              <label htmlFor="signup-name" className={labelClass}>Full Name</label>
              <div className="relative">
                <UserIcon className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#59636E]" aria-hidden="true" />
                <input
                  id="signup-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  minLength={2}
                  placeholder="Jane Smith"
                  disabled={authBusy}
                  aria-invalid={Boolean(errorMessage)}
                  aria-describedby={errorMessage ? errorId : undefined}
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label htmlFor="signup-email" className={labelClass}>Email</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#59636E]" aria-hidden="true" />
                <input
                  id="signup-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="you@example.com"
                  disabled={authBusy}
                  aria-invalid={Boolean(errorMessage)}
                  aria-describedby={errorMessage ? errorId : undefined}
                  className={inputClass}
                />
              </div>
            </div>
            <PasswordInput
              id="signup-password"
              name="password"
              autoComplete="new-password"
              minLength={8}
              placeholder="At least 8 characters, a letter, and a number"
              label="Password"
              show={showSignUpPassword}
              onToggle={() => setShowSignUpPassword((v) => !v)}
              disabled={authBusy}
              invalid={Boolean(errorMessage)}
              describedBy={errorMessage ? errorId : undefined}
            />
            {errorMessage && <p id={errorId} className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2" role="alert">{errorMessage}</p>}
            {successMessage && <p id={successId} className="text-sm text-[#087F75] bg-[#087F75]/10 border border-[#087F75]/20 rounded px-3 py-2 flex items-center gap-2" role="status"><CheckCircle className="w-4 h-4 shrink-0" />{successMessage}</p>}
            <button type="submit" disabled={authBusy} className="bg-[#087F75] text-white font-semibold rounded-lg px-6 py-3 w-full hover:bg-[#066860] transition-colors disabled:opacity-60 disabled:cursor-not-allowed min-h-[48px]">
              {isPending ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
        )}

        <div className="flex items-center justify-center gap-2 text-xs text-[#59636E] mt-5">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-primary" aria-hidden="true" />
          Secure session; safe viewer access for new accounts.
        </div>
        <p className="text-sm text-[#59636E] text-center mt-5">
          {mode === 'signin' ? "Don't have an account? " : 'Already have an account? '}
          <button
            type="button"
            onClick={() => changeMode(mode === 'signin' ? 'signup' : 'signin')}
            disabled={authBusy}
            className="text-primary font-semibold hover:underline disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {mode === 'signin' ? 'Create one' : 'Sign in instead'}
          </button>
        </p>
      </div>
    </div>
  )
}
