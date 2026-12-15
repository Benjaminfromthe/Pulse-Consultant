'use client'

import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import {
  CalendarDays,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Clock,
  Globe,
  Pencil,
} from 'lucide-react'
import { useAuthGate } from '@/hooks/useAuthGate'
import { useAuthSession } from '@/components/auth/AuthSessionProvider'
import AuthGateModal from '@/components/auth/AuthGateModal'
import { submitBooking } from '@/app/actions/submitBooking'

const slots = ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00']

const TIMEZONES = [
  { value: 'CAT (UTC+2)', label: 'CAT (UTC+2) — Central Africa' },
  { value: 'WAT (UTC+1)', label: 'WAT (UTC+1) — West Africa' },
  { value: 'EAT (UTC+3)', label: 'EAT (UTC+3) — East Africa' },
  { value: 'GMT / UTC', label: 'GMT / UTC' },
  { value: 'CET (UTC+1)', label: 'CET (UTC+1) — Central Europe' },
] as const

const DEFAULT_TIMEZONE = 'CAT (UTC+2)'

function pad(n: number) {
  return String(n).padStart(2, '0')
}
function ymd(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
function monthDays(cursor: Date) {
  const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1)
  const start = new Date(first)
  start.setDate(1 - first.getDay())
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    return d
  })
}
function isPast(d: Date) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return d < today
}
function isWeekend(d: Date) {
  return d.getDay() === 0 || d.getDay() === 6
}
function nextWeekday() {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  while (isWeekend(d)) d.setDate(d.getDate() + 1)
  return d
}
function formatDate(value: string) {
  const [y, m, d] = value.split('-').map(Number)
  if (!y || !m || !d) return value
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export default function CalendarBooking() {
  const { status, user } = useAuthSession()
  const { gateState, requireAuth, closeGate } = useAuthGate(status)
  const searchParams = useSearchParams()

  const [cursor, setCursor] = useState(() => {
    const d = new Date()
    d.setDate(1)
    return d
  })
  const [date, setDate] = useState(() => ymd(nextWeekday()))
  const [timeSlot, setTimeSlot] = useState('10:00')
  const [timezone, setTimezone] = useState<string>(DEFAULT_TIMEZONE)
  // `null` means "not edited yet" — fall back to the signed-in profile so
  // known name / email / phone details arrive pre-filled without an effect.
  const [nameInput, setNameInput] = useState<string | null>(null)
  const [emailInput, setEmailInput] = useState<string | null>(null)
  const [phoneInput, setPhoneInput] = useState<string | null>(null)
  const [mandate, setMandate] = useState(() => {
    const institution = searchParams.get('institution') ?? ''
    const timeline = searchParams.get('timeline') ?? ''
    const service = searchParams.get('service') ?? ''
    const lines = [
      service && `Primary need: ${service.replace(/-/g, ' ')}.`,
      institution && `Institution type: ${institution}.`,
      timeline && `Decision timeline: ${timeline}.`,
    ].filter(Boolean)
    return lines.join(' ')
  })
  const [submitted, setSubmitted] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [msg, setMsg] = useState('')

  const name = nameInput ?? user?.name ?? ''
  const email = emailInput ?? user?.email ?? ''
  const phone = phoneInput ?? user?.phone ?? ''

  // Adopt the browser's zone once mounted (avoids an SSR/client mismatch when
  // the server runs in a different timezone).
  useEffect(() => {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? ''
    if (/Nairobi|Kampala|Dar_es_Salaam|Addis|Kigali|Mogadishu/i.test(zone)) {
      setTimezone('EAT (UTC+3)')
    } else if (/Lagos|Abidjan|Accra|Dakar|Duala/i.test(zone)) {
      setTimezone('WAT (UTC+1)')
    } else if (/Paris|Berlin|Madrid|Rome|Amsterdam|Brussels|Zurich/i.test(zone)) {
      setTimezone('CET (UTC+1)')
    } else if (/London|Dublin|Lisbon|Reykjavik/i.test(zone)) {
      setTimezone('GMT / UTC')
    }
  }, [])

  const days = useMemo(() => monthDays(cursor), [cursor])
  const label = cursor.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

  function chooseDate(d: Date) {
    if (isPast(d)) return
    setDate(ymd(d))
    setSubmitted(false)
    setMsg('')
  }

  function chooseSlot(s: string) {
    setTimeSlot(s)
    setSubmitted(false)
    setMsg('')
  }

  function adjustSlot() {
    setSubmitted(false)
    setMsg('')
    setError('')
  }

  function submit() {
    setError('')
    setMsg('')
    setSubmitted(false)
    if (!date || !timeSlot) {
      setError('Choose a date and time slot.')
      return
    }
    if (!name.trim()) {
      setError('Your name is required.')
      return
    }
    if (!emailOk) {
      setError('Enter a valid email address.')
      return
    }

    requireAuth(
      async () => {
        setPending(true)
        try {
          const result = await submitBooking({
            name: name.trim(),
            email,
            phone,
            date,
            timeSlot,
            timezone,
            mandate,
          })
          if (!result.success) {
            setError(result.message)
            return
          }
          setSubmitted(true)
          setMsg(result.message)
        } catch {
          setError('Network error. Please try again.')
        } finally {
          setPending(false)
        }
      },
      {
        reason: 'To book a call, please sign in or create a free account.',
        returnTo: '/contact#schedule',
      },
    )
  }

  const input =
    'w-full rounded-lg border border-[#D9D7D0] bg-white px-3 py-2.5 text-sm text-[#102337] focus:outline-none focus:ring-2 focus:ring-[#102337]/15 focus:border-[#102337]'

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_0.85fr] gap-5">
        <div className="rounded-2xl border border-[#D9D7D0] bg-white p-4">
          <div className="flex items-center justify-between mb-4">
            <button
              type="button"
              onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
              className="w-9 h-9 rounded-lg hover:bg-[#F5F3EE] flex items-center justify-center"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-4 h-4 shrink-0" />
            </button>
            <div className="flex items-center gap-2 font-semibold text-[#102337]">
              <CalendarDays className="w-4 h-4 shrink-0" aria-hidden="true" />
              {label}
            </div>
            <button
              type="button"
              onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
              className="w-9 h-9 rounded-lg hover:bg-[#F5F3EE] flex items-center justify-center"
              aria-label="Next month"
            >
              <ChevronRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-[#59636E]">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1 mt-1">
            {days.map((d) => {
              const selected = ymd(d) === date
              const inMonth = d.getMonth() === cursor.getMonth()
              const disabled = isPast(d) || isWeekend(d)
              return (
                <button
                  key={ymd(d)}
                  type="button"
                  disabled={disabled}
                  onClick={() => chooseDate(d)}
                  className={`h-9 rounded-lg text-sm transition-colors ${
                    selected ? 'bg-[#102337] text-white' : 'hover:bg-[#F5F3EE] text-[#102337]'
                  } ${!inMonth ? 'opacity-35' : ''} disabled:opacity-25 disabled:cursor-not-allowed`}
                  aria-pressed={selected}
                  aria-label={d.toDateString()}
                >
                  {d.getDate()}
                </button>
              )
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-[#D9D7D0] bg-white p-4">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 shrink-0 text-[#C9AD76]" aria-hidden="true" />
            <h3 className="font-bold text-[#102337]">Available time slots</h3>
          </div>
          <p className="mt-1 text-xs text-[#59636E]">
            {formatDate(date)} · {timezone}
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {slots.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => chooseSlot(s)}
                className={`rounded-lg border px-3 py-2 text-sm font-semibold transition-colors ${
                  timeSlot === s
                    ? 'border-[#102337] bg-[#102337] text-white'
                    : 'border-[#D9D7D0] hover:bg-[#F5F3EE] text-[#102337]'
                }`}
                aria-pressed={timeSlot === s}
              >
                {s}
              </button>
            ))}
          </div>

          <label className="mt-4 block text-xs font-semibold text-[#59636E]">
            Timezone
            <select
              value={timezone}
              onChange={(e) => {
                setTimezone(e.target.value)
                setSubmitted(false)
                setMsg('')
              }}
              className={`${input} mt-1.5`}
            >
              {TIMEZONES.map((tz) => (
                <option key={tz.value} value={tz.value}>
                  {tz.label}
                </option>
              ))}
            </select>
          </label>
          <div className="mt-3 flex items-center gap-2 text-xs text-[#59636E]">
            <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            Times shown in the selected zone.
          </div>
        </div>
      </div>

      <div className="mt-5 rounded-2xl border border-[#D9D7D0] bg-white p-4 md:p-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <label className="text-sm font-semibold text-[#102337]">
            Name
            <input
              className={`${input} mt-1.5`}
              value={name}
              onChange={(e) => setNameInput(e.target.value)}
              autoComplete="name"
              required
            />
          </label>
          <label className="text-sm font-semibold text-[#102337]">
            Email
            <input
              className={`${input} mt-1.5`}
              type="email"
              value={email}
              onChange={(e) => setEmailInput(e.target.value)}
              autoComplete="email"
              required
            />
          </label>
          <label className="text-sm font-semibold text-[#102337]">
            Phone (optional)
            <input
              className={`${input} mt-1.5`}
              type="tel"
              value={phone}
              onChange={(e) => setPhoneInput(e.target.value)}
              autoComplete="tel"
            />
          </label>
          <label className="text-sm font-semibold text-[#102337]">
            Selected timezone
            <input className={`${input} mt-1.5`} value={timezone} readOnly />
          </label>
        </div>
        <label className="block mt-3 text-sm font-semibold text-[#102337]">
          Mandate / agenda
          <textarea
            className={`${input} mt-1.5 min-h-[88px]`}
            value={mandate}
            onChange={(e) => setMandate(e.target.value)}
          />
        </label>

        {/* Compact pre-send brief: service/sector context plus the chosen slot. */}
        <div className="mt-4 rounded-lg border border-[#D9D7D0] bg-[#F5F3EE] p-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#59636E]">
            Inquiry brief summary
          </p>
          <dl className="mt-2 grid gap-x-4 gap-y-1.5 text-sm sm:grid-cols-2">
            <div className="flex gap-1.5">
              <dt className="shrink-0 text-[#59636E]">Call slot:</dt>
              <dd className="font-semibold text-[#102337]">
                {formatDate(date)} · {timeSlot}
              </dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="shrink-0 text-[#59636E]">Timezone:</dt>
              <dd className="font-semibold text-[#102337]">{timezone}</dd>
            </div>
            <div className="flex gap-1.5 sm:col-span-2">
              <dt className="shrink-0 text-[#59636E]">Agenda:</dt>
              <dd className="font-semibold text-[#102337]">
                {mandate.trim()
                  ? mandate.trim().length > 90
                    ? `${mandate.trim().slice(0, 90)}…`
                    : mandate.trim()
                  : 'Not entered'}
              </dd>
            </div>
          </dl>
        </div>

        {error && (
          <p
            className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600"
            role="alert"
          >
            {error}
          </p>
        )}
        {msg && (
          <p
            className="mt-3 rounded-lg border border-[#102337]/15 bg-[#102337]/5 px-3 py-2 text-sm text-[#102337] flex items-center gap-2"
            role="status"
          >
            <CheckCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            {msg}
          </p>
        )}
        <button
          type="button"
          onClick={submit}
          disabled={pending}
          className="mt-4 w-full rounded-lg bg-[#102337] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1B3659] disabled:opacity-60 disabled:cursor-not-allowed min-h-[48px]"
        >
          {pending
            ? 'Requesting…'
            : submitted
              ? 'Request another time slot'
              : 'Request this time slot'}
        </button>

        {submitted ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#087F75]/25 bg-[#087F75]/5 px-3 py-2">
            <p className="text-xs text-[#59636E]">
              Request recorded for {formatDate(date)} at {timeSlot} ({timezone}).
            </p>
            <button
              type="button"
              onClick={adjustSlot}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#087F75] hover:underline"
            >
              <Pencil className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Adjust this slot
            </button>
          </div>
        ) : (
          <p className="mt-3 text-xs text-[#59636E]">
            Slots are calendar requests, not auto-confirmed availability; final confirmation is
            sent after checking conflicts. You can change the slot before or after requesting it.
          </p>
        )}
      </div>

      <AuthGateModal
        open={gateState.open}
        onClose={closeGate}
        reason={gateState.options.reason}
        returnTo={gateState.options.returnTo}
      />
    </div>
  )
}
