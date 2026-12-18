'use client'

import { useState, type ReactNode } from 'react'

type Tab = 'inquiry' | 'call'

/** Switches between the two confidential intake paths without duplicating forms. */
export default function ContactIntakeTabs({
  inquiry,
  booking,
}: {
  inquiry: ReactNode
  booking: ReactNode
}) {
  const [tab, setTab] = useState<Tab>('inquiry')

  const tabs: Array<{ value: Tab; label: string }> = [
    { value: 'inquiry', label: 'Send inquiry' },
    { value: 'call', label: 'Book a call' },
  ]

  return (
    <div>
      <div
        className="mb-6 flex gap-1 rounded-xl border border-[#D9D7D0] bg-[#F5F3EE] p-1"
        role="tablist"
        aria-label="Confidential intake method"
      >
        {tabs.map(({ value, label }) => {
          const selected = tab === value
          return (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setTab(value)}
              className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
                selected
                  ? 'bg-white text-[#102337] shadow-sm ring-1 ring-[#C9AD76]/40'
                  : 'text-[#59636E] hover:text-[#102337]'
              }`}
            >
              {label}
            </button>
          )
        })}
      </div>
      <div role="tabpanel" aria-label={tab === 'inquiry' ? 'Send inquiry' : 'Book a call'}>
        {tab === 'inquiry' ? inquiry : booking}
      </div>
    </div>
  )
}
