'use client'

import { useId } from 'react'

/**
 * Deterministic, people-free banking/finance concept artwork for insight cards.
 *
 * Renders an inline SVG so there is never an empty grey placeholder or a broken
 * remote image. Motifs are chosen from the insight title/slug: banking networks,
 * cross-border integration, capital flows, or institutional strategy.
 */
type Variant = 'network' | 'integration' | 'capital' | 'strategy'

function variantFor(text: string): Variant {
  const t = text.toLowerCase()
  if (/partnership|fintech|network|ecosystem|platform|bank/.test(t)) return 'network'
  if (/regional|integration|cross-border|trade|payment|market access/.test(t)) return 'integration'
  if (/investment|capital|readiness|funding|finance|liquidity/.test(t)) return 'capital'
  return 'strategy'
}

const labels: Record<Variant, string> = {
  network: 'BANK · FINTECH NETWORKS',
  integration: 'CROSS-BORDER INTEGRATION',
  capital: 'CAPITAL FLOWS · READINESS',
  strategy: 'INSTITUTIONAL STRATEGY',
}

export default function InsightVisual({
  slug,
  title,
}: {
  slug: string
  title: string
}) {
  const variant = variantFor(`${title} ${slug}`)
  const uid = `iv-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const label = labels[variant]

  return (
    <svg
      viewBox="0 0 400 176"
      className="w-full h-full"
      preserveAspectRatio="xMidYMid slice"
      role="presentation"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0B1B2B" />
          <stop offset="55%" stopColor="#102337" />
          <stop offset="100%" stopColor="#0D3330" />
        </linearGradient>
        <linearGradient id={`${uid}-line`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#C9AD76" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#087F75" stopOpacity="0.85" />
        </linearGradient>
        <linearGradient id={`${uid}-area`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#C9AD76" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#C9AD76" stopOpacity="0" />
        </linearGradient>
        <pattern id={`${uid}-grid`} width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#FFFFFF" strokeOpacity="0.05" strokeWidth="1" />
        </pattern>
      </defs>

      <rect width="400" height="176" fill={`url(#${uid}-bg)`} />
      <rect width="400" height="176" fill={`url(#${uid}-grid)`} />
      <circle cx="352" cy="26" r="72" fill="#C9AD76" opacity="0.07" />
      <circle cx="38" cy="158" r="58" fill="#087F75" opacity="0.12" />

      {variant === 'network' && (
        <g>
          <path d="M78 122 L142 74 L214 98 L286 46 L334 88" fill="none" stroke={`url(#${uid}-line)`} strokeWidth="1.6" strokeDasharray="5 4" />
          <path d="M142 74 L168 142 L214 98 L258 130 L286 46" fill="none" stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="1.2" />
          <path d="M78 122 L168 142 L258 130 L334 88" fill="none" stroke="#087F75" strokeOpacity="0.35" strokeWidth="1.2" />
          {[
            [78, 122, 5],
            [142, 74, 7],
            [214, 98, 9],
            [286, 46, 6],
            [334, 88, 5],
            [168, 142, 4],
            [258, 130, 4],
          ].map(([cx, cy, r], i) => (
            <g key={i}>
              <circle cx={cx} cy={cy} r={Number(r) + 6} fill="#C9AD76" opacity="0.08" />
              <circle cx={cx} cy={cy} r={r} fill={i === 2 ? '#C9AD76' : '#E8EDF2'} opacity={i === 2 ? 0.95 : 0.75} />
            </g>
          ))}
          <rect x="200" y="84" width="28" height="28" rx="6" fill="none" stroke="#C9AD76" strokeOpacity="0.6" />
          <path d="M207 98 h14 M214 91 v14" stroke="#C9AD76" strokeWidth="1.4" />
        </g>
      )}

      {variant === 'integration' && (
        <g>
          <circle cx="200" cy="90" r="58" fill="none" stroke="#FFFFFF" strokeOpacity="0.16" strokeWidth="1.2" />
          <ellipse cx="200" cy="90" rx="30" ry="58" fill="none" stroke="#FFFFFF" strokeOpacity="0.12" strokeWidth="1" />
          <ellipse cx="200" cy="90" rx="58" ry="24" fill="none" stroke="#FFFFFF" strokeOpacity="0.12" strokeWidth="1" />
          <path d="M48 132 C110 38, 286 34, 352 118" fill="none" stroke={`url(#${uid}-line)`} strokeWidth="1.8" strokeDasharray="6 5" />
          <path d="M62 52 C150 120, 258 128, 344 62" fill="none" stroke="#087F75" strokeOpacity="0.5" strokeWidth="1.3" />
          {[
            [96, 96, '#C9AD76'],
            [152, 62, '#E8EDF2'],
            [248, 118, '#E8EDF2'],
            [306, 74, '#C9AD76'],
          ].map(([cx, cy, fill], i) => (
            <g key={i}>
              <circle cx={cx} cy={cy} r="9" fill={String(fill)} opacity="0.14" />
              <circle cx={cx} cy={cy} r="3.4" fill={String(fill)} opacity="0.9" />
              <path d={`M${Number(cx) - 7} ${Number(cy) + 15} h14`} stroke={String(fill)} strokeOpacity="0.45" strokeWidth="1" />
            </g>
          ))}
          <path d="M188 74 l12 -12 12 12 M200 62 v30" stroke="#C9AD76" strokeWidth="1.4" fill="none" />
        </g>
      )}

      {variant === 'capital' && (
        <g>
          <path d="M56 146 L56 128 L100 128 L100 112 L144 112 L144 92 L188 92 L188 74 L232 74 L232 58 L276 58 L276 46 L336 46 L336 146 Z" fill={`url(#${uid}-area)`} />
          <path d="M56 128 L100 128 L100 112 L144 112 L144 92 L188 92 L188 74 L232 74 L232 58 L276 58 L276 46 L336 46" fill="none" stroke={`url(#${uid}-line)`} strokeWidth="2" />
          <path d="M56 146 H344" stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="1" />
          {[56, 100, 144, 188, 232, 276, 336].map((x, i) => (
            <rect key={i} x={x - 2} y={150} width="4" height={i % 2 === 0 ? 6 : 10} rx="1" fill="#FFFFFF" opacity="0.22" />
          ))}
          <g stroke="#C9AD76" strokeOpacity="0.7" strokeWidth="1.2" fill="none">
            <path d="M300 116 h30 M322 108 l8 8 -8 8" />
            <path d="M76 72 h32 M100 64 l8 8 -8 8" />
          </g>
          <circle cx="336" cy="46" r="12" fill="#C9AD76" opacity="0.14" />
          <circle cx="336" cy="46" r="4" fill="#C9AD76" />
        </g>
      )}

      {variant === 'strategy' && (
        <g>
          <g stroke="#FFFFFF" strokeOpacity="0.14" strokeWidth="1" fill="none">
            <rect x="64" y="46" width="72" height="92" rx="4" />
            <rect x="152" y="32" width="96" height="106" rx="4" />
            <rect x="264" y="56" width="72" height="82" rx="4" />
          </g>
          <g stroke="#C9AD76" strokeOpacity="0.55" strokeWidth="1.2">
            <path d="M76 66 h48 M76 82 h36 M76 98 h48 M76 114 h28" />
            <path d="M164 52 h72 M164 70 h54 M164 88 h72 M164 106 h40" />
            <path d="M276 76 h48 M276 94 h32 M276 112 h48" />
          </g>
          <path d="M136 92 H152 M248 92 H264" stroke="#087F75" strokeWidth="2" strokeDasharray="4 3" />
          <circle cx="200" cy="145" r="3" fill="#C9AD76" />
          <circle cx="152" cy="145" r="2" fill="#FFFFFF" opacity="0.4" />
          <circle cx="248" cy="145" r="2" fill="#FFFFFF" opacity="0.4" />
        </g>
      )}

      <text
        x="24"
        y="158"
        fill="#E8EDF2"
        fillOpacity="0.62"
        fontSize="8.5"
        fontWeight="700"
        letterSpacing="2.2"
      >
        {label}
      </text>
    </svg>
  )
}
