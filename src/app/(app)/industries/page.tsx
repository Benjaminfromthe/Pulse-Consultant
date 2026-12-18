import Link from 'next/link'
import type { Metadata } from 'next'
import {
  Landmark, BarChart2, Globe, Building2, Briefcase,
  ArrowRight, Calendar, ShieldCheck, ChevronRight
} from 'lucide-react'

export const metadata: Metadata = {
  title: 'Sector Focus',
  description:
    'Independent banking & corporate finance advisory across Banking & Financial Institutions, Capital Markets & Securities, Sovereign & Public Sector, Infrastructure & Project Finance, and Private Equity & Asset Management.',
  alternates: { canonical: '/industries' },
}

const industries = [
  {
    slug: 'banking-financial-institutions',
    Icon: Landmark,
    title: 'Banking & Financial Institutions',
    description: 'Commercial banks, development finance institutions, microfinance institutions, and deposit-taking SACCOs navigating strategy, transformation, and capital requirements.',
    stat: 'Core Sector',
    tags: ['Commercial Banks', 'DFIs', 'MFIs', 'SACCOs'],
  },
  {
    slug: 'capital-markets',
    Icon: BarChart2,
    title: 'Capital Markets & Securities',
    description: 'Exchanges, broker-dealers, investment banks, and capital market intermediaries seeking strategic and regulatory advisory.',
    stat: 'Transaction Focus',
    tags: ['Exchanges', 'Investment Banks', 'Broker-Dealers', 'Intermediaries'],
  },
  {
    slug: 'sovereign-public-sector',
    Icon: Globe,
    title: 'Sovereign & Public Sector',
    description: 'Ministries of Finance, central banks, sovereign wealth funds, and state-owned enterprises engaged in capital mobilization, PPP structuring, and financial sector reform.',
    stat: 'Sovereign Advisory',
    tags: ['Ministries of Finance', 'Central Banks', 'SWFs', 'SOEs'],
  },
  {
    slug: 'infrastructure-project-finance',
    Icon: Building2,
    title: 'Infrastructure & Project Finance',
    description: 'Infrastructure developers, project sponsors, and multilateral lenders requiring financial structuring, feasibility analysis, and transaction advisory for large capital projects.',
    stat: 'Project Finance',
    tags: ['Project Sponsors', 'Multilateral Lenders', 'PPP', 'Feasibility'],
  },
  {
    slug: 'private-equity-asset-management',
    Icon: Briefcase,
    title: 'Private Equity & Asset Management',
    description: 'PE funds, family offices, and asset managers seeking portfolio company advisory, deal origination, capital structuring, and exit strategy support.',
    stat: 'PE Advisory',
    tags: ['PE Funds', 'Family Offices', 'Asset Managers', 'Exit Strategy'],
  },
]

export default function IndustriesPage() {
  return (
    <div className="flex flex-col w-full">

      {/* ── HERO ── */}
      <section className="w-full bg-[#102337] text-white px-margin-mobile py-space-2xl md:px-margin-desktop">
        <div className="flex items-center gap-1 font-label-sm text-label-sm text-white/40 mb-4 text-xs">
          <Link href="/" className="hover:text-white transition-colors">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#C9AD76]">Industries</span>
        </div>
        <div className="flex items-center gap-1 mb-3">
          <Landmark className="w-4 h-4 shrink-0 text-[#C9AD76]" />
          <span className="font-label-sm text-label-sm uppercase tracking-widest text-[#C9AD76] font-semibold">Institutional Sector Focus</span>
        </div>
        <h1 className="font-headline-lg-mobile text-headline-lg-mobile md:text-headline-lg text-white font-bold leading-tight mb-3 max-w-3xl">
          Five institutional sectors. One independent advisory standard.
        </h1>
        <p className="font-body-md text-body-md text-white/70 leading-relaxed max-w-2xl">
          Five institutional sectors where our independent advisory expertise runs deepest —
          backed by real mandates across banking strategy, corporate finance, and capital mobilization.
        </p>
      </section>

      {/* ── INDUSTRIES GRID ── */}
      <section className="w-full bg-surface px-margin-mobile py-space-2xl md:px-margin-desktop">
        <div className="flex flex-col gap-space-md max-w-4xl mx-auto">
          {industries.map((ind) => (
            <div
              key={ind.slug}
              className="card-hover rounded-xl bg-surface-container-lowest shadow-sm overflow-hidden flex flex-col md:flex-row transition-all hover:shadow-md"
            >
              {/* Icon column */}
              <div className="flex items-center justify-center bg-[#102337]/5 p-space-lg md:w-24 md:min-h-full shrink-0">
                <div className="w-12 h-12 rounded bg-[#102337] flex items-center justify-center">
                  <ind.Icon className="w-6 h-6 shrink-0 text-[#C9AD76]" />
                </div>
              </div>

              {/* Content */}
              <div className="p-space-md flex flex-col gap-space-xs flex-1">
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <h2 className="font-headline-sm text-headline-sm text-[#102337] leading-tight">{ind.title}</h2>
                  <span className="font-label-sm text-label-sm text-primary font-semibold shrink-0 bg-primary/10 px-2 py-0.5 rounded">
                    {ind.stat}
                  </span>
                </div>

                <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  {ind.description}
                </p>

                {/* Tags */}
                <div className="flex flex-wrap gap-1.5 pt-space-2xs">
                  {ind.tags.map((tag) => (
                    <span
                      key={tag}
                      className="font-label-sm text-label-sm text-on-surface-variant bg-surface-container px-2 py-0.5 rounded"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <Link
                  href={`/industries/${ind.slug}`}
                  className="inline-flex items-center gap-1 font-label-md text-label-md text-primary font-semibold hover:text-[#102337] pt-space-2xs transition-colors self-start"
                >
                  <span>Explore Sector</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="w-full bg-[#102337] px-margin-mobile py-space-2xl md:px-margin-desktop text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#C9AD76] via-[#e8c178] to-transparent" />
        <h2 className="font-headline-lg-mobile text-headline-lg-mobile text-white font-semibold mb-space-sm">
          Operating in One of These Sectors?
        </h2>
        <p className="font-body-md text-body-md text-white/70 leading-relaxed mb-space-lg max-w-xl mx-auto">
          Our sector specialists are ready to discuss how we can support your most critical mandate.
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
            <ShieldCheck className="w-4 h-4 shrink-0" />
            View Advisory Practices
          </Link>
        </div>
      </section>

    </div>
  )
}
