import { Fraunces, Inter } from 'next/font/google'

/** Shared editorial type pairing: Inter for UI, Fraunces for display/numerals. */
export const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
})

export const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-fraunces',
  display: 'swap',
})

export const fontClassNames = `${inter.variable} ${fraunces.variable}`
