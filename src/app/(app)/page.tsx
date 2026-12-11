'use client';

import Image from 'next/image';

import { useState } from 'react';
import { companyProfileUrl } from '@/lib/companyProfileUrl';
import { useAuthGate } from '@/hooks/useAuthGate';
import { useAuthSession } from '@/components/auth/AuthSessionProvider';
import AuthGateModal from '@/components/auth/AuthGateModal';
import BankingAdvisoryBlueprint from '@/components/sections/BankingAdvisoryBlueprint';
import ShowcaseVideo from '@/components/ui/ShowcaseVideo';
import {
  Calendar, ArrowRight, FileText, CheckCircle,
  Award, Lock, ShieldCheck, FileDown, TrendingUp, Handshake,
  Landmark, Cpu, Leaf, Calculator, RefreshCw, Globe
} from 'lucide-react';

export default function HomePage() {
  const [formSubmitted, setFormSubmitted] = useState(false);
  const { status } = useAuthSession();
  // Status-driven gate: authenticated runs the action immediately, anonymous
  // opens the modal, and 'loading' holds the click until the me-check resolves.
  const { gateState, requireAuth, closeGate } = useAuthGate(status);

  const bookConsultation = (e: React.MouseEvent) => {
    // Always preventDefault: authenticated scrolls via the held action,
    // while loading the click waits for the /api/users/me check.
    e.preventDefault();
    requireAuth(() => {
      const form = document.getElementById('consultation-form');
      if (form) {
        form.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.location.href = '/contact';
      }
    }, {
      reason: 'To book a consultation, please sign in or create a free account.',
      returnTo: '/contact',
    });
  };

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormSubmitted(true);
  }

  return (
    <div className="flex flex-col w-full text-on-surface">

      {/* ── SECTION 1: HERO ── */}
      <section className="w-full px-margin-mobile pt-space-lg pb-space-xl flex flex-col gap-space-lg bg-surface">
        <div className="flex flex-col gap-space-sm">
          {/* Badge */}
          <div className="inline-flex items-center gap-space-xs self-start px-space-sm py-1 rounded-full bg-tertiary-fixed/20 text-[#876828]">
            <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse"></span>
            <span className="font-label-sm text-label-sm uppercase tracking-wider font-semibold">
              Independent Banking &amp; Corporate Finance Advisor
            </span>
          </div>

          <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-[#102337] leading-tight font-semibold tracking-tight">
            Strategy. Capital. Growth.
          </h1>

          <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
            Connecting Strategy, Capital and Growth.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-space-xs pt-space-xs">
            <a
              className="flex items-center justify-center gap-space-xs w-full py-space-sm px-space-lg bg-primary-container text-on-primary font-label-lg text-label-lg rounded shadow-md hover:bg-primary transition-all active:scale-[0.99] min-h-[48px]"
              href="/services"
            >
              <Calendar className="w-5 h-5 shrink-0" />
              <span>Explore Capabilities</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </a>
            <a
              className="flex items-center justify-center gap-space-xs w-full py-space-sm px-space-lg bg-primary-container text-on-primary font-label-lg text-label-lg rounded shadow-sm hover:bg-primary transition-all active:scale-[0.99] min-h-[48px]"
              href="#consultation-form"
              onClick={bookConsultation}
            >
              <Calendar className="w-5 h-5 shrink-0" />
              <span>Discuss a Mandate</span>
            </a>
            <a
              className="flex items-center justify-center gap-space-xs w-full py-space-sm px-space-lg bg-surface-container-lowest text-[#102337] font-label-lg text-label-lg rounded shadow-sm hover:bg-surface-container transition-all active:scale-[0.99] min-h-[48px]"
              href="#profile-download"
            >
              <FileText className="w-5 h-5 shrink-0 text-[#C9AD76]" />
              <span>Executive Capability Profile</span>
            </a>
          </div>
        </div>

        {/* Boardroom image */}
        <div className="relative w-full rounded-xl overflow-hidden shadow-xl bg-surface-container-high">
          <div className="h-1 w-full bg-gradient-to-r from-tertiary-fixed-dim via-tertiary to-primary-container"></div>
          <div className="relative w-full aspect-[4/3] bg-surface-container-high">
            <Image
              src="/images/hero-Cross-Border-advisory.svg"
              alt="Senior advisors in a modern boardroom reviewing growth, capital, and regional strategy"
              fill
              priority
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 720px"
              className="object-cover object-center"
            />
            {/* Gradient scrim */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#102337]/90 via-[#102337]/30 to-transparent"></div>

            {/* Cross-Border Mandate pill */}
            <div className="absolute top-space-sm right-space-sm px-space-sm py-1 rounded-full bg-[#102337]/80 backdrop-blur-md text-surface-container-lowest flex items-center gap-1.5 shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-primary-fixed animate-ping"></span>
              <span className="font-label-sm text-label-sm text-tertiary-fixed-dim tracking-wide font-medium">
                Cross-Border Strategic Advisory
              </span>
            </div>

            {/* Bottom metric pill */}
            <div className="absolute bottom-space-sm inset-x-space-sm p-space-sm rounded-lg bg-[#102337]/95 backdrop-blur-lg shadow-lg flex items-center gap-space-sm">
              <div className="w-10 h-10 rounded bg-tertiary/20 flex items-center justify-center shrink-0">
                <Landmark className="w-6 h-6 shrink-0 text-[#C9AD76]" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-headline-sm text-headline-sm text-tertiary-fixed-dim font-bold leading-tight truncate">
                  Independent Banking Advisor
                </span>
                <span className="font-label-sm text-label-sm text-secondary-fixed-dim leading-snug">
                  Banking Strategy · Corporate Finance · Capital Mobilization
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SECTION 3: METRICS RIBBON ── */}
      <section className="w-full bg-[#102337] text-surface-container-lowest px-margin-mobile py-space-xl">
        <div className="flex flex-col gap-space-xs mb-space-md">
          <span className="font-label-sm text-label-sm uppercase tracking-widest text-tertiary-fixed-dim font-semibold">
            Institutional Standing
          </span>
          <h2 className="font-headline-sm text-headline-sm text-surface-container-lowest leading-tight">
            Our Coverage at a Glance
          </h2>
          <p className="font-label-sm text-label-sm text-secondary-fixed-dim/80 leading-relaxed max-w-md mt-1">
            Self-reported coverage reflecting what is listed on this site; figures are not independently verified.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-space-sm">
          {[
            { value: '4', label: 'Advisory Pillars' },
            { value: 'Institutional', label: 'Client Focus' },
            { value: '5', label: 'Sector Specialisms' },
            { value: 'Partner-Led', label: 'Every Engagement' },
          ].map((metric) => (
            <div
              key={metric.label}
              className="p-space-md rounded-lg bg-surface-container-lowest/5 backdrop-blur-sm flex flex-col gap-1 relative overflow-hidden shadow-sm"
            >
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-tertiary-fixed-dim"></div>
              <span className="font-headline-lg-mobile text-headline-lg-mobile text-tertiary-fixed font-bold leading-none">
                {metric.value}
              </span>
              <span className="font-label-sm text-label-sm text-secondary-fixed-dim uppercase tracking-wider mt-1">
                {metric.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* ── SECTION 4: SERVICES ── */}
      <section
        className="w-full px-margin-mobile py-space-2xl bg-surface-container-low flex flex-col gap-space-lg"
        id="services"
      >
        <div className="flex flex-col gap-1">
          <div className="inline-flex items-center gap-1 text-primary">
            <CheckCircle className="w-4 h-4 shrink-0 text-[#087F75]" />
            <span className="font-label-sm text-label-sm uppercase tracking-widest font-bold">
              Specialized Advisory Practices
            </span>
          </div>
          <h2 className="font-headline-lg-mobile text-headline-lg-mobile text-[#102337] font-semibold">
            Advisory Practices
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
            Four integrated practices delivering independent strategy, transaction, and capital
            advisory to banking institutions, corporates, and sovereigns.
          </p>
        </div>

        <div className="flex flex-col gap-space-sm">
          {[
            {
              Icon: TrendingUp,
              num: '01',
              title: 'Strategic Management & Corporate Growth',
              desc: 'Formulating defensible corporate trajectories, market entry blueprints, and board-level strategic oversight tailored for African economic cycles.',
            },
            {
              Icon: Landmark,
              num: '02',
              title: 'Financial Advisory & Capital Raising',
              desc: 'Debt syndication, private equity placement, and institutional balance sheet restructuring to fuel sustainable growth and mitigate FX exposure.',
            },
            {
              Icon: Handshake,
              num: '03',
              title: 'Mergers & Acquisitions (M&A)',
              desc: 'Buy-side and sell-side transaction advisory, discrete target screening, valuation modeling, and comprehensive post-merger integration.',
            },
            {
              Icon: ShieldCheck,
              num: '04',
              title: 'Risk Management & Regulatory Compliance',
              desc: 'Enterprise risk governance, statutory compliance audits, and sovereign regulatory dispute mitigation across central banking jurisdictions.',
            },
            {
              Icon: Cpu,
              num: '05',
              title: 'Digital Transformation & FinTech Advisory',
              desc: 'Modernizing core banking infrastructure, cross-border digital payments architecture, and proprietary tech stack evaluation.',
            },
            {
              Icon: Leaf,
              num: '06',
              title: 'ESG & Sustainable Investment Advisory',
              desc: 'Aligning institutional portfolios with global climate standards, green bonds certification, and sovereign sustainability taxonomies.',
            },
            {
              Icon: Calculator,
              num: '07',
              title: 'Tax Optimization & Cross-Border Structuring',
              desc: 'International treaty utilization, transfer pricing governance, and double-taxation defense across regional trade zones (AfCFTA).',
            },
            {
              Icon: RefreshCw,
              num: '08',
              title: 'Operational Restructuring & Turnaround',
              desc: 'Emergency cash preservation, operational cost rationalization, and creditor standstill agreements for distressed institutional assets.',
            },
            {
              Icon: Globe,
              num: '09',
              title: 'Sovereign & Public-Private Partnerships (PPP)',
              desc: 'Advising ministerial authorities and concessionaires on bankable framework design, risk-sharing matrices, and multi-lateral funding.',
            },
          ].map((service) => (
            <div
              key={service.num}
              className="p-space-md rounded-lg bg-surface-container-lowest shadow-sm flex flex-col gap-space-xs transition-all hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded bg-primary/10 flex items-center justify-center text-primary">
                  <service.Icon className="w-5 h-5 shrink-0" />
                </div>
                <span className="font-label-sm text-label-sm text-tertiary font-bold tracking-wider">
                  PRACTICE {service.num}
                </span>
              </div>
              <h3 className="font-headline-sm text-headline-sm text-[#102337]">{service.title}</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                {service.desc}
              </p>
              <a
                className="inline-flex items-center gap-1 font-label-md text-label-md text-primary font-semibold hover:text-[#102337] pt-space-2xs"
                href="#consultation-form"
              >
                <span>Engage Practice</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* ── SECTION 5: INDUSTRIES STRIP ── */}
      <section className="w-full px-margin-mobile py-space-xl bg-surface flex flex-col gap-space-md">
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-tertiary font-bold">
              Deep Domain Focus
            </span>
            <h2 className="font-headline-lg-mobile text-headline-lg-mobile text-[#102337] font-semibold">
              Sector Focus
            </h2>
          </div>
          <span className="font-label-sm text-label-sm text-secondary px-2.5 py-1 rounded-full bg-surface-container font-medium">
            Pan-Africa
          </span>
        </div>

        <div className="flex gap-space-sm overflow-x-auto pb-space-xs pt-1 -mx-margin-mobile px-margin-mobile">
          {[
            {
              Icon: Landmark,
              title: 'Banking & Financial Services',
              desc: 'Tier-1 balance sheet recapitalization, prudential compliance, and cross-border bank integrations.',
              stat: 'Specialist Focus',
            },
            {
              Icon: Leaf,
              title: 'Energy & Renewables',
              desc: 'Utility-scale solar, hydro IPP financing, and transmission infrastructure concession frameworks.',
              stat: 'Cross-Border Coverage',
            },
            {
              Icon: Globe,
              title: 'Agribusiness Value Chains',
              desc: 'Commercial processing hubs, export logistics syndication, and sustainable crop monetization.',
              stat: 'Value Chain Advisory',
            },
            {
              Icon: ShieldCheck,
              title: 'Healthcare & Life Sciences',
              desc: 'Regional hospital network mergers, pharmaceutical supply chain funding, and cold-storage REITs.',
              stat: 'Pan-Regional',
            },
            {
              Icon: Cpu,
              title: 'Technology & Telecom (TMT)',
              desc: 'Fiber consortium debt restructuring, sovereign spectrum acquisitions, and data center developments.',
              stat: 'Digital Infrastructure',
            },
          ].map((sector) => (
            <div
              key={sector.title}
              className="w-64 shrink-0 p-space-md rounded-lg bg-surface-container-lowest shadow-sm flex flex-col justify-between gap-space-md"
            >
              <div className="flex flex-col gap-space-xs">
                <div className="w-10 h-10 rounded bg-surface-container flex items-center justify-center text-[#102337]">
                  <sector.Icon className="w-5 h-5 shrink-0" />
                </div>
                <h4 className="font-headline-sm text-headline-sm text-[#102337]">{sector.title}</h4>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-normal">
                  {sector.desc}
                </p>
              </div>
              <div className="flex items-center gap-1 text-primary font-label-sm text-label-sm font-semibold">
                <span>{sector.stat}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── SECTION 6: CASE STUDIES ── */}
      <section className="w-full px-margin-mobile py-space-2xl bg-surface-container flex flex-col gap-space-lg">
        <div className="flex flex-col gap-1">
          <div className="inline-flex items-center gap-1 text-tertiary">
            <Award className="w-4 h-4 shrink-0 text-[#C9AD76]" />
            <span className="font-label-sm text-label-sm uppercase tracking-widest font-bold">
              Proven Track Record
            </span>
          </div>
          <h2 className="font-headline-lg-mobile text-headline-lg-mobile text-[#102337] font-semibold">
            Transaction Track Record
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
            Selected mandates demonstrating our advisory capabilities across banking strategy,
            corporate finance transactions, and capital mobilization engagements.
          </p>
        </div>

        <div className="flex flex-col gap-space-md">
          {/* Case Study 1 */}
          <div className="rounded-xl bg-surface-container-lowest shadow-md overflow-hidden flex flex-col">
            <div className="relative h-44 w-full flex-shrink-0">
                <Image
                  src="/images/case-study.svg"
                  alt=""
                  fill
                  sizes="(max-width: 768px) 100vw, 400px"
                  className="object-cover object-center"
                />
              <div className="absolute inset-0 bg-gradient-to-t from-[#102337] via-[#102337]/40 to-transparent"></div>
              <div className="absolute top-space-sm left-space-sm px-2.5 py-1 rounded bg-[#102337]/90 backdrop-blur-md text-secondary-fixed font-label-sm text-label-sm">
                Telecommunications • East Africa
              </div>
              <div className="absolute bottom-space-sm right-space-sm px-2.5 py-1 rounded-full bg-tertiary-fixed text-[#5c4202] font-label-sm text-label-sm font-bold shadow-sm">
                Engagement Delivered
              </div>
            </div>
            <div className="p-space-md flex flex-col gap-space-xs">
              <h3 className="font-headline-sm text-headline-sm text-[#102337]">
                Cross-Border Telecommunications Debt Restructuring
              </h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                Consortium advisory for syndicated multilateral credit facilities covering
                operational national subsidiaries facing acute foreign currency shortages.
              </p>
              <div className="p-space-sm rounded-lg bg-surface-container-low flex flex-col gap-0.5 mt-space-2xs">
                <span className="font-label-sm text-label-sm text-secondary uppercase font-semibold">
                  Illustrative Advisory Outcome
                </span>
                <span className="font-headline-sm text-headline-sm text-primary font-bold">
                  Debt Restructuring — Significant Cost Reduction Achieved
                </span>
              </div>
            </div>
          </div>

          {/* Case Study 2 */}
          <div className="rounded-xl bg-surface-container-lowest shadow-md overflow-hidden flex flex-col">
            <div className="relative h-44 w-full flex-shrink-0">
                <Image
                  src="/images/case-study.svg"
                  alt=""
                  fill
                  sizes="(max-width: 768px) 100vw, 400px"
                  className="object-cover object-center"
                />
              <div className="absolute inset-0 bg-gradient-to-t from-[#102337] via-[#102337]/40 to-transparent"></div>
              <div className="absolute top-space-sm left-space-sm px-2.5 py-1 rounded bg-[#102337]/90 backdrop-blur-md text-secondary-fixed font-label-sm text-label-sm">
                Banking M&A • West & Central Africa
              </div>
              <div className="absolute bottom-space-sm right-space-sm px-2.5 py-1 rounded-full bg-tertiary-fixed text-[#5c4202] font-label-sm text-label-sm font-bold shadow-sm">
                Market Share Expansion
              </div>
            </div>
            <div className="p-space-md flex flex-col gap-space-xs">
              <h3 className="font-headline-sm text-headline-sm text-[#102337]">
                Commercial Bank Cross-Border Acquisition
              </h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                Lead transactional advisory for Tier-1 regional lender acquisition, prudential
                central bank clearances, and syndicated equity placement.
              </p>
              <div className="p-space-sm rounded-lg bg-surface-container-low flex flex-col gap-0.5 mt-space-2xs">
                <span className="font-label-sm text-label-sm text-secondary uppercase font-semibold">
                  Illustrative Advisory Outcome
                </span>
                <span className="font-headline-sm text-headline-sm text-primary font-bold">
                  Cross-Border M&A — Regulatory Clearance &amp; Capital Secured
                </span>
              </div>
            </div>
          </div>

          {/* Case Study 3 */}
          <div className="rounded-xl bg-surface-container-lowest shadow-md overflow-hidden flex flex-col">
            <div className="relative h-44 w-full flex-shrink-0">
                <Image
                  src="/images/case-study.svg"
                  alt=""
                  fill
                  sizes="(max-width: 768px) 100vw, 400px"
                  className="object-cover object-center"
                />
              <div className="absolute inset-0 bg-gradient-to-t from-[#102337] via-[#102337]/40 to-transparent"></div>
              <div className="absolute top-space-sm left-space-sm px-2.5 py-1 rounded bg-[#102337]/90 backdrop-blur-md text-secondary-fixed font-label-sm text-label-sm">
                Renewable Energy PPP • Southern Africa
              </div>
              <div className="absolute bottom-space-sm right-space-sm px-2.5 py-1 rounded-full bg-tertiary-fixed text-[#5c4202] font-label-sm text-label-sm font-bold shadow-sm">
                Zero Carbon Milestone
              </div>
            </div>
            <div className="p-space-md flex flex-col gap-space-xs">
              <h3 className="font-headline-sm text-headline-sm text-[#102337]">
                Renewable Energy Grid PPP Financial Close
              </h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                Structuring a long-term Power Purchase Agreement (PPA), government sovereign
                guarantee, and non-recourse senior debt package.
              </p>
              <div className="p-space-sm rounded-lg bg-surface-container-low flex flex-col gap-0.5 mt-space-2xs">
                <span className="font-label-sm text-label-sm text-secondary uppercase font-semibold">
                  Illustrative Advisory Outcome
                </span>
                <span className="font-headline-sm text-headline-sm text-primary font-bold">
                  Renewable Energy PPP — Financial Close &amp; PPA Structured
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SECTION 7: TRUST / TESTIMONIALS ── */}
      <section className="w-full px-margin-mobile py-space-xl bg-surface flex flex-col gap-space-xl">
        {/* Institutional Badges */}
        <div className="flex flex-col gap-space-xs">
          <span className="font-label-sm text-label-sm text-secondary uppercase tracking-widest font-semibold text-center">
            Institutional Endorsements & Regulatory Alignment
          </span>
          <div className="grid grid-cols-2 gap-space-xs pt-1">
            {[
              'Authorized Regulatory Advisors',
              'Global PE Partner Network',
              'Chambers Global Ranked',
              'AfDB Governance Aligned',
            ].map((badge) => (
              <div
                key={badge}
                className="p-space-sm rounded bg-surface-container flex items-center justify-center text-center"
              >
                <span className="font-label-md text-label-md font-semibold text-[#102337]">
                  {badge}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Executive Testimonials */}
        <div className="flex flex-col gap-space-md">
          <div className="flex flex-col">
            <span className="font-label-sm text-label-sm text-tertiary uppercase tracking-widest font-bold">
              Client Confidence
            </span>
            <h2 className="font-headline-lg-mobile text-headline-lg-mobile text-[#102337] font-semibold">
              Executive Perspectives
            </h2>
          </div>

          {/* Testimonial 1 */}
          <div className="p-space-md rounded-xl bg-surface-container-lowest shadow-md flex flex-col gap-space-sm relative">
            <div className="flex items-center gap-0.5 text-[#C9AD76]">
              {[1, 2, 3, 4, 5].map((i) => (
                <svg key={i} className="w-4 h-4 fill-current shrink-0" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            <p className="font-body-md text-body-md text-[#102337] italic leading-relaxed">
              &ldquo;Pulse Consultant demonstrated peerless financial acumen and deep local
              regulatory navigation during our cross-border syndicated financing across West Africa.
              They are indispensable counselors.&rdquo;
            </p>
            <div className="flex items-center gap-space-xs pt-space-xs">
              <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                LC
              </div>
              <div className="flex flex-col">
                <span className="font-label-md text-label-md font-bold text-[#102337]">
                  Group Chief Executive Officer
                </span>
                <span className="font-label-sm text-label-sm text-secondary">
                  Cross-Border Logistics Holding Corp
                </span>
              </div>
            </div>
          </div>

          {/* Testimonial 2 */}
          <div className="p-space-md rounded-xl bg-surface-container-lowest shadow-md flex flex-col gap-space-sm relative">
            <div className="flex items-center gap-0.5 text-[#C9AD76]">
              {[1, 2, 3, 4, 5].map((i) => (
                <svg key={i} className="w-4 h-4 fill-current shrink-0" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            <p className="font-body-md text-body-md text-[#102337] italic leading-relaxed">
              &ldquo;Their strategic clarity turned an intricate multi-stakeholder turnaround into
              our fund&rsquo;s most resilient asset. Their partner-led model provides unwavering
              discretionary confidence.&rdquo;
            </p>
            <div className="flex items-center gap-space-xs pt-space-xs">
              <div className="w-9 h-9 rounded-full bg-tertiary/20 flex items-center justify-center text-tertiary font-bold">
                MD
              </div>
              <div className="flex flex-col">
                <span className="font-label-md text-label-md font-bold text-[#102337]">
                  Managing Director
                </span>
                <span className="font-label-sm text-label-sm text-secondary">
                  Sovereign Wealth & Infrastructure Fund
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <BankingAdvisoryBlueprint />

      <section className="w-full px-margin-mobile py-space-xl bg-surface-container-lowest"><ShowcaseVideo /></section>

      {/* ── SECTION 8: CONSULTATION FORM ── */}
      <section
        className="w-full px-margin-mobile py-space-2xl bg-[#102337] text-surface-container-lowest flex flex-col gap-space-xl relative overflow-hidden"
        id="consultation-form"
      >
        {/* Gold accent bar */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-tertiary-fixed-dim via-tertiary to-primary-fixed"></div>

        <div className="flex flex-col gap-space-xs">
          <div className="inline-flex items-center gap-1 text-tertiary-fixed">
            <Lock className="w-4 h-4 shrink-0 text-[#C9AD76]" />
            <span className="font-label-sm text-label-sm uppercase tracking-widest font-semibold">
              Strict Discretion Guaranteed
            </span>
          </div>
          <h2 className="font-headline-lg-mobile text-headline-lg-mobile text-surface-container-lowest font-semibold">
            Engage Our Advisory Team
          </h2>
          <p className="font-body-md text-body-md text-secondary-fixed-dim leading-relaxed">
            Our partners bring institutional-grade expertise to banking strategy, corporate finance
            mandates, and capital mobilization assignments. All engagements are confidential.
          </p>
        </div>

        {/* Form */}
        {!formSubmitted ? (
          <form
            className="flex flex-col gap-space-sm bg-surface-container-lowest/5 p-space-md rounded-xl backdrop-blur-md shadow-xl"
            onSubmit={handleSubmit}
          >
            <div className="flex flex-col gap-1">
              <label
                className="font-label-md text-label-md text-secondary-fixed-dim uppercase tracking-wider"
                htmlFor="lead-name"
              >
                Executive Name & Title
              </label>
              <input
                className="w-full h-12 px-space-md rounded bg-surface-container-lowest text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary"
                id="lead-name"
                placeholder="e.g. Dr. Kwame Mensah, Chief Executive"
                required
                type="text"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label
                className="font-label-md text-label-md text-secondary-fixed-dim uppercase tracking-wider"
                htmlFor="lead-email"
              >
                Corporate Email Address
              </label>
              <input
                className="w-full h-12 px-space-md rounded bg-surface-container-lowest text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary"
                id="lead-email"
                placeholder="k.mensah@institution.com"
                required
                type="email"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label
                className="font-label-md text-label-md text-secondary-fixed-dim uppercase tracking-wider"
                htmlFor="advisory-focus"
              >
                Advisory Practice Focus
              </label>
              <select
                className="w-full h-12 px-space-md rounded bg-surface-container-lowest text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary"
                id="advisory-focus"
              >
                <option value="growth">Strategic Management & Corporate Growth</option>
                <option value="capital">Financial Advisory & Capital Raising</option>
                <option value="mna">Mergers & Acquisitions (M&A)</option>
                <option value="risk">Risk Management & Regulatory Compliance</option>
                <option value="digital">Digital Transformation & FinTech Advisory</option>
                <option value="esg">ESG & Sustainable Investment Advisory</option>
                <option value="tax">Tax Optimization & Cross-Border Structuring</option>
                <option value="turnaround">Operational Restructuring & Turnaround</option>
                <option value="ppp">Sovereign & Public-Private Partnerships (PPP)</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label
                className="font-label-md text-label-md text-secondary-fixed-dim uppercase tracking-wider"
                htmlFor="jurisdiction"
              >
                Primary Mandate Scope
              </label>
              <select
                className="w-full h-12 px-space-md rounded bg-surface-container-lowest text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary"
                id="jurisdiction"
              >
                <option value="banking">Banking & Financial Institutions</option>
                <option value="corporates">Corporates & Large Enterprises</option>
                <option value="pe">PE & Investment Funds</option>
                <option value="infrastructure">Infrastructure & Projects</option>
                <option value="multi">Multi-Jurisdiction / Confidential</option>
              </select>
            </div>
            <div className="pt-space-xs flex flex-col gap-space-xs">
              <button
                className="flex items-center justify-center gap-space-xs w-full py-space-sm px-space-lg bg-primary-container text-on-primary font-label-lg text-label-lg rounded shadow-lg hover:bg-primary transition-all active:scale-[0.99] min-h-[48px]"
                type="submit"
              >
                <ShieldCheck className="w-5 h-5 shrink-0" />
                <span>Schedule Confidential Advisory Session</span>
              </button>
              <span className="font-label-sm text-label-sm text-center text-secondary-fixed-dim/70">
                Protected by non-disclosure protocol.
              </span>
            </div>
          </form>
        ) : (
          <div className="p-space-lg rounded-xl bg-surface-container-lowest text-on-surface flex flex-col items-center text-center gap-space-sm">
            <div className="w-12 h-12 rounded-full bg-primary/20 text-primary flex items-center justify-center">
              <CheckCircle className="w-7 h-7 shrink-0 text-[#087F75]" />
            </div>
            <h3 className="font-headline-sm text-headline-sm text-[#102337]">
              Confidential Dossier Received
            </h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
              Thank you. A Senior Managing Partner from Pulse Consultant has been designated to
              review your institutional mandate. Our executive office will be in touch.
            </p>
            <button
              className="mt-2 text-primary font-label-md text-label-md font-semibold underline"
              onClick={() => setFormSubmitted(false)}
            >
              Submit Another Brief
            </button>
          </div>
        )}
      </section>

      {/* ── SECTION 9: FIRM PROFILE DOWNLOAD ── */}
      <section
        className="w-full px-margin-mobile py-space-xl bg-surface-container-lowest flex flex-col gap-space-md"
        id="profile-download"
      >
        <div className="p-space-md rounded-xl bg-surface-container-low flex flex-col sm:flex-row items-center justify-between gap-space-md">
          <div className="flex items-center gap-space-sm">
            <div className="w-12 h-12 rounded bg-tertiary/10 text-tertiary flex items-center justify-center shrink-0">
              <FileDown className="w-7 h-7 shrink-0 text-[#C9AD76]" />
            </div>
            <div className="flex flex-col">
              <h4 className="font-headline-sm text-headline-sm text-[#102337]">
                Executive Capability Profile
              </h4>
              <span className="font-label-sm text-label-sm text-secondary">
                PDF overview of capabilities; full document coming soon
              </span>
            </div>
          </div>
          <a
            className="w-full sm:w-auto px-space-md py-2.5 rounded bg-primary-container text-on-primary font-label-md text-label-md font-semibold text-center hover:bg-primary transition-all"
            href={companyProfileUrl()}
          >
            Download PDF
          </a>
        </div>
        </section>

      <AuthGateModal
        open={gateState.open}
        onClose={closeGate}
        reason={gateState.options.reason}
        returnTo={gateState.options.returnTo}
      />
    </div>
  );
}