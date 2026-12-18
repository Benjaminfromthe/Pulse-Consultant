import Image from 'next/image'
import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ShieldCheck, Award, Handshake, BarChart2, Lock, Leaf,
  Zap, Target, Eye, Flag, Network, Users, BarChart3,
  Globe, CheckCircle, Calendar, ArrowRight, BookOpen,
  Building2, ChevronRight
} from 'lucide-react'

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'Pulse Consultant — our story, vision, mission, core values, and the methodology that drives measurable results across Cross-Border markets.',
  alternates: { canonical: '/about' },
}

const stats = [
  { value: '4', label: 'Advisory Pillars' },
  { value: 'Institutional', label: 'Client Focus' },
  { value: '5', label: 'Sector Specialisms' },
  { value: 'Independent', label: 'Advisory Model' },
]

const values = [
  { Icon: ShieldCheck, title: 'Integrity', desc: 'Uncompromising ethical standards in every client engagement and transaction.' },
  { Icon: Award, title: 'Excellence', desc: 'Delivering outcomes that consistently exceed client expectations.' },
  { Icon: Handshake, title: 'Partnership', desc: 'Building long-term collaborative relationships grounded in trust.' },
  { Icon: BarChart2, title: 'Evidence-Based', desc: 'Every recommendation grounded in rigorous data analysis and research.' },
  { Icon: Lock, title: 'Confidentiality', desc: 'Absolute discretion in every client relationship and mandate.' },
  { Icon: Leaf, title: 'Sustainability', desc: 'Embedding long-term thinking into every strategy we craft.' },
  { Icon: Zap, title: 'Agility', desc: 'Adapting quickly to evolving market conditions and client needs.' },
  { Icon: Target, title: 'Impact', desc: 'Measured by the tangible, lasting value created for our clients.' },
]

const methodology = [
  { n: '01', title: 'Discovery', desc: 'Deep-dive assessment of your business context, challenges, and strategic objectives through stakeholder interviews and data gathering.' },
  { n: '02', title: 'Analysis', desc: 'Rigorous quantitative and qualitative analysis, benchmarking, and financial modelling to surface root causes and opportunities.' },
  { n: '03', title: 'Strategy', desc: 'Tailored, evidence-based recommendations with clear prioritisation, risk assessment, and an actionable delivery roadmap.' },
  { n: '04', title: 'Execution', desc: 'Hands-on implementation support, change management, and continuous performance tracking to ensure lasting results.' },
]

const mandateStandards = [
  { n: '01', Icon: Building2, title: 'Coverage', desc: 'Banking strategy, transactions, capital mobilization, and partnerships.' },
  { n: '02', Icon: ShieldCheck, title: 'Governance', desc: 'Conflicts discipline, evidence standards, and confidentiality by default.' },
  { n: '03', Icon: Network, title: 'Formats', desc: 'Board counsel, focused mandate teams, diligence, and investor materials.' },
]

const advantages = [
  { Icon: Network, title: 'Independent Advisory Model', desc: 'No conflicting mandates, proprietary products, or institutional affiliations. Pure advisory focused solely on client outcomes.' },
  { Icon: Users, title: 'Deep Banking Sector Expertise', desc: 'Practitioners with direct experience in bank strategy, transformation, and financial institution advisory — not generalist consultants.' },
  { Icon: BarChart3, title: 'Transaction-Proven Methodology', desc: 'Frameworks refined across live M&A, capital raising, and restructuring mandates rather than theoretical models.' },
  { Icon: Building2, title: 'DFI & Multilateral Network', desc: 'Established relationships with development finance institutions and multilateral lenders critical for capital mobilization mandates.' },
  { Icon: Globe, title: 'End-to-End Transaction Support', desc: 'From strategy through deal execution, capital raising close, and post-transaction integration — one team, complete mandate.' },
  { Icon: CheckCircle, title: 'Institutional-Grade Confidentiality', desc: 'Banking mandate-level discretion with formal NDA protocols, secure data rooms, and information barrier practices.' },
]

