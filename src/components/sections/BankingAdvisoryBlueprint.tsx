'use client'

/**
 * Independent Banking & Corporate Finance Strategy Advisor blueprint.
 * Connects the seeded banking pivot (4 pillars, 5 sectors, published track record)
 * with independent advisory positioning. No invented verified metrics.
 */
import Link from 'next/link'
import { ArrowRight, BookOpen, Briefcase, Building2, CheckCircle, FileText, Globe, Landmark, Lock, Scale, ShieldCheck, Users } from 'lucide-react'

export type BankingPillar = { title: string; description?: string; slug: string }

const fallbackPillars: BankingPillar[] = [
  { title: 'Banking Strategy & Transformation', slug: 'banking-strategy', description: 'Bank strategy, operating model transformation, digital banking, regulatory positioning, performance.' },
  { title: 'Corporate Finance & Transaction Advisory', slug: 'corporate-finance', description: 'M&A, valuation, structured finance, due diligence, project finance, transactions.' },
  { title: 'Capital Mobilization & Investment Advisory', slug: 'capital-mobilization', description: 'Debt, equity, DFI, multilateral, blended finance, investor materials.' },
  { title: 'Business Development & Strategic Partnerships', slug: 'business-development', description: 'Market entry, partnerships, commercial due diligence, institutional engagement.' },
]

const clientSegments = ['Commercial banks','DFIs','Microfinance','Corporates','Infrastructure','Project sponsors','PE funds','Sovereign','State-owned enterprises','Capital markets','Asset managers','Multilateral lenders']
const methodology = ['Understand','Diagnose','Design','Structure','Mobilize','Execute']
const deliverables = ['Board packs','Strategy roadmaps','Financial models','Investment memoranda','Due diligence','Term sheets','Transaction process','Implementation plans']
const engagementModels = ['Advisory retainer','Fixed-scope mandate','Transaction advisory','Project finance feasibility','Capital raise','Strategic partnership','Implementation support','Independent review']
const thoughtLeadership = ['Banking strategy briefs','Corporate finance notes','Capital markets updates','Sector advisory','Regulatory commentary','Case insights']
const credentials = ['Independent advisory','Practitioner-led','Banking & corporate finance','Capital markets','Project finance','Cross-border','Sovereign & DFI','Confidential']

