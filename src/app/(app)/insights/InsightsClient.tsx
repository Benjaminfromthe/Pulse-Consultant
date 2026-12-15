'use client'

import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { RotateCcw, Search } from 'lucide-react'
import InsightCard from '@/components/cards/InsightCard'

const TYPES = [
  { value: '', label: 'All' },
  { value: 'article', label: 'Articles' },
  { value: 'market-analysis', label: 'Market Analysis' },
  { value: 'publication', label: 'Publications' },
  { value: 'white-paper', label: 'White Papers' },
]

/** Lightweight thematic buckets matched against title, excerpt, and category. */
const THEMES: Array<{ value: string; label: string; terms: string[] }> = [
  { value: '', label: 'All themes', terms: [] },
  {
    value: 'strategy',
    label: 'Strategy & Transformation',
    terms: ['strategy', 'transformation', 'operating model', 'bank'],
  },
  {
    value: 'capital',
    label: 'Capital & Investment',
    terms: ['capital', 'funding', 'investment', 'liquidity', 'investor'],
  },
  {
    value: 'transactions',
    label: 'Transactions & M&A',
    terms: ['transaction', 'merger', 'acquisition', 'm&a', 'valuation', 'deal'],
  },
  {
    value: 'partnerships',
    label: 'Partnerships & Growth',
    terms: ['partnership', 'alliance', 'distribution', 'growth', 'development'],
  },
  {
    value: 'markets',
    label: 'Markets & Policy',
    terms: ['market', 'regulation', 'policy', 'sector', 'economy'],
  },
]

interface Insight {
  slug: string
  title: string
  type: string
  excerpt: string
  authorName?: string
  publishedAt?: string
  featuredImageUrl?: string
}

export default function InsightsClient({ insights }: { insights: Insight[] }) {
  const searchParams = useSearchParams()
  const [activeType, setActiveType] = useState(() => searchParams.get('type') ?? '')
  const [activeTheme, setActiveTheme] = useState(() => searchParams.get('theme') ?? '')
  const [query, setQuery] = useState(() => searchParams.get('q') ?? '')

  // Adopt params that change outside this component (back/forward navigation).
  useEffect(() => {
    setActiveType(searchParams.get('type') ?? '')
    setActiveTheme(searchParams.get('theme') ?? '')
    setQuery(searchParams.get('q') ?? '')
  }, [searchParams])

  // Keep the URL shareable without triggering a server round-trip.
  useEffect(() => {
    const params = new URLSearchParams()
    if (activeType) params.set('type', activeType)
    if (activeTheme) params.set('theme', activeTheme)
    if (query.trim()) params.set('q', query.trim())
    const qs = params.toString()
    window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}`)
  }, [activeType, activeTheme, query])

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    const theme = THEMES.find((t) => t.value === activeTheme)
    return insights.filter((item) => {
      if (activeType && item.type !== activeType) return false
      const haystack =
        `${item.title} ${item.excerpt} ${item.authorName ?? ''} ${item.type}`.toLowerCase()
      if (needle && !haystack.includes(needle)) return false
      if (theme && theme.terms.length > 0 && !theme.terms.some((term) => haystack.includes(term))) {
        return false
      }
      return true
    })
  }, [insights, activeType, activeTheme, query])

  const activeCount =
    (activeType ? 1 : 0) + (activeTheme ? 1 : 0) + (query.trim() ? 1 : 0)

  function resetFilters() {
    setActiveType('')
    setActiveTheme('')
    setQuery('')
  }

  const selectClass =
    'rounded-lg border border-[#D9D7D0] bg-white px-3 py-2 text-sm text-[#102337] focus:outline-none focus:ring-2 focus:ring-[#087F75]/25'

  return (
    <div>
      {/* Sticky filter/search bar — clears the fixed navbar, keeps controls reachable. */}
      <div
        id="insights-filters"
        className="sticky top-[72px] z-30 scroll-mt-24 mt-4 mb-8 rounded-lg border border-[#D9D7D0] bg-white p-3 shadow-sm"
      >
        <div className="flex flex-wrap items-center gap-2">
          {TYPES.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => setActiveType(t.value)}
              aria-pressed={activeType === t.value}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                activeType === t.value
                  ? 'border-teal bg-teal text-white'
                  : 'border-[#D9D7D0] bg-white text-slate-600 hover:border-teal'
              }`}
            >
              {t.label}
            </button>
          ))}

          <span className="ml-auto text-xs font-semibold text-slate-500" aria-live="polite">
            {filtered.length} result{filtered.length === 1 ? '' : 's'}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <label className="relative min-w-[220px] flex-1">
            <span className="sr-only">Search insights</span>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 w-4 h-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by keyword, author, or topic…"
              className="w-full rounded-lg border border-[#D9D7D0] bg-white py-2 pl-9 pr-3 text-sm text-[#102337] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#087F75]/25"
            />
          </label>

          <label className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            Theme
            <select
              value={activeTheme}
              onChange={(e) => setActiveTheme(e.target.value)}
              className={selectClass}
            >
              {THEMES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>

          {activeCount > 0 && (
            <>
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1.5 text-xs font-semibold text-white">
                {activeCount}
              </span>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 rounded-lg px-2 py-2 text-sm font-semibold text-teal transition-colors hover:text-[#102337]"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Reset filters
              </button>
            </>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-slate-500">
            {activeCount > 0
              ? 'No insights match these filters.'
              : 'No insights published yet.'}
          </p>
          {activeCount > 0 && (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-teal hover:underline"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Reset filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((ins) => (
            <InsightCard key={ins.slug} {...ins} />
          ))}
        </div>
      )}
    </div>
  )
}
