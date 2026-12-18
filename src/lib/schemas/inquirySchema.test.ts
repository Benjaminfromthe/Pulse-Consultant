import { describe, expect, it } from 'vitest'
import { inquirySchema } from './inquirySchema'

const base = {
  fullName: 'Ada Lovelace',
  email: 'ada@example.com',
  phone: '+250 788 000 000',
  company: 'Analytical Engines Ltd',
  service: 'banking-strategy',
  sector: 'capital-markets',
  message: 'We need support preparing a board-level strategy review this quarter.',
}

describe('inquirySchema', () => {
  it('accepts an inquiry with only the three required fields', () => {
    const result = inquirySchema.safeParse({
      fullName: 'Ada Lovelace',
      email: 'ada@example.com',
      message: 'We need support preparing a board-level strategy review this quarter.',
    })
    expect(result.success).toBe(true)
  })

  it('accepts a standard inquiry without custom Other text', () => {
    const result = inquirySchema.safeParse({ ...base, otherService: undefined, otherSector: undefined })
    expect(result.success).toBe(true)
  })

  it('requires custom text when Other is selected for either field', () => {
    const result = inquirySchema.safeParse({
      ...base,
      service: 'other',
      sector: 'other',
      otherService: '   ',
      otherSector: '',
    })

    expect(result.success).toBe(false)
    if (result.success) return
    const paths = result.error.issues.map((issue) => issue.path.join('.'))
    expect(paths).toContain('otherService')
    expect(paths).toContain('otherSector')
  })

  it('returns trimmed custom values when Other is selected', () => {
    const result = inquirySchema.safeParse({
      ...base,
      service: 'other',
      sector: 'other',
      otherService: '  Treasury risk advisory  ',
      otherSector: '  Insurance and pensions  ',
    })

    expect(result.success).toBe(true)
    if (!result.success) return
    expect(result.data.otherService).toBe('Treasury risk advisory')
    expect(result.data.otherSector).toBe('Insurance and pensions')
  })
})
