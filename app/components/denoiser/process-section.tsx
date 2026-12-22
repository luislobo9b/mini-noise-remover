'use client'

import { useTranslation } from 'react-i18next'
import { Button } from '@/app/components/ui/button'
import { Loader2 } from 'lucide-react'

interface ProcessSectionProps {
  onProcess: () => Promise<void>
  onCancel: () => void
  processing: boolean
  progress: number
  status: string
  disabled: boolean
}

export function ProcessSection({ onProcess, onCancel, processing, progress, status, disabled }: ProcessSectionProps) {
  const { t } = useTranslation()
  return (
    <div>
      <div className="flex gap-2">
        <Button onClick={onProcess} disabled={disabled || processing} className="flex-1 relative overflow-hidden">
          {processing ? (
            <span className="relative z-10 flex items-center justify-center gap-2">
              <Loader2 className="size-4 animate-spin" />
              <span className="w-[75px] text-left">{progress.toFixed(2)}%</span>
            </span>
          ) : (
            status
          )}
          {processing && (
            <span
              className="absolute inset-y-0 left-0 bg-brand/60 transition-[width] duration-200 ease-linear"
              style={{ width: `${progress}%` }}
              aria-hidden="true"
            />
          )}
        </Button>
        {processing && (
          <Button variant="destructive" onClick={onCancel} className="shrink-0">
            {t('denoiser.process.cancel')}
          </Button>
        )}
      </div>
    </div>
  )
}
