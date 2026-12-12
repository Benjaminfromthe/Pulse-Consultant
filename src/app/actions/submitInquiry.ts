'use server'

import { getCurrentUser } from '@/app/actions/auth'
import { inquirySchema, CONSULTING_SERVICES, SECTORS } from '@/lib/schemas/inquirySchema'
import { getPayloadClient } from '@/lib/payload'
import {
  renderAdvisorEmail,
  sendAdvisorNotification,
} from '@/lib/notifications'
import { REQUEST_CONFIRMATION_MESSAGE } from '@/lib/requestMessages'

export type SubmitInquiryState = {
  success: boolean
  message: string
  errors?: Record<string, string[]>
}

export async function submitInquiry(
  _prevState: SubmitInquiryState,
  formData: FormData
): Promise<SubmitInquiryState> {
  // Browsing is public; completing a mandate inquiry requires an account so
  // the request can be tied to a known profile and contacted reliably.
  const user = await getCurrentUser()
  if (!user) {
    return {
      success: false,
      message: 'Please sign in or create an account to send your inquiry.',
    }
  }

  const raw = {
    fullName: formData.get('fullName'),
    email: formData.get('email'),
    phone: formData.get('phone'),
    company: formData.get('company'),
    service: formData.get('service'),
    sector: formData.get('sector'),
    message: formData.get('message'),
  }

  const result = inquirySchema.safeParse(raw)
  if (!result.success) {
    return {
      success: false,
      message: 'Please correct the errors below.',
      errors: result.error.flatten().fieldErrors as Record<string, string[]>,
    }
  }

  const inquiry = result.data

  // Persist first so a transport hiccup never loses the request. A database
  // failure must not stop the email notification from reaching the advisor.
  try {
    const payload = await getPayloadClient()
    await payload.create({
      collection: 'inquiries',
      data: {
        fullName: inquiry.fullName,
        email: inquiry.email,
        phone: inquiry.phone,
        company: inquiry.company,
        service: inquiry.service,
        sector: inquiry.sector,
        message: inquiry.message,
        status: 'new',
        source: 'contact-page',
      },
      overrideAccess: true,
    })
  } catch (err) {
    console.error('Failed to log inquiry to database:', err)
  }

  const serviceLabel =
    CONSULTING_SERVICES.find((s) => s.value === inquiry.service)?.label ?? inquiry.service
  const sectorLabel = SECTORS.find((s) => s.value === inquiry.sector)?.label ?? inquiry.sector

  const notification = await sendAdvisorNotification({
    subject: `New Inquiry: ${serviceLabel} — ${inquiry.company}`,
    replyTo: inquiry.email,
    html: renderAdvisorEmail({
      heading: 'New Client Inquiry',
      subheading: 'Pulse Consultant — Website Submission',
      rows: [
        { label: 'Name', value: inquiry.fullName },
        { label: 'Email', value: inquiry.email },
        { label: 'Phone', value: inquiry.phone },
        { label: 'Company', value: inquiry.company },
        { label: 'Service', value: serviceLabel },
        { label: 'Sector', value: sectorLabel },
      ],
      bodyLabel: 'Business Challenge',
      body: inquiry.message,
    }),
  })

  if (!notification.ok) {
    // Keep the visitor on the form so they can retry once mail transport is
    // available again.
    console.error(
      `[inquiry] saved for ${inquiry.email} but the advisor notification failed.`,
    )
    return { success: false, message: notification.message }
  }

  return { success: true, message: REQUEST_CONFIRMATION_MESSAGE }
}
