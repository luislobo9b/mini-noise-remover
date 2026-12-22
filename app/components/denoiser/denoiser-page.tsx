'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert, AlertDescription } from '@/app/components/ui/alert'
import { DropZone } from './drop-zone'
import { ParameterInputs } from './parameter-inputs'
import { ProcessSection } from './process-section'
import { CloseConfirmationDialog } from './close-confirmation-dialog'
import { Separator } from '@/app/components/ui/separator'
import { filterAllowedMediaFiles } from './media-file'

interface DenoiseParams {
  vadThreshold: number
  vadGracePeriod: number
  retroactiveVadGracePeriod: number
}

export function DenoiserPage() {
  const { t } = useTranslation()
  const [selectedFiles, setSelectedFiles] = useState<string[]>([])
  const [params, setParams] = useState<DenoiseParams>({
    vadThreshold: 49,
    vadGracePeriod: 500,
    retroactiveVadGracePeriod: 0,
  })
  const [processing, setProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const progressRef = useRef({ index: 0, total: 0 })
  const cancelledRef = useRef(false)
  const [status, setStatus] = useState(t('denoiser.status.select'))
  const [meltAvailable, setMeltAvailable] = useState<boolean | null>(null)

  const handleFileSelected = useCallback(
    (paths: string[]) => {
      setSelectedFiles((prev) => {
        const next = Array.from(new Set([...prev, ...paths]))
        setProgress(0)
        setStatus(
          next.length === 0
            ? t('denoiser.status.noFiles')
            : next.length === 1
              ? t('denoiser.status.oneFile')
              : t('denoiser.status.manyFiles', { count: next.length })
        )
        return next
      })
    },
    [t]
  )

  const handleFileRemove = useCallback((path: string) => {
    const next = selectedFiles.filter((p) => p !== path)
    setSelectedFiles(next)
    setProgress(0)
    setStatus(
      next.length === 0
        ? t('denoiser.status.noFiles')
        : next.length === 1
          ? t('denoiser.status.oneFile')
          : t('denoiser.status.manyFiles', { count: next.length })
    )
  }, [selectedFiles, t])

  const handleParamsChange = useCallback((next: DenoiseParams) => {
    setParams(next)
  }, [])

  const handleProcess = useCallback(async () => {
    if (selectedFiles.length === 0 || processing || !window.videoApi) return

    setProcessing(true)
    setProgress(0)
    setStatus(t('denoiser.status.processing'))
    cancelledRef.current = false
    progressRef.current.total = selectedFiles.length
    try {
      for (let i = 0; i < selectedFiles.length; i++) {
        if (cancelledRef.current) {
          setStatus(t('denoiser.status.cancelled'))
          return
        }
        progressRef.current.index = i
        setProgress((i / selectedFiles.length) * 100)
        const input = selectedFiles[i]
        setStatus(t('denoiser.status.processingFile', { current: i + 1, total: selectedFiles.length }))
        const output = await window.videoApi.resolveOutputPath({
          input,
          vadThreshold: String(params.vadThreshold),
        })
        if (cancelledRef.current) {
          setStatus(t('denoiser.status.cancelled'))
          return
        }
        const result = await window.videoApi.processVideo({
          input,
          output,
          params: {
            vadThreshold: String(params.vadThreshold),
            vadGracePeriod: String(params.vadGracePeriod),
            retroactiveVadGracePeriod: String(params.retroactiveVadGracePeriod),
          },
        })
        if (cancelledRef.current) {
          setStatus(t('denoiser.status.cancelled'))
          return
        }
        if (!result.success) {
          throw new Error(result.error ?? t('denoiser.status.failed'))
        }
        setProgress(((i + 1) / selectedFiles.length) * 100)
      }
      if (!cancelledRef.current) setStatus(t('denoiser.status.completed', { count: selectedFiles.length }))
    } catch (err: any) {
      if (cancelledRef.current) {
        setStatus(t('denoiser.status.cancelled'))
        return
      }
      console.error('[process-video] erro:', err)
      const errorMsg = err?.error || err?.message || String(err)
      setStatus(t('denoiser.status.error', { msg: errorMsg }))
    } finally {
      setProcessing(false)
      progressRef.current.total = 0
      cancelledRef.current = false
    }
  }, [selectedFiles, processing, params, t])

  const handleCancel = useCallback(() => {
    cancelledRef.current = true
    if (window.videoApi?.cancelProcess) window.videoApi.cancelProcess()
    setStatus(t('denoiser.status.canceling'))
  }, [t])

  // Captura drag & drop de arquivos vindos do sistema (explorador de arquivos) em qualquer ponto da janela.
  // O Electron tenta navegar para o arquivo ao soltar; preventDefault impede isso e permite ler o caminho.
  useEffect(() => {
    const onDragOver = (e: DragEvent) => {
      e.preventDefault()
    }
    const onDrop = (e: DragEvent) => {
      e.preventDefault()
      if (!e.dataTransfer) return
      const files = Array.from(e.dataTransfer.files ?? [])
      if (!files.length) return
      const getPaths = window.videoApi?.getPathsForFiles
      const paths = getPaths ? getPaths(files) : []
      const valid = filterAllowedMediaFiles(paths)
      if (valid.length) {
        handleFileSelected(valid)
      } else if (paths.length) {
        setStatus(t('denoiser.drop.unsupported'))
      }
    }
    window.addEventListener('dragover', onDragOver)
    window.addEventListener('drop', onDrop)
    return () => {
      window.removeEventListener('dragover', onDragOver)
      window.removeEventListener('drop', onDrop)
    }
  }, [handleFileSelected, t])

  // Aviso ao fechar com processos em andamento.
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (processing) {
        e.preventDefault()
        e.returnValue = ''
      }
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [processing])
  useEffect(() => {
    if (!window.videoApi?.checkMelt) return
    window.videoApi.checkMelt().then((r) => setMeltAvailable(r.available))
  }, [])

  // Recebe o progresso do melt e o converte em progresso global do lote.
  useEffect(() => {
    if (!window.videoApi?.onProcessProgress) return
    return window.videoApi.onProcessProgress((percent) => {
      const { index, total } = progressRef.current
      setProgress(total > 0 ? ((index + percent / 100) / total) * 100 : percent)
    })
  }, [])

  const disabled = selectedFiles.length === 0 || !meltAvailable

  return (
    <div className="space-y-6 p-6">
      {meltAvailable === false && (
        <Alert variant="destructive">
          <AlertDescription>{t('denoiser.meltMissing')}</AlertDescription>
        </Alert>
      )}
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold tracking-tight">{t('denoiser.title')}</h1>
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
          onCancel={handleCancel}
          processing={processing}
          progress={progress}
          status={status}
          disabled={disabled}
        />
      </div>
      <CloseConfirmationDialog />
    </div>
  )
}
