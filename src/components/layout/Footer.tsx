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
      <div className="max-w-7xl mx-auto px-4 md:px-8 pt-12 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-10">
          <div className="flex flex-col gap-4"><div><span className="text-base font-bold text-white tracking-tight block">Pulse Consultant</span><span className="text-xs font-semibold text-[#C9AD76] uppercase tracking-widest">Independent Banking & Corporate Finance Strategy Advisor</span></div><p className="text-xs text-white/62 leading-relaxed">Strategy. Capital. Growth. Connecting Strategy, Capital and Growth.</p><ProfileGateLink className="inline-flex items-center gap-2 text-xs font-semibold text-[#C9AD76] hover:text-white transition-colors"><Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />Executive Capability Profile</ProfileGateLink></div>
          <div className="flex flex-col gap-4"><span className="text-xs font-bold uppercase tracking-widest text-[#C9AD76]">Four Core Pillars</span><ul className="flex flex-col gap-2.5">{pillars.map((item)=><li key={item} className="flex items-start gap-2 text-xs text-white/70"><span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#C9AD76]" /><span>{item}</span></li>)}</ul></div>
          <div className="flex flex-col gap-4"><span className="text-xs font-bold uppercase tracking-widest text-[#C9AD76]">Explore</span><nav className="flex flex-col gap-2"><Link href="/" className="text-xs text-white/60 hover:text-white transition-colors">Home</Link>{navLinks.map(link=><Link key={link.href} href={link.href} className="text-xs text-white/60 hover:text-white transition-colors">{link.label}</Link>)}</nav></div>
          <div className="flex flex-col gap-4"><span className="text-xs font-bold uppercase tracking-widest text-[#C9AD76]">Mandate</span><p className="text-xs text-white/60 leading-relaxed">Confidential discussions for senior leadership, boards, investors, institutions, and corporates.</p><Link href="/contact#inquiry-form" className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#102337] border border-[#C9AD76] text-[#C9AD76] text-xs font-semibold rounded-md hover:bg-[#C9AD76]/10 transition-colors"><Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />Discuss a Mandate <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" /></Link></div>
        </div>
        <div className="border-t border-white/10 pt-6 flex flex-wrap gap-3 items-center justify-between"><p className="max-w-4xl text-xs text-white/42"><ShieldCheck className="inline w-3.5 h-3.5 mr-1 shrink-0" aria-hidden="true" />Independent strategy advisory. Informational only; not regulated investment, securities, placement, legal, tax, accounting, or valuation advice. Practice is not a licensed bank, securities intermediary, or regulated placement agent unless expressly authorized. Engagements require confidentiality, conflicts checks, separate written mandate, disclosure, and suitability/onboarding where applicable.</p><p className="text-xs text-white/40">© 2026 Pulse Consultant. All rights reserved.</p></div>
      </div>
    </footer>
  );
}
