'use client'

import { useActionState, useEffect, useRef, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  inquirySchema,
  type InquiryFormData,
  CONSULTING_SERVICES,
  SECTORS,
} from '@/lib/schemas/inquirySchema'
import { submitInquiry } from '@/app/actions/submitInquiry'
import AuthGateModal from '@/components/auth/AuthGateModal'
import { useAuthSession } from '@/components/auth/AuthSessionProvider'
import { useAuthGate } from '@/hooks/useAuthGate'

const initialState: import('@/app/actions/submitInquiry').SubmitInquiryState = {
  success: false,
  message: '',
}

interface InquiryFormProps {
  prefilledService?: string
}

export default function InquiryForm({ prefilledService }: InquiryFormProps) {
  const [state, formAction, isPending] = useActionState(submitInquiry, initialState)
  const formRef = useRef<HTMLFormElement>(null)
  const { status, user } = useAuthSession()
  const { gateState, requireAuth, closeGate } = useAuthGate(status)
  const searchParams = useSearchParams()

  // The fit finder and other deep links can pre-fill the mandate form via the
  // query string. Only accept values the schema knows about.
  const queryService = searchParams.get('service') ?? ''
  const querySector = searchParams.get('sector') ?? ''
  const queryOtherSector = searchParams.get('otherSector') ?? ''
  const queryInstitution = searchParams.get('institution') ?? ''
  const queryTimeline = searchParams.get('timeline') ?? ''

  const initialService =
    prefilledService && CONSULTING_SERVICES.some((s) => s.value === prefilledService)
      ? prefilledService
      : CONSULTING_SERVICES.some((s) => s.value === queryService)
        ? queryService
        : undefined
  const initialSector = SECTORS.some((s) => s.value === querySector) ? querySector : undefined
  const initialMessage = [
    queryInstitution && `Institution type: ${queryInstitution}.`,
    queryTimeline && `Decision timeline: ${queryTimeline}.`,
  ]
    .filter(Boolean)
    .join(' ')

  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    watch,
    formState: { errors },
  } = useForm<InquiryFormData>({
    resolver: zodResolver(inquirySchema),
    defaultValues: {
      service: initialService as InquiryFormData['service'],
      otherService: '',
      sector: initialSector as InquiryFormData['sector'],
      otherSector: initialSector === 'other' ? queryOtherSector : '',
      message: initialMessage,
    },
  })

  const selectedService = watch('service')
  const selectedSector = watch('sector')
  const selectedOtherService = watch('otherService')
  const selectedOtherSector = watch('otherSector')
  const selectedCompany = watch('company')

  const serviceLabel =
    CONSULTING_SERVICES.find((s) => s.value === selectedService)?.label ?? ''
  const sectorLabel = SECTORS.find((s) => s.value === selectedSector)?.label ?? ''
  const summaryService =
    selectedService === 'other'
      ? (selectedOtherService ?? '').trim() || 'Other (not yet specified)'
      : serviceLabel
  const summarySector =
    selectedSector === 'other'
      ? (selectedOtherSector ?? '').trim() || 'Other (not yet specified)'
      : sectorLabel

  // Pre-fill known profile details once the session resolves. Never overwrite
  // anything the visitor has already typed.
  useEffect(() => {
    if (status !== 'authenticated' || !user) return
    const current = getValues()
    if (!current.fullName && user.name) {
      setValue('fullName', user.name, { shouldDirty: false })
    }
    if (!current.email && user.email) {
      setValue('email', user.email, { shouldDirty: false })
    }
    if (!current.phone && user.phone) {
      setValue('phone', user.phone, { shouldDirty: false })
    }
  }, [status, user, getValues, setValue])

  const inputClass =
    'border border-[#D9D7D0] rounded px-4 py-3 text-sm font-jakarta text-slate-800 w-full focus:outline-none focus:border-teal focus:ring-2 focus:ring-teal/15 transition-colors'
  const labelClass = 'block text-sm font-semibold text-navy mb-1.5 font-jakarta'
  const errorClass = 'text-red-500 text-xs mt-1'

  const onSubmit = useCallback(() => {
    const form = formRef.current
    requireAuth(
      () => {
        if (!form) return
        const fd = new FormData(form)
        void formAction(fd)
      },
      {
        reason: 'To send an inquiry, please sign in or create a free account.',
        returnTo: '/contact#inquiry-form',
      },
    )
  }, [formAction, requireAuth])

  const gateModal = (
    <AuthGateModal
      open={gateState.open}
      onClose={closeGate}
      reason={gateState.options.reason}
      returnTo={gateState.options.returnTo}
    />
  )

  if (state.success) {
    return (
      <>
        <div className="bg-teal/5 border border-teal/30 rounded-lg p-10 text-center">
          <div className="w-16 h-16 rounded-full bg-teal/10 flex items-center justify-center mx-auto mb-5">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="#087F75"
              strokeWidth={2}
              className="w-8 h-8"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h3 className="text-navy font-semibold text-2xl mb-3">Inquiry Sent</h3>
          <p className="font-jakarta text-slate-600 text-sm leading-relaxed">{state.message}</p>
        </div>
        {gateModal}
      </>
    )
  }

  return (
    <>
      {/* eslint-disable-next-line react-hooks/refs */}
      <form ref={formRef} onSubmit={handleSubmit(onSubmit)} noValidate>
        {state.message && !state.success && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-600 text-sm">
            {state.message}
          </div>
        )}

        <p className="mb-5 text-xs leading-relaxed text-[#59636E]">
          Three details are enough to start. We review every inquiry for suitability and
          conflicts before any discussion; nothing is shared publicly.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
          <div>
            <label htmlFor="fullName" className={labelClass}>
              Full Name *
            </label>
            <input
              id="fullName"
              type="text"
              placeholder="Dr. Emmanuel Okafor"
              className={inputClass}
              {...register('fullName')}
            />
            {(errors.fullName || state.errors?.fullName) && (
              <p className={errorClass}>
                {errors.fullName?.message || state.errors?.fullName?.[0]}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="email" className={labelClass}>
              Email Address *
            </label>
            <input
              id="email"
              type="email"
              placeholder="email@company.com"
              className={inputClass}
              {...register('email')}
            />
            {(errors.email || state.errors?.email) && (
              <p className={errorClass}>{errors.email?.message || state.errors?.email?.[0]}</p>
            )}
          </div>
          <div>
            <label htmlFor="phone" className={labelClass}>
              Phone Number (optional)
            </label>
            <input
              id="phone"
              type="tel"
              placeholder="+250 788 000 000"
              className={inputClass}
              {...register('phone')}
            />
            {(errors.phone || state.errors?.phone) && (
              <p className={errorClass}>{errors.phone?.message || state.errors?.phone?.[0]}</p>
            )}
          </div>
          <div>
            <label htmlFor="company" className={labelClass}>
              Company Name (optional)
            </label>
            <input
              id="company"
              type="text"
              placeholder="Your Organisation"
              className={inputClass}
              {...register('company')}
            />
            {(errors.company || state.errors?.company) && (
              <p className={errorClass}>
                {errors.company?.message || state.errors?.company?.[0]}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
          <div>
            <label htmlFor="service" className={labelClass}>
              Consulting Service (optional)
            </label>
            <select id="service" className={inputClass} {...register('service')}>
              <option value="">Select a service…</option>
              {CONSULTING_SERVICES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
            {(errors.service || state.errors?.service) && (
              <p className={errorClass}>
                {errors.service?.message || state.errors?.service?.[0]}
              </p>
            )}
            {selectedService === 'other' && (
              <div className="mt-3">
                <label htmlFor="otherService" className={labelClass}>
                  Specify your service *
                </label>
                <input
                  id="otherService"
                  type="text"
                  required
                  aria-required="true"
                  maxLength={160}
                  placeholder="e.g. Treasury risk and balance-sheet advisory"
                  className={inputClass}
                  {...register('otherService')}
                />
                {(errors.otherService || state.errors?.otherService) && (
                  <p className={errorClass}>
                    {errors.otherService?.message || state.errors?.otherService?.[0]}
                  </p>
                )}
              </div>
            )}
          </div>
          <div>
            <label htmlFor="sector" className={labelClass}>
              Industry Sector (optional)
            </label>
            <select id="sector" className={inputClass} {...register('sector')}>
              <option value="">Select your sector…</option>
              {SECTORS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
            {(errors.sector || state.errors?.sector) && (
              <p className={errorClass}>{errors.sector?.message || state.errors?.sector?.[0]}</p>
            )}
            {selectedSector === 'other' && (
              <div className="mt-3">
                <label htmlFor="otherSector" className={labelClass}>
                  Specify your industry sector *
                </label>
                <input
                  id="otherSector"
                  type="text"
                  required
                  aria-required="true"
                  maxLength={160}
                  placeholder="e.g. Insurance and pensions"
                  className={inputClass}
                  {...register('otherSector')}
                />
                {(errors.otherSector || state.errors?.otherSector) && (
                  <p className={errorClass}>
                    {errors.otherSector?.message || state.errors?.otherSector?.[0]}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="mb-5">
          <label htmlFor="message" className={labelClass}>
            Business Challenge *
          </label>
          <textarea
            id="message"
            rows={5}
            placeholder="Describe your business challenge or the services you're interested in…"
            className={`${inputClass} resize-y`}
            {...register('message')}
          />
          {(errors.message || state.errors?.message) && (
            <p className={errorClass}>{errors.message?.message || state.errors?.message?.[0]}</p>
          )}
        </div>

        {/* Compact pre-send brief: confirms what will be submitted. */}
        <div className="mb-5 rounded-lg border border-[#D9D7D0] bg-[#F5F3EE] p-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#59636E]">
            Inquiry brief summary
          </p>
          <dl className="mt-2 grid gap-x-4 gap-y-1.5 text-sm sm:grid-cols-2">
            <div className="flex gap-1.5">
              <dt className="shrink-0 text-[#59636E]">Service:</dt>
              <dd className="font-semibold text-[#102337]">
                {summaryService || 'Not selected'}
              </dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="shrink-0 text-[#59636E]">Sector:</dt>
              <dd className="font-semibold text-[#102337]">
                {summarySector || 'Not selected'}
              </dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="shrink-0 text-[#59636E]">Company:</dt>
              <dd className="font-semibold text-[#102337]">
                {(selectedCompany ?? '').trim() || 'Not entered'}
              </dd>
            </div>
            {queryInstitution && (
              <div className="flex gap-1.5">
                <dt className="shrink-0 text-[#59636E]">Institution:</dt>
                <dd className="font-semibold text-[#102337]">{queryInstitution}</dd>
              </div>
            )}
            {queryTimeline && (
              <div className="flex gap-1.5 sm:col-span-2">
                <dt className="shrink-0 text-[#59636E]">Timeline:</dt>
                <dd className="font-semibold text-[#102337]">{queryTimeline}</dd>
              </div>
            )}
          </dl>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full bg-teal hover:bg-teal/90 disabled:opacity-60 text-white font-semibold font-jakarta py-3.5 px-6 rounded transition-colors flex items-center justify-center gap-2"
        >
          {isPending ? (
            <>
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              Sending…
            </>
          ) : (
            'Send Inquiry'
          )}
        </button>
      </form>
      {gateModal}
    </>
  )
}
