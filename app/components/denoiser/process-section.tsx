'use client'

import { Button } from '@/app/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card'
import { Loader2 } from 'lucide-react'

interface ProcessSectionProps {
  onProcess: () => Promise<void>
  processing: boolean
  progress: number
  status: string
  disabled: boolean
}

export function ProcessSection({ onProcess, processing, progress, status, disabled }: ProcessSectionProps) {
  return (
    <Card className="border w-full">
      <CardHeader>
        <CardTitle className="text-sm font-medium">Processamento</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Button onClick={onProcess} disabled={disabled || processing} className="w-full relative overflow-hidden">
          {processing ? (
            <span className="relative z-10 flex items-center justify-center gap-2">
              <Loader2 className="size-4 animate-spin" />
              <span className="w-[75px] text-left">{progress}%</span>
            </span>
          ) : (
            'Processar'
          )}
          {processing && (
            <span
              className="absolute inset-y-0 left-0 bg-brand/60 transition-[width] duration-200 ease-linear"
              style={{ width: `${progress}%` }}
              aria-hidden="true"
            />
          )}
        </Button>
        <div className="text-xs text-muted-foreground">{status}</div>
      </CardContent>
    </Card>
  )
}
