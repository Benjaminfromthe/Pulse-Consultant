'use server'

import { getCurrentUser } from '@/app/actions/auth'
import { getPayloadClient } from '@/lib/payload'
import { renderAdvisorEmail, sendAdvisorNotification } from '@/lib/notifications'
import { REQUEST_CONFIRMATION_MESSAGE } from '@/lib/requestMessages'

export type SubmitBookingInput = {
  name: string
  email: string
  phone?: string
  date: string
  timeSlot: string
  timezone: string
  mandate?: string
}

export type SubmitBookingState = {
  success: boolean
  message: string
  errors?: Record<string, string>
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/
const ALLOWED_SLOTS = new Set(['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00'])
const MAX_TEXT = 200
const MAX_MANDATE = 5000

function text(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

export async function submitBooking(input: SubmitBookingInput): Promise<SubmitBookingState> {
  // Browsing is public; requesting a strategy call requires an account.
  const user = await getCurrentUser()
  if (!user) {
    return {
      success: false,
      message: 'Please sign in or create an account to book a strategy call.',
    }
  }

  const name = text(input?.name, MAX_TEXT)
  const email = text(input?.email || user.email, MAX_TEXT).toLowerCase()
  const phone = text(input?.phone, MAX_TEXT)
  const date = text(input?.date, 10)
  const timeSlot = text(input?.timeSlot, 5)
  const timezone = text(input?.timezone, 64) || 'UTC'
  const mandate = text(input?.mandate, MAX_MANDATE)

  const errors: Record<string, string> = {}
  if (name.length < 2) errors.name = 'Your name is required.'
  if (!EMAIL_PATTERN.test(email)) errors.email = 'Enter a valid email address.'
  if (!DATE_PATTERN.test(date)) errors.date = 'Choose a valid date.'
  if (!TIME_PATTERN.test(timeSlot) || !ALLOWED_SLOTS.has(timeSlot)) {
    errors.timeSlot = 'Choose an available time slot.'
  }

  if (DATE_PATTERN.test(date)) {
    const requested = new Date(`${date}T00:00:00.000Z`)
    const today = new Date()
    const todayIso = today.toISOString().slice(0, 10)
    if (Number.isNaN(requested.getTime()) || date < todayIso) {
      errors.date = 'Choose a future date.'
    } else if (requested.getUTCDay() === 0 || requested.getUTCDay() === 6) {
      errors.date = 'Strategy calls are available on weekdays only.'
    }
  }

  if (Object.keys(errors).length > 0) {
    return { success: false, message: 'Please correct the errors below.', errors }
  }

  // Persist the request first so a mail-transport failure never loses it.
  try {
    const payload = await getPayloadClient()
    await payload.create({
      collection: 'bookings',
      data: {
        name,
        email,
        phone: phone || undefined,
        date,
        timeSlot,
        timezone,
        mandate: mandate || undefined,
        status: 'requested',
        source: 'website-calendar',
      },
      overrideAccess: true,
    })
  } catch (err) {
    console.error('Failed to log booking request to database:', err)
  }

  const notification = await sendAdvisorNotification({
    subject: `New Strategy Call Request — ${name} — ${date} ${timeSlot}`,
    replyTo: email,
    html: renderAdvisorEmail({
      heading: 'New Strategy Call Request',
      subheading: 'Pulse Consultant — Website Booking',
      rows: [
        { label: 'Name', value: name },
        { label: 'Email', value: email },
        { label: 'Phone', value: phone || 'Not provided' },
        { label: 'Requested date', value: date },
        { label: 'Requested time', value: `${timeSlot} (${timezone})` },
      ],
      bodyLabel: mandate ? 'Mandate / agenda' : undefined,
      body: mandate || undefined,
    }),
  })

  if (!notification.ok) {
    console.error(`[booking] saved for ${email} but the advisor notification failed.`)
    return { success: false, message: notification.message }
  }

  return { success: true, message: REQUEST_CONFIRMATION_MESSAGE }
}
