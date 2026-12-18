import Link from 'next/link';
import { ArrowRight, Calendar, Download, ShieldCheck } from 'lucide-react';
import ProfileGateLink from '@/components/auth/ProfileGateLink';

const navLinks = [
  { label: 'About the Advisor', href: '/about' },
  { label: 'Advisory Services', href: '/services' },
  { label: 'Clients & Sectors', href: '/industries' },
  { label: 'Selected Experience', href: '/projects' },
  { label: 'Advisory Approach', href: '/advisory-approach' },
  { label: 'Insights & Perspectives', href: '/insights' },
  { label: 'Professional Credentials', href: '/credentials' },
  { label: 'Contact', href: '/contact' },
  { label: 'Legal & Disclosures', href: '/legal' },
];

const pillars = ['Banking Strategy & Transformation','Corporate Finance & Transaction Advisory','Capital Mobilization & Investment Advisory','Business Development & Strategic Partnerships'];

export default function Footer() {
  return (
    <footer className="bg-[#102337] text-white/70">
      <div className="h-[2px] bg-[#C9AD76]" />
      <div className="max-w-7xl mx-auto px-4 md:px-8 pt-8 pb-5">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6 pb-6">
          <div className="flex flex-col gap-2.5"><div><span className="text-base font-bold text-white tracking-tight block">Pulse Consultant</span><span className="text-xs font-semibold text-[#C9AD76] uppercase tracking-widest">Independent Banking & Corporate Finance Strategy Advisor</span></div><ProfileGateLink className="inline-flex items-center gap-2 text-xs font-semibold text-[#C9AD76] hover:text-white transition-colors"><Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />Executive Capability Profile</ProfileGateLink></div>
          <div className="flex flex-col gap-2.5"><span className="text-xs font-bold uppercase tracking-widest text-[#C9AD76]">Four Core Pillars</span><ul className="flex flex-col gap-1.5">{pillars.map((item)=><li key={item} className="flex items-start gap-2 text-xs leading-snug text-white/70"><span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-[#C9AD76]" /><span>{item}</span></li>)}</ul></div>
          <div className="flex flex-col gap-2.5"><span className="text-xs font-bold uppercase tracking-widest text-[#C9AD76]">Explore</span><nav className="grid grid-cols-2 gap-x-4 gap-y-1"><Link href="/" className="text-xs text-white/60 hover:text-white transition-colors">Home</Link>{navLinks.map(link=><Link key={link.href} href={link.href} className="text-xs text-white/60 hover:text-white transition-colors">{link.label}</Link>)}</nav></div>
          <div className="flex flex-col gap-2.5"><span className="text-xs font-bold uppercase tracking-widest text-[#C9AD76]">Mandate</span><p className="text-xs leading-snug text-white/60">Confidential discussions for senior leadership, boards, investors, institutions, and corporates.</p><Link href="/contact#inquiry-form" className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#102337] border border-[#C9AD76] text-[#C9AD76] text-xs font-semibold rounded-md hover:bg-[#C9AD76]/10 transition-colors"><Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />Discuss a Mandate <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" /></Link></div>
        </div>
        <div className="border-t border-white/10 pt-4 flex flex-wrap gap-x-6 gap-y-2 items-center justify-between">
          <div className="max-w-3xl">
            <p className="text-[11px] leading-snug text-white/50"><ShieldCheck className="mr-1 inline h-3 w-3 shrink-0 text-[#C9AD76]" aria-hidden="true" />Independent strategy advisory. Informational only; not regulated investment, securities, placement, legal, tax, accounting, or valuation advice. Engagements require confidentiality, conflicts checks, and a written mandate.</p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C9AD76]/70">Market coverage: East Africa · Cross-border advisory</p>
          </div>
          <Link href="/legal" className="text-[11px] font-semibold text-white/60 hover:text-white">Legal &amp; disclosures</Link>
          <p className="pr-16 text-[11px] text-white/45">© 2026 Pulse Consultant. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
