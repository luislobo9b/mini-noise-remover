'use client'

import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/app/components/ui/button'
import { Separator } from '@/app/components/ui/separator'
import { ScrollArea } from '@/app/components/ui/scroll-area'
import { getAllowedMediaItems, getFileExtension, MediaFileItem } from './media-file'
import { FileVideo, X } from 'lucide-react'

interface DropZoneProps {
  onFileSelected: (items: MediaFileItem[]) => void
  onFileRemove: (path: string) => void
  selectedFiles: string[]
  thumbnailUrls: Map<string, string>
  disabled: boolean
}

export function DropZone({ onFileSelected, onFileRemove, selectedFiles, thumbnailUrls, disabled }: DropZoneProps) {
  const { t } = useTranslation()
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
    console.log(
      '[drop-zone] drop:',
      files.map((f) => f.name),
      'paths:',
      paths
    )
    const items = getAllowedMediaItems(files, paths)
    console.log('[drop-zone] items validos:', items.length)
    if (items.length) {
      setFormatError(null)
      onFileSelected(items)
    } else if (paths.length) {
      setFormatError(t('denoiser.drop.unsupported'))
    }
  }

  const handleBrowse = async () => {
    if (!window.videoApi?.openFileDialog || !window.videoApi?.readFileAsBlob) return
    const paths = await window.videoApi.openFileDialog()
    if (!paths?.length) return
    setFormatError(null)
    const items: MediaFileItem[] = []
    for (const path of paths) {
      try {
        const data = await window.videoApi.readFileAsBlob(path)
        if (!data) continue
        const name = path.split(/[\\/]/).pop() ?? path
        items.push({ path, file: new File([data as unknown as ArrayBuffer], name) })
      } catch {
        continue
      }
    }
    onFileSelected(items)
  }

  const basename = (path: string) => path.split(/[\\/]/).pop() ?? path

  return (
    <div className="space-y-3">
      <div
        onClick={handleBrowse}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          select-none border-2 border-dashed rounded-lg p-8 flex flex-col items-center justify-center text-center transition-all duration-200
          ${formatError ? 'border-destructive' : isDragActive ? 'bg-accent border-accent-foreground' : 'bg-secondary border-border hover:border-primary'}
          ${disabled ? 'opacity-50 pointer-events-none' : 'cursor-pointer'}
        `}
      >
        {isDragActive ? (
          <>
            <span className="text-primary font-medium mb-2 text-base">{t('denoiser.drop.dragActive1')}</span>
            <span className="text-base text-muted-foreground">{t('denoiser.drop.dragActive2')}</span>
          </>
        ) : (
          <>
            <span className="text-muted-foreground text-base">{t('denoiser.drop.inactive')}</span>
          </>
        )}
      </div>
      {formatError && <p className="text-sm text-destructive text-center">{formatError}</p>}
      <Separator orientation="horizontal" className="w-full" />
      {selectedFiles.length > 0 ? (
        <div className="space-y-2">
          <ScrollArea
            type="always"
            className="w-full max-h-[350px] [&_[data-slot=scroll-area-viewport]]:!h-auto [&_[data-slot=scroll-area-viewport]]:max-h-[350px]"
          >
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2">
              {selectedFiles.map((path) => {
                const isHovered = hoveredFile === path
                const thumbnailUrl = thumbnailUrls.get(path)
                console.log('[drop-zone] render item:', path, 'thumbnail?', !!thumbnailUrl)
                return (
                  <div
                    key={path}
                    className="min-w-0 flex flex-col items-center group"
                    onMouseEnter={() => setHoveredFile(path)}
                    onMouseLeave={() => setHoveredFile(null)}
                  >
                    <div className="relative w-32 h-32 rounded-xl border border-border bg-background flex items-center justify-center select-none">
                      {thumbnailUrl ? (
                        <img
                          src={thumbnailUrl}
                          alt=""
                          className="w-full h-full object-contain rounded-xl"
                          decoding="async"
                        />
                      ) : (
                        <FileVideo className="size-16 text-primary" />
                      )}
                      <span className="absolute bottom-1 right-1 text-[11px] font-bold text-muted-foreground uppercase">
                        .{getFileExtension(path)}
                      </span>
                      {isHovered && !disabled && (
                        <Button
                          variant="destructive"
                          size="icon-xs"
                          className="absolute top-1 right-1 z-10 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={(e) => {
                            e.stopPropagation()
                            onFileRemove(path)
                          }}
                          aria-label={t('denoiser.drop.remove', { name: basename(path) })}
                        >
                          <X className="size-3" />
                        </Button>
                      )}
                    </div>
                    <span
                      className="mt-1.5 text-sm text-muted-foreground text-center break-words overflow-hidden w-full max-w-full"
                      title={basename(path)}
                    >
                      {basename(path)}
                    </span>
                  </div>
                )
              })}
            </div>
          </ScrollArea>
        </div>
      ) : null}
    </div>
  )
}
