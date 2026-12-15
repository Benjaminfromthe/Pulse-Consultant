'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  RotateCcw,
  Target,
  Timer,
} from 'lucide-react'
import { CONSULTING_SERVICES } from '@/lib/schemas/inquirySchema'

interface InstitutionOption {
  value: string
  label: string
  sector?: string
  otherSector?: string
}

const INSTITUTIONS: InstitutionOption[] = [
  { value: 'bank', label: 'Bank / Financial Institution', sector: 'banking-financial-institutions' },
  { value: 'dfi', label: 'DFI / Development Institution', sector: 'infrastructure-project-finance' },
  {
    value: 'corporate',
    label: 'Corporate / Conglomerate',
    sector: 'other',
    otherSector: 'Corporate / Conglomerate',
  },
  { value: 'government', label: 'Government / Public Sector', sector: 'sovereign-public-sector' },
  {
    value: 'investor',
    label: 'Investor / Fund Manager',
    sector: 'private-equity-asset-management',
  },
  { value: 'growth', label: 'SME / Growth Company', sector: 'other', otherSector: 'SME / Growth Company' },
]

const TIMELINES = [
  { value: 'immediate', label: 'Immediate', note: '0–30 days' },
  { value: 'quarter', label: 'This quarter', note: '1–3 months' },
  { value: 'next-quarter', label: 'Next quarter', note: '3–6 months' },
  { value: 'exploratory', label: 'Exploratory', note: 'No fixed timeline' },
]

/** Primary need → recommended engagement structure. */
const ENGAGEMENTS: Record<
  string,
  { title: string; cadence: string; description: string; outputs: string[] }
> = {
  'banking-strategy': {
    title: 'Executive Advisory Retainer',
    cadence: '6–12 week diagnostic, then monthly retainer',
    description:
      'A senior-led diagnosis of strategy, operating model, and transformation priorities, followed by a retained advisory cadence with the board and executive team.',
    outputs: ['Strategy diagnostic', 'Transformation roadmap', 'Board-ready recommendations'],
  },
  'corporate-finance': {
    title: 'Fixed-Scope Transaction Advisory',
    cadence: '8–16 weeks, milestone-based',
    description:
      'A defined transaction workstream covering valuation, structuring, diligence, and negotiation support, with clear deliverables at each milestone.',
    outputs: ['Valuation and structuring', 'Due-diligence pack', 'Negotiation support'],
  },
  'capital-mobilization': {
    title: 'Capital Mobilization Mandate',
    cadence: '3–9 months, staged',
    description:
      'Positioning, investor and lender mapping, and managed outreach through to term sheets, tailored to the instrument and investor base you are targeting.',
    outputs: ['Capital-raise plan', 'Investor memorandum', 'Term sheet / term matrix'],
  },
  'business-development': {
    title: 'Partnership Development Sprint',
    cadence: '6–10 weeks',
    description:
      'A structured partnership sprint: target mapping, value-case development, outreach, and a framework for negotiating and governing the relationship.',
    outputs: ['Partner target list', 'Value case', 'Partnership framework'],
  },
  other: {
    title: 'Individually Scoped Advisory Engagement',
    cadence: 'Scoped after an initial conversation',
    description:
      'A bespoke mandate shaped around your specific objective, constraints, and decision timeline after a confidential scoping discussion.',
    outputs: ['Scoping note', 'Tailored workplan', 'Defined deliverables'],
  },
}

const STEPS = [
  { id: 1, label: 'Institution type', Icon: Building2 },
  { id: 2, label: 'Primary need', Icon: Target },
  { id: 3, label: 'Timeline', Icon: Timer },
]

const NEEDS = CONSULTING_SERVICES

