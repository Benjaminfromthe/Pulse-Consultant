/**
 * Idempotent seed script for Pulse Consultant.
 *
 * Uses the Payload Local API. For every record it first looks up by a unique key (slug)
 * and skips creation if the record already exists, so re-running never duplicates.
 * Relationships are wired from the IDs of created/existing records.
 *
 * Run against the DIRECT Supabase DSN (port 5432) for bulk inserts:
 *   $env:DATABASE_URL=$env:DIRECT_URL ; npm run seed ; Remove-Item Env:DATABASE_URL
 *
 * Wrapped in an async main() so it runs under tsx in CJS mode (no top-level await).
 */
import { getPayload } from 'payload'
import type { Where } from 'payload'
import config from '../payload.config'

type Doc = { id: number | string; [key: string]: unknown }

/** A minimal Lexical document containing a single paragraph. */
function lexicalParagraph(text: string): unknown {
  return {
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      direction: null,
      children: [
        {
          type: 'paragraph',
          format: '',
          indent: 0,
          version: 1,
          direction: 'ltr',
          textFormat: 0,
          children: [
            { type: 'text', version: 1, detail: 0, format: 0, mode: 'normal', style: '', text },
          ],
        },
      ],
    },
  }
}

function id(doc: Doc): number | string {
  return doc.id
}

const counts: Record<string, { created: number; skipped: number }> = {
  services: { created: 0, skipped: 0 },
  industries: { created: 0, skipped: 0 },
  'case-studies': { created: 0, skipped: 0 },
  'team-members': { created: 0, skipped: 0 },
  insights: { created: 0, skipped: 0 },
}