export default function BankingAdvisoryBlueprint({ pillars }: { pillars?: BankingPillar[] }) {
  const activePillars = pillars && pillars.length ? pillars.slice(0, 4) : fallbackPillars
  return (
    <section className="w-full bg-[#F5F3EE] px-margin-mobile py-space-2xl md:px-margin-desktop" aria-labelledby="banking-blueprint">
      <div className="max-w-6xl mx-auto flex flex-col gap-space-lg">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 text-[#087F75]"><Landmark className="w-4 h-4 shrink-0" aria-hidden="true" /><span className="text-xs font-semibold uppercase tracking-widest">Independent Banking & Corporate Finance Strategy Advisor</span></div>
          <h2 id="banking-blueprint" className="mt-4 text-4xl font-bold tracking-tight text-[#102337]">Strategy. Capital. Growth.</h2>
          <p className="mt-3 text-lg font-semibold text-[#087F75]">Connecting Strategy, Capital and Growth.</p>
          <p className="mt-4 text-[#59636E] leading-relaxed">Independent advisory for banking institutions, corporates, infrastructure, and investors—shaping strategy, structuring capital, and delivering sustainable growth.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activePillars.map((p, i) => <Link key={p.slug} href={`/services/${p.slug}`} className="card-hover group rounded-2xl border-2 border-[#D9D7D0] bg-white p-5 shadow-md hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-[#C9AD76]/50"><div className="flex items-center justify-between"><span className="text-xs font-bold text-[#C9AD76]">PRACTICE {String(i+1).padStart(2,'0')}</span><ArrowRight className="w-4 h-4 text-[#087F75] transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" /></div><h3 className="mt-3 text-lg font-bold text-[#102337]">{p.title}</h3>{p.description && <p className="mt-2 text-sm text-[#59636E] leading-relaxed line-clamp-3">{p.description}</p>}</Link>)}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Block Icon={Users} title="Client segments" items={clientSegments} />
          <Block Icon={Briefcase} title="Engagement models" items={engagementModels} />
          <Block Icon={FileText} title="Deliverables" items={deliverables} />
        </div>

        <div className="rounded-2xl border border-[#D9D7D0] bg-white p-5 md:p-6"><h3 className="text-lg font-bold text-[#102337]">Six-step advisory methodology</h3><ol className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">{[1,2,3,4,5,6].map((n)=><li key={n} className="card-hover rounded-xl bg-[#F5F3EE] p-4"><span className="text-xs font-bold text-[#C9AD76]">STEP {n}</span><p className="mt-1 font-semibold text-[#102337] text-sm">{methodology[n-1]}</p></li>)}</ol></div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Block Icon={ShieldCheck} title="Credentials" items={credentials} />
          <Block Icon={Globe} title="Thought leadership" items={thoughtLeadership} />
          <Block Icon={BookOpen} title="Track record" items={['Published case studies','Illustrative advisory outcomes','No invented verified metrics','Sector experience','Capital structure work','Transaction support']} />
        </div>

        <div className="rounded-2xl bg-[#102337] p-6 md:p-8 text-white"><div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5"><div><div className="flex items-center gap-2 text-[#C9AD76]"><Building2 className="w-4 h-4 shrink-0" aria-hidden="true" /><span className="text-xs font-semibold uppercase tracking-widest">Contact</span></div><h3 className="mt-3 text-2xl font-bold">Connecting Strategy, Capital and Growth.</h3><p className="mt-2 text-sm text-white/70 max-w-2xl">Confidential conversations with senior advisors for strategy, transaction, capital, and partnership mandates.</p></div><Link href="/contact#inquiry-form" className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#087F75] px-5 py-3 text-sm font-semibold text-white hover:bg-[#066860] transition-colors min-h-[48px] shrink-0">Contact advisory team <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" /></Link></div></div>

        <div className="card-hover rounded-xl border border-[#D9D7D0] bg-white p-4 text-xs leading-relaxed text-[#59636E]"><div className="flex items-start gap-2"><Scale className="w-4 h-4 shrink-0 mt-0.5 text-[#C9AD76]" aria-hidden="true" /><p><strong className="text-[#102337]">Regulatory & confidentiality disclosures.</strong> Information is for general informational purposes and does not constitute regulated investment advice, an offer, solicitation, valuation, legal, tax, accounting, or regulatory opinion. Clients requiring regulated services must complete formal onboarding, suitability, know-your-client, conflicts, and regulatory checks where applicable. Past performance is not indicative of future results; illustrative outcomes are not verified metrics. Engagements are subject to scope, separate written agreements, conflicts clearance, and confidentiality obligations. Client materials, non-public information, and engagement details are treated as confidential; no client confidences are disclosed. Nothing creates a fiduciary, agency, partnership, joint venture, or client relationship until executed in writing. Applicable sanctions, anti-money-laundering, data protection, cross-border, securities, banking, and jurisdictional restrictions apply.</p></div><div className="mt-3 flex items-center gap-2"><Lock className="w-4 h-4 shrink-0" aria-hidden="true" /><CheckCircle className="w-4 h-4 shrink-0" aria-hidden="true" /><span>Strict discretion. Independent advice. Confidential engagements.</span></div></div>
      </div>
    </section>
  )
}

function Block({ Icon, title, items }: { Icon: React.ComponentType<any>; title: string; items: string[] }) {
  return <div className="card-hover rounded-2xl border border-[#D9D7D0] bg-white p-5 shadow-sm"><div className="flex items-center gap-2"><Icon className="w-4 h-4 shrink-0 text-[#087F75]" aria-hidden="true" /><h3 className="font-bold text-[#102337]">{title}</h3></div><ul className="mt-3 grid gap-2 text-sm text-[#59636E]">{items.map(item=><li key={item} className="flex items-start gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C9AD76]" /><span>{item}</span></li>)}</ul></div>
}
