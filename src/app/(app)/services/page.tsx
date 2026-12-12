import Link from 'next/link'
import type { Metadata } from 'next'
import { getPayloadClient } from '@/lib/payload'
import {
  Landmark, TrendingUp, Handshake, DollarSign,
  ArrowRight, Calendar, Lock, Globe, ChevronRight
} from 'lucide-react'

export const metadata: Metadata = {
  title: 'Advisory Practices',
  description:
    'Four integrated advisory practices: banking strategy & transformation, corporate finance & transaction advisory, capital mobilization & investment advisory, and business development & strategic partnerships.',
  alternates: { canonical: '/services' },
}

const pillarIcons: Record<string, typeof Landmark> = {
  'banking-strategy': Landmark,
  'corporate-finance': TrendingUp,
  'capital-mobilization': DollarSign,
  'business-development': Handshake,
}

const fallbackServices = [
  { slug:'banking-strategy', title:'Banking Strategy & Transformation', shortDescription:'Bank strategy, operating model transformation, digital banking, regulatory positioning, performance.' },
  { slug:'corporate-finance', title:'Corporate Finance & Transaction Advisory', shortDescription:'M&A, valuation, structured finance, due diligence, project finance, transactions.' },
  { slug:'capital-mobilization', title:'Capital Mobilization & Investment Advisory', shortDescription:'Debt, equity, DFI, multilateral, blended finance, investor materials.' },
  { slug:'business-development', title:'Business Development & Strategic Partnerships', shortDescription:'Market entry, partnerships, commercial due diligence, institutional engagement.' },
]

export default async function ServicesPage() {
  let seeded: Array<{ slug?: string; title?: string; shortDescription?: string }> = []
  try {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'services',
      where: { status: { equals: 'published' } },
      sort: 'sortOrder',
      limit: 4,
      depth: 0,
    })
    seeded = docs as Array<{ slug?: string; title?: string; shortDescription?: string }>
  } catch { seeded = [] }

  const source = seeded.length ? seeded : fallbackServices
  const services = source.slice(0, 4).map((s, i) => ({
    num: String(i + 1).padStart(2, '0'),
    slug: s.slug || `practice-${i + 1}`,
    Icon: pillarIcons[s.slug || ''] || Landmark,
    title: s.title || 'Advisory Practice',
    description: s.shortDescription || 'Independent strategic advisory.',
  }))

  return (
    <div className="flex flex-col w-full">

      {/* ── HERO ── */}
      <section className="w-full bg-[#102337] text-white px-margin-mobile py-space-2xl md:px-margin-desktop">
        <div className="flex items-center gap-1 font-label-sm text-label-sm text-white/40 mb-4 text-xs">
          <Link href="/" className="hover:text-white transition-colors">Home</Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <span className="text-[#C9AD76]">Services</span>
        </div>
        <div className="flex items-center gap-1 mb-3">
          <Landmark className="w-4 h-4 shrink-0 text-[#C9AD76]" />
          <span className="font-label-sm text-label-sm uppercase tracking-widest text-[#C9AD76] font-semibold">Advisory Practices</span>
        </div>
        <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-white font-semibold leading-tight mb-3">
          Advisory Practices
        </h1>
        <p className="font-body-md text-body-md text-white/70 leading-relaxed max-w-2xl">
          Four integrated practices delivering independent strategy, transaction, and capital advisory
          to banking institutions, corporates, and sovereigns.
        </p>
      </section>

      {/* ── SERVICES GRID ── */}
      <section className="w-full bg-surface-container-low px-margin-mobile py-space-2xl md:px-margin-desktop">
        <div className="flex flex-col gap-space-sm max-w-4xl mx-auto">
          {services.map((s) => (
            <div
              key={s.slug}
              className="card-hover p-space-md rounded-lg bg-surface-container-lowest shadow-sm flex flex-col gap-space-xs transition-all hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded bg-primary/10 flex items-center justify-center text-primary">
                  <s.Icon className="w-5 h-5 shrink-0" />
                </div>
                <span className="font-label-sm text-label-sm text-[#C9AD76] font-bold tracking-wider">
                  PRACTICE {s.num}
                </span>
              </div>
              <h3 className="font-headline-sm text-headline-sm text-[#102337]">{s.title}</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                {s.description}
              </p>
              <Link
                href={`/services/${s.slug}`}
                className="inline-flex items-center gap-1 font-label-md text-label-md text-primary font-semibold hover:text-[#102337] pt-space-2xs transition-colors"
              >
                <span>Engage Practice</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="w-full bg-[#102337] px-margin-mobile py-space-2xl md:px-margin-desktop text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#C9AD76] via-[#e8c178] to-transparent" />
        <div className="flex items-center justify-center gap-1 mb-3">
          <Lock className="w-4 h-4 shrink-0 text-[#C9AD76]" />
          <span className="font-label-sm text-label-sm uppercase tracking-widest text-[#C9AD76] font-semibold">Strict Discretion Guaranteed</span>
        </div>
        <h2 className="font-headline-lg-mobile text-headline-lg-mobile text-white font-semibold mb-space-sm">
          Ready to Engage a Practice?
        </h2>
        <p className="font-body-md text-body-md text-white/70 leading-relaxed mb-space-lg max-w-xl mx-auto">
          Our senior partners are ready to discuss your mandate in complete confidence.
          No obligation — just a focused conversation about your challenge.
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
            href="/industries"
            className="inline-flex items-center justify-center gap-2 px-space-lg py-space-sm border border-[#C9AD76] text-[#C9AD76] font-label-lg text-label-lg rounded hover:bg-[#C9AD76]/10 transition-all"
          >
            <Globe className="w-4 h-4 shrink-0" />
            View Sector Focus
          </Link>
        </div>
      </section>

    </div>
  )
}
