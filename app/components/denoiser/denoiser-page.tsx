'use client'

import { useCallback, useState } from 'react'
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

    const output = selectedFile.replace(/\.(mp4|wav|mp3|mov|avi|mkv)$/i, '_denoised$1')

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
      setStatus('Erro: ' + (err.error || err.message || String(err)))
    } finally {
      setProcessing(false)
    }
  }, [selectedFile, processing, params])

  const handleDownload = useCallback(() => {
    if (!outputPath) return
  }, [outputPath])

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
        <ResultSection
          onDownload={handleDownload}
          outputPath={outputPath}
          showPreview={showPreview}
        />
      </div>
    </div>
  )
}
