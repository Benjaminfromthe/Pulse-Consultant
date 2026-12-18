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

/** Optional select: an empty string means "not selected" and normalises to undefined. */
const optionalEnum = (values: readonly string[], message: string) =>
  z
    .string()
    .refine((value) => value === '' || values.includes(value), message)
    .transform((value) => (value === '' ? undefined : value))
    .optional()

export const inquirySchema = z
  .object({
    fullName: z.string().min(2, 'Please enter your full name'),
    email: z.string().email('Please enter a valid email address'),
    phone: z.string().trim().max(40, 'Please keep the phone number under 40 characters').optional(),
    company: z.string().trim().max(120, 'Please keep the company name under 120 characters').optional(),
    service: optionalEnum(
      CONSULTING_SERVICES.map((s) => s.value),
      'Please select a valid consulting service'
    ),
    otherService: trimmedOptionalText(160, 'Please keep the service description under 160 characters'),
    sector: optionalEnum(
      SECTORS.map((s) => s.value),
      'Please select a valid industry sector'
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
