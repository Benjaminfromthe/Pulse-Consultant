/**
 * Advisor email notifications for inquiries and strategy-call requests.
 *
 * Transport is configured entirely through environment variables:
 *   - RESEND_API_KEY (required)
 *   - RESEND_FROM_EMAIL (optional sender, must be a Resend-verified address)
 *   - ADVISOR_NOTIFICATION_EMAIL (optional, defaults to the advisor inbox below)
 *
 * Missing/invalid configuration and transport failures return a structured,
 * user-safe error so server actions can surface a clear message instead of
 * silently dropping a request.
 */
import { Resend } from 'resend'

export const DEFAULT_ADVISOR_EMAIL = 'benjaminnshimiye6@gmail.com'

export type NotificationResult =
  | { ok: true }
  | { ok: false; message: string }

const CONFIG_ERROR_MESSAGE =
  'We could not send your request because email notifications are not configured on this server. Please try again later.'

const TRANSPORT_ERROR_MESSAGE =
  'We could not send your request by email right now. Please try again in a moment.'

export function advisorNotificationEmail(): string {
  return process.env.ADVISOR_NOTIFICATION_EMAIL?.trim() || DEFAULT_ADVISOR_EMAIL
}

/** Escape user-provided text before interpolating it into notification HTML. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export async function sendAdvisorNotification({
  subject,
  replyTo,
  html,
}: {
  subject: string
  replyTo?: string
  html: string
}): Promise<NotificationResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim()
  if (!apiKey || apiKey.startsWith('re_placeholder')) {
    console.error(
      '[notifications] RESEND_API_KEY is missing or still a placeholder; advisor notification was not sent.',
    )
    return { ok: false, message: CONFIG_ERROR_MESSAGE }
  }

  const from = process.env.RESEND_FROM_EMAIL?.trim() || 'Pulse Consultant <onboarding@resend.dev>'

  try {
    const resend = new Resend(apiKey)
    const { error } = await resend.emails.send({
      from,
      to: [advisorNotificationEmail()],
      ...(replyTo ? { replyTo } : {}),
      subject,
      html,
    })

    if (error) {
      console.error('[notifications] Resend rejected the advisor notification:', error)
      return { ok: false, message: TRANSPORT_ERROR_MESSAGE }
    }
    return { ok: true }
  } catch (err) {
    console.error('[notifications] Resend request failed:', err)
    return { ok: false, message: TRANSPORT_ERROR_MESSAGE }
  }
}

/** Shared navy/gold email shell so inquiry and booking notifications look alike. */
export function renderAdvisorEmail({
  heading,
  subheading,
  rows,
  bodyLabel,
  body,
}: {
  heading: string
  subheading: string
  rows: Array<{ label: string; value: string }>
  bodyLabel?: string
  body?: string
}): string {
  const rowHtml = rows
    .map(
      (row) =>
        `<tr><td style="padding: 8px 0; color: #59636E; font-size: 13px; width: 160px;">${escapeHtml(
          row.label,
        )}</td><td style="padding: 8px 0; color: #102337; font-weight: 600;">${escapeHtml(
          row.value,
        )}</td></tr>`,
    )
    .join('')

  const bodyHtml =
    bodyLabel && body
      ? `<div style="margin-top: 24px; padding: 16px; background: #F5F3EE; border-radius: 6px; border-left: 3px solid #C9AD76;"><p style="color: #59636E; font-size: 12px; margin: 0 0 8px; text-transform: uppercase; letter-spacing: 0.05em;">${escapeHtml(
          bodyLabel,
        )}</p><p style="color: #102337; margin: 0; line-height: 1.6; white-space: pre-wrap;">${escapeHtml(
          body,
        )}</p></div>`
      : ''

  return `<div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;"><div style="background: #102337; padding: 24px 32px;"><h1 style="color: #C9AD76; font-size: 20px; margin: 0;">${escapeHtml(
    heading,
  )}</h1><p style="color: rgba(255,255,255,0.7); margin: 4px 0 0; font-size: 14px;">${escapeHtml(
    subheading,
  )}</p></div><div style="padding: 32px; background: #FFFFFF; border: 1px solid #D9D7D0;"><table style="width: 100%; border-collapse: collapse;">${rowHtml}</table>${bodyHtml}</div><div style="padding: 16px 32px; background: #F5F3EE; text-align: center;"><p style="color: #59636E; font-size: 12px; margin: 0;">Pulse Consultant — automated website notification. Reply directly to reach the sender.</p></div></div>`
}
