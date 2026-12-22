import { useEffect, useState } from 'react'
import { Lightbulb } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useWindowStore } from '@/app/shell/window-store'

/** How long each tip stays up before the next one rolls in. */
const TIP_INTERVAL_MS = 6000

/** A rolling tip line for the landing panel. Pauses while hovered, and holds still for reduced motion. */
export function TipTicker() {
  const { t } = useTranslation()
  const isMac = useWindowStore((s) => s.platform === 'darwin')
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  const tips = [
    t('tips.demoBranch'),
    t('tips.altKey', { key: isMac ? 'Option' : 'Alt' }),
    t('tips.devTools'),
    t('tips.themeToggle'),
    t('tips.ipc'),
  ]

  useEffect(() => {
    if (paused) return
    const timer = setInterval(() => setIndex((i) => (i + 1) % tips.length), TIP_INTERVAL_MS)
    return () => clearInterval(timer)
  }, [paused, tips.length])

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      // Pinned to the bottom of the scroll pane, so it stays in view however short the window is.
      className="sticky bottom-0 border-t border-border bg-card"
    >
      <div className="mx-auto flex max-w-3xl items-center gap-3 px-8 py-3">
        <Lightbulb className="size-4 flex-none text-brand" />
        <div className="relative min-h-5 min-w-0 flex-1 overflow-hidden text-[13.5px] leading-5 text-muted-foreground">
          {/* Keyed so each tip remounts and plays the entrance again. */}
          <p key={index} className="animate-in fade-in slide-in-from-bottom-1 duration-300 motion-reduce:animate-none">
            {tips[index]}
          </p>
        </div>
        <div className="flex flex-none gap-1">
          {tips.map((_, i) => (
            <button
              key={i}
              aria-label={`Show tip ${i + 1}`}
              onClick={() => setIndex(i)}
              className={`size-1.5 cursor-pointer rounded-full transition-colors ${i === index ? 'bg-brand' : 'bg-muted-foreground/25 hover:bg-muted-foreground/50'}`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
