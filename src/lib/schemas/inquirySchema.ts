import { z } from 'zod'

export const CONSULTING_SERVICES = [
  { value: 'banking-strategy', label: 'Banking Strategy & Transformation' },
  { value: 'corporate-finance', label: 'Corporate Finance & Transaction Advisory' },
  { value: 'capital-mobilization', label: 'Capital Mobilization & Investment Advisory' },
  { value: 'business-development', label: 'Business Development & Strategic Partnerships' },
] as const

export const SECTORS = [
  { value: 'banking-financial-institutions', label: 'Banking & Financial Institutions' },
  { value: 'capital-markets', label: 'Capital Markets & Securities' },
  { value: 'sovereign-public-sector', label: 'Sovereign & Public Sector' },
  { value: 'infrastructure-project-finance', label: 'Infrastructure & Project Finance' },
  { value: 'private-equity-asset-management', label: 'Private Equity & Asset Management' },
] as const

export const inquirySchema = z.object({
  fullName: z.string().min(2, 'Please enter your full name'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().min(7, 'Please enter a valid phone number'),
  company: z.string().min(1, 'Please enter your company name'),
  service: z.enum(
    CONSULTING_SERVICES.map((s) => s.value) as [string, ...string[]],
    { error: () => 'Please select a consulting service' }
  ),
  sector: z.enum(
    SECTORS.map((s) => s.value) as [string, ...string[]],
    { error: () => 'Please select your industry sector' }
  ),
  message: z.string().min(20, 'Please describe your business challenge (min 20 characters)'),
  turnstileToken: z.string().min(1, 'Please complete the security check'),
})

export type InquiryFormData = z.infer<typeof inquirySchema>