export default function FitFinder() {
  const [step, setStep] = useState(1)
  const [institutionValue, setInstitutionValue] = useState('')
  const [need, setNeed] = useState('')
  const [timelineValue, setTimelineValue] = useState('')

  const institution = INSTITUTIONS.find((i) => i.value === institutionValue)
  const timeline = TIMELINES.find((t) => t.value === timelineValue)
  const needLabel = NEEDS.find((n) => n.value === need)?.label ?? ''
  const engagement = useMemo(() => ENGAGEMENTS[need] ?? ENGAGEMENTS.other, [need])

  const complete = Boolean(institution && need && timeline)

  const query = useMemo(() => {
    const params = new URLSearchParams()
    if (need) params.set('service', need)
    if (institution?.sector) params.set('sector', institution.sector)
    if (institution?.otherSector) params.set('otherSector', institution.otherSector)
    if (institution) params.set('institution', institution.label)
    if (timeline) params.set('timeline', `${timeline.label} (${timeline.note})`)
    return params.toString()
  }, [need, institution, timeline])

  function reset() {
    setStep(1)
    setInstitutionValue('')
    setNeed('')
    setTimelineValue('')
  }

  const optionClass = (selected: boolean) =>
    `flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-semibold transition-colors ${
      selected
        ? 'border-[#C9AD76] bg-[#C9AD76]/12 text-[#102337]'
        : 'border-[#D9D7D0] bg-white text-[#102337] hover:border-[#C9AD76]/70'
    }`

  return (
    <div className="rounded-2xl border border-[#D9D7D0] bg-white p-5 md:p-6 shadow-sm">
      <div className="flex flex-wrap items-center gap-1">
        <span className="font-label-sm text-label-sm uppercase tracking-widest text-[#C9AD76] font-semibold">
          Engagement fit finder
        </span>
      </div>
      <h2 className="mt-2 font-headline-sm text-headline-sm text-[#102337]">
        Mandate Scope &amp; Engagement Fit Finder
      </h2>
      <p className="mt-1 text-sm text-[#59636E]">
        Three quick questions to suggest an engagement structure and pre-fill your inquiry or
        strategy call.
      </p>

      {/* Step rail */}
      <ol className="mt-5 grid grid-cols-3 gap-2" aria-label="Progress">
        {STEPS.map(({ id, label, Icon }) => {
          const state = id < step || (step === 4 && id <= 3) ? 'done' : id === step ? 'current' : 'todo'
          return (
            <li
              key={id}
              className={`flex flex-col items-center gap-1.5 rounded-lg border px-2 py-2 text-center transition-colors ${
                state === 'current'
                  ? 'border-[#102337] bg-[#102337] text-white'
                  : state === 'done'
                    ? 'border-[#C9AD76]/60 bg-[#C9AD76]/10 text-[#102337]'
                    : 'border-[#D9D7D0] text-[#59636E]'
              }`}
              aria-current={state === 'current' ? 'step' : undefined}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="text-[11px] font-semibold leading-tight">{label}</span>
            </li>
          )
        })}
      </ol>

      {step === 4 && complete ? (
        <div className="mt-5" aria-live="polite">
          <div className="rounded-xl border border-[#C9AD76]/50 bg-[#C9AD76]/10 p-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#102337]">
              Suggested engagement
            </p>
            <h3 className="mt-1 text-lg font-bold text-[#102337]">{engagement.title}</h3>
            <p className="mt-0.5 text-xs font-semibold text-[#C9AD76]">{engagement.cadence}</p>
            <p className="mt-2 text-sm leading-relaxed text-[#59636E]">{engagement.description}</p>
            <ul className="mt-3 grid gap-1.5 sm:grid-cols-3">
              {engagement.outputs.map((output) => (
                <li key={output} className="flex items-start gap-1.5 text-xs font-medium text-[#102337]">
                  <CheckCircle2 className="mt-0.5 w-3.5 h-3.5 shrink-0 text-[#087F75]" aria-hidden="true" />
                  {output}
                </li>
              ))}
            </ul>
          </div>

          <dl className="mt-4 grid gap-2 text-xs sm:grid-cols-3">
            {[
              ['Institution', institution?.label],
              ['Primary need', needLabel],
              ['Timeline', `${timeline?.label} · ${timeline?.note}`],
            ].map(([term, value]) => (
              <div key={term} className="rounded-lg bg-[#F5F3EE] px-3 py-2">
                <dt className="font-semibold uppercase tracking-wide text-[#59636E]">{term}</dt>
                <dd className="mt-0.5 font-semibold text-[#102337]">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <Link
              href={`/contact?${query}#inquiry-form`}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#087F75] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#066860]"
            >
              Pre-fill mandate inquiry
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </Link>
            <Link
              href={`/contact?${query}#schedule`}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#102337] px-4 py-3 text-sm font-semibold text-[#102337] transition-colors hover:bg-[#F5F3EE]"
            >
              <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
              Book a strategy call
            </Link>
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-3 text-sm font-semibold text-[#59636E] transition-colors hover:text-[#102337]"
            >
              <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
              Start over
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-5">
          {step === 1 && (
            <div>
              <p className="mb-3 text-sm font-semibold text-[#102337]">
                What type of institution are you with?
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {INSTITUTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={institutionValue === option.value}
                    onClick={() => {
                      setInstitutionValue(option.value)
                      setStep(2)
                    }}
                    className={optionClass(institutionValue === option.value)}
                  >
                    {option.label}
                    <ArrowRight className="w-4 h-4 shrink-0 opacity-50" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <p className="mb-3 text-sm font-semibold text-[#102337]">
                What is your primary need?
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {NEEDS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={need === option.value}
                    onClick={() => {
                      setNeed(option.value)
                      setStep(3)
                    }}
                    className={optionClass(need === option.value)}
                  >
                    {option.label}
                    <ArrowRight className="w-4 h-4 shrink-0 opacity-50" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <p className="mb-3 text-sm font-semibold text-[#102337]">
                What is your decision timeline?
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {TIMELINES.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={timelineValue === option.value}
                    onClick={() => setTimelineValue(option.value)}
                    className={optionClass(timelineValue === option.value)}
                  >
                    <span className="flex flex-col">
                      {option.label}
                      <span className="text-xs font-medium text-[#59636E]">{option.note}</span>
                    </span>
                    {timelineValue === option.value && (
                      <CheckCircle2 className="w-4 h-4 shrink-0 text-[#087F75]" aria-hidden="true" />
                    )}
                  </button>
                ))}
              </div>
              <div className="mt-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="rounded-lg border border-[#D9D7D0] px-4 py-2.5 text-sm font-semibold text-[#102337] transition-colors hover:bg-[#F5F3EE]"
                >
                  Back
                </button>
                <button
                  type="button"
                  disabled={!timelineValue}
                  onClick={() => setStep(4)}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#102337] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1B3659] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  See suggested fit
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && need && (
            <p className="mt-3 text-xs text-[#59636E]">
              Based on <strong className="text-[#102337]">{needLabel}</strong>. You can still change
              any answer with Start over.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
