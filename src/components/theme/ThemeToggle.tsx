'use client'

import { Moon, Sun } from 'lucide-react'
import { useTheme, type ThemeMode } from './ThemeProvider'

const OPTIONS: Array<{
  value: ThemeMode
  label: string
  Icon: typeof Sun
}> = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
]

/**
 * Two-way Light / Dark switch shared by the header and Settings.
 *
 * `compact` sits on the navy header (white chrome); `full` is a labelled
 * segmented control used on light/dark content surfaces.
 */
export default function ThemeToggle({
  variant = 'compact',
  className = '',
}: {
  variant?: 'compact' | 'full'
  className?: string
}) {
  const { mode, setMode } = useTheme()

  if (variant === 'full') {
    return (
      <div className={`grid grid-cols-2 gap-2 ${className}`} role="group" aria-label="Color theme">
        {OPTIONS.map(({ value, label, Icon }) => {
          const selected = mode === value
          return (
            <button
              key={value}
              type="button"
              onClick={() => setMode(value)}
              aria-pressed={selected}
              className="theme-option inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors"
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              {label}
            </button>
          )
        })}
      </div>
    )
  }

  return (
    <div
      className={`pc-header-theme inline-flex items-center rounded-full border border-white/15 bg-white/5 p-0.5 ${className}`}
      role="group"
      aria-label="Color theme"
    >
      {OPTIONS.map(({ value, label, Icon }) => {
        const selected = mode === value
        return (
          <button
            key={value}
            type="button"
            onClick={() => setMode(value)}
            aria-pressed={selected}
            aria-label={`${label} theme`}
            title={`${label} theme`}
            className={`inline-flex h-8 items-center justify-center gap-1.5 rounded-full px-2.5 text-[11px] font-semibold transition-colors ${
              selected ? 'bg-white/15 text-[#C9AD76]' : 'text-white/55 hover:text-white'
            }`}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {label}
          </button>
        )
      })}
    </div>
  )
}
