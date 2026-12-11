'use client'
import { useActionState, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle, Eye, EyeOff, Lock, Mail, ShieldCheck, User as UserIcon } from 'lucide-react'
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

function PasswordInput({
  id, name, autoComplete, minLength, placeholder, label, valueToggle,
}: {
  id: string; name: string; autoComplete: string; minLength?: number; placeholder: string; label: string; valueToggle: [boolean, (v: boolean) => void]
}) {
  const [show, setShow] = valueToggle
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-[#102337] mb-1.5">{label}</label>
      <div className="relative">
        <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#59636E]" aria-hidden="true" />
        <input
          id={id} name={name} type={show ? 'text' : 'password'} autoComplete={autoComplete} required minLength={minLength}
          placeholder={placeholder}
          className="border border-[#D9D7D0] rounded-lg pl-10 pr-12 py-3 text-sm w-full focus:outline-none focus:border-[#087F75] focus:ring-2 focus:ring-[#087F75]/15"
        />
        <button type="button" onClick={() => setShow(!show)} aria-label={show ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-md text-[#59636E] hover:text-[#102337] hover:bg-[#F5F3EE] transition-colors flex items-center justify-center">
          {show ? <EyeOff className="w-4 h-4 shrink-0" /> : <Eye className="w-4 h-4 shrink-0" />}
        </button>
      </div>
    </div>
  )
}

const oauthErrorMessages: Record<string, string> = {
  invalid_state: 'The sign-in request expired or was invalid. Please try again.',
  token_exchange_failed: 'Could not complete Google sign-in. Please try again.',
  no_id_token: 'Google did not return a valid identity token.',
  missing_email: 'Your Google account did not share an email address.',
  user_lookup_failed: 'Could not find or create your account. Please try again.',
  token_mint_failed: 'Session creation failed. Please try again.',
  oauth_not_configured: 'Google sign-in is not configured on this server.',
  db_unavailable: 'Database is temporarily unavailable. Please try again.',
  network_error: 'Network error during sign-in. Please try again.',
}

type AuthMode = 'signin' | 'signup'

export default function AuthCard({
  defaultMode = 'signin',
  returnTo = '/',
  oauthError = null,
}: {
  defaultMode?: AuthMode
  returnTo?: string
  oauthError?: string | null
}) {
  const router = useRouter()
  const [mode, setMode] = useState<AuthMode>(defaultMode)
  const [showSignInPassword, setShowSignInPassword] = useState(false)
  const [showSignUpPassword, setShowSignUpPassword] = useState(false)
  const [localError, setLocalError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const [signInState, signInAction, signInPending] = useActionState(signIn, initialState)
  const [signUpState, signUpAction, signUpPending] = useActionState(signUp, initialState)

  const state = mode === 'signin' ? signInState : signUpState
  const isPending = mode === 'signin' ? signInPending : signUpPending
  const errorMessage = localError || (state.message && !state.success ? state.message : '')
  const destination = returnTo || '/'

  useEffect(() => {
    if (state.success) {
      setLocalError('')
      setSuccessMessage(state.message || (mode === 'signin' ? 'Signed in successfully.' : 'Account created.'))
      const t = window.setTimeout(() => { router.push(destination); router.refresh() }, 350)
      return () => window.clearTimeout(t)
    }
  }, [state.success, state.message, router, destination, mode])

  function checkSignUp(e: React.FormEvent<HTMLFormElement>) {
    setLocalError(''); setSuccessMessage('')
    const fd = new FormData(e.currentTarget)
    const name = String(fd.get('name') || '').trim()
    const email = String(fd.get('email') || '').trim()
    const password = String(fd.get('password') || '')
    if (!name) { e.preventDefault(); setLocalError('Full name is required.'); return }
    if (!email) { e.preventDefault(); setLocalError('Email is required.'); return }
    if (password.length < 8) { e.preventDefault(); setLocalError('Password must be at least 8 characters.'); return }
    if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) { e.preventDefault(); setLocalError('Use at least one letter and one number.'); return }
  }

  const googleHref = returnTo && returnTo !== '/' ? `/api/auth/google?returnTo=${encodeURIComponent(returnTo)}` : '/api/auth/google'
  const inputClass = 'border border-[#D9D7D0] rounded-lg px-4 py-3 pl-10 text-sm w-full focus:outline-none focus:border-[#087F75] focus:ring-2 focus:ring-[#087F75]/15'
  const labelClass = 'block text-sm font-semibold text-[#102337] mb-1.5'

  return (
    <div className="w-full max-w-md">
      <div className="bg-white rounded-2xl shadow-[0_24px_70px_-30px_rgba(16,36,61,0.45)] border border-[#D9D7D0] p-5 md:p-6">
        <div className="flex border-b border-[#D9D7D0] mb-4" role="tablist" aria-label="Authentication mode">
          <button type="button" role="tab" aria-selected={mode === 'signin'} onClick={() => { setMode('signin'); setLocalError(''); setSuccessMessage('') }}
            className={`flex-1 pb-3 pt-1 text-sm font-semibold text-center transition-colors border-b-2 -mb-px ${mode === 'signin' ? 'text-[#102337] font-bold border-[#C9AD76]' : 'text-[#59636E] border-transparent hover:text-[#102337]'}`}>Sign In</button>
          <button type="button" role="tab" aria-selected={mode === 'signup'} onClick={() => { setMode('signup'); setLocalError(''); setSuccessMessage('') }}
            className={`flex-1 pb-3 pt-1 text-sm font-semibold text-center transition-colors border-b-2 -mb-px ${mode === 'signup' ? 'text-[#102337] font-bold border-[#C9AD76]' : 'text-[#59636E] border-transparent hover:text-[#102337]'}`}>Create Account</button>
        </div>

        <h1 className="text-2xl font-bold text-[#102337] mb-1 tracking-tight">{mode === 'signin' ? 'Welcome back' : 'Join Pulse Consultant'}</h1>
        <p className="text-sm text-[#59636E] mb-4">{mode === 'signin' ? 'Sign in to continue to your account.' : 'Create a free account. New accounts use safe viewer access.'}</p>

        {oauthError && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2 mb-4" role="alert">
            {oauthErrorMessages[oauthError] ?? 'Google sign-in failed. Please try again.'}
          </p>
        )}
        <a href={googleHref} className="w-full flex items-center justify-center gap-3 border border-[#D9D7D0] bg-white rounded-lg px-6 py-3 text-sm font-semibold text-[#102337] hover:bg-[#F5F3EE] transition-colors mb-4">
          <GoogleGIcon /> Continue with Google
        </a>
        <div className="flex items-center gap-3 mb-4"><div className="flex-1 h-px bg-[#D9D7D0]" /><span className="text-xs text-[#59636E] font-medium">or</span><div className="flex-1 h-px bg-[#D9D7D0]" /></div>

        {mode === 'signin' ? (
          <form action={signInAction} className="flex flex-col gap-4" key="signin" onSubmit={() => { setLocalError(''); setSuccessMessage('') }}>
            <div className="relative">
              <label htmlFor="signin-email" className={labelClass}>Email</label>
              <div className="relative"><Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#59636E]" aria-hidden="true" />
                <input id="signin-email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" className={inputClass} /></div>
            </div>
            <PasswordInput id="signin-password" name="password" autoComplete="current-password" placeholder="Enter your password" label="Password" valueToggle={[showSignInPassword, setShowSignInPassword]} />
            {errorMessage && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2" role="alert">{errorMessage}</p>}
            {successMessage && <p className="text-sm text-[#087F75] bg-[#087F75]/10 border border-[#087F75]/20 rounded px-3 py-2 flex items-center gap-2" role="status"><CheckCircle className="w-4 h-4 shrink-0" />{successMessage}</p>}
            <button type="submit" disabled={isPending} className="bg-[#087F75] text-white font-semibold rounded-lg px-6 py-3 w-full hover:bg-[#066860] transition-colors disabled:opacity-60 disabled:cursor-not-allowed min-h-[48px]">{isPending ? 'Signing in�' : 'Sign In'}</button>
          </form>
        ) : (
          <form action={signUpAction} className="flex flex-col gap-4" key="signup" onSubmit={checkSignUp}>
            <div>
              <label htmlFor="signup-name" className={labelClass}>Full Name</label>
              <div className="relative"><UserIcon className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#59636E]" aria-hidden="true" />
                <input id="signup-name" name="name" type="text" autoComplete="name" required minLength={2} placeholder="Jane Smith" className={inputClass} /></div>
            </div>
            <div>
              <label htmlFor="signup-email" className={labelClass}>Email</label>
              <div className="relative"><Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#59636E]" aria-hidden="true" />
                <input id="signup-email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" className={inputClass} /></div>
            </div>
            <PasswordInput id="signup-password" name="password" autoComplete="new-password" minLength={8} placeholder="At least 8 characters + a number" label="Password" valueToggle={[showSignUpPassword, setShowSignUpPassword]} />
            {errorMessage && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2" role="alert">{errorMessage}</p>}
            {successMessage && <p className="text-sm text-[#087F75] bg-[#087F75]/10 border border-[#087F75]/20 rounded px-3 py-2 flex items-center gap-2" role="status"><CheckCircle className="w-4 h-4 shrink-0" />{successMessage}</p>}
            <button type="submit" disabled={isPending} className="bg-[#087F75] text-white font-semibold rounded-lg px-6 py-3 w-full hover:bg-[#066860] transition-colors disabled:opacity-60 disabled:cursor-not-allowed min-h-[48px]">{isPending ? 'Creating account�' : 'Create Account'}</button>
          </form>
        )}

        <div className="flex items-center justify-center gap-2 text-xs text-[#59636E] mt-5"><ShieldCheck className="w-3.5 h-3.5 shrink-0 text-[#087F75]" aria-hidden="true" />Secure session; safe viewer access for new accounts.</div>
        <p className="text-sm text-[#59636E] text-center mt-5">{mode === 'signin' ? "Don't have an account? " : 'Already have an account? '}
          <button type="button" onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')} className="text-[#087F75] font-semibold hover:underline">{mode === 'signin' ? 'Create one' : 'Sign in instead'}</button></p>
      </div>
    </div>
  )
}
