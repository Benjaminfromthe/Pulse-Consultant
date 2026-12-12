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

  async function removeLegacyTeamMembers(): Promise<number> {
    const legacySlugs = ['adaeze-okonkwo', 'babatunde-adeyemi', 'kwame-mensah']
    let removed = 0
    for (const slug of legacySlugs) {
      const found = await payload.find({
        collection: 'team-members',
        where: { slug: { equals: slug } },
        limit: 1,
        overrideAccess: true,
      })
      const existing = (found as unknown as { docs: Doc[] }).docs[0]
      if (existing) {
        await payload.delete({ collection: 'team-members', id: existing.id, overrideAccess: true })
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
  // 1. Four blueprint advisory services
  const serviceData: Array<Record<string, unknown>> = [
    {
      slug: 'banking-strategy',
      title: 'Banking Strategy & Transformation',
      category: 'banking-strategy',
      shortDescription: 'Bank strategy, operating model transformation, digital banking, regulatory positioning, performance.',
      overview: lexicalParagraph('Independent advisory on bank strategy, operating model transformation, digital banking, regulatory positioning, and performance improvement.'),
      areasOfExpertise: [
        { area: 'Bank Strategy & Business Model Design', description: 'Competitive positioning, value pools, revenue model, and strategic direction.' },
        { area: 'Operating Model Transformation', description: 'Governance, structure, processes, digital delivery, change, and performance.' },
        { area: 'Digital Banking & Technology Strategy', description: 'Digital channels, fintech partnerships, data, investment priorities, and risk.' },
        { area: 'Regulatory Positioning & Risk', description: 'Prudential, conduct, capital, liquidity, and regulatory considerations.' },
      ],
      methodology: [
        { step: 1, title: 'Institutional Diagnostic', description: 'Assess strategy, operations, financials, risk, regulation, and capabilities.' },
        { step: 2, title: 'Strategic Options', description: 'Develop and test realistic options and scenarios.' },
        { step: 3, title: 'Roadmap', description: 'Prioritize initiatives with KPIs, sequencing, owners, and value tracking.' },
        { step: 4, title: 'Implementation Support', description: 'Support execution, change, and performance monitoring.' },
      ],
      keyBenefits: [
        { benefit: 'Independent, evidence-based strategic choices' },
        { benefit: 'Practical transformation roadmap' },
        { benefit: 'Aligned governance, capital, operations, and value measures' },
      ],
      status: 'published',
      featuredOnHomepage: true,
      sortOrder: 1,
    },
    {
      slug: 'corporate-finance',
      title: 'Corporate Finance & Transaction Advisory',
      category: 'corporate-finance',
      shortDescription: 'M&A, valuation, structured finance, due diligence, project finance, transactions.',
      overview: lexicalParagraph('Independent corporate finance and transaction advisory covering M&A, valuation, structured finance, due diligence, project finance, and transactions.'),
      areasOfExpertise: [
        { area: 'Mergers & Acquisitions', description: 'Buy-side and sell-side advisory, target evaluation, valuation, and negotiation.' },
        { area: 'Financial Due Diligence', description: 'Revenue, margin, working capital, debt, liabilities, tax, legal, regulatory, and operational risks.' },
        { area: 'Structured Finance', description: 'Financing, project finance, risk allocation, covenants, and transaction structure.' },
        { area: 'Closing & Value Capture', description: 'Conditions, approvals, documentation, closing, integration, and value tracking.' },
      ],
      methodology: [
        { step: 1, title: 'Mandate Scoping', description: 'Clarify objectives, transaction, criteria, confidentiality, and conflicts.' },
        { step: 2, title: 'Analysis & Modelling', description: 'Build valuation, transaction, scenario, and due-diligence analysis.' },
        { step: 3, title: 'Transaction Execution', description: 'Support structure, negotiation, approvals, documentation, and closing.' },
        { step: 4, title: 'Post-Transaction', description: 'Track conditions, outcomes, and agreed value.' },
      ],
      keyBenefits: [
        { benefit: 'Independent advice without proprietary product or placement conflicts' },
        { benefit: 'Disciplined valuation, risk, and negotiation' },
        { benefit: 'Support from mandate initiation through close and value tracking' },
      ],
      status: 'published',
      featuredOnHomepage: true,
      sortOrder: 2,
    },
    {
      slug: 'capital-mobilization',
      title: 'Capital Mobilization & Investment Advisory',
      category: 'capital-mobilization',
      shortDescription: 'Debt, equity, DFI, multilateral, blended finance, investor materials, capital raises.',
      overview: lexicalParagraph('Independent capital mobilization and investment advisory covering debt, equity, DFI, multilateral, blended finance, investor materials, and capital raises.'),
      areasOfExpertise: [
        { area: 'Debt Capital Raising', description: 'Senior, commercial, subordinated, hybrid, and infrastructure financing.' },
        { area: 'Equity & Investor Advisory', description: 'Investor targeting, structure, terms, incentives, disclosure, and process.' },
        { area: 'DFI, Multilateral & Blended Finance', description: 'Development finance, concessional capital, guarantees, risk sharing, and conditions.' },
        { area: 'Investment Memorandum', description: 'Investor-grade materials, financial model, due diligence, and risk disclosure.' },
      ],
      methodology: [
        { step: 1, title: 'Capital Needs Assessment', description: 'Assess requirement, bankability, scenarios, investor universe, and readiness.' },
        { step: 2, title: 'Structure Design', description: 'Recommend instruments, allocation, covenants, conditions, and incentives.' },
        { step: 3, title: 'Investor Engagement', description: 'Prepare materials, run process, support diligence, and negotiate.' },
        { step: 4, title: 'Financial Close', description: 'Satisfy conditions precedent, documentation, closing, and reporting.' },
      ],
      keyBenefits: [
        { benefit: 'Realistic capital package and sharper investor process' },
        { benefit: 'Clear risk allocation, disclosure, and governance' },
        { benefit: 'Support without presumed investor interest or guaranteed outcomes' },
      ],
      status: 'published',
      featuredOnHomepage: true,
      sortOrder: 3,
    },
    {
      slug: 'business-development',
      title: 'Business Development & Strategic Partnerships',
      category: 'business-development',
      shortDescription: 'Market entry, partnerships, commercial due diligence, institutional engagement.',
      overview: lexicalParagraph('Independent business development and strategic partnership advisory covering market entry, partnership origination, commercial due diligence, institutional engagement, and execution.'),
      areasOfExpertise: [
        { area: 'Market Entry Strategy', description: 'Market assessment, route analysis, segments, go-to-market, and risks.' },
        { area: 'Strategic Partnership Origination', description: 'Partner selection, evaluation, structure, economics, and value creation.' },
        { area: 'Commercial Due Diligence', description: 'Market, competitive, commercial, operational, legal, and regulatory considerations.' },
        { area: 'Agreement & Execution', description: 'Confidentiality, conflicts, IP, data, governance, negotiation, close, and KPIs.' },
      ],
      methodology: [
        { step: 1, title: 'Opportunity Assessment', description: 'Clarify objective, criteria, market, partner fit, and value.' },
        { step: 2, title: 'Strategy Development', description: 'Recommend route, structure, economics, and execution plan.' },
        { step: 3, title: 'Execution Support', description: 'Support outreach, evaluation, negotiation, drafting, and closing.' },
        { step: 4, title: 'Performance Tracking', description: 'Monitor milestones, KPIs, value capture, and improvement.' },
      ],
      keyBenefits: [
        { benefit: 'Clear route, partner, structure, and value-capture recommendation' },
        { benefit: 'Independent commercial due diligence' },
        { benefit: 'Active support through negotiation, close, and implementation' },
      ],
      status: 'published',
      featuredOnHomepage: true,
      sortOrder: 4,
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
  // 3. Advisory mandates (4, one per blueprint pillar; neutral illustrative patterns)
  // ──────────────────────────────────────────────────────────────────────────
  const caseStudyData: Array<Record<string, unknown>> = [
    {
      projectTitle: 'Banking Strategy & Transformation: Regional Commercial Bank Mandate',
      slug: 'banking-strategy-transformation-regional-commercial-bank',
      sector: id(industriesBySlug.get('financial-services')!),
      authorizedClientName: 'Confidential Client',
      engagement: {
        businessChallenge: lexicalParagraph('[Illustrative challenge placeholder.] A regional commercial bank seeks clearer strategic direction as digital competition, changing depositor expectations, prudential pressure, and commercial credit pressure alter value pools. Exact local conditions, baselines, and verified evidence are pending.'),
        assignmentScope: lexicalParagraph('Independent-practice role: lead independent banking strategy and transformation advisory; diagnose bank context; assess value pools; develop realistic strategic options and a phased roadmap; support board recommendation. Prior institutional experience informs methodology, but no current affiliation, former employer, client engagement, or completed result is implied.'),
        consultingApproach: lexicalParagraph('Solution: Build a board-grade diagnostic; assess customer, product, branch/digital, risk, pricing, competitive, capital, liquidity, operating model, regulatory, and change considerations; prioritize initiatives; define KPIs; align capital, governance, and value tracking; shape implementation sequencing. Recommendations remain contingent on verified evidence.'),
        deliverables: [
          { deliverable: 'Confirm evidence baseline, diagnostic scope, and decision criteria with senior stakeholders.' },
          { deliverable: 'Complete institution diagnostic and strategic options analysis.' },
          { deliverable: 'Prioritize initiatives and produce a phased transformation roadmap.' },
          { deliverable: 'Set accountable owners, milestones, KPIs, change requirements, and value-tracking governance.' },
          { deliverable: 'Review progress, revise recommendations, and close against verified measures.' },
        ],
      },
      results: {
        summary: lexicalParagraph('[Measurable outcome placeholder.] Success requires verified baselines, agreed KPIs, accountable owners, timelines, value-capture mechanisms, and periodic review. No numerical result, market share, return, regulatory outcome, or transformation result is claimed; exact figures are pending client evidence.'),
        metrics: [],
      },
      relatedService: [],
      isApprovedForPublic: true,
      featuredOnHomepage: false,
      status: 'published',
      seo: { metaTitle: 'Banking Strategy & Transformation', metaDescription: 'Illustrative independent banking strategy and transformation mandate.' },
    },
    {
      projectTitle: 'Corporate Finance & Transaction Advisory: Growth Acquisition Mandate',
      slug: 'corporate-finance-transaction-advisory-growth-acquisition',
      sector: id(industriesBySlug.get('financial-services')!),
      authorizedClientName: 'Confidential Client',
      engagement: {
        businessChallenge: lexicalParagraph('[Illustrative challenge placeholder.] A corporate sponsor is evaluating an acquisition but needs independent valuation, financial due diligence, capital structure analysis, negotiation criteria, regulatory checklist, post-close risks, and value-capture discipline. Target facts, transaction terms, and verified data are pending.'),
        assignmentScope: lexicalParagraph('Independent-practice role: provide independent corporate finance and transaction advisory; scope the mandate; assess target and transaction; support valuation, due diligence, structure, financing, negotiation, approvals, closing, integration, and value tracking. Prior institutional experience informs methodology, separate from independent practice; no client, deal, or completed outcome is implied.'),
        consultingApproach: lexicalParagraph('Solution: Build an independent valuation and buy-side transaction model; test downside scenarios; assess revenue, margin, working capital, debt, liabilities, tax, legal, regulatory, commercial, and operational risks; recommend deal structure and financing; define protections, negotiation criteria, closing requirements, and post-close measures. All conclusions require verified data.'),
        deliverables: [
          { deliverable: 'Validate source documents, assumptions, valuation approach, and transaction objectives.' },
          { deliverable: 'Complete financial due diligence, valuation analysis, model scenarios, and risk register.' },
          { deliverable: 'Recommend structure, financing, negotiation terms, conditions, and protective provisions.' },
          { deliverable: 'Support negotiation, approvals, financial close, checklist completion, and value tracking.' },
        ],
      },
      results: { summary: lexicalParagraph('[Measurable outcome placeholder.] Success would be a disciplined bid, revised terms, protected downside, cleaner close, and post-close value tracking tied to verified baselines and agreed KPIs. No realized return, valuation, savings, transaction value, or completed acquisition is claimed; exact figures are pending.'), metrics: [] },
      relatedService: [], isApprovedForPublic: true, featuredOnHomepage: false, status: 'published',
      seo: { metaTitle: 'Corporate Finance & Transaction Advisory', metaDescription: 'Illustrative independent M&A, valuation, structuring, and due diligence mandate.' },
    },
    {
      projectTitle: 'Capital Mobilization & Investment Advisory: Senior Debt & Blended Finance Mandate',
      slug: 'capital-mobilization-senior-debt-blended-finance',
      sector: id(industriesBySlug.get('financial-services')!),
      authorizedClientName: 'Confidential Client',
      engagement: {
        businessChallenge: lexicalParagraph('[Illustrative challenge placeholder.] An infrastructure or corporate sponsor needs to structure financing and mobilize debt, equity, DFI, multilateral, commercial, and blended capital while addressing bankability, risk allocation, investor readiness, and transaction certainty. Capital need, verified financials, and investor constraints are pending.'),
        assignmentScope: lexicalParagraph('Independent-practice role: provide independent capital mobilization and investment advisory; diagnose capital requirement; recommend structure; map investor universe; prepare materials; facilitate due diligence; support negotiation, term sheets, conditions precedent, and financial close. Prior institutional experience informs approach, not independent-practice results; no investor interest, commitment, or completed financing is presumed.'),
        consultingApproach: lexicalParagraph('Solution: Assess capital need and bankability; propose senior, commercial, DFI, multilateral, equity, hybrid, or blended structures where appropriate; test downside scenarios; allocate risk; identify investors; prepare investor-grade information; design process, incentives, covenants, conditions, conflicts, disclosure, and governance; support value capture.'),
        deliverables: [
          { deliverable: 'Validate capital requirement, verified financials, scenarios, risks, and investor readiness.' },
          { deliverable: 'Recommend capital package, structure, pricing considerations, covenants, and risk allocation.' },
          { deliverable: 'Prepare information memorandum, investor targets, financial model, and process timetable.' },
          { deliverable: 'Run investor process, manage term sheets, coordinate diligence, and track conditions precedent.' },
          { deliverable: 'Support documentation, closing, and post-close reporting against agreed measures.' },
        ],
      },
      results: { summary: lexicalParagraph('[Measurable outcome placeholder.] Success would be a realistic capital package, sharper investor process, protected terms, and cleared financial close conditions measured against verified requirements. Funding secured, pricing, tenor, returns, covenants, investor interest, or project outcomes are not claimed absent evidence; exact figures are pending.'), metrics: [] },
      relatedService: [], isApprovedForPublic: true, featuredOnHomepage: false, status: 'published',
      seo: { metaTitle: 'Capital Mobilization & Investment Advisory', metaDescription: 'Illustrative debt, equity, DFI, multilateral, blended finance, and investor readiness mandate.' },
    },
    {
      projectTitle: 'Business Development & Strategic Partnerships: Market Entry & Partner Selection Mandate',
      slug: 'strategic-partnership-market-entry',
      sector: id(industriesBySlug.get('financial-services')!),
      authorizedClientName: 'Confidential Client',
      engagement: {
        businessChallenge: lexicalParagraph('[Illustrative challenge placeholder.] An institution is evaluating market entry or a strategic partnership but needs commercial due diligence, partner evaluation, value proposition, route recommendation, joint venture or commercial structure, stakeholder alignment, and execution discipline. Market facts, partner shortlist, and verified evidence are pending.'),
        assignmentScope: lexicalParagraph('Independent-practice role: provide independent business development and strategic partnership advisory; diagnose objective; assess market and partner fit; test commercial attractiveness; recommend route, structure, governance, economics, and execution. Prior institutional experience informs methodology, not independent-practice results; no partnership, market entry, or revenue claim is made.'),
        consultingApproach: lexicalParagraph('Solution: Clarify strategy and criteria; scan market and partners; conduct commercial due diligence; evaluate value creation and risk; design roles, capital, economics, service levels, confidentiality, conflicts, IP, data, regulation, safeguards, and governance; structure agreement; define outreach, negotiation, close, implementation, and value-capture plan.'),
        deliverables: [
          { deliverable: 'Confirm objectives, scope, evaluation criteria, constraints, and confidentiality/conflicts.' },
          { deliverable: 'Complete market scan, partner evaluation, commercial due diligence, and risk assessment.' },
          { deliverable: 'Recommend partner or route, commercial structure, economics, and governance.' },
          { deliverable: 'Support outreach, negotiation, drafting, approvals, closing, and implementation.' },
          { deliverable: 'Agree milestones, KPIs, reporting, and value-monitoring arrangements.' },
        ],
      },
      results: { summary: lexicalParagraph('[Measurable outcome placeholder.] Success would be a clear partner or route recommendation, agreed structure, executable value-capture plan, and tracked KPIs verified against baselines. No executed partnership, market share, generated revenue, cost savings, or commercial result is claimed; exact figures are pending.'), metrics: [] },
      relatedService: [], isApprovedForPublic: true, featuredOnHomepage: false, status: 'published',
      seo: { metaTitle: 'Business Development & Strategic Partnerships', metaDescription: 'Illustrative market entry, partnership origination, commercial due diligence, and structure mandate.' },
    },
  ]

  await pruneStale('case-studies', caseStudyData.map((d) => String(d.slug || '')).filter(Boolean))
  for (const data of caseStudyData) {
    const { created } = await seedOne('case-studies', 'slug', data)
    if (created) counts['case-studies'].created += 1
    else counts['case-studies'].skipped += 1
  }

  // ──────────────────────────────────────────────────────────────────────────
  // 4. Team members (3)
  // ──────────────────────────────────────────────────────────────────────────
  const teamMemberData: Array<Record<string, unknown>> = [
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
        id(servicesBySlug.get('capital-mobilization')!),
        id(servicesBySlug.get('corporate-finance')!),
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
      expertiseInServices: [id(servicesBySlug.get('banking-strategy')!)],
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
      expertiseInServices: [id(servicesBySlug.get('corporate-finance')!)],
      expertiseInIndustries: [
        id(industriesBySlug.get('manufacturing')!),
        id(industriesBySlug.get('real-estate')!),
      ],
      isLeadership: false,
      isActive: true,
      sortOrder: 5,
    },
  ]

  const teamBySlug = new Map<string, Doc>()
  for (const data of teamMemberData) {
    const { doc, created } = await seedOne('team-members', 'slug', data)
    teamBySlug.set(data.slug as string, doc)
    if (created) counts['team-members'].created += 1
    else counts['team-members'].skipped += 1
  }
  await removeLegacyTeamMembers()

  // ──────────────────────────────────────────────────────────────────────────
  // 5. Insights (8)
  // ──────────────────────────────────────────────────────────────────────────
  const insightData: Array<Record<string, unknown>> = [
    {
      title: "Banking sector transformation in Africa",
      slug: "banking-sector-transformation-africa",
      type: "article",
      excerpt: "Digital channels, evolving depositor needs, prudential pressure, and competition are reshaping banking; strategy must follow verified local conditions.",
      author: null,
      body: lexicalParagraph("Banking sector transformation in Africa should begin with institution-specific diagnosis. Banks need to assess product economics, customer behavior, distribution, risk, technology, talent, prudential change, and competitive pressure. Relevant questions include which value pools are durable, which services require partnership, where digital delivery improves access or cost, and how transformation can proceed without weakening capital, liquidity, conduct, or risk controls. Strategy, capital, operations, data, and culture must move together. Conclusions should be tied to verified evidence and staged value measurement rather than generic claims of disruption."),
      publishedAt: '2026-01-15',
      isFeatured: false,
      status: 'published',
      tags: [{tag:'Banking'},{tag:'Transformation'},{tag:'Digital banking'}],
      relatedServices: [],
      relatedIndustries: [],
      seo: { metaTitle: "Banking sector transformation in Africa", metaDescription: "Digital channels, evolving depositor needs, prudential pressure, and competition are reshaping banking; strategy must follow verified local conditions.", keywords: "Banking, Transformation, Digital banking" },
    },
    {
      title: "Corporate capital structure optimization",
      slug: "corporate-capital-structure-optimization",
      type: "market-analysis",
      excerpt: "Capital structure should reflect cash flows, risk, growth, tax context, covenants, flexibility, and stakeholder incentives—tested under scenarios.",
      author: null,
      body: lexicalParagraph("Corporate capital structure optimization requires matching financing to business risk and durable cash generation. Consider leverage capacity, debt service, working capital, maturity, currency, rate, refinancing, covenant, guarantee, collateral, concentration, and investor constraints. Compare retained capital, senior, subordinated, hybrid, equity, convertible, and project-specific structures where appropriate. Test downside scenarios; preserve liquidity; align incentives; and verify legal, accounting, tax, regulatory, and disclosure requirements. No optimal structure can be inferred without company-specific evidence."),
      publishedAt: '2026-01-15',
      isFeatured: false,
      status: 'published',
      tags: [{tag:'Corporate Finance'},{tag:'Capital structure'},{tag:'Financing'}],
      relatedServices: [],
      relatedIndustries: [],
      seo: { metaTitle: "Corporate capital structure optimization", metaDescription: "Capital structure should reflect cash flows, risk, growth, tax context, covenants, flexibility, and stakeholder incentives—tested under scenarios.", keywords: "Corporate Finance, Capital structure, Financing" },
    },
    {
      title: "Unlocking development finance",
      slug: "unlocking-development-finance",
      type: "market-analysis",
      excerpt: "DFIs and multilateral lenders can improve risk sharing and financial close when bankability, disclosure, safeguards, and commercial incentives are aligned.",
      author: null,
      body: lexicalParagraph("Unlocking development finance requires more than adding a concessional investor. Sponsors must establish investable risk allocation, credible outputs, verified financials, commercial viability, technical readiness, permits, procurement, environmental and social safeguards, procurement readiness, conflicts, disclosure, and governance. Blended finance can attract commercial capital when first-loss, concessional debt, guarantees, revenue support, or technical assistance address identified risks. DFI and multilateral requirements must be checked rather than assumed. Successful structures align public development objectives with commercial returns and clear measurement."),
      publishedAt: '2026-01-15',
      isFeatured: false,
      status: 'published',
      tags: [{tag:'Development finance'},{tag:'DFI'},{tag:'Multilateral'},{tag:'Blended finance'}],
      relatedServices: [],
      relatedIndustries: [],
      seo: { metaTitle: "Unlocking development finance", metaDescription: "DFIs and multilateral lenders can improve risk sharing and financial close when bankability, disclosure, safeguards, and commercial incentives are aligned.", keywords: "Development finance, DFI, Multilateral, Blended finance" },
    },
    {
      title: "Cross-border banking opportunities",
      slug: "cross-border-banking-opportunities",
      type: "market-analysis",
      excerpt: "Cross-border opportunities depend on local licensing, sanctions, correspondent access, data, FX, payments, tax, dispute, and partner due diligence.",
      author: null,
      body: lexicalParagraph("Cross-border banking opportunities are shaped by market attractiveness, regulatory authorization, licensing, beneficial ownership, sanctions, anti-money-laundering, local data, FX, payments, tax, disputes, cyber, operational resilience, legal frameworks, currency, and customer acquisition. Banks and investors should map correspondent or local partner requirements, conflicts, concentration, and market entry routes. A commercial thesis should separate verified market facts from assumptions and subject counterparties, jurisdictions, products, and confidentiality to appropriate due diligence."),
      publishedAt: '2026-01-15',
      isFeatured: false,
      status: 'published',
      tags: [{tag:'Cross-border'},{tag:'Banking'},{tag:'Regulation'},{tag:'Partnerships'}],
      relatedServices: [],
      relatedIndustries: [],
      seo: { metaTitle: "Cross-border banking opportunities", metaDescription: "Cross-border opportunities depend on local licensing, sanctions, correspondent access, data, FX, payments, tax, dispute, and partner due diligence.", keywords: "Cross-border, Banking, Regulation, Partnerships" },
    },
    {
      title: "SME financing gaps",
      slug: "sme-financing-gaps",
      type: "article",
      excerpt: "SME access to finance reflects data, collateral, scale, risk, distribution, affordability, and cash-flow constraints; solutions need verified repayment evidence.",
      author: null,
      body: lexicalParagraph("SME financing gaps arise where banks cannot economically assess risk, secure collateral, reach customers, serve transactions, or price exposure, and where SMEs cannot produce credible records, plans, or repayment capacity. Credit scoring, open banking data, factoring, invoice finance, receivables, guarantees, venture, patient capital, supply-chain finance, leasing, group lending, and partnership routes may help where demand and controls fit. Analysis should test affordability, conduct, inclusion, portfolio quality, and value without assuming latent demand."),
      publishedAt: '2026-01-15',
      isFeatured: false,
      status: 'published',
      tags: [{tag:'SME'},{tag:'Financing'},{tag:'Inclusion'},{tag:'Credit'}],
      relatedServices: [],
      relatedIndustries: [],
      seo: { metaTitle: "SME financing gaps", metaDescription: "SME access to finance reflects data, collateral, scale, risk, distribution, affordability, and cash-flow constraints; solutions need verified repayment evidence.", keywords: "SME, Financing, Inclusion, Credit" },
    },
    {
      title: "Investment readiness",
      slug: "investment-readiness",
      type: "publication",
      excerpt: "Investment readiness combines verified financials, value proposition, due-diligence evidence, governance, conflicts, capital need, and execution discipline.",
      author: null,
      body: lexicalParagraph("Investment readiness is not simply a pitch. Investors need verified historicals, credible forecasts, sensitivities, market evidence, product readiness, contracts, cap table, unit economics, cash runway, risks, governance, compliance, sanctions, data room, disclosure, conflicts, IP, regulatory, technical, commercial, legal, and financial due-diligence evidence. Capital need, use of proceeds, structure, incentives, milestones, reporting, and exit or return paths should be explicit. Readiness diagnostics should identify gaps honestly; no investor interest, valuation, or return is inferred."),
      publishedAt: '2026-01-15',
      isFeatured: false,
      status: 'published',
      tags: [{tag:'Investment readiness'},{tag:'Due diligence'},{tag:'Capital'},{tag:'Governance'}],
      relatedServices: [],
      relatedIndustries: [],
      seo: { metaTitle: "Investment readiness", metaDescription: "Investment readiness combines verified financials, value proposition, due-diligence evidence, governance, conflicts, capital need, and execution discipline.", keywords: "Investment readiness, Due diligence, Capital, Governance" },
    },
    {
      title: "Regional financial integration",
      slug: "regional-financial-integration",
      type: "market-analysis",
      excerpt: "Regional integration can improve payments, capital, liquidity, standards, and market access, but requires verified legal, prudential, and infrastructure alignment.",
      author: null,
      body: lexicalParagraph("Regional financial integration can reduce barriers to payments, trade, investment, liquidity, securities, insurance, and banking access when laws, standards, infrastructure, currency, supervision, and policy incentives align. Relevant dimensions include regional blocs, payment rails, FX, harmonized rules, mutual recognition, capital mobility, cross-border disputes, data, sanctions, correspondent networks, fintech, and institutional capacity. Reforms must address country risk, competitive asymmetries, safeguards, and pace of implementation. Actual progress should be assessed against verified institutional change rather than aspiration."),
      publishedAt: '2026-01-15',
      isFeatured: false,
      status: 'published',
      tags: [{tag:'Regional integration'},{tag:'Payments'},{tag:'Capital markets'},{tag:'Regulation'}],
      relatedServices: [],
      relatedIndustries: [],
      seo: { metaTitle: "Regional financial integration", metaDescription: "Regional integration can improve payments, capital, liquidity, standards, and market access, but requires verified legal, prudential, and infrastructure alignment.", keywords: "Regional integration, Payments, Capital markets, Regulation" },
    },
    {
      title: "Strategic partnerships between banks and fintechs",
      slug: "strategic-partnerships-banks-fintechs",
      type: "white-paper",
      excerpt: "Bank-fintech partnerships need clear value, customer consent, data, security, regulation, conflicts, economics, IP, resilience, and operating responsibilities.",
      author: null,
      body: lexicalParagraph("Strategic partnerships between banks and fintechs can combine balance sheet, trust, compliance, distribution, core banking, customer reach, technology, agility, data, payments, credit, and innovation. Successful structures define product responsibility, customer protection, consent, data use, pricing, shared economics, SLAs, APIs, security, cyber incident response, regulatory responsibility, conflicts, IP, liability, exit, and improvement rights. Banks must assess safety, soundness, conduct, operational resilience, concentration, and reputational risk; fintechs need sustainable unit economics and regulatory fit. No partnership outcome is assumed."),
      publishedAt: '2026-01-15',
      isFeatured: false,
      status: 'published',
      tags: [{tag:'Fintech'},{tag:'Banks'},{tag:'Partnerships'},{tag:'Digital payments'}],
      relatedServices: [],
      relatedIndustries: [],
      seo: { metaTitle: "Strategic partnerships between banks and fintechs", metaDescription: "Bank-fintech partnerships need clear value, customer consent, data, security, regulation, conflicts, economics, IP, resilience, and operating responsibilities.", keywords: "Fintech, Banks, Partnerships, Digital payments" },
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
