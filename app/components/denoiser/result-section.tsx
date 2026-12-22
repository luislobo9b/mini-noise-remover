'use client'

import { Button } from '@/app/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card'

type DownloadState = 'idle' | 'saving' | 'success' | 'error'

interface ResultSectionProps {
  onDownload: () => void
  outputPath: string | null
  previewUrl: string | null
  showPreview: boolean
  downloadState: DownloadState
  downloadMessage: string | null
}

export function ResultSection({
  onDownload,
  outputPath,
  previewUrl,
  showPreview,
  downloadState,
  downloadMessage,
}: ResultSectionProps) {
  const hasResult = !!outputPath

  return (
    <Card className="border">
      <CardHeader>
        <CardTitle className="text-sm font-medium">Resultado</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-2">
          <Button onClick={onDownload} disabled={!hasResult || downloadState === 'saving'}>
            {downloadState === 'saving' ? 'Salvando...' : 'Baixar resultado'}
          </Button>
          {hasResult && (
            <span className="text-xs text-muted-foreground">{outputPath.split('\\').pop() ?? outputPath}</span>
          )}
        </div>
        {downloadMessage && (
          <div className={`text-xs ${downloadState === 'error' ? 'text-destructive' : 'text-muted-foreground'}`}>
            {downloadMessage}
          </div>
        )}
        {showPreview && hasResult && previewUrl && (
          <div className="border rounded-lg overflow-hidden bg-background">
            <video src={previewUrl} controls autoPlay className="w-full h-48 object-cover" />
          </div>
        )}
      </CardContent>
    </Card>
  )
}