export default function AboutPage() {
  return (
    <div className="flex flex-col w-full">

      {/* ── HERO ── */}
      <section className="w-full bg-[#102337] text-white px-margin-mobile py-space-2xl md:px-margin-desktop">
        <div className="flex items-center gap-1 mb-3">
          <Building2 className="w-4 h-4 shrink-0 text-[#C9AD76]" />
          <span className="font-label-sm text-label-sm uppercase tracking-widest text-[#C9AD76] font-semibold">Our Firm</span>
        </div>
        <div className="flex items-center gap-1 font-label-sm text-label-sm text-white/40 mb-4 text-xs">
          <Link href="/" className="hover:text-white transition-colors">Home</Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <span className="text-[#C9AD76]">About Us</span>
        </div>
        <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-white font-semibold leading-tight mb-3">
          Built on Institutional Expertise.<br />
          <span className="italic text-primary-fixed-dim">Independent Advisory.</span>
        </h1>
        <p className="font-body-md text-body-md text-white/70 leading-relaxed max-w-2xl">
          Pulse Consultant is an independent banking and corporate finance strategy advisor,
          delivering partner-led counsel to banking institutions, corporates, and sovereigns
          across complex financial mandates.
        </p>
      </section>

      {/* ── STATS ── */}
      <section className="w-full bg-surface-container-low px-margin-mobile py-space-xl md:px-margin-desktop">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-space-sm">
          {stats.map((s) => (
            <div key={s.label} className="relative p-space-md rounded-lg bg-surface-container-lowest shadow-sm flex flex-col gap-1 overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-[#C9AD76]" />
              <span className="font-headline-lg-mobile text-headline-lg-mobile text-[#C9AD76] font-bold leading-none">{s.value}</span>
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── OUR STORY ── */}
      <section className="w-full bg-surface px-margin-mobile py-space-2xl md:px-margin-desktop">
        <div className="flex flex-col md:grid md:grid-cols-2 gap-space-xl max-w-6xl mx-auto">
          <div className="flex flex-col gap-space-md">
            <div className="flex items-center gap-1">
              <BookOpen className="w-4 h-4 shrink-0 text-primary" />
              <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary font-semibold">Our Story</span>
            </div>
            <h2 className="font-headline-lg-mobile text-headline-lg-mobile text-[#102337] font-semibold leading-tight">
              Built on Expertise.<br />Driven by Results.
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
              Founded on the principle that institutional clients deserve truly independent counsel,
              Pulse Consultant has built a practice at the intersection of banking strategy,
              corporate finance, and capital mobilization.
            </p>
            <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
              Our practitioners bring direct experience from banking institutions, development finance,
              and corporate transactions — ensuring every mandate is led by advisors who have operated
              at the same level as our clients.
            </p>
          </div>
          <div className="relative rounded-xl overflow-hidden bg-surface-container-high min-h-[280px]">
            <Image
              src="/images/hero-pan-african-advisory.svg"
              alt="Senior advisors in a modern boardroom reviewing strategic plans"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#102337]/60 to-transparent" />
          </div>
        </div>
      </section>

      {/* ── VISION & MISSION ── */}
      <section className="w-full bg-surface-container-low px-margin-mobile py-space-2xl md:px-margin-desktop">
        <div className="text-center mb-space-xl">
          <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary font-semibold">Our Purpose</span>
          <h2 className="font-headline-lg-mobile text-headline-lg-mobile text-[#102337] font-semibold mt-1">Vision &amp; Mission</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md max-w-4xl mx-auto">
          <div className="card-hover relative p-space-lg rounded-xl bg-surface-container-lowest shadow-md overflow-hidden">
            <div className="absolute top-0 left-0 bottom-0 w-[3px] bg-[#C9AD76]" />
            <div className="pl-space-sm">
              <div className="w-10 h-10 rounded bg-[#C9AD76]/10 flex items-center justify-center mb-space-sm">
                <Eye className="w-6 h-6 shrink-0 text-[#C9AD76]" />
              </div>
              <h3 className="font-headline-sm text-headline-sm text-[#102337] mb-space-xs">Our Vision</h3>
              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                To be the trusted independent advisor to banking institutions, corporates, and sovereigns
                navigating complex financial and strategic challenges.
              </p>
            </div>
          </div>
          <div className="card-hover relative p-space-lg rounded-xl bg-surface-container-lowest shadow-md overflow-hidden">
            <div className="absolute top-0 left-0 bottom-0 w-[3px] bg-primary-container" />
            <div className="pl-space-sm">
              <div className="w-10 h-10 rounded bg-primary/10 flex items-center justify-center mb-space-sm">
                <Flag className="w-6 h-6 shrink-0 text-primary" />
              </div>
              <h3 className="font-headline-sm text-headline-sm text-[#102337] mb-space-xs">Our Mission</h3>
              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                To deliver partner-led, independent advisory across banking strategy, corporate finance,
                and capital mobilization — combining deep practitioner expertise with unwavering
                client confidentiality.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── CORE VALUES ── */}
      <section className="w-full bg-surface px-margin-mobile py-space-2xl md:px-margin-desktop">
        <div className="text-center mb-space-xl">
          <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary font-semibold">What We Stand For</span>
          <h2 className="font-headline-lg-mobile text-headline-lg-mobile text-[#102337] font-semibold mt-1">Our Core Values</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-sm max-w-6xl mx-auto">
          {values.map((v) => (
            <div key={v.title} className="card-hover relative p-space-md rounded-lg bg-surface-container-lowest shadow-sm flex flex-col gap-space-xs overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-[#C9AD76]" />
              <div className="w-9 h-9 rounded bg-[#C9AD76]/10 flex items-center justify-center">
                <v.Icon className="w-5 h-5 shrink-0 text-[#C9AD76]" />
              </div>
              <h3 className="font-headline-sm text-headline-sm text-[#102337]">{v.title}</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">{v.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── METHODOLOGY ── */}
      <section className="w-full bg-[#102337] text-white px-margin-mobile py-space-2xl md:px-margin-desktop">
        <div className="text-center mb-space-xl">
          <span className="font-label-sm text-label-sm uppercase tracking-widest text-[#C9AD76] font-semibold">How We Work</span>
          <h2 className="font-headline-lg-mobile text-headline-lg-mobile text-white font-semibold mt-1">Our Methodology</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-sm max-w-6xl mx-auto">
          {methodology.map((m) => (
            <div key={m.n} className="card-hover relative p-space-md rounded-lg bg-white/5 backdrop-blur-sm flex flex-col gap-space-xs overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-primary-fixed-dim" />
              <span className="font-headline-lg-mobile text-headline-lg-mobile text-primary-fixed-dim font-bold leading-none">{m.n}</span>
              <h3 className="font-headline-sm text-headline-sm text-white">{m.title}</h3>
              <p className="font-body-sm text-body-sm text-white/60 leading-relaxed">{m.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── MANDATE STANDARDS ── */}
      <section className="w-full bg-surface px-margin-mobile py-space-xl md:px-margin-desktop">
        <div className="max-w-6xl mx-auto">
          <div className="mb-space-lg">
            <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary font-semibold">Institutional Mandate Summary</span>
            <h2 className="font-headline-lg-mobile text-headline-lg-mobile text-[#102337] font-semibold mt-1">How we scope and deliver every mandate.</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-space-sm">
            {mandateStandards.map(({ n, Icon, title, desc }) => (
              <div key={title} className="card-hover rounded-xl border border-[#D9D7D0] bg-white p-space-md shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="font-editorial text-2xl leading-none text-[#7A5C22] dark:text-[#C9AD76]">{n}</span>
                  <Icon className="h-5 w-5 shrink-0 text-[#7A5C22] dark:text-[#C9AD76]" aria-hidden="true" />
                </div>
                <h3 className="mt-3 font-headline-sm text-headline-sm text-[#102337]">{title}</h3>
                <p className="mt-2 font-body-sm text-body-sm text-on-surface-variant leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── COMPETITIVE ADVANTAGES ── */}
      <section className="w-full bg-surface-container-low px-margin-mobile py-space-2xl md:px-margin-desktop">
        <div className="text-center mb-space-xl">
          <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary font-semibold">Why Choose Us</span>
          <h2 className="font-headline-lg-mobile text-headline-lg-mobile text-[#102337] font-semibold mt-1">Our Competitive Edge</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-space-sm max-w-6xl mx-auto">
          {advantages.map((a) => (
            <div key={a.title} className="card-hover p-space-md rounded-lg bg-surface-container-lowest shadow-sm flex flex-col gap-space-xs">
              <div className="flex items-start gap-space-sm">
                <div className="w-10 h-10 rounded bg-primary/10 flex items-center justify-center shrink-0">
                <a.Icon className="w-5 h-5 shrink-0 text-primary" />
                </div>
                <div>
                  <h3 className="font-headline-sm text-headline-sm text-[#102337] mb-1">{a.title}</h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">{a.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="w-full bg-[#102337] px-margin-mobile py-space-2xl md:px-margin-desktop">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#C9AD76] via-[#e8c178] to-transparent" />
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="font-headline-lg-mobile text-headline-lg-mobile text-white font-semibold mb-space-sm">
            Ready to Work With Us?
          </h2>
          <p className="font-body-md text-body-md text-white/70 leading-relaxed mb-space-lg">
            Engage our senior partners for a confidential consultation on your most critical business challenge.
          </p>
          <div className="flex flex-col sm:flex-row gap-space-sm justify-center">
            <Link
              href="/contact#schedule"
              className="inline-flex items-center justify-center gap-2 px-space-lg py-space-sm bg-primary-container text-white font-label-lg text-label-lg rounded shadow-md hover:bg-primary transition-all"
            >
              <Calendar className="w-4 h-4 shrink-0" />
              Book a Consultation
            </Link>
            <Link
              href="/services"
              className="inline-flex items-center justify-center gap-2 px-space-lg py-space-sm border border-[#C9AD76] text-[#C9AD76] font-label-lg text-label-lg rounded hover:bg-[#C9AD76]/10 transition-all"
            >
              <ArrowRight className="w-4 h-4 shrink-0" />
              View Our Services
            </Link>
          </div>
        </div>
      </section>

    </div>
  )
}