async function main(): Promise<void> {
  const payload = await getPayload({ config })

  /** Find an existing doc by a unique field, or create it. Returns the doc + whether it was created. */
  async function pruneStale(collection: string, activeSlugs: string[]): Promise<number> {
    const wanted = new Set(activeSlugs)
    let removed = 0
    const all = await payload.find({ collection: collection as never, limit: 1000, overrideAccess: true })
    for (const doc of (all as unknown as { docs: Doc[] }).docs) {
      const slug = typeof doc.slug === 'string' ? doc.slug : ''
      if (slug && !wanted.has(slug)) {
        await payload.delete({ collection: collection as never, id: doc.id, overrideAccess: true })
        removed++
      }
    }
    return removed
  }

  async function seedOne(
    collection: string,
    matchField: string,
    data: Record<string, unknown>,
  ): Promise<{ doc: Doc; created: boolean }> {
    const where: Where = { [matchField]: { equals: data[matchField] as string } }
    const found = await payload.find({
      collection: collection as never,
      where,
      limit: 1,
      overrideAccess: true,
    })
    const existing = (found as unknown as { docs: Doc[] }).docs[0]
    if (existing) {
      const updated = await payload.update({
        collection: collection as never,
        id: existing.id,
        data: data as never,
        overrideAccess: true,
      })
      return { doc: updated as unknown as Doc, created: false }
    }
    const created = await payload.create({
      collection: collection as never,
      data: data as never,
      overrideAccess: true,
    })
    return { doc: created as unknown as Doc, created: true }
  }

  // ──────────────────────────────────────────────────────────────────────────
  // 1. Services (9)
  // ──────────────────────────────────────────────────────────────────────────
  const serviceData: Array<Record<string, unknown>> = [
    {
      slug: 'financial-advisory',
      title: 'Financial Advisory',
      category: 'financial-advisory',
      shortDescription:
        'Strategic financial planning, capital structuring, and treasury advisory that strengthen decision-making and long-term solvency.',
      overview: lexicalParagraph(
        'Our Financial Advisory practice helps boards and executive teams make confident, evidence-based decisions about capital allocation, liquidity, and growth. We combine financial modelling, scenario analysis, and deep sector knowledge to deliver recommendations that hold up under scrutiny.',
      ),
      areasOfExpertise: [
        { area: 'Capital Structuring', description: 'Optimising debt-to-equity mix and refinancing strategies.' },
        { area: 'Treasury & Liquidity Management', description: 'Cash-flow forecasting, working-capital optimisation, and liquidity buffers.' },
        { area: 'Financial Planning & Analysis', description: 'Driver-based budgeting, forecasting, and variance analysis.' },
        { area: 'Valuation & Fairness Opinions', description: 'Independent valuations for transactions and regulatory filings.' },
      ],
      methodology: [
        { step: 1, title: 'Diagnose', description: 'Review financial statements, controls, and capital structure.' },
        { step: 2, title: 'Model', description: 'Build driver-based financial models and scenarios.' },
        { step: 3, title: 'Recommend', description: 'Present prioritised, quantified recommendations.' },
        { step: 4, title: 'Implement', description: 'Support execution and track outcomes against KPIs.' },
      ],
      keyBenefits: [
        { benefit: 'Clearer visibility into cash flow and capital position' },
        { benefit: 'Quantified, board-ready recommendations' },
        { benefit: 'Reduced cost of capital through better structuring' },
        { benefit: 'Stronger financial governance and controls' },
      ],
      status: 'published',
      featuredOnHomepage: true,
      sortOrder: 1,
    },
    {
      slug: 'strategic-consulting',
      title: 'Strategic Consulting',
      category: 'strategic-consulting',
      shortDescription:
        'Corporate strategy, market entry, and growth planning that translate ambition into a focused, executable roadmap.',
      overview: lexicalParagraph(
        'We help organisations define where to play and how to win. Our Strategic Consulting engagements stress-test business models, sharpen competitive positioning, and produce roadmaps with clear owners, milestones, and metrics.',
      ),
      areasOfExpertise: [
        { area: 'Corporate Strategy', description: 'Portfolio choices, competitive positioning, and growth platforms.' },
        { area: 'Market Entry', description: 'Opportunity sizing, entry mode, and go-to-market design.' },
        { area: 'Operating Models', description: 'Aligning structure, processes, and incentives with strategy.' },
        { area: 'Strategic Planning', description: 'Multi-year planning cycles with scenario planning built in.' },
      ],
      methodology: [
        { step: 1, title: 'Frame', description: 'Define the strategic question and success measures.' },
        { step: 2, title: 'Analyse', description: 'Assess market, competitors, and internal capabilities.' },
        { step: 3, title: 'Choose', description: 'Develop and pressure-test strategic options.' },
        { step: 4, title: 'Mobilise', description: 'Convert strategy into a roadmap with owners and KPIs.' },
      ],
      keyBenefits: [
        { benefit: 'A sharper, more defensible competitive position' },
        { benefit: 'A roadmap the organisation can actually execute' },
        { benefit: 'Better resource allocation across initiatives' },
        { benefit: 'A shared language for strategy across leadership' },
      ],
      status: 'published',
      featuredOnHomepage: true,
      sortOrder: 2,
    },
    {
      slug: 'investment-management',
      title: 'Investment Management',
      category: 'investment-management',
      shortDescription:
        'Portfolio strategy, asset allocation, and investment oversight for institutions and high-net-worth principals.',
      overview: lexicalParagraph(
        'Our Investment Management advisory designs portfolio strategies aligned to objectives, risk tolerance, and liquidity needs. We bring rigorous governance and reporting so investment decisions remain disciplined through market cycles.',
      ),
      areasOfExpertise: [
        { area: 'Asset Allocation', description: 'Strategic and tactical allocation across asset classes.' },
        { area: 'Manager Selection', description: 'Due diligence and performance attribution.' },
        { area: 'Risk Budgeting', description: 'Setting and monitoring risk limits at portfolio level.' },
        { area: 'Performance Reporting', description: 'Transparent reporting against benchmarks and mandates.' },
      ],
      methodology: [
        { step: 1, title: 'Define Objectives', description: 'Clarify return targets, constraints, and risk capacity.' },
        { step: 2, title: 'Design Strategy', description: 'Set strategic allocation and manager structure.' },
        { step: 3, title: 'Govern', description: 'Establish oversight, policies, and reporting cadence.' },
        { step: 4, title: 'Review', description: 'Periodic rebalancing and performance review.' },
      ],
      keyBenefits: [
        { benefit: 'Portfolios aligned to real objectives and constraints' },
        { benefit: 'Disciplined, governance-led decision-making' },
        { benefit: 'Transparent performance and risk reporting' },
        { benefit: 'Lower behavioural drag through cycles' },
      ],
      status: 'published',
      featuredOnHomepage: true,
      sortOrder: 3,
    },
    {
      slug: 'tax-compliance',
      title: 'Tax & Compliance',
      category: 'tax-compliance',
      shortDescription:
        'Tax planning, transfer pricing, and regulatory compliance that reduce risk and protect the bottom line.',
      overview: lexicalParagraph(
        'We help organisations navigate an evolving tax and regulatory landscape. From transfer pricing to statutory compliance, our advisors identify savings, manage risk, and keep filings accurate and on time.',
      ),
      areasOfExpertise: [
        { area: 'Corporate Tax Planning', description: 'Structuring and planning to optimise effective tax rate.' },
        { area: 'Transfer Pricing', description: 'Documentation and benchmarking for related-party transactions.' },
        { area: 'Indirect Taxes', description: 'VAT, customs, and withholding tax management.' },
        { area: 'Statutory Compliance', description: 'Filing accuracy, deadlines, and audit defence.' },
      ],
      methodology: [
        { step: 1, title: 'Assess', description: 'Review current tax position and exposure.' },
        { step: 2, title: 'Plan', description: 'Identify savings and mitigation actions.' },
        { step: 3, title: 'Implement', description: 'Execute planning and documentation.' },
        { step: 4, title: 'Maintain', description: 'Ongoing compliance and monitoring.' },
      ],
      keyBenefits: [
        { benefit: 'Reduced effective tax rate within the rules' },
        { benefit: 'Lower exposure to penalties and audits' },
        { benefit: 'Robust transfer-pricing documentation' },
        { benefit: 'Reliable, on-time statutory filings' },
      ],
      status: 'published',
      featuredOnHomepage: false,
      sortOrder: 4,
    },
    {
      slug: 'risk-assessment',
      title: 'Risk Assessment',
      category: 'risk-assessment',
      shortDescription:
        'Enterprise risk identification, quantification, and mitigation that protect value before it is lost.',
      overview: lexicalParagraph(
        'Our Risk Assessment practice gives leadership a clear view of the threats that matter. We identify, quantify, and prioritise risks, then design practical controls and monitoring to keep exposure within appetite.',
      ),
      areasOfExpertise: [
        { area: 'Enterprise Risk', description: 'A consolidated view of strategic, financial, and operational risk.' },
        { area: 'Operational Risk', description: 'Process, people, and system risk mapping.' },
        { area: 'Financial Risk', description: 'Credit, market, and liquidity risk assessment.' },
        { area: 'Risk Quantification', description: 'Loss-event modelling and risk appetite setting.' },
      ],
      methodology: [
        { step: 1, title: 'Identify', description: 'Catalogue risks across the organisation.' },
        { step: 2, title: 'Assess', description: 'Score likelihood and impact; set appetite.' },
        { step: 3, title: 'Mitigate', description: 'Design controls and action plans.' },
        { step: 4, title: 'Monitor', description: 'Track KRIs and report to leadership.' },
      ],
      keyBenefits: [
        { benefit: 'A single, prioritised view of enterprise risk' },
        { benefit: 'Clear risk appetite and tolerances' },
        { benefit: 'Practical, owner-allocated mitigations' },
        { benefit: 'Earlier warning through KRI monitoring' },
      ],
      status: 'published',
      featuredOnHomepage: false,
      sortOrder: 5,
    },
    {
      slug: 'corporate-governance',
      title: 'Corporate Governance',
      category: 'corporate-governance',
      shortDescription:
        'Board effectiveness, governance frameworks, and policy design that build trust and resilience.',
      overview: lexicalParagraph(
        'Strong governance is the foundation of sustainable performance. We help boards and management design governance frameworks, sharpen oversight, and embed the policies and practices that investors and regulators expect.',
      ),
      areasOfExpertise: [
        { area: 'Board Effectiveness', description: 'Composition, evaluation, and succession.' },
        { area: 'Governance Frameworks', description: 'Charters, policies, and delegated authorities.' },
        { area: 'Committee Design', description: 'Audit, risk, and remuneration committee mandates.' },
        { area: 'Disclosure & Reporting', description: 'Governance reporting and stakeholder transparency.' },
      ],
      methodology: [
        { step: 1, title: 'Review', description: 'Benchmark current governance against good practice.' },
        { step: 2, title: 'Design', description: 'Define frameworks, charters, and policies.' },
        { step: 3, title: 'Embed', description: 'Roll out training and operating routines.' },
        { step: 4, title: 'Assure', description: 'Periodic board and governance reviews.' },
      ],
      keyBenefits: [
        { benefit: 'Clearer roles and stronger oversight' },
        { benefit: 'Policies that investors and regulators trust' },
        { benefit: 'More effective, better-composed boards' },
        { benefit: 'Transparent governance reporting' },
      ],
      status: 'published',
      featuredOnHomepage: false,
      sortOrder: 6,
    },
    {
      slug: 'business-restructuring',
      title: 'Business Restructuring',
      category: 'business-restructuring',
      shortDescription:
        'Turnaround, cost transformation, and organisational redesign that restore performance and resilience.',
      overview: lexicalParagraph(
        'When performance stalls or markets shift, we help organisations restructure with confidence. Our turnaround and cost-transformation work protects value, stabilises the business, and rebuilds a sustainable cost and operating base.',
      ),
      areasOfExpertise: [
        { area: 'Turnaround Strategy', description: 'Stabilisation plans and cash conservation.' },
        { area: 'Cost Transformation', description: 'Zero-based and structural cost reduction.' },
        { area: 'Organisational Redesign', description: 'Structure and span-of-control optimisation.' },
        { area: 'Performance Recovery', description: 'Cash, margin, and working-capital improvement.' },
      ],
      methodology: [
        { step: 1, title: 'Stabilise', description: 'Secure cash and stop the bleeding.' },
        { step: 2, title: 'Diagnose', description: 'Identify the root causes of underperformance.' },
        { step: 3, title: 'Reconfigure', description: 'Redesign cost base and operating model.' },
        { step: 4, title: 'Rebuild', description: 'Restore growth and embed a performance culture.' },
      ],
      keyBenefits: [
        { benefit: 'Rapid stabilisation of cash and operations' },
        { benefit: 'A leaner, more sustainable cost base' },
        { benefit: 'An operating model fit for the strategy' },
        { benefit: 'Renewed performance momentum' },
      ],
      status: 'published',
      featuredOnHomepage: false,
      sortOrder: 7,
    },
    {
      slug: 'capital-markets',
      title: 'Capital Markets',
      category: 'capital-markets',
      shortDescription:
        'Capital raising, transaction support, and market access advisory for issuers and investors.',
      overview: lexicalParagraph(
        'We advise issuers and investors on raising and deploying capital in African markets. From debt and equity raises to listing readiness and transaction support, we help clients move through capital markets with clarity.',
      ),
      areasOfExpertise: [
        { area: 'Capital Raising', description: 'Debt and equity issuance strategy and execution support.' },
        { area: 'Listing Readiness', description: 'Pre-listing preparation and governance for issuers.' },
        { area: 'Transaction Support', description: 'Deal structuring and execution advisory.' },
        { area: 'Market Access', description: 'Investor targeting and market-entry planning.' },
      ],
      methodology: [
        { step: 1, title: 'Position', description: 'Assess capital needs and market windows.' },
        { step: 2, title: 'Prepare', description: 'Get the business and disclosure ready.' },
        { step: 3, title: 'Execute', description: 'Support the raise through to close.' },
        { step: 4, title: 'Optimise', description: 'Manage proceeds and post-deal capital structure.' },
      ],
      keyBenefits: [
        { benefit: 'Capital raised on better terms and timing' },
        { benefit: 'Listing-ready governance and disclosure' },
        { benefit: 'Smoother transaction execution' },
        { benefit: 'Stronger investor relationships' },
      ],
      status: 'published',
      featuredOnHomepage: false,
      sortOrder: 8,
    },
    {
      slug: 'esg-sustainability',
      title: 'ESG & Sustainability',
      category: 'esg-sustainability',
      shortDescription:
        'ESG strategy, reporting, and sustainable-finance advisory that turn responsibility into advantage.',
      overview: lexicalParagraph(
        'Sustainability is now a strategic and financial imperative. We help organisations build ESG strategies, measure what matters, and report credibly to investors, regulators, and the communities they serve.',
      ),
      areasOfExpertise: [
        { area: 'ESG Strategy', description: 'Materiality, targets, and roadmap design.' },
        { area: 'ESG Reporting', description: 'Disclosure aligned to recognised frameworks.' },
        { area: 'Sustainable Finance', description: 'Green and sustainability-linked instrument support.' },
        { area: 'Climate Risk', description: 'Scenario analysis and transition planning.' },
      ],
      methodology: [
        { step: 1, title: 'Assess', description: 'Run materiality and baseline assessment.' },
        { step: 2, title: 'Strategise', description: 'Set targets and a sustainability roadmap.' },
        { step: 3, title: 'Report', description: 'Build credible, decision-useful disclosure.' },
        { step: 4, title: 'Improve', description: 'Track performance and raise ambition over time.' },
      ],
      keyBenefits: [
        { benefit: 'A focused, material ESG agenda' },
        { benefit: 'Credible reporting that builds trust' },
        { benefit: 'Access to sustainable finance' },
        { benefit: 'Resilience to climate and regulatory change' },
      ],
      status: 'published',
      featuredOnHomepage: false,
      sortOrder: 9,
    },
  ]

  const servicesBySlug = new Map<string, Doc>()
  for (const data of serviceData) {
    const { doc, created } = await seedOne('services', 'slug', data)
    servicesBySlug.set(data.slug as string, doc)
    if (created) counts.services.created += 1
    else counts.services.skipped += 1
  }

  // ──────────────────────────────────────────────────────────────────────────
  // 2. Industries (5)
  // ──────────────────────────────────────────────────────────────────────────
  const industryData: Array<Record<string, unknown>> = [
    {
      slug: 'financial-services',
      name: 'Financial Services',
      tagline: 'Banking, insurance, and capital markets built for resilience.',
      overview: lexicalParagraph(
        'Financial services firms operate under intense scrutiny and thinning margins. We help banks, insurers, and capital-markets participants strengthen capital, manage risk, and meet rising regulatory and digital expectations.',
      ),
      challenges: [
        { challenge: 'Regulatory pressure', description: 'Evolving prudential and conduct requirements.' },
        { challenge: 'Digital disruption', description: 'Fintech competition and legacy modernisation.' },
        { challenge: 'Credit cycles', description: 'Managing asset quality through downturns.' },
      ],
      ourApproach: lexicalParagraph(
        'We pair financial-services expertise with practical delivery. Our teams embed alongside risk, finance, and strategy functions to move from diagnosis to measurable improvement.',
      ),
      stats: [
        { label: 'Institutions advised', value: '40+' },
        { label: 'Capital supported', value: '$1.2B+' },
      ],
      status: 'published',
      sortOrder: 1,
    },
    {
      slug: 'real-estate',
      name: 'Real Estate & Construction',
      tagline: 'Building durable value across the property lifecycle.',
      overview: lexicalParagraph(
        'Real estate and construction face shifting demand, financing, and ESG expectations. We advise developers, investors, and contractors on capital, project viability, and operational performance.',
      ),
      challenges: [
        { challenge: 'Capital scarcity', description: 'Tighter financing for development projects.' },
        { challenge: 'Cost volatility', description: 'Material and labour price swings.' },
        { challenge: 'ESG standards', description: 'Rising green-building and disclosure requirements.' },
      ],
      ourApproach: lexicalParagraph(
        'We bring financial rigour to project and portfolio decisions, helping clients prioritise viable schemes, structure capital, and improve delivery performance.',
      ),
      stats: [
        { label: 'Projects reviewed', value: '120+' },
        { label: 'Portfolio value', value: '$800M+' },
      ],
      status: 'published',
      sortOrder: 2,
    },
    {
      slug: 'energy',
      name: 'Energy & Natural Resources',
      tagline: 'Powering the transition with disciplined capital and risk management.',
      overview: lexicalParagraph(
        'Energy and resources companies balance transition, profitability, and stakeholder pressure. We advise on capital allocation, risk, and ESG across upstream, midstream, power, and renewables.',
      ),
      challenges: [
        { challenge: 'Energy transition', description: 'Shifting asset mix toward lower-carbon sources.' },
        { challenge: 'Price volatility', description: 'Managing exposure across commodity cycles.' },
        { challenge: 'Stakeholder pressure', description: 'Community, regulatory, and ESG demands.' },
      ],
      ourApproach: lexicalParagraph(
        'We help energy clients make capital and risk decisions that stand up to cycles and scrutiny, supporting transition planning and disciplined investment.',
      ),
      stats: [
        { label: 'Mandates delivered', value: '60+' },
        { label: 'Capital optimised', value: '$950M+' },
      ],
      status: 'published',
      sortOrder: 3,
    },
    {
      slug: 'manufacturing',
      name: 'Manufacturing & Industry',
      tagline: 'Restoring competitiveness through cost, quality, and operating model.',
      overview: lexicalParagraph(
        'Manufacturers face cost pressure, supply-chain shocks, and skills gaps. We help industrial firms restructure cost, modernise operations, and rebuild resilient supply chains.',
      ),
      challenges: [
        { challenge: 'Cost pressure', description: 'Import dependence and input inflation.' },
        { challenge: 'Supply-chain shocks', description: 'Disruption and inventory resilience.' },
        { challenge: 'Operational efficiency', description: 'Productivity and quality gaps.' },
      ],
      ourApproach: lexicalParagraph(
        'We combine operational and financial expertise to lift productivity, cut structural cost, and make operations more responsive to demand.',
      ),
      stats: [
        { label: 'Plants improved', value: '30+' },
        { label: 'Cost reduction', value: '15–30%' },
      ],
      status: 'published',
      sortOrder: 4,
    },
    {
      slug: 'healthcare',
      name: 'Healthcare & Life Sciences',
      tagline: 'Sustainable care delivery and disciplined growth.',
      overview: lexicalParagraph(
        'Healthcare providers and life-sciences firms balance access, quality, and affordability. We advise on strategy, financial sustainability, and operational performance across the sector.',
      ),
      challenges: [
        { challenge: 'Funding constraints', description: 'Pressures on reimbursement and budgets.' },
        { challenge: 'Access and capacity', description: 'Meeting demand with limited resources.' },
        { challenge: 'Regulatory complexity', description: 'Compliance and quality standards.' },
      ],
      ourApproach: lexicalParagraph(
        'We help healthcare organisations strengthen financial and operating performance while keeping patient outcomes at the centre of every decision.',
      ),
      stats: [
        { label: 'Providers advised', value: '25+' },
        { label: 'Margin improvement', value: 'Up to 8 pts' },
      ],
      status: 'published',
      sortOrder: 5,
    },
  ]

  const industriesBySlug = new Map<string, Doc>()
  for (const data of industryData) {
    const { doc, created } = await seedOne('industries', 'slug', data)
    industriesBySlug.set(data.slug as string, doc)
    if (created) counts.industries.created += 1
    else counts.industries.skipped += 1
  }

  // ──────────────────────────────────────────────────────────────────────────
  // 3. Case studies (3, all approved for public display)
  // ──────────────────────────────────────────────────────────────────────────
  const caseStudyData: Array<Record<string, unknown>> = [
    {
      projectTitle: 'Banking Strategy Transformation for a Regional Commercial Bank',
      slug: 'banking-strategy-transformation-regional-commercial-bank',
      sector: id(industriesBySlug.get('banking-financial-institutions')!),
      authorizedClientName: 'Confidential Client',
      provenance: 'Structured illustrative mandate pattern; no client, performance, or regulatory claims are asserted.',
      engagement: {
        businessChallenge: lexicalParagraph('Challenge: A regional commercial bank needs a clearer strategic direction as digital competition, changing depositor expectations, prudential pressure, and commercial credit pressure alter value pools. Senior leadership requires a realistic path without invented market share or returns.'),
        assignmentScope: lexicalParagraph('Role: Independent Banking Strategy & Transformation adviser. Scope: diagnose current bank context; assess value pools; design strategic options; shape operating model and digital priorities; develop a phased roadmap; support board recommendation. Verified facts must come from bank diagnostic evidence.'),
        consultingApproach: lexicalParagraph('Solution & Execution: Build a board-grade diagnostic; analyze customer, product, branch/digital, risk, pricing, and competitive dynamics; prioritize initiatives; establish KPIs; sequencing, governance, change, and value tracking. Recommendations are contingent on verified data and management capacity.'),
        deliverables: [
          { deliverable: 'Executive diagnostic report' },
          { deliverable: 'Strategic options paper' },
          { deliverable: 'Transformation roadmap' },
          { deliverable: 'KPI and value-tracking framework' },
        ],
      },
      results: {
        summary: lexicalParagraph('Measurable Outcome: Intended outcomes are clearer board choices, better-prioritized transformation, implementable initiatives, and defined value measures. No numerical result is claimed; verified metrics require evidence and baselines.'),
        metrics: [],
      },
      relatedService: [],
      isApprovedForPublic: true,
      featuredOnHomepage: false,
      status: 'published',
      seo: { metaTitle: 'Banking Strategy Transformation', metaDescription: 'Independent banking strategy and transformation mandate.' },
    },
    {
      projectTitle: 'Corporate Finance Transaction Advisory: Growth Acquisition',
      slug: 'corporate-finance-transaction-advisory-growth-acquisition',
      sector: id(industriesBySlug.get('banking-financial-institutions')!),
      authorizedClientName: 'Confidential Client',
      provenance: 'Structured illustrative mandate pattern; no client, transaction, valuation, or return claims are asserted.',
      engagement: {
        businessChallenge: lexicalParagraph('Challenge: A corporate sponsor is evaluating an acquisition but needs independent valuation, financial due diligence, capital structure analysis, negotiation criteria, regulatory checklist, and post-close risks.'),
        assignmentScope: lexicalParagraph('Role: Independent Corporate Finance & Transaction Advisory adviser. Scope: mandate scope; target/transaction analysis; valuation; due diligence; deal structure; financing; negotiation; closing; integration and value capture.'),
        consultingApproach: lexicalParagraph('Solution & Execution: Build buy-side transaction model; test downside scenarios; diligence revenue, margin, working capital, debt, liabilities, tax, legal, regulatory, commercial, and operational risks; structure financing; support negotiation, approvals, close, and value tracking. All conclusions require verified data.'),
        deliverables: [ { deliverable: 'Valuation analysis' }, { deliverable: 'Financial due diligence checklist' }, { deliverable: 'Financial model + scenarios' }, { deliverable: 'Deal structure recommendation' }, { deliverable: 'Closing checklist' } ],
      },
      results: { summary: lexicalParagraph('Measurable Outcome: Intended outcome is disciplined bid, revised terms, protected downside, cleaner close, and post-close value tracking. No realized return, valuation, or savings are claimed.'), metrics: [] },
      relatedService: [], isApprovedForPublic: true, featuredOnHomepage: false, status: 'published',
      seo: { metaTitle: 'Corporate Finance Transaction Advisory', metaDescription: 'Independent M&A, valuation, structuring, and due diligence.' },
    },
    {
      projectTitle: 'Capital Mobilization: Senior Debt & Blended Finance',
      slug: 'capital-mobilization-senior-debt-blended-finance',
      sector: id(industriesBySlug.get('infrastructure-project-finance')!),
      authorizedClientName: 'Confidential Client',
      provenance: 'Structured illustrative mandate pattern; no investor, financing, or project claims are asserted.',
      engagement: {
        businessChallenge: lexicalParagraph('Challenge: An infrastructure or corporate sponsor needs to structure financing and mobilize debt, equity, DFI, multilateral, commercial, and blended capital while addressing bankability, risk allocation, and investor readiness.'),
        assignmentScope: lexicalParagraph('Role: Independent Capital Mobilization & Investment Advisory adviser. Scope: capital requirement; structure; investor universe; information memorandum; financial model; due diligence facilitation; negotiation; close.'),
        consultingApproach: lexicalParagraph('Solution & Execution: Assess capital need; diagnose bankability; propose senior/commercial/DFI/blended structure; map investor universe; prepare investor-grade materials; run process; support term sheets, conditions precedent, and financial close. No investor interest is presumed.'),
        deliverables: [ { deliverable: 'Capital mobilization plan' }, { deliverable: 'Capital structure recommendation' }, { deliverable: 'Information memorandum' }, { deliverable: 'Investor target list' }, { deliverable: 'Term sheet matrix' } ],
      },
      results: { summary: lexicalParagraph('Measurable Outcome: Intended outcome is a realistic capital package, sharper investor process, and cleared financial close conditions. Funding secured, pricing, tenor, returns, or covenants are not claimed absent evidence.'), metrics: [] },
      relatedService: [], isApprovedForPublic: true, featuredOnHomepage: false, status: 'published',
      seo: { metaTitle: 'Capital Mobilization & Investment Advisory', metaDescription: 'Debt, equity, DFI, multilateral, blended finance, and investor readiness.' },
    },
    {
      projectTitle: 'Strategic Partnership & Market Entry',
      slug: 'strategic-partnership-market-entry',
      sector: id(industriesBySlug.get('capital-markets')!),
      authorizedClientName: 'Confidential Client',
      provenance: 'Structured illustrative mandate pattern; no partnership, market, or revenue claims are asserted.',
      engagement: {
        businessChallenge: lexicalParagraph('Challenge: An institution is evaluating market entry or a strategic partnership and needs commercial due diligence, partner evaluation, value proposition, joint venture or commercial structure, and stakeholder alignment.'),
        assignmentScope: lexicalParagraph('Role: Independent Business Development & Strategic Partnerships adviser. Scope: market scan; target/partner selection; commercial due diligence; strategy; structure; governance; execution; performance.'),
        consultingApproach: lexicalParagraph('Solution & Execution: Diagnose objective; assess market and partner fit; test commercial attractiveness; structure roles, capital, economics, confidentiality, conflicts, IP, data, regulation, and governance; support outreach, negotiation, close, and value monitoring.'),
        deliverables: [ { deliverable: 'Market entry strategy' }, { deliverable: 'Partner evaluation framework' }, { deliverable: 'Commercial due diligence report' }, { deliverable: 'Partnership structure' }, { deliverable: 'Implementation roadmap' } ],
      },
      results: { summary: lexicalParagraph('Measurable Outcome: Intended outcome is a clear partner/route recommendation, agreed structure, and executable value-capture plan. No executed partnership or generated revenue is claimed.'), metrics: [] },
      relatedService: [], isApprovedForPublic: true, featuredOnHomepage: false, status: 'published',
      seo: { metaTitle: 'Strategic Partnerships', metaDescription: 'Market entry, partnership origination, commercial due diligence.' },
    },
  
  ]

  await pruneStale('case-studies', caseStudyData.map((d) => String(d.slug || '')).filter(Boolean))
  for (const data of caseStudyData) {
    const { created } = await seedOne('case-studies', 'slug', data)
    if (created) counts['case-studies'].created += 1
    else counts['case-studies'].skipped += 1
  }

  // ──────────────────────────────────────────────────────────────────────────
  // 4. Team members (6)
  // ──────────────────────────────────────────────────────────────────────────
  const teamMemberData: Array<Record<string, unknown>> = [
    {
      fullName: 'Dr. Adaeze Okonkwo',
      slug: 'adaeze-okonkwo',
      title: 'Managing Partner — Financial Advisory',
      shortBio: 'Eighteen years advising banks and institutions on capital, risk, and governance.',
      bio: lexicalParagraph(
        'Dr. Adaeze Okonkwo leads the Financial Advisory practice. She has advised banks, insurers, and regulators across West Africa on capital adequacy, risk, and governance, and is a trusted advisor to boards navigating transformation.',
      ),
      yearsExperience: 18,
      qualifications: [
        { degree: 'PhD, Finance', institution: 'London School of Economics', year: 2012 },
        { degree: 'BSc, Economics', institution: 'University of Lagos', year: 2006 },
      ],
      certifications: [
        { name: 'CFA Charterholder', issuingBody: 'CFA Institute', year: 2011 },
        { name: 'Financial Risk Manager (FRM)', issuingBody: 'GARP', year: 2014 },
      ],
      specializations: [
        { area: 'Capital structuring' },
        { area: 'Bank risk management' },
        { area: 'Board advisory' },
      ],
      expertiseInServices: [
        id(servicesBySlug.get('financial-advisory')!),
        id(servicesBySlug.get('risk-assessment')!),
        id(servicesBySlug.get('investment-management')!),
      ],
      expertiseInIndustries: [id(industriesBySlug.get('financial-services')!)],
      isLeadership: true,
      isActive: true,
      sortOrder: 1,
    },
    {
      fullName: 'Babatunde Adeyemi',
      slug: 'babatunde-adeyemi',
      title: 'Senior Partner — Strategic Consulting',
      shortBio: 'Strategy and operating-model advisor to boards across the region.',
      bio: lexicalParagraph(
        'Babatunde Adeyemi leads Strategic Consulting. He has helped boards sharpen competitive positioning and redesign operating models across financial services, energy, and manufacturing.',
      ),
      yearsExperience: 15,
      qualifications: [
        { degree: 'MBA', institution: 'INSEAD', year: 2014 },
        { degree: 'BEng, Mechanical Engineering', institution: 'University of Ibadan', year: 2008 },
      ],
      certifications: [
        { name: 'Project Management Professional (PMP)', issuingBody: 'PMI', year: 2016 },
        { name: 'Lean Six Sigma Black Belt', issuingBody: 'IASSC', year: 2018 },
      ],
      specializations: [
        { area: 'Corporate strategy' },
        { area: 'Operating-model design' },
        { area: 'Growth and market entry' },
      ],
      expertiseInServices: [
        id(servicesBySlug.get('strategic-consulting')!),
        id(servicesBySlug.get('business-restructuring')!),
      ],
      expertiseInIndustries: [
        id(industriesBySlug.get('manufacturing')!),
        id(industriesBySlug.get('energy')!),
      ],
      isLeadership: true,
      isActive: true,
      sortOrder: 2,
    },
    {
      fullName: 'Chioma Eze',
      slug: 'chioma-eze',
      title: 'Director — Investment Management',
      shortBio: 'Portfolio strategy and governance for institutions and principals.',
      bio: lexicalParagraph(
        'Chioma Eze directs the Investment Management practice, advising institutions and high-net-worth principals on asset allocation, manager selection, and portfolio governance.',
      ),
      yearsExperience: 12,
      qualifications: [
        { degree: 'MSc, Quantitative Finance', institution: 'University of Cape Town', year: 2015 },
        { degree: 'BSc, Mathematics', institution: 'University of Nigeria, Nsukka', year: 2012 },
      ],
      certifications: [
        { name: 'CFA Charterholder', issuingBody: 'CFA Institute', year: 2017 },
        { name: 'Chartered Alternative Investment Analyst (CAIA)', issuingBody: 'CAIA Association', year: 2019 },
      ],
      specializations: [
        { area: 'Asset allocation' },
        { area: 'Manager due diligence' },
        { area: 'Portfolio governance' },
      ],
      expertiseInServices: [
        id(servicesBySlug.get('investment-management')!),
        id(servicesBySlug.get('capital-markets')!),
      ],
      expertiseInIndustries: [id(industriesBySlug.get('financial-services')!)],
      isLeadership: false,
      isActive: true,
      sortOrder: 3,
    },
    {
      fullName: 'Ibrahim Musa',
      slug: 'ibrahim-musa',
      title: 'Senior Consultant — Risk Assessment',
      shortBio: 'Enterprise and operational risk specialist for regulated firms.',
      bio: lexicalParagraph(
        'Ibrahim Musa is a Senior Consultant in the Risk Assessment practice, helping firms quantify enterprise and operational risk and embed practical controls.',
      ),
      yearsExperience: 9,
      qualifications: [
        { degree: 'MBA', institution: 'Lagos Business School', year: 2019 },
        { degree: 'BSc, Accounting', institution: 'Ahmadu Bello University', year: 2015 },
      ],
      certifications: [
        { name: 'Financial Risk Manager (FRM)', issuingBody: 'GARP', year: 2020 },
        { name: 'Certified Information Systems Auditor (CISA)', issuingBody: 'ISACA', year: 2021 },
      ],
      specializations: [
        { area: 'Enterprise risk management' },
        { area: 'Operational risk' },
        { area: 'Risk quantification' },
      ],
      expertiseInServices: [id(servicesBySlug.get('risk-assessment')!)],
      expertiseInIndustries: [
        id(industriesBySlug.get('financial-services')!),
        id(industriesBySlug.get('energy')!),
      ],
      isLeadership: false,
      isActive: true,
      sortOrder: 4,
    },
    {
      fullName: 'Funke Williams',
      slug: 'funke-williams',
      title: 'Senior Consultant — Tax & Compliance',
      shortBio: 'Tax planning and transfer-pricing advisor to multinational groups.',
      bio: lexicalParagraph(
        'Funke Williams is a Senior Consultant in the Tax & Compliance practice, advising groups on tax planning, transfer pricing, and statutory compliance.',
      ),
      yearsExperience: 11,
      qualifications: [
        { degree: 'MSc, Taxation', institution: 'University of Lagos', year: 2017 },
        { degree: 'LLB, Law', institution: 'University of Ibadan', year: 2013 },
      ],
      certifications: [
        { name: 'Chartered Tax Administrator', issuingBody: 'CITN', year: 2018 },
        { name: 'Association of Chartered Certified Accountants (ACCA)', issuingBody: 'ACCA', year: 2020 },
      ],
      specializations: [
        { area: 'Corporate tax planning' },
        { area: 'Transfer pricing' },
        { area: 'Statutory compliance' },
      ],
      expertiseInServices: [id(servicesBySlug.get('tax-compliance')!)],
      expertiseInIndustries: [
        id(industriesBySlug.get('manufacturing')!),
        id(industriesBySlug.get('real-estate')!),
      ],
      isLeadership: false,
      isActive: true,
      sortOrder: 5,
    },
    {
      fullName: 'Kwame Mensah',
      slug: 'kwame-mensah',
      title: 'Consultant — ESG & Sustainability',
      shortBio: 'ESG strategy and reporting for African enterprises.',
      bio: lexicalParagraph(
        'Kwame Mensah is a Consultant in the ESG & Sustainability practice, helping organisations build material ESG strategies and report credibly to stakeholders.',
      ),
      yearsExperience: 7,
      qualifications: [
        { degree: 'MSc, Sustainability', institution: 'University of Edinburgh', year: 2020 },
        { degree: 'BSc, Environmental Science', institution: 'Kwame Nkrumah University of Science and Technology', year: 2017 },
      ],
      certifications: [
        { name: 'GRI Sustainability Reporting Certificate', issuingBody: 'GRI', year: 2021 },
        { name: 'SASB Fundamentals Credential', issuingBody: 'SASB', year: 2022 },
      ],
      specializations: [
        { area: 'ESG strategy' },
        { area: 'ESG reporting' },
        { area: 'Climate risk' },
      ],
      expertiseInServices: [id(servicesBySlug.get('esg-sustainability')!)],
      expertiseInIndustries: [
        id(industriesBySlug.get('energy')!),
        id(industriesBySlug.get('manufacturing')!),
      ],
      isLeadership: false,
      isActive: true,
      sortOrder: 6,
    },
  ]

  const teamBySlug = new Map<string, Doc>()
  for (const data of teamMemberData) {
    const { doc, created } = await seedOne('team-members', 'slug', data)
    teamBySlug.set(data.slug as string, doc)
    if (created) counts['team-members'].created += 1
    else counts['team-members'].skipped += 1
  }

  // ──────────────────────────────────────────────────────────────────────────
  // 5. Insights (3)
  // ──────────────────────────────────────────────────────────────────────────
  const insightData: Array<Record<string, unknown>> = [
    {
      title: "Banking sector transformation in Africa",
      slug: "banking-sector-transformation-africa",
      type: "article",
      excerpt: "Digital channels, evolving depositor needs, prudential pressure, and competition are reshaping banking; strategy must follow verified local conditions.",
      body: lexicalParagraph("Banking sector transformation in Africa should begin with institution-specific diagnosis. Banks need to assess product economics, customer behavior, distribution, risk, technology, talent, prudential change, and competitive pressure. Relevant questions include which value pools are durable, which services require partnership, where digital delivery improves access or cost, and how transformation can proceed without weakening capital, liquidity, conduct, or risk controls. Strategy, capital, operations, data, and culture must move together. Conclusions should be tied to verified evidence and staged value measurement rather than generic claims of disruption."),
      publishedAt: '2026-01-15',
      isFeatured: false,
      status: 'published',
      tags: [{tag:'Banking'},{tag:'Transformation'},{tag:'Digital banking'}],
      relatedServices: [id(servicesBySlug.get("banking-strategy")!)],
      relatedIndustries: [id(industriesBySlug.get("banking-financial-institutions")!)],
      seo: { metaTitle: "Banking sector transformation in Africa", metaDescription: "Digital channels, evolving depositor needs, prudential pressure, and competition are reshaping banking; strategy must follow verified local conditions.", keywords: "Banking, Transformation, Digital banking" },
    },
    {
      title: "Corporate capital structure optimization",
      slug: "corporate-capital-structure-optimization",
      type: "article",
      excerpt: "Capital structure should reflect cash flows, risk, growth, tax context, covenants, flexibility, and stakeholder incentives�tested under scenarios.",
      body: lexicalParagraph("Corporate capital structure optimization requires matching financing to business risk and durable cash generation. Consider leverage capacity, debt service, working capital, maturity, currency, rate, refinancing, covenant, guarantee, collateral, concentration, and investor constraints. Compare retained capital, senior, subordinated, hybrid, equity, convertible, and project-specific structures where appropriate. Test downside scenarios; preserve liquidity; align incentives; and verify legal, accounting, tax, regulatory, and disclosure requirements. No optimal structure can be inferred without company-specific evidence."),
      publishedAt: '2026-01-15',
      isFeatured: false,
      status: 'published',
      tags: [{tag:'Corporate Finance'},{tag:'Capital structure'},{tag:'Financing'}],
      relatedServices: [id(servicesBySlug.get("corporate-finance")!), id(servicesBySlug.get("capital-mobilization")!)],
      relatedIndustries: [id(industriesBySlug.get("banking-financial-institutions")!), id(industriesBySlug.get("corporate-finance")!)],
      seo: { metaTitle: "Corporate capital structure optimization", metaDescription: "Capital structure should reflect cash flows, risk, growth, tax context, covenants, flexibility, and stakeholder incentives�tested under scenarios.", keywords: "Corporate Finance, Capital structure, Financing" },
    },
    {
      title: "Unlocking development finance",
      slug: "unlocking-development-finance",
      type: "article",
      excerpt: "DFIs and multilateral lenders can improve risk sharing and financial close when bankability, disclosure, safeguards, and commercial incentives are aligned.",
      body: lexicalParagraph("Unlocking development finance requires more than adding a concessional investor. Sponsors must establish investable risk allocation, credible outputs, verified financials, commercial viability, technical readiness, permits, procurement, environmental and social safeguards, procurement readiness, conflicts, disclosure, and governance. Blended finance can attract commercial capital when first-loss, concessional debt, guarantees, revenue support, or technical assistance address identified risks. DFI and multilateral requirements must be checked rather than assumed. Successful structures align public development objectives with commercial returns and clear measurement."),
      publishedAt: '2026-01-15',
      isFeatured: false,
      status: 'published',
      tags: [{tag:'Development finance'},{tag:'DFI'},{tag:'Multilateral'},{tag:'Blended finance'}],
      relatedServices: [id(servicesBySlug.get("capital-mobilization")!), id(servicesBySlug.get("business-development")!)],
      relatedIndustries: [id(industriesBySlug.get("infrastructure-project-finance")!), id(industriesBySlug.get("sovereign-public-sector")!)],
      seo: { metaTitle: "Unlocking development finance", metaDescription: "DFIs and multilateral lenders can improve risk sharing and financial close when bankability, disclosure, safeguards, and commercial incentives are aligned.", keywords: "Development finance, DFI, Multilateral, Blended finance" },
    },
    {
      title: "Cross-border banking opportunities",
      slug: "cross-border-banking-opportunities",
      type: "article",
      excerpt: "Cross-border opportunities depend on local licensing, sanctions, correspondent access, data, FX, payments, tax, dispute, and partner due diligence.",
      body: lexicalParagraph("Cross-border banking opportunities are shaped by market attractiveness, regulatory authorization, licensing, beneficial ownership, sanctions, anti-money-laundering, local data, FX, payments, tax, disputes, cyber, operational resilience, legal frameworks, currency, and customer acquisition. Banks and investors should map correspondent or local partner requirements, conflicts, concentration, and market entry routes. A commercial thesis should separate verified market facts from assumptions and subject counterparties, jurisdictions, products, and confidentiality to appropriate due diligence."),
      publishedAt: '2026-01-15',
      isFeatured: false,
      status: 'published',
      tags: [{tag:'Cross-border'},{tag:'Banking'},{tag:'Regulation'},{tag:'Partnerships'}],
      relatedServices: [id(servicesBySlug.get("business-development")!), id(servicesBySlug.get("corporate-finance")!)],
      relatedIndustries: [id(industriesBySlug.get("banking-financial-institutions")!), id(industriesBySlug.get("capital-markets")!)],
      seo: { metaTitle: "Cross-border banking opportunities", metaDescription: "Cross-border opportunities depend on local licensing, sanctions, correspondent access, data, FX, payments, tax, dispute, and partner due diligence.", keywords: "Cross-border, Banking, Regulation, Partnerships" },
    },
    {
      title: "SME financing gaps",
      slug: "sme-financing-gaps",
      type: "article",
      excerpt: "SME access to finance reflects data, collateral, scale, risk, distribution, affordability, and cash-flow constraints; solutions need verified repayment evidence.",
      body: lexicalParagraph("SME financing gaps arise where banks cannot economically assess risk, secure collateral, reach customers, serve transactions, or price exposure, and where SMEs cannot produce credible records, plans, or repayment capacity. Credit scoring, open banking data, factoring, invoice finance, receivables, guarantees, venture, patient capital, supply-chain finance, leasing, group lending, and partnership routes may help where demand and controls fit. Analysis should test affordability, conduct, inclusion, portfolio quality, and value without assuming latent demand."),
      publishedAt: '2026-01-15',
      isFeatured: false,
      status: 'published',
      tags: [{tag:'SME'},{tag:'Financing'},{tag:'Inclusion'},{tag:'Credit'}],
      relatedServices: [id(servicesBySlug.get("capital-mobilization")!), id(servicesBySlug.get("business-development")!)],
      relatedIndustries: [id(industriesBySlug.get("banking-financial-institutions")!), id(industriesBySlug.get("corporate-finance")!)],
      seo: { metaTitle: "SME financing gaps", metaDescription: "SME access to finance reflects data, collateral, scale, risk, distribution, affordability, and cash-flow constraints; solutions need verified repayment evidence.", keywords: "SME, Financing, Inclusion, Credit" },
    },
    {
      title: "Investment readiness",
      slug: "investment-readiness",
      type: "article",
      excerpt: "Investment readiness combines verified financials, value proposition, due-diligence evidence, governance, conflicts, capital need, and execution discipline.",
      body: lexicalParagraph("Investment readiness is not simply a pitch. Investors need verified historicals, credible forecasts, sensitivities, market evidence, product readiness, contracts, cap table, unit economics, cash runway, risks, governance, compliance, sanctions, data room, disclosure, conflicts, IP, regulatory, technical, commercial, legal, and financial due-diligence evidence. Capital need, use of proceeds, structure, incentives, milestones, reporting, and exit or return paths should be explicit. Readiness diagnostics should identify gaps honestly; no investor interest, valuation, or return is inferred."),
      publishedAt: '2026-01-15',
      isFeatured: false,
      status: 'published',
      tags: [{tag:'Investment readiness'},{tag:'Due diligence'},{tag:'Capital'},{tag:'Governance'}],
      relatedServices: [id(servicesBySlug.get("capital-mobilization")!), id(servicesBySlug.get("corporate-finance")!)],
      relatedIndustries: [id(industriesBySlug.get("private-equity-asset-management")!), id(industriesBySlug.get("corporate-finance")!), id(industriesBySlug.get("infrastructure-project-finance")!)],
      seo: { metaTitle: "Investment readiness", metaDescription: "Investment readiness combines verified financials, value proposition, due-diligence evidence, governance, conflicts, capital need, and execution discipline.", keywords: "Investment readiness, Due diligence, Capital, Governance" },
    },
    {
      title: "Regional financial integration",
      slug: "regional-financial-integration",
      type: "article",
      excerpt: "Regional integration can improve payments, capital, liquidity, standards, and market access, but requires verified legal, prudential, and infrastructure alignment.",
      body: lexicalParagraph("Regional financial integration can reduce barriers to payments, trade, investment, liquidity, securities, insurance, and banking access when laws, standards, infrastructure, currency, supervision, and policy incentives align. Relevant dimensions include regional blocs, payment rails, FX, harmonized rules, mutual recognition, capital mobility, cross-border disputes, data, sanctions, correspondent networks, fintech, and institutional capacity. Reforms must address country risk, competitive asymmetries, safeguards, and pace of implementation. Actual progress should be assessed against verified institutional change rather than aspiration."),
      publishedAt: '2026-01-15',
      isFeatured: false,
      status: 'published',
      tags: [{tag:'Regional integration'},{tag:'Payments'},{tag:'Capital markets'},{tag:'Regulation'}],
      relatedServices: [id(servicesBySlug.get("business-development")!), id(servicesBySlug.get("capital-mobilization")!)],
      relatedIndustries: [id(industriesBySlug.get("capital-markets")!), id(industriesBySlug.get("banking-financial-institutions")!), id(industriesBySlug.get("sovereign-public-sector")!)],
      seo: { metaTitle: "Regional financial integration", metaDescription: "Regional integration can improve payments, capital, liquidity, standards, and market access, but requires verified legal, prudential, and infrastructure alignment.", keywords: "Regional integration, Payments, Capital markets, Regulation" },
    },
    {
      title: "Strategic partnerships between banks and fintechs",
      slug: "strategic-partnerships-banks-fintechs",
      type: "article",
      excerpt: "Bank�fintech partnerships need clear value, customer consent, data, security, regulation, conflicts, economics, IP, resilience, and operating responsibilities.",
      body: lexicalParagraph("Strategic partnerships between banks and fintechs can combine balance sheet, trust, compliance, distribution, core banking, customer reach, technology, agility, data, payments, credit, and innovation. Successful structures define product responsibility, customer protection, consent, data use, pricing, shared economics, SLAs, APIs, security, cyber incident response, regulatory responsibility, conflicts, IP, liability, exit, and improvement rights. Banks must assess safety, soundness, conduct, operational resilience, concentration, and reputational risk; fintechs need sustainable unit economics and regulatory fit. No partnership outcome is assumed."),
      publishedAt: '2026-01-15',
      isFeatured: false,
      status: 'published',
      tags: [{tag:'Fintech'},{tag:'Banks'},{tag:'Partnerships'},{tag:'Digital payments'}],
      relatedServices: [id(servicesBySlug.get("business-development")!), id(servicesBySlug.get("banking-strategy")!)],
      relatedIndustries: [id(industriesBySlug.get("banking-financial-institutions")!), id(industriesBySlug.get("capital-markets")!)],
      seo: { metaTitle: "Strategic partnerships between banks and fintechs", metaDescription: "Bank�fintech partnerships need clear value, customer consent, data, security, regulation, conflicts, economics, IP, resilience, and operating responsibilities.", keywords: "Fintech, Banks, Partnerships, Digital payments" },
    },
  
  ]

  await pruneStale('insights', insightData.map((d) => String(d.slug || '')).filter(Boolean))
  for (const data of insightData) {
    const { created } = await seedOne('insights', 'slug', data)
    if (created) counts.insights.created += 1
    else counts.insights.skipped += 1
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Summary
  // ──────────────────────────────────────────────────────────────────────────
  const totalCreated =
    counts.services.created +
    counts.industries.created +
    counts['case-studies'].created +
    counts['team-members'].created +
    counts.insights.created
  const totalSkipped =
    counts.services.skipped +
    counts.industries.skipped +
    counts['case-studies'].skipped +
    counts['team-members'].skipped +
    counts.insights.skipped

  console.log('--- Pulse Consultant seed complete ---')
  console.log(`Services:      ${counts.services.created} created, ${counts.services.skipped} skipped`)
  console.log(`Industries:    ${counts.industries.created} created, ${counts.industries.skipped} skipped`)
  console.log(`Case studies:  ${counts['case-studies'].created} created, ${counts['case-studies'].skipped} skipped`)
  console.log(`Team members:  ${counts['team-members'].created} created, ${counts['team-members'].skipped} skipped`)
  console.log(`Insights:      ${counts.insights.created} created, ${counts.insights.skipped} skipped`)
  console.log(`Total:         ${totalCreated} created, ${totalSkipped} skipped`)

  await payload.destroy()
}

main().catch((err) => {
  const e=err as { data?: { errors?: unknown[] }; errors?: unknown[] }
  console.error('Seed failed:', err)
  console.error('Validation detail:', JSON.stringify((e.data?.errors || e.errors || []),null,2).slice(0,5000))
  process.exit(1)
})
