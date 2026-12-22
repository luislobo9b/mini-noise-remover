'use client'

import { Button } from '@/app/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card'

interface ResultSectionProps {
  onDownload: () => void
  outputPath: string | null
  showPreview: boolean
}

export function ResultSection({ onDownload, outputPath, showPreview }: ResultSectionProps) {
  const hasResult = !!outputPath

  return (
    <Card className="border">
      <CardHeader>
        <CardTitle className="text-sm font-medium">Resultado</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-2">
          <Button onClick={onDownload} disabled={!hasResult}>
            Baixar resultado
          </Button>
          {hasResult && (
            <span className="text-xs text-muted-foreground">{outputPath.split('\\').pop() ?? outputPath}</span>
          )}
        </div>
        {showPreview && hasResult && (
          <div className="border rounded-lg overflow-hidden bg-background">
            <video
              src={outputPath}
              controls
              autoPlay
              className="w-full h-48 object-cover"
            />
          </div>
        )}
      </CardContent>
    </Card>
  )
}
