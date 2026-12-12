import { z } from 'zod'

export const CONSULTING_SERVICES = [
  { value: 'banking-strategy', label: 'Banking Strategy & Transformation' },
  { value: 'corporate-finance', label: 'Corporate Finance & Transaction Advisory' },
  { value: 'capital-mobilization', label: 'Capital Mobilization & Investment Advisory' },
  { value: 'business-development', label: 'Business Development & Strategic Partnerships' },
  { value: 'other', label: 'Other' },
] as const

export const SECTORS = [
  { value: 'banking-financial-institutions', label: 'Banking & Financial Institutions' },
  { value: 'capital-markets', label: 'Capital Markets & Securities' },
  { value: 'sovereign-public-sector', label: 'Sovereign & Public Sector' },
  { value: 'infrastructure-project-finance', label: 'Infrastructure & Project Finance' },
  { value: 'private-equity-asset-management', label: 'Private Equity & Asset Management' },
  { value: 'other', label: 'Other' },
] as const

/**
 * Trim custom "Other" text coming from FormData. The conditional input is only
 * rendered when "Other" is selected, so the field is optional at the type level
 * and enforced by the superRefine below.
 */
const trimmedOptionalText = (max: number, message: string) =>
  z.string().trim().max(max, message).optional()

export const inquirySchema = z
  .object({
    fullName: z.string().min(2, 'Please enter your full name'),
    email: z.string().email('Please enter a valid email address'),
    phone: z.string().min(7, 'Please enter a valid phone number'),
    company: z.string().min(1, 'Please enter your company name'),
    service: z.enum(
      CONSULTING_SERVICES.map((s) => s.value) as [string, ...string[]],
      { error: () => 'Please select a consulting service' }
    ),
    otherService: trimmedOptionalText(160, 'Please keep the service description under 160 characters'),
    sector: z.enum(
      SECTORS.map((s) => s.value) as [string, ...string[]],
      { error: () => 'Please select your industry sector' }
    ),
    otherSector: trimmedOptionalText(160, 'Please keep the sector description under 160 characters'),
    message: z.string().min(20, 'Please describe your business challenge (min 20 characters)'),
  })
  .superRefine((data, ctx) => {
    if (data.service === 'other' && !(data.otherService ?? '').trim()) {
      ctx.addIssue({
        code: 'custom',
        path: ['otherService'],
        message: 'Please specify your consulting service',
      })
    }
    if (data.sector === 'other' && !(data.otherSector ?? '').trim()) {
      ctx.addIssue({
        code: 'custom',
        path: ['otherSector'],
        message: 'Please specify your industry sector',
      })
    }
  })

export type InquiryFormData = z.infer<typeof inquirySchema>
export type InquiryInput = z.input<typeof inquirySchema>
