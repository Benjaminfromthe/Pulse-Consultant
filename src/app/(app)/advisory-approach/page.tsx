import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, CheckCircle } from 'lucide-react'
import ScrollProgress from '@/components/ui/ScrollProgress'
import FitFinder from '@/components/advisory/FitFinder'

export const metadata: Metadata = { title: 'Advisory Approach', description: 'Six-step advisory methodology, tangible deliverables, and seven engagement models.' }

const steps = [
  ['Discover & Diagnose','Understand objectives, constraints, context, stakeholders, risks, and current performance.','Scope brief; diagnostic findings; issue prioritization'],
  ['Analyze & Assess','Assess market, financial, operational, regulatory, and transactional factors.','Analysis pack; gap assessment; scenario inputs'],
  ['Design & Structure','Develop options, recommendations, capital structures, partnership forms, and roadmap.','Strategy options; structure design; implementation roadmap'],
  ['Mobilize & Connect','Connect sponsors, investors, lenders, regulators, advisors, and key stakeholders.','Target list; investor memorandum; stakeholder map'],
  ['Execute & Implement','Support negotiation, documentation, approvals, close, launch, and integration.','Process tracker; negotiation points; close checklist'],
  ['Monitor & Create Value','Track milestones, value drivers, performance, risks, and follow-through.','KPIs; value tracker; lessons learned'],
]
const deliverables = ['Executive diagnostic report','Strategy roadmap','Financial model','Valuation analysis','Due diligence checklist','Investment memorandum','Term sheet / term matrix','Capital-raise plan','Partnership framework','Board recommendation','Implementation plan','Performance scorecard']
const engagementModels = ['Executive advisory retainer','Fixed-scope project','Transaction advisory','Capital mobilization','Partnership development','Independent review','Implementation support']

export default function AdvisoryApproachPage() {
  return (
    <div className="w-full bg-[#F5F3EE]">
      <ScrollProgress />
      <section className="px-margin-mobile py-space-2xl md:px-margin-desktop">
        <div className="max-w-6xl mx-auto">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#102337]">Proprietary methodology</span>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-[#102337]">Advisory Approach</h1>
          <p className="mt-4 max-w-3xl leading-relaxed text-[#59636E]">Connecting Strategy, Capital and Growth through a disciplined six-step process.</p>
          <ol className="mt-10 grid gap-4">
            {steps.map(([title,body,output],i)=>
              <li key={title} className="card-hover rounded-2xl border border-[#D9D7D0] bg-white p-5">
                <div className="grid md:grid-cols-[1fr_1fr_1fr] gap-4">
                  <div>
                    <span className="text-xs font-bold text-[#C9AD76]">STEP {i+1}</span>
                    <h2 className="mt-2 font-bold text-[#102337]">{title}</h2>
                  </div>
                  <p className="text-sm text-[#59636E] leading-relaxed">{body}</p>
                  <p className="text-sm text-[#102337]"><strong>Tangible output:</strong> {output}</p>
                </div>
              </li>
            )}
          </ol>
        </div>
      </section>

      <section className="bg-white px-margin-mobile py-space-2xl">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-8">
          <div>
            <h2 className="text-2xl font-bold text-[#102337]">Tangible Deliverables</h2>
            <table className="mt-5 w-full text-left text-sm">
              <tbody>
                {deliverables.map(d=>
                  <tr key={d} className="border-b border-[#D9D7D0]">
                    <td className="py-3 pr-4 text-[#59636E]">{d}</td>
                    <td className="py-3 text-[#102337]"><CheckCircle className="w-4 h-4 shrink-0 text-[#C9AD76]" aria-hidden="true" /></td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-[#102337]">Seven Engagement Models</h2>
            <ul className="mt-5 grid gap-3">
              {engagementModels.map(m=>
                <li key={m} className="card-hover rounded-xl border border-[#D9D7D0] p-4 font-semibold text-[#102337]">{m}</li>
              )}
            </ul>
            <Link href="/contact#inquiry-form" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#102337] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1B3659]">
              <span>Discuss a Mandate</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section id="fit-finder" className="scroll-mt-24 px-margin-mobile py-space-2xl md:px-margin-desktop">
        <div className="max-w-4xl mx-auto">
          <FitFinder />
        </div>
      </section>
    </div>
  )
}
