import type { Metadata } from 'next'
import React from 'react'
import Link from 'next/link'
import { Plus_Jakarta_Sans } from 'next/font/google'
import { ArrowLeft } from 'lucide-react'
import AuthShowcase from '@/components/auth/AuthShowcase'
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
    <html lang="en" className={jakarta.variable}>
      <body className="bg-[#F5F7FA] min-h-screen flex flex-col">
        {/* Slim brand bar */}
        <header className="h-14 bg-[#10243D] flex items-center justify-between px-6 shrink-0">
          <Link href="/" className="flex flex-col leading-tight">
            <span className="text-sm font-bold text-white tracking-tight">
              Pulse Consultant
            </span>
            <span className="text-[9px] font-semibold text-[#C5A15B] uppercase tracking-widest">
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

        <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-8 lg:py-10 grid lg:grid-cols-[1.05fr_0.95fr] gap-8 items-center">
          <AuthShowcase />
          <div className="flex items-center justify-center">
            {children}
          </div>
        </main>

        <footer className="py-4 text-center text-xs text-[#94A3B8]">
          © 2026 Pulse Consultant Ltd ·{' '}
          <Link href="/contact" className="hover:text-[#087F75] transition-colors">
            Contact
          </Link>
        </footer>
      </body>
    </html>
  )
}
