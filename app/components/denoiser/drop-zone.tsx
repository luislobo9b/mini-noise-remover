'use client'

import { useRef, useState } from 'react'
import { Button } from '@/app/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card'
import { Input } from '@/app/components/ui/input'
import { Label } from '@/app/components/ui/label'
import { Separator } from '@/app/components/ui/separator'

interface DropZoneProps {
  onFileSelected: (path: string) => void
  onFileRemove: () => void
  selectedFile: string | null
  disabled: boolean
}

export function DropZone({ onFileSelected, onFileRemove, selectedFile, disabled }: DropZoneProps) {
  const [isDragActive, setIsDragActive] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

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
    const file = e.dataTransfer.files[0] as File & { path?: string }
    if (file && file.path) {
      onFileSelected(file.path)
    }
  }

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] as File & { path?: string }
    if (file && file.path) {
      onFileSelected(file.path)
    }
  }

  const handleBrowse = async () => {
    if (window.videoApi?.openFileDialog) {
      const path = await window.videoApi.openFileDialog()
      if (path) {
        onFileSelected(path)
      }
    } else if (fileInputRef.current) {
      fileInputRef.current.click()
    }
  }

  const accept = 'video/*, audio/*'

  return (
    <Card className="border">
      <CardHeader>
        <CardTitle className="text-sm font-medium">Arquivo de entrada</CardTitle>
        <CardDescription>
          Solte um arquivo de vídeo ou áudio na área abaixo, ou clique em Procurar.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div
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
              <span className="text-primary font-medium mb-2">Solte o arquivo aqui</span>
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
        <div className="flex items-center gap-2">
          <Label htmlFor="file-path" className="text-sm">
            Arquivo: {selectedFile ? selectedFile.split('\\').pop() ?? selectedFile : 'nenhum selecionado'}
          </Label>
          {selectedFile && (
            <Button variant="destructive" size="sm" onClick={onFileRemove} disabled={disabled}>
              Remover
            </Button>
          )}
        </div>
        <div className="flex items-center gap-2 w-full">
          <Input
            id="file-path"
            type="text"
            readOnly
            value={selectedFile ?? ''}
            placeholder="Nenhum arquivo selecionado"
            className="flex-1"
            disabled
          />
          <Button onClick={handleBrowse} disabled={disabled}>
            {disabled ? 'Aguardando...' : 'Procurar...'}
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept={accept}
            style={{ display: 'none' }}
            onChange={handleFileInputChange}
          />
        </div>
      </CardContent>
    </Card>
  )
}
