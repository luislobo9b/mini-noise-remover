import { useEffect, useLayoutEffect, type ReactNode } from 'react'
import { conveyor } from '@/conveyor/client'
import { Titlebar } from './titlebar'
import { useWindowStore } from './window-store'
import { useThemeStore } from './theme-store'
import { useLanguageStore } from './i18n-store'
import { ScrollArea } from '@/app/components/ui/scroll-area'
import { cn } from '@/lib/utils'

/**
 * The app shell: themed titlebar + a scrollable content region. Hydrates window state from
 * `window.init()`, keeps focus/maximize live via the window module's push events, and applies the
 * light/dark theme and the UI language. Wrap the app's content in this.
 */
export function WindowFrame({ title, children }: { title?: string; children: ReactNode }) {
  const setInit = useWindowStore((s) => s.setInit)
  const setFocused = useWindowStore((s) => s.setFocused)
  const setMaximized = useWindowStore((s) => s.setMaximized)
  const isMaximized = useWindowStore((s) => s.isMaximized)
  const platform = useWindowStore((s) => s.platform)
  const effectiveTheme = useThemeStore((s) => s.effectiveTheme)
  const resolvedLanguage = useLanguageStore((s) => s.resolved)

  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', effectiveTheme === 'dark')
  }, [effectiveTheme])

  useLayoutEffect(() => {
    document.documentElement.lang = resolvedLanguage
  }, [resolvedLanguage])

  useEffect(() => {
    conveyor.window
      .init()
      .then((i) => setInit({ platform: i.platform, minimizable: i.minimizable, maximizable: i.maximizable }))
  }, [setInit])

  conveyor.window.onFocusChange.useEvent(setFocused)
  conveyor.window.onMaximizeChange.useEvent(setMaximized)

  return (
    <div
      className={cn(
        'relative flex h-screen flex-col overflow-hidden bg-background text-foreground',
        // Rounded corners only when the OS window is actually transparent (macOS). On Windows the
        // opaque window is required for native snap/Win+Arrow tiling, so skip rounding to avoid
        // square-corner artifacts.
        !isMaximized && platform !== 'win32' && 'rounded-2xl border border-border'
      )}
    >
      <Titlebar title={title} />
      <main className="min-h-0 flex-1 bg-background">
        <ScrollArea type="always" className="h-full w-full">
          {children}
        </ScrollArea>
      </main>
    </div>
  )
}
