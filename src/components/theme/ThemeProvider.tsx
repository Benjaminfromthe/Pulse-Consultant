'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'

import { THEME_STORAGE_KEY } from './themeScript'

export type ThemeMode = 'light' | 'dark' | 'system'
export type ResolvedTheme = 'light' | 'dark'

export { THEME_STORAGE_KEY }

interface ThemeContextValue {
  mode: ThemeMode
  resolved: ResolvedTheme
  setMode: (mode: ThemeMode) => void
}

const ThemeContext = createContext<ThemeContextValue>({
  mode: 'system',
  resolved: 'light',
  setMode: () => {},
})

function isThemeMode(value: unknown): value is ThemeMode {
  return value === 'light' || value === 'dark' || value === 'system'
}

export function readStoredTheme(): ThemeMode {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY)
    if (isThemeMode(stored)) return stored
  } catch {
    // Storage can be blocked (private mode, hardened browsers). Fall back to
    // the system preference instead of failing.
  }
  return 'system'
}

function systemTheme(): ResolvedTheme {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function resolveTheme(mode: ThemeMode): ResolvedTheme {
  return mode === 'system' ? systemTheme() : mode
}

/** Apply the resolved theme to <html> so Tailwind tokens and CSS overrides flip. */
export function applyTheme(mode: ThemeMode): ResolvedTheme {
  const resolved = resolveTheme(mode)
  if (typeof document === 'undefined') return resolved
  const root = document.documentElement
  root.dataset.theme = resolved
  root.style.colorScheme = resolved
  return resolved
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  // The blocking script in the layout has already painted the correct theme;
  // state starts at the neutral default and syncs after mount.
  const [mode, setModeState] = useState<ThemeMode>('system')
  const [resolved, setResolved] = useState<ResolvedTheme>('light')
  const modeRef = useRef<ThemeMode>('system')

  const setMode = useCallback((next: ThemeMode) => {
    modeRef.current = next
    setModeState(next)
    setResolved(applyTheme(next))
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next)
    } catch {
      // Persisting is best-effort; the theme still applies for this visit.
    }
  }, [])

  useEffect(() => {
    const stored = readStoredTheme()
    modeRef.current = stored
    setModeState(stored)
    setResolved(applyTheme(stored))

    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onSystemChange = () => {
      if (modeRef.current === 'system') setResolved(applyTheme('system'))
    }
    const onStorage = (event: StorageEvent) => {
      if (event.key !== THEME_STORAGE_KEY) return
      const next = readStoredTheme()
      modeRef.current = next
      setModeState(next)
      setResolved(applyTheme(next))
    }

    media.addEventListener?.('change', onSystemChange)
    window.addEventListener('storage', onStorage)
    return () => {
      media.removeEventListener?.('change', onSystemChange)
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  return (
    <ThemeContext.Provider value={{ mode, resolved, setMode }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext)
}
