'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import Image from 'next/image'
import { BarChart3, Globe, Pause, Play, RotateCcw, ShieldCheck } from 'lucide-react'

type Highlight = {
  Icon: typeof ShieldCheck
  title: string
  body: string
}

const signInHighlights: Highlight[] = [
  {
    Icon: ShieldCheck,
    title: 'Secure continuity',
    body: 'Return straight to the work you left in progress.',
  },
  {
    Icon: Globe,
    title: 'Cross-border context',
    body: 'Markets, regulation, and capital structures in one view.',
  },
  {
    Icon: BarChart3,
    title: 'Evidence-led next steps',
    body: 'A calm, credible brief for every decision in front of you.',
  },
]

const signUpHighlights: Highlight[] = [
  {
    Icon: ShieldCheck,
    title: 'A safe starting point',
    body: 'New accounts begin with viewer-level access and clear boundaries.',
  },
  {
    Icon: Globe,
    title: 'Institutional perspective',
    body: 'Built for advisory teams, clients, and cross-border mandates.',
  },
  {
    Icon: BarChart3,
    title: 'Clarity from day one',
    body: 'Structure, evidence, and next actions without the noise.',
  },
]

const HOLD_MS = 4600
const FADE_MS = 650

export default function AuthShowcase() {
  const pathname = usePathname()
  const mode = pathname.startsWith('/sign-up') ? 'signup' : 'signin'
  const highlights = mode === 'signup' ? signUpHighlights : signInHighlights

  const ref = useRef<HTMLDivElement | null>(null)
  const [index, setIndex] = useState(0)
  const [visible, setVisible] = useState(false)
  const [paused, setPaused] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [cycleKey, setCycleKey] = useState(0)

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReducedMotion(query.matches)
    sync()
    query.addEventListener?.('change', sync)
    return () => query.removeEventListener?.('change', sync)
  }, [])

  // One timer chain drives the whole cycle. It deliberately does not depend on
  // `index`, so advancing a message never cancels its own fade-in.
  useEffect(() => {
    let cancelled = false
    let timer = 0

    const fadeOutThenAdvance = () => {
      if (cancelled) return
      setVisible(false)
      timer = window.setTimeout(() => {
        if (cancelled) return
        setIndex((current) => (current + 1) % highlights.length)
        setVisible(true)
        timer = window.setTimeout(fadeOutThenAdvance, HOLD_MS)
      }, FADE_MS)
    }

    setVisible(true)
    if (!paused && !reducedMotion) {
      timer = window.setTimeout(fadeOutThenAdvance, HOLD_MS)
    }

    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [paused, reducedMotion, highlights.length, cycleKey])

  const replay = useCallback(() => {
    setIndex(0)
    setVisible(true)
    setPaused(false)
    setCycleKey((value) => value + 1)
  }, [])

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const element = ref.current
    if (!element) return
    const rect = element.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * 100
    const y = ((event.clientY - rect.top) / rect.height) * 100
    element.style.setProperty('--px', `${x}%`)
    element.style.setProperty('--py', `${y}%`)
  }

  const highlight = highlights[index]
  const HighlightIcon = highlight.Icon

  return (
    <aside className="pc-auth-showcase hidden lg:flex flex-col justify-between gap-8 overflow-hidden rounded-3xl border border-white/10 bg-[#102337] p-8 text-white shadow-[0_32px_80px_-40px_rgba(16,36,61,0.7)] xl:p-10">
      <div className="relative z-10 flex items-center justify-between gap-4">
        <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C9AD76]">
          Pulse Consultant
        </span>
        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/55">
          Strategic advisory · Secure workspace
        </span>
      </div>

      <div className="relative z-10 flex flex-col gap-6">
        <div className="max-w-xl" key={mode}>
          <p className="pc-auth-reveal text-xs font-semibold uppercase tracking-[0.22em] text-[#C9AD76]">
            {mode === 'signin' ? 'Welcome back' : 'New to Pulse'}
          </p>
          <h2 className="pc-auth-reveal mt-3 text-3xl font-bold leading-[1.15] tracking-tight text-balance xl:text-[2.6rem]">
            {mode === 'signin' ? (
              <>
                Clarity for the leaders{' '}
                <span className="bg-gradient-to-r from-[#C9AD76] via-[#E6D6A9] to-[#6FD3C7] bg-clip-text text-transparent">
                  who return.
                </span>
              </>
            ) : (
              <>
                A sharper advisory workspace{' '}
                <span className="bg-gradient-to-r from-[#6FD3C7] via-[#E6D6A9] to-[#C9AD76] bg-clip-text text-transparent">
                  starts here.
                </span>
              </>
            )}
          </h2>
          <p className="pc-auth-reveal mt-4 max-w-lg text-sm leading-relaxed text-white/75">
            {mode === 'signin'
              ? 'Your mandate, settings, and next actions are waiting exactly where you left them.'
              : 'Join institutional and advisory leaders in a calm, evidence-led workspace built for serious decisions.'}
          </p>
        </div>

        <div
          ref={ref}
          onPointerMove={onPointerMove}
          className="card-hover group relative overflow-hidden rounded-2xl border border-white/15 bg-white/[0.08] p-3 shadow-xl"
          style={{ '--px': '50%', '--py': '50%' } as React.CSSProperties}
        >
          <Image
            src="/images/case-study.svg"
            alt="Advisory case-study preview"
            width={760}
            height={352}
            className="rounded-xl object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] group-focus-within:scale-[1.04]"
          />
          <div
            className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{
              background:
                'radial-gradient(circle at var(--px) var(--py), rgba(197,161,91,0.22), transparent 45%)',
            }}
            aria-hidden="true"
          />
          <div className="mt-4 flex items-center justify-between px-1">
            <span className="text-sm font-semibold">Case-study showcase</span>
            <span className="text-xs text-white/55">Hover or focus</span>
          </div>
        </div>
      </div>

      <div className="relative z-10">
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/45">
            {mode === 'signin' ? 'Why leaders sign back in' : 'What new members gain'}
          </p>
          {!reducedMotion && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPaused((value) => !value)}
                aria-label={paused ? 'Resume rotating highlights' : 'Pause rotating highlights'}
                aria-pressed={paused}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-white/70 transition-colors hover:border-[#C9AD76]/60 hover:text-[#C9AD76]"
              >
                {paused ? <Play className="h-3 w-3" aria-hidden="true" /> : <Pause className="h-3 w-3" aria-hidden="true" />}
                {paused ? 'Resume' : 'Pause'}
              </button>
              <button
                type="button"
                onClick={replay}
                aria-label="Replay rotating highlights from the start"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-white/70 transition-colors hover:border-[#C9AD76]/60 hover:text-[#C9AD76]"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                Replay
              </button>
            </div>
          )}
        </div>

        {/* Fixed-height frame: hidden/holding/fading copy never reflows the panel. */}
        <div className="relative min-h-[104px]">
          <div
            className="pc-auth-cycle absolute inset-0 flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-4"
            data-visible={visible}
            aria-live="polite"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#087F75]/35 text-[#C9AD76]">
              <HighlightIcon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white">{highlight.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-white/65">{highlight.body}</p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-1.5" aria-hidden="true">
          {highlights.map((item, itemIndex) => (
            <span
              key={item.title}
              className={`h-1 rounded-full transition-all duration-500 ${
                itemIndex === index ? 'w-7 bg-[#C9AD76]' : 'w-2 bg-white/20'
              }`}
            />
          ))}
        </div>
      </div>

      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at var(--px, 50%) var(--py, 20%), rgba(8,127,117,0.22), transparent 35%), linear-gradient(180deg, rgba(245,247,250,0.04), transparent 30%)',
        }}
        aria-hidden="true"
      />
    </aside>
  )
}
