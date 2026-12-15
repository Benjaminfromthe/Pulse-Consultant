'use client'

import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { RotateCcw, Search } from 'lucide-react'
import CaseStudyCard from '@/components/cards/CaseStudyCard'

export interface FilterOption {
  id: string
  label: string
}

export interface CaseStudyItem {
  slug: string
  projectTitle: string
  authorizedClientName?: string
  sectorName?: string
  sectorId?: string
  challengeExcerpt?: string
  metrics?: Array<{ metric: string; value: string; context?: string }>
  relatedServiceIds?: string[]
}

interface ProjectsClientProps {
  caseStudies: CaseStudyItem[]
  industries: FilterOption[]
  services: FilterOption[]
}

export default function ProjectsClient({
  caseStudies,
  industries,
  services,
}: ProjectsClientProps) {
  const searchParams = useSearchParams()

  const [selectedSector, setSelectedSector] = useState(() => searchParams.get('sector') ?? '')
  const [selectedService, setSelectedService] = useState(() => searchParams.get('service') ?? '')
  const [query, setQuery] = useState(() => searchParams.get('q') ?? '')

  // Adopt params that change outside this component (back/forward navigation).
  useEffect(() => {
    setSelectedSector(searchParams.get('sector') ?? '')
    setSelectedService(searchParams.get('service') ?? '')
    setQuery(searchParams.get('q') ?? '')
  }, [searchParams])

  // Keep the URL shareable without a server round-trip.
  useEffect(() => {
    const params = new URLSearchParams()
    if (selectedSector) params.set('sector', selectedSector)
    if (selectedService) params.set('service', selectedService)
    if (query.trim()) params.set('q', query.trim())
    const qs = params.toString()
    window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}`)
  }, [selectedSector, selectedService, query])

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return caseStudies.filter((cs) => {
      if (selectedSector && cs.sectorId !== selectedSector) return false
      if (
        selectedService &&
        !(Array.isArray(cs.relatedServiceIds) && cs.relatedServiceIds.includes(selectedService))
      ) {
        return false
      }
      if (needle) {
        const haystack = [
          cs.projectTitle,
          cs.authorizedClientName ?? '',
          cs.sectorName ?? '',
          cs.challengeExcerpt ?? '',
          ...(cs.metrics ?? []).flatMap((m) => [m.metric, m.value, m.context ?? '']),
        ]
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(needle)) return false
      }
      return true
    })
  }, [caseStudies, selectedSector, selectedService, query])

  const activeFilterCount =
    (selectedSector ? 1 : 0) + (selectedService ? 1 : 0) + (query.trim() ? 1 : 0)
  const hasFilters = activeFilterCount > 0

  function clearFilters() {
    setSelectedSector('')
    setSelectedService('')
    setQuery('')
  }

  const selectClass =
    'border border-[#D9D7D0] rounded px-3 py-2 text-sm text-navy bg-white focus:outline-none focus:ring-2 focus:ring-teal'

  return (
    <div>
      {/* Sticky filter bar */}
      <div className="sticky top-[72px] z-30 bg-white border-b border-[#D9D7D0] py-4 shadow-card-1">
        <div className="section-container">
          <div className="flex flex-wrap items-center gap-3">
            {/* Keyword search */}
            <label className="relative min-w-[240px] flex-1">
              <span className="sr-only">Search experience</span>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 w-4 h-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search mandates, sectors, or outcomes…"
                className="w-full rounded border border-[#D9D7D0] bg-white py-2 pl-9 pr-3 text-sm text-navy placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal"
              />
            </label>

            {/* Sector select */}
            <div className="flex items-center gap-2">
              <label htmlFor="sector-filter" className="text-sm font-medium text-navy sr-only">
                Sector
              </label>
              <select
                id="sector-filter"
                value={selectedSector}
                onChange={(e) => setSelectedSector(e.target.value)}
                className={selectClass}
              >
                <option value="">All Sectors</option>
                {industries.map((ind) => (
                  <option key={ind.id} value={ind.id}>
                    {ind.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Service select */}
            <div className="flex items-center gap-2">
              <label htmlFor="service-filter" className="text-sm font-medium text-navy sr-only">
                Service
              </label>
              <select
                id="service-filter"
                value={selectedService}
                onChange={(e) => setSelectedService(e.target.value)}
                className={selectClass}
              >
                <option value="">All Services</option>
                {services.map((svc) => (
                  <option key={svc.id} value={svc.id}>
                    {svc.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Active filter count badge */}
            {activeFilterCount > 0 && (
              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gold text-white text-xs font-semibold">
                {activeFilterCount}
              </span>
            )}

            {/* Reset filters */}
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 text-sm text-teal font-medium hover:underline"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Reset filters
              </button>
            )}

            {/* Result count */}
            <span className="ml-auto text-sm text-slate-600" aria-live="polite">
              {filtered.length} mandate{filtered.length !== 1 ? 's' : ''} found
            </span>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="section-container">
        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 py-12">
            {filtered.map((cs) => (
              <CaseStudyCard
                key={cs.slug}
                slug={cs.slug}
                projectTitle={cs.projectTitle}
                authorizedClientName={cs.authorizedClientName}
                sectorName={cs.sectorName}
                challengeExcerpt={cs.challengeExcerpt}
                metrics={cs.metrics}
              />
            ))}
          </div>
        ) : (
          <div className="py-24 text-center">
            <p className="text-slate-600 text-lg mb-6">No mandates match your filters.</p>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 text-teal font-semibold text-sm hover:underline"
              >
                <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                Reset filters
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
