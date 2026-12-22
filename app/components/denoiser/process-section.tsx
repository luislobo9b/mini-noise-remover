'use client'

import { Button } from '@/app/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card'
import { Progress } from '@/app/components/ui/progress'

interface ProcessSectionProps {
  onProcess: () => Promise<void>
  processing: boolean
  progress: number
  status: string
  disabled: boolean
}

export function ProcessSection({ onProcess, processing, progress, status, disabled }: ProcessSectionProps) {
  return (
    <Card className="border">
      <CardHeader>
        <CardTitle className="text-sm font-medium">Processamento</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between">
          <Button
            onClick={onProcess}
            disabled={disabled || processing}
            className="w-full"
          >
            {processing ? 'Processando...' : 'Processar'}
          </Button>
          <div className="text-right">
            <div className="text-xs font-medium">{progress}%</div>
            <Progress value={progress} className="h-3" />
          </div>
        </div>
        <div className="text-xs text-muted-foreground">{status}</div>
      </CardContent>
    </Card>
  )
}
