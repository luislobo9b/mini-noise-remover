import { useEffect, type ReactNode } from 'react'
import { Minus, Square, Copy, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { conveyor } from '@/conveyor/client'
import { cn } from '@/lib/utils'
import { useWindowStore } from './window-store'
import { useThemeStore } from './theme-store'
import { TitlebarMenu } from './titlebar-menu'
import { SettingsButton } from '@/app/components/settings/settings-modal'
import projectIcon from '@/resources/build/icon.png'

/**
 * Custom window titlebar: core shell chrome, styled with Tailwind on the theme tokens (no legacy
 * window.css). A conveyor consumer itself: the menu + controls call the window/web modules. macOS
 * keeps its native inset traffic lights; Windows uses the native titleBarOverlay controls (so Snap
 * Layouts work); Linux renders custom controls.
 */
export function Titlebar({ title = 'Mini Noise Remover' }: { title?: string }) {
  const { t } = useTranslation()
  const platform = useWindowStore((s) => s.platform)
  const menuVisible = useWindowStore((s) => s.menuVisible)
  const isMac = platform === 'darwin'
  const isWindows = platform === 'win32'
  // Windows uses native titleBarOverlay (Snap Layouts). Linux/other non-mac uses custom controls.
  const usesNativeOverlay = isWindows
  const showCustomControls = platform !== '' && !isMac && !isWindows

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'F12') {
        conveyor.web.toggleDevtools()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Keep the native Windows overlay in sync with the active theme so the caption buttons match.
  const effectiveTheme = useThemeStore((s) => s.effectiveTheme)
  useEffect(() => {
    if (!usesNativeOverlay) return
    const dark = effectiveTheme === 'dark'
    void conveyor.window.setTitleBarOverlay({
      // Match --card for each theme (see app/styles/globals.css).
      color: dark ? '#0e1011' : '#ffffff',
      symbolColor: dark ? '#f2f3f3' : '#14100e',
      height: 40,
    })
  }, [effectiveTheme, usesNativeOverlay])

  return (
    <header
      className={cn(
        'relative flex h-10 shrink-0 items-center border-b border-border bg-card select-none [-webkit-app-region:drag]',
        isMac && 'pl-20'
      )}
      // Reserve space for native Windows caption buttons (min/max/close ≈ 138px). Keeps custom content clear.
      style={usesNativeOverlay ? { paddingRight: '140px' } : undefined}
    >
      <div className="flex items-center gap-2.5 pl-3 [-webkit-app-region:no-drag]">
        {!isMac && <img src={projectIcon} alt={t('app.name')} className="h-[22px]" />}
        {menuVisible && <TitlebarMenu />}
      </div>

      {/* Centered title. pointer-events-none so the drag region shows through. */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <span className="text-sm font-medium text-foreground/75">{title}</span>
      </div>

      <div className="ml-auto flex items-center [-webkit-app-region:no-drag]">
        <SettingsButton />
        {showCustomControls && <WindowControls />}
      </div>
    </header>
  )
}

function WindowControls() {
  const { t } = useTranslation()
  const minimizable = useWindowStore((s) => s.minimizable)
  const maximizable = useWindowStore((s) => s.maximizable)
  const isMaximized = useWindowStore((s) => s.isMaximized)

  return (
    <div className="flex">
      {minimizable && (
        <ControlButton label={t('window.minimize')} onClick={() => conveyor.window.minimize()}>
          <Minus className="size-4" />
        </ControlButton>
      )}
      {maximizable && (
        <ControlButton label={t('window.maximize')} onClick={() => conveyor.window.maximizeToggle()}>
          {isMaximized ? <Copy className="size-3.5" /> : <Square className="size-3.5" />}
        </ControlButton>
      )}
      <ControlButton label={t('window.close')} onClick={() => conveyor.window.close()} destructive>
        <X className="size-4" />
      </ControlButton>
    </div>
  )
}

function ControlButton({
  children,
  label,
  onClick,
  destructive,
}: {
  children: ReactNode
  label: string
  onClick: () => void
  destructive?: boolean
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn(
        'flex h-10 w-11 items-center justify-center text-foreground/60 cursor-pointer transition-colors',
        destructive ? 'hover:bg-destructive hover:text-white' : 'hover:bg-accent hover:text-foreground'
      )}
    >
      {children}
    </button>
  )
}
