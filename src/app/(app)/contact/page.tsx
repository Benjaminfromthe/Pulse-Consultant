import { Suspense } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Calendar, ChevronRight, Lock, Mail, MessageCircle, ShieldCheck } from 'lucide-react'
import InquiryForm from '@/components/contact/InquiryForm'
import CalendarBooking from '@/components/contact/CalendarBooking'

export const metadata: Metadata = {
  title: 'Confidential Mandate Inquiry',
  description: 'Submit a confidential mandate inquiry to independent banking and corporate finance strategy advisory.',
  alternates: { canonical: '/contact' },
}

export default function ContactPage() {
  return (
    <div className="flex flex-col w-full">
      <section className="w-full bg-[#102337] text-white px-margin-mobile py-space-2xl md:px-margin-desktop">
        <div className="flex items-center gap-1 font-label-sm text-label-sm text-white/45 mb-4 text-xs">
          <Link href="/" className="hover:text-white transition-colors">Home</Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <span className="text-[#C9AD76]">Contact</span>
        </div>
        <div className="flex items-center gap-1 mb-3"><Lock className="w-4 h-4 shrink-0 text-[#C9AD76]" aria-hidden="true" /><span className="font-label-sm text-label-sm uppercase tracking-widest text-[#C9AD76] font-semibold">Confidential executive inquiry</span></div>
        <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-white font-semibold leading-tight mb-3">Discuss a Mandate</h1>
        <p className="font-body-md text-body-md text-white/72 leading-relaxed max-w-2xl">Share your objectives, timing, and confidentiality requirements. Senior advisory discussions are scoped discreetly after suitability, conflicts, and relationship checks where applicable.</p>
      </section>

      <section className="w-full bg-[#F5F3EE] px-margin-mobile py-space-xl md:px-margin-desktop"><div className="grid grid-cols-1 sm:grid-cols-3 gap-space-sm max-w-5xl mx-auto">
        <a href="#inquiry-form" className="card-hover rounded-xl border border-[#D9D7D0] bg-white p-5 text-center focus:outline-none focus:ring-2 focus:ring-[#102337]/20"><Mail className="w-5 h-5 mx-auto text-[#102337] shrink-0" aria-hidden="true" /><span className="mt-3 block font-headline-sm text-headline-sm text-[#102337]">Send Inquiry</span><span className="mt-1 block text-sm text-[#59636E]">Confidential mandate details</span></a>
        <a href="#schedule" className="card-hover rounded-xl border border-[#D9D7D0] bg-white p-5 text-center focus:outline-none focus:ring-2 focus:ring-[#102337]/20"><Calendar className="w-5 h-5 mx-auto text-[#C9AD76] shrink-0" aria-hidden="true" /><span className="mt-3 block font-headline-sm text-headline-sm text-[#102337]">Book a Call</span><span className="mt-1 block text-sm text-[#59636E]">Executive conversation</span></a>
        <div className="card-hover rounded-xl border border-[#D9D7D0] bg-white p-5 text-center"><ShieldCheck className="w-5 h-5 mx-auto text-[#102337] shrink-0" aria-hidden="true" /><span className="mt-3 block font-headline-sm text-headline-sm text-[#102337]">Confidentiality</span><span className="mt-1 block text-sm text-[#59636E]">No public disclosure</span></div>
      </div></section>

      <section id="inquiry-form" className="scroll-mt-24 w-full bg-surface px-margin-mobile py-space-2xl md:px-margin-desktop"><div className="max-w-4xl mx-auto rounded-2xl border border-[#D9D7D0] bg-white shadow-md p-space-lg"><div className="flex items-center gap-2 mb-2"><MessageCircle className="w-4 h-4 shrink-0 text-[#102337]" aria-hidden="true" /><h2 className="font-headline-sm text-headline-sm text-[#102337]">Send an Inquiry</h2></div><p className="text-sm text-[#59636E] mb-space-md">Describe the challenge, role, objectives, timeline, and preferred confidentiality terms.</p><Suspense fallback={<div className="animate-pulse h-96 bg-[#F5F3EE] rounded-lg" />}><InquiryForm /></Suspense></div></section>

      <section id="schedule" className="scroll-mt-24 w-full bg-surface-container-low px-margin-mobile py-space-2xl md:px-margin-desktop"><div className="max-w-4xl mx-auto"><div className="text-center mb-space-xl"><Calendar className="w-4 h-4 mx-auto shrink-0 text-[#C9AD76]" aria-hidden="true" /><h2 className="mt-3 font-headline-lg-mobile text-headline-lg-mobile text-[#102337] font-semibold">Book a Strategy Call</h2><p className="text-sm text-[#59636E] mt-2">Select a time for a confidential discussion with senior advisory leadership.</p></div><div className="rounded-xl bg-white border border-[#D9D7D0] shadow-md p-space-md"><Suspense fallback={<div className="h-96 animate-pulse bg-[#F5F3EE] rounded-lg" />}><CalendarBooking /></Suspense></div></div></section>
    </div>
  )
}
