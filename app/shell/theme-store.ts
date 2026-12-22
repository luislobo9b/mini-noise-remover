import { flushSync } from 'react-dom'
import { create } from 'zustand'

export type Theme = 'light' | 'dark' | 'system'

const STORAGE_KEY = 'era-theme'

function matchesDark(): boolean {
  return typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches
}

function initialTheme(): Theme {
  const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null
  if (saved === 'light' || saved === 'dark' || saved === 'system') return saved
  return 'system'
}

function effectiveTheme(theme: Theme): 'light' | 'dark' {
  if (theme !== 'system') return theme
  return matchesDark() ? 'dark' : 'light'
}

/**
 * Cross-fades the window across a theme change instead of snapping every colour at once.
 *
 * The class that carries the theme is applied in a layout effect, so the update has to be flushed
 * synchronously for the transition to capture both the before and after frames. Skipped entirely
 * when the API is missing or motion is turned down, which simply restores the instant swap.
 *
 * `theme-switching` suppresses element-level transitions for the duration. Anything carrying
 * `transition-colors` would otherwise start its own animation as the tokens change, and the
 * after-frame gets snapshotted before that finishes — leaving those elements a step behind the
 * page around them, which reads as a flash rather than a fade.
 */
function withTransition(apply: () => void): void {
  const root = document.documentElement
  root.classList.add('theme-switching')
  const settle = () => root.classList.remove('theme-switching')

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced || !document.startViewTransition) {
    apply()
    requestAnimationFrame(settle)
    return
  }
  document.startViewTransition(() => flushSync(apply)).finished.finally(settle)
}

interface ThemeState {
  theme: Theme
  effectiveTheme: 'light' | 'dark'
  setTheme: (theme: Theme) => void
  toggle: () => void
}

/** Light/dark/system theme, persisted to localStorage. WindowFrame applies it as a `.dark` class on <html>. */
export const useThemeStore = create<ThemeState>((set, get) => {
  const theme = initialTheme()
  return {
    theme,
    effectiveTheme: effectiveTheme(theme),
    setTheme: (nextTheme) => {
      localStorage.setItem(STORAGE_KEY, nextTheme)
      const eff = effectiveTheme(nextTheme)
      withTransition(() => set({ theme: nextTheme, effectiveTheme: eff }))
    },
    toggle: () => {
      const order: Theme[] = ['light', 'dark', 'system']
      const current = get().theme
      const next = order[(order.indexOf(current) + 1) % order.length]
      get().setTheme(next)
    },
  }
})

// Siga as mudanças de tema do Windows quando estiver em modo system.
if (typeof matchMedia !== 'undefined') {
  const media = matchMedia('(prefers-color-scheme: dark)')
  const handleChange = () => {
    const store = useThemeStore.getState()
    if (store.theme === 'system') {
      store.setTheme('system')
    }
  }
  media.addEventListener?.('change', handleChange)
}
