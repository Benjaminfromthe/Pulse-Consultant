'use client';

import { ArrowRight, BadgeCheck, Building2, Calendar, Download, Landmark, Lock, ShieldCheck, TrendingUp, Handshake, DollarSign, Workflow } from 'lucide-react';
import AuthGateModal from '@/components/auth/AuthGateModal';
import { useAuthGate } from '@/hooks/useAuthGate';
import { useAuthSession } from '@/components/auth/AuthSessionProvider';
import ProfileGateLink from '@/components/auth/ProfileGateLink';

const pillars = [
  { num:'01', title:'Banking Strategy & Transformation', desc:'Bank strategy, operating model transformation, digital banking, regulatory positioning, and performance.', slug:'banking-strategy', Icon:Landmark, tags:['Strategy','Transformation'] },
  { num:'02', title:'Corporate Finance & Transaction Advisory', desc:'M&A, valuation, structured finance, due diligence, project finance, and transactions.', slug:'corporate-finance', Icon:TrendingUp, tags:['Transactions','Valuation'] },
  { num:'03', title:'Capital Mobilization & Investment Advisory', desc:'Debt, equity, DFI, multilateral, blended finance, investor materials, and capital raises.', slug:'capital-mobilization', Icon:DollarSign, tags:['Capital','Investor materials'] },
  { num:'04', title:'Business Development & Strategic Partnerships', desc:'Market entry, partnerships, commercial due diligence, and institutional engagement.', slug:'business-development', Icon:Handshake, tags:['Market entry','Partnerships'] },
];

const credibility = [
  { Icon: Landmark, label: 'Four core advisory pillars' },
  { Icon: Building2, label: 'Nine institutional client segments' },
  { Icon: Workflow, label: 'Six-step advisory methodology' },
  { Icon: BadgeCheck, label: 'Senior-level independent practice' },
  { Icon: ShieldCheck, label: 'Confidentiality & conflicts discipline' },
  { Icon: Lock, label: 'Verified claims and disciplined evidence standards' },
];

