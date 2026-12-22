'use client'

import { Button } from '@/app/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card'
import { Loader2 } from 'lucide-react'

interface ProcessSectionProps {
  onProcess: () => Promise<void>
  processing: boolean
  status: string
  disabled: boolean
}

export function ProcessSection({ onProcess, processing, status, disabled }: ProcessSectionProps) {
  return (
    <Card className="border w-full">
      <CardHeader>
        <CardTitle className="text-sm font-medium">Processamento</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Button
          onClick={onProcess}
          disabled={disabled || processing}
          className="w-full"
        >
          {processing ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span className="ml-2">Processando...</span>
            </>
          ) : (
            'Processar'
          )}
        </Button>
        <div className="text-xs text-muted-foreground">{status}</div>
      </CardContent>
    </Card>
  )
}
