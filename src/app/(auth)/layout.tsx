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
      <body className="bg-[#F5F3EE] min-h-dvh flex flex-col">
        {/* Slim brand bar */}
        <header className="h-12 bg-[#102337] flex items-center justify-between px-6 shrink-0">
          <Link href="/" className="flex flex-col leading-tight">
            <span className="text-sm font-bold text-white tracking-tight">
              Pulse Consultant
            </span>
            <span className="text-[9px] font-semibold text-[#C9AD76] uppercase tracking-widest">
              Strategic Advisory
            </span>
          </Link>
          <Link
            href="/"
            className="flex items-center gap-1.5 text-xs font-semibold text-white/70 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            Back to site
          </Link>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-4 lg:py-5 grid lg:grid-cols-[1.05fr_0.95fr] gap-6 items-center">
          <AuthShowcase />
          <div className="flex items-center justify-center">
            {children}
          </div>
        </main>

        <footer className="py-2 text-center text-xs text-[#59636E]">
          © 2026 Pulse Consultant ·{' '}
          <Link href="/contact" className="hover:text-[#087F75] transition-colors">
            Contact
          </Link>
        </footer>
      </body>
    </html>
  )
}
