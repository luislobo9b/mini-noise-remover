'use client'

import { useCallback, useEffect, useState } from 'react'
import { DropZone } from './drop-zone'
import { ParameterInputs } from './parameter-inputs'
import { ProcessSection } from './process-section'
import { ResultSection } from './result-section'
import { Separator } from '@/app/components/ui/separator'

interface DenoiseParams {
  vadThreshold: number
  vadGracePeriod: number
  retroactiveVadGracePeriod: number
}

export function DenoiserPage() {
  const [selectedFile, setSelectedFile] = useState<string | null>(null)
  const [params, setParams] = useState<DenoiseParams>({
    vadThreshold: 49,
    vadGracePeriod: 500,
    retroactiveVadGracePeriod: 0,
  })
  const [processing, setProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState('Pronto para processar')
  const [outputPath, setOutputPath] = useState<string | null>(null)
  const [showPreview, setShowPreview] = useState(false)

  const handleFileSelected = useCallback((path: string) => {
    setSelectedFile(path)
    setOutputPath(null)
    setShowPreview(false)
    setStatus('Arquivo selecionado. Pronto para processar.')
  }, [])

  const handleFileRemove = useCallback(() => {
    setSelectedFile(null)
    setOutputPath(null)
    setShowPreview(false)
    setStatus('Nenhum arquivo selecionado.')
  }, [])

  const handleParamsChange = useCallback((next: DenoiseParams) => {
    setParams(next)
  }, [])

  const handleProcess = useCallback(async () => {
    if (!selectedFile || processing || !window.videoApi) return

    setProcessing(true)
    setProgress(0)
    setStatus('Processando...')

    const { name, ext, dir } = (() => {
      const lastDot = selectedFile.lastIndexOf('.')
      const lastSep = Math.max(selectedFile.lastIndexOf('/'), selectedFile.lastIndexOf('\\'))
      if (lastDot > lastSep && lastDot !== -1) {
        return {
          name: selectedFile.slice(0, lastDot),
          ext: selectedFile.slice(lastDot),
          dir: selectedFile.slice(0, lastSep + 1),
        }
      }
      return {
        name: selectedFile,
        ext: '',
        dir: selectedFile.endsWith('\\') || selectedFile.endsWith('/') ? selectedFile : selectedFile + '\\',
      }
    })()
    const output = `${dir}${name}_denoised${ext}`

    try {
      await window.videoApi.processVideo({
        input: selectedFile,
        output,
        params: {
          vadThreshold: String(params.vadThreshold),
          vadGracePeriod: String(params.vadGracePeriod),
          retroactiveVadGracePeriod: String(params.retroactiveVadGracePeriod),
        },
      })
      setOutputPath(output)
      setProgress(100)
      setStatus('Concluído com sucesso')
      setShowPreview(true)
    } catch (err: any) {
      console.error('[process-video] erro:', err)
      const errorMsg = err?.error || err?.message || String(err)
      setStatus('Erro: ' + errorMsg)
    } finally {
      setProcessing(false)
    }
  }, [selectedFile, processing, params])

  const handleDownload = useCallback(() => {
    if (!outputPath) return
  }, [outputPath])

  // Captura drag & drop de arquivos vindos do sistema (explorador de arquivos) em qualquer ponto da janela.
  // O Electron tenta navegar para o arquivo ao soltar; preventDefault impede isso e permite ler o caminho.
  useEffect(() => {
    const onDragOver = (e: DragEvent) => {
      e.preventDefault()
    }
    const onDrop = (e: DragEvent) => {
      e.preventDefault()
      if (!e.dataTransfer) return
      const file = e.dataTransfer.files[0] as File & { path?: string }
      if (file) {
        const path = file.path ?? file.name
        if (path) {
          handleFileSelected(path)
        }
      }
    }
    window.addEventListener('dragover', onDragOver)
    window.addEventListener('drop', onDrop)
    return () => {
      window.removeEventListener('dragover', onDragOver)
      window.removeEventListener('drop', onDrop)
    }
  }, [handleFileSelected])

  const disabled = !selectedFile

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col gap-4">
        <DropZone
          onFileSelected={handleFileSelected}
          onFileRemove={handleFileRemove}
          selectedFile={selectedFile}
          disabled={processing}
        />
        <Separator orientation="horizontal" className="w-full" />
        <ParameterInputs params={params} onParamsChange={handleParamsChange} disabled={processing} />
        <Separator orientation="horizontal" className="w-full" />
        <ProcessSection
          onProcess={handleProcess}
          processing={processing}
          progress={progress}
          status={status}
          disabled={disabled}
        />
        <Separator orientation="horizontal" className="w-full" />
        <ResultSection onDownload={handleDownload} outputPath={outputPath} showPreview={showPreview} />
      </div>
    </div>
  )
}
