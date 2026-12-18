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

  // Top bar uses one compact icon that flips directly between Light and Dark.
  const nextMode: ThemeMode = mode === 'dark' ? 'light' : 'dark'
  const NextIcon = nextMode === 'dark' ? Moon : Sun

  return (
    <button
      type="button"
      onClick={() => setMode(nextMode)}
      aria-label={`Switch to ${nextMode} theme`}
      title={`Switch to ${nextMode} theme`}
      className={`pc-header-theme inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 transition-colors hover:border-[#C9AD76]/60 hover:text-[#C9AD76] ${className}`}
    >
      <NextIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
    </button>
  )
}
