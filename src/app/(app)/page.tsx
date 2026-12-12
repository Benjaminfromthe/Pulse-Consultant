'use client';

import { ArrowRight, Calendar, CheckCircle, Download, FileText, Landmark, TrendingUp, Handshake, DollarSign, Lock, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import AuthGateModal from '@/components/auth/AuthGateModal';
import { useAuthGate } from '@/hooks/useAuthGate';
import { useAuthSession } from '@/components/auth/AuthSessionProvider';
import ShowcaseVideo from '@/components/ui/ShowcaseVideo';
import ProfileGateLink from '@/components/auth/ProfileGateLink';

const pillars = [
  { num:'01', title:'Banking Strategy & Transformation', desc:'Bank strategy, operating model transformation, digital banking, regulatory positioning, and performance.', slug:'banking-strategy', Icon:Landmark },
  { num:'02', title:'Corporate Finance & Transaction Advisory', desc:'M&A, valuation, structured finance, due diligence, project finance, and transactions.', slug:'corporate-finance', Icon:TrendingUp },
  { num:'03', title:'Capital Mobilization & Investment Advisory', desc:'Debt, equity, DFI, multilateral, blended finance, investor materials, and capital raises.', slug:'capital-mobilization', Icon:DollarSign },
  { num:'04', title:'Business Development & Strategic Partnerships', desc:'Market entry, partnerships, commercial due diligence, and institutional engagement.', slug:'business-development', Icon:Handshake },
];

const credibility = [
  'Four core advisory pillars',
  'Nine institutional client segments',
  'Six-step advisory methodology',
  'Senior-level independent practice',
  'Confidentiality & conflicts discipline',
  'Verified claims only; no exaggerated results',
];

export default function HomePage() {
  const [formSubmitted] = useState(false);
  void formSubmitted;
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
      <section className="w-full px-margin-mobile pt-4 pb-8 md:px-margin-desktop md:pt-5 md:pb-10 bg-surface">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[0.78fr_1.22fr] gap-5 lg:gap-7 items-center">
          <div className="flex flex-col gap-4">
            <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full border border-[#C9AD76]/30 bg-[#C9AD76]/12 text-[#102337]"><span className="w-2 h-2 rounded-full bg-[#C9AD76]" /><span className="text-xs font-semibold uppercase tracking-wider">Independent Banking & Corporate Finance Strategy Advisor</span></div>
            <div><h1 className="text-4xl md:text-5xl font-bold tracking-tight text-[#102337] leading-[1.08]">Strategy. Capital. Growth.</h1><p className="mt-3 text-base md:text-lg font-semibold text-[#102337]">Connecting Strategy, Capital and Growth.</p><p className="mt-3 text-sm md:text-base leading-relaxed text-[#59636E] max-w-xl">Independent advisory for boards, banks, corporates, investors, infrastructure, and institutions.</p></div>
            <div className="flex flex-col sm:flex-row gap-3 pt-1"><a href="/services" className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#102337] text-white text-sm font-semibold rounded-lg shadow-md hover:bg-[#1B3659] transition-colors min-h-[48px]"><span>Explore Capabilities</span><ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" /></a><a href="#mandate" onClick={discussMandate} className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#C9AD76] text-[#102337] text-sm font-semibold rounded-lg shadow-sm hover:bg-[#C9AD76]/85 transition-colors min-h-[48px]"><Calendar className="w-4 h-4 shrink-0" aria-hidden="true" /><span>Discuss a Mandate</span></a><ProfileGateLink className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-white border border-[#D9D7D0] text-[#102337] text-sm font-semibold rounded-lg hover:border-[#102337]/35 transition-colors min-h-[48px]"><FileText className="w-4 h-4 shrink-0" aria-hidden="true" /><span>Executive Capability Profile</span><Download className="w-4 h-4 shrink-0" aria-hidden="true" /></ProfileGateLink></div>
          </div>
          <ShowcaseVideo poster="/images/hero-pan-african-advisory.svg" />
        </div>
      </section>

      {/* 2. Four core advisory pillars */}
      <section className="w-full px-margin-mobile py-8 md:px-margin-desktop md:py-10 bg-surface-container-low" id="services"><div className="max-w-7xl mx-auto"><div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-5"><div><span className="text-xs font-semibold uppercase tracking-widest text-[#102337]">Four Core Advisory Pillars</span><h2 className="mt-2 text-2xl md:text-3xl font-bold tracking-tight text-[#102337]">Integrated capabilities.</h2></div><a href="/services" className="inline-flex items-center gap-1 text-sm font-semibold text-[#102337] hover:underline">All advisory services <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" /></a></div><div className="grid grid-cols-1 md:grid-cols-2 gap-4">{pillars.map(({num,title,desc,slug,Icon})=><a key={slug} href={`/services/${slug}`} className="card-hover group rounded-2xl border border-[#D9D7D0] bg-white p-5 shadow-sm hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-[#102337]/20"><div className="flex items-center justify-between"><span className="text-xs font-bold text-[#C9AD76]">PRACTICE {num}</span><Icon className="w-5 h-5 shrink-0 text-[#102337] transition-transform duration-300 group-hover:scale-110 group-focus-visible:scale-110" aria-hidden="true" /></div><h3 className="mt-3 text-lg font-bold text-[#102337]">{title}</h3><p className="mt-2 text-sm text-[#59636E] leading-relaxed">{desc}</p><span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#102337]">Explore <ArrowRight className="w-4 h-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1 group-focus-visible:translate-x-1" aria-hidden="true" /></span></a>)}</div></div></section>

      {/* 3. Verified track record & institutional credibility */}
      <section className="w-full px-margin-mobile py-8 md:px-margin-desktop md:py-10 bg-[#102337] text-white"><div className="max-w-7xl mx-auto grid lg:grid-cols-[0.9fr_1.1fr] gap-6 items-center"><div><span className="text-xs font-semibold uppercase tracking-widest text-[#C9AD76]">Verified Track Record & Institutional Credibility</span><h2 className="mt-3 text-2xl md:text-3xl font-bold tracking-tight">Serious advisory. Disciplined delivery.</h2><p className="mt-3 text-sm text-white/68 leading-relaxed max-w-xl">Senior independent advisory; verified metrics are published only where supported. No invented returns, guaranteed closings, unverified client names, or exaggerated outcomes.</p><a href="/projects" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#C9AD76] hover:text-white"><span>Selected Experience</span><ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" /></a></div><ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">{credibility.map(item=><li key={item} className="card-hover rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-white/82"><CheckCircle className="w-4 h-4 shrink-0 text-[#C9AD76] mb-2" aria-hidden="true" />{item}</li>)}</ul></div></section>

      {/* 4. Confidential mandate + capability profile */}
      <section id="mandate" className="scroll-mt-24 w-full px-margin-mobile py-8 md:px-margin-desktop md:py-10 bg-surface"><div className="card-hover max-w-5xl mx-auto rounded-2xl border border-[#D9D7D0] bg-white p-5 md:p-7 shadow-sm"><div className="grid md:grid-cols-[1fr_auto] gap-5 items-center"><div><div className="flex items-center gap-2 text-[#C9AD76]"><Lock className="w-4 h-4 shrink-0" aria-hidden="true" /><ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" /><span className="text-xs font-semibold uppercase tracking-widest">Confidential executive inquiry</span></div><h2 className="mt-3 text-2xl font-bold text-[#102337]">Confidential Mandate & Capability Profile</h2><p className="mt-2 text-sm text-[#59636E] leading-relaxed">Discuss a banking, corporate finance, capital, or partnership mandate—or download the executive capability profile.</p></div><div className="flex flex-col sm:flex-row md:flex-col gap-3"><a href="/contact#inquiry-form" className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#102337] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1B3659] min-h-[48px]"><span>Contact</span><ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" /></a><ProfileGateLink className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#D9D7D0] px-5 py-3 text-sm font-semibold text-[#102337] hover:bg-[#F5F3EE] min-h-[48px]"><Download className="w-4 h-4 shrink-0" aria-hidden="true" /><span>Capability Profile PDF</span></ProfileGateLink></div></div></div></section>

      <AuthGateModal open={gateState.open} onClose={closeGate} reason={gateState.options.reason} returnTo={gateState.options.returnTo} />
    </div>
  );
}
