'use client'

import { useRef } from 'react'
import Image from 'next/image'
import { BarChart3, Globe, ShieldCheck } from 'lucide-react'

const highlights = [
  { Icon: ShieldCheck, title: 'Confidential advisory', body: 'Secure sessions for profile, documents, and next steps.' },
  { Icon: Globe, title: 'Cross-Border reach', body: 'Context across markets, regulation, and capital structures.' },
  { Icon: BarChart3, title: 'Evidence-led', body: 'Clear hierarchy, credible details, and calm decision support.' },
]

export default function AuthShowcase() {
  const ref = useRef<HTMLDivElement | null>(null)

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    el.style.setProperty('--px', `${x}%`)
    el.style.setProperty('--py', `${y}%`)
  }

  return (
    <aside className="hidden lg:flex flex-col justify-between rounded-3xl overflow-hidden bg-[#102337] text-white p-6 xl:p-7 min-h-0 shadow-2xl">
      <div className="relative z-10 flex items-center justify-between"><span className="text-xs font-semibold uppercase tracking-widest text-[#C9AD76]">Pulse Consultant</span><span className="text-[10px] font-semibold uppercase tracking-widest text-white/50">Secure workspace</span></div>
      <div className="relative z-10 flex flex-col gap-4">
        <div className="max-w-xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-[#C9AD76] mb-4">Signed-in advisory workspace</p>
          <h2 className="text-3xl xl:text-4xl font-bold tracking-tight leading-tight text-wrap-balance">Clarity for complex institutions.</h2>
          <p className="mt-3 text-white/75 leading-relaxed text-sm">Continue with your secure account for account details, settings, and intended next actions—returning you where you left off.</p>
        </div>
        <div ref={ref} onPointerMove={onPointerMove} className="card-hover group relative rounded-2xl border border-white/15 bg-white/8 p-3 shadow-xl overflow-hidden" style={{ '--px': '50%', '--py': '50%' } as React.CSSProperties}>
          <Image src="/images/case-study.svg" alt="Advisory case-study preview" width={760} height={352} className="rounded-xl object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] group-focus-within:scale-[1.04]" />
          <div className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ background: 'radial-gradient(circle at var(--px) var(--py), rgba(197,161,91,0.22), transparent 45%)' }} aria-hidden="true" />
          <div className="flex items-center justify-between mt-4 px-1"><span className="text-sm font-semibold">Case-study showcase</span><span className="text-xs text-white/55">Hover or focus</span></div>
        </div>
      </div>
      <div className="relative z-10 grid gap-3">{highlights.map(({ Icon, title, body }) => (<div key={title} className="card-hover rounded-xl border border-white/10 bg-white/5 p-3"><div className="flex items-center gap-3"><div className="w-9 h-9 rounded-lg bg-[#087F75]/30 text-[#C9AD76] flex items-center justify-center shrink-0"><Icon className="w-4 h-4" aria-hidden="true" /></div><div className="min-w-0"><p className="text-sm font-semibold">{title}</p><p className="text-xs text-white/60 truncate">{body}</p></div></div></div>))}</div>
      <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(circle at var(--px, 50%) var(--py, 20%), rgba(8,127,117,0.22), transparent 35%), linear-gradient(180deg, rgba(245,247,250,0.04), transparent 30%)' }} aria-hidden="true" />
    </aside>
  )
}
