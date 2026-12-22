'use client'

import { useState } from 'react'
import { Button } from '@/app/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/app/components/ui/card'
import { Label } from '@/app/components/ui/label'
import { Separator } from '@/app/components/ui/separator'
import { filterAllowedMediaFiles } from './media-file'

interface DropZoneProps {
  onFileSelected: (paths: string[]) => void
  onFileRemove: () => void
  selectedFiles: string[]
  disabled: boolean
}

export function DropZone({ onFileSelected, onFileRemove, selectedFiles, disabled }: DropZoneProps) {
  const [isDragActive, setIsDragActive] = useState(false)
  const [formatError, setFormatError] = useState<string | null>(null)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragActive(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragActive(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragActive(false)
    const files = Array.from(e.dataTransfer.files ?? [])
    if (!files.length) return
    const getPaths = window.videoApi?.getPathsForFiles
    const paths = getPaths ? getPaths(files) : []
    const valid = filterAllowedMediaFiles(paths)
    if (valid.length) {
      setFormatError(null)
      onFileSelected(valid)
    } else if (paths.length) {
      setFormatError('Formato não suportado. Use: mp4, mp3, wav, mov, avi, mkv.')
    }
  }

  const handleBrowse = async () => {
    if (window.videoApi?.openFileDialog) {
      const paths = await window.videoApi.openFileDialog()
      if (paths) {
        setFormatError(null)
        onFileSelected(paths)
      }
    }
  }

  const hasSelection = selectedFiles.length > 0
  const label = hasSelection
    ? selectedFiles.length === 1
      ? `Arquivo: ${selectedFiles[0].split('\\').pop() ?? selectedFiles[0]}`
      : `${selectedFiles.length} arquivos selecionados`
    : 'nenhum selecionado'

  return (
    <Card className="border w-full">
      <CardHeader>
        <CardTitle className="text-sm font-medium">Arquivo de entrada</CardTitle>
        <CardDescription>Clique na área ou solte um ou mais arquivos de vídeo ou áudio.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div
          onClick={handleBrowse}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`
            border-2 border-dashed rounded-lg p-8 flex flex-col items-center justify-center text-center transition-all duration-200
            ${isDragActive ? 'bg-accent border-accent-foreground' : 'bg-secondary border-border hover:border-primary'}
            ${disabled ? 'opacity-50 pointer-events-none' : 'cursor-pointer'}
          `}
        >
          {isDragActive ? (
            <>
              <span className="text-primary font-medium mb-2">Solte os arquivos aqui</span>
              <span className="text-sm text-muted-foreground">Largue para processar</span>
            </>
          ) : (
            <>
              <span className="text-muted-foreground text-sm">Área de drag &amp; drop</span>
              <span className="text-muted-foreground text-sm mt-1">video/*, audio/*</span>
            </>
          )}
        </div>
        <Separator orientation="horizontal" className="w-full" />
        <div className="flex w-full items-center justify-between gap-2">
          <Label htmlFor="file-path" className="text-sm truncate max-w-[220px]">
            Arquivo: {label}
          </Label>
          {hasSelection && (
            <Button variant="destructive" size="sm" onClick={onFileRemove} disabled={disabled}>
              Remover
            </Button>
          )}
        </div>
        {formatError && <div className="text-xs text-destructive">{formatError}</div>}
      </CardContent>
    </Card>
  )
}
