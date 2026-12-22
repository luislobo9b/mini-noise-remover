'use client'

import { useState } from 'react'
import { Button } from '@/app/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/app/components/ui/card'
import { Separator } from '@/app/components/ui/separator'
import { ScrollArea } from '@/app/components/ui/scroll-area'
import { filterAllowedMediaFiles, getFileExtension } from './media-file'
import { FileVideo, Play, X } from 'lucide-react'

interface DropZoneProps {
  onFileSelected: (paths: string[]) => void
  onFileRemove: (path: string) => void
  selectedFiles: string[]
  disabled: boolean
}

export function DropZone({ onFileSelected, onFileRemove, selectedFiles, disabled }: DropZoneProps) {
  const [isDragActive, setIsDragActive] = useState(false)
  const [formatError, setFormatError] = useState<string | null>(null)
  const [hoveredFile, setHoveredFile] = useState<string | null>(null)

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

  const basename = (path: string) => path.split(/[\\/]/).pop() ?? path

  return (
    <Card className="border w-full">
      <CardHeader>
        <CardTitle className="text-sm font-medium">Arquivo de entrada</CardTitle>
        <CardDescription className="text-base">Clique na área ou solte um ou mais arquivos de vídeo ou áudio.</CardDescription>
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
        {selectedFiles.length > 0 ? (
          <div className="space-y-2">
            <ScrollArea className="h-64 w-full">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2">
                {selectedFiles.map((path) => {
                  const isHovered = hoveredFile === path
                  return (
                    <div
                      key={path}
                      className="relative flex flex-col items-center group"
                      onMouseEnter={() => setHoveredFile(path)}
                      onMouseLeave={() => setHoveredFile(null)}
                    >
                      <div className="relative size-16 rounded-xl border border-border bg-background flex items-center justify-center">
                        <FileVideo className="size-6 text-primary" />
                        <span className="absolute top-1 right-1 text-[9px] font-bold text-muted-foreground uppercase">
                          .{getFileExtension(path)}
                        </span>
                        <Play className="absolute size-4 text-white bg-primary/80 rounded-full" />
                      </div>
                      <span className="mt-1.5 text-xs text-muted-foreground truncate w-20 text-center" title={basename(path)}>
                        {basename(path)}
                      </span>
                      {isHovered && !disabled && (
                        <Button
                          variant="destructive"
                          size="icon-xs"
                          className="absolute top-1 right-1 -mt-4 z-10 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={(e) => {
                            e.stopPropagation()
                            onFileRemove(path)
                          }}
                          aria-label={`Remover ${basename(path)}`}
                        >
                          <X className="size-3" />
                        </Button>
                      )}
                    </div>
                  )
                })}
              </div>
            </ScrollArea>
          </div>
        ) : null}
        {formatError && <div className="text-xs text-destructive">{formatError}</div>}
      </CardContent>
    </Card>
  )
}
