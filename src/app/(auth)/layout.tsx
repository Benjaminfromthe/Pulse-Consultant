import type { Metadata } from 'next'
import React from 'react'
import Link from 'next/link'
import { Plus_Jakarta_Sans } from 'next/font/google'
import { ArrowLeft } from 'lucide-react'
import AuthShowcase from '@/components/auth/AuthShowcase'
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
      <body className="bg-[#F5F3EE] text-[#102337] min-h-dvh flex flex-col">
        {/* Slim brand bar */}
        <header className="pc-site-header shrink-0 border-b border-white/10 bg-[#102337]">
          <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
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

        <main className="w-full flex-1">
          <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-4 pb-20 pt-16 sm:px-6 sm:pb-24 sm:pt-20 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-16 lg:px-8 lg:pb-32 lg:pt-28 xl:gap-20">
            <AuthShowcase />
            <div className="flex w-full justify-center lg:justify-end">{children}</div>
          </div>
        </main>

        <footer className="border-t border-[#D9D7D0] py-4 text-center text-xs text-[#59636E]">
          © 2026 Pulse Consultant ·{' '}
          <Link href="/contact" className="font-semibold text-primary hover:underline">
            Contact
          </Link>
        </footer>
      </body>
    </html>
  )
}
