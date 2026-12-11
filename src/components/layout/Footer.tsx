import Link from 'next/link';
import { MapPin, Mail, Phone, Calendar, Download } from 'lucide-react';
import { companyProfileUrl } from '@/lib/companyProfileUrl';

const offices = ['Lagos, Nigeria', 'Nairobi, Kenya', 'Johannesburg, RSA'];
const navLinks = [
  { label: 'About',      href: '/about' },
  { label: 'Services',   href: '/services' },
  { label: 'Industries', href: '/industries' },
  { label: 'Projects',   href: '/projects' },
  { label: 'Team',       href: '/team' },
  { label: 'Insights',   href: '/insights' },
  { label: 'Contact',    href: '/contact' },
];

export default function Footer() {
  return (
    <footer className="bg-[#10243D] text-white/70">
      {/* Gold top border */}
      <div className="h-[2px] bg-gradient-to-r from-[#C5A15B] via-[#e8c178] to-transparent" />

      <div className="max-w-7xl mx-auto px-4 md:px-8 pt-12 pb-8">
        {/* 4-col grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-10">

          {/* Col 1 — Brand */}
          <div className="flex flex-col gap-4">
            <div>
              <span className="text-base font-bold text-white tracking-tight block">
                Pulse Consultant Ltd
              </span>
              <span className="text-xs font-semibold text-[#C5A15B] uppercase tracking-widest">
                Independent Banking & Corporate Finance Advisor
              </span>
            </div>
            <p className="text-xs text-white/60 leading-relaxed">
              Independent advisory across banking strategy, corporate finance transactions,
              and capital mobilization for institutional clients.
            </p>
            <a
              href={companyProfileUrl()}
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#C5A15B] hover:text-white transition-colors"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              Download Firm Profile
            </a>
          </div>

          {/* Col 2 — Presence */}
          <div className="flex flex-col gap-4">
            <span className="text-xs font-bold uppercase tracking-widest text-[#C5A15B]">
              Pan-African Presence
            </span>
            <ul className="flex flex-col gap-2.5">
              {offices.map(city => (
                <li key={city} className="flex items-center gap-2 text-xs text-white/70">
                  <MapPin className="w-3.5 h-3.5 shrink-0 text-[#78d7cb]" />
                  {city}
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3 — Navigation */}
          <div className="flex flex-col gap-4">
            <span className="text-xs font-bold uppercase tracking-widest text-[#C5A15B]">
              Navigation
            </span>
            <nav className="flex flex-col gap-2">
              {navLinks.map(link => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-xs text-white/60 hover:text-white transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Col 4 — Contact */}
          <div className="flex flex-col gap-4">
            <span className="text-xs font-bold uppercase tracking-widest text-[#C5A15B]">
              Contact
            </span>
            <div className="flex flex-col gap-3">
              <a
                href="mailto:enquiries@pulseconsultant.com"
                className="flex items-center gap-2 text-xs text-white/60 hover:text-white transition-colors"
              >
                <Mail className="w-3.5 h-3.5 shrink-0 text-[#78d7cb]" />
                enquiries@pulseconsultant.com
              </a>
              <a
                href="tel:+2348000000000"
                className="flex items-center gap-2 text-xs text-white/60 hover:text-white transition-colors"
              >
                <Phone className="w-3.5 h-3.5 shrink-0 text-[#78d7cb]" />
                +234 800 000 0000
              </a>
            </div>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#087F75] text-white text-xs font-semibold rounded-md hover:bg-[#066860] transition-colors"
            >
              <Calendar className="w-3.5 h-3.5 shrink-0" />
              Book Consultation
            </Link>
          </div>
        </div>

        {/* Copyright bar */}
        <div className="border-t border-white/10 pt-6 flex flex-wrap gap-3 items-center justify-between">
          <p className="text-xs text-white/40">
            Pulse Consultant Ltd provides independent strategy advisory services. This website is for informational purposes only and does not constitute financial, investment, or regulated advice. All client engagements are subject to formal mandate letters and confidentiality agreements.
          </p>
          <p className="text-xs text-white/40">
            © 2025 Pulse Consultant Ltd. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
