/**
 * Idempotent seed: 5 Industries + 4 Services for the Banking & Corporate Finance pivot.
 * Run: npx tsx --env-file=.env.local scripts/seed-banking-pivot.ts
 * Safe to re-run — skips records that already exist by slug.
 */
import { getPayload } from 'payload'
import config from '../src/payload.config'

async function main() {
  const payload = await getPayload({ config })

  // ── INDUSTRIES ────────────────────────────────────────────────────────────
function richText(text: string) {
  return {
    root: {
      type: 'root',
      children: [
        {
          type: 'paragraph',
          version: 1,
          children: [{ type: 'text', text, version: 1 }],
        },
      ],
      direction: 'ltr' as const,
      format: '' as const,
      indent: 0,
      version: 1,
    },
  }
}

  const industries = [
    {
      slug: 'banking-financial-institutions',
      name: 'Banking & Financial Institutions',
      tagline: 'Advisory for commercial banks, DFIs, and microfinance institutions navigating strategy and capital requirements.',
      overview: richText('Commercial banks, development finance institutions, microfinance institutions, and deposit-taking SACCOs navigating strategy, transformation, and capital requirements.'),
      status: 'published' as const,
    },
    {
      slug: 'capital-markets',
      name: 'Capital Markets & Securities',
      tagline: 'Strategic and regulatory advisory for exchanges, broker-dealers, and capital market intermediaries.',
      overview: richText('Exchanges, broker-dealers, investment banks, and capital market intermediaries seeking strategic and regulatory advisory.'),
      status: 'published' as const,
    },
    {
      slug: 'sovereign-public-sector',
      name: 'Sovereign & Public Sector',
      tagline: 'Capital mobilization, PPP structuring, and financial sector reform for governments and state-owned enterprises.',
      overview: richText('Ministries of Finance, central banks, sovereign wealth funds, and state-owned enterprises engaged in capital mobilization, PPP structuring, and financial sector reform.'),
      status: 'published' as const,
    },
    {
      slug: 'infrastructure-project-finance',
      name: 'Infrastructure & Project Finance',
      tagline: 'Financial structuring, feasibility analysis, and transaction advisory for large capital projects.',
      overview: richText('Infrastructure developers, project sponsors, and multilateral lenders requiring financial structuring, feasibility analysis, and transaction advisory for large capital projects.'),
      status: 'published' as const,
    },
    {
      slug: 'private-equity-asset-management',
      name: 'Private Equity & Asset Management',
      tagline: 'Portfolio advisory, deal origination, capital structuring, and exit strategy for PE funds and asset managers.',
      overview: richText('PE funds, family offices, and asset managers seeking portfolio company advisory, deal origination, capital structuring, and exit strategy support.'),
      status: 'published' as const,
    },
  ]

  let indCreated = 0, indSkipped = 0
  for (const ind of industries) {
    const existing = await payload.find({ collection: 'industries', where: { slug: { equals: ind.slug } }, limit: 1, overrideAccess: true })
    if (existing.docs.length > 0) { indSkipped++; console.log(`  SKIP  industry: ${ind.slug}`); continue }
    await payload.create({ collection: 'industries', data: ind, overrideAccess: true })
    indCreated++; console.log(`  CREATE industry: ${ind.slug}`)
  }

  // ── SERVICES ──────────────────────────────────────────────────────────────
  const services = [
    {
      slug: 'banking-strategy',
      title: 'Banking Strategy & Transformation',
      category: 'banking-strategy',
      shortDescription: 'End-to-end advisory on bank strategy, operating model transformation, digital banking architecture, regulatory positioning, and performance improvement for commercial banks, DFIs, and microfinance institutions.',
      overview: richText('We provide end-to-end advisory on bank strategy, operating model transformation, digital banking architecture, regulatory positioning, and performance improvement. Our practitioners bring direct experience from banking institutions and understand the unique dynamics of the sector.'),
      areasOfExpertise: [
        { area: 'Bank Strategy & Business Model Design', description: 'Defining competitive positioning, revenue model optimisation, and long-term strategic direction for banking institutions.' },
        { area: 'Operating Model Transformation', description: 'Redesigning operating structures, governance frameworks, and delivery models to improve efficiency and client outcomes.' },
        { area: 'Digital Banking & Technology Strategy', description: 'Advising on digital banking architecture, fintech partnerships, and technology investment prioritisation.' },
        { area: 'Regulatory Positioning & Compliance Advisory', description: 'Navigating central bank requirements, capital adequacy frameworks, and prudential compliance mandates.' },
      ],
      methodology: [
        { step: 1, title: 'Institutional Diagnostic', description: 'Comprehensive assessment of the bank\'s current strategy, operating model, financial performance, and regulatory standing.' },
        { step: 2, title: 'Strategic Options Analysis', description: 'Development and evaluation of strategic options with scenario modelling and stakeholder alignment.' },
        { step: 3, title: 'Strategy Formulation', description: 'Crafting a clear, implementable strategy with defined priorities, KPIs, and a phased delivery roadmap.' },
        { step: 4, title: 'Implementation Support', description: 'Hands-on support through execution, change management, and performance monitoring.' },
      ],
      keyBenefits: [
        { benefit: 'Independent perspective free from conflicts of interest' },
        { benefit: 'Practitioner-led advisory with direct banking sector experience' },
        { benefit: 'Practical, implementable recommendations — not theoretical frameworks' },
      ],
      status: 'published' as const,
      featuredOnHomepage: true,
      sortOrder: 1,
    },
    {
      slug: 'corporate-finance',
      title: 'Corporate Finance & Transaction Advisory',
      category: 'corporate-finance',
      shortDescription: 'M&A advisory, valuation, buy-side and sell-side mandates, structured finance, project finance feasibility, and financial due diligence for corporates, PE sponsors, and development institutions.',
      overview: richText('Our Corporate Finance & Transaction Advisory practice delivers independent M&A advisory, financial valuation, structured finance, and due diligence mandates. We serve corporates, PE sponsors, and development institutions seeking rigorous, conflict-free transaction advisory.'),
      areasOfExpertise: [
        { area: 'Mergers & Acquisitions Advisory', description: 'Buy-side and sell-side M&A advisory including target identification, valuation, negotiation support, and deal structuring.' },
        { area: 'Financial Valuation', description: 'Independent valuation of businesses, assets, and financial instruments for transaction, regulatory, or reporting purposes.' },
        { area: 'Structured Finance', description: 'Design and structuring of complex financing arrangements including securitisation, asset-backed structures, and hybrid instruments.' },
        { area: 'Financial Due Diligence', description: 'Independent financial due diligence for acquirers, investors, and lenders assessing transaction risk.' },
      ],
      methodology: [
        { step: 1, title: 'Mandate Scoping', description: 'Define transaction objectives, structure, and timeline with the client and key stakeholders.' },
        { step: 2, title: 'Analysis & Modelling', description: 'Financial modelling, valuation analysis, and market assessment to establish transaction parameters.' },
        { step: 3, title: 'Transaction Execution', description: 'Managing the transaction process including counterparty engagement, negotiations, and documentation.' },
        { step: 4, title: 'Close & Post-Transaction', description: 'Supporting financial close, regulatory approvals, and post-transaction integration or reporting.' },
      ],
      keyBenefits: [
        { benefit: 'Truly independent advisory — no proprietary products or balance sheet conflicts' },
        { benefit: 'Transaction-proven methodology refined across live mandates' },
        { benefit: 'End-to-end support from mandate initiation through close' },
      ],
      status: 'published' as const,
      featuredOnHomepage: true,
      sortOrder: 2,
    },
    {
      slug: 'capital-mobilization',
      title: 'Capital Mobilization & Investment Advisory',
      category: 'capital-mobilization',
      shortDescription: 'Debt and equity capital raising, investor relations structuring, DFI and multilateral engagement, blended finance design, and investment memorandum development.',
      overview: richText('Our Capital Mobilization practice supports organisations in raising debt and equity capital from banks, DFIs, multilateral lenders, and institutional investors. We design capital structures, prepare investor documentation, and manage the fundraising process from mandate to financial close.'),
      areasOfExpertise: [
        { area: 'Debt Capital Raising', description: 'Structuring and placement of senior debt, subordinated debt, and hybrid facilities with banks, DFIs, and institutional lenders.' },
        { area: 'Equity Capital Raising', description: 'Equity structuring, investor targeting, and capital raise management for growth capital and expansion financing.' },
        { area: 'DFI & Multilateral Engagement', description: 'Navigating development finance institution requirements, blended finance structures, and concessional capital mobilization.' },
        { area: 'Investment Memorandum Development', description: 'Preparing compelling, investor-grade information memoranda, financial models, and capital market documentation.' },
      ],
      methodology: [
        { step: 1, title: 'Capital Needs Assessment', description: 'Assess capital requirements, optimal structure, and investor universe for the specific mandate.' },
        { step: 2, title: 'Structure Design', description: 'Design the capital structure, instrument terms, and blended finance components appropriate for the target investor base.' },
        { step: 3, title: 'Investor Engagement', description: 'Manage investor outreach, due diligence facilitation, and negotiation with prospective capital providers.' },
        { step: 4, title: 'Financial Close', description: 'Support documentation, condition precedent satisfaction, and financial close management.' },
      ],
      keyBenefits: [
        { benefit: 'Established DFI and multilateral lender relationships' },
        { benefit: 'Blended finance expertise for complex capital structures' },
        { benefit: 'Independent mandate management with no placement conflicts' },
      ],
      status: 'published' as const,
      featuredOnHomepage: true,
      sortOrder: 3,
    },
    {
      slug: 'business-development',
      title: 'Business Development & Strategic Partnerships',
      category: 'business-development',
      shortDescription: 'Market entry strategy, partnership origination, business development frameworks, government and institutional stakeholder engagement, and commercial due diligence.',
      overview: richText('Our Business Development & Strategic Partnerships practice helps organisations define and execute their growth strategy. We advise on market entry, strategic partnerships, government engagement, and business development capability — combining independent market intelligence with active execution support.'),
      areasOfExpertise: [
        { area: 'Market Entry Strategy', description: 'Market assessment, entry mode analysis, and go-to-market strategy development for organizations entering new geographic or product markets.' },
        { area: 'Strategic Partnership Origination', description: 'Identifying, evaluating, and structuring strategic partnerships, joint ventures, and commercial alliances.' },
        { area: 'Government & Institutional Stakeholder Engagement', description: 'Advising on government relations, regulatory engagement, and institutional stakeholder management strategies.' },
        { area: 'Commercial Due Diligence', description: 'Independent commercial due diligence assessing market position, competitive dynamics, and growth prospects.' },
      ],
      methodology: [
        { step: 1, title: 'Opportunity Assessment', description: 'Market sizing, competitive analysis, and opportunity prioritisation to focus business development efforts.' },
        { step: 2, title: 'Strategy Development', description: 'Define the market entry or partnership strategy with clear objectives, target segments, and success metrics.' },
        { step: 3, title: 'Execution Support', description: 'Active support in partner identification, outreach, negotiation, and relationship development.' },
        { step: 4, title: 'Performance Tracking', description: 'Monitoring business development outcomes against agreed metrics and refining the approach as needed.' },
      ],
      keyBenefits: [
        { benefit: 'Independent market intelligence and commercial assessment' },
        { benefit: 'Active partnership origination — not just advice' },
        { benefit: 'Government and institutional engagement experience' },
      ],
      status: 'published' as const,
      featuredOnHomepage: true,
      sortOrder: 4,
    },
  ]

  let svcCreated = 0, svcSkipped = 0
  for (const svc of services) {
    const existing = await payload.find({ collection: 'services', where: { slug: { equals: svc.slug } }, limit: 1, overrideAccess: true })
    if (existing.docs.length > 0) { svcSkipped++; console.log(`  SKIP  service: ${svc.slug}`); continue }
    await payload.create({ collection: 'services', data: svc as Parameters<typeof payload.create>[0]['data'], overrideAccess: true })
    svcCreated++; console.log(`  CREATE service: ${svc.slug}`)
  }

  console.log(`\nDone. Industries: ${indCreated} created, ${indSkipped} skipped. Services: ${svcCreated} created, ${svcSkipped} skipped.`)
  process.exit(0)
}

main().catch(e => { console.error(e.message || e); process.exit(1) })
