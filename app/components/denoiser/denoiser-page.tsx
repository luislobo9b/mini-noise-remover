'use client'

import { useCallback, useEffect, useState } from 'react'
import { Alert, AlertDescription } from '@/app/components/ui/alert'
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
  const [meltAvailable, setMeltAvailable] = useState<boolean | null>(null)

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
      const baseName = lastSep !== -1 ? selectedFile.slice(lastSep + 1) : selectedFile
      if (lastDot > lastSep && lastDot !== -1) {
        return {
          name: baseName.slice(0, lastDot - (lastSep + 1)),
          ext: baseName.slice(lastDot - (lastSep + 1)),
          dir: selectedFile.slice(0, lastSep + 1),
        }
      }
      return {
        name: baseName,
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

  // Verifica se o binário melt está disponível ao montar.
  useEffect(() => {
    if (!window.videoApi?.checkMelt) return
    window.videoApi.checkMelt().then((r) => setMeltAvailable(r.available))
  }, [])

  const disabled = !selectedFile || !meltAvailable

  return (
    <div className="space-y-6 p-6">
      {meltAvailable === false && (
        <Alert variant="destructive">
          <AlertDescription>
            O binário <code>melt</code> (MLT) não foi encontrado no sistema. Instale o MLT e o plugin LADSPA librnnoise
            (ID 9354877) antes de processar. Consulte o checklist do PLANO_ELECTRON_MLT.md.
          </AlertDescription>
        </Alert>
      )}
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
