'use client'

import { useCallback, useEffect, useState } from 'react'
import { Alert, AlertDescription } from '@/app/components/ui/alert'
import { DropZone } from './drop-zone'
import { ParameterInputs } from './parameter-inputs'
import { ProcessSection } from './process-section'
import { Separator } from '@/app/components/ui/separator'

interface DenoiseParams {
  vadThreshold: number
  vadGracePeriod: number
  retroactiveVadGracePeriod: number
}

export function DenoiserPage() {
  const [selectedFiles, setSelectedFiles] = useState<string[]>([])
  const [params, setParams] = useState<DenoiseParams>({
    vadThreshold: 49,
    vadGracePeriod: 500,
    retroactiveVadGracePeriod: 0,
  })
  const [processing, setProcessing] = useState(false)
  const [, setProgress] = useState(0)
  const [status, setStatus] = useState('Pronto para processar')
  const [meltAvailable, setMeltAvailable] = useState<boolean | null>(null)

  const handleFileSelected = useCallback(
    (paths: string[]) => {
      setSelectedFiles(paths)
      setProgress(0)
      setStatus(
        paths.length === 1
          ? 'Arquivo selecionado. Pronto para processar.'
          : `${paths.length} arquivo(s) selecionado(s). Pronto para processar.`
      )
    },
    []
  )

  const handleFileRemove = useCallback(() => {
    setSelectedFiles([])
    setProgress(0)
    setStatus('Nenhum arquivo selecionado.')
  }, [])

  const handleParamsChange = useCallback((next: DenoiseParams) => {
    setParams(next)
  }, [])

  const outputPathFor = (input: string): string => {
    const lastDot = input.lastIndexOf('.')
    const lastSep = Math.max(input.lastIndexOf('/'), input.lastIndexOf('\\'))
    const baseName = lastSep !== -1 ? input.slice(lastSep + 1) : input
    if (lastDot > lastSep && lastDot !== -1) {
      const name = baseName.slice(0, lastDot - (lastSep + 1))
      const ext = baseName.slice(lastDot - (lastSep + 1))
      const dir = input.slice(0, lastSep + 1)
      return `${dir}${name}_denoised${ext}`
    }
    const dir = input.endsWith('\\') || input.endsWith('/') ? input : input + '\\'
    return `${dir}${baseName}_denoised`
  }

  const handleProcess = useCallback(async () => {
    if (selectedFiles.length === 0 || processing || !window.videoApi) return

    setProcessing(true)
    setProgress(0)
    setStatus('Processando...')

    try {
      for (let i = 0; i < selectedFiles.length; i++) {
        const input = selectedFiles[i]
        setStatus(`Processando ${i + 1} de ${selectedFiles.length}...`)
        const output = outputPathFor(input)
        const result = await window.videoApi.processVideo({
          input,
          output,
          params: {
            vadThreshold: String(params.vadThreshold),
            vadGracePeriod: String(params.vadGracePeriod),
            retroactiveVadGracePeriod: String(params.retroactiveVadGracePeriod),
          },
        })
        if (!result.success) {
          throw new Error(result.error ?? 'Falha no processamento')
        }
        setProgress(((i + 1) / selectedFiles.length) * 100)
      }
      setStatus(`Concluído: ${selectedFiles.length} arquivo(s)`)
    } catch (err: any) {
      console.error('[process-video] erro:', err)
      const errorMsg = err?.error || err?.message || String(err)
      setStatus('Erro: ' + errorMsg)
    } finally {
      setProcessing(false)
    }
  }, [selectedFiles, processing, params])

  // Captura drag & drop de arquivos vindos do sistema (explorador de arquivos) em qualquer ponto da janela.
  // O Electron tenta navegar para o arquivo ao soltar; preventDefault impede isso e permite ler o caminho.
  useEffect(() => {
    const onDragOver = (e: DragEvent) => {
      e.preventDefault()
    }
    const onDrop = (e: DragEvent) => {
      e.preventDefault()
      if (!e.dataTransfer) return
      const paths = Array.from(e.dataTransfer.files ?? [])
        .map((f) => (f as File & { path?: string }).path)
        .filter((p): p is string => Boolean(p))
      if (paths.length) {
        handleFileSelected(paths)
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

  // Recebe o progresso emitido pelo melt durante o processamento.
  useEffect(() => {
    if (!window.videoApi?.onProcessProgress) return
    return window.videoApi.onProcessProgress((percent) => setProgress(percent))
  }, [])

  const disabled = selectedFiles.length === 0 || !meltAvailable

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
          selectedFiles={selectedFiles}
          disabled={processing}
        />
        <Separator orientation="horizontal" className="w-full" />
        <ParameterInputs params={params} onParamsChange={handleParamsChange} disabled={processing} />
        <Separator orientation="horizontal" className="w-full" />
        <ProcessSection
          onProcess={handleProcess}
          processing={processing}
          status={status}
          disabled={disabled}
        />
      </div>
    </div>
  )
}
