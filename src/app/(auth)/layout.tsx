import type { Metadata } from 'next'
import React from 'react'
import Link from 'next/link'
import { Plus_Jakarta_Sans } from 'next/font/google'
import { ArrowLeft } from 'lucide-react'
import AuthShowcase from '@/components/auth/AuthShowcase'
import { ThemeProvider } from '@/components/theme/ThemeProvider'
import { themeInitScript } from '@/components/theme/themeScript'
import '../globals.css'

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
})

export const metadata: Metadata = {
  robots: { index: false, follow: true },
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={jakarta.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="bg-[#F5F3EE] text-[#102337] min-h-dvh flex flex-col lg:h-dvh lg:overflow-hidden">
        <ThemeProvider>
        {/* Slim brand bar */}
        <header className="pc-site-header shrink-0 border-b border-white/10 bg-[#102337]">
          <div className="mx-auto flex h-12 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <Link href="/" className="pc-header-logo flex flex-col leading-tight">
              <span className="text-base font-bold tracking-tight text-white">
                Pulse Consultant
              </span>
              <span className="pc-header-logo-sub text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C9AD76]">
                Strategic Advisory
              </span>
            </Link>
            <Link
              href="/"
              className="pc-header-link inline-flex items-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-xs font-semibold text-white/80 transition-colors hover:border-[#C9AD76]/60 hover:text-[#C9AD76]"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Back to site
            </Link>
          </div>
        </header>

        <main className="flex w-full flex-1 items-center justify-center px-4 py-3 sm:px-6 lg:min-h-0 lg:overflow-hidden lg:px-8 lg:py-2">
          {/* One unified split surface: the two panels meet at a zero-gap seam. */}
          <div className="grid w-full max-w-6xl grid-cols-1 overflow-hidden rounded-3xl border border-[#D9D7D0] bg-white shadow-[0_30px_80px_-45px_rgba(16,36,61,0.55)] lg:max-h-full lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
            <AuthShowcase />
            <div className="flex w-full items-center justify-center bg-white lg:border-l lg:border-[#D9D7D0]">
              {children}
            </div>
          </div>
        </main>

        <footer className="shrink-0 border-t border-[#D9D7D0] py-1.5 text-center text-xs text-[#59636E]">
          © 2026 Pulse Consultant ·{' '}
          <Link href="/contact" className="font-semibold text-primary hover:underline">
            Contact
          </Link>
        </footer>
        </ThemeProvider>
      </body>
    </html>
  )
}