export default function HomePage() {
  const { status } = useAuthSession();
  const { gateState, requireAuth, closeGate } = useAuthGate(status);

  const discussMandate = (e: React.MouseEvent) => {
    e.preventDefault();
    requireAuth(() => { window.location.href = '/contact#inquiry-form'; }, {
      reason: 'To discuss a mandate, please sign in or create a free account.',
      returnTo: '/contact#inquiry-form',
    });
  };

  return (
    <div className="flex flex-col w-full text-[#59636E] bg-[#F5F3EE]">
      {/* 1. Above-the-fold hero + continuous showcase */}
      <section className="pc-hero-architecture relative w-full overflow-hidden px-margin-mobile pt-4 pb-8 md:px-margin-desktop md:pt-5 md:pb-10 bg-surface">
        <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-start gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div className="flex flex-col gap-5">
            <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full border border-[#C9AD76]/30 bg-[#C9AD76]/12 text-[#102337]"><span className="w-2 h-2 rounded-full bg-[#C9AD76]" /><span className="text-xs font-semibold uppercase tracking-wider">Independent Banking & Corporate Finance Strategy Advisor</span></div>
            <div>
              <h1 className="font-editorial text-4xl md:text-5xl xl:text-6xl tracking-[-0.03em] text-[#102337] leading-[1.05]">Institutional decisions, advanced with <span className="text-[#7A5C22] dark:text-[#C8A25E]">clarity.</span></h1>
              <p className="mt-4 max-w-xl text-xs md:text-sm font-semibold uppercase tracking-[0.12em] text-[#59636E]">Confidential by default <span className="mx-1 text-[#7A5C22] dark:text-[#C8A25E]">|</span> Conflicts-checked <span className="mx-1 text-[#7A5C22] dark:text-[#C8A25E]">|</span> Senior-led, independent.</p>
            </div>
            <div className="flex flex-col items-start gap-3 pt-1">
              <a href="#mandate" onClick={discussMandate} className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#C9AD76] text-[#102337] text-base font-bold rounded-lg shadow-md hover:bg-[#C9AD76]/85 transition-colors min-h-[52px]"><Calendar className="w-5 h-5 shrink-0" aria-hidden="true" /><span>Discuss a Mandate</span><ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" /></a>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <ProfileGateLink className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#102337] hover:underline"><Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />Executive Capability Profile</ProfileGateLink>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#D9D7D0] pt-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#59636E]">
                <span>Independent Counsel</span>
                <span aria-hidden="true" className="text-[#C9AD76]">·</span>
                <span>Zero Distribution Conflicts</span>
                <span aria-hidden="true" className="text-[#C9AD76]">·</span>
                <span>Partner-Led Execution</span>
              </div>
            </div>
          </div>

          {/* Desktop-only editorial anchor: authority without video or extra CTAs. */}
          <aside className="pc-mandate-card hidden lg:block rounded-2xl border border-[#C9AD76]/50 bg-[#102337] px-7 pb-7 pt-6 text-white shadow-[0_30px_70px_-40px_rgba(16,36,61,0.75)]" aria-label="Advisory mandate summary">
            <div className="flex items-center gap-2 text-[#C9AD76]">
              <ShieldCheck className="pc-mandate-icon h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.22em]">Institutional mandate summary</span>
            </div>
            <h2 className="font-editorial mt-4 text-xl leading-snug">Scoped advice for decisions that cannot be improvised.</h2>
            <dl className="mt-6 divide-y divide-[#C9AD76]/30 border-t border-[#C9AD76]/30">
              <div className="flex gap-3 py-4">
                <span className="font-editorial mt-0.5 text-sm leading-none text-[#C9AD76]/80">01</span>
                <Landmark className="pc-mandate-icon mt-0.5 h-4 w-4 shrink-0 text-[#C9AD76]" aria-hidden="true" />
                <div><dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/50">Coverage</dt><dd className="mt-1 text-sm leading-relaxed text-white/80">Banking strategy, transactions, capital mobilization, and partnerships.</dd></div>
              </div>
              <div className="flex gap-3 py-4">
                <span className="font-editorial mt-0.5 text-sm leading-none text-[#C9AD76]/80">02</span>
                <ShieldCheck className="pc-mandate-icon mt-0.5 h-4 w-4 shrink-0 text-[#C9AD76]" aria-hidden="true" />
                <div><dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/50">Governance</dt><dd className="mt-1 text-sm leading-relaxed text-white/80">Conflicts discipline, evidence standards, and confidentiality by default.</dd></div>
              </div>
              <div className="flex gap-3 py-4">
                <span className="font-editorial mt-0.5 text-sm leading-none text-[#C9AD76]/80">03</span>
                <Workflow className="pc-mandate-icon mt-0.5 h-4 w-4 shrink-0 text-[#C9AD76]" aria-hidden="true" />
                <div><dt className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/50">Formats</dt><dd className="mt-1 text-sm leading-relaxed text-white/80">Board counsel, focused mandate teams, diligence, and investor materials.</dd></div>
              </div>
            </dl>
          </aside>
        </div>
      </section>

      {/* 2. Four core advisory pillars */}
      <section className="scroll-mt-24 w-full px-margin-mobile py-8 md:px-margin-desktop md:py-10 lg:pb-16 bg-surface-container-low" id="services"><div className="max-w-7xl mx-auto"><div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-5"><div><span className="text-xs font-semibold uppercase tracking-widest text-[#102337]">Four Core Advisory Pillars</span><h2 className="mt-2 text-2xl md:text-3xl font-bold tracking-tight text-[#102337]">End-to-End Institutional Execution.</h2></div><a href="/services" className="inline-flex items-center gap-1 pr-14 text-sm font-semibold text-[#102337] hover:underline lg:pr-16">All advisory services <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" /></a></div><div className="grid grid-cols-1 md:grid-cols-2 gap-4">{pillars.map(({num,title,desc,slug,Icon,tags})=><a key={slug} href={`/services/${slug}`} className="card-hover group rounded-2xl border-2 border-[#D9D7D0] bg-white p-5 shadow-md transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-[3px] hover:border-[#C9AD76] hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-[#C9AD76]/50"><div className="flex items-center justify-between"><span className="font-editorial text-2xl leading-none text-[#7A5C22] dark:text-[#C9AD76]">{num}</span><Icon className="w-5 h-5 shrink-0 text-[#102337] transition-transform duration-300 group-hover:scale-110 group-focus-visible:scale-110" aria-hidden="true" /></div><h3 className="mt-3 text-balance text-lg font-bold leading-snug text-[#102337]">{title}</h3><p className="mt-2 text-sm text-[#59636E] leading-relaxed">{desc}</p><div className="mt-3 flex flex-wrap gap-1.5">{tags.map(tag=><span key={tag} className="rounded-full border border-[#E1DACB] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#7A5C22] dark:border-white/15 dark:text-[#C9AD76]">{tag}</span>)}</div><span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#102337]">Explore <ArrowRight className="w-4 h-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1 group-focus-visible:translate-x-1" aria-hidden="true" /></span></a>)}</div></div></section>

      {/* 3. Verified track record & institutional credibility */}
      <section className="w-full px-margin-mobile py-8 md:px-margin-desktop md:py-10 bg-[#102337] text-white"><div className="max-w-7xl mx-auto grid lg:grid-cols-[0.9fr_1.1fr] gap-6 items-center"><div><span className="text-xs font-semibold uppercase tracking-widest text-[#C9AD76]">Verified Track Record & Institutional Credibility</span><h2 className="mt-3 text-2xl md:text-3xl font-bold tracking-tight">Serious advisory. Disciplined delivery.</h2><p className="mt-3 text-sm text-white/75 leading-relaxed max-w-xl">Every published claim is evidence-led and confidentiality-safe: verified mandates, disciplined governance, and measurable outcomes—presented with the rigour institutional decision-makers expect.</p><a href="/projects" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#C9AD76] hover:text-white"><span>Selected Experience</span><ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" /></a></div><ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">{credibility.map(({ Icon, label })=><li key={label} className="card-hover flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-white/82"><Icon className="mt-0.5 w-4 h-4 shrink-0 text-[#C9AD76]" aria-hidden="true" /><span>{label}</span></li>)}</ul></div></section>

      {/* 4. Confidential mandate + capability profile */}
      <section id="mandate" className="scroll-mt-24 w-full px-margin-mobile py-10 md:px-margin-desktop md:py-14 bg-surface"><div className="card-hover max-w-5xl mx-auto rounded-2xl border border-[#D9D7D0] bg-white p-7 md:p-10 shadow-md"><div className="grid md:grid-cols-[1fr_auto] gap-6 lg:gap-10 items-center"><div><div className="flex items-center gap-2 text-[#C9AD76]"><Lock className="w-4 h-4 shrink-0" aria-hidden="true" /><ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" /><span className="text-xs font-semibold uppercase tracking-widest">Confidential executive inquiry</span></div><h2 className="mt-3 text-2xl md:text-3xl font-bold text-[#102337]">Confidential Mandate & Capability Profile</h2><p className="mt-3 text-sm text-[#59636E] leading-relaxed max-w-xl">Bring us a live mandate or a capability question. Every conversation is scoped, confidential, and anchored in evidence before any advice is given.</p></div><div className="flex flex-col gap-4 md:min-w-[220px]"><a href="/contact#inquiry-form" className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#102337] px-6 py-4 text-base font-bold text-white shadow-md hover:bg-[#1B3659] min-h-[52px]"><span>Contact</span><ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" /></a><ProfileGateLink className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-[#102337] hover:underline"><Download className="w-4 h-4 shrink-0" aria-hidden="true" /><span>Capability Profile PDF</span></ProfileGateLink></div></div></div></section>

      <AuthGateModal open={gateState.open} onClose={closeGate} reason={gateState.options.reason} returnTo={gateState.options.returnTo} />
    </div>
  );
}
